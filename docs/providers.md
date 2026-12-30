# Connecting Providers & Troubleshooting

## How Model Discovery Works
1. The connector queries `GET <PROVIDER_BASE_URL>/models` with `Authorization: Bearer <PROVIDER_API_KEY>`.
2. Models with `capabilities.streaming === false` or `capabilities.tool_selection_only === true` are automatically skipped so incompatible endpoints do not break Antigravity's streaming chat picker.
3. Compatible models are registered via `agy-byom add-provider --api-key-env ... --sync` and Orchestrator mode is unlocked via `agy-byom sync-antigravity --unlock-orchestrator`.

## Useful Commands

| Task | Command |
| --- | --- |
| Check gateway & Antigravity sync | `agy-byom doctor` |
| Verify models appear in picker | `agy-byom verify` |
| Test tool-calling on a model | `agy-byom test-tools --provider <id> --model <model> --json` |
| Hide a problematic model | `agy-byom settings --hide <provider>/<model> --sync` |
| Open BYOM Studio web UI | Open `http://127.0.0.1:24180/studio` |
| Remove all BYOM sync entries | `agy-byom sync-antigravity --remove` |

## Common Issues
* **Models don't appear in the UI picker after setup:** Fully quit Antigravity (`Cmd + Q`) and reopen it so its agent hub picks up the `agy-byom` gateway environment.
* **HTTP 401/403 during `/models` check:** Verify your API key and that the Base URL ends with `/v1` (without a trailing slash).
* **HTTP 503 during `test-tools`:** Upstream provider queue/rate limit; retry shortly or test another model from the same provider.
