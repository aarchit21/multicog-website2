param(
  [string]$NodeVersion = "22.19.0",
  [string]$HugoVersion = "0.165.0"
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$ToolsRoot = Join-Path $RepoRoot ".tools"
$ResolvedToolsParent = (Resolve-Path $RepoRoot).Path
if (-not $ToolsRoot.StartsWith($ResolvedToolsParent, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw "Tool directory must remain inside the repository."
}
New-Item -ItemType Directory -Force -Path $ToolsRoot | Out-Null
$TempRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("multicog-tools-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $TempRoot | Out-Null

try {
  $NodeArchiveName = "node-v$NodeVersion-win-x64.zip"
  $NodeArchive = Join-Path $TempRoot $NodeArchiveName
  $NodeChecksums = Join-Path $TempRoot "SHASUMS256.txt"
  Invoke-WebRequest "https://nodejs.org/dist/v$NodeVersion/$NodeArchiveName" -OutFile $NodeArchive
  Invoke-WebRequest "https://nodejs.org/dist/v$NodeVersion/SHASUMS256.txt" -OutFile $NodeChecksums
  $ExpectedNodeHash = ((Select-String -Path $NodeChecksums -Pattern ([regex]::Escape($NodeArchiveName))).Line -split "\s+")[0].ToLowerInvariant()
  $ActualNodeHash = (Get-FileHash -Algorithm SHA256 $NodeArchive).Hash.ToLowerInvariant()
  if ($ActualNodeHash -ne $ExpectedNodeHash) { throw "Node archive checksum mismatch." }
  $NodeExtract = Join-Path $TempRoot "node"
  Expand-Archive -LiteralPath $NodeArchive -DestinationPath $NodeExtract
  $NodeTarget = Join-Path $ToolsRoot "node"
  New-Item -ItemType Directory -Force -Path $NodeTarget | Out-Null
  Copy-Item -Path (Join-Path $NodeExtract "node-v$NodeVersion-win-x64\*") -Destination $NodeTarget -Recurse -Force

  $HugoArchiveName = "hugo_extended_${HugoVersion}_windows-amd64.zip"
  $HugoArchive = Join-Path $TempRoot $HugoArchiveName
  $HugoChecksums = Join-Path $TempRoot "hugo_checksums.txt"
  Invoke-WebRequest "https://github.com/gohugoio/hugo/releases/download/v$HugoVersion/$HugoArchiveName" -OutFile $HugoArchive
  Invoke-WebRequest "https://github.com/gohugoio/hugo/releases/download/v$HugoVersion/hugo_${HugoVersion}_checksums.txt" -OutFile $HugoChecksums
  $ExpectedHugoHash = ((Select-String -Path $HugoChecksums -Pattern ([regex]::Escape($HugoArchiveName))).Line -split "\s+")[0].ToLowerInvariant()
  $ActualHugoHash = (Get-FileHash -Algorithm SHA256 $HugoArchive).Hash.ToLowerInvariant()
  if ($ActualHugoHash -ne $ExpectedHugoHash) { throw "Hugo archive checksum mismatch." }
  $HugoTarget = Join-Path $ToolsRoot "hugo"
  New-Item -ItemType Directory -Force -Path $HugoTarget | Out-Null
  Expand-Archive -LiteralPath $HugoArchive -DestinationPath $HugoTarget -Force
  Write-Host "Installed Node $NodeVersion and Hugo Extended $HugoVersion in .tools."
} finally {
  if ($TempRoot.StartsWith([System.IO.Path]::GetTempPath(), [System.StringComparison]::OrdinalIgnoreCase)) {
    Remove-Item -LiteralPath $TempRoot -Recurse -Force -ErrorAction SilentlyContinue
  }
}
