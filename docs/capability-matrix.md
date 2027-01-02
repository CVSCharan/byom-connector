# BYOM Connector — Plugin Capability Matrix & Dependency Policy

## Dependency Compatibility Policy

- **Companion CLI (`agy-byom`)**:
  - **Individually qualified version**: **`1.6.1`** (pinned default `AGY_BYOM_VERSION=1.6.1` in `scripts/setup-byom.sh`, `scripts/setup-byom.ps1`, and `skills/byom-connector/SKILL.md`; `doctor --json` schema verified locally against `v1.6.1`).
  - **Accepted version range**: **`>= 1.6.0` within major `1.x`** (`BYOM_MIN_VERSION=1.6.0` enforced with non-zero exit-code rejection on both newly installed and pre-existing binaries, `R11`/`R12`/`R18`).
- **Runtime Prerequisites**: Node.js 18+, Git, `curl` (macOS/Linux) or PowerShell 5.1+ / 7+ (Windows), and Google Antigravity.

## Capability Matrix

| Capability | Status | Mechanism | Source |
|------------|--------|-----------|--------|
| OpenAI `/v1/models` discovery | Verified (mocked + `agy-byom v1.6.1` doctor) | `GET <BASE_URL>/models` with bounded timeout (`15s` default) & retry on `429`/`503`/network | `scripts/setup-byom.sh`, `scripts/setup-byom.ps1` |
| Auth failure fast-fail (`401`/`403`/`404`) | Verified (deterministic tests) | Exits non-zero on first response without retrying | `scripts/setup-byom.sh`, `scripts/setup-byom.ps1` |
| Capability filtering | Verified (deterministic tests) | Skips `streaming: false` and `tool_selection_only: true`; rejects model IDs with commas/whitespace (`R13`); deduplicates IDs; warns when `capabilities` is omitted (unverified) | `scripts/setup-byom.sh`, `scripts/setup-byom.ps1` |
| Credential handling | Verified (deterministic tests) | Validates URL/ID/key inputs; key passed via `curl -K -` stdin (Unix) and `BYOM_PROVIDER_KEY` env var (`--api-key-env`), unset on exit; redacts downstream CLI output (`[REDACTED]`, `R09`) | `scripts/setup-byom.sh`, `scripts/setup-byom.ps1` |
| Health & exit-code validation | Verified (deterministic tests) | Checks `$LASTEXITCODE` / `if !`, stops immediately on earlier step failure, and parses `agy-byom doctor --json` (`ok`, `validationOk`, `antigravity.inSync`, `R08`) | `scripts/setup-byom.sh`, `scripts/setup-byom.ps1` |
| Live third-party provider qualification (WP04) | Preflight accepted; execution operator-gated | OpenRouter `google/gemma-4-26b-a4b-it:free` (`$0`, `tools` verified); requires isolated single-model registration in operator local terminal | — |
| Live Antigravity GUI picker screenshot (`F21`) | Accepted deferral | Requires live Antigravity GUI session | — |
| Provider lifecycle & key rotation (`S10.3` / `S10.3.1`) | **Implemented & Tested (mocked + isolated `agy-byom v1.6.1` contract test)** | `openai-compatible` + `bearer` `rotate-key` & `refresh-models` (preliminary `/models` check, field-level `import-config --mode merge`, `0600` vault backup/restore rollback, `updatedAt` concurrency check); model-only `add-models`/`remove-models` (no credential mutation); routing-checked `remove --confirm-remove`; explicit-gate `test-connectivity --confirm-live-probe` (no automatic `doctor` probes) | `scripts/provider-lifecycle.sh`, `scripts/provider-lifecycle.ps1`, `tests/runtime/test-lifecycle.mjs` |
| Error-class triage (`401`/`403` vs `429` vs `502`/`503`) | **Implemented (skill guidance)** | Distinguishes auth failures from rate limits & upstream outages; never auto-rotates keys on `429`/`502`/`503` | `skills/byom-connector/SKILL.md` |
| Multi-IDE Client Adapter Layer & CVSTHRA backend (`S13`–`S15`) | **Proposed (`v2.0`–`v2.1`, not yet implemented)** | Modular client adapters (`Antigravity`, `VS Code`, `Continue`, `Cline`, `Roo Code`, `OpenCode`, `Aider`, etc.) + optional CVSTHRA gateway backend | `docs/product-roadmap.md`, `docs/extensibility-architecture.md` |
