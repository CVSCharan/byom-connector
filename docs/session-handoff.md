# Session Handoff

## Completed in S10 (`feat/s10-runtime-reliability`, Issue #5)

1. **Hardened Setup Scripts (`R01`–`R07`)**:
   - `R01`: Added `Invoke-NativeChecked` (`$LASTEXITCODE` check) in `scripts/setup-byom.ps1` and explicit `if !` checks in `scripts/setup-byom.sh`.
   - `R02`: Pinned `agy-byom` default to `1.6.1` (`AGY_BYOM_VERSION` override supported).
   - `R03`: Added `15s` connect/request timeouts (`BYOM_TIMEOUT_SECONDS`) and bounded retries (`BYOM_MAX_RETRIES=2`) on transient `429`/`503`/network errors only, with fast-fail on `401`/`403`/`404`.
   - `R04`: Validated JSON `data` array, trimmed/deduplicated model IDs, and warned when `capabilities` metadata is omitted.
   - `R05`: Added clear step-level error messages and idempotent re-run handling.
   - `R06`: Quoted `"<id>"` and `"<model>"` in `README.md`.
   - `R07`: Passed Bearer token via `curl -K -` stdin on Unix (not CLI argv), kept `BYOM_PROVIDER_KEY` scoped and unset on exit, and verified zero secret leakage in stdout/stderr.
2. **Cross-Platform Deterministic Integration Tests & CI**:
   - Added `tests/runtime/test-setup.mjs` + mock `agy-byom` fixtures (`tests/runtime/fixtures/`) and `.github/workflows/runtime-ci.yml` (`ubuntu-latest` + `windows-latest`).
   - Verified `bash -n scripts/setup-byom.sh` and `node tests/runtime/test-setup.mjs` locally on `darwin` (`ALL RUNTIME INTEGRATION TESTS PASSED`).
   - **S10.1 Closure**: Resolved `R08`–`R15` (doctor JSON health validation, downstream output redaction, input/model ID validation, version floor `>= 1.6.0` across scripts & `SKILL.md`, stateful repeated-setup & partial-failure tests, and `ubuntu-latest` / `windows-latest` / `macos-latest` Runtime CI + Gitleaks).
   - **S10.2 Remediation**: Resolved `R16`–`R18` (removed raw API key from child-process `argv` in `setup-byom.sh`, enforced positive `doctor --json` schema validation requiring `ok === true`, `validationOk === true`, and `antigravity.inSync === true`, enforced exit-code check + redacted diagnostics on `agy-byom --version`, narrowed `.gitleaks.toml` allowlist to exact finding fingerprint, routed `skills/byom-connector/SKILL.md` through hardened scripts without pasting keys into chat, distinguished individually qualified `1.6.1` vs accepted `>= 1.6.0` range in `docs/capability-matrix.md`, and added regression tests for `R16`–`R18` and partial-sync recovery).
   - Real third-party provider qualification (WP04) remains pending operator-authorized credentials; `F21` remains an accepted runtime-evidence deferral.

## Next Owner Actions

- Review and authorize merge of PR #6 (`feat/s10-runtime-reliability`) once S10.2 `Runtime CI` (`ubuntu-latest`, `windows-latest`, `macos-latest`, `secret-scan`) passes.
- Keep PR #7 (`feat/ui-codeblock-stepper-polish`) separate and on **HOLD** for independent visual/accessibility review.
- (Optional WP04) Supply an operator-authorized free `/v1` endpoint/key if you want live `agy-byom test-tools` execution recorded.
- Keep Marketplace submission on **HOLD** until S11 authorization.
