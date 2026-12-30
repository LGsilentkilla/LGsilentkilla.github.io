/* One-time patch: add rel=canonical to the 20 pages. */
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] || process.cwd();
const BASE = 'https://lgsilentkilla.github.io/';
const pages = [
  'index.html', 'apocalypse/index.html', 'faith/index.html', 'bosses/index.html',
  'bosses/great-red-dragon/index.html', 'bosses/beast-from-the-sea/index.html',
  'bosses/beast-from-the-earth/index.html', 'bosses/abaddon/index.html',
  'bosses/man-of-sin/index.html', 'bosses/scarlet-beast/index.html', 'alchemy/index.html',
  'items/index.html', 'gear/index.html', 'world/index.html', 'gallery/index.html',
  'install/index.html', 'modpacks/index.html', 'marked/index.html', 'babylon/index.html',
  'firmament/index.html'
];
const urlFor = (rel) => BASE + (rel === 'index.html' ? '' : rel.replace(/index\.html$/, ''));

for (const rel of pages) {
  const file = path.join(root, rel);
  const s = fs.readFileSync(file, 'utf8');
  const oldS = '  <link rel="stylesheet" href="/site.css?v=10">';
  if (s.split(oldS).length !== 2 || s.includes('rel="canonical"')) throw new Error('unexpected state: ' + rel);
  fs.writeFileSync(file, s.replace(oldS, '  <link rel="canonical" href="' + urlFor(rel) + '">\n' + oldS));
}

for (const rel of pages) {
  const s = fs.readFileSync(path.join(root, rel), 'utf8');
  if (s.split('rel="canonical"').length !== 2 || !s.includes('<link rel="canonical" href="' + urlFor(rel) + '">')) throw new Error('check failed: ' + rel);
}
console.log('Canonical links added to 20 pages.');
