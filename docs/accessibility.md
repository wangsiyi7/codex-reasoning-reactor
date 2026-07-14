# Accessibility

Accessibility is part of the release contract for both renderers.

## Interaction

- Profile controls use `radiogroup` and `radio` semantics.
- Mode stops use the same single-selection semantics.
- The current selection exposes `aria-checked`.
- Arrow keys move between adjacent choices.
- Home and End move to the first and last choice where implemented.
- Focus remains visible against every temperature state.
- Each mode stop retains at least a 44 px hit target even when the visible dot is smaller.

## Motion

`prefers-reduced-motion: reduce` removes pulses, sweeps, trail animation, orbital rotation, and long positional transitions. The chosen state remains understandable through label, counter, color, and static position.

## Contrast and redundancy

Color is never the only state channel. Every state also changes text, numeric position, and selection semantics. Metrics are short and grouped in a predictable order: time, relative quota, speed, and fit.

## Known work

Screen-reader checks should be repeated whenever the host Codex picker changes. The native adapter inherits some surrounding semantics from a version-sensitive third-party renderer, so automated unit tests are supplemented by manual keyboard and accessibility-tree inspection.
