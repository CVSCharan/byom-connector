# Evidence Index

## S09 / S09.1 Candidate Qualification (`feat/s09-dx-redesign`)

- **Playwright Suite (Localhost Production Build)**: **150/150 PASS** across 5 viewports (`320×640`, `390×844`, `768×1024`, `1440×900`, `1920×1080`), including WAI-ARIA arrow-key OS tab navigation, starting at Step 1 (`Prerequisites`), `Next step` / `Previous` journey, `Wrap`/`Unwrap` toggle, exact clipboard command contents, separate Advanced/Uninstall blocks, and `0px` horizontal overflow at `320px`.
- **S09 Lighthouse (Localhost Production Build, Lighthouse `13.9.1`, `HeadlessChrome/159.0.0.0`)**:
  - **Desktop**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`docs/evidence/S09/lighthouse/desktop.report.json`, `.html`)
  - **Mobile**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`docs/evidence/S09/lighthouse/mobile.report.json`, `.html`)
- **Known Evidence Gap (F21)**: The hero terminal (`setup-byom.sh — illustrative session`) is clearly labelled as illustrative; authentic runtime screenshots of `agy-byom` and the Antigravity model picker require a live Antigravity GUI session.

## S08 Production Baseline (`https://byom-connector.charan-cvs.dev/`, `main` @ `f69aec4`)

- **PR #2 CI Run**: `266b9dc` (`53223905257`), `8e89bea` (`53224413419`) — **PASS**.
- **Post-Merge `main` CI Run**: [`53225167103`](https://github.com/CVSCharan/byom-connector/actions/runs/53225167103).
- **Live Production Lighthouse**: Desktop **100 / 100 / 100 / 100**, Mobile **100 / 100 / 100 / 100** (`color-contrast: PASS`, `label-content-name-mismatch: PASS`).
- **All 12 Production Routes**: `HTTP 200`.

## S07.3 Historical Baseline

- **PR #1 CI Run (`ddb8e82`)**: [Run 53221823439](https://github.com/CVSCharan/byom-connector/actions/runs/53221823439) — **PASS**, Playwright artifact `18434601109` (`2.62 MB`, expires Jan 16, 2027).
- **Post-Merge `main` CI Run (`c1573ac`)**: [Run 53222160108](https://github.com/CVSCharan/byom-connector/actions/runs/53222160108) — **PASS**.
- **S07.3 Production Lighthouse (`docs/evidence/S07.3/lighthouse/`)**: Desktop **97 / 96 / 100 / 100**, Mobile **100 / 96 / 100 / 100**.
