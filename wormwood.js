/* Signs in the sky on the Alchemy page, and what they bring.
   Wormwood: a star hangs in the header. Press it and it falls (Revelation 8:10-11), and bitter water rises
   down both sides of the page. A log thrown in makes the water sweet again (Exodus 15:25).
   The burning mountain: press it and it falls into the sea (Revelation 8:8), and blood floods the screen.
   A Purification Cross waits at the side of the screen. Drag it into the blood, or into the bitter water,
   and it is made clean. */
(function () {
  'use strict';
  var head = document.querySelector('.page-head');
  if (!head) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PX = 4, COLUMN = 980;                              /* screen pixels to one of ours; the page's own width */
  var BITTER = [[52, 66, 20], [82, 102, 32], [112, 136, 46], [145, 174, 65], [190, 214, 110]];
  var SWEET = [[22, 48, 96], [32, 70, 134], [44, 94, 170], [63, 118, 228], [140, 180, 245]];
  var BLOOD = [[56, 8, 14], [100, 14, 23], [148, 21, 31], [196, 34, 44], [240, 78, 88]];
  var HOLY = [[20, 54, 106], [32, 84, 156], [50, 122, 198], [94, 166, 238], [204, 232, 255]];
  var SPARK = [255, 240, 190];

  function hash(x, y) {
    var n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  /* Wormwood: a white-hot stone in a green-gold fire, its tail streaming back along (dx, dy). */
  function star(c, x, y, r, dx, dy, t) {
    var a = [[7.5, 2.3, '180, 220, 110', 0.05], [5.0, 1.7, '200, 230, 120', 0.07], [3.2, 1.2, '242, 174, 72', 0.10], [2.0, 0.9, '255, 240, 180', 0.12]];
    c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < a.length; i++) {
      var len = r * a[i][0] * (1 + 0.08 * Math.sin(t * 9 + i * 2));
      for (var k = 16; k >= 0; k--) {
        var f = k / 16, w = r * a[i][1] * (1 - f), sway = Math.sin(t * 7 - f * 6 + i) * r * 0.22 * f;
        c.fillStyle = 'rgba(' + a[i][2] + ',' + a[i][3] * (1 - f) + ')';
        c.beginPath();
        c.arc(x + dx * len * f - dy * sway, y + dy * len * f + dx * sway, Math.max(0.5, w), 0, 7);
        c.fill();
      }
    }
    c.globalCompositeOperation = 'source-over';
    var n = Math.max(2, Math.round(r));
    for (var by = -n; by <= n; by++) for (var bx = -n; bx <= n; bx++) {
      if (bx * bx + by * by > n * n * 0.95) continue;
      var front = -(bx * dx + by * dy) / n, h = hash(bx + 40, by + 90);
      c.fillStyle = front + h * 0.5 > 0.75 ? '#fffbee' : front + h * 0.6 > 0.25 ? '#e2f6b4' : h > 0.55 ? '#8fae48' : '#4a5a26';
      c.fillRect(Math.round(x + bx), Math.round(y + by), 1, 1);
    }
  }

  /* The blood meteor, as it looks in the game: a white-hot rock with a crown of fire, a straight pillar of
     light into the sea, and bolts of lightning around it (the Second Trumpet, Revelation 8:8). */
  function fireball(c, x, y, r, t) {
    var g = [[4.8, '170, 32, 16', 0.10], [3.4, '228, 70, 26', 0.15], [2.5, '255, 128, 44', 0.22], [1.8, '255, 196, 92', 0.32], [1.15, '255, 246, 206', 0.55]];
    c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < g.length; i++) {
      var rr = r * g[i][0] * (1 + 0.07 * Math.sin(t * 9 + i * 1.7));
      var rad = c.createRadialGradient(x, y, 0, x, y, rr);
      rad.addColorStop(0, 'rgba(' + g[i][1] + ',' + g[i][2] + ')');
      rad.addColorStop(0.45, 'rgba(' + g[i][1] + ',' + (g[i][2] * 0.45).toFixed(3) + ')');
      rad.addColorStop(1, 'rgba(' + g[i][1] + ',0)');
      c.fillStyle = rad;
      c.beginPath();
      c.arc(x, y, rr, 0, 7);
      c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    var n = Math.max(5, Math.round(r * 1.6)), hot = Math.floor(t * 6);
    for (var by = -n; by <= n; by++) for (var bx = -n; bx <= n; bx++) {
      var d = Math.sqrt(bx * bx + by * by), a = Math.atan2(by, bx);
      var edge = r * (1 + 0.2 * Math.sin(a * 3 + 0.7) + 0.12 * Math.sin(a * 5 - 1.1) + 0.07 * Math.sin(a * 7 + t * 3));
      var lick = a + 1.05; if (lick > Math.PI) lick -= 6.283; if (lick < -Math.PI) lick += 6.283;   /* a flame crown toward the upper right */
      if (lick > -0.55 && lick < 0.55) edge *= 1 + 0.5 * Math.cos(lick * 2.85) * (0.75 + 0.15 * Math.sin(t * 7));
      if (d > edge) continue;
      var k = d / edge, span = Math.max(2, r * 0.5);
      var f = Math.sin((bx * 0.82 + by * 0.48) / span + t * 0.5) + Math.sin((by * 0.86 - bx * 0.4) / span + 1.3), col;
      if (k < 0.46) col = f > 0.2 ? '#fffdf0' : '#fff4c2';
      else if (k < 0.7) col = f > 0.45 ? '#ffe890' : f > -0.35 ? '#ffd264' : '#ffb347';
      else if (k < 0.86) col = f > 0 ? '#ffa53e' : '#f26e26';
      else col = hash(bx + 40, by + 90) > 0.5 ? '#ffb347' : '#e8562a';
      if (hash(bx + 7, by + 11 + hot) > 0.9) col = '#fffbe8';
      c.fillStyle = col;
      c.fillRect(Math.round(x + bx), Math.round(y + by), 1, 1);
    }
  }

  /* a jagged bolt of lightning, flickering with time */
  function bolt(c, x0, y0, x1, y1, seed, t, w) {
    var slot = Math.floor(t * 12);
    if (hash(seed, slot) < 0.25) return;
    var segs = 14, nx = -(y1 - y0), ny = x1 - x0, len = Math.sqrt(nx * nx + ny * ny) || 1, amp = len * 0.085, px = x0, py = y0;
    c.globalCompositeOperation = 'lighter';
    for (var i = 1; i <= segs; i++) {
      var f = i / segs, taper = Math.sin(f * Math.PI), j = i === segs ? 0 : (hash(seed * 31 + i * 7, slot) - 0.5) * 2 * amp * (0.35 + 0.65 * taper);
      var jx = x1 * f + x0 * (1 - f) + nx / len * j, jy = y1 * f + y0 * (1 - f) + ny / len * j;
      var steps = Math.max(1, Math.round(Math.sqrt((jx - px) * (jx - px) + (jy - py) * (jy - py))));
      for (var s = 0; s <= steps; s++) {
        var mx = Math.round(px + (jx - px) * s / steps), my = Math.round(py + (jy - py) * s / steps);
        c.fillStyle = 'rgba(255, 200, 110, 0.16)';
        c.fillRect(mx - 1, my - 1, w + 2, w + 2);
        c.fillStyle = 'rgba(255, 250, 226, 0.92)';
        c.fillRect(mx, my, w, w);
      }
      px = jx; py = jy;
    }
    c.globalCompositeOperation = 'source-over';
  }

  /* a pillar of pale light, straight down into the sea */
  function beam(c, x, y0, y1, w, t) {
    if (y1 - y0 < 2) return;
    y0 = Math.round(y0); y1 = Math.round(y1);
    var wide = Math.max(4, Math.round(w * 3.2 * (1 + 0.1 * Math.sin(t * 11)) + 2)), core = Math.max(2, Math.round(w * 1.4));
    c.globalCompositeOperation = 'lighter';
    var g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, 'rgba(255, 232, 150, 0.5)');
    g.addColorStop(0.45, 'rgba(255, 240, 178, 0.42)');
    g.addColorStop(1, 'rgba(255, 218, 130, 0.24)');
    c.fillStyle = g;
    c.fillRect(Math.round(x) - Math.floor(wide / 2), y0, wide, y1 - y0);
    g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, 'rgba(255, 252, 224, 0.95)');
    g.addColorStop(0.5, 'rgba(255, 246, 190, 0.88)');
    g.addColorStop(1, 'rgba(255, 228, 150, 0.6)');
    c.fillStyle = g;
    c.fillRect(Math.round(x) - Math.floor(core / 2), y0, core, y1 - y0);
    c.globalCompositeOperation = 'source-over';
  }

  /* a ring on the sea where the meteor struck */
  function ripple(c, x, y, r, a) {
    if (a <= 0) return;
    var steps = Math.max(48, Math.round(r * 2.8));
    for (var i = 0; i < steps; i++) {
      var an = i / steps * Math.PI * 2, px = Math.round(x + Math.cos(an) * r), py = Math.round(y + Math.sin(an) * r * 0.5);
      c.fillStyle = 'rgba(255, 196, 186,' + (a * 0.3).toFixed(3) + ')';
      c.fillRect(px, py - 1, 2, 3);
      c.fillStyle = 'rgba(255, 234, 224,' + (a * 0.85).toFixed(3) + ')';
      c.fillRect(px, py, 2, 1);
    }
  }

  /* the meteor hanging in the header: a long beam, thin bolts falling around it, rings on the sea, and the white-hot rock */
  function meteorIdle(c, x, y, r, t) {
    beam(c, x, y - r * 3.3, y + r * 4.25, 1.25, t);
    ripple(c, x, y + r * 4.2, r * 1.95, 0.85);
    ripple(c, x, y + r * 4.2, r * 0.85, 0.95);
    bolt(c, x - r * 2.0, y - r * 3.4, x - r * 1.55, y + r * 3.85, 3, t, 1);
    bolt(c, x + r * 2.45, y - r * 3.7, x + r * 2.0, y + r * 3.75, 5, t, 1);
    bolt(c, x + r * 2.25, y + r * 1.15, x + r * 3.45, y + r * 2.5, 8, t, 1);
    bolt(c, x - r * 1.85, y - r * 0.5, x - r * 3.05, y + r * 0.9, 11, t, 1);
    fireball(c, x + r * 0.6, y, r, t);
  }

  /* the meteor falling: a tail of fire, the pillar of light below, and lightning all around */
  function meteorFly(c, x, y, r, dx, dy, t, H) {
    var a = [[4.2, 2.4, '206, 46, 24', 0.05], [3.2, 1.8, '250, 100, 34', 0.08], [2.3, 1.3, '255, 178, 72', 0.12], [1.5, 0.85, '255, 240, 190', 0.14]];
    c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < a.length; i++) {
      var len = r * a[i][0] * (1 + 0.05 * Math.sin(t * 9 + i * 2));
      for (var k = 16; k >= 0; k--) {
        var f = k / 16, w = r * a[i][1] * (1 - f * 0.9), sway = Math.sin(t * 6 - f * 5 + i) * r * 0.25 * f;
        c.fillStyle = 'rgba(' + a[i][2] + ',' + (a[i][3] * (1 - f)).toFixed(3) + ')';
        c.beginPath();
        c.arc(x + dx * len * f - dy * sway, y + dy * len * f + dx * sway, Math.max(0.5, w), 0, 7);
        c.fill();
      }
    }
    c.globalCompositeOperation = 'source-over';
    beam(c, x, y + r * 0.4, H, Math.max(1.4, r * 0.28), t);
    bolt(c, x - r * 2.2, y - r * 4.0, x - r * 2.7, y + r * 3.3, 11, t, 1);
    bolt(c, x + r * 2.5, y - r * 3.8, x + r * 1.9, y + r * 3.5, 13, t, 1);
    bolt(c, x - r * 3.5, y - r * 1.0, x - r * 4.3, y + r * 2.4, 17, t, 1);
    bolt(c, x + r * 3.7, y - r * 1.4, x + r * 4.1, y + r * 2.2, 19, t, 1);
    fireball(c, x, y, r, t);
  }

  /* the star, waiting */
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'wormwood-star';
  btn.setAttribute('aria-label', 'Wormwood, a burning star. Press it and it falls.');
  var idle = document.createElement('canvas');
  idle.width = idle.height = 48;
  btn.appendChild(idle);
  head.appendChild(btn);
  var ic = idle.getContext('2d');

  /* the burning mountain, waiting */
  var rockBtn = document.createElement('button');
  rockBtn.type = 'button';
  rockBtn.className = 'burning-mountain';
  rockBtn.setAttribute('aria-label', 'A great mountain burning with fire. Press it and it falls into the sea.');
  var rockIdle = document.createElement('canvas');
  rockIdle.width = rockIdle.height = 96;
  rockBtn.appendChild(rockIdle);
  head.appendChild(rockBtn);
  var mc = rockIdle.getContext('2d');

  /* everything that happens over the page */
  var sky = document.createElement('canvas');
  sky.className = 'wormwood-sky';
  sky.setAttribute('aria-hidden', 'true');
  var sc = sky.getContext('2d'), W = 0, H = 0, img = null;
  var note = document.createElement('div');
  note.className = 'wormwood-note';
  note.setAttribute('role', 'status');
  document.body.appendChild(note);

  /* the Purification Cross, held at the side of the screen */
  var cross = document.createElement('button');
  cross.className = 'purify-cross';
  cross.type = 'button';
  cross.style.setProperty('--shape', 'url(/images/items/purification_cross.png)');
  cross.innerHTML = '<span class="art"><img src="/images/items/purification_cross.png" width="64" height="64" alt="" draggable="false"></span><span class="tip"></span>';
  document.body.appendChild(cross);

  var state = 'idle', began = 0, from = [0, 0], to = [0, 0], drops = [];
  var focus = [0, 0], far = 1, drag = null;

  function size() {
    W = sky.width = Math.ceil(window.innerWidth / PX);
    H = sky.height = Math.ceil(window.innerHeight / PX);
    img = sc.createImageData(W, H);
  }

  function side() { return Math.max(3, Math.min(70, ((document.documentElement.clientWidth - COLUMN) / 2 + 6) / PX)); }

  /* level 0..1: how far up the water stands. sweet 0..1: how far the log has healed it. */
  function water(level, sweet, t) {
    var d = img.data, wide = side(), right = document.documentElement.clientWidth / PX, scroll = reduce ? 0 : Math.floor(t * 9);
    d.fill(0);
    for (var x = 0; x < W; x++) {
      var in0 = Math.min(x, right - 1 - x);
      if (in0 < 0 || in0 > wide + 4) continue;
      var top = H - level * (H + 14) + 3 * Math.sin(x * 0.35 + t * 2.2) + 2 * Math.sin(x * 0.13 - t * 1.4);
      for (var y = Math.max(0, Math.floor(top)); y < H; y++) {
        var edge = wide - in0 + (wide > 8 ? 2.6 : 0.8) * Math.sin(y * 0.11 + t * 1.1 + (x > W / 2 ? 2 : 0));
        if (edge < 0) continue;
        var n = 0.6 * hash(x >> 1, (y - scroll) >> 3) + 0.4 * hash((x >> 2) + 70, (y - (scroll >> 1)) >> 2);
        var k = edge < 1.4 || y - top < 1.6 ? 4 : n > 0.74 ? 3 : n > 0.48 ? 2 : n > 0.26 ? 1 : 0;
        var turned = hash(x, y >> 1) < sweet * 1.05, col = (turned ? SWEET : BITTER)[k], i = (y * W + x) * 4;
        d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = k === 4 ? 235 : 215;
      }
    }
    sc.putImageData(img, 0, 0);
  }

  /* level 0..1: how high the blood stands. pure: null, or { x, y, r } for the clean water around the Cross.
     fade 0..1: how far the clean water has gone from the screen. */
  function blood(level, t, pure, fade) {
    var d = img.data, sc0 = reduce ? 0 : Math.floor(t * 9), top0 = H - level * (H + 22);
    var keep = fade ? Math.max(0, 1 - fade) : 1, aHi = Math.round(255 * keep), aLo = Math.round(251 * keep);
    var px = 0, py = 0, r2 = 0, rIn = 0, rOut = 0;
    if (pure) {
      px = pure.x; py = pure.y; r2 = pure.r * pure.r;
      rIn = Math.max(0, pure.r - 2.4); rIn *= rIn;
      rOut = pure.r + 2.4; rOut *= rOut;
    }

    /* a slow swell that crosses the face of it, so the whole sea rolls and does not just flicker */
    var swx = [], cwx = [], swy = [], cwy = [];
    for (var i = 0; i < W; i++) { swx[i] = Math.sin(i * 0.052 + t * 1.1); cwx[i] = Math.cos(i * 0.052 + t * 1.1); }
    for (i = 0; i < H; i++) { var q = 0.6 + 1.9 * Math.sin(i * 0.046 - t * 0.8); swy[i] = Math.sin(q); cwy[i] = Math.cos(q); }
    d.fill(0);
    for (var x = 0; x < W; x++) {
      var top = top0 + 3 * Math.sin(x * 0.3 + t * 2) + 2 * Math.sin(x * 0.11 - t * 1.3);
      var y0 = top > 0 ? Math.floor(top) : 0, dx = x - px, dx2 = dx * dx;
      var c1 = (x >> 1) + (sc0 >> 1), c2 = (x >> 2) + 31, c3 = (x >> 2) + 7, wx = swx[x], wx2 = cwx[x];
      for (var y = y0; y < H; y++) {
        var col, i4 = (y * W + x) * 4, w = wx * swy[y] + wx2 * cwy[y];
        if (pure) {
          var dy = y - py, dd = dx2 + dy * dy;
          if (dd < r2) {
            var h = hash(c1 + 11, (y + sc0) >> 1);
            var hk = h > 0.78 ? 4 : h > 0.55 ? 3 : h > 0.33 ? 2 : h > 0.16 ? 1 : 0;
            if (w > 0.45) hk = Math.min(4, hk + 1); else if (w < -0.45) hk = Math.max(0, hk - 1);
            col = dd > rIn || (w > 0.9 && hash(c3, y + sc0) > 0.82) ? SPARK : hk === 4 && ((x + y) & 1) ? HOLY[3] : HOLY[hk];
            d[i4] = col[0]; d[i4 + 1] = col[1]; d[i4 + 2] = col[2]; d[i4 + 3] = aHi;
            continue;
          }
          if (dd < rOut) { col = BLOOD[4]; d[i4] = col[0]; d[i4 + 1] = col[1]; d[i4 + 2] = col[2]; d[i4 + 3] = aHi; continue; }
        }
        var n = 0.56 * hash(c1, (y + sc0) >> 3) + 0.44 * hash(c2, (y - sc0) >> 2);
        var k = n > 0.72 ? 3 : n > 0.46 ? 2 : n > 0.24 ? 1 : 0;
        if (w > 0.45) k = k < 3 ? k + 1 : 3; else if (w < -0.45) k = k > 0 ? k - 1 : 0;
        if (w > 0.84 && hash(c3, (y - (sc0 >> 1)) >> 2) > 0.5) k = 4;
        if (y - top < 1.6) k = 4;
        col = BLOOD[k];
        d[i4] = col[0]; d[i4 + 1] = col[1]; d[i4 + 2] = col[2]; d[i4 + 3] = k === 4 ? aHi : aLo;
      }
    }
    sc.putImageData(img, 0, 0);
  }

  /* the farthest corner from a point, in our pixels */
  function furthest(x, y) {
    var m = 0, c = [[0, 0], [W, 0], [0, H], [W, H]];
    for (var i = 0; i < 4; i++) { var dx = c[i][0] - x, dy = c[i][1] - y, dd = dx * dx + dy * dy; if (dd > m) m = dd; }
    return Math.sqrt(m) + 2;
  }

  function splash(x, y, count, speed, pal) {
    pal = pal || BITTER;
    for (var i = 0; i < count; i++) {
      var a = -Math.PI * Math.random(), v = speed * (0.3 + Math.random());
      drops.push({ x: x, y: y, vx: Math.cos(a) * v * 1.7, vy: Math.sin(a) * v, s: Math.random() < 0.3 ? 2 : 1, c: pal[2 + (Math.random() * 3 | 0)] });
    }
  }

  function drawDrops(dt) {
    drops = drops.filter(function (p) { return p.y < H + 4; });
    drops.forEach(function (p) {
      p.vy += 130 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      sc.fillStyle = 'rgb(' + p.c + ')';
      sc.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    });
  }

  function say(html, kind) {
    note.innerHTML = html;
    note.className = 'wormwood-note' + (html ? ' on' : '') + (kind ? ' ' + kind : '');
  }

  function go(s) { state = s; began = performance.now(); }

  function showCross(label, tip) {
    cross.style.transform = '';
    cross.classList.remove('dragging');
    cross.classList.add('on');
    cross.setAttribute('aria-label', label);
    cross.querySelector('.tip').textContent = tip;
    drag = null;
  }

  function hideCross() {
    cross.classList.remove('on', 'dragging');
    cross.style.transform = '';
    drag = null;
  }

  /* the star has fallen: bitter water rises at the sides */
  function hit() {
    go('rise');
    if (!reduce) splash(to[0], to[1], 150, 95);
    say('<span>“And the name of the star is called Wormwood.” Revelation 8:11</span><button type="button">Throw in a log</button><span class="hint">Or drag the Purification Cross into the water.</span>');
    showCross('Purification Cross. Drag it into the bitter water, or press to drop it in.', 'Drag into the water');
    note.querySelector('button').addEventListener('click', function () {
      if (state !== 'rise') return;
      hideCross();
      go('heal');
      say('<span>“And they were turned into sweetness.” Exodus 15:25</span>');
    });
  }

  /* the mountain has fallen into the sea: the blood rises */
  function hitRock() {
    go('flood');
    if (!reduce) splash(to[0], to[1], 230, 105, BLOOD);
    say('<span>“And as it were a great mountain burning with fire was cast into the sea.” Revelation 8:8</span>', 'blood');
  }

  /* the blood has covered the screen: the Cross comes to the side */
  function bloodFull() {
    go('full');
    showCross('Purification Cross. Drag it into the blood, or press to drop it in.', 'Drag into the blood');
    say('<span>“And as it were a great mountain burning with fire was cast into the sea.” Revelation 8:8</span><span class="hint">Drag the Purification Cross into the blood.</span>', 'blood');
  }

  /* the Cross is put down: in bitter water it does what the log does; in blood it makes Holy Water */
  function dropCross(cx, cy) {
    if (state !== 'rise' && state !== 'full') return;
    hideCross();
    if (state === 'rise') {
      go('heal');
      say('<span>“And they were turned into sweetness.” Exodus 15:25</span>');
      return;
    }
    focus = [cx / PX, cy / PX];
    far = furthest(focus[0], focus[1]);
    if (!reduce) splash(focus[0], focus[1], 36, 55, HOLY);
    go('purify');
    say('<span>The blood around it turns into Holy Water.</span>', 'holy');
  }

  function fall() {
    if (state !== 'idle') return;
    var b = btn.getBoundingClientRect();
    if (!sky.parentNode) document.body.appendChild(sky);
    sky.classList.remove('blood');
    size();
    from = [(b.left + b.width * 0.42) / PX, (b.top + b.height * 0.62) / PX];
    to = [W * 0.5, H - 1];
    btn.classList.add('fallen');
    rockBtn.classList.add('busy');
    if (reduce) hit(); else go('fall');
  }

  function fallRock() {
    if (state !== 'idle') return;
    var b = rockBtn.getBoundingClientRect();
    if (!sky.parentNode) document.body.appendChild(sky);
    sky.classList.add('blood');
    size();
    from = [(b.left + b.width * 0.44) / PX, (b.top + b.height * 0.62) / PX];
    to = [W * 0.5, H - 1];
    rockBtn.classList.add('fallen');
    btn.classList.add('busy');
    if (reduce) hitRock(); else go('rockfall');
  }

  function over() {
    go('idle');
    drops = [];
    say('');
    hideCross();
    if (sky.parentNode) sky.parentNode.removeChild(sky);
    sky.classList.remove('blood');
    btn.classList.remove('fallen', 'busy');
    rockBtn.classList.remove('fallen', 'busy');
  }

  var last = 0;
  function frame(now) {
    window.requestAnimationFrame(frame);
    if (now - last < 30) return;
    var dt = Math.min(0.06, (now - last) / 1000), t = now / 1000, s = (now - began) / 1000;
    last = now;
    if (state === 'idle') {
      if (reduce && idle.drawn) return;
      idle.drawn = true;
      ic.clearRect(0, 0, 48, 48);
      star(ic, 19, 30 + (reduce ? 0 : Math.sin(t * 1.3)), 4.5, 0.64, -0.77, reduce ? 0 : t);
      mc.clearRect(0, 0, 96, 96);
      meteorIdle(mc, 42, 40 + (reduce ? 0 : Math.sin(t * 1.1 + 1) * 1.4), 10.5, reduce ? 0 : t);
      return;
    }
    var tt = reduce ? 0 : t;
    if (state === 'fall') {
      var f = Math.min(1, s / 1.15), e = f * f, dx = from[0] - to[0], dy = from[1] - to[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
      sc.clearRect(0, 0, W, H);
      star(sc, from[0] - dx * e, from[1] - dy * e, 4.5 + 4 * e, dx / l, dy / l, t);
      if (f >= 1) hit();
      return;
    }
    if (state === 'rise') {
      var up = reduce ? 1 : Math.min(1, s / 2.6);
      if (reduce && s > 0.3) return;
      water(1 - Math.pow(1 - up, 2), 0, t);
      if (s < 0.9 && !reduce) {                       /* a soft green light where it struck, never a white flash */
        var r = 20 + s * 90, g = sc.createRadialGradient(to[0], to[1], 0, to[0], to[1], r);
        g.addColorStop(0, 'rgba(216, 242, 154,' + 0.55 * (1 - s / 0.9) + ')');
        g.addColorStop(1, 'rgba(145, 174, 65, 0)');
        sc.fillStyle = g;
        sc.fillRect(0, 0, W, H);
      }
      drawDrops(dt);
      return;
    }
    if (state === 'heal') {
      var healed = Math.min(1, s / 1.4), gone = Math.max(0, (s - 2.2) / 2);
      if (gone >= 1) { over(); return; }
      water(reduce ? 1 : 1 - gone * gone, healed, t);
      return;
    }
    if (state === 'rockfall') {
      var rf = Math.min(1, s / 1.35), re = rf * rf, rdx = from[0] - to[0], rdy = from[1] - to[1], rl = Math.sqrt(rdx * rdx + rdy * rdy) || 1;
      sc.clearRect(0, 0, W, H);
      meteorFly(sc, from[0] - rdx * re, from[1] - rdy * re, 6 + 5.5 * rf, rdx / rl, rdy / rl, t, H);
      if (rf >= 1) hitRock();
      return;
    }
    if (state === 'flood') {
      var fl = reduce ? 1 : Math.min(1, s / 3.4);
      blood(1 - Math.pow(1 - fl, 2), tt, null, 0);
      if (!reduce) ripple(sc, to[0], to[1], 10 + s * 96, Math.max(0, 1 - s / 2.4));
      if (s < 1.2 && !reduce) {                       /* a deep red light where it struck, never a white flash */
        var rr = 24 + s * 110, gg = sc.createRadialGradient(to[0], to[1], 0, to[0], to[1], rr);
        gg.addColorStop(0, 'rgba(236, 60, 44,' + 0.6 * (1 - s / 1.2) + ')');
        gg.addColorStop(1, 'rgba(160, 20, 26, 0)');
        sc.fillStyle = gg;
        sc.fillRect(0, 0, W, H);
      }
      drawDrops(dt);
      if (fl >= 1) bloodFull();
      return;
    }
    if (state === 'full') { blood(1, tt, null, 0); return; }
    if (state === 'purify') {
      var pf = reduce ? 1 : Math.min(1, s / 2.8), rad = far * (1 - Math.pow(1 - pf, 2.2));
      blood(1, tt, { x: focus[0], y: focus[1], r: rad }, 0);
      drawDrops(dt);
      if (pf >= 1) go('holy');
      return;
    }
    if (state === 'holy') {
      blood(1, tt, { x: focus[0], y: focus[1], r: far }, 0);
      drawDrops(dt);
      if (s >= 0.9) go('fade');
      return;
    }
    if (state === 'fade') {
      var fd = Math.min(1, s / 1.2);
      if (fd >= 1) { over(); return; }
      blood(1, tt, { x: focus[0], y: focus[1], r: far }, fd);
      return;
    }
  }

  btn.addEventListener('click', fall);
  rockBtn.addEventListener('click', fallRock);

  /* dragging the Cross: put it down where it is released, or in the middle of the screen for a press */
  cross.addEventListener('pointerdown', function (e) {
    if (drag || (state !== 'rise' && state !== 'full') || e.button > 0) return;
    var r = cross.getBoundingClientRect();
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, w: r.width, h: r.height, dx: 0, dy: 0, moved: false };
    try { cross.setPointerCapture(e.pointerId); } catch (err) {}
    cross.classList.add('dragging');
    e.preventDefault();
  });
  cross.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 8) drag.moved = true;
    drag.dx = Math.max(-drag.ox, Math.min(window.innerWidth - drag.ox - drag.w, dx));
    drag.dy = Math.max(-drag.oy, Math.min(window.innerHeight - drag.oy - drag.h, dy));
    cross.style.transform = 'translate(' + drag.dx + 'px,' + drag.dy + 'px)';
  });
  function endDrag(e, cancel) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    cross.classList.remove('dragging');
    if (cancel) { cross.style.transform = ''; return; }
    if (d.moved) dropCross(d.ox + d.dx + d.w / 2, d.oy + d.dy + d.h / 2);
    else dropCross(window.innerWidth / 2, window.innerHeight / 2);
  }
  cross.addEventListener('pointerup', function (e) { endDrag(e, false); });
  cross.addEventListener('pointercancel', function (e) { endDrag(e, true); });
  cross.addEventListener('click', function (e) {
    if (e.detail === 0) dropCross(window.innerWidth / 2, window.innerHeight / 2);   /* a key press */
  });

  window.addEventListener('resize', function () {
    if (state === 'idle') return;
    size();
    to = [W * 0.5, H - 1];
    if (state === 'purify' || state === 'holy' || state === 'fade') {
      focus[0] = Math.max(0, Math.min(W, focus[0]));
      focus[1] = Math.max(0, Math.min(H, focus[1]));
      far = furthest(focus[0], focus[1]);
    }
    if (reduce) go(state);
  });
  window.requestAnimationFrame(frame);
})();
