# Security policy

## Supported versions

Security fixes are applied to the latest tagged release. The MCP plugin is the supported surface. The Windows native adapter is experimental and compatibility-sensitive.

## Reporting

For a vulnerability that could expose local data or execute unintended code, use GitHub's private vulnerability reporting for this repository when available. Do not open a public issue containing secrets, private conversation content, access tokens, account identifiers, or full desktop captures.

For ordinary compatibility problems, use the bug template after removing private content.

## Security model

- No project-hosted backend is required.
- The MCP server communicates over stdio.
- The preview server binds to `127.0.0.1`.
- The adapter uses a loopback debugging port and does not intentionally expose it to another interface.
- The adapter never patches `app.asar` or signed application files.
- Generated images are embedded locally; no runtime image CDN is required.
- Calibration is opt-in and stored in a local JSONL file.

## Native-adapter warning

Chrome DevTools Protocol provides powerful access to the target renderer. Run the adapter only from a trusted checkout, never forward its port, and close or restart Codex normally when finished. Managed or high-security environments should use the MCP plugin without the adapter.

Processes running under the same local user may still reach a loopback CDP port. The launcher requests an explicit `127.0.0.1` debugging address, verifies recorded watcher PIDs before stopping them, and leaves no permanent binary patch, but it does not provide an isolation boundary against other local processes.

On the currently verified host build, Ultra uses Codex's existing priority service-tier callback. That is a real host setting, separate from Reactor's estimated relative quota. Confirm the native selection and account implications before using it.
