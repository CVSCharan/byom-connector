# BYOM Connector — Extensibility & Multi-Provider Architecture Proposal (WP05)

> **Status**: **Proposed Architecture** (S10.3 design deliverable). Do **not** treat items below as implemented or live-qualified unless listed as `Qualified` in `docs/capability-matrix.md`.

---

## 1. Upstream Capability Audit (`agy-byom v1.6.1`)

| Capability | Classification | Evidence / Mechanism |
|------------|---------------|----------------------|
| 34 provider presets (`openrouter`, `openai`, `anthropic`, `gemini`, `ollama`, `lmstudio`, etc.) | **Upstream-supported** | `agy-byom presets --json` |
| 5 API protocols (`anthropic-messages`, `openai-compatible`, `openai-responses`, `gemini-native`, `kiro`) | **Upstream-supported** | `agy-byom add-provider --help` |
| Local runtime detection (`ollama`, `lmstudio`, `vllm`, `llamacpp`) | **Upstream-supported** | `agy-byom detect-local [--add] [--sync] [--json]` |
| Redacted config export/import (`export-config`, `import-config`) | **Plugin-integrated & verified** | Integrated in `scripts/provider-lifecycle.*` |
| Idempotent provider add/update (`add-provider`) | **Plugin-integrated & verified** | Integrated in `setup-byom.*` & `provider-lifecycle.*` |
| Picker visibility (`settings --hide` / `--unhide`) | **Plugin-integrated & verified** | Integrated in `provider-lifecycle.*` |
| Dedicated `remove-provider` / `disable-provider` CLI subcommand | **Missing upstream** | Plugin `remove --confirm-remove` uses redacted `export-config` + filtered `import-config --mode replace` |
| Pre-save key validation & automatic rollback on key rotation | **Plugin-integrated & verified** | Implemented in `provider-lifecycle.*` (`rotate-key`) |
| VS Code + Antigravity extension sync (`sync-antigravity --vscode`) | **Upstream-supported (unqualified by plugin)** | Deferred to `S13`–`S14` |
| Non-Antigravity IDEs (`Continue`, `Cline`, `Roo Code`, `OpenCode`, `Aider`, `Cursor`, `Windsurf`, etc.) | **Missing / Planned** | Deferred to `S13`–`S14` Client Adapter SDK |

---

## 2. Proposed Architecture for S10.4–S15

1. **Dynamic Provider Preset Discovery (`S10.4`)**:
   - Query `agy-byom presets --json` at runtime rather than hardcoding provider lists (`Bansos`, `FreeAI`, `OpenRouter`).
   - Map upstream protocol hints (`openai-compatible`, `openai-responses`, `anthropic-messages`, `gemini-native`) so preflight checks adapt per protocol (treating `/models` as preliminary only).
2. **Local Runtime Discovery (`S10.4`)**:
   - Wrap `agy-byom detect-local --json` for zero-cost local inference (`Ollama`, `LM Studio`, `vLLM`, `llama.cpp`) without requiring cloud API keys.
3. **Free-First Routing & Resilience (`S10.5`)**:
   - Combine `agy-byom status --json` circuit-breaker telemetry (`closed`/`half-open`/`open`) with `settings --fallback-on-statuses` and error-class differentiation (`401`/`403` vs `429` vs `502`/`503`).
4. **Client Adapter Layer (`S13`–`S14`)**:
   - Abstract `BYOM Core` (registry, credentials, discovery, health) behind versioned adapters (`AntigravityAdapter`, `VSCodeAntigravityAdapter`, `OpenCodeAdapter`, `ClineAdapter`, etc.), each independently qualified.
5. **Optional CVSTHRA Gateway Backend (`S15`)**:
   - Keep `BYOM Connector` lightweight and local-first (`agy-byom` default backend), with `CVSTHRA` plugged in as an optional enterprise/cloud gateway backend for centralized quota intelligence and policy enforcement — never duplicating gateway logic inside the plugin.
