<p align="center">
  <img src="assets/banner.svg" alt="BYOM Connector by cvsthra — Your models. Your keys. Your rules." width="100%" />
</p>

# BYOM Connector

**Your models. Your keys. Your rules.**

Use your preferred AI models in Google Antigravity. BYOM Connector is an MIT-licensed, zero-secret Antigravity plugin by **cvsthra** that connects any OpenAI-compatible `/v1` endpoint (Base URL + API key) via [`agy-byom`](https://github.com/minhdevtry/agy-byom), verifies streaming and tool-calling, and syncs compatible models into the Antigravity model picker.

## What it does

- **Local credentials only** — No API keys or `.env` files live in the plugin repository. Keys pass via environment variables (`--api-key-env`) to `agy-byom`.
- **Capability-filtered discovery** — Queries `GET <BASE_URL>/models` and skips entries marked `streaming: false` or `tool_selection_only: true`.
- **Cross-platform setup** — Includes macOS/Linux (`scripts/setup-byom.sh`) and Windows PowerShell (`scripts/setup-byom.ps1`) scripts, plus an agent-guided workflow in `skills/byom-connector/SKILL.md`.
- **Verification built in** — Uses `agy-byom doctor`, `agy-byom verify`, and `agy-byom test-tools` to check gateway health and tool-calling before you rely on a model.

## Quick Install

### macOS / Linux

```bash
git clone https://github.com/CVSCharan/byom-connector.git ~/.gemini/config/plugins/byom-connector
```

### Windows (PowerShell)

```powershell
git clone https://github.com/CVSCharan/byom-connector.git "$env:USERPROFILE\.gemini\config\plugins\byom-connector"
```

## Connect a Provider

### Via Antigravity

Ask Antigravity:

> Connect `https://your-provider.com/v1` with my API key using BYOM Connector.

### Via Shell Script

```bash
export PROVIDER_BASE_URL="https://your-provider.com/v1"
export PROVIDER_API_KEY="YOUR_API_KEY"
export PROVIDER_ID="myprovider"
export PROVIDER_NAME="My Provider"

bash ~/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh
```

Restart Antigravity completely after setup so the model picker loads your synced models.

### Manage Existing Providers (`scripts/provider-lifecycle.*`)

Use `scripts/provider-lifecycle.sh` (macOS/Linux) or `scripts/provider-lifecycle.ps1` (Windows) to list providers, inspect metadata, rotate API keys (pre-validated before saving, with rollback on failure), refresh/add/remove models, hide/unhide picker entries, or remove providers (`--confirm-remove`):

```bash
bash scripts/provider-lifecycle.sh list
NEW_PROVIDER_API_KEY="YOUR_NEW_KEY" bash scripts/provider-lifecycle.sh rotate-key "<provider-id>"
PROVIDER_API_KEY="YOUR_KEY" bash scripts/provider-lifecycle.sh refresh-models "<provider-id>"
bash scripts/provider-lifecycle.sh remove "<provider-id>" --confirm-remove
```

## Provider Compatibility

BYOM Connector does not bundle or endorse specific providers. Any endpoint that exposes an OpenAI-compatible `/v1/models` and `/v1/chat/completions` interface with streaming and tool-calling can work. Always verify your endpoint with:

```bash
agy-byom test-tools --provider "<id>" --model "<model>" --json
```

## Documentation

| Guide | Description |
|-------|-------------|
| [Getting Started](docs/getting-started.md) | Prerequisites, installation, and first-time setup |
| [Connecting Providers](docs/providers.md) | Model discovery, filtering, and diagnostic commands |
| [Capability Matrix](docs/capability-matrix.md) | Upstream, implemented, tested, and live-qualified capabilities |
| [Product Roadmap](docs/product-roadmap.md) | Antigravity-first universal connector vision (`v1.0`–`v3.0`) |
| [Deployment](docs/deploy.md) | Deploying the marketing website on Vercel |
| [Marketplace](docs/marketplace-submission.md) | Antigravity Plugin Interest Form field values |

Website: **[byom-connector.charan-cvs.dev](https://byom-connector.charan-cvs.dev)**

## License

[MIT](LICENSE) — Independent community plugin by cvsthra, not affiliated with or endorsed by Google.
