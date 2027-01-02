$ErrorActionPreference = "Stop"

$MinVersion = if ($env:BYOM_MIN_VERSION) { $env:BYOM_MIN_VERSION } else { "1.6.0" }
$TimeoutSec = if ($env:BYOM_TIMEOUT_SECONDS) { [int]$env:BYOM_TIMEOUT_SECONDS } else { 15 }
$MaxRetries = if ($env:BYOM_MAX_RETRIES) { [int]$env:BYOM_MAX_RETRIES } else { 2 }

if (-not (Get-Command agy-byom -ErrorAction SilentlyContinue)) {
  throw "agy-byom is not installed. Run scripts/setup-byom.ps1 first."
}

function Format-Redacted {
  param([string]$Text)
  if (-not $Text) { return $Text }
  foreach ($name in @("PROVIDER_API_KEY", "NEW_PROVIDER_API_KEY", "BYOM_PROVIDER_KEY")) {
    $val = [Environment]::GetEnvironmentVariable($name)
    if ($val) { $Text = $Text.Replace($val, "[REDACTED]") }
  }
  return $Text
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

function Assert-ProviderId {
  param([string]$Id)
  if (-not $Id -or $Id -notmatch '^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$') {
    throw "Invalid provider ID: use 1-64 alphanumeric, dot, underscore, or hyphen characters."
  }
}

function Invoke-NativeCapture {
  param([string]$Label, [scriptblock]$Command)
  $raw = (& $Command 2>&1 | Out-String)
  $redacted = Format-Redacted $raw
  if ($LASTEXITCODE -ne 0) {
    if ($redacted) { Write-Host $redacted }
    throw "$Label failed with exit code $LASTEXITCODE"
  }
  return $redacted
}

function Assert-DoctorHealthy {
  $doctorOut = Invoke-NativeCapture "agy-byom doctor" { agy-byom doctor --json }
  $doctorJson = $doctorOut | ConvertFrom-Json
  foreach ($key in @("ok", "validationOk", "antigravity", "antigravity.inSync")) {
    $obj = $doctorJson
    foreach ($part in ($key -split "\.")) {
      if ($null -eq $obj -or $obj.PSObject.Properties.Match($part).Count -eq 0) {
        throw "Missing required doctor field: $key"
      }
      $obj = $obj.$part
    }
  }
  if ($doctorJson.ok -isnot [bool] -or $doctorJson.ok -ne $true -or $doctorJson.validationOk -isnot [bool] -or $doctorJson.validationOk -ne $true -or $doctorJson.antigravity.inSync -isnot [bool] -or $doctorJson.antigravity.inSync -ne $true) {
    throw "agy-byom doctor reported unhealthy or invalid state (ok, validationOk, and antigravity.inSync must be boolean true)."
  }
}

function Get-ExportedConfig {
  $raw = Invoke-NativeCapture "agy-byom export-config" { agy-byom export-config --format json }
  return ($raw | ConvertFrom-Json)
}

function Get-ProviderListFromConfig {
  param($Cfg)
  $list = @()
  if ($Cfg.providers -is [System.Array]) {
    $list = $Cfg.providers
  } elseif ($null -ne $Cfg.providers) {
    foreach ($prop in $Cfg.providers.PSObject.Properties) {
      $item = $prop.Value | Select-Object *
      if (-not ($item.PSObject.Properties.Match("id").Count)) {
        $item | Add-Member -NotePropertyName "id" -NotePropertyValue $prop.Name
      }
      $list += $item
    }
  }
  return $list
}

function Get-ProviderMeta {
  param($Cfg, [string]$ProviderId)
  $list = Get-ProviderListFromConfig $Cfg
  $p = $list | Where-Object { $_.id -eq $ProviderId } | Select-Object -First 1
  if (-not $p) { throw "Provider not found: $ProviderId" }
  $models = @()
  if ($p.models -is [System.Array]) {
    foreach ($m in $p.models) {
      if ($m -is [string]) { $models += $m }
      elseif ($m.id) { $models += $m.id }
      elseif ($m.name) { $models += $m.name }
    }
  } elseif ($p.models -is [string] -and $p.models) {
    $models = $p.models -split "," | ForEach-Object { $_.Trim() } | Where-Object { $_ }
  }
  $baseUrl = if ($p.baseUrl) { $p.baseUrl } elseif ($p.base_url) { $p.base_url } else { "" }
  return [PSCustomObject]@{
    id = $p.id
    name = if ($p.name) { $p.name } else { $p.id }
    api = if ($p.api) { $p.api } else { "openai-compatible" }
    auth = if ($p.auth) { $p.auth } else { "bearer" }
    baseUrl = $baseUrl.TrimEnd("/")
    models = $models
  }
}

function Invoke-DiscoverModels {
  param([string]$BaseUrl, [string]$KeyEnvName)
  $keyVal = [Environment]::GetEnvironmentVariable($KeyEnvName)
  if (-not $keyVal) { throw "Missing $KeyEnvName in local environment." }
  if ($keyVal -match '[\r\n"]') { throw "Invalid API key: contains disallowed newline or quote characters." }
  $modelsUrl = "$($BaseUrl.TrimEnd('/'))/models"
  $resp = $null
  for ($attempt = 1; $attempt -le ($MaxRetries + 1); $attempt++) {
    try {
      $resp = Invoke-RestMethod -Method Get -Uri $modelsUrl -TimeoutSec $TimeoutSec -Headers @{ Authorization = "Bearer $keyVal" }
      break
    } catch {
      $statusCode = $null
      if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
        $statusCode = [int]$_.Exception.Response.StatusCode
      }
      if ($statusCode -in @(401, 403, 404)) {
        throw "Preflight /models check failed with HTTP $statusCode at $modelsUrl."
      }
      if ($attempt -le $MaxRetries -and ($statusCode -in @(429, 503) -or $null -eq $statusCode)) {
        Start-Sleep -Seconds 1
        continue
      }
      throw "Preflight /models check failed at $modelsUrl"
    }
  }
  if (-not $resp -or -not ($resp.data -is [System.Collections.IEnumerable])) {
    throw "Malformed /models payload: missing data array"
  }
  $seen = @{}
  $models = @()
  foreach ($m in $resp.data) {
    if (-not $m -or -not ($m.id -is [string])) { continue }
    $id = $m.id.Trim()
    if (-not $id -or $id -match '[,\s\r\n]' -or $seen.ContainsKey($id)) { continue }
    $c = $m.capabilities
    if (-not $c -or ($c.streaming -ne $false -and $c.tool_selection_only -ne $true)) {
      $seen[$id] = $true
      $models += $id
    }
  }
  if ($models.Count -eq 0) { throw "No compatible models found at $modelsUrl" }
  return $models
}

Assert-AgyVersion
$CommandName = if ($args.Count -gt 0) { $args[0] } else { "" }

switch ($CommandName) {
  "list" {
    $cfg = Get-ExportedConfig
    $list = Get-ProviderListFromConfig $cfg | ForEach-Object {
      $meta = Get-ProviderMeta $cfg $_.id
      [PSCustomObject]@{
        id = $meta.id
        name = $meta.name
        api = $meta.api
        baseUrl = $meta.baseUrl
        modelCount = $meta.models.Count
      }
    }
    [PSCustomObject]@{ ok = $true; providers = @($list) } | ConvertTo-Json -Depth 5
  }
  "presets" {
    Invoke-NativeCapture "agy-byom presets" { agy-byom presets --json } | Write-Host
  }
  "inspect" {
    $pidArg = if ($args.Count -gt 1) { $args[1] } else { "" }
    Assert-ProviderId $pidArg
    $cfg = Get-ExportedConfig
    Get-ProviderMeta $cfg $pidArg | ConvertTo-Json -Depth 5
  }
  "rotate-key" {
    $pidArg = if ($args.Count -gt 1) { $args[1] } else { "" }
    Assert-ProviderId $pidArg
    $keyEnv = if ($env:NEW_PROVIDER_API_KEY) { "NEW_PROVIDER_API_KEY" } elseif ($env:PROVIDER_API_KEY) { "PROVIDER_API_KEY" } else { "" }
    if (-not $keyEnv) { throw "Set NEW_PROVIDER_API_KEY (or PROVIDER_API_KEY) in your local environment before rotating." }
    $cfg = Get-ExportedConfig
    $meta = Get-ProviderMeta $cfg $pidArg
    if (-not $meta.baseUrl -or $meta.models.Count -eq 0) {
      throw "Cannot rotate key: existing provider $pidArg is missing baseUrl or models."
    }
    Invoke-DiscoverModels $meta.baseUrl $keyEnv | Out-Null
    $backupFile = [System.IO.Path]::GetTempFileName()
    ($cfg | ConvertTo-Json -Depth 10) | Set-Content -Path $backupFile -Encoding UTF8
    $env:BYOM_PROVIDER_KEY = [Environment]::GetEnvironmentVariable($keyEnv)
    try {
      $modelList = $meta.models -join ","
      $out = Invoke-NativeCapture "agy-byom add-provider" {
        agy-byom add-provider --id $meta.id --name $meta.name --api $meta.api --auth $meta.auth --base-url $meta.baseUrl --api-key-env BYOM_PROVIDER_KEY --model $modelList --sync --json
      }
      Assert-DoctorHealthy
      Write-Host $out
    } catch {
      try { Invoke-NativeCapture "rollback" { agy-byom import-config --file $backupFile --mode replace --sync --json } | Out-Null } catch {}
      throw
    } finally {
      Remove-Item Env:BYOM_PROVIDER_KEY -ErrorAction SilentlyContinue
      Remove-Item $backupFile -ErrorAction SilentlyContinue
    }
  }
  { $_ -in @("refresh-models", "add-models", "remove-models") } {
    $pidArg = if ($args.Count -gt 1) { $args[1] } else { "" }
    $argModels = if ($args.Count -gt 2) { $args[2] } else { "" }
    Assert-ProviderId $pidArg
    $keyEnv = if ($env:PROVIDER_API_KEY) { "PROVIDER_API_KEY" } elseif ($env:NEW_PROVIDER_API_KEY) { "NEW_PROVIDER_API_KEY" } else { "" }
    if (-not $keyEnv) { throw "Set PROVIDER_API_KEY in your local environment to update provider $pidArg." }
    $cfg = Get-ExportedConfig
    $meta = Get-ProviderMeta $cfg $pidArg
    $nextModels = @()
    if ($CommandName -eq "refresh-models") {
      $discovered = Invoke-DiscoverModels $meta.baseUrl $keyEnv
      $nextModels = @($meta.models + $discovered | Select-Object -Unique)
    } elseif ($CommandName -eq "add-models") {
      $toAdd = @($argModels -split "," | ForEach-Object { $_.Trim() } | Where-Object { $_ })
      if ($toAdd.Count -eq 0 -or ($toAdd | Where-Object { $_ -match '[\s\r\n]' })) { throw "Invalid model list" }
      $nextModels = @($meta.models + $toAdd | Select-Object -Unique)
    } else {
      $toRemove = @($argModels -split "," | ForEach-Object { $_.Trim() } | Where-Object { $_ })
      $nextModels = @($meta.models | Where-Object { $_ -notin $toRemove })
      if ($nextModels.Count -eq 0) { throw "Cannot remove all models from provider; use remove --confirm-remove instead." }
    }
    $backupFile = [System.IO.Path]::GetTempFileName()
    ($cfg | ConvertTo-Json -Depth 10) | Set-Content -Path $backupFile -Encoding UTF8
    $env:BYOM_PROVIDER_KEY = [Environment]::GetEnvironmentVariable($keyEnv)
    try {
      $modelList = $nextModels -join ","
      $out = Invoke-NativeCapture "agy-byom add-provider" {
        agy-byom add-provider --id $meta.id --name $meta.name --api $meta.api --auth $meta.auth --base-url $meta.baseUrl --api-key-env BYOM_PROVIDER_KEY --model $modelList --sync --json
      }
      Assert-DoctorHealthy
      Write-Host $out
    } catch {
      try { Invoke-NativeCapture "rollback" { agy-byom import-config --file $backupFile --mode replace --sync --json } | Out-Null } catch {}
      throw
    } finally {
      Remove-Item Env:BYOM_PROVIDER_KEY -ErrorAction SilentlyContinue
      Remove-Item $backupFile -ErrorAction SilentlyContinue
    }
  }
  { $_ -in @("hide", "unhide") } {
    $target = if ($args.Count -gt 1) { $args[1] } else { "" }
    if (-not $target -or $target -notmatch '/') { throw "Usage: $CommandName <provider-id/model-id>" }
    $out = if ($CommandName -eq "hide") {
      Invoke-NativeCapture "agy-byom settings" { agy-byom settings --hide $target --sync --json }
    } else {
      Invoke-NativeCapture "agy-byom settings" { agy-byom settings --unhide $target --sync --json }
    }
    Write-Host $out
  }
  "remove" {
    $pidArg = if ($args.Count -gt 1) { $args[1] } else { "" }
    $confirm = if ($args.Count -gt 2) { $args[2] } else { "" }
    Assert-ProviderId $pidArg
    if ($confirm -ne "--confirm-remove") {
      throw "Explicit authorization required: pass --confirm-remove to remove provider $pidArg."
    }
    $cfg = Get-ExportedConfig
    Get-ProviderMeta $cfg $pidArg | Out-Null
    if ($cfg.providers -is [System.Array]) {
      $cfg.providers = @($cfg.providers | Where-Object { $_.id -ne $pidArg })
    } elseif ($null -ne $cfg.providers) {
      $cfg.providers.PSObject.Properties.Remove($pidArg)
    }
    $nextFile = [System.IO.Path]::GetTempFileName()
    try {
      ($cfg | ConvertTo-Json -Depth 10) | Set-Content -Path $nextFile -Encoding UTF8
      $out = Invoke-NativeCapture "agy-byom import-config" { agy-byom import-config --file $nextFile --mode replace --sync --json }
      Assert-DoctorHealthy
      Write-Host $out
    } finally {
      Remove-Item $nextFile -ErrorAction SilentlyContinue
    }
  }
  default {
    throw "Unknown command. Supported: list, presets, inspect, rotate-key, refresh-models, add-models, remove-models, hide, unhide, remove"
  }
}
