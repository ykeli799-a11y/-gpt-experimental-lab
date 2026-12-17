# LPC Mini Composer

A small, reusable LPC layer-composition tool. It does not copy the upstream project or its full asset library.

## Current scope

- Compose a character from a small ordered list of transparent PNG layers.
- Reuse the same body, hair, clothing and equipment layers across characters.
- Export a transparent PNG.
- Keep each asset's author/license/source metadata alongside its file.
- Keep the upstream generator as a Git submodule at `../lpc-character-generator/`.

## Asset policy

Only add a layer after selecting it for the starter set. Do not mirror the complete upstream assets folder. Each selected asset must retain its source path, author, and license from upstream metadata / CREDITS.csv.

## Manifest

Edit `assets.json`. Each layer entry has:
- `id`: stable identifier
- `label`: display name
- `category`: body, head, hair, clothes, legs, weapon, shield, etc.
- `src`: relative transparent PNG path, copied into this mini tool's `assets/` folder
- `order`: draw order (lower is drawn first)
- `license`, `author`, `source`: attribution

The composer reads the manifest and draws selected layers in order. Canvas size and frame alignment must match across layers.

## Run

Open `index.html` in a browser or serve the repository with any static web server. The first implementation is deliberately asset-agnostic; the next step is to curate a tiny compatible starter set from the linked upstream submodule.
