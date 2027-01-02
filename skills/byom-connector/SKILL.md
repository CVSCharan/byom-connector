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
