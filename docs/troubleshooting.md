# Troubleshooting

## Codex does not list the plugin

1. Confirm the repo marketplace exists at `.agents/plugins/marketplace.json`.
2. From the repository root, run `codex plugin marketplace add .`.
3. Run `codex plugin add reasoning-budget@codex-reasoning-reactor`.
4. Start a new Codex task; existing tasks may not reload newly installed skills and MCP tools.
5. Run `codex plugin list` to confirm which marketplace provides the plugin.

## The widget does not render

Run:

```powershell
npm run test:plugin
npm run preview
```

Open `http://127.0.0.1:43191`. If the standalone preview works, inspect Codex's plugin/MCP logs. The widget embeds its PNG assets and does not require an external media server.

## The adapter cannot find the plugin core

Run from the repository checkout, install the plugin, or set:

```powershell
$env:REASONING_BUDGET_PLUGIN_ROOT = 'C:\path\to\reasoning-budget'
```

That directory must contain `scripts/budget-engine.mjs` and `assets/`.

## Port 9224 is already in use

Choose a free local port:

```powershell
.\Start-Codex-Energy.ps1 -Port 9230 -ForceRestart
```

Never bind or forward the debugging port to a public interface.

## Codex opens but the enhanced control is absent

- Wait up to 60 seconds for the renderer and picker to mount.
- Open the normal model/reasoning selector.
- Check `.logs/` inside the adapter directory.
- Run `npm run check`.
- A recent Codex update may have changed private selectors or callbacks. File a compatibility issue with logs that contain no private conversation data.

## Rollback

Run `Stop-Codex-Energy.ps1`, then reload or restart Codex normally. No application package files need to be restored because the adapter does not modify them.
