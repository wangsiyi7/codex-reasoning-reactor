# Codex Reasoning Budget Native Adapter

This is the optional Windows host adapter for the `reasoning-budget` Codex plugin in Codex Reasoning Reactor.

The supported plugin and the unsupported host bridge are intentionally separate:

- `../../plugins/reasoning-budget` in a repository checkout, or the installed plugin selected by `REASONING_BUDGET_PLUGIN_ROOT`, owns the three profile definitions, six work modes, time/quota estimator, local calibration ledger, MCP tools, generated assets, and conversation widget.
- This adapter imports that plugin core, locates Codex's native React model-picker callbacks at runtime, and mirrors the same model/level selection into a compact light control inside the original Codex window.

## Core principle

There is one budget model and two renderers:

```text
reasoning-budget/scripts/budget-engine.mjs
        |                         |
        | MCP structured result   | imported profile definitions
        v                         v
conversation widget       native Codex adapter
                                  |
                                  v
                     existing onSelectPower / service-tier callbacks
```

The adapter does not edit `app.asar`, replace the Microsoft Store package, or create a second product build. It launches the installed Codex executable with a localhost Chrome DevTools Protocol port, injects a renderer-only enhancement, and keeps all real model changes flowing through Codex's existing callbacks.

Because Codex does not currently expose a supported native-picker extension point, this bridge is local, reversible, and version-sensitive. The plugin remains useful when the bridge is disabled.

## Budget semantics

- Luna, Terra, and Sol are separate models.
- Light, Medium, High, XHigh, and Max increase single-task reasoning budget.
- Ultra is visually and numerically different: it represents parallel subagent work, which can reduce wall-clock time for divisible work while consuming more quota.
- Time, quota, speed, and fit are local estimates. They are never presented as OpenAI billing guarantees.

## Start in the original Codex profile

```powershell
.\Start-Codex-Energy.ps1 -ForceRestart
```

The launcher requires `-ForceRestart` before it restarts the normal `ChatGPT` window with a localhost debugging port, starts the hidden adapter watcher, and opens the picker. Use `-ParallelDev` for an isolated profile instead.

## Stop or roll back

Stop the watcher:

```powershell
.\Stop-Codex-Energy.ps1
```

Close the enhanced window as well:

```powershell
.\Stop-Codex-Energy.ps1 -CloseCodexWindow
```

A normal Codex restart removes the injected UI.

## Verification

```powershell
npm test
npm run check
```

The adapter targets `data-model-picker-power-slider`, `data-reasoning-slider`, and the current React callback names. When a future Codex release changes them, the adapter safely becomes a no-op until it is updated.
