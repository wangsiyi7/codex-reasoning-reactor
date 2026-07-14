# Visual reproduction brief

This document preserves the intended art direction. It is **not** represented as the original image-generation prompt.

## Shared constraints

- Isolated celestial or energy subject on a clean dark field suitable for runtime blending.
- Cinematic but readable at 56–80 px in a compact control.
- Strong silhouette and centered mass; avoid text, logos, UI frames, and star-field clutter.
- Blue-white-to-cyan family for lower states; orange-gold for higher states.
- High local contrast without turning the entire UI black.
- Material density increases with budget level.

## Celestial set

- **Luna Light:** cold silver moon, restrained halo, low heat, quiet surface detail.
- **Luna Medium:** ice-blue lunar energy, brighter edge and stronger internal texture.
- **Terra High:** cyan-blue terrestrial sphere, balanced glow, stable default state.
- **Sol XHigh/Max:** orange-gold solar body, energetic corona, high heat and material density.
- **Sol Ultra:** black-hole singularity with orange accretion ring, readable dark center, dramatic final state.

## Trail set

- Long horizontal energy current with transparent-looking edges and no text.
- Luna: silver/ice-blue, low density.
- Terra: cyan/blue, medium density.
- Sol: orange/gold, high density and visible filament motion.

## Runtime composition

The code crops and blends the source PNGs inside a bright glass control. Position, glow, trail fill, color variables, and state transitions—not the source images alone—create the final effect.
