/* One-time patch: fit the desktop header nav beside the Download button, and bump the stylesheet URL. */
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
for (const rel of pages) edit(rel, 'href="/site.css?v=7"', 'href="/site.css?v=8"');

edit('site.css',
  'nav {\n  display: flex;\n  gap: 1.15rem;\n  margin-left: auto;\n  font-size: 0.9rem;\n  overflow-x: auto;',
  'nav {\n  display: flex;\n  gap: 0.65rem;\n  margin-left: auto;\n  font-size: 0.86rem;\n  overflow-x: auto;');
edit('site.css',
  'padding: 0.5rem 0.85rem; background: var(--red); border: 1px solid var(--red); border-radius: 8px; color: #fff; font-size: 0.86rem;',
  'padding: 0.45rem 0.7rem; background: var(--red); border: 1px solid var(--red); border-radius: 8px; color: #fff; font-size: 0.82rem;');

for (const rel of pages) {
  const s = fs.readFileSync(path.join(root, rel), 'utf8');
  if (s.split('href="/site.css?v=8"').length !== 2 || s.includes('site.css?v=7')) throw new Error('check failed: ' + rel);
}
console.log('Header fit fix applied to 20 pages and site.css.');
