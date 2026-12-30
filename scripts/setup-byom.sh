#!/usr/bin/env bash
set -euo pipefail

: "${PROVIDER_BASE_URL:?Set PROVIDER_BASE_URL (e.g. https://api.example.com/v1)}"
: "${PROVIDER_API_KEY:?Set PROVIDER_API_KEY}"
PROVIDER_ID="${PROVIDER_ID:-custom}"
PROVIDER_NAME="${PROVIDER_NAME:-$PROVIDER_ID}"

BASE_URL="${PROVIDER_BASE_URL%/}"

echo "==> Checking ${BASE_URL}/models..."
MODELS_JSON="$(curl -fsS "${BASE_URL}/models" -H "Authorization: Bearer ${PROVIDER_API_KEY}")"

MODEL_LIST="$(printf '%s' "$MODELS_JSON" | node -e '
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(0, "utf8"));
const list = (d.data || []).filter(m => {
  const c = m.capabilities || {};
  return c.streaming !== false && c.tool_selection_only !== true;
}).map(m => m.id);
process.stdout.write(list.join(","));
')"

if [ -z "$MODEL_LIST" ]; then
  echo "No compatible models found at ${BASE_URL}/models" >&2
  exit 1
fi

if ! command -v agy-byom >/dev/null 2>&1; then
  echo "==> Installing agy-byom..."
  npx -y agy-byom@latest install --no-restart
fi

export BYOM_PROVIDER_KEY="$PROVIDER_API_KEY"
agy-byom add-provider \
  --id "$PROVIDER_ID" \
  --name "$PROVIDER_NAME" \
  --api openai-compatible \
  --auth bearer \
  --base-url "$BASE_URL" \
  --api-key-env BYOM_PROVIDER_KEY \
  --model "$MODEL_LIST" \
  --sync \
  --json

agy-byom sync-antigravity --unlock-orchestrator
agy-byom doctor --json >/dev/null
echo "==> Done! Restart Antigravity to see models: $MODEL_LIST"
