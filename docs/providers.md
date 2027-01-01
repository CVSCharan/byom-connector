# Connecting Providers & Troubleshooting

## How Model Discovery Works

1. The connector queries `GET <PROVIDER_BASE_URL>/models` with `Authorization: Bearer <PROVIDER_API_KEY>`.
2. Models with `capabilities.streaming === false` or `capabilities.tool_selection_only === true` are automatically skipped so incompatible endpoints do not break Antigravity's streaming chat picker.
3. Compatible models are registered via `agy-byom add-provider --api-key-env ... --sync` and Orchestrator mode is unlocked via `agy-byom sync-antigravity --unlock-orchestrator`.

## Provider Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PROVIDER_BASE_URL` | Yes | OpenAI-compatible base URL ending in `/v1` (e.g., `https://api.groq.com/openai/v1`) |
| `PROVIDER_API_KEY` | Yes | Your provider API key |
| `PROVIDER_ID` | Yes | Unique lowercase identifier (e.g., `groq`, `openai`, `myprovider`) |
| `PROVIDER_NAME` | Yes | Human-readable name for the model picker (e.g., "Groq", "My Private LLM") |

### Example: Groq

```bash
export PROVIDER_BASE_URL="https://api.groq.com/openai/v1"
export PROVIDER_API_KEY="gsk_..."
export PROVIDER_ID="groq"
export PROVIDER_NAME="Groq"
bash ~/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh
```

### Example: OpenAI

```bash
export PROVIDER_BASE_URL="https://api.openai.com/v1"
export PROVIDER_API_KEY="sk-..."
export PROVIDER_ID="openai"
export PROVIDER_NAME="OpenAI"
bash ~/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh
```

### Example: Custom / Private Endpoint

```bash
export PROVIDER_BASE_URL="https://your-private-llm.com/v1"
export PROVIDER_API_KEY="your-api-key"
export PROVIDER_ID="private"
export PROVIDER_NAME="My Private LLM"
bash ~/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh
```

## Useful Commands

| Task | Command |
| --- | --- |
| Check gateway & Antigravity sync | `agy-byom doctor` |
| Verify models appear in picker | `agy-byom verify` |
| Test tool-calling on a model | `agy-byom test-tools --provider <id> --model <model> --json` |
| Hide a problematic model | `agy-byom settings --hide <provider>/<model> --sync` |
| Open BYOM Studio web UI | Open `http://127.0.0.1:24180/studio` |
| Remove all BYOM sync entries | `agy-byom sync-antigravity --remove` |
| List all synced providers | `agy-byom list-providers` |
| Sync models to Antigravity | `agy-byom sync-antigravity --unlock-orchestrator` |

## Common Issues

### Models don't appear in the UI picker after setup
**Fix:** Fully quit Antigravity (`Cmd + Q` on macOS, or close all windows on Windows/Linux) and reopen it so its agent hub picks up the `agy-byom` gateway environment.

### HTTP 401/403 during `/models` check
**Fix:** Verify your API key and that the Base URL ends with `/v1` (without a trailing slash).

### HTTP 503 during `test-tools`
**Fix:** Upstream provider queue/rate limit; retry shortly or test another model from the same provider.

### Models sync but tool-calling fails
**Fix:** Run `agy-byom test-tools --provider <id> --model <model> --json` to see which models actually support tools. Hide incompatible ones with `agy-byom settings --hide <provider>/<model> --sync`.

### `agy-byom` not found
**Fix:** Ensure Node.js 18+ is installed. The plugin auto-installs `agy-byom` via `npx` on first run.

## ✅ Verified Providers

| Provider | Base URL | Models | Tool Calling |
|----------|----------|--------|--------------|
| Groq | `https://api.groq.com/openai/v1` | llama-3.1, llama-3.3, mixtral-8x7b | ✅ |
| OpenAI | `https://api.openai.com/v1` | GPT-4, GPT-4o, gpt-4o-mini | ✅ |
| Together AI | `https://api.together.xyz/v1` | Llama 3, Qwen, DeepSeek | ✅ |
| Bansos | `https://bansos.gratis/v1` | GLM-5.4, Qwen series | ⚠️ Varies |
| Custom / Private | Any `/v1` endpoint | Any OpenAI-compatible model | Varies |

## 📚 Additional Docs

* [Getting Started](getting-started.md) — Prerequisites, installation, and first-time setup
* [Publishing](publishing.md) — Strict CLI validation and Antigravity Marketplace submission
* [Deployment](deploy.md) — Deploying the marketing website on Vercel
