/* One-time patch: apply the quick wins to the repo files in the given root. Fails if any context does not match. */
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] || process.cwd();
const CFORGE = 'https://www.curseforge.com/minecraft/mc-mods/maranatha-end-of-days';
const BUGS = 'https://github.com/LGsilentkilla/maranatha-end-of-days/issues';

function edit(rel, pairs) {
  const file = path.join(root, rel);
  let s = fs.readFileSync(file, 'utf8');
  for (const [oldS, newS] of pairs) {
    const n = s.split(oldS).length - 1;
    if (n !== 1) throw new Error(rel + ': expected 1 match, got ' + n + ' for: ' + JSON.stringify(oldS.slice(0, 70)));
    s = s.split(oldS).join(newS);
  }
  fs.writeFileSync(file, s);
}

const CSS = [
  'href="/site.css?v=6"',
  'href="/site.css?v=7"'
];
const VIEWER = [
  '<script src="/viewer.js?v=3" defer></script>',
  '<script src="/viewer.js?v=4" defer></script>'
];
const BOTH = [
  '  <script src="/viewer.js?v=3" defer></script>\n  <script src="/true-form.js" defer></script>',
  '  <script src="/viewer.js?v=4" defer></script>\n  <script src="/true-form.js?v=2" defer></script>'
];
const SKIP = [
  '</head>\n<body>\n\n  <header class="site-header">',
  '</head>\n<body>\n\n  <a class="skip" href="#main">Skip to content</a>\n\n  <header class="site-header">'
];
const HEAD = [
  '      </nav>\n    </div>\n  </header>',
  '        <a class="nav-dl" href="' + CFORGE + '" target="_blank" rel="noopener">Download on CurseForge</a>\n      </nav>\n      <a class="dl-top" href="' + CFORGE + '" target="_blank" rel="noopener">Download</a>\n    </div>\n  </header>'
];
const MAIN = ['  <main>\n', '  <main id="main">\n'];
const MAIN_TOP = ['  <main id="top">', '  <main id="main">'];

const FOOT_LINKS = [
  ['/', 'Home'], ['/apocalypse/', 'Apocalypse'], ['/faith/', 'Faith'], ['/bosses/', 'Bosses'],
  ['/alchemy/', 'Alchemy'], ['/items/', 'Items'], ['/gear/', 'Gear'], ['/world/', 'World'],
  ['/gallery/', 'Gallery'], ['/install/', 'Install'], ['/modpacks/', 'Modpacks'],
  ['/marked/', 'Marked or Sealed'], ['/babylon/', 'The Fall of Babylon'], ['/firmament/', 'Firmament'],
  [BUGS, 'Report a bug'], [CFORGE, 'CurseForge']
];
const FOOT = [
  '      <p>Maranatha: The End of Days · Created by Luigi · All Rights Reserved</p>\n      <p class="legal">Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.</p>\n      <p class="legal"><a href="/#credits">Credits</a> · <a href="/#donate">Donate</a></p>',
  '      <p>Maranatha: The End of Days · Created by Luigi · All Rights Reserved</p>\n      <nav class="foot-nav" aria-label="Footer">\n' +
    FOOT_LINKS.map(([href, label]) => '        <a href="' + href + '"' + (href.startsWith('http') ? ' target="_blank" rel="noopener"' : '') + '>' + label + '</a>\n').join('') +
    '      </nav>\n      <p class="legal">Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.</p>\n      <p class="legal"><a href="/#credits">Credits</a> · <a href="/#donate">Donate</a></p>'
];

const std = (extra = [], viewer = false) => [CSS, SKIP, HEAD, MAIN, FOOT, ...(viewer ? [VIEWER] : []), ...extra];

const P3D = [
  '<p>Click a picture to turn the model. Click it again to go back.</p>',
  '<p>Click a picture, or press Enter, to turn the model in 3D. Drag, or use the arrow keys, to turn it. Click it again, or press Escape, to go back.</p>'
];
const ITEM3D = [
  '<p>Click a picture to turn the item. Click it again to go back.</p>',
  '<p>Click a picture, or press Enter, to turn the item in 3D. Drag, or use the arrow keys, to turn it. Click it again, or press Escape, to go back.</p>'
];
const FIGCAP = [
  '<figcaption><strong>Locust of the Abyss</strong>Click to turn the model. Click it again to go back.</figcaption>',
  '<figcaption><strong>Locust of the Abyss</strong>Click to turn the model. Drag, or use the arrow keys, to turn it. Click it again to go back.</figcaption>'
];
const HINT = [
  '          Alchemy and purification play an important role in the world of Maranatha. Blood,\n          water and bitter pools can all be turned into tools for survival.\n        </p>',
  '          Alchemy and purification play an important role in the world of Maranatha. Blood,\n          water and bitter pools can all be turned into tools for survival.\n        </p>\n        <p class="head-hint"><strong>Try it:</strong> press the burning mountain or the star in the top corner of this page, and see what falls.</p>'
];
const PHINT = [
  '<p class="pt-hint">A sealed spawner holds back up to 16 creatures. The lever switches the spawner off and on.</p>',
  '<p class="pt-hint">A sealed spawner holds back up to 16 zombies. The lever switches the spawner off and on.</p>'
];
const GEAR1 = [
  '        <div class="gallery" data-viewer>\n          <figure class="shot">\n            <img src="/images/items3d/thy-will-be-done.png"',
  '        <p>Click a picture, or press Enter, to turn the armour in 3D. Drag, or use the arrow keys, to turn it. Click it again, or press Escape, to go back.</p>\n        <div class="gallery" data-viewer>\n          <figure class="shot">\n            <img src="/images/items3d/thy-will-be-done.png"'
];
const GEAR2 = [
  '          pit opens. Tendrils rise around each enemy, up to eight, crush it and drag it down.\n        </p>\n        <div class="gallery" data-viewer>',
  '          pit opens. Tendrils rise around each enemy, up to eight, crush it and drag it down.\n        </p>\n        <p>Click the picture, or press Enter, to turn the sword in 3D. Drag, or use the arrow keys, to turn it. Click it again, or press Escape, to go back.</p>\n        <div class="gallery" data-viewer>'
];
const NAV_PAIR = '      <nav id="site-nav" aria-label="Main">\n        <a href="/apocalypse/">Apocalypse</a>\n        <a href="/faith/">Faith</a>';
const NAV_FAITH = [
  NAV_PAIR,
  '      <nav id="site-nav" aria-label="Main">\n        <a href="/apocalypse/">Apocalypse</a>\n        <a class="on" href="/faith/">Faith</a>'
];
const NAV_APOC = [
  NAV_PAIR,
  '      <nav id="site-nav" aria-label="Main">\n        <a class="on" href="/apocalypse/">Apocalypse</a>\n        <a href="/faith/">Faith</a>'
];
const GIFT_HINT = [
  '        <div class="gallery" data-viewer>\n          <figure class="shot">\n            <img src="/images/items3d/dragons-gift.png"',
  '        <p>Click a picture, or press Enter, to turn the item in 3D. Drag, or use the arrow keys, to turn it. Click it again, or press Escape, to go back.</p>\n        <div class="gallery" data-viewer>\n          <figure class="shot">\n            <img src="/images/items3d/dragons-gift.png"'
];

/* Home page */
const HOME = [
  CSS, BOTH, SKIP, HEAD, MAIN_TOP, FOOT,
  [
    '          Creatures and bosses, as their models appear in the game. Click a picture to\n          see its model turn in 3D. Click the model to go back.',
    '          Creatures and bosses, as their models appear in the game. Click a picture, or\n          press Enter, to see its model turn in 3D. Drag, or use the arrow keys, to turn\n          it. Click the model, or press Escape, to go back.'
  ],
  [
    '            <span class="tag">New in 0.2.0</span>\n            <h3>The Fall of Babylon</h3>\n            <p>The Scarlet Beast, the Harlot, the great city, and the dragon&rsquo;s gift.</p>',
    '            <span class="tag">New in 0.2.0</span><span class="tag try">Try it</span>\n            <h3>The Fall of Babylon</h3>\n            <p>The Scarlet Beast, the Harlot, the great city, and the dragon&rsquo;s gift. Turn his armour and fang in 3D.</p>'
  ],
  [
    '            <span class="tag">Mechanic</span>\n            <h3>The Apocalypse</h3>\n            <p>How the end times begin, the three series of judgments, and the world without light.</p>',
    '            <span class="tag">Mechanic</span><span class="tag try">Try it</span>\n            <h3>The Apocalypse</h3>\n            <p>How the end times begin, the three series of judgments, and the world without light. Try the stage tracker.</p>'
  ],
  [
    '            <span class="tag">Mechanic</span>\n            <h3>Faith: The Seal and the Mark</h3>\n            <p>The Seal of God, the Mark of the Beast, sanctuaries, and the three traditions.</p>',
    '            <span class="tag">Mechanic</span><span class="tag try">Try it</span>\n            <h3>Faith: The Seal and the Mark</h3>\n            <p>The Seal of God, the Mark of the Beast, sanctuaries, and the three traditions. Try the sanctuary builder.</p>'
  ],
  [
    '            <span class="tag">Mechanic</span>\n            <h3>Creatures and Bosses</h3>\n            <p>The Great Red Dragon, the Beast from the Sea, the Beast from the Earth, and Abaddon.</p>',
    '            <span class="tag">Mechanic</span><span class="tag try">Try it</span>\n            <h3>Creatures and Bosses</h3>\n            <p>The Great Red Dragon, the Beast from the Sea, the Beast from the Earth, and Abaddon. Turn the models in 3D.</p>'
  ],
  [
    '            <span class="tag">Mechanic</span>\n            <h3>Holy Water, Blood and Wormwood</h3>\n            <p>Purify blood, make Holy Stone and Brimstone, and grow Wormwood Crystals.</p>',
    '            <span class="tag">Mechanic</span><span class="tag try">Try it</span>\n            <h3>Holy Water, Blood and Wormwood</h3>\n            <p>Purify blood, make Holy Stone and Brimstone, and grow Wormwood Crystals. Try the Holy Water and Wormwood demos.</p>'
  ],
  [
    '            <span class="tag">Mechanic</span>\n            <h3>Drops and Items</h3>\n            <p>What every boss and creature drops, and what each item does.</p>',
    '            <span class="tag">Mechanic</span><span class="tag try">Try it</span>\n            <h3>Drops and Items</h3>\n            <p>What every boss and creature drops, and what each item does. Turn eight item models in 3D.</p>'
  ],
  [
    '            <span class="tag">Mechanic</span>\n            <h3>Armour, Weapons and Enchantments</h3>\n            <p>The Armour of God, the holy weapons, and eight enchantments.</p>',
    '            <span class="tag">Mechanic</span><span class="tag try">Try it</span>\n            <h3>Armour, Weapons and Enchantments</h3>\n            <p>The Armour of God, the holy weapons, and eight enchantments. Turn the armour and the sword in 3D.</p>'
  ],
  [
    '            <span class="tag">Mechanic</span>\n            <h3>Farms and World Interactions</h3>\n            <p>Spawner control, dew, holy fishing, and crystal pools.</p>',
    '            <span class="tag">Mechanic</span><span class="tag try">Try it</span>\n            <h3>Farms and World Interactions</h3>\n            <p>Spawner control, dew, holy fishing, and crystal pools. Try the Seal of the Pit scene.</p>'
  ],
  [
    '<p class="note"><a href="/marked/">Open the Marked or Sealed page: the same world in two views →</a></p>',
    '<p class="note"><a href="/marked/">Try Marked or Sealed: see the same world in two views →</a></p>'
  ]
];

edit('index.html', HOME);
edit('apocalypse/index.html', std());
edit('faith/index.html', std());
edit('bosses/index.html', std([FIGCAP], true));
edit('bosses/great-red-dragon/index.html', [CSS, BOTH, SKIP, HEAD, MAIN, FOOT, P3D]);
edit('bosses/beast-from-the-sea/index.html', std([P3D], true));
edit('bosses/beast-from-the-earth/index.html', std([P3D], true));
edit('bosses/abaddon/index.html', std([P3D], true));
edit('bosses/man-of-sin/index.html', std([P3D], true));
edit('bosses/scarlet-beast/index.html', std([], true));
edit('alchemy/index.html', std([HINT]));
edit('items/index.html', std([ITEM3D], true));
edit('gear/index.html', std([GEAR1, GEAR2], true));
edit('world/index.html', std([PHINT]));
edit('gallery/index.html', std());
edit('install/index.html', std());
edit('modpacks/index.html', std());
edit('marked/index.html', std([NAV_FAITH]));
edit('babylon/index.html', std([NAV_APOC, GIFT_HINT], true));
edit('firmament/index.html', [CSS, SKIP, MAIN_TOP]);

/* Stylesheet */
edit('site.css', [[
  'footer .legal a + a { margin-left: 0.15rem; }',
  `footer .legal a + a { margin-left: 0.15rem; }

/* Skip link */
.skip { position: fixed; top: 0.6rem; left: 0.75rem; z-index: 100; padding: 0.65rem 1rem; transform: translateY(-160%); background: var(--gold); border-radius: 8px; color: #1a1410; font-size: 0.9rem; font-weight: 600; text-decoration: none; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45); transition: transform 0.15s ease; }
.skip:focus { transform: none; outline: 2px solid #fff; outline-offset: 2px; }

/* The download button in the header, and the download link in the small-screen menu */
.dl-top { flex: 0 0 auto; padding: 0.5rem 0.85rem; background: var(--red); border: 1px solid var(--red); border-radius: 8px; color: #fff; font-size: 0.86rem; font-weight: 600; line-height: 1.2; text-decoration: none; white-space: nowrap; transition: background 0.15s ease, border-color 0.15s ease; }
.dl-top:hover { background: var(--red-bright); border-color: var(--red-bright); }
.dl-top:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
.nav-dl { display: none; }

@media (max-width: 980px) {
  .dl-top { display: none; }
  .site-header nav .nav-dl { display: block; margin-top: 0.3rem; padding: 0.65rem 0; border-top: 1px solid var(--line); color: var(--gold); font-weight: 600; }
}

/* The footer menu */
.foot-nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.3rem 1.05rem; max-width: 640px; margin: 1rem auto 0.35rem; overflow: visible; font-size: 0.85rem; }
.foot-nav a { padding: 0.1rem 0; color: var(--muted); text-decoration: none; white-space: nowrap; }
.foot-nav a:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
.foot-nav a:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; border-radius: 3px; }

/* A Try it badge on cards with an interactive demo, and a short hint in a page head */
.tag.try { margin-left: 0.4rem; padding: 0.05rem 0.5rem 0.1rem; border: 1px solid rgba(217, 180, 106, 0.5); border-radius: 999px; color: var(--gold); letter-spacing: 0.1em; }
.page-head .head-hint { max-width: 60ch; margin: 1rem 0 0; color: var(--gold); font-size: 0.92rem; }
.page-head .head-hint strong { color: var(--ink); }
@media (prefers-reduced-motion: reduce) { .skip, .dl-top { transition: none; } }`
]]);

/* 3D viewer: keyboard access, focus handling, reduced-motion auto-spin */
edit('viewer.js', [
  [
    `  var tokenSeq = 0;\n  var cache = {};`,
    `  var tokenSeq = 0;\n  var cache = {};\n  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);`
  ],
  [
    `      '.cv3d.cv3d-drag{cursor:grabbing}';`,
    `      '.cv3d.cv3d-drag{cursor:grabbing}' +\n      '.shot img[data-model]:focus-visible{outline:2px solid #d9b46a;outline-offset:3px;border-radius:6px}' +\n      '.cv3d:focus-visible{outline:2px solid #d9b46a;outline-offset:-2px}';`
  ],
  [
    `    canvas.setAttribute('role', 'img');\n    gl = canvas.getContext('webgl'`,
    `    canvas.setAttribute('role', 'img');\n    canvas.setAttribute('tabindex', '0');\n    gl = canvas.getContext('webgl'`
  ],
  [
    `    if (model && !dragging && (now - lastInteract) > 1500) ang.yaw += dt * 0.45;`,
    `    if (model && !dragging && !reduce && (now - lastInteract) > 1500) ang.yaw += dt * 0.45;`
  ],
  [
    `    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);\n    if (canvas) { canvas.className = 'cv3d'; canvas.style.height = ''; }\n    img.style.display = '';\n  }`,
    `    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);\n    if (canvas) { canvas.className = 'cv3d'; canvas.style.height = ''; }\n    var wasFocused = !document.activeElement || document.activeElement === document.body || document.activeElement === canvas;\n    img.style.display = '';\n    if (wasFocused) { try { img.focus({ preventScroll: true }); } catch (err) { img.focus(); } }\n  }`
  ],
  [
    `    canvas.setAttribute('aria-label', (img.alt || 'Creature model') + ' Drag to turn it. Click to go back to the picture.');\n    img.style.display = 'none';\n    img.parentNode.insertBefore(canvas, img);`,
    `    canvas.setAttribute('aria-label', (img.alt || 'Creature model') + ' Drag or use the arrow keys to turn it. Click it or press Enter to go back to the picture.');\n    img.style.display = 'none';\n    img.parentNode.insertBefore(canvas, img);\n    try { canvas.focus({ preventScroll: true }); } catch (err) { canvas.focus(); }`
  ],
  [
    `  function init() {\n    injectStyle();\n    document.addEventListener('click', function (e) {\n      var t = e.target;\n      if (!t || t.tagName !== 'IMG' || !t.getAttribute('data-model')) return;\n      if (!t.closest || !t.closest('#gallery, [data-viewer]')) return;\n      openViewer(t);\n    });\n    document.addEventListener('keydown', function (e) {\n      if (e.key === 'Escape') closeViewer();\n    });\n  }`,
    `  function init() {\n    injectStyle();\n    var imgs = document.querySelectorAll('img[data-model]');\n    for (var i = 0; i < imgs.length; i++) {\n      if (!imgs[i].closest || !imgs[i].closest('#gallery, [data-viewer]')) continue;\n      imgs[i].setAttribute('tabindex', '0');\n      imgs[i].setAttribute('role', 'button');\n    }\n    document.addEventListener('click', function (e) {\n      var t = e.target;\n      if (!t || t.tagName !== 'IMG' || !t.getAttribute('data-model')) return;\n      if (!t.closest || !t.closest('#gallery, [data-viewer]')) return;\n      openViewer(t);\n    });\n    document.addEventListener('keydown', function (e) {\n      if (e.key === 'Escape') { closeViewer(); return; }\n      var t = e.target;\n      if (!t) return;\n      var press = e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar';\n      if (t.tagName === 'IMG' && t.getAttribute('data-model')) {\n        if (!t.closest || !t.closest('#gallery, [data-viewer]')) return;\n        if (press) { e.preventDefault(); if (!e.repeat) openViewer(t); }\n        return;\n      }\n      if (canvas && t === canvas && active) {\n        if (press) { e.preventDefault(); if (!e.repeat) closeViewer(); return; }\n        var turn = true;\n        if (e.key === 'ArrowLeft') ang.yaw -= 0.18;\n        else if (e.key === 'ArrowRight') ang.yaw += 0.18;\n        else if (e.key === 'ArrowUp') ang.pitch = Math.max(-1.25, ang.pitch + 0.1);\n        else if (e.key === 'ArrowDown') ang.pitch = Math.min(1.25, ang.pitch - 0.1);\n        else turn = false;\n        if (turn) { e.preventDefault(); lastInteract = performance.now(); }\n      }\n    });\n  }`
  ]
]);

/* Dragon secret: the same six presses from the keyboard */
const TRUE_FORM = `/* A little secret on the Bosses page: press the dragon six times, and see what he is. */
(function () {
  'use strict';
  var fig = document.getElementById('the-dragon');
  if (!fig) return;
  var img = fig.querySelector('img'), text = fig.querySelector('.about');
  var FORMS = [
    { src: img.getAttribute('src'), model: 'great-red-dragon', alt: img.alt, text: text.textContent },
    {
      src: '/images/great-red-dragon-true-form.png',
      model: 'great-red-dragon-true-form',
      alt: 'The dragon in his true form: a dark red serpent of many heads, with a burning crown of rays',
      text: '“That old serpent, who is called the devil and Satan.” Revelation 12:9'
    }
  ];
  var form = 0, count = 0, last = 0, from = null;

  function change() {
    form = 1 - form;
    var f = FORMS[form], v = window.CreatureViewer;
    if (v) v.close();
    img.src = f.src;
    img.alt = f.alt;
    img.setAttribute('data-model', f.model);
    text.textContent = f.text;
    fig.classList.remove('revealed');
    void fig.offsetWidth;                       /* so the flash can play again */
    if (form) fig.classList.add('revealed');
    if (v) v.open(img);
  }

  /* Six quick presses, with a mouse, a finger or the keyboard. */
  function tally() {
    var now = Date.now();
    count = now - last < 2500 ? count + 1 : 1;
    last = now;
    if (count < 6) return;
    count = 0;
    window.setTimeout(change, 60);              /* once this press has opened or closed the model */
  }

  fig.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; });
  fig.addEventListener('pointerup', function (e) {
    var still = from && Math.abs(e.clientX - from[0]) + Math.abs(e.clientY - from[1]) < 8;
    from = null;
    if (!still || e.button > 0) return;         /* turning the model is not a press */
    if (e.target !== img && e.target.tagName !== 'CANVAS') return;
    tally();
  });
  fig.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    if (e.repeat) return;
    if (e.target !== img && e.target.tagName !== 'CANVAS') return;
    tally();
  });
})();
`;
fs.writeFileSync(path.join(root, 'true-form.js'), TRUE_FORM);

/* Final checks on the patched pages */
const pages = [
  'index.html', 'apocalypse/index.html', 'faith/index.html', 'bosses/index.html',
  'bosses/great-red-dragon/index.html', 'bosses/beast-from-the-sea/index.html',
  'bosses/beast-from-the-earth/index.html', 'bosses/abaddon/index.html',
  'bosses/man-of-sin/index.html', 'bosses/scarlet-beast/index.html', 'alchemy/index.html',
  'items/index.html', 'gear/index.html', 'world/index.html', 'gallery/index.html',
  'install/index.html', 'modpacks/index.html', 'marked/index.html', 'babylon/index.html',
  'firmament/index.html'
];
for (const rel of pages) {
  const s = fs.readFileSync(path.join(root, rel), 'utf8');
  const count = (t) => s.split(t).length - 1;
  if (count('id="main"') !== 1 || count('class="skip"') !== 1 || count('site.css?v=7') !== 1) throw new Error('check failed: ' + rel);
  if (!rel.startsWith('firmament/') && (count('class="dl-top"') !== 1 || count('class="nav-dl"') !== 1 || count('class="foot-nav"') !== 1)) throw new Error('check failed: ' + rel);
}
console.log('Patched ' + pages.length + ' pages and 3 assets.');
