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
- Optional `PROVIDER_ID` (lowercase slug derived from hostname if omitted, e.g. `example`)
- **Do NOT ask the user to paste `PROVIDER_API_KEY` into chat.** Instruct them to export `PROVIDER_API_KEY` in their local terminal environment before running the setup script.

## Step-by-Step Procedure

1. **Have the user set credentials locally in their terminal**
   - Ask the user to set `PROVIDER_BASE_URL`, `PROVIDER_API_KEY`, and optionally `PROVIDER_ID` in their own local shell (never pasted into chat).

2. **Run the hardened setup script (cross-platform)**
   - On **macOS / Linux**:
     ```bash
     export PROVIDER_BASE_URL="https://api.example.com/v1"
     export PROVIDER_API_KEY="<your-local-api-key>"
     export PROVIDER_ID="example"
     bash scripts/setup-byom.sh
     ```
   - On **Windows (PowerShell)**:
     ```powershell
     $env:PROVIDER_BASE_URL = "https://api.example.com/v1"
     $env:PROVIDER_API_KEY = "<your-local-api-key>"
     $env:PROVIDER_ID = "example"
     pwsh -File scripts/setup-byom.ps1
     ```
   - The hardened script handles `/models` discovery with bounded timeouts/retries, filters incompatible or malformed model IDs, installs `agy-byom@1.6.1` if missing, enforces `>= 1.6.0` (1.x) with exit-code verification, passes the key via `curl -K -` stdin / `BYOM_PROVIDER_KEY` env var (`--api-key-env`), redacts CLI output, syncs Antigravity (`--unlock-orchestrator`), and enforces positive `agy-byom doctor --json` health validation.

3. **Optional tool-calling verification**
   - After setup succeeds, the user can optionally verify tool-calling on 1–2 synced models:
     ```bash
     agy-byom test-tools --provider "<provider-id>" --model "<model-id>" --json
     ```

4. **Hand back**
   - Summarize the synced models (never echoing any credential) and tell the user to quit Antigravity completely and reopen it (or run `agy-byom restart-antigravity`) so the model picker loads the new models.

## Provider Lifecycle & Diagnostics Workflows (`scripts/provider-lifecycle.*`)

Route natural-language lifecycle requests through the hardened lifecycle scripts (`scripts/provider-lifecycle.sh` on macOS/Linux, `scripts/provider-lifecycle.ps1` on Windows) or read-only `agy-byom` MCP tools (`byom_status`, `byom_stats`, `byom_routes`, `byom_models`):

- **"List my configured providers"** / **"List available presets"**:
  - Run `bash scripts/provider-lifecycle.sh list` (or `presets`) — read-only, never prints secrets.
- **"Update / rotate my provider API key"** (`openai-compatible` + `bearer` only in S10.3):
  - Instruct the user to export `NEW_PROVIDER_API_KEY` locally (never pasted in chat), then run `bash scripts/provider-lifecycle.sh rotate-key <provider-id>`.
  - Pre-validates against `/models` (preliminary auth check only, not conclusive inference verification), preserves all custom model/provider metadata, checks for concurrent edits, and restores the original vault on failure.
- **"Refresh available models"** / **"Add or remove models"**:
  - Require explicit user confirmation for configuration mutations.
  - `refresh-models <provider-id>` (`openai-compatible` + `bearer` only) preserves the stored credential and existing model metadata.
  - `add-models <provider-id> <m1,m2>` and `remove-models <provider-id> <m1,m2>` do **not** accept or modify API credentials.
- **"Hide / unhide / remove a provider"**:
  - For picker visibility without deletion: `hide <provider-id/model-id>` or `unhide <provider-id/model-id>`.
  - For provider removal: require explicit user confirmation and pass `--confirm-remove`: `remove <provider-id> --confirm-remove` (aborts if active `routing` / `fallbackOrder` entries reference the provider).
- **"Test provider connectivity"**:
  - Local config/sync validation runs automatically without probing upstream models.
  - Live inference/tool-calling probes require explicit operator authorization on a specific approved provider and model: `bash scripts/provider-lifecycle.sh test-connectivity <id> <model> --confirm-live-probe`. Never trigger probes across unrelated providers.

## Intelligent Error Triage (Never Rotate Keys on `429`/`502`/`503`)

| HTTP / Gateway Signal | Likely Cause | Recommended Action |
|-----------------------|--------------|--------------------|
| `401` Unauthorized | Invalid, revoked, or expired API key | Pre-validate and rotate key (`rotate-key <id>`) |
| `403` Forbidden | Insufficient permissions or account/region restriction | Check provider account permissions/tier; do not blindly rotate |
| `429` Too Many Requests | Rate limit or concurrency cap | Back off, retry, or switch to an authorized free fallback |
| `502` / `503` | Upstream gateway failure or temporary service overload | Check `byom_status` circuit breaker (`half-open`/`open`), wait for cooldown, or use an authorized fallback — **never rotate the API key automatically** |
