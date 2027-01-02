# Evidence Index

## S10.2 Runtime Reliability Qualification (`feat/s10-runtime-reliability`, PR #6)

- **Verified Code & Test Head (`a5597d2`)**: [Run 53270839721](https://github.com/CVSCharan/byom-connector/actions/runs/53270839721) — **PASS** (`secret-scan`, `ubuntu-latest`, `windows-latest`, `macos-latest`), plus Vercel Preview checks.
- **Local Qualification (`darwin`)**: `bash -n scripts/setup-byom.sh && node tests/runtime/test-setup.mjs` — **PASS** (`ALL S10.2 RUNTIME INTEGRATION TESTS PASSED on darwin`), covering `R01`–`R18` including version-output stdin parsing (`R16` residual), sanitized fixed doctor diagnostics (`R09` residual), child-process `argv` inspection (`R16`), positive `agy-byom doctor --json` schema validation rejecting `{}` and missing `antigravity` (`R17`), non-zero `agy-byom --version` exit-code rejection (`R18`), and partial-sync failure followed by stateful recovery preserving unrelated providers.
- **Earlier S10.2 / S10.1 Checkpoints**: [Run 53269866261](https://github.com/CVSCharan/byom-connector/actions/runs/53269866261) (`f2c1aa6` — **PASS**), [Run 53231454915](https://github.com/CVSCharan/byom-connector/actions/runs/53231454915) (`ecbc34a` — **PASS**).
- **WP04 (Live third-party provider)** & **`F21` (Live Antigravity GUI picker screenshot)**: Operator-gated deferrals (no live credentials or GUI session exercised).

## S09 Production Qualification (`https://byom-connector.charan-cvs.dev/`, `main` @ `9df1a63`)

- **PR #4 CI Run (`d938778`)**: [Run 53227913016](https://github.com/CVSCharan/byom-connector/actions/runs/53227913016) — **PASS (`2m23s`)**, Playwright artifact `18437495382`.
- **Post-Merge `main` CI Run (`9df1a63`)**: [Run 53228398680](https://github.com/CVSCharan/byom-connector/actions/runs/53228398680) — **PASS (`2m18s`)**.
- **All 12 Production Routes**: `HTTP 200` (`/`, `/docs`, `/docs/getting-started`, `/docs/providers`, `/docs/troubleshooting`, `/changelog`, `/privacy`, `/support`, `/robots.txt`, `/sitemap.xml`, `/icon.svg`, `/opengraph-image`).
- **Live Production Lighthouse (Lighthouse `13.9.1`, `HeadlessChrome/159.0.0.0`)**:
  - **Desktop**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`color-contrast: PASS`)
    - Raw artifacts: `docs/evidence/S09-prod/lighthouse/desktop.report.json`, `.html`
  - **Mobile**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`color-contrast: PASS`)
    - Raw artifacts: `docs/evidence/S09-prod/lighthouse/mobile.report.json`, `.html`
- **Accepted Runtime-Evidence Deferral (`F21`)**: Authentic runtime screenshots of `agy-byom` and the Antigravity model picker are deferred (not completed runtime verification). The hero terminal (`setup-byom.sh — illustrative session`) remains clearly labelled as illustrative.

## S09.1 & S09 Localhost Candidate Qualification (`feat/s09-dx-redesign`)

- **Playwright Suite (Localhost Production Build)**: **150/150 PASS** across 5 viewports (`320×640`, `390×844`, `768×1024`, `1440×900`, `1920×1080`), including WAI-ARIA arrow-key OS tab navigation, starting at Step 1 (`Prerequisites`), `Next step` / `Previous` journey, `Wrap`/`Unwrap` toggle, exact `toBe()` clipboard command equality for both `macOS / Linux` and `Windows` (both unwrapped and wrapped), separate Advanced/Uninstall blocks, and `0px` horizontal overflow at `320px`.
- **S09.1 Candidate Lighthouse (`docs/evidence/S09.1/lighthouse/`)**: Desktop **100 / 100 / 100 / 100**, Mobile **100 / 100 / 100 / 100**.
- **S09 Baseline Lighthouse (`docs/evidence/S09/lighthouse/`)**: Desktop **100 / 100 / 100 / 100**, Mobile **100 / 100 / 100 / 100**.

## S08 & S07.3 Historical Baselines

- **S08 Post-Merge `main` CI (`f69aec4`)**: [Run 53225167103](https://github.com/CVSCharan/byom-connector/actions/runs/53225167103) — Live Production Lighthouse Desktop/Mobile **100 / 100 / 100 / 100**.
- **S07.3 PR #1 CI (`ddb8e82`)**: [Run 53221823439](https://github.com/CVSCharan/byom-connector/actions/runs/53221823439) — **PASS**, Playwright artifact `18434601109` (`2.62 MB`, expires Jan 16, 2027); S07.3 Production Lighthouse (`docs/evidence/S07.3/lighthouse/`): Desktop **97 / 96 / 100 / 100**, Mobile **100 / 96 / 100 / 100**.
