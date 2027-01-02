$ErrorActionPreference = "Stop"

if (-not $env:PROVIDER_BASE_URL) { throw "Set PROVIDER_BASE_URL (e.g. https://api.example.com/v1)" }
if (-not $env:PROVIDER_API_KEY) { throw "Set PROVIDER_API_KEY" }
$ProviderId = if ($env:PROVIDER_ID) { $env:PROVIDER_ID } else { "custom" }
$ProviderName = if ($env:PROVIDER_NAME) { $env:PROVIDER_NAME } else { $ProviderId }
$AgyByomVersion = if ($env:AGY_BYOM_VERSION) { $env:AGY_BYOM_VERSION } else { "1.6.1" }
$MinVersion = if ($env:BYOM_MIN_VERSION) { $env:BYOM_MIN_VERSION } else { "1.6.0" }
$TimeoutSec = if ($env:BYOM_TIMEOUT_SECONDS) { [int]$env:BYOM_TIMEOUT_SECONDS } else { 15 }
$MaxRetries = if ($env:BYOM_MAX_RETRIES) { [int]$env:BYOM_MAX_RETRIES } else { 2 }
$BaseUrl = $env:PROVIDER_BASE_URL.TrimEnd("/")
$ModelsUrl = "$BaseUrl/models"

if ($BaseUrl -notmatch '^https?://[^\s"]+$') {
  throw "Invalid PROVIDER_BASE_URL: must be an http(s) URL without whitespace or quotes."
}
if ($env:PROVIDER_API_KEY -match '[\r\n"]') {
  throw "Invalid PROVIDER_API_KEY: contains disallowed newline or quote characters."
}
if ($ProviderId -notmatch '^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$') {
  throw "Invalid PROVIDER_ID: use 1-64 alphanumeric, dot, underscore, or hyphen characters."
}

function Format-Redacted {
  param([string]$Text)
  if ($env:PROVIDER_API_KEY -and $Text) {
    return $Text.Replace($env:PROVIDER_API_KEY, "[REDACTED]")
  }
  return $Text
}

function Invoke-NativeCapture {
  param(
    [string]$Label,
    [scriptblock]$Command
  )
  $raw = (& $Command 2>&1 | Out-String)
  $redacted = Format-Redacted $raw
  if ($LASTEXITCODE -ne 0) {
    if ($redacted) { Write-Host $redacted }
    throw "$Label failed with exit code $LASTEXITCODE"
  }
  return $redacted
}

function Assert-AgyVersion {
  $verRaw = (& agy-byom --version 2>&1 | Out-String)
  if ($LASTEXITCODE -ne 0) {
    throw "agy-byom --version exited non-zero: exit code $LASTEXITCODE"
  }
  if ($verRaw -notmatch '(\d+)\.(\d+)\.(\d+)') {
    throw "Unable to parse agy-byom version."
  }
  $cur = [Version]::new([int]$Matches[1], [int]$Matches[2], [int]$Matches[3])
  $req = [Version]::new($MinVersion)
  if ($cur.Major -ne $req.Major -or $cur -lt $req) {
    throw "Unsupported agy-byom version ($cur). Expected >= $MinVersion (1.x)."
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
$invalidIds = 0
foreach ($m in $resp.data) {
  if (-not $m -or -not ($m.id -is [string])) { continue }
  $id = $m.id.Trim()
  if (-not $id) { continue }
  if ($id -match '[,\s\r\n]') {
    $invalidIds++
    continue
  }
  if ($seen.ContainsKey($id)) { continue }
  if (-not $m.capabilities) { $missingCaps++ }
  $c = $m.capabilities
  if (-not $c -or ($c.streaming -ne $false -and $c.tool_selection_only -ne $true)) {
    $seen[$id] = $true
    $models += $id
  }
}

if ($invalidIds -gt 0) {
  Write-Warning "Skipped $invalidIds invalid model ID(s) containing commas or whitespace."
}
if ($models.Count -eq 0) { throw "No compatible models found at $ModelsUrl" }
if ($missingCaps -gt 0) {
  Write-Warning "$missingCaps model(s) omitted capabilities metadata (unverified); run agy-byom test-tools to verify."
}
$modelList = $models -join ","

if (-not (Get-Command agy-byom -ErrorAction SilentlyContinue)) {
  Write-Host "==> Installing agy-byom@$AgyByomVersion..."
  Invoke-NativeCapture "npx agy-byom install" { npx.cmd -y "agy-byom@$AgyByomVersion" install --no-restart } | Out-Null
}
Assert-AgyVersion

$env:BYOM_PROVIDER_KEY = $env:PROVIDER_API_KEY
try {
  $addOut = Invoke-NativeCapture "agy-byom add-provider" {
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
  if ($addOut) { Write-Host $addOut }

  $syncOut = Invoke-NativeCapture "agy-byom sync-antigravity" {
    agy-byom sync-antigravity --unlock-orchestrator
  }
  if ($syncOut) { Write-Host $syncOut }

  $doctorOut = Invoke-NativeCapture "agy-byom doctor" {
    agy-byom doctor --json
  }
  $doctorJson = $doctorOut | ConvertFrom-Json
  $required = @("ok", "validationOk", "antigravity", "antigravity.inSync")
  foreach ($key in $required) {
    $parts = $key -split "\."
    $obj = $doctorJson
    foreach ($part in $parts) {
      if ($null -eq $obj -or $obj.PSObject.Properties.Match($part).Count -eq 0) {
        throw "Missing required doctor field: $key"
      }
      $obj = $obj.$part
    }
  }
  if ($doctorJson.ok -isnot [bool] -or $doctorJson.ok -ne $true -or $doctorJson.validationOk -isnot [bool] -or $doctorJson.validationOk -ne $true -or $doctorJson.antigravity.inSync -isnot [bool] -or $doctorJson.antigravity.inSync -ne $true) {
    throw "agy-byom doctor reported unhealthy or invalid state (ok, validationOk, and antigravity.inSync must be boolean true)."
  }
} finally {
  Remove-Item Env:BYOM_PROVIDER_KEY -ErrorAction SilentlyContinue
}

Write-Host "==> Done! Restart Antigravity to see models: $modelList"
