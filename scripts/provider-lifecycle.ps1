$ErrorActionPreference = "Stop"

$MinVersion = if ($env:BYOM_MIN_VERSION) { $env:BYOM_MIN_VERSION } else { "1.6.0" }
$TimeoutSec = if ($env:BYOM_TIMEOUT_SECONDS) { [int]$env:BYOM_TIMEOUT_SECONDS } else { 15 }
$MaxRetries = if ($env:BYOM_MAX_RETRIES) { [int]$env:BYOM_MAX_RETRIES } else { 2 }
$ConfigPath = if ($env:BYOM_CONFIG_PATH) { $env:BYOM_CONFIG_PATH } else { "" }

$argList = [System.Collections.Generic.List[string]]::new()
foreach ($a in $args) { $argList.Add([string]$a) }
if ($argList.Count -ge 2 -and $argList[0] -eq "--config") {
  $ConfigPath = $argList[1]
  $argList.RemoveRange(0, 2)
}

if (-not (Get-Command agy-byom -ErrorAction SilentlyContinue)) {
  throw "agy-byom is not installed. Run scripts/setup-byom.ps1 first."
}

function Resolve-VaultPath {
  if ($ConfigPath) { return $ConfigPath }
  return (Join-Path $HOME ".agy-byom\config.json")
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

function Get-ExportedConfig {
  $raw = if ($ConfigPath) {
    Invoke-NativeCapture "agy-byom export-config" { agy-byom export-config --config $ConfigPath --format json }
  } else {
    Invoke-NativeCapture "agy-byom export-config" { agy-byom export-config --format json }
  }
  return ($raw | ConvertFrom-Json)
}

function Assert-NoConcurrentEdit {
  param([string]$ExpectedUpdatedAt)
  $cur = Get-ExportedConfig
  $curAt = if ($cur.updatedAt) { [string]$cur.updatedAt } else { "" }
  if ($curAt -ne $ExpectedUpdatedAt) {
    throw "Concurrency conflict detected: configuration updatedAt changed ($ExpectedUpdatedAt -> $curAt). Aborting without mutation."
  }
}

function Verify-LocalConfigAndSync {
  # Local validation only (R21): never triggers live upstream model probes
  Invoke-NativeCapture "agy-byom sync-antigravity" { agy-byom sync-antigravity } | Out-Null
  $check = Get-ExportedConfig
  if (-not $check -or -not ($check.providers -is [System.Array])) {
    throw "Invalid exported config schema after mutation."
  }
}

function New-VaultBackup {
  param([string]$VaultPath)
  if (-not (Test-Path $VaultPath)) {
    throw "Cannot guarantee credential rollback: vault file not found at $VaultPath."
  }
  $bak = [System.IO.Path]::GetTempFileName()
  Copy-Item -Path $VaultPath -Destination $bak -Force
  return $bak
}

function Restore-VaultBackup {
  param([string]$BackupFile, [string]$VaultPath)
  if (-not (Test-Path $BackupFile)) {
    throw "CRITICAL: Vault backup missing at $BackupFile; rollback failed."
  }
  Copy-Item -Path $BackupFile -Destination $VaultPath -Force
  Invoke-NativeCapture "sync-antigravity rollback" { agy-byom sync-antigravity } | Out-Null
}

function Get-ProviderMeta {
  param($Cfg, [string]$ProviderId)
  $p = @($Cfg.providers) | Where-Object { $_.id -eq $ProviderId } | Select-Object -First 1
  if (-not $p) { throw "Provider not found: $ProviderId" }
  return $p
}

function Assert-SupportedOpenAIBearer {
  param($Provider, [string]$OpName)
  $api = if ($Provider.api) { $Provider.api } else { "openai-compatible" }
  $auth = if ($Provider.auth) { $Provider.auth } else { "bearer" }
  if ($api -ne "openai-compatible" -or $auth -ne "bearer") {
    throw "Unsupported protocol for ${OpName}: api=$api, auth=$auth. Only openai-compatible + bearer is qualified in S10.3; native/OAuth/keyless protocols are deferred to S10.4."
  }
  if (-not $Provider.baseUrl -or $Provider.baseUrl -notmatch '^https?://[^\s"]+$') {
    throw "Invalid or missing baseUrl for provider $($Provider.id)."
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
        throw "Preflight /models check failed with HTTP $statusCode at $modelsUrl. (Preliminary auth check only, not conclusive inference verification.)"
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
$CommandName = if ($argList.Count -gt 0) { $argList[0] } else { "" }

switch ($CommandName) {
  "list" {
    $cfg = Get-ExportedConfig
    $list = @($cfg.providers) | ForEach-Object {
      [PSCustomObject]@{
        id = $_.id
        name = if ($_.name) { $_.name } else { $_.id }
        enabled = ($_.enabled -ne $false)
        api = if ($_.api) { $_.api } else { "unknown" }
        auth = if ($_.auth) { $_.auth } else { "unknown" }
        baseUrl = if ($_.baseUrl) { $_.baseUrl } else { "" }
        modelCount = if ($_.models -is [System.Array]) { $_.models.Count } else { 0 }
      }
    }
    [PSCustomObject]@{ ok = $true; providers = @($list) } | ConvertTo-Json -Depth 5
  }
  "presets" {
    Invoke-NativeCapture "agy-byom presets" { agy-byom presets --json } | Write-Host
  }
  "inspect" {
    $pidArg = if ($argList.Count -gt 1) { $argList[1] } else { "" }
    Assert-ProviderId $pidArg
    $cfg = Get-ExportedConfig
    $p = Get-ProviderMeta $cfg $pidArg
    [PSCustomObject]@{
      id = $p.id
      name = if ($p.name) { $p.name } else { $p.id }
      enabled = ($p.enabled -ne $false)
      api = if ($p.api) { $p.api } else { "openai-compatible" }
      auth = if ($p.auth) { $p.auth } else { "bearer" }
      baseUrl = if ($p.baseUrl) { $p.baseUrl.TrimEnd("/") } else { "" }
      models = @($p.models | ForEach-Object { if ($_ -is [string]) { $_ } elseif ($_.id) { $_.id } })
      updatedAt = if ($cfg.updatedAt) { $cfg.updatedAt } else { "" }
    } | ConvertTo-Json -Depth 5
  }
  "rotate-key" {
    $pidArg = if ($argList.Count -gt 1) { $argList[1] } else { "" }
    Assert-ProviderId $pidArg
    $keyEnv = if ($env:NEW_PROVIDER_API_KEY) { "NEW_PROVIDER_API_KEY" } elseif ($env:PROVIDER_API_KEY) { "PROVIDER_API_KEY" } else { "" }
    if (-not $keyEnv) { throw "Set NEW_PROVIDER_API_KEY (or PROVIDER_API_KEY) in your local environment before rotating." }
    $cfg = Get-ExportedConfig
    $p = Get-ProviderMeta $cfg $pidArg
    Assert-SupportedOpenAIBearer $p "rotate-key"
    Invoke-DiscoverModels $p.baseUrl $keyEnv | Out-Null

    $vaultPath = Resolve-VaultPath
    $bakFile = New-VaultBackup $vaultPath
    $mergeFile = [System.IO.Path]::GetTempFileName()
    try {
      Assert-NoConcurrentEdit ([string]$cfg.updatedAt)
      $p | Add-Member -NotePropertyName "apiKey" -NotePropertyValue ([Environment]::GetEnvironmentVariable($keyEnv)) -Force
      $payload = [PSCustomObject]@{ schemaVersion = if ($cfg.schemaVersion) { $cfg.schemaVersion } else { 1 }; providers = @($p) }
      ($payload | ConvertTo-Json -Depth 20) | Set-Content -Path $mergeFile -Encoding UTF8
      $out = if ($ConfigPath) {
        Invoke-NativeCapture "agy-byom import-config" { agy-byom import-config --config $ConfigPath --file $mergeFile --mode merge --json }
      } else {
        Invoke-NativeCapture "agy-byom import-config" { agy-byom import-config --file $mergeFile --mode merge --json }
      }
      Verify-LocalConfigAndSync
      Write-Host $out
    } catch {
      Restore-VaultBackup $bakFile $vaultPath
      throw
    } finally {
      Remove-Item $bakFile -ErrorAction SilentlyContinue
      Remove-Item $mergeFile -ErrorAction SilentlyContinue
    }
  }
  { $_ -in @("refresh-models", "add-models", "remove-models") } {
    $pidArg = if ($argList.Count -gt 1) { $argList[1] } else { "" }
    $argModels = if ($argList.Count -gt 2) { $argList[2] } else { "" }
    Assert-ProviderId $pidArg
    $cfg = Get-ExportedConfig
    $p = Get-ProviderMeta $cfg $pidArg

    $modelsArr = [System.Collections.Generic.List[object]]::new()
    if ($p.models -is [System.Array]) {
      foreach ($m in $p.models) { $modelsArr.Add($m) }
    }
    $existingIds = @($modelsArr | ForEach-Object { $_.id })

    if ($CommandName -eq "refresh-models") {
      Assert-SupportedOpenAIBearer $p "refresh-models"
      $keyEnv = if ($env:PROVIDER_API_KEY) { "PROVIDER_API_KEY" } elseif ($env:NEW_PROVIDER_API_KEY) { "NEW_PROVIDER_API_KEY" } else { "" }
      if (-not $keyEnv) { throw "Set PROVIDER_API_KEY in your local environment to refresh models." }
      $discovered = Invoke-DiscoverModels $p.baseUrl $keyEnv
      foreach ($id in $discovered) {
        if ($id -notin $existingIds) {
          $modelsArr.Add([PSCustomObject]@{ id = $id; name = $id; enabled = $true })
        }
      }
    } elseif ($CommandName -eq "add-models") {
      $toAdd = @($argModels -split "," | ForEach-Object { $_.Trim() } | Where-Object { $_ })
      if ($toAdd.Count -eq 0 -or ($toAdd | Where-Object { $_ -match '[\s\r\n]' })) { throw "Invalid model list" }
      foreach ($id in $toAdd) {
        if ($id -notin $existingIds) {
          $modelsArr.Add([PSCustomObject]@{ id = $id; name = $id; enabled = $true })
        }
      }
    } else {
      $toRem = @($argModels -split "," | ForEach-Object { $_.Trim() } | Where-Object { $_ })
      if ($toRem.Count -eq 0) { throw "Specify model IDs to remove." }
      $kept = @($modelsArr | Where-Object { $_.id -notin $toRem })
      if ($kept.Count -eq 0) { throw "Cannot remove all models from provider; use remove --confirm-remove instead." }
      $modelsArr = $kept
    }

    $vaultPath = Resolve-VaultPath
    $bakFile = New-VaultBackup $vaultPath
    $mergeFile = [System.IO.Path]::GetTempFileName()
    try {
      Assert-NoConcurrentEdit ([string]$cfg.updatedAt)
      $p.PSObject.Properties.Remove("apiKey")
      $p | Add-Member -NotePropertyName "models" -NotePropertyValue @($modelsArr) -Force
      $payload = [PSCustomObject]@{ schemaVersion = if ($cfg.schemaVersion) { $cfg.schemaVersion } else { 1 }; providers = @($p) }
      ($payload | ConvertTo-Json -Depth 20) | Set-Content -Path $mergeFile -Encoding UTF8
      $out = if ($ConfigPath) {
        Invoke-NativeCapture "agy-byom import-config" { agy-byom import-config --config $ConfigPath --file $mergeFile --mode merge --json }
      } else {
        Invoke-NativeCapture "agy-byom import-config" { agy-byom import-config --file $mergeFile --mode merge --json }
      }
      Verify-LocalConfigAndSync
      Write-Host $out
    } catch {
      Restore-VaultBackup $bakFile $vaultPath
      throw
    } finally {
      Remove-Item $bakFile -ErrorAction SilentlyContinue
      Remove-Item $mergeFile -ErrorAction SilentlyContinue
    }
  }
  { $_ -in @("hide", "unhide") } {
    $target = if ($argList.Count -gt 1) { $argList[1] } else { "" }
    if (-not $target -or $target -notmatch '/') { throw "Usage: $CommandName <provider-id/model-id>" }
    $out = if ($CommandName -eq "hide") {
      if ($ConfigPath) { Invoke-NativeCapture "agy-byom settings" { agy-byom settings --config $ConfigPath --hide $target --sync --json } }
      else { Invoke-NativeCapture "agy-byom settings" { agy-byom settings --hide $target --sync --json } }
    } else {
      if ($ConfigPath) { Invoke-NativeCapture "agy-byom settings" { agy-byom settings --config $ConfigPath --unhide $target --sync --json } }
      else { Invoke-NativeCapture "agy-byom settings" { agy-byom settings --unhide $target --sync --json } }
    }
    Write-Host $out
  }
  "remove" {
    $pidArg = if ($argList.Count -gt 1) { $argList[1] } else { "" }
    $confirm = if ($argList.Count -gt 2) { $argList[2] } else { "" }
    Assert-ProviderId $pidArg
    if ($confirm -ne "--confirm-remove") {
      throw "Explicit authorization required: pass --confirm-remove to remove provider $pidArg."
    }
    $cfg = Get-ExportedConfig
    Get-ProviderMeta $cfg $pidArg | Out-Null

    $prefix = "$pidArg/"
    $r = $cfg.routing
    $refs = @()
    if ($r) {
      foreach ($v in @($r.defaultModel, $r.backgroundModel, $r.multimodalModel, $r.tierMap.flash, $r.tierMap.flash_lite, $r.tierMap.pro)) {
        if ($v -is [string] -and $v.StartsWith($prefix)) { $refs += $v }
      }
      if ($r.fallbackOrder) {
        foreach ($v in $r.fallbackOrder) {
          if ($v -is [string] -and $v.StartsWith($prefix)) { $refs += $v }
        }
      }
    }
    if ($refs.Count -gt 0) {
      throw "Cannot remove provider ${pidArg}: referenced by active routing/fallback entries ($($refs -join ', '))."
    }

    $vaultPath = Resolve-VaultPath
    $bakFile = New-VaultBackup $vaultPath
    $nextFile = [System.IO.Path]::GetTempFileName()
    try {
      Assert-NoConcurrentEdit ([string]$cfg.updatedAt)
      $cfg.providers = @($cfg.providers | Where-Object { $_.id -ne $pidArg })
      ($cfg | ConvertTo-Json -Depth 20) | Set-Content -Path $nextFile -Encoding UTF8
      $out = if ($ConfigPath) {
        Invoke-NativeCapture "agy-byom import-config" { agy-byom import-config --config $ConfigPath --file $nextFile --mode replace --json }
      } else {
        Invoke-NativeCapture "agy-byom import-config" { agy-byom import-config --file $nextFile --mode replace --json }
      }
      Verify-LocalConfigAndSync
      Write-Host $out
    } catch {
      Restore-VaultBackup $bakFile $vaultPath
      throw
    } finally {
      Remove-Item $bakFile -ErrorAction SilentlyContinue
      Remove-Item $nextFile -ErrorAction SilentlyContinue
    }
  }
  "test-connectivity" {
    $pidArg = if ($argList.Count -gt 1) { $argList[1] } else { "" }
    $modelArg = if ($argList.Count -gt 2) { $argList[2] } else { "" }
    $confirm = if ($argList.Count -gt 3) { $argList[3] } else { "" }
    Assert-ProviderId $pidArg
    if (-not $modelArg -or $confirm -ne "--confirm-live-probe") {
      throw "Explicit authorization required for live inference probe: test-connectivity <provider-id> <model-id> --confirm-live-probe"
    }
    $out = if ($ConfigPath) {
      Invoke-NativeCapture "agy-byom test-tools" { agy-byom test-tools --config $ConfigPath --provider $pidArg --model $modelArg --json }
    } else {
      Invoke-NativeCapture "agy-byom test-tools" { agy-byom test-tools --provider $pidArg --model $modelArg --json }
    }
    Write-Host $out
  }
  default {
    throw "Unknown command. Supported: list, presets, inspect, rotate-key, refresh-models, add-models, remove-models, hide, unhide, remove, test-connectivity"
  }
}
