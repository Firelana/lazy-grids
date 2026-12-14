# Verification notes

Run `npm run build` from the repository root first. This creates the standalone app and the directory for test screenshots.

## Geometry

`npm test` runs two Node assertion suites. The dimension sweep exercises 83 choices at ten sizes, from a 16 × 16 canvas with adjusted spacing to 32,768 × 16,000. In the recorded run, 827 cases produced deterministic SVG and three triggered density guards.

Separate checks cover equal tracks, positive gutters, margins, diagonal angles, proportional divisions, Fibonacci arc continuity, block splits and joins, and clipping transforms. Rendering a valid path alone does not prove that every composition convention is correct.

## Browser behavior

`npm run test:browser` uses Playwright with installed Chrome. The release build was checked on Windows with Node 26.

- All 83 choices rendered visible geometry in the gallery check. Very fine grids use a magnified detail view.
- The 1000 × 1000 PNG check samples the edge of a 50 px margin and the pixels on each side.
- The 1334 × 667 check uses black artwork, a shaded 400 × 200 safe area and a half-opacity red stroke. Samples on the stroke returned RGBA (255, 0, 0, 128). Exterior samples were fully transparent.
- The wordmark fixture contains a 300 × 300 symbol with 60 px padding on every edge. The test checks trimming, a 360 px logo, 146 px text, a 60 px gap, stacked placement on a tall canvas and artwork exclusion from SVG.
- Interaction tests cover history, layers, presets, guide dragging, axis rotation, invalid spacing, JSON import and viewport widths from 320 through 1280 px.

## Known constraints

Chrome is the tested browser. Responsive checks use simulated viewport sizes. Other engines, physical touch devices and screen readers need separate testing. Dense previews and large exports depend on available memory. Snapping covers common axes and tracks, with limited support for rotated or weighted intersections.
