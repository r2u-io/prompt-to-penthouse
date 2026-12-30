# Prompt to Penthouse

A procedural, São Paulo-inspired 3D study by R2U. Run `python3 -m http.server 8832 --bind 127.0.0.1` and open http://127.0.0.1:8832/ in a WebGL browser. No build, external requests or API keys. Three.js r160 is vendored under its MIT license. All scene geometry is generated locally.

Drag to orbit or look around, scroll to zoom, and switch between Tower, Penthouse and Terrace. Try successive edits:

- `Modern 8-story tower, no pool, single height`
- `16 floors, Japandi, double height, infinity pool`
- `12 andares, sem piscina`

The local parser matches English and Portuguese keywords, not arbitrary language. Floors are clamped to 3–24. Styles change the material palette. Only the penthouse living/dining area is furnished. The photographic backdrop is Johannesburg, not a view of São Paulo; this is neither a surveyed site nor a construction plan.

## Browser smoke test

With the local HTTP server running and Node.js, run `npm install --no-save playwright`, `npx playwright install chromium`, then `node preview-check.cjs`. Set URL to test a hosted copy instead. Review tower.jpg, room.jpg, deck.jpg and phone*.jpg for visual regressions.
## Environment

`city.webp` and `light.webp` are rotated, resized versions of the tone-mapped panorama [Joburg Central Sunset](https://polyhaven.com/a/sunset_jhbcentral) by Dimitrios Savva and Greg Zaal, [CC0](https://polyhaven.com/license). The smaller map lights the model and supplies environment reflections; it is not a real-time mirror of the building.
Wood grain derived from [Wood Table 001](https://polyhaven.com/a/wood_table_001) and [Wood Floor Deck](https://polyhaven.com/a/wood_floor_deck), Poly Haven CC0, remapped to grayscale and compressed as WebP.
