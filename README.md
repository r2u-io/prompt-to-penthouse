# Prompt to Penthouse

A procedural, São Paulo-inspired 3D study by R2U. Open `index.html` in a WebGL browser. No build, external requests or API keys. Three.js r160 is vendored under its MIT license. All scene geometry is generated locally.

Drag to orbit or look around, scroll to zoom, and switch between Tower, Penthouse and Terrace. Try successive edits:

- `Torre moderna de 8 andares, sem piscina, pé-direito normal`
- `16 floors, Japandi, double height, infinity pool`
- `12 andares, sem piscina`

The local parser matches Portuguese and English keywords, not arbitrary language. Floors are clamped to 3–24. Styles change the material palette. Only the penthouse living/dining area is furnished. The skyline is fictional; this is neither a surveyed site nor a construction plan.

## Browser smoke test

With Node.js, run `npm install --no-save playwright`, `npx playwright install chromium`, then `node preview-check.cjs`. Set URL to test a hosted copy instead. Review tower.jpg, room.jpg and phone.jpg for visual regressions.
