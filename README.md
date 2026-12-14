<p align="center">
  <img src="docs/header.svg" alt="Lazy Grids" width="100%">
</p>

<p align="center"><strong>Draw guides at the exact size of your artboard.</strong><br>
Build a layout, check it over your artwork, then take the guides into your design editor.</p>

<p align="center">
  <a href="docs/grids.md"><img alt="83 grid presets" src="https://img.shields.io/badge/presets-83-c1f86a?style=flat-square"></a>
  <img alt="Runs offline" src="https://img.shields.io/badge/browser-offline-c1f86a?style=flat-square">
  <img alt="PNG, SVG and JSON" src="https://img.shields.io/badge/export-PNG%20%2F%20SVG%20%2F%20JSON-9c86ff?style=flat-square">
</p>

<p align="center">
  <a href="https://firelana.github.io/lazy-grids/"><strong>Open Lazy Grids</strong></a> &nbsp; · &nbsp;
  <a href="dist/index.html"><strong>Get the single-file app</strong></a> &nbsp; · &nbsp;
  <a href="docs/grids.md">Grid reference</a> &nbsp; · &nbsp;
  <a href="#wordmark-studio">Wordmark Studio</a> &nbsp; · &nbsp;
  <a href="#development">Development</a>
</p>

![Fibonacci spiral and its construction squares on an artboard in Lazy Grids](docs/spiral.png)

## Open the editor

1. Open [dist/index.html](dist/index.html) and click **Download raw file** in GitHub's file toolbar.
2. Open the downloaded HTML in Chrome. The editor works offline with no installation.
3. Enter your canvas dimensions, choose a grid and adjust it under **Properties**.
4. Click **Export**. Choose PNG for a transparent overlay or SVG to edit the paths.

The paper color, uploaded artwork, sample text, rulers and handles stay out of the exported guides. Save a JSON copy to reopen a layout on another computer.

## A six-column poster

On a 1200 × 1600 px poster, set **Columns** to 6, **Gutter X** to 24 px and linked margins to 5%. Each side takes 60 px. Five gaps take another 120 px, leaving six columns of exactly 160 px each.

For a type layer, open **Layers**, click **Add layer**, then pick **Baseline**. Set spacing to your leading. You can hide the columns while checking the text rhythm or export both layers together.

| If you're designing | Start with | What to adjust |
| --- | --- | --- |
| A magazine spread | Facing pages | Set outer margins to zero to use the full spread |
| A poster with a dominant image | Hierarchical | Select a numbered block, then split it or merge adjacent blocks |
| A folding leaflet | Tri-fold | Confirm the tuck allowance with the printer |
| A geometric symbol | Polar or Isometric | Set the origin, pitch or rotation |
| A thumbnail | Thirds or Phi | Upload the artwork and toggle the eye to check placement |

The [catalog](docs/grids.md) covers all 83 options across nine categories, including related variations and flexible layouts.

## Wordmark Studio

![A symbol and the word Aurora with spacing, letter height and baseline guides](docs/wordmark.png)

Upload a transparent symbol and type the name beside it. **Auto fit** compares a horizontal arrangement with a stacked one using the visible symbol bounds and the measured letters.

For the layout above, set **Logo px** to 360, **Text px** to 146 and **Gap px** to 60. Text height measures the visible letters. The font size shown in the inspector can be larger.

- Set a size back to zero to restore automatic sizing.
- Use **Alpha** for a transparent logo or **Full image** to preserve its padding.
- Check curved letters and uneven symbols by eye. The suggested spacing is a starting point.

## Files and privacy

| Format | Contains |
| --- | --- |
| PNG | Transparent raster guides at the requested pixel dimensions |
| SVG | Vector paths and clipping geometry |
| JSON | Layer settings, dimensions, colors and typed wordmark text |

The app processes artwork in your browser. Local presets belong to that browser and page location. JSON omits image data, so reattach your logo after reopening. Fonts depend on what is installed on your device.

The editor accepts up to 32,768 px per side, ten layers and 12,000 elements per layer. PNG is limited to 16,384 px per side and 32 million pixels. For a large print layout, use SVG. DPI converts print dimensions to pixels.

## Development

Use Node.js 24 or newer. The build and geometry tests use Node's standard library.

```sh
npm run build
npm test
npm run catalog
```

To run the browser suite, install the development dependency and have Google Chrome installed.

```sh
npm install
npm run test:browser
```

| Source | Responsibility |
| --- | --- |
| [engine.ts](src/engine.ts) | Track sizing, proportional constructions, splits and wordmark fitting |
| [render.ts](src/render.ts) | SVG paths, layer transforms and clipping |
| [catalog.js](src/catalog.js) | Grid descriptions, variations and references |
| [wordmark.js](src/wordmark.js) | Logo bounds and text measurements |
| [raster.js](src/raster.js) | Dense previews and PNG encoding |
| [tests](tests) | Geometry, interaction and exported pixel checks |

Edit the files in `src/`. Run the build before committing changes to the standalone HTML. Browser tests write screenshots to the ignored `artifacts/` directory.

See [verification notes](docs/testing.md) for coverage and limitations.

## License

Copyright © 2026 Atharva Rajendra Gole. All rights reserved.

The editor is free to use for personal and commercial design work. The source code is proprietary. See the [license](LICENSE) for terms and permissions.
