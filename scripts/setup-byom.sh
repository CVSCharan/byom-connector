#!/usr/bin/env bash
set -euo pipefail

: "${PROVIDER_BASE_URL:?Set PROVIDER_BASE_URL (e.g. https://api.example.com/v1)}"
: "${PROVIDER_API_KEY:?Set PROVIDER_API_KEY}"
PROVIDER_ID="${PROVIDER_ID:-custom}"
PROVIDER_NAME="${PROVIDER_NAME:-$PROVIDER_ID}"
AGY_BYOM_VERSION="${AGY_BYOM_VERSION:-1.6.1}"
BYOM_TIMEOUT_SECONDS="${BYOM_TIMEOUT_SECONDS:-15}"
BYOM_MAX_RETRIES="${BYOM_MAX_RETRIES:-2}"

BASE_URL="${PROVIDER_BASE_URL%/}"
MODELS_URL="${BASE_URL}/models"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18+ is required to parse /models and run agy-byom." >&2
  exit 1
fi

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

PARSE_OUT="$(printf '%s' "$MODELS_JSON" | node -e '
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
const seen = new Set();
const list = [];
for (const m of d.data) {
  if (!m || typeof m.id !== "string") continue;
  const id = m.id.trim();
  if (!id || seen.has(id)) continue;
  if (!m.capabilities) missingCaps++;
  const c = m.capabilities || {};
  if (c.streaming !== false && c.tool_selection_only !== true) {
    seen.add(id);
    list.push(id);
  }
}
if (missingCaps > 0 && list.length > 0) {
  console.error("Warning: " + missingCaps + " model(s) omitted capabilities metadata; run agy-byom test-tools to verify.");
}
process.stdout.write(list.join(","));
')"

MODEL_LIST="$PARSE_OUT"
if [ -z "$MODEL_LIST" ]; then
  echo "No compatible models found at ${MODELS_URL}" >&2
  exit 1
fi

if ! command -v agy-byom >/dev/null 2>&1; then
  echo "==> Installing agy-byom@${AGY_BYOM_VERSION}..."
  npx -y "agy-byom@${AGY_BYOM_VERSION}" install --no-restart
fi

export BYOM_PROVIDER_KEY="$PROVIDER_API_KEY"
trap 'unset BYOM_PROVIDER_KEY' EXIT

if ! agy-byom add-provider \
  --id "$PROVIDER_ID" \
  --name "$PROVIDER_NAME" \
  --api openai-compatible \
  --auth bearer \
  --base-url "$BASE_URL" \
  --api-key-env BYOM_PROVIDER_KEY \
  --model "$MODEL_LIST" \
  --sync \
  --json; then
  echo "agy-byom add-provider failed for provider ${PROVIDER_ID}." >&2
  exit 1
fi

if ! agy-byom sync-antigravity --unlock-orchestrator; then
  echo "agy-byom sync-antigravity failed after registering ${PROVIDER_ID}." >&2
  exit 1
fi

if ! agy-byom doctor --json >/dev/null; then
  echo "agy-byom doctor check failed." >&2
  exit 1
fi

echo "==> Done! Restart Antigravity to see models: $MODEL_LIST"
