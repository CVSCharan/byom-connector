#!/usr/bin/env bash
set -euo pipefail

BYOM_MIN_VERSION="${BYOM_MIN_VERSION:-1.6.0}"
BYOM_TIMEOUT_SECONDS="${BYOM_TIMEOUT_SECONDS:-15}"
BYOM_MAX_RETRIES="${BYOM_MAX_RETRIES:-2}"
BYOM_CONFIG_PATH="${BYOM_CONFIG_PATH:-}"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18+ is required." >&2
  exit 1
fi

if ! command -v agy-byom >/dev/null 2>&1; then
  echo "agy-byom is not installed. Run scripts/setup-byom.sh first." >&2
  exit 1
fi

if [ "${1:-}" = "--config" ]; then
  BYOM_CONFIG_PATH="${2:-}"
  shift 2 || true
fi

CFG_ARGS=()
if [ -n "$BYOM_CONFIG_PATH" ]; then
  CFG_ARGS=(--config "$BYOM_CONFIG_PATH")
fi

resolve_vault_path() {
  if [ -n "$BYOM_CONFIG_PATH" ]; then
    printf '%s' "$BYOM_CONFIG_PATH"
  else
    printf '%s/.agy-byom/config.json' "$HOME"
  fi
}

redact_output() {
  node -e '
const fs = require("fs");
let text = fs.readFileSync(0, "utf8");
for (const envName of ["PROVIDER_API_KEY", "NEW_PROVIDER_API_KEY", "BYOM_PROVIDER_KEY"]) {
  const val = process.env[envName] || "";
  if (val) text = text.split(val).join("[REDACTED]");
}
process.stdout.write(text);
'
}

check_agy_version() {
  local ver_raw
  if ! ver_raw="$(agy-byom --version 2>&1)"; then
    echo "agy-byom --version failed (non-zero exit)." >&2
    exit 1
  fi
  if ! printf '%s' "$ver_raw" | node -e '
const fs = require("fs");
const raw = fs.readFileSync(0, "utf8");
const minVer = process.argv[1];
const m = raw.match(/(\d+)\.(\d+)\.(\d+)/);
if (!m) process.exit(1);
const cur = m.slice(1, 4).map(Number);
const req = minVer.split(".").map(Number);
if (cur[0] !== req[0]) process.exit(1);
for (let i = 0; i < 3; i++) {
  if (cur[i] > req[i]) process.exit(0);
  if (cur[i] < req[i]) process.exit(1);
}
process.exit(0);
' "$BYOM_MIN_VERSION"; then
    echo "Unsupported agy-byom version. Expected >= ${BYOM_MIN_VERSION} (1.x)." >&2
    exit 1
  fi
}

validate_provider_id() {
  node -e '
const id = process.argv[1] || "";
if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(id)) {
  console.error("Invalid provider ID: use 1-64 alphanumeric, dot, underscore, or hyphen characters.");
  process.exit(1);
}
' "$1"
}

export_redacted_config() {
  local raw
  if ! raw="$(agy-byom export-config ${CFG_ARGS[@]+"${CFG_ARGS[@]}"} --format json 2>&1)"; then
    printf '%s\n' "$raw" | redact_output >&2
    echo "agy-byom export-config failed." >&2
    return 1
  fi
  printf '%s' "$raw"
}

assert_no_concurrent_edit() {
  local expected_updated_at="$1"
  local current_cfg current_updated_at
  current_cfg="$(export_redacted_config)"
  current_updated_at="$(printf '%s' "$current_cfg" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.updatedAt || "");')"
  if [ "$current_updated_at" != "$expected_updated_at" ]; then
    echo "Concurrency conflict detected: configuration updatedAt changed (${expected_updated_at} -> ${current_updated_at}). Aborting without mutation." >&2
    return 1
  fi
}

verify_local_config_and_sync() {
  # Local validation only (R21): never triggers live upstream model probes across unrelated providers
  local sync_out
  if ! sync_out="$(agy-byom sync-antigravity 2>&1)"; then
    printf '%s\n' "$sync_out" | redact_output >&2
    echo "agy-byom sync-antigravity failed." >&2
    return 1
  fi
  local check_cfg
  if ! check_cfg="$(export_redacted_config)"; then
    return 1
  fi
  printf '%s' "$check_cfg" | node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(0, "utf8"));
if (!d || typeof d !== "object" || !Array.isArray(d.providers)) {
  console.error("Invalid exported config schema after mutation.");
  process.exit(1);
}
'
}

create_vault_backup() {
  local vault_path="$1"
  if [ ! -f "$vault_path" ]; then
    echo "Cannot guarantee credential rollback: vault file not found at ${vault_path}." >&2
    return 1
  fi
  local backup_dir
  backup_dir="$(mktemp -d)"
  chmod 700 "$backup_dir"
  cp -p "$vault_path" "$backup_dir/config.json.bak"
  chmod 600 "$backup_dir/config.json.bak"
  printf '%s' "$backup_dir"
}

restore_vault_backup() {
  local backup_dir="$1"
  local vault_path="$2"
  local bak_file="$backup_dir/config.json.bak"
  if [ ! -f "$bak_file" ]; then
    echo "CRITICAL: Vault backup missing at ${bak_file}; rollback failed." >&2
    return 1
  fi
  cp -p "$bak_file" "$vault_path"
  chmod 600 "$vault_path"
  if ! agy-byom sync-antigravity >/dev/null 2>&1; then
    echo "CRITICAL: Vault restored, but sync-antigravity failed during rollback." >&2
    return 1
  fi
  echo "Rollback succeeded: original vault configuration and credentials restored." >&2
}

get_provider_meta() {
  local cfg_json="$1"
  local provider_id="$2"
  printf '%s' "$cfg_json" | node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(0, "utf8"));
const pid = process.argv[1];
const providers = Array.isArray(d.providers) ? d.providers : Object.entries(d.providers || {}).map(([id, v]) => ({ id, ...v }));
const p = providers.find((x) => x && x.id === pid);
if (!p) {
  console.error("Provider not found: " + pid);
  process.exit(1);
}
const models = Array.isArray(p.models)
  ? p.models.map((m) => (typeof m === "string" ? m : (m.id || m.name || ""))).filter(Boolean)
  : (typeof p.models === "string" ? p.models.split(",").map((s) => s.trim()).filter(Boolean) : []);
console.log(JSON.stringify({
  id: p.id,
  name: p.name || p.id,
  enabled: p.enabled !== false,
  api: p.api || "openai-compatible",
  auth: p.auth || "bearer",
  baseUrl: (p.baseUrl || p.base_url || "").replace(/\/+$/, ""),
  models,
  updatedAt: d.updatedAt || "",
}));
' "$provider_id"
}

assert_supported_openai_bearer() {
  local meta_json="$1"
  local op_name="$2"
  printf '%s' "$meta_json" | node -e '
const m = JSON.parse(require("fs").readFileSync(0, "utf8"));
const op = process.argv[1];
if (m.api !== "openai-compatible" || m.auth !== "bearer") {
  console.error(`Unsupported protocol for ${op}: api=${m.api}, auth=${m.auth}. Only openai-compatible + bearer is qualified in S10.3; native/OAuth/keyless protocols are deferred to S10.4.`);
  process.exit(1);
}
if (!m.baseUrl || !/^https?:\/\/[^\s"]+$/i.test(m.baseUrl)) {
  console.error(`Invalid or missing baseUrl for provider ${m.id}.`);
  process.exit(1);
}
' "$op_name"
}

discover_models() {
  local base_url="$1"
  local api_key_env="$2"
  local models_url="${base_url%/}/models"
  local attempt=0
  local http_code=""
  local models_json=""

  local key_val="${!api_key_env:-}"
  if [ -z "$key_val" ]; then
    echo "Missing ${api_key_env} in local environment." >&2
    return 1
  fi
  if ! printf '%s' "$key_val" | node -e 'const fs=require("fs"); if (/[\r\n"]/.test(fs.readFileSync(0,"utf8"))) process.exit(1);'; then
    echo "Invalid API key: contains disallowed newline or quote characters." >&2
    return 1
  fi

  while :; do
    attempt=$((attempt + 1))
    local tmp_body
    tmp_body="$(mktemp)"
    http_code="$(
      printf 'header = "Authorization: Bearer %s"\n' "$key_val" | \
        curl -sS -K - \
          --connect-timeout "$BYOM_TIMEOUT_SECONDS" \
          --max-time "$BYOM_TIMEOUT_SECONDS" \
          -o "$tmp_body" \
          -w "%{http_code}" \
          "$models_url" 2>/dev/null
    )" || HTTP_CODE="000"
    http_code="${http_code:-${HTTP_CODE:-000}}"
    models_json="$(cat "$tmp_body")"
    rm -f "$tmp_body"

    if [ "$http_code" = "200" ]; then
      break
    fi
    if [ "$http_code" = "401" ] || [ "$http_code" = "403" ] || [ "$http_code" = "404" ]; then
      echo "Preflight /models check failed with HTTP ${http_code} at ${models_url}. (Preliminary auth check only, not conclusive inference verification.)" >&2
      return 1
    fi
    if [ "$attempt" -le "$BYOM_MAX_RETRIES" ] && { [ "$http_code" = "429" ] || [ "$http_code" = "503" ] || [ "$http_code" = "000" ]; }; then
      sleep 1
      continue
    fi
    echo "Preflight /models check failed (HTTP ${http_code}) at ${models_url}." >&2
    return 1
  done

  printf '%s' "$models_json" | node -e '
const fs = require("fs");
let d;
try {
  d = JSON.parse(fs.readFileSync(0, "utf8"));
} catch {
  console.error("Invalid JSON returned from /models");
  process.exit(1);
}
if (!d || !Array.isArray(d.data)) {
  console.error("Malformed /models payload: missing data array");
  process.exit(1);
}
const seen = new Set();
const list = [];
for (const m of d.data) {
  if (!m || typeof m.id !== "string") continue;
  const id = m.id.trim();
  if (!id || /[,\s\r\n]/.test(id) || seen.has(id)) continue;
  const c = m.capabilities || {};
  if (c.streaming !== false && c.tool_selection_only !== true) {
    seen.add(id);
    list.push(id);
  }
}
if (list.length === 0) {
  console.error("No compatible models found at /models");
  process.exit(1);
}
process.stdout.write(list.join(","));
'
}

check_agy_version
CMD="${1:-}"
shift || true

case "$CMD" in
  list)
    CFG="$(export_redacted_config)"
    printf '%s' "$CFG" | node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(0, "utf8"));
const providers = Array.isArray(d.providers) ? d.providers : [];
const summary = providers.map((p) => ({
  id: p.id,
  name: p.name || p.id,
  enabled: p.enabled !== false,
  api: p.api || "unknown",
  auth: p.auth || "unknown",
  baseUrl: p.baseUrl || "",
  modelCount: Array.isArray(p.models) ? p.models.length : 0,
}));
console.log(JSON.stringify({ ok: true, providers: summary }, null, 2));
'
    ;;

  presets)
    agy-byom presets --json
    ;;

  inspect)
    PROVIDER_ID="${1:-}"
    validate_provider_id "$PROVIDER_ID"
    CFG="$(export_redacted_config)"
    get_provider_meta "$CFG" "$PROVIDER_ID"
    ;;

  rotate-key)
    PROVIDER_ID="${1:-}"
    validate_provider_id "$PROVIDER_ID"
    KEY_ENV="${NEW_PROVIDER_API_KEY:+NEW_PROVIDER_API_KEY}"
    KEY_ENV="${KEY_ENV:-PROVIDER_API_KEY}"
    if [ -z "${!KEY_ENV:-}" ]; then
      echo "Set NEW_PROVIDER_API_KEY (or PROVIDER_API_KEY) in your local environment before rotating." >&2
      exit 1
    fi

    CFG="$(export_redacted_config)"
    META="$(get_provider_meta "$CFG" "$PROVIDER_ID")"
    assert_supported_openai_bearer "$META" "rotate-key"
    BASE_URL="$(printf '%s' "$META" | node -e 'console.log(JSON.parse(require("fs").readFileSync(0,"utf8")).baseUrl);')"
    UPDATED_AT="$(printf '%s' "$META" | node -e 'console.log(JSON.parse(require("fs").readFileSync(0,"utf8")).updatedAt);')"

    echo "==> Pre-validating replacement key against ${BASE_URL}/models (preliminary auth check only)..."
    discover_models "$BASE_URL" "$KEY_ENV" >/dev/null

    VAULT_PATH="$(resolve_vault_path)"
    BACKUP_DIR="$(create_vault_backup "$VAULT_PATH")"
    MERGE_DIR="$(mktemp -d)"
    chmod 700 "$MERGE_DIR"
    MERGE_FILE="$MERGE_DIR/merge.json"
    cleanup() {
      rm -rf "$BACKUP_DIR" "$MERGE_DIR"
    }
    trap cleanup EXIT

    # Concurrency check before mutation (R22)
    assert_no_concurrent_edit "$UPDATED_AT"

    # Field-level preservation via import-config --mode merge (R20):
    # Preserves ALL provider and model metadata (alias, contextWindow, maxTokens, roles, hidden, enabled, etc.)
    printf '%s' "$CFG" | node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(0, "utf8"));
const pid = process.argv[1];
const p = (d.providers || []).find((x) => x && x.id === pid);
if (!p) process.exit(1);
p.apiKey = process.env[process.argv[2]] || "";
fs.writeFileSync(process.argv[3], JSON.stringify({ schemaVersion: d.schemaVersion || 1, providers: [p] }), { mode: 0o600 });
' "$PROVIDER_ID" "$KEY_ENV" "$MERGE_FILE"

    if ! OUT="$(agy-byom import-config ${CFG_ARGS[@]+"${CFG_ARGS[@]}"} --file "$MERGE_FILE" --mode merge --json 2>&1)" || ! verify_local_config_and_sync; then
      printf '%s\n' "${OUT:-}" | redact_output >&2
      echo "Key rotation failed; restoring original vault..." >&2
      restore_vault_backup "$BACKUP_DIR" "$VAULT_PATH"
      exit 1
    fi
    printf '%s\n' "$OUT" | redact_output
    echo "==> Rotated key for ${PROVIDER_ID} with full metadata preservation."
    ;;

  refresh-models|add-models|remove-models)
    PROVIDER_ID="${1:-}"
    ARG_MODELS="${2:-}"
    validate_provider_id "$PROVIDER_ID"

    CFG="$(export_redacted_config)"
    META="$(get_provider_meta "$CFG" "$PROVIDER_ID")"
    UPDATED_AT="$(printf '%s' "$META" | node -e 'console.log(JSON.parse(require("fs").readFileSync(0,"utf8")).updatedAt);')"
    BASE_URL="$(printf '%s' "$META" | node -e 'console.log(JSON.parse(require("fs").readFileSync(0,"utf8")).baseUrl);')"

    DISCOVERED=""
    if [ "$CMD" = "refresh-models" ]; then
      assert_supported_openai_bearer "$META" "refresh-models"
      KEY_ENV="${PROVIDER_API_KEY:+PROVIDER_API_KEY}"
      KEY_ENV="${KEY_ENV:-NEW_PROVIDER_API_KEY}"
      if [ -z "${!KEY_ENV:-}" ]; then
        echo "Set PROVIDER_API_KEY in your local environment to refresh models from ${BASE_URL}/models." >&2
        exit 1
      fi
      DISCOVERED="$(discover_models "$BASE_URL" "$KEY_ENV")"
    fi

    VAULT_PATH="$(resolve_vault_path)"
    BACKUP_DIR="$(create_vault_backup "$VAULT_PATH")"
    MERGE_DIR="$(mktemp -d)"
    chmod 700 "$MERGE_DIR"
    MERGE_FILE="$MERGE_DIR/merge.json"
    trap 'rm -rf "$BACKUP_DIR" "$MERGE_DIR"' EXIT

    assert_no_concurrent_edit "$UPDATED_AT"

    # Model-only update: leave p.apiKey empty so upstream preserves the stored credential (R23)
    # and preserves all existing model objects' custom fields (R20)
    printf '%s' "$CFG" | node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(0, "utf8"));
const [pid, cmd, argModels, discovered, outFile] = process.argv.slice(1);
const p = (d.providers || []).find((x) => x && x.id === pid);
if (!p) process.exit(1);
p.models = Array.isArray(p.models) ? p.models : [];
const byId = new Map(p.models.map((m) => [m.id, m]));
if (cmd === "refresh-models") {
  for (const id of discovered.split(",").filter(Boolean)) {
    if (!byId.has(id)) p.models.push({ id, name: id, enabled: true });
  }
} else if (cmd === "add-models") {
  const toAdd = argModels.split(",").map((s) => s.trim()).filter(Boolean);
  if (toAdd.length === 0 || toAdd.some((s) => /[\s\r\n]/.test(s))) {
    console.error("Invalid model list");
    process.exit(1);
  }
  for (const id of toAdd) {
    if (!byId.has(id)) p.models.push({ id, name: id, enabled: true });
  }
} else {
  const toRem = new Set(argModels.split(",").map((s) => s.trim()).filter(Boolean));
  if (toRem.size === 0) { console.error("Specify model IDs to remove."); process.exit(1); }
  const next = p.models.filter((m) => !toRem.has(m.id));
  if (next.length === 0) {
    console.error("Cannot remove all models from provider; use remove --confirm-remove instead.");
    process.exit(1);
  }
  p.models = next;
}
delete p.apiKey;
fs.writeFileSync(outFile, JSON.stringify({ schemaVersion: d.schemaVersion || 1, providers: [p] }), { mode: 0o600 });
' "$PROVIDER_ID" "$CMD" "$ARG_MODELS" "$DISCOVERED" "$MERGE_FILE"

    if ! OUT="$(agy-byom import-config ${CFG_ARGS[@]+"${CFG_ARGS[@]}"} --file "$MERGE_FILE" --mode merge --json 2>&1)" || ! verify_local_config_and_sync; then
      printf '%s\n' "${OUT:-}" | redact_output >&2
      echo "Model update failed; restoring original vault..." >&2
      restore_vault_backup "$BACKUP_DIR" "$VAULT_PATH"
      exit 1
    fi
    printf '%s\n' "$OUT" | redact_output
    ;;

  hide|unhide)
    TARGET="${1:-}"
    if [ -z "$TARGET" ] || [[ "$TARGET" != */* ]]; then
      echo "Usage: $0 $CMD <provider-id/model-id>" >&2
      exit 1
    fi
    FLAG="--${CMD}"
    OUT="$(agy-byom settings ${CFG_ARGS[@]+"${CFG_ARGS[@]}"} "$FLAG" "$TARGET" --sync --json 2>&1)"
    printf '%s\n' "$OUT" | redact_output
    ;;

  remove)
    PROVIDER_ID="${1:-}"
    CONFIRM="${2:-}"
    validate_provider_id "$PROVIDER_ID"
    if [ "$CONFIRM" != "--confirm-remove" ]; then
      echo "Explicit authorization required: pass --confirm-remove to remove provider ${PROVIDER_ID}." >&2
      exit 1
    fi
    CFG="$(export_redacted_config)"
    META="$(get_provider_meta "$CFG" "$PROVIDER_ID")"
    UPDATED_AT="$(printf '%s' "$META" | node -e 'console.log(JSON.parse(require("fs").readFileSync(0,"utf8")).updatedAt);')"

    # Validate routing & fallback references before removal (R22)
    printf '%s' "$CFG" | node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(0, "utf8"));
const prefix = process.argv[1] + "/";
const r = d.routing || {};
const refs = [
  r.defaultModel, r.backgroundModel, r.multimodalModel,
  r.tierMap && r.tierMap.flash, r.tierMap && r.tierMap.flash_lite, r.tierMap && r.tierMap.pro,
  ...(Array.isArray(r.fallbackOrder) ? r.fallbackOrder : []),
].filter((x) => typeof x === "string" && x.startsWith(prefix));
if (refs.length > 0) {
  console.error("Cannot remove provider " + process.argv[1] + ": referenced by active routing/fallback entries (" + refs.join(", ") + "). Clear routing references first.");
  process.exit(1);
}
' "$PROVIDER_ID"

    VAULT_PATH="$(resolve_vault_path)"
    BACKUP_DIR="$(create_vault_backup "$VAULT_PATH")"
    NEXT_DIR="$(mktemp -d)"
    chmod 700 "$NEXT_DIR"
    NEXT_FILE="$NEXT_DIR/replace.json"
    trap 'rm -rf "$BACKUP_DIR" "$NEXT_DIR"' EXIT

    assert_no_concurrent_edit "$UPDATED_AT"

    printf '%s' "$CFG" | node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(0, "utf8"));
const pid = process.argv[1];
d.providers = (d.providers || []).filter((p) => p && p.id !== pid);
fs.writeFileSync(process.argv[2], JSON.stringify(d), { mode: 0o600 });
' "$PROVIDER_ID" "$NEXT_FILE"

    if ! OUT="$(agy-byom import-config ${CFG_ARGS[@]+"${CFG_ARGS[@]}"} --file "$NEXT_FILE" --mode replace --json 2>&1)" || ! verify_local_config_and_sync; then
      printf '%s\n' "${OUT:-}" | redact_output >&2
      echo "Provider removal failed; restoring original vault..." >&2
      restore_vault_backup "$BACKUP_DIR" "$VAULT_PATH"
      exit 1
    fi
    printf '%s\n' "$OUT" | redact_output
    ;;

  test-connectivity)
    PROVIDER_ID="${1:-}"
    MODEL_ID="${2:-}"
    CONFIRM="${3:-}"
    validate_provider_id "$PROVIDER_ID"
    if [ -z "$MODEL_ID" ] || [ "$CONFIRM" != "--confirm-live-probe" ]; then
      echo "Explicit authorization required for live inference probe: $0 test-connectivity <provider-id> <model-id> --confirm-live-probe" >&2
      exit 1
    fi
    OUT="$(agy-byom test-tools ${CFG_ARGS[@]+"${CFG_ARGS[@]}"} --provider "$PROVIDER_ID" --model "$MODEL_ID" --json 2>&1)"
    printf '%s\n' "$OUT" | redact_output
    ;;

  *)
    echo "Usage: $0 [--config path] {list|presets|inspect <id>|rotate-key <id>|refresh-models <id>|add-models <id> <m1,m2>|remove-models <id> <m1,m2>|hide <id/model>|unhide <id/model>|remove <id> --confirm-remove|test-connectivity <id> <model> --confirm-live-probe}" >&2
    exit 1
    ;;
esac
