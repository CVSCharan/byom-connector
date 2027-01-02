# Evidence Index

## S07.3 Local Qualification Evidence

- **ESLint**: `npm run lint` — exit 0
- **TypeScript**: `npx tsc --noEmit` — exit 0
- **Production Build**: `npm run build` — exit 0 (15 static routes)
- **Playwright Suite**: `npx playwright test` — **116 passed (29.6s)** across 4 viewports:
  - `desktop-1920` (`1920×1080`)
  - `desktop-1440` (`1440×900`)
  - `tablet-768` (`768×1024`)
  - `mobile-390` (`390×844`)
- **Screenshots**: Captured under `frontend/test-results/screenshots/<project>/home.png` during Playwright execution and visually inspected. Note: `frontend/test-results/` is gitignored and uploaded as the `playwright-evidence` CI artifact in `.github/workflows/frontend-ci.yml`.
