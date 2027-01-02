---
name: byom-connector
description: >-
  Dynamically connect any OpenAI-compatible AI provider (Base URL + API key) to
  Google Antigravity via agy-byom. Use when a user shares a /v1 Base URL and
  API key and wants to fetch models, register the provider, verify tool-calling,
  and sync them into Antigravity.
---

# BYOM Connector

Follow this cross-platform workflow whenever a user wants to connect any
OpenAI-compatible `/v1` endpoint to Google Antigravity.

## Inputs Needed From User
- `PROVIDER_BASE_URL` (e.g. `https://api.example.com/v1`)
- `PROVIDER_API_KEY` (never echo the raw key back in replies or logs)
- Optional `PROVIDER_ID` (lowercase slug derived from hostname if omitted, e.g. `example`)

## Step-by-Step Procedure

1. **Discover models from `<PROVIDER_BASE_URL>/models`**
   - Call `GET <PROVIDER_BASE_URL>/models` with `Authorization: Bearer <PROVIDER_API_KEY>`.
   - If unreachable, report the network error and stop. If HTTP 401/403, report invalid API key and stop.
   - Filter out models marked `streaming: false` or `tool_selection_only: true` so the chat picker only receives compatible models.

2. **Ensure `agy-byom` is installed (>= 1.6.0)**
   - Check `agy-byom --version`. If missing (requires Node.js 18+), install the pinned version without killing the active Antigravity session:
     ```bash
     npx -y agy-byom@1.6.1 install --no-restart
     ```

3. **Register provider idempotently & sync**
   - Pass the key via an environment variable (`--api-key-env BYOM_PROVIDER_KEY`), never as a CLI literal:
     ```bash
     export BYOM_PROVIDER_KEY="<key>"
     agy-byom add-provider \
       --id "<provider-id>" \
       --name "<Provider Name>" \
       --api openai-compatible \
       --auth bearer \
       --base-url "<PROVIDER_BASE_URL>" \
       --api-key-env BYOM_PROVIDER_KEY \
       --model "<comma-separated-model-ids>" \
       --sync \
       --json
     ```
   - Enable Orchestrator mode for BYOM models:
     ```bash
     agy-byom sync-antigravity --unlock-orchestrator
     ```

4. **Verify gateway & tool-calling**
   - Run `agy-byom doctor --json` and `agy-byom verify`.
   - Test tool-calling on 1–2 key models:
     ```bash
     agy-byom test-tools --provider "<provider-id>" --model "<model-id>" --json
     ```

5. **Hand back**
   - Summarize the synced models and `test-tools` status.
   - Tell the user to quit Antigravity completely and reopen it (or run `agy-byom restart-antigravity`) so the model picker loads the new models.
