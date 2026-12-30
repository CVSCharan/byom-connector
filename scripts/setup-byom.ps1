$ErrorActionPreference = "Stop"

if (-not $env:PROVIDER_BASE_URL) { throw "Set PROVIDER_BASE_URL (e.g. https://api.example.com/v1)" }
if (-not $env:PROVIDER_API_KEY) { throw "Set PROVIDER_API_KEY" }
$ProviderId = if ($env:PROVIDER_ID) { $env:PROVIDER_ID } else { "custom" }
$ProviderName = if ($env:PROVIDER_NAME) { $env:PROVIDER_NAME } else { $ProviderId }
$BaseUrl = $env:PROVIDER_BASE_URL.TrimEnd("/")

Write-Host "==> Checking $BaseUrl/models..."
$resp = Invoke-RestMethod -Method Get -Uri "$BaseUrl/models" -Headers @{ Authorization = "Bearer $($env:PROVIDER_API_KEY)" }
$models = @($resp.data | Where-Object {
  $c = $_.capabilities
  (-not $c -or ($c.streaming -ne $false -and $c.tool_selection_only -ne $true))
} | ForEach-Object { $_.id })

if ($models.Count -eq 0) { throw "No compatible models found at $BaseUrl/models" }
$modelList = $models -join ","

if (-not (Get-Command agy-byom -ErrorAction SilentlyContinue)) {
  Write-Host "==> Installing agy-byom..."
  npx.cmd -y agy-byom@latest install --no-restart
}

$env:BYOM_PROVIDER_KEY = $env:PROVIDER_API_KEY
agy-byom add-provider `
  --id $ProviderId `
  --name $ProviderName `
  --api openai-compatible `
  --auth bearer `
  --base-url $BaseUrl `
  --api-key-env BYOM_PROVIDER_KEY `
  --model $modelList `
  --sync `
  --json

agy-byom sync-antigravity --unlock-orchestrator
agy-byom doctor --json | Out-Null
Write-Host "==> Done! Restart Antigravity to see models: $modelList"
