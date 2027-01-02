# BYOM Connector — Product Architecture & Roadmap

> **Scope Distinction**: This document separates the **verified `v1.0` Antigravity-first release** from **proposed future capabilities (`v1.1`–`v3.0`)**. Listed future providers, IDEs, and release versions are **planned architecture**, not claims of current integration or qualification.

---

## 1. Strategic Positioning: Antigravity-First, Not Antigravity-Only

- **Current (`v1.0`)**: An Antigravity-first plugin and hardened onboarding/runtime layer connecting OpenAI-compatible `/v1` endpoints via `agy-byom` (`1.6.1` qualified, `>= 1.6.0` `1.x` accepted).
- **Long-Term Vision**: A universal, local-first AI provider connection and management layer (**One connection layer. Multiple providers. Multiple development environments.**) built on a modular **BYOM Core** and versioned **Client Adapter Layer**.

### BYOM Connector vs. CVSTHRA Boundary

To avoid building two competing gateways:

| Concern | BYOM Connector | CVSTHRA |
|---------|---------------|---------|
| **Role** | Developer-facing integration product | Central AI infrastructure platform |
| **Scope** | Lightweight plugins & client adapters, provider onboarding, model sync, client-specific config, local-first DX | Advanced routing engine, quota & spend intelligence, gateway orchestration, centralized policy management, optional cloud sync |
| **Backend** | Operates independently via `agy-byom` initially (`v1.0`–`v2.0`) | Optional gateway backend integration in `v2.1` (`S15`) |

---

## 2. Target Architecture (Proposed)

1. **Provider Layer**: Cloud APIs, local models (`Ollama`, `LM Studio`), and custom `/v1` endpoints.
2. **BYOM Core**:
   - Dynamic provider registry (loading upstream presets rather than hardcoding provider names, models, or prices)
   - Local-first credential lifecycle management (validation, rotation, rollback)
   - Model discovery & capability verification
   - Free-first routing & resilience
   - Health & diagnostics (`401`/`403` auth vs `429` rate limit vs `502`/`503` upstream outage)
3. **Client Adapter Layer** (independent, versioned integrations — each requiring supported config interfaces and independent qualification):

| Application | Proposed Priority | Current Status |
|-------------|-------------------|----------------|
| Google Antigravity | P0 | **Existing (`v1.0` qualified)** |
| VS Code + Antigravity extension | P0 | Upstream-supported; qualification needed |
| Continue | P1 | Evaluate |
| Cline | P1 | Evaluate |
| Roo Code | P1 | Evaluate |
| OpenCode | P1 | Evaluate |
| Aider | P1 | Evaluate |
| Custom AI agents & MCP clients | P1 | Planned architecture |
| Cursor | P2 | Compatibility assessment |
| Windsurf | P2 | Compatibility assessment |
| Claude Code | P2 | Compatibility assessment |
| Codex CLI | P2 | Compatibility assessment |
| JetBrains IDEs | P3 | Future integration |

### Proposed Target Provider Ecosystem

`OpenRouter`, `OpenAI`, `Anthropic`, `Gemini`, `DeepSeek`, `Groq`, `Together AI`, `Mistral`, `NVIDIA`, `Cerebras`, `Fireworks AI`, `Hugging Face`, `Ollama`, `LM Studio`, and `Custom API` (via dynamic upstream preset discovery, not hardcoded lists).

---

## 3. Proposed Release Roadmap

| Release | Scope | Major Deliverables | Status |
|---------|-------|--------------------|--------|
| `v1.0` | Antigravity foundation | Connector plugin, S09 website & docs, deterministic runtime reliability (`S10`–`S10.2`), `WP04`/`F21` live acceptance, `S11` Marketplace | Engineering complete (`main` @ `827e67c`); `WP04`/`F21` & `S11` gated |
| `v1.1` | Provider lifecycle | API key rotation (pre-validation + rollback + model preservation), provider CRUD, model refresh, secure local config | Proposed (`S10.3`) |
| `v1.2` | Multi-provider ecosystem | Dynamic upstream presets, protocol detection, local model discovery | Proposed (`S10.4`) |
| `v1.3` | Runtime intelligence | Quota monitoring, health checks, cooldowns, free-first fallback | Proposed (`S10.5`) |
| `v1.4` | Local management console | Provider dashboard, model explorer, diagnostics, usage visibility | Proposed (`S12`) |
| `v2.0` | Universal connector | Client adapter SDK, multi-IDE integrations, shared configuration | Proposed (`S13`–`S14`) |
| `v2.1` | CVSTHRA integration | Shared gateway integration, quota intelligence, centralized policies | Proposed (`S15`) |
| `v3.0` | Developer ecosystem | Plugin SDK, integration registry, optional team capabilities | Proposed (`S16`) |

---

## 4. Expanded Sprint Plan

| Sprint | Workstream | Priority | Status |
|--------|------------|----------|--------|
| `S01`–`S09` | Website, brand, accessibility & DX transformation | P0 | **Complete** (UI frozen) |
| `S10`–`S10.2` | Deterministic runtime reliability & security (`R01`–`R18`) | P0 | **Complete** (`main` @ `827e67c`) |
| `WP04` / `F21` | Live OpenRouter free-model acceptance & Antigravity picker evidence | P0 | **Operator Gated** |
| `S10.3` | Provider lifecycle & credential management (starts with upstream `agy-byom` capability audit) | P0 | **Proposed / Next Engineering Sprint** |
| `S10.4` | Dynamic provider registry & model discovery | P0 | Proposed |
| `S10.5` | Free-first routing & runtime resilience | P0 | Proposed |
| `S11` | Antigravity Marketplace publication | P0 | **HOLD** (awaiting `WP04`, `S10.3` decision & owner authorization) |
| `S12` | Local provider management console | P1 | Proposed |
| `S13` | Core abstraction & client adapter SDK | P1 | Proposed |
| `S14` | Multi-IDE & CLI compatibility | P1 | Proposed |
| `S15` | CVSTHRA gateway integration | P1 | Proposed |
| `S16` | Developer SDK & ecosystem expansion | P2 | Proposed |
