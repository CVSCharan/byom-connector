# BYOM Connector — Plugin Capability Matrix & Dependency Policy

## Dependency Compatibility Policy

- **Companion CLI**: `agy-byom` pinned by default to **`1.6.1`** (`AGY_BYOM_VERSION` env override supported in both `scripts/setup-byom.sh` and `scripts/setup-byom.ps1`).
- **Runtime Prerequisites**: Node.js 18+, Git, `curl` (macOS/Linux) or PowerShell 5.1+ / 7+ (Windows), and Google Antigravity.

## Capability Matrix

| Capability | Status | Mechanism | Source |
|------------|--------|-----------|--------|
| OpenAI `/v1/models` discovery | Verified (mocked + `agy-byom v1.6.1` doctor) | `GET <BASE_URL>/models` with bounded timeout (`15s` default) & retry on `429`/`503`/network | `scripts/setup-byom.sh`, `scripts/setup-byom.ps1` |
| Auth failure fast-fail (`401`/`403`/`404`) | Verified (deterministic tests) | Exits non-zero on first response without retrying | `scripts/setup-byom.sh`, `scripts/setup-byom.ps1` |
| Capability filtering | Verified (deterministic tests) | Skips `streaming: false` and `tool_selection_only: true`; deduplicates IDs; warns when `capabilities` is omitted | `scripts/setup-byom.sh`, `scripts/setup-byom.ps1` |
| Credential handling | Verified (deterministic tests) | Key passed via `curl -K -` stdin (Unix) and `BYOM_PROVIDER_KEY` env var (`--api-key-env`), unset on exit; zero secrets in repo; stored locally by `agy-byom` | `scripts/setup-byom.sh`, `scripts/setup-byom.ps1` |
| Native exit-code propagation | Verified (deterministic tests) | Checks `$LASTEXITCODE` in PowerShell (`Invoke-NativeChecked`) and `if !` in Bash for `add-provider`, `sync-antigravity`, `doctor` | `scripts/setup-byom.sh`, `scripts/setup-byom.ps1` |
| Live third-party provider qualification (WP04) | Pending operator credentials | Requires operator-authorized `/v1` endpoint & key (`agy-byom test-tools`) | — |
| Live Antigravity GUI picker screenshot (`F21`) | Accepted deferral | Requires live Antigravity GUI session | — |
