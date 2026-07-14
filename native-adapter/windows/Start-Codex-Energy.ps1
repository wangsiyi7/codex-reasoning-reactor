[CmdletBinding()]
param(
    [int]$Port = 9224,
    [switch]$NoOpenSelector,
    [switch]$ParallelDev,
    [switch]$ForceRestart
)

$ErrorActionPreference = 'Stop'
$ProjectRoot = $PSScriptRoot
$WorkspaceRoot = Split-Path -Parent $ProjectRoot
$ProfilePath = Join-Path $WorkspaceRoot '.codex-ui-dev-profile'
$RuntimePath = Join-Path $ProjectRoot '.runtime'
$LogPath = Join-Path $ProjectRoot '.logs'
$PidFile = Join-Path $RuntimePath "injector-$Port.pid"

New-Item -ItemType Directory -Force -Path $RuntimePath, $LogPath | Out-Null

function Test-CodexEnergyPort {
    param([int]$TargetPort)
    $client = [Net.Sockets.TcpClient]::new()
    try {
        $task = $client.ConnectAsync('127.0.0.1', $TargetPort)
        if (-not $task.Wait(350)) { return $false }
        return $client.Connected
    }
    catch { return $false }
    finally { $client.Dispose() }
}

function Stop-OriginalCodex {
    $mainProcesses = Get-CimInstance Win32_Process -Filter "Name='ChatGPT.exe'" |
        Where-Object {
            $_.CommandLine -and
            $_.CommandLine -notmatch '--type=' -and
            $_.CommandLine -notmatch '\.codex-ui-dev-profile'
        }

    foreach ($mainProcess in $mainProcesses) {
        $process = Get-Process -Id $mainProcess.ProcessId -ErrorAction SilentlyContinue
        if (-not $process) { continue }
        $null = $process.CloseMainWindow()
        try {
            Wait-Process -Id $process.Id -Timeout 15 -ErrorAction Stop
        }
        catch {
            Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
            Wait-Process -Id $process.Id -Timeout 5 -ErrorAction SilentlyContinue
        }
    }
}

if (-not (Test-CodexEnergyPort -TargetPort $Port)) {
    if (-not $ParallelDev -and -not $ForceRestart) {
        throw 'The original-profile mode must restart Codex. Rerun with -ForceRestart, or use -ParallelDev for an isolated profile.'
    }
    $package = Get-AppxPackage -Name 'OpenAI.Codex' |
        Sort-Object Version -Descending |
        Select-Object -First 1
    if (-not $package) {
        throw 'OpenAI Codex Desktop is not installed for the current Windows user.'
    }

    $executable = Join-Path $package.InstallLocation 'app\ChatGPT.exe'
    if (-not (Test-Path -LiteralPath $executable)) {
        throw "Codex executable not found: $executable"
    }

    $arguments = @(
        "--remote-debugging-port=$Port",
        '--remote-debugging-address=127.0.0.1',
        "--remote-allow-origins=http://127.0.0.1:$Port"
    )

    if ($ParallelDev) {
        $arguments = @("--user-data-dir=$ProfilePath") + $arguments
        $previousBuildFlavor = $env:BUILD_FLAVOR
        try {
            $env:BUILD_FLAVOR = 'dev'
            Start-Process -FilePath $executable -ArgumentList $arguments | Out-Null
        }
        finally {
            $env:BUILD_FLAVOR = $previousBuildFlavor
        }
    }
    else {
        Stop-OriginalCodex
        Start-Process -FilePath $executable -ArgumentList $arguments | Out-Null
    }

    $deadline = [DateTime]::UtcNow.AddSeconds(30)
    while (-not (Test-CodexEnergyPort -TargetPort $Port)) {
        if ([DateTime]::UtcNow -gt $deadline) {
            throw "Codex did not expose its local debugging port $Port within 30 seconds."
        }
        Start-Sleep -Milliseconds 400
    }
}

$injectorIsRunning = $false
if (Test-Path -LiteralPath $PidFile) {
    $existingPid = [int](Get-Content -LiteralPath $PidFile -Raw)
    $existing = Get-CimInstance Win32_Process -Filter "ProcessId=$existingPid" -ErrorAction SilentlyContinue
    $injectorIsRunning =
        $null -ne $existing -and
        $existing.Name -match '^node(?:\.exe)?$' -and
        $existing.CommandLine -like "*$(Join-Path $ProjectRoot 'src\injector.mjs')*" -and
        $existing.CommandLine -like "*--port=$Port*"
    if (-not $injectorIsRunning) {
        Remove-Item -LiteralPath $PidFile -Force
    }
}

$logSuffix = if ($ParallelDev) { "dev-$Port" } else { "original-$Port" }
if (-not $injectorIsRunning) {
    $node = (Get-Command node -ErrorAction Stop).Source
    $arguments = @((Join-Path $ProjectRoot 'src\injector.mjs'), '--watch', "--port=$Port")
    if (-not $NoOpenSelector) { $arguments += '--open-selector' }
    $injector = Start-Process -FilePath $node -ArgumentList $arguments `
        -WorkingDirectory $ProjectRoot `
        -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $LogPath "$logSuffix.stdout.log") `
        -RedirectStandardError (Join-Path $LogPath "$logSuffix.stderr.log") `
        -PassThru
    Set-Content -LiteralPath $PidFile -Value $injector.Id -Encoding ascii
}
elseif (-not $NoOpenSelector) {
    & node (Join-Path $ProjectRoot 'src\injector.mjs') "--port=$Port" '--open-selector'
}

Start-Sleep -Milliseconds 800
$shell = New-Object -ComObject WScript.Shell
$windowTitle = if ($ParallelDev) { 'ChatGPT (Dev)' } else { 'ChatGPT' }
$null = $shell.AppActivate($windowTitle)

$targetLabel = if ($ParallelDev) { 'parallel ChatGPT (Dev)' } else { 'original ChatGPT window' }
Write-Host "Codex reasoning energy UI is active in the $targetLabel."
Write-Host "Launcher: $PSCommandPath"
Write-Host "Logs: $LogPath"
