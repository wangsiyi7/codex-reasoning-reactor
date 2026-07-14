# Reasoning Budget plugin

The installable plugin at the core of [Codex Reasoning Reactor](https://github.com/wangsiyi7/codex-reasoning-reactor).

It provides three project profiles, six work modes, a local heuristic estimator, MCP tools, an interactive MCP Apps-compatible widget, and opt-in local timing calibration.

## Tools

- `estimate_reasoning_budget`
- `show_reasoning_budget`
- `list_reasoning_profiles`
- `reasoning_budget_history`
- `record_reasoning_outcome`

The last tool writes only when explicitly requested. History is stored under `CODEX_HOME/reasoning-budget/history.jsonl`.

## Local checks

```powershell
node --check scripts/budget-engine.mjs
node --check scripts/mcp-server.mjs
node --test test/budget-engine.test.mjs test/mcp-server.test.mjs
node scripts/preview-server.mjs
```

Time and quota are local estimates, not OpenAI billing or guarantees. Luna, Terra, and Sol are project profile names.
