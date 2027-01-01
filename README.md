# BYOM Connector

> **Your models. Your keys. Your rules.**

A portable, zero-secret Antigravity plugin that lets you connect **any** OpenAI-compatible `/v1` provider — Groq, OpenAI, Anthropic, Together, or a private endpoint — to Google Antigravity using [`agy-byom`](https://github.com/minhdevtry/agy-byom). Credentials stay local; no default-on data egress.

## ✨ Features

- **Zero-secret architecture** — Provider credentials never leave your machine
- **Any `/v1` endpoint** — Groq, OpenAI, Together, LM Studio, Ollama, or custom providers
- **Model capability detection** — Auto-detects tool-calling and streaming support
- **Seamless Antigravity sync** — Synced models appear in the model picker instantly
- **MIT licensed** — Fully open source, no vendor lock-in

## 🚀 Quick Install

### macOS / Linux
```bash
git clone https://github.com/CVSCharan/byom-connector.git ~/.gemini/config/plugins/byom-connector
```

### Windows (PowerShell)
```powershell
git clone https://github.com/CVSCharan/byom-connector.git "$env:USERPROFILE\.gemini\config\plugins\byom-connector"
```

## 📖 Documentation

| Guide | Description |
|--------|-------------|
| [Getting Started](docs/getting-started.md) | Prerequisites, installation, and first-time setup |
| [Connecting Providers](docs/providers.md) | Adding any `/v1` endpoint, model filtering, and diagnostics |
| [Deployment](docs/deploy.md) | Deploying the marketing website on Vercel |
| [Marketplace](docs/marketplace-submission.md) | Antigravity Plugin Interest Form field values |

## 🌐 Website

Live at **[byom-connector.charan-cvs.dev](https://byom-connector.charan-cvs.dev)**

## 🛠️ Provider Configuration

### Via Antigravity (recommended)
Prompt:
> Connect `https://your-provider.com/v1` with my API key using BYOM Connector.

### Via environment variables

```bash
export PROVIDER_BASE_URL="https://your-provider.com/v1"
export PROVIDER_API_KEY="YOUR_API_KEY"
export PROVIDER_ID="myprovider"
export PROVIDER_NAME="My Provider"

bash ~/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh
```

## ✅ Verified Providers

| Provider | Base URL | Models |
|----------|----------|--------|
| Groq | `https://api.groq.com/openai/v1` | llama-3.1, llama-3.3, mixtral-8x7b |
| OpenAI | `https://api.openai.com/v1` | GPT-4, GPT-4o, gpt-4o-mini |
| Together AI | `https://api.together.xyz/v1` | Llama 3, Qwen, DeepSeek |
| Bansos | `https://bansos.gratis/v1` | GLM-5.4, Qwen series |
| Custom / Private | Any `/v1` endpoint | Any OpenAI-compatible model |

## 📦 Technical Details

- **License**: MIT
- **Repository**: [CVSCharan/byom-connector](https://github.com/CVSCharan/byom-connector)
- **Frontend CI**: GitHub Actions (ESLint, TypeScript, build validation)
- **Frontend**: Next.js 16 + TypeScript + Tailwind CSS

## 🤝 Contributing

Contributions welcome! Open an issue or submit a PR on [GitHub](https://github.com/CVSCharan/byom-connector).

## 📄 License

[MIT](LICENSE)