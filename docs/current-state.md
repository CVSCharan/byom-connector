# Current State

- **Product**: BYOM Connector (`cvsthra`)
- **Repository**: `https://github.com/CVSCharan/byom-connector`
- **Production `main`**: `cccb442` (S09 closed; website live at `https://byom-connector.charan-cvs.dev`, UI design frozen)
- **Active S10 branch**: `feat/s10-runtime-reliability` (PR #6, Issue #5) — `R01`–`R18` hardened (positive `doctor --json` schema validation, zero credential in child-process argv, version exit-code check + redacted diagnostics, narrowed Gitleaks fingerprint allowlist, `SKILL.md` routed through hardened scripts), cross-platform deterministic integration suite (`tests/runtime/test-setup.mjs`), and `runtime-ci.yml` (`ubuntu-latest`, `windows-latest`, `macos-latest`, `secret-scan`)
- **Separate UI polish branch**: `feat/ui-codeblock-stepper-polish` (PR #7 @ `acef4e7`) — **HOLD** for separate owner visual/accessibility review
- **Marketplace submission**: **HOLD** (awaiting owner contact details and explicit authorization)
