[CmdletBinding()]
param(
    [switch]$SkipMarketplaceAdd
)

$ErrorActionPreference = 'Stop'
$RepositoryRoot = Split-Path -Parent $PSScriptRoot
$MarketplaceName = 'codex-reasoning-reactor'
$PluginName = 'reasoning-budget'

if (-not (Get-Command codex -ErrorAction SilentlyContinue)) {
    throw 'The codex command is not available on PATH.'
}

if (-not $SkipMarketplaceAdd) {
    & codex plugin marketplace add $RepositoryRoot
    if ($LASTEXITCODE -ne 0) {
        Write-Warning 'Marketplace registration returned a non-zero status. If it is already registered, rerun with -SkipMarketplaceAdd.'
    }
}

& codex plugin add "$PluginName@$MarketplaceName"
if ($LASTEXITCODE -ne 0) {
    throw 'Codex could not install the reasoning-budget plugin.'
}

Write-Host 'Reasoning Budget installed. Start a new Codex task to load its skill and MCP tools.'
