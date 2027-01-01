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
* Verify the frontend has no secrets in `frontend/package.json` or source files.

## 3. Submit to the Antigravity Plugin Marketplace

1. Push the repository to a public GitHub URL (e.g. `https://github.com/CVSCharan/byom-connector`).
2. Submit through the **Antigravity Plugin Interest Form**: https://forms.gle/2EX5RFYPoJe1UgxR9
3. Fill in the field values as summarized in `docs/marketplace-submission.md`.

## 🔗 Links

| Resource | URL |
|----------|-----|
| Repository | https://github.com/CVSCharan/byom-connector |
| Plugin Page (Vercel site) | https://byom-connector.charan-cvs.dev |
| Marketplace Form | https://forms.gle/2EX5RFYPoJe1UgxR9 |
| agy-byom | https://github.com/minhdevtry/agy-byom |
