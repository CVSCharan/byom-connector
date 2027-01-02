# BYOM Connector — Brand & Voice Guidelines

## Visual Identity

- **Concept**: B-shaped bridge connecting local developer workflows to any OpenAI-compatible `/v1` endpoint.
- **Canvas**: `#08090D` (dark-first only; no light-mode toggle)
- **Elevated surfaces**: `#0C0D12` (`--color-panel`), `#18181B` (`--color-surface`)
- **Primary ink**: `#F4F4F5` (`--color-ink`), `#8D8FA9` (`--color-ink-muted`), `#64748B` (`--color-ink-dim`)
- **Accents**: Violet `#8B5CF6` (`--color-violet`) to Cyan `#22D3EE` (`--color-cyan`)
- **Typography**: Geist Sans for UI/headings, Geist Mono for terminal commands and technical identifiers.

## Brand Assets

| Asset | Location | Purpose |
|-------|----------|---------|
| Plugin icon (SVG) | `assets/logo.svg` | Referenced by `plugin.json` |
| Marketplace raster icons | `assets/logo-128.png`, `assets/logo-256.png`, `assets/logo-512.png`, `assets/logo-1024.png` | Raster PNG exports (128/256/512/1024px) |
| GitHub banner | `assets/banner.svg` | Embedded in root `README.md` |
| App icon (Next.js) | `frontend/src/app/icon.svg` | Browser tab icon |
| Apple touch icon | `frontend/src/app/apple-icon.svg`, `frontend/public/apple-touch-icon.png` | iOS home screen icon (SVG + 180×180 PNG) |
| Open Graph image | `frontend/src/app/opengraph-image.tsx` | Social preview (`1200×630`) |
| Brand logo | `frontend/public/assets/brand/logo.svg`, `frontend/public/assets/brand/logo-512.png` | Standalone SVG + 512px PNG mark |
| Wordmark (color) | `frontend/public/assets/brand/wordmark.svg` | Documentation / media |
| Wordmark (mono) | `frontend/public/assets/brand/wordmark-mono.svg` | Monochrome dark-surface usage |
| Legacy favicon | `frontend/public/favicon.svg`, `frontend/src/app/favicon.ico` | Fallback icons |

## Brand Voice (Manual Editorial Humanization Pass)

> Note: The `humanizer` skill was not installed in the session or marketplace. Copy was refined via a manual editorial humanization pass following the same standards.

- **Confident, developer-first, concise**: Lead with what the tool does and how to run it.
- **No generic AI phrasing**: Avoid filler like "Engineered for the basics, done right" or vague marketing superlatives.
- **Technically accurate**: Never claim bundled/endorsed providers or universal compatibility; document `GET /models` filtering (`streaming !== false`, `tool_selection_only !== true`) and `agy-byom test-tools` verification accurately.
- **Independent attribution**: Maintained by **cvsthra**; explicitly not affiliated with or endorsed by Google.
