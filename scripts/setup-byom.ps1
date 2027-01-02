$ErrorActionPreference = "Stop"

if (-not $env:PROVIDER_BASE_URL) { throw "Set PROVIDER_BASE_URL (e.g. https://api.example.com/v1)" }
if (-not $env:PROVIDER_API_KEY) { throw "Set PROVIDER_API_KEY" }
$ProviderId = if ($env:PROVIDER_ID) { $env:PROVIDER_ID } else { "custom" }
$ProviderName = if ($env:PROVIDER_NAME) { $env:PROVIDER_NAME } else { $ProviderId }
$AgyByomVersion = if ($env:AGY_BYOM_VERSION) { $env:AGY_BYOM_VERSION } else { "1.6.1" }
$TimeoutSec = if ($env:BYOM_TIMEOUT_SECONDS) { [int]$env:BYOM_TIMEOUT_SECONDS } else { 15 }
$MaxRetries = if ($env:BYOM_MAX_RETRIES) { [int]$env:BYOM_MAX_RETRIES } else { 2 }
$BaseUrl = $env:PROVIDER_BASE_URL.TrimEnd("/")
$ModelsUrl = "$BaseUrl/models"

function Invoke-NativeChecked {
  param(
    [string]$Label,
    [scriptblock]$Command
  )
  & $Command
  if ($LASTEXITCODE -ne 0) {
    throw "$Label failed with exit code $LASTEXITCODE"
  }
}

Write-Host "==> Checking $ModelsUrl..."
$resp = $null
for ($attempt = 1; $attempt -le ($MaxRetries + 1); $attempt++) {
  try {
    $resp = Invoke-RestMethod -Method Get -Uri $ModelsUrl -TimeoutSec $TimeoutSec -Headers @{ Authorization = "Bearer $($env:PROVIDER_API_KEY)" }
    break
  } catch {
    $statusCode = $null
    if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
      $statusCode = [int]$_.Exception.Response.StatusCode
    }
    if ($statusCode -in @(401, 403, 404)) {
      throw "Provider discovery failed with HTTP $statusCode at $ModelsUrl"
    }
    if ($attempt -le $MaxRetries -and ($statusCode -in @(429, 503) -or $null -eq $statusCode)) {
      Start-Sleep -Seconds 1
      continue
    }
    throw "Provider discovery failed at $ModelsUrl"
  }
}

if (-not $resp -or -not ($resp.data -is [System.Collections.IEnumerable])) {
  throw "Malformed /models payload: missing data array"
}

$seen = @{}
$models = @()
$missingCaps = 0
foreach ($m in $resp.data) {
  if (-not $m -or -not ($m.id -is [string])) { continue }
  $id = $m.id.Trim()
  if (-not $id -or $seen.ContainsKey($id)) { continue }
  if (-not $m.capabilities) { $missingCaps++ }
  $c = $m.capabilities
  if (-not $c -or ($c.streaming -ne $false -and $c.tool_selection_only -ne $true)) {
    $seen[$id] = $true
    $models += $id
  }
}

if ($models.Count -eq 0) { throw "No compatible models found at $ModelsUrl" }
if ($missingCaps -gt 0) {
  Write-Warning "$missingCaps model(s) omitted capabilities metadata; run agy-byom test-tools to verify."
}
$modelList = $models -join ","

if (-not (Get-Command agy-byom -ErrorAction SilentlyContinue)) {
  Write-Host "==> Installing agy-byom@$AgyByomVersion..."
  Invoke-NativeChecked "npx agy-byom install" { npx.cmd -y "agy-byom@$AgyByomVersion" install --no-restart }
}

$env:BYOM_PROVIDER_KEY = $env:PROVIDER_API_KEY
try {
  Invoke-NativeChecked "agy-byom add-provider" {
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
  }

  Invoke-NativeChecked "agy-byom sync-antigravity" {
    agy-byom sync-antigravity --unlock-orchestrator
  }

  Invoke-NativeChecked "agy-byom doctor" {
    agy-byom doctor --json | Out-Null
  }
} finally {
  Remove-Item Env:BYOM_PROVIDER_KEY -ErrorAction SilentlyContinue
}

Write-Host "==> Done! Restart Antigravity to see models: $modelList"
