# Getting Started

## Prerequisites

* **Google Antigravity** (App, IDE, or CLI) installed
* **Node.js 18+** (used to install `agy-byom` via `npx`)
* An **OpenAI-compatible `/v1` Base URL** and **API Key** for your provider

## 1. Install the Plugin

### macOS / Linux
```bash
git clone https://github.com/CVSCharan/byom-connector.git ~/.gemini/config/plugins/byom-connector
```

### Windows (PowerShell)
```powershell
git clone https://github.com/CVSCharan/byom-connector.git "$env:USERPROFILE\.gemini\config\plugins\byom-connector"
```

## 2. Connect a Provider

### Option A: Ask Antigravity directly

Open Antigravity and prompt:

> Connect `https://your-provider.com/v1` with my API key using BYOM Connector.

### Option B: Run the setup script

#### macOS / Linux
```bash
export PROVIDER_BASE_URL="https://your-provider.com/v1"
export PROVIDER_API_KEY="YOUR_API_KEY"
export PROVIDER_ID="myprovider"
export PROVIDER_NAME="My Provider"

bash ~/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh
```

#### Windows (PowerShell)
```powershell
$env:PROVIDER_BASE_URL = "https://your-provider.com/v1"
$env:PROVIDER_API_KEY  = "YOUR_API_KEY"
$env:PROVIDER_ID       = "myprovider"
$env:PROVIDER_NAME     = "My Provider"

& "$env:USERPROFILE\.gemini\config\plugins\byom-connector\scripts\setup-byom.ps1"
```

## 3. Restart Antigravity

Quit Antigravity completely (`Cmd + Q` on macOS, or close all windows on Windows/Linux) and reopen it so the model picker loads your synced models.

## 4. Verify Models Appear

Open the model picker in Antigravity — your provider's models should now be listed alongside any other connected providers.

## ✅ Verified Providers

| Provider | Base URL | Models |
|----------|----------|--------|
| Groq | `https://api.groq.com/openai/v1` | llama-3.1, llama-3.3, mixtral-8x7b |
| OpenAI | `https://api.openai.com/v1` | GPT-4, GPT-4o, gpt-4o-mini |
| Together AI | `https://api.together.xyz/v1` | Llama 3, Qwen, DeepSeek |
| Bansos | `https://bansos.gratis/v1` | GLM-5.4, Qwen series |
| Custom / Private | Any `/v1` endpoint | Any OpenAI-compatible model |

## 📚 Additional Docs

* [Providers & Troubleshooting](providers.md) — Adding any `/v1` endpoint, model filtering, and diagnostics
* [Publishing](publishing.md) — Strict CLI validation and Antigravity Marketplace submission
* [Deployment](deploy.md) — Deploying the marketing website on Vercel
