# Architecture and safety boundary

## Supported plugin layer

The repository marketplace exposes `plugins/reasoning-budget`. It contains a Skill, a local stdio MCP server, an MCP Apps-compatible HTML resource, generated runtime assets, and an opt-in JSONL calibration ledger.

The estimator combines task scope, prompt complexity signals, file count, model factors, reasoning-level factors, and historical timing calibration. Its quota result is a relative multiplier against the Terra/High baseline rather than a currency or account-credit prediction.

## Native adapter layer

The host bridge connects over a loopback-only debugging port. It finds the currently mounted model picker and walks the React fiber ancestry until it finds the existing `onSelectPower`, `onSelectServiceTier`, and `onToggleMenuView` callbacks. Clicking the enhanced selector calls those same callbacks, then observes the native menu to confirm and synchronize state.

No network server is exposed by the adapter. No signed application file is changed. The main residual risk is UI-version drift: private DOM attributes and React props can change after an app update.

## Ultra mapping

Ultra is not modeled as a larger `xhigh` number. In the plugin estimator it has explicit parallelism and overhead factors. In the native bridge it uses Codex's Ultra selection where available and preserves the existing service-tier synchronization needed by the currently installed Windows build.

## Rollback

Stopping the watcher prevents reinjection. Closing and reopening Codex normally clears the renderer changes and removes the debugging port. The supported plugin remains installed and continues to provide the conversation widget.
