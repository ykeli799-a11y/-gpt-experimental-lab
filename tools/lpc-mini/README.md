# LPC Mini Composer

A lightweight Traditional Chinese LPC character composer using a small curated set of upstream sprite layers. The complete LPC asset library is not copied into this repository: selected PNGs are loaded from a pinned upstream commit.

## Current prototype

- Male body, human head, pants and shoes.
- Multiple hair choices: afro, cornrows and bob.
- Clothing choices: chainmail, black Iverness cloak and leather armor.
- Two-part arming sword (background and foreground layers).
- Selectable animations: spellcast, walk, idle, run, slash, thrust, hurt, shoot, jump, sit and combat idle.
- 64×64 animated preview; exports a transparent 448×256 sprite sheet.
- Random composition and mobile-first controls.
- Layer draw order follows LPC z-position conventions.

## Run

Open `index.html` from a static web host. The browser loads selected PNG files from raw.githubusercontent.com at the pinned commit. Canvas export requires those image responses to allow CORS. If export is blocked in a particular host, the selected PNGs can be copied locally and the manifest paths changed.

## Asset scope

This is intentionally a small, reusable starter set rather than a full mirror of LPC. Add new assets only after confirming that they share the same frame layout and direction rows, and that their z-order is compatible with the current layers.

## Licensing

LPC assets have different licenses. The upstream project requires crediting authors for non-CC0 art and retaining detailed attribution. The selected asset credits are recorded in `ATTRIBUTION.md`; the authoritative rows are in the pinned upstream `CREDITS.csv`. Do not redistribute or publish a generated character without including applicable credits and complying with each asset's license.

Upstream source: https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator

Pinned source commit: `5062450da9533a28e24c80fb5da959af3c225b82`
