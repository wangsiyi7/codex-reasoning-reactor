# Privacy

Codex Reasoning Reactor is local-first and has no project-operated backend.

## Plugin

Budget estimates are computed locally from the arguments supplied to the MCP tool. The project does not send those arguments to a project server.

Outcome history is written only when `record_reasoning_outcome` is explicitly invoked with `consent: true`. The JSONL ledger is stored under `CODEX_HOME/reasoning-budget/history.jsonl` and contains profile, mode, scope, predicted duration, actual duration, optional token count, and success flag. It intentionally does not retain the task summary. Delete that file to erase the local history.

## Preview

The standalone preview binds to `127.0.0.1` and serves only the embedded widget resource. It has no analytics.

## Windows adapter

The adapter connects to a local Codex renderer through a loopback Chrome DevTools Protocol port. While active, CDP can inspect and execute code in that renderer. The adapter uses this access to find the picker, inject the control, synchronize state, and optionally capture a screenshot when the user runs the capture command. It does not upload renderer data.

Do not publish full-desktop captures without reviewing them for conversation text, account data, file paths, and notifications. The repository includes only privacy-safe control captures.

## External links

Opening GitHub, X, OpenAI documentation, or any other external link is governed by that service's privacy practices.
