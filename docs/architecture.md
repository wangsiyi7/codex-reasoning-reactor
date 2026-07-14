# Architecture

## One budget engine, two renderers

```mermaid
flowchart TB
    subgraph Core["Shared local core"]
      P["3 profile definitions"]
      L["6 mode definitions"]
      E["Heuristic estimator"]
      P --> E
      L --> E
    end

    E --> M["stdio MCP server"]
    M --> T["Structured tool result"]
    M --> R["HTML MCP resource"]
    T --> W["Conversation widget"]
    R --> W

    E --> A["Optional Windows adapter"]
    A --> D["Loopback CDP"]
    D --> F["Existing React picker callbacks"]

    H["Opt-in JSONL history"] --> E
```

The installable plugin under `plugins/reasoning-budget` is the authoritative source for profile definitions, mode semantics, the estimation engine, generated runtime assets, MCP tools, and widget markup.

The Windows adapter imports that same core. From a repository checkout it discovers `plugins/reasoning-budget`; after standalone installation it can use `REASONING_BUDGET_PLUGIN_ROOT` or the user's installed plugin directory. This prevents semantic drift and avoids duplicating the generated PNG set.

## Plugin layer

The MCP server uses stdio and exposes:

- `estimate_reasoning_budget` — structured local estimate;
- `show_reasoning_budget` — estimate plus interactive HTML resource;
- `list_reasoning_profiles` — the three profiles and six modes;
- `reasoning_budget_history` — summary of opt-in local samples;
- `record_reasoning_outcome` — explicit, user-requested calibration write.

The widget resource is `text/html;profile=mcp-app`. Runtime PNGs are embedded as data URLs so the component requires no hosted asset server.

## Native adapter layer

The adapter starts the installed Windows Codex executable with a loopback debugging port. It discovers the mounted picker, walks React fiber ancestry for the current selection callbacks, and calls those callbacks when a Reactor control is activated. A watcher reinjects after renderer navigation.

The adapter does not edit the application package, patch `app.asar`, or replace signed files. Its primary risk is selector and callback drift after a Codex update. Failure is designed to become a visible error or no-op rather than a binary modification.

## Trust boundaries

- The plugin runs locally and has no hosted backend.
- The calibration ledger is written only by an explicit write tool call.
- The adapter binds no public server; CDP is requested on `127.0.0.1`.
- Repository CI tests static injection behavior, not a live proprietary renderer.
- The cited X media is an external link and never enters the build graph.
