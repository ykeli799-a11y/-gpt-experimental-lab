# LPC Mini Composer

A lightweight Traditional Chinese character composer using a curated subset of the upstream LPC generator's compatible sprite layers. It does not clone the full asset library.

## Current prototype
- 8 selected upstream PNG layers: body, head, two hairstyles, pants, shoes, cloak and chainmail.
- Reuses layers by category; select a hair style and one of the clothing options.
- Draws using LPC z-order values.
- Animates a 64×64 preview from the 4-direction spellcast sheet.
- Exports the composed transparent PNG sprite sheet (448×256).
- Mobile-first controls and random composition.
- Exact author/license/source notes are in `ATTRIBUTION.md`.

## Run
Open `index.html` from a static web host. The browser must allow fetching the pinned raw GitHub image URLs. If canvas export is blocked by cross-origin policy, copy only the selected PNGs into `assets/` and update `assets.json`.

## Known next steps
- Add a few more compatible hair, clothing, body and weapon layers.
- Add body/skin palette recoloring based on the upstream palette metadata.
- Add walk, idle and attack animation rows; the current first prototype uses spellcast only.
- Validate the final PNG export in a real browser and retain its generated credits.

## Licensing
LPC assets have different licenses. The upstream project requires crediting authors for non-CC0 art and retaining detailed attribution. Each selected asset is checked against the pinned upstream `CREDITS.csv`; see `ATTRIBUTION.md`. Do not redistribute or publish a generated character without including the applicable asset-specific credits and complying with each license.

Upstream source: https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator
Pinned source commit: `5062450da9533a28e24c80fb5da959af3c225b82`
