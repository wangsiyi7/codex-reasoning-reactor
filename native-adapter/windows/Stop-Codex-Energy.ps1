[CmdletBinding()]
param(
    [int]$Port = 9224,
    [Alias('CloseDevWindow')]
    [switch]$CloseCodexWindow
)

$ErrorActionPreference = 'Stop'
$runtimePath = Join-Path $PSScriptRoot '.runtime'
$expectedInjector = Join-Path $PSScriptRoot 'src\injector.mjs'
$pidFiles = @(
    (Join-Path $runtimePath "injector-$Port.pid"),
    (Join-Path $runtimePath 'injector.pid')
)

foreach ($pidFile in $pidFiles) {
    if (-not (Test-Path -LiteralPath $pidFile)) { continue }
    $injectorPid = [int](Get-Content -LiteralPath $pidFile -Raw)
    $candidate = Get-CimInstance Win32_Process -Filter "ProcessId=$injectorPid" -ErrorAction SilentlyContinue
    $isReactorInjector =
        $null -ne $candidate -and
        $candidate.Name -match '^node(?:\.exe)?$' -and
        $candidate.CommandLine -like "*$expectedInjector*" -and
        $candidate.CommandLine -like "*--port=$Port*"
    if ($isReactorInjector) {
        Stop-Process -Id $injectorPid -Force -ErrorAction SilentlyContinue
    }
    elseif ($candidate) {
        Write-Warning "Ignored stale PID $injectorPid because it is not a Reactor injector process."
    }
    Remove-Item -LiteralPath $pidFile -Force
}

if ($CloseCodexWindow) {
    $owners = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($ownerPid in $owners) {
        $process = Get-Process -Id $ownerPid -ErrorAction SilentlyContinue
        if ($process -and $process.ProcessName -eq 'ChatGPT') {
            $null = $process.CloseMainWindow()
        }
    }
}

Write-Host 'Codex reasoning energy injector stopped.'
if (-not $CloseCodexWindow) {
    Write-Host 'The current visual stays until Codex reloads or closes.'
}
