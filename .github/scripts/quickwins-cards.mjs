/* One-time patch: make the Try it badge a compact top-right pill on demo cards, and bump the stylesheet URL. */
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] || process.cwd();
function edit(rel, oldS, newS) {
  const file = path.join(root, rel);
  const s = fs.readFileSync(file, 'utf8');
  const n = s.split(oldS).length - 1;
  if (n !== 1) throw new Error(rel + ': expected 1 match, got ' + n + ' for ' + JSON.stringify(oldS.slice(0, 60)));
  fs.writeFileSync(file, s.split(oldS).join(newS));
}

const pages = [
  'index.html', 'apocalypse/index.html', 'faith/index.html', 'bosses/index.html',
  'bosses/great-red-dragon/index.html', 'bosses/beast-from-the-sea/index.html',
  'bosses/beast-from-the-earth/index.html', 'bosses/abaddon/index.html',
  'bosses/man-of-sin/index.html', 'bosses/scarlet-beast/index.html', 'alchemy/index.html',
  'items/index.html', 'gear/index.html', 'world/index.html', 'gallery/index.html',
  'install/index.html', 'modpacks/index.html', 'marked/index.html', 'babylon/index.html',
  'firmament/index.html'
];
for (const rel of pages) edit(rel, 'href="/site.css?v=8"', 'href="/site.css?v=9"');

edit('site.css',
  '.page-card {\n  display: flex;\n  flex-direction: column;\n  text-decoration: none;',
  '.page-card {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  text-decoration: none;');
edit('site.css',
  '.tag.try { margin-left: 0.4rem; padding: 0.05rem 0.5rem 0.1rem;',
  '.tag.try { position: absolute; top: 1.15rem; right: 1.15rem; margin: 0; padding: 0.05rem 0.5rem 0.1rem;');

for (const rel of pages) {
  const s = fs.readFileSync(path.join(root, rel), 'utf8');
  if (s.split('href="/site.css?v=9"').length !== 2 || s.includes('site.css?v=8')) throw new Error('check failed: ' + rel);
}
console.log('Try it badge fix applied to 20 pages and site.css.');
