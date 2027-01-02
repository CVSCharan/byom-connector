# Evidence Index

## GitHub Actions CI & Playwright Qualification

- **PR #1 CI Run (`fix/s07.2-defect-closure` @ `ddb8e82`)**: [Run 53221823439](https://github.com/CVSCharan/byom-connector/actions/runs/53221823439) — **PASS** (`1m55s`: ESLint, TypeScript, Next.js build, `npm audit`, Gitleaks secret scan, route smoke tests, Playwright 116/116).
- **Playwright Evidence Archive**: Artifact `18434601109` (`2.62 MB`, expiring January 16, 2027) on run `53221823439`.
- **Post-Merge `main` CI Run (`c1573ac`)**: [Run 53222160108](https://github.com/CVSCharan/byom-connector/actions/runs/53222160108) — **PASS**.

## S08 Candidate Lighthouse Qualification (PR #2, Local Production Build)

- **Tooling**: Lighthouse `13.9.1`, `HeadlessChrome/159.0.0.0`
- **Desktop**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`color-contrast: PASS`, `label-content-name-mismatch: PASS`)
  - Raw artifacts: `docs/evidence/S08/lighthouse/desktop.report.json`, `docs/evidence/S08/lighthouse/desktop.report.html`
- **Mobile**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`color-contrast: PASS`, `label-content-name-mismatch: PASS`)
  - Raw artifacts: `docs/evidence/S08/lighthouse/mobile.report.json`, `docs/evidence/S08/lighthouse/mobile.report.html`

## S07.3 Historical Production Lighthouse Baseline (`https://byom-connector.charan-cvs.dev/`)

- **Desktop** (`2027-01-02T00:23:27.711Z`): Performance **97**, Accessibility **96**, Best Practices **100**, SEO **100**
  - Raw artifacts: `docs/evidence/S07.3/lighthouse/desktop.report.json`, `docs/evidence/S07.3/lighthouse/desktop.report.html`
- **Mobile** (`2027-01-02T00:23:42.609Z`): Performance **100**, Accessibility **96**, Best Practices **100**, SEO **100**
  - Raw artifacts: `docs/evidence/S07.3/lighthouse/mobile.report.json`, `docs/evidence/S07.3/lighthouse/mobile.report.html`

## Production Route Smoke Verification

All 12 routes on `https://byom-connector.charan-cvs.dev` returned `HTTP 200`:
`/`, `/docs`, `/docs/getting-started`, `/docs/providers`, `/docs/troubleshooting`, `/changelog`, `/privacy`, `/support`, `/robots.txt`, `/sitemap.xml`, `/icon.svg`, `/opengraph-image`.
