#!/usr/bin/env bash
set -euo pipefail

BYOM_MIN_VERSION="${BYOM_MIN_VERSION:-1.6.0}"
BYOM_TIMEOUT_SECONDS="${BYOM_TIMEOUT_SECONDS:-15}"
BYOM_MAX_RETRIES="${BYOM_MAX_RETRIES:-2}"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18+ is required." >&2
  exit 1
fi

if ! command -v agy-byom >/dev/null 2>&1; then
  echo "agy-byom is not installed. Run scripts/setup-byom.sh first." >&2
  exit 1
fi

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

validate_doctor_json() {
  local doctor_out
  if ! doctor_out="$(agy-byom doctor --json 2>&1)"; then
    printf '%s\n' "$doctor_out" | redact_output >&2
    echo "agy-byom doctor check failed." >&2
    return 1
  fi
  if ! printf '%s' "$doctor_out" | node -e '
const fs = require("fs");
let d;
try {
  d = JSON.parse(fs.readFileSync(0, "utf8"));
} catch {
  console.error("agy-byom doctor --json returned invalid JSON.");
  process.exit(1);
}
for (const key of ["ok", "validationOk", "antigravity", "antigravity.inSync"]) {
  let obj = d;
  for (const part of key.split(".")) {
    if (obj === null || obj === undefined || typeof obj !== "object" || !(part in obj)) {
      console.error("Missing required doctor field: " + key);
      process.exit(1);
    }
    obj = obj[part];
  }
}
if (d.ok !== true || d.validationOk !== true || d.antigravity.inSync !== true) {
  console.error("agy-byom doctor reported unhealthy or invalid state (ok, validationOk, and antigravity.inSync must be boolean true).");
  process.exit(1);
}
'; then
    return 1
  fi
}

export_redacted_config() {
  local raw
  if ! raw="$(agy-byom export-config --format json 2>&1)"; then
    printf '%s\n' "$raw" | redact_output >&2
    echo "agy-byom export-config failed." >&2
    return 1
  fi
  printf '%s' "$raw"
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
  api: p.api || "openai-compatible",
  auth: p.auth || "bearer",
  baseUrl: (p.baseUrl || p.base_url || "").replace(/\/+$/, ""),
  models,
}));
' "$provider_id"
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
  if printf '%s' "$key_val" | node -e 'const fs=require("fs"); if (/[\r\n"]/.test(fs.readFileSync(0,"utf8"))) process.exit(1);'; then
    :
  else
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
    )" || http_code="000"
    models_json="$(cat "$tmp_body")"
    rm -f "$tmp_body"

    if [ "$http_code" = "200" ]; then
      break
    fi
    if [ "$http_code" = "401" ] || [ "$http_code" = "403" ] || [ "$http_code" = "404" ]; then
      echo "Preflight /models check failed with HTTP ${http_code} at ${models_url}. (Note: /models is a preliminary auth check, not conclusive inference verification.)" >&2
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
const providers = Array.isArray(d.providers) ? d.providers : Object.entries(d.providers || {}).map(([id, v]) => ({ id, ...v }));
const summary = providers.map((p) => ({
  id: p.id,
  name: p.name || p.id,
  api: p.api || "unknown",
  baseUrl: p.baseUrl || p.base_url || "",
  modelCount: Array.isArray(p.models) ? p.models.length : (typeof p.models === "string" && p.models ? p.models.split(",").length : 0),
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
    META="$(get_provider_meta "$CFG" "$PROVIDER_ID")"
    printf '%s\n' "$META"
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
    BASE_URL="$(printf '%s' "$META" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.baseUrl);')"
    P_NAME="$(printf '%s' "$META" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.name);')"
    P_API="$(printf '%s' "$META" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.api);')"
    P_AUTH="$(printf '%s' "$META" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.auth);')"
    P_MODELS="$(printf '%s' "$META" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log((d.models||[]).join(","));')"

    if [ -z "$BASE_URL" ] || [ -z "$P_MODELS" ]; then
      echo "Cannot rotate key: existing provider ${PROVIDER_ID} is missing baseUrl or models." >&2
      exit 1
    fi

    echo "==> Pre-validating replacement key against ${BASE_URL}/models (preliminary auth check)..."
    discover_models "$BASE_URL" "$KEY_ENV" >/dev/null

    BACKUP_FILE="$(mktemp)"
    printf '%s' "$CFG" > "$BACKUP_FILE"
    export BYOM_PROVIDER_KEY="${!KEY_ENV}"
    trap 'unset BYOM_PROVIDER_KEY; rm -f "$BACKUP_FILE"' EXIT

    if ! OUT="$(agy-byom add-provider \
      --id "$PROVIDER_ID" \
      --name "$P_NAME" \
      --api "$P_API" \
      --auth "$P_AUTH" \
      --base-url "$BASE_URL" \
      --api-key-env BYOM_PROVIDER_KEY \
      --model "$P_MODELS" \
      --sync \
      --json 2>&1)" || ! validate_doctor_json; then
      printf '%s\n' "${OUT:-}" | redact_output >&2
      echo "Key rotation failed; attempting rollback from redacted backup..." >&2
      agy-byom import-config --file "$BACKUP_FILE" --mode replace --sync --json 2>&1 | redact_output >&2 || true
      exit 1
    fi
    printf '%s\n' "$OUT" | redact_output
    echo "==> Rotated key for ${PROVIDER_ID} while preserving ${P_MODELS}."
    ;;

  refresh-models|add-models|remove-models)
    PROVIDER_ID="${1:-}"
    ARG_MODELS="${2:-}"
    validate_provider_id "$PROVIDER_ID"
    KEY_ENV="${PROVIDER_API_KEY:+PROVIDER_API_KEY}"
    KEY_ENV="${KEY_ENV:-NEW_PROVIDER_API_KEY}"
    if [ -z "${!KEY_ENV:-}" ]; then
      echo "Set PROVIDER_API_KEY in your local environment to update provider ${PROVIDER_ID}." >&2
      exit 1
    fi

    CFG="$(export_redacted_config)"
    META="$(get_provider_meta "$CFG" "$PROVIDER_ID")"
    BASE_URL="$(printf '%s' "$META" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.baseUrl);')"
    P_NAME="$(printf '%s' "$META" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.name);')"
    P_API="$(printf '%s' "$META" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.api);')"
    P_AUTH="$(printf '%s' "$META" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log(d.auth);')"
    EXISTING_MODELS="$(printf '%s' "$META" | node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8")); console.log((d.models||[]).join(","));')"

    if [ "$CMD" = "refresh-models" ]; then
      DISCOVERED="$(discover_models "$BASE_URL" "$KEY_ENV")"
      NEW_MODELS="$(node -e '
const existing = (process.argv[1] || "").split(",").filter(Boolean);
const discovered = (process.argv[2] || "").split(",").filter(Boolean);
console.log(Array.from(new Set([...existing, ...discovered])).join(","));
' "$EXISTING_MODELS" "$DISCOVERED")"
    elif [ "$CMD" = "add-models" ]; then
      NEW_MODELS="$(node -e '
const existing = (process.argv[1] || "").split(",").filter(Boolean);
const toAdd = (process.argv[2] || "").split(",").map(s=>s.trim()).filter(Boolean);
if (toAdd.length === 0 || toAdd.some(s=>/[\s\r\n]/.test(s))) { console.error("Invalid model list"); process.exit(1); }
console.log(Array.from(new Set([...existing, ...toAdd])).join(","));
' "$EXISTING_MODELS" "$ARG_MODELS")"
    else
      NEW_MODELS="$(node -e '
const existing = (process.argv[1] || "").split(",").filter(Boolean);
const toRemove = new Set((process.argv[2] || "").split(",").map(s=>s.trim()).filter(Boolean));
const next = existing.filter(m => !toRemove.has(m));
if (next.length === 0) { console.error("Cannot remove all models from provider; use remove --confirm-remove instead."); process.exit(1); }
console.log(next.join(","));
' "$EXISTING_MODELS" "$ARG_MODELS")"
    fi

    BACKUP_FILE="$(mktemp)"
    printf '%s' "$CFG" > "$BACKUP_FILE"
    export BYOM_PROVIDER_KEY="${!KEY_ENV}"
    trap 'unset BYOM_PROVIDER_KEY; rm -f "$BACKUP_FILE"' EXIT

    if ! OUT="$(agy-byom add-provider \
      --id "$PROVIDER_ID" \
      --name "$P_NAME" \
      --api "$P_API" \
      --auth "$P_AUTH" \
      --base-url "$BASE_URL" \
      --api-key-env BYOM_PROVIDER_KEY \
      --model "$NEW_MODELS" \
      --sync \
      --json 2>&1)" || ! validate_doctor_json; then
      printf '%s\n' "${OUT:-}" | redact_output >&2
      agy-byom import-config --file "$BACKUP_FILE" --mode replace --sync --json 2>&1 | redact_output >&2 || true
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
    OUT="$(agy-byom settings "$FLAG" "$TARGET" --sync --json 2>&1)"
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
    # Verify provider exists first
    get_provider_meta "$CFG" "$PROVIDER_ID" >/dev/null
    NEXT_FILE="$(mktemp)"
    trap 'rm -f "$NEXT_FILE"' EXIT
    printf '%s' "$CFG" | node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(0, "utf8"));
const pid = process.argv[1];
if (Array.isArray(d.providers)) {
  d.providers = d.providers.filter((p) => p && p.id !== pid);
} else if (d.providers && typeof d.providers === "object") {
  delete d.providers[pid];
}
fs.writeFileSync(process.argv[2], JSON.stringify(d));
' "$PROVIDER_ID" "$NEXT_FILE"
    OUT="$(agy-byom import-config --file "$NEXT_FILE" --mode replace --sync --json 2>&1)"
    printf '%s\n' "$OUT" | redact_output
    validate_doctor_json
    ;;

  *)
    echo "Usage: $0 {list|presets|inspect <id>|rotate-key <id>|refresh-models <id>|add-models <id> <m1,m2>|remove-models <id> <m1,m2>|hide <id/model>|unhide <id/model>|remove <id> --confirm-remove}" >&2
    exit 1
    ;;
esac
