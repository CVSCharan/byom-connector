# Evidence Index

## GitHub Actions CI & Playwright Qualification

- **PR #1 CI Run (`fix/s07.2-defect-closure` @ `ddb8e82`)**: [Run 53221823439](https://github.com/CVSCharan/byom-connector/actions/runs/53221823439) — **PASS** (`1m55s`: ESLint, TypeScript, Next.js build, `npm audit`, Gitleaks secret scan, route smoke tests, Playwright 116/116).
- **Playwright Evidence Archive**: Artifact `18434601109` (`2.62 MB`, expiring January 16, 2027) on run `53221823439`.
- **Post-Merge `main` CI Run (`c1573ac`)**: [Run 53222160108](https://github.com/CVSCharan/byom-connector/actions/runs/53222160108) — **PASS**.

## Production Lighthouse Qualification (`https://byom-connector.charan-cvs.dev/`)

- **Tooling**: Lighthouse `13.9.1`, `HeadlessChrome/159.0.0.0`
- **Desktop** (`2027-01-02T00:23:27.711Z`, `formFactor: desktop`):
  - Performance: **97** (target ≥ 90)
  - Accessibility: **96** (target ≥ 95)
  - Best Practices: **100** (target ≥ 95)
  - SEO: **100** (target ≥ 95)
  - Raw artifacts: `docs/evidence/S07.3/lighthouse/desktop.report.json`, `docs/evidence/S07.3/lighthouse/desktop.report.html`
- **Mobile** (`2027-01-02T00:23:42.609Z`, `formFactor: mobile`):
  - Performance: **100** (target ≥ 90)
  - Accessibility: **96** (target ≥ 95)
  - Best Practices: **100** (target ≥ 95)
  - SEO: **100** (target ≥ 95)
  - Raw artifacts: `docs/evidence/S07.3/lighthouse/mobile.report.json`, `docs/evidence/S07.3/lighthouse/mobile.report.html`

## Production Route Smoke Verification

All 12 routes on `https://byom-connector.charan-cvs.dev` returned `HTTP 200`:
`/`, `/docs`, `/docs/getting-started`, `/docs/providers`, `/docs/troubleshooting`, `/changelog`, `/privacy`, `/support`, `/robots.txt`, `/sitemap.xml`, `/icon.svg`, `/opengraph-image`.
