# Windows native adapter

## Status

Experimental and optional. The MCP plugin remains fully useful without it.

Codex does not expose a supported extension point for replacing the native model picker. The adapter therefore uses a local renderer bridge that can drift when Codex changes its DOM or React callback structure.

## How it works

1. `Start-Codex-Energy.ps1` locates the installed Windows Codex package.
2. It restarts Codex with a Chrome DevTools Protocol port bound for local use.
3. A hidden Node watcher finds the `app://-/index.html` renderer.
4. The adapter embeds the plugin's generated PNGs as data URLs.
5. It installs a compact control beside the native picker.
6. Model and mode clicks flow through existing `onSelectPower`, `onSelectServiceTier`, and menu callbacks when available.
7. The watcher reinjects after renderer navigation.

No application archive or signed binary is modified.

> **Service-tier warning:** on the currently verified Codex build, selecting Ultra also calls the existing `onSelectServiceTier("priority")` callback. This can change the host application's service tier and may affect real account usage. Always confirm the native trigger after selection. Reactor's displayed quota multiplier remains only a local heuristic.

## Requirements

- Windows 11;
- the Microsoft Store Codex desktop package available to the current user;
- Node.js 22+;
- the repository checkout or an installed Reasoning Budget plugin;
- a free local TCP port, default `9224` in the launcher.

## Start

From the repository:

```powershell
cd native-adapter\windows
.\Start-Codex-Energy.ps1 -ForceRestart
```

If the plugin core lives somewhere else:

```powershell
$env:REASONING_BUDGET_PLUGIN_ROOT = 'C:\path\to\reasoning-budget'
.\Start-Codex-Energy.ps1 -ForceRestart
```

The normal-profile path requires `-ForceRestart` because it closes and relaunches Codex. `-ParallelDev` instead launches an isolated profile and does not require that switch.

## Stop and roll back

```powershell
.\Stop-Codex-Energy.ps1
```

This stops reinjection. The current rendered control disappears after a normal Codex reload or restart. To close the enhanced window immediately:

```powershell
.\Stop-Codex-Energy.ps1 -CloseCodexWindow
```

## Verification

Static checks:

```powershell
npm test
npm run check
```

Live checks, while an enhanced Codex window is running:

```powershell
npm run verify:native
npm run capture
```

The live verifier clicks all 18 profile/mode combinations and confirms that the scene, time, and relative quota readouts synchronize. It leaves Sol/Ultra visible for inspection.

## Security boundary

- The launcher explicitly requests `--remote-debugging-address=127.0.0.1`; never expose, forward, or proxy the CDP port to another interface or machine.
- Other processes running as the same local user may still be able to reach the loopback CDP port. Treat the adapter session as privileged.
- Close Codex normally when the adapter is not in use.
- Treat failures after a Codex upgrade as compatibility issues; do not patch signed files.
- Review `src/injector.mjs` and `Start-Codex-Energy.ps1` before running on a managed workstation.
- The adapter can access the renderer through CDP while active. Only run code obtained from a trusted checkout.

## Compatibility drift

The current implementation targets `data-model-picker-power-slider`, `data-reasoning-slider`, and current React callback names. If a future build changes them, the adapter may stop installing or synchronizing. File an issue with the Codex build number, adapter log, and a privacy-safe selector description; never upload conversation screenshots containing private content.
