/* Wormwood on the Alchemy page: a star hangs in the header. Press it and it falls (Revelation 8:10-11), and bitter
   water rises down both sides of the page. A log thrown in makes the water sweet again (Exodus 15:25). */
(function () {
  'use strict';
  var head = document.querySelector('.page-head');
  if (!head) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PX = 4, COLUMN = 980;                              /* screen pixels to one of ours; the page's own width */
  var BITTER = [[52, 66, 20], [82, 102, 32], [112, 136, 46], [145, 174, 65], [190, 214, 110]];
  var SWEET = [[22, 48, 96], [32, 70, 134], [44, 94, 170], [63, 118, 228], [140, 180, 245]];

  function hash(x, y) {
    var n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  /* The star: a white-hot stone in a green-gold fire, its tail streaming back along (dx, dy). */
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

  /* everything that happens over the page */
  var sky = document.createElement('canvas');
  sky.className = 'wormwood-sky';
  sky.setAttribute('aria-hidden', 'true');
  var sc = sky.getContext('2d'), W = 0, H = 0, img = null;
  var note = document.createElement('div');
  note.className = 'wormwood-note';
  note.setAttribute('role', 'status');
  document.body.appendChild(note);

  var state = 'idle', began = 0, from = [0, 0], to = [0, 0], drops = [];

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

  function splash(x, y, count, speed) {
    for (var i = 0; i < count; i++) {
      var a = -Math.PI * Math.random(), v = speed * (0.3 + Math.random());
      drops.push({ x: x, y: y, vx: Math.cos(a) * v * 1.7, vy: Math.sin(a) * v, s: Math.random() < 0.3 ? 2 : 1, c: BITTER[2 + (Math.random() * 3 | 0)] });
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

  function say(html) { note.innerHTML = html; note.classList.toggle('on', !!html); }

  function go(s) { state = s; began = performance.now(); }

  function hit() {
    go('rise');
    if (!reduce) splash(to[0], to[1], 150, 95);
    say('<span>“And the name of the star is called Wormwood.” Revelation 8:11</span><button type="button">Throw in a log</button>');
    note.querySelector('button').addEventListener('click', function () {
      if (state !== 'rise') return;
      go('heal');
      say('<span>“And they were turned into sweetness.” Exodus 15:25</span>');
    });
  }

  function fall() {
    if (state !== 'idle') return;
    var b = btn.getBoundingClientRect();
    if (!sky.parentNode) document.body.appendChild(sky);
    size();
    from = [(b.left + b.width * 0.42) / PX, (b.top + b.height * 0.62) / PX];
    to = [W * 0.5, H - 1];
    btn.classList.add('fallen');
    if (reduce) hit(); else go('fall');
  }

  function over() {
    go('idle');
    drops = [];
    say('');
    if (sky.parentNode) sky.parentNode.removeChild(sky);
    btn.classList.remove('fallen');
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
      return;
    }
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
    var healed = Math.min(1, s / 1.4), gone = Math.max(0, (s - 2.2) / 2);
    if (gone >= 1) { over(); return; }
    water(reduce ? 1 : 1 - gone * gone, healed, t);
  }

  btn.addEventListener('click', fall);
  window.addEventListener('resize', function () { if (state !== 'idle') { size(); to = [W * 0.5, H - 1]; if (reduce) go(state); } });
  window.requestAnimationFrame(frame);
})();
