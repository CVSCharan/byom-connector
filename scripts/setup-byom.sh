#!/usr/bin/env bash
set -euo pipefail

: "${PROVIDER_BASE_URL:?Set PROVIDER_BASE_URL (e.g. https://api.example.com/v1)}"
: "${PROVIDER_API_KEY:?Set PROVIDER_API_KEY}"
PROVIDER_ID="${PROVIDER_ID:-custom}"
PROVIDER_NAME="${PROVIDER_NAME:-$PROVIDER_ID}"
AGY_BYOM_VERSION="${AGY_BYOM_VERSION:-1.6.1}"
BYOM_MIN_VERSION="${BYOM_MIN_VERSION:-1.6.0}"
BYOM_TIMEOUT_SECONDS="${BYOM_TIMEOUT_SECONDS:-15}"
BYOM_MAX_RETRIES="${BYOM_MAX_RETRIES:-2}"

BASE_URL="${PROVIDER_BASE_URL%/}"
MODELS_URL="${BASE_URL}/models"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18+ is required to parse /models and run agy-byom." >&2
  exit 1
fi

# Validate inputs before passing to curl or CLI
node -e '
const [baseUrl, providerId] = process.argv.slice(1);
const apiKey = process.env.PROVIDER_API_KEY || "";
if (!/^https?:\/\/[^\s"]+$/i.test(baseUrl)) {
  console.error("Invalid PROVIDER_BASE_URL: must be an http(s) URL without whitespace or quotes.");
  process.exit(1);
}
if (/[\r\n"]/.test(apiKey)) {
  console.error("Invalid PROVIDER_API_KEY: contains disallowed newline or quote characters.");
  process.exit(1);
}
if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(providerId)) {
  console.error("Invalid PROVIDER_ID: use 1-64 alphanumeric, dot, underscore, or hyphen characters.");
  process.exit(1);
}
' "$BASE_URL" "$PROVIDER_ID"

redact_output() {
  node -e '
const fs = require("fs");
const key = process.env.PROVIDER_API_KEY || "";
let text = fs.readFileSync(0, "utf8");
if (key) text = text.split(key).join("[REDACTED]");
process.stdout.write(text);
'
}

check_agy_version() {
  local ver_raw
  if ! ver_raw="$(agy-byom --version 2>&1)"; then
    echo "agy-byom --version failed: $(printf '%s' "$ver_raw" | redact_output)" >&2
    exit 1
  fi
  if ! node -e '
const [raw, minVer] = process.argv.slice(1);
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
' "$ver_raw" "$BYOM_MIN_VERSION"; then
    echo "Unsupported agy-byom version ($(printf '%s' "$ver_raw" | redact_output)). Expected >= ${BYOM_MIN_VERSION} (1.x)." >&2
    exit 1
  fi
}

echo "==> Checking ${MODELS_URL}..."
MODELS_JSON=""
ATTEMPT=0
while :; do
  ATTEMPT=$((ATTEMPT + 1))
  TMP_BODY="$(mktemp)"
  HTTP_CODE="$(
    printf 'header = "Authorization: Bearer %s"\n' "$PROVIDER_API_KEY" | \
      curl -sS -K - \
        --connect-timeout "$BYOM_TIMEOUT_SECONDS" \
        --max-time "$BYOM_TIMEOUT_SECONDS" \
        -o "$TMP_BODY" \
        -w "%{http_code}" \
        "$MODELS_URL" 2>/dev/null
  )" || HTTP_CODE="000"
  MODELS_JSON="$(cat "$TMP_BODY")"
  rm -f "$TMP_BODY"

  if [ "$HTTP_CODE" = "200" ]; then
    break
  fi

  if [ "$HTTP_CODE" = "401" ] || [ "$HTTP_CODE" = "403" ] || [ "$HTTP_CODE" = "404" ]; then
    echo "Provider discovery failed with HTTP ${HTTP_CODE} at ${MODELS_URL}." >&2
    exit 1
  fi

  if [ "$ATTEMPT" -le "$BYOM_MAX_RETRIES" ] && { [ "$HTTP_CODE" = "429" ] || [ "$HTTP_CODE" = "503" ] || [ "$HTTP_CODE" = "000" ]; }; then
    sleep 1
    continue
  fi

  echo "Provider discovery failed (HTTP ${HTTP_CODE}) at ${MODELS_URL}." >&2
  exit 1
done

MODEL_LIST="$(printf '%s' "$MODELS_JSON" | node -e '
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
let missingCaps = 0;
let invalidIds = 0;
const seen = new Set();
const list = [];
for (const m of d.data) {
  if (!m || typeof m.id !== "string") continue;
  const id = m.id.trim();
  if (!id) continue;
  if (/[,\s\r\n]/.test(id)) {
    invalidIds++;
    continue;
  }
  if (seen.has(id)) continue;
  if (!m.capabilities) missingCaps++;
  const c = m.capabilities || {};
  if (c.streaming !== false && c.tool_selection_only !== true) {
    seen.add(id);
    list.push(id);
  }
}
if (invalidIds > 0) {
  console.error("Warning: skipped " + invalidIds + " invalid model ID(s) containing commas or whitespace.");
}
if (missingCaps > 0 && list.length > 0) {
  console.error("Warning: " + missingCaps + " model(s) omitted capabilities metadata (unverified); run agy-byom test-tools to verify.");
}
process.stdout.write(list.join(","));
')"

if [ -z "$MODEL_LIST" ]; then
  echo "No compatible models found at ${MODELS_URL}" >&2
  exit 1
fi

if ! command -v agy-byom >/dev/null 2>&1; then
  echo "==> Installing agy-byom@${AGY_BYOM_VERSION}..."
  npx -y "agy-byom@${AGY_BYOM_VERSION}" install --no-restart 2>&1 | redact_output
fi
check_agy_version

export BYOM_PROVIDER_KEY="$PROVIDER_API_KEY"
trap 'unset BYOM_PROVIDER_KEY' EXIT

if ! ADD_OUT="$(agy-byom add-provider \
  --id "$PROVIDER_ID" \
  --name "$PROVIDER_NAME" \
  --api openai-compatible \
  --auth bearer \
  --base-url "$BASE_URL" \
  --api-key-env BYOM_PROVIDER_KEY \
  --model "$MODEL_LIST" \
  --sync \
  --json 2>&1)"; then
  printf '%s\n' "$ADD_OUT" | redact_output >&2
  echo "agy-byom add-provider failed for provider ${PROVIDER_ID}." >&2
  exit 1
fi
printf '%s\n' "$ADD_OUT" | redact_output

if ! SYNC_OUT="$(agy-byom sync-antigravity --unlock-orchestrator 2>&1)"; then
  printf '%s\n' "$SYNC_OUT" | redact_output >&2
  echo "agy-byom sync-antigravity failed after registering ${PROVIDER_ID}. Re-run: agy-byom sync-antigravity --unlock-orchestrator" >&2
  exit 1
fi
printf '%s\n' "$SYNC_OUT" | redact_output

if ! DOCTOR_OUT="$(agy-byom doctor --json 2>&1)"; then
  printf '%s\n' "$DOCTOR_OUT" | redact_output >&2
  echo "agy-byom doctor check failed." >&2
  exit 1
fi

if ! printf '%s' "$DOCTOR_OUT" | node -e '
const fs = require("fs");
let d;
try {
  d = JSON.parse(fs.readFileSync(0, "utf8"));
} catch {
  console.error("agy-byom doctor --json returned invalid JSON.");
  process.exit(1);
}
const required = ["ok", "validationOk", "antigravity", "antigravity.inSync"];
for (const key of required) {
  const parts = key.split(".");
  let obj = d;
  for (const part of parts) {
    if (obj === null || obj === undefined || typeof obj !== "object") {
      console.error(`Missing required doctor field: ${key}`);
      process.exit(1);
    }
    obj = obj[part];
  }
}
if (d.ok !== true || d.validationOk !== true || d.antigravity?.inSync !== true) {
  console.error("agy-byom doctor reported unhealthy state (ok=" + d.ok + ", validationOk=" + d.validationOk + ", inSync=" + d.antigravity?.inSync + ").");
  process.exit(1);
}
process.exit(0);
'; then
  printf '%s\n' "$DOCTOR_OUT" | redact_output >&2
  exit 1
fi

echo "==> Done! Restart Antigravity to see models: $MODEL_LIST"
