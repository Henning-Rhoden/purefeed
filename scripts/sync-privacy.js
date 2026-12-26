/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/**
 * Prüft, dass die Datenschutzseiten für GitHub Pages im PureFeed-Repository liegen.
 * GitHub Pages veröffentlicht den Ordner docs/ direkt:
 * https://henning-rhoden.github.io/purefeed/privacy.html
 * https://henning-rhoden.github.io/purefeed/privacy-edge.html
 *
 * Start: npm run privacy:sync
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'docs/privacy.html');
const edgeSource = path.join(root, 'docs/privacy-edge.html');

for (const file of [source, edgeSource]) {
  if (!fs.existsSync(file)) {
    console.error(`${file} fehlt.`);
    process.exit(1);
  }
}

console.log('Datenschutzseiten liegen bereit: https://henning-rhoden.github.io/purefeed/privacy.html');
console.log('Edge-Fassung: https://henning-rhoden.github.io/purefeed/privacy-edge.html');
