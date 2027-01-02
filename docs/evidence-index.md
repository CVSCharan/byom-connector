# Evidence Index

## S10.3.1 Provider Lifecycle Transaction Safety (`feat/s10.3-provider-lifecycle`, PR #9, Issue #8)

- **Local Qualification (`darwin`)**: `bash -n scripts/setup-byom.sh && bash -n scripts/provider-lifecycle.sh && node tests/runtime/test-setup.mjs && node tests/runtime/test-lifecycle.mjs` — **PASS** (`ALL S10.2 RUNTIME INTEGRATION TESTS PASSED on darwin`, `ALL S10.3.1 PROVIDER LIFECYCLE TESTS PASSED on darwin`), including `R19`–`R24`: old-key/new-key vault restoration on rollback, full model/provider metadata preservation via `import-config --mode merge`, concurrency conflict rejection (`updatedAt`), routing-reference guard on `remove`, `openai-compatible` + `bearer` protocol guard, zero automatic `doctor` / unauthorized probes, and an isolated contract test against real `agy-byom v1.6.1`.
- **S10.3 Initial CI (`30a1199`)**: [Run 53274678254](https://github.com/CVSCharan/byom-connector/actions/runs/53274678254) — **PASS** (`secret-scan`, `ubuntu-latest`, `windows-latest`, `macos-latest`).
- **WP04 / `F21`**: Independently operator-gated (not executed in S10.3/S10.3.1).

## S10 Post-Merge `main` Qualification (`main` @ `827e67c`, PR #6 Merged, Issue #5 Closed)

- **Post-Merge `main` Runtime CI (`827e67c`)**: [Run 53271462496](https://github.com/CVSCharan/byom-connector/actions/runs/53271462496) — **PASS** (`secret-scan` 8s, `ubuntu-latest` 17s, `windows-latest` 35s, `macos-latest` 25s).
- **S09 Production Website (`https://byom-connector.charan-cvs.dev`)**: Verified unaffected — all 12 production routes returned `HTTP 200` post-merge.
- **S10.2 PR #6 Verified Code Head (`a5597d2`, final PR head `fa133de`)**: [Run 53270839721](https://github.com/CVSCharan/byom-connector/actions/runs/53270839721) — **PASS** (`secret-scan`, `ubuntu-latest`, `windows-latest`, `macos-latest`, Vercel), plus local `darwin` pass (`ALL S10.2 RUNTIME INTEGRATION TESTS PASSED on darwin`).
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
