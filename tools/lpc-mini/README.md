# LPC Mini Composer

A lightweight Traditional Chinese character composer using a curated subset of the upstream LPC generator's compatible sprite layers. It does not clone the full asset library.

## Current prototype

- Male and female body presets with gender-aware compatible heads, pants, shoes and armor; shared hairstyles and sword layers remain reusable.
- 18 selected upstream layers across the two body types: body, head, three hairstyles, pants, shoes, cloak, chainmail, leather armor and sword layers.
- Reuses layers by category; choose one option per category.
- Four animation previews: spellcast, walk, idle and slash.
- Uses the LPC animation frame sizes and frame cycles: spellcast 7 frames, walk 8 moving frames (the initial standing frame is skipped), idle 0-0-1, slash 6 frames.
- Changing the body preset automatically switches incompatible head, pants, shoes and armor layers to the matching body type.
- Layers are only included in animations listed as supported in `assets.json`. The black cloak supports spellcast, walk and slash; sword layers are currently static and shown only in idle.
- Draws using LPC layer order and exports the currently selected animation as a transparent PNG sprite sheet.
- One-tap male/female presets, mobile-first controls and random composition.
- Body skin-tone recoloring based on the upstream ULPC body palette (light, amber, olive, taupe, bronze, brown, black, blue and lavender). Recoloring applies to matching skin palette pixels in both body and head layers; clothing and hair are untouched.
- Exact author/license/source notes are in `ATTRIBUTION.md`.

## Run

Open `index.html` from a static web host. The browser must allow fetching the pinned raw GitHub image URLs. If canvas export is blocked by cross-origin policy, copy only the selected PNGs into `assets/` and update `assets.json`.

## Known next steps

- Test the page on a real mobile browser, including image loading and PNG export.
- Verify all male/female layer combinations visually, including hair and clothing alignment.
- Add more weapon poses and verify all animation-specific layer sizes and alignment.
- Extend palette recoloring to clothing and hair using their respective upstream palette definitions.

## Licensing

LPC assets have different licenses. The upstream project requires crediting authors for non-CC0 art and retaining detailed attribution. Each selected asset is checked against the pinned upstream `CREDITS.csv`; see `ATTRIBUTION.md`. Do not redistribute or publish a generated character without including the applicable asset-specific credits and complying with each license.

Upstream source: https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator
Pinned source commit: `5062450da9533a28e24c80fb5da959af3c225b82`
