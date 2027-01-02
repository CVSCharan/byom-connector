# Evidence Index

## S09.1 Final Candidate Qualification (`feat/s09-dx-redesign`)

- **Playwright Suite (Localhost Production Build)**: **150/150 PASS** across 5 viewports (`320×640`, `390×844`, `768×1024`, `1440×900`, `1920×1080`), including WAI-ARIA arrow-key OS tab navigation, starting at Step 1 (`Prerequisites`), `Next step` / `Previous` journey, `Wrap`/`Unwrap` toggle, exact `toBe()` clipboard command equality for both `macOS / Linux` and `Windows` (both unwrapped and wrapped), separate Advanced/Uninstall blocks, and `0px` horizontal overflow at `320px`.
- **S09.1 Lighthouse (Localhost Production Build, Lighthouse `13.9.1`, `HeadlessChrome/159.0.0.0`)**:
  - **Desktop**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`color-contrast: PASS`)
    - Raw artifacts: `docs/evidence/S09.1/lighthouse/desktop.report.json`, `.html`
  - **Mobile**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`color-contrast: PASS`)
    - Raw artifacts: `docs/evidence/S09.1/lighthouse/mobile.report.json`, `.html`
- **Accepted Runtime-Evidence Deferral (`F21`)**: Authentic runtime screenshots of `agy-byom` and the Antigravity model picker are deferred (not completed runtime verification). The hero terminal (`setup-byom.sh — illustrative session`) remains clearly labelled as illustrative.

## S09 Baseline Qualification (`feat/s09-dx-redesign`, `9cd1531`)

- **S09 Lighthouse (Localhost Production Build, Lighthouse `13.9.1`, `HeadlessChrome/159.0.0.0`)**:
  - **Desktop**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`docs/evidence/S09/lighthouse/desktop.report.json`, `.html`)
  - **Mobile**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`docs/evidence/S09/lighthouse/mobile.report.json`, `.html`)

## S08 Production Baseline (`https://byom-connector.charan-cvs.dev/`, `main` @ `f69aec4`)

- **PR #2 CI Run**: `266b9dc` (`53223905257`), `8e89bea` (`53224413419`) — **PASS**.
- **Post-Merge `main` CI Run**: [`53225167103`](https://github.com/CVSCharan/byom-connector/actions/runs/53225167103).
- **Live Production Lighthouse**: Desktop **100 / 100 / 100 / 100**, Mobile **100 / 100 / 100 / 100** (`color-contrast: PASS`, `label-content-name-mismatch: PASS`).
- **All 12 Production Routes**: `HTTP 200`.

## S07.3 Historical Baseline

- **PR #1 CI Run (`ddb8e82`)**: [Run 53221823439](https://github.com/CVSCharan/byom-connector/actions/runs/53221823439) — **PASS**, Playwright artifact `18434601109` (`2.62 MB`, expires Jan 16, 2027).
- **Post-Merge `main` CI Run (`c1573ac`)**: [Run 53222160108](https://github.com/CVSCharan/byom-connector/actions/runs/53222160108) — **PASS**.
- **S07.3 Production Lighthouse (`docs/evidence/S07.3/lighthouse/`)**: Desktop **97 / 96 / 100 / 100**, Mobile **100 / 96 / 100 / 100**.
