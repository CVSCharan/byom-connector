# Validating & Publishing

## 1. Validate Locally
Run the official Antigravity CLI validator before committing or submitting:
```bash
agy plugin validate --strict .
```
Confirm it exits with `Validation passed` and 0 errors.

## 2. Security Checklist
* Never commit API keys, `.env` files, or `config.json` vaults.
* Never hardcode machine-specific paths (e.g. `/Users/<name>/...` or external drive paths).
* Keep `plugin.json` limited to supported top-level fields.

## 3. Submit to the Antigravity Plugin Marketplace
1. Push the repository to a public GitHub URL (e.g. `https://github.com/CVSCharan/byom-connector`).
2. Submit the repository link through the Google Antigravity **Plugin Interest / Marketplace Submission Form** on `antigravity.google`.
