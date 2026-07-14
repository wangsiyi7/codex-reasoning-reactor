# Assets and provenance

The repository includes both the full-resolution generated art set and optimized runtime derivatives used by both renderers. The Windows adapter reads runtime files from the plugin rather than storing a duplicate copy.

## Runtime illustrations

| Asset | Role |
|---|---|
| `luna-low.png` | Cold silver Luna body for Light |
| `luna-medium.png` | Ice-blue Luna body for Medium |
| `terra-high.png` | Cyan-blue Terra body for High |
| `sol-xhigh.png` | Orange-gold Sol body for XHigh and Max |
| `sol-ultra.png` | Black-hole Sol body for Ultra |
| `trail-luna.png` | Cold Luna energy trail |
| `trail-terra.png` | Cyan Terra energy trail |
| `trail-sol.png` | Orange-gold Sol energy trail |

All eight source files live under `artwork/originals/` and are AI-assisted project generations created during the original implementation session. The exact generation model/version and original prompt/reference chain were not retained, so this repository does not invent those details. The plugin contains mechanically resized PNG derivatives: 384 px bodies and 768 × 256 px trails. This reduced the embedded widget from about 11.5 MiB to about 1.4 MiB without changing the visual semantics.

The [reproduction brief](../assets/reproduction-brief.md) documents the intended visual constraints without claiming to be the original prompt. Maintainers can regenerate runtime copies with `scripts/optimize-runtime-assets.mjs` and sharp 0.34.5.

## Demo captures

The `media/` directory contains privacy-safe captures of project controls. Full desktop captures containing task text, account details, local paths, or sidebar content are intentionally excluded.

## Machine-readable provenance

[`assets/provenance.json`](../assets/provenance.json) records for every released PNG:

- repository-relative path;
- type and purpose;
- generation/capture description;
- creation date and retained-input limitations;
- human-edit description;
- license class;
- SHA-256 checksum;
- pixel dimensions and byte size.

Regenerate and verify it with:

```powershell
npm run assets:manifest
npm run check
```

## External source boundary

No image or video file from the cited X post is included. The post is linked only as visual inspiration. External media is excluded from both the provenance manifest and this project's licenses.

## Licensing

Original project illustrations are offered under CC BY 4.0 to the extent contributors hold licensable rights. No claim of exclusivity or universal copyrightability is made for AI-assisted output. Screenshots depicting third-party software or marks are excluded from the illustration license. See [ASSET_LICENSE.md](../ASSET_LICENSE.md).
