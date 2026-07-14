# Reasoning Budget — Design QA

## Scope

- Supported surface: repository `reasoning-budget` plugin with an MCP Apps-compatible conversation widget.
- Optional surface: original Codex Desktop model picker through the local native adapter.
- Reference language: left-to-right energy current, model-specific celestial body, cool-to-warm temperature, and a black-hole Ultra climax.
- Product requirement: three independent models × six work levels, plus time, relative quota, speed, and task-fit estimates.

## Visible result

- The plugin widget uses a light blue-white glass surface; no black screen or full-page sci-fi treatment.
- The native adapter remains `360.67 × 164` CSS px inside the existing picker.
- Luna, Terra, and Sol are always separate model controls.
- Light, Medium, High, XHigh, Max, and Ultra remain on one horizontal rail with 44 px targets.
- Ultra changes the energy temperature to orange and uses the supplied/generated black-hole raster asset.
- The footer exposes TIME, QUOTA, SPEED, and FIT without increasing the native picker height.

Evidence:

- `../../media/plugin-medium.png` — plugin default state.
- `../../media/plugin-ultra.png` — plugin Ultra state.
- `../../media/native-ultra.png` — privacy-safe native control capture.

## Functional verification

- Plugin engine: 3 models × 6 levels = 18 budget profiles.
- MCP widget resource: returns `text/html;profile=mcp-app`, structured tool output, real embedded PNG assets, and no unresolved asset tokens.
- Native bridge: all 18 model/level combinations were clicked against live Codex callbacks.
- Native model, reasoning label, time estimate, and quota estimate synchronized for all 18 combinations.
- Final visible state: `Sol · Ultra`, `65s–2m`, `~3.6×` for the current short task context.
- The initial renderer-start race was fixed: the injector now waits up to 60 seconds after the debugging port opens.

## Accessibility and motion

- Model and level controls expose `radiogroup`, `radio`, `aria-checked`, visible focus, and keyboard arrow/Home/End navigation.
- Every reasoning stop keeps a 44 px hit area.
- `prefers-reduced-motion` removes pulses, trail motion, and long positional transitions.

## Verification gates

- Plugin unit tests: passed.
- Plugin MCP integration test: passed.
- Plugin manifest validator: passed.
- Adapter unit tests: passed.
- Adapter syntax checks: passed.
- Browser default/Ultra visual screenshots: passed.
- Live Codex 18-combination callback verification: passed.
- Live Codex capture diagnostics: version `2.0.0`, one native slider, one enhanced scene, menu open.

## Known boundary

- The plugin is supported and useful on its own but cannot replace the Codex shell.
- The native adapter depends on private DOM attributes and React callback names, so a future Codex update may require a selector update.
- Quota is a relative local estimate, not an OpenAI billing or account-credit promise.

## Severity review

- P0: none.
- P1: none.
- P2: none in the verified desktop scope.

final result: passed
