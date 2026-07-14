# Contributing

Contributions are welcome when they preserve the project's core promises: visible trade-offs, honest uncertainty, one semantic engine, reversibility, accessibility, and local-first behavior.

## Before opening a change

1. Search existing issues.
2. For a visual change, explain which state relationship becomes clearer.
3. For an estimator change, document the assumption and add a deterministic test.
4. For native-adapter work, identify the Codex build tested and keep rollback intact.
5. Do not include private conversations, account details, tokens, or copyrighted source media.

## Development

Requirements: Node.js 22+ and PowerShell 7 for Windows-adapter work.

```powershell
npm test
npm run check
```

When changing PNG assets, run `npm run assets:manifest` and commit the updated provenance file. When changing the plugin manifest, run the official Codex plugin validator if available in your environment.

## Pull requests

- Keep plugin and adapter semantics synchronized through the shared engine.
- Add or update tests.
- Update English and Chinese top-level docs when the user-facing contract changes.
- Preserve `prefers-reduced-motion`, keyboard behavior, visible focus, and 44 px targets.
- Describe manual visual verification and whether live native verification was performed.

By contributing, you agree that code is provided under MIT and original project illustrations you intentionally contribute are offered under the terms described in `ASSET_LICENSE.md`.
