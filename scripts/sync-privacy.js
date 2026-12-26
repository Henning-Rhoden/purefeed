/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
/**
 * Kopiert docs/privacy.html und docs/privacy-edge.html in das Repository der Datenschutzseite
 * und pusht sie. index.html gilt für Chrome, edge.html für Microsoft Edge.
 *
 * Start: npm run privacy:sync
 *
 * GitHub Pages baut die Seite danach selbst neu:
 * https://Henning-Rhoden.github.io/purefeed-privacy/
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'docs/privacy.html');
const edgeSource = path.join(root, 'docs/privacy-edge.html');
const work = path.join(root, '.tmp/privacy-repo');
const remote = 'https://github.com/Henning-Rhoden/purefeed-privacy.git';

const git = (args, cwd) =>
  execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }
  }).trim();

for (const file of [source, edgeSource]) {
  if (!fs.existsSync(file)) {
    console.error(`${file} fehlt.`);
    process.exit(1);
  }
}

fs.mkdirSync(path.join(root, '.tmp'), { recursive: true });
if (fs.existsSync(path.join(work, '.git'))) {
  // Keep an existing temporary clone pointed at the configured repository.
  git(['remote', 'set-url', 'origin', remote], work);
  git(['fetch', '--depth', '1', 'origin', 'main'], work);
  git(['reset', '--hard', 'origin/main'], work);
} else {
  fs.rmSync(work, { recursive: true, force: true });
  git(['clone', '--depth', '1', remote, work], root);
}

fs.copyFileSync(source, path.join(work, 'index.html'));
fs.copyFileSync(edgeSource, path.join(work, 'edge.html'));

git(['add', 'index.html', 'edge.html'], work);

if (!git(['status', '--porcelain'], work)) {
  console.log('Keine Änderung: die Datenschutzseiten sind schon aktuell.');
  process.exit(0);
}

git(
  [
    '-c',
    'user.name=Henning Rhoden (Henne)',
    '-c',
    'user.email=rhodenhenning@gmail.com',
    'commit',
    '-m',
    'Sync privacy pages from the extension repository'
  ],
  work
);
git(['push', 'origin', 'main'], work);
console.log('Datenschutzseiten gepusht: https://Henning-Rhoden.github.io/purefeed-privacy/');
console.log('Edge-Fassung: https://Henning-Rhoden.github.io/purefeed-privacy/edge.html');
