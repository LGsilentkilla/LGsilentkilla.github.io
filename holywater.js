/* Holy Water at work, on the Alchemy page. A Possessed villager crawls in and a zombie shuffles closer.
   Press the button and the Splash Potion bursts across the screen: the demon leaves the villager,
   and the zombie is stripped to the bone and becomes a skeleton. */
(function () {
  'use strict';
  var demo = document.querySelector('.hw-demo');
  if (!demo) return;
  var cv = demo.querySelector('.hw-scene'), ctx = cv.getContext('2d');
  var btn = demo.querySelector('.hw-throw'), lab = btn.querySelector('span');
  var say = demo.querySelector('.hw-say'), ic = btn.querySelector('canvas').getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PX = 4, H = 52, GY = 45;
  var START = 'A Possessed villager crawls in, and a zombie shuffles closer. Throw the Splash Potion when they are close.';
  var DONE = 'The Possessed is freed, and the villager comes back. The zombie is stripped to the bone and becomes a skeleton.';

  var COL = {
    h: '#c9945f', H: '#dfb07b', s: '#a06f45', n: '#b5834f', w: '#f4efe2', e: '#3f8f4a',
    r: '#7b5433', R: '#96693f', d: '#5a3d25', k: '#2a1f1a',
    g: '#8c9a74', G: '#aab892', f: '#6f7c5b', q: '#ff3b30',
    z: '#5d8a4a', Z: '#7fae68', j: '#44683a', x: '#1b2a17',
    t: '#2f6f78', T: '#4b8f98', p: '#3b3960', P: '#505080',
    b: '#e9e3d2', B: '#b9b19c', u: '#17131c',
    c: '#d6ecfb', l: '#4ea7ff', L: '#2a6fd0', o: '#8a6a3f', m: '#f2fbff'
  };

  /* the cured villager, standing */
  var VIL = [
    '....hhhhhh....',
    '...hhhhhhhh...',
    '...hHHHHHHh...',
    '...hssssssh...',
    '...swessews...',
    '...sssnnsss...',
    '...sssnnsss...',
    '....ssnnss....',
    '....ssssss....',
    '.....ssss.....',
    '...rrrrrrrr...',
    '..rrrrrrrrrr..',
    '..rRRrrrrRRr..',
    '..rRrRRRRrRr..',
    '..rrrrrrrrrr..',
    '..rRddddddRr..',
    '..rrrrrrrrrr..',
    '..rrrrrrrrrr..',
    '..drrrrrrrrd..',
    '..drrrrrrrrd..',
    '..drrrrrrrrd..',
    '..dddddddddd..',
    '..dddddddddd..',
    '...kk....kk...',
    '...kk....kk...'
  ];

  /* the Possessed villager, crawling on the ground, facing right */
  var CRAWL = [
    '............gggg..',
    '...........gggggg.',
    '...........gGGggg.',
    '...........gffqgg.',
    '...........ffnnnn.',
    '..........dggggg..',
    '...ddrrrrRRRgggg..',
    '..dRRrrrrrrrrd....',
    '.ddrrrrrrrrrrr....',
    '..ff.........ff...'
  ];

  /* the zombie, one arm out toward the left */
  var ZOM = [
    '....jjjjjj....',
    '...jjjjjjjj...',
    '...jZZZZZZj...',
    '...jzzzzzzj...',
    '...jxzzzzxj...',
    '...jzzzzzzj...',
    '....zxzzxz....',
    '.....jjjj.....',
    '...TttttttT...',
    '..TttttttttT..',
    'zzTttttttttT..',
    'ZzTttttttttT..',
    '..TttttttttT..',
    '..tttttttttt..',
    '..TttttttttT..',
    '..pppppppppp..',
    '..pppppppppp..',
    '..ppp....ppp..',
    '..ppp....ppp..',
    '..ppP....Ppp..',
    '..ppp....ppp..',
    '..ppp....ppp..',
    '..kkk....kkk..',
    '..kkk....kkk..'
  ];

  /* the skeleton the zombie becomes */
  var SKEL = [
    '....bbbbbb....',
    '...bbbbbbbb...',
    '...bbbbbbbb...',
    '...buubbuub...',
    '...bbbbbbbb...',
    '....bububu....',
    '.....bBBb.....',
    '...bbbbbbbb...',
    '..bb.bbbb.bb..',
    '..bb.bBBb.bb..',
    '..bb.bbbb.bb..',
    '..bb.bBBb.bb..',
    '..bb.bbbb.bb..',
    '..bb..bb..bb..',
    '....bbbbbb....',
    '....bB..Bb....',
    '....bb..bb....',
    '....bb..bb....',
    '....bB..Bb....',
    '....bb..bb....',
    '....bb..bb....',
    '....bb..bb....',
    '...bbb..bbb...',
    '...bbb..bbb...'
  ];

  /* the Splash Potion of Holy Water */
  var POT = [
    '..oo...',
    '..cc...',
    '.cmmcc.',
    'cmllLLc',
    'cmllLLc',
    'clllLLc',
    '.cLLLc.',
    '..ccc..'
  ];

  function hash(x, y) {
    var n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function draw(c, map, ox, oy) {
    for (var y = 0; y < map.length; y++) {
      var row = map[y];
      for (var x = 0; x < row.length; x++) {
        var col = COL[row.charAt(x)];
        if (!col) continue;
        c.fillStyle = col;
        c.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }

  var W = 120, vt = 40, zt = 80, sx = 60, sy = 11;
  var vx = -16, zx = 140;
  var state = 'come', comeAt = 0, throwStart = 0, burstAt = -1;
  var vcured = false, zSkel = false, said = false;
  var parts = [];

  function layout() {
    var cw = cv.clientWidth || demo.clientWidth || 640;
    W = Math.max(72, Math.round(cw / PX));
    cv.width = W; cv.height = H;
    var off = Math.max(15, Math.round(W * 0.13));
    vt = Math.round(W / 2 - off); zt = Math.round(W / 2 + off);
    sx = Math.round(W * 0.5); sy = 11;
    if (state === 'idle' || state === 'done') { vx = vt; zx = zt; }
  }

  function bg(c) {
    c.fillStyle = '#0f0c15';
    c.fillRect(0, 0, W, H);
    var g = c.createLinearGradient(0, 6, 0, GY);
    g.addColorStop(0, 'rgba(70, 44, 92, 0)');
    g.addColorStop(1, 'rgba(70, 44, 92, 0.4)');
    c.fillStyle = g;
    c.fillRect(0, 6, W, GY - 6);
    for (var x = 0; x < W; x++) {
      for (var y = GY; y < H; y++) {
        var dy = y - GY, col, h = hash(x + 5, y + 9);
        if (dy === 0) col = (x % 11 === 0) ? '#332a44' : '#55476b';
        else if (dy === 1) col = (x % 11 === 5) ? '#3a3049' : '#241d31';
        else col = h > 0.86 ? '#2c2439' : h > 0.45 ? '#1e1829' : '#191420';
        c.fillStyle = col;
        c.fillRect(x, y, 1, 1);
      }
    }
  }

  function shadow(c, x, half) {
    c.fillStyle = 'rgba(0, 0, 0, 0.5)';
    c.fillRect(x - half, GY, half * 2, 1);
    c.fillRect(x - half - 2, GY + 1, half * 2 + 4, 1);
    c.fillRect(x - half + 1, GY + 2, half * 2 - 2, 1);
  }

  function cure() {
    vcured = true;
    if (reduce) return;
    var cols = ['#241338', '#3d1e5e', '#5a2c86', '#170d24'];
    for (var i = 0; i < 24; i++) {
      var l = 0.6 + Math.random() * 0.5;
      parts.push({ x: vx + (Math.random() - 0.5) * 10, y: 23 + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 22, vy: -(8 + Math.random() * 20), g: -10, l: l, s: Math.random() < 0.35 ? 2 : 1, c: cols[i & 3] });
    }
    for (var k = -1; k <= 1; k += 2) {
      parts.push({ x: vx + k * 2, y: 23, vx: k * 2.5, vy: -15, g: -9, l: 0.95, s: 1, c: '#ff3b30' });
    }
  }

  function toSkeleton() {
    zSkel = true;
    if (reduce) return;
    var cols = ['#5d8a4a', '#7fae68', '#44683a', '#2f6f78'];
    for (var i = 0; i < 18; i++) {
      var l = 0.5 + Math.random() * 0.45;
      parts.push({ x: zx + (Math.random() - 0.5) * 9, y: 26 + Math.random() * 12, vx: (Math.random() - 0.5) * 44, vy: -(6 + Math.random() * 22), g: 170, l: l, s: Math.random() < 0.35 ? 2 : 1, c: cols[i & 3] });
    }
  }

  /* the same burst, across the whole screen */
  function flood(ox, oy) {
    var c2 = document.createElement('canvas');
    var fw = Math.ceil(window.innerWidth / PX), fh = Math.ceil(window.innerHeight / PX);
    c2.width = fw; c2.height = fh;
    c2.className = 'hw-flood';
    c2.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c2);
    var g = c2.getContext('2d'), x0 = ox / PX, y0 = oy / PX, diag = Math.sqrt(fw * fw + fh * fh);
    var ds = [], cols = ['#eaf6ff', '#a9d6ff', '#6fb2f7', '#ffffff'], i;
    for (i = 0; i < 150; i++) {
      var an = Math.random() * Math.PI * 2, sp = (0.4 + Math.random() * 1.15) * diag / 1.2, l = 0.5 + Math.random() * 0.55;
      ds.push({ x: x0, y: y0, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * 0.9, l: l, s: Math.random() < 0.35 ? 2 : 1, c: cols[i & 3] });
    }
    var st = performance.now(), prev = st;
    function step(ms) {
      var e = (ms - st) / 1000;
      if (e >= 1.15) { if (c2.parentNode) c2.parentNode.removeChild(c2); return; }
      var dt = Math.min(0.05, (ms - prev) / 1000); prev = ms;
      g.clearRect(0, 0, fw, fh);
      var fade = Math.min(1, (1.15 - e) / 0.5);
      if (e < 0.4) {
        var rr = 20 + e * diag * 1.1, gr = g.createRadialGradient(x0, y0, 0, x0, y0, rr);
        gr.addColorStop(0, 'rgba(190, 228, 255,' + (0.5 * (1 - e / 0.4)).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(90, 160, 250, 0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, fw, fh);
      }
      for (var k = 0; k < 2; k++) {
        var rad = (e + k * 0.16) * diag * 0.95, a = Math.max(0, fade * (k ? 0.4 : 0.8) * (1 - e / 1.15));
        if (rad < 2 || a <= 0) continue;
        var steps = Math.max(40, Math.round(rad * 2.2));
        g.fillStyle = k ? 'rgba(120, 178, 248,' + a.toFixed(3) + ')' : 'rgba(226, 244, 255,' + a.toFixed(3) + ')';
        for (var j = 0; j < steps; j++) {
          if (hash(j, k * 7 + Math.floor(e * 14)) < 0.3) continue;
          var an2 = j / steps * Math.PI * 2, px2 = Math.round(x0 + Math.cos(an2) * rad), py2 = Math.round(y0 + Math.sin(an2) * rad * 0.82);
          if (px2 < -2 || py2 < -2 || px2 > fw + 2 || py2 > fh + 2) continue;
          g.fillRect(px2, py2, 2, 2);
        }
      }
      for (i = 0; i < ds.length; i++) {
        var d = ds[i];
        if (d.l <= 0) continue;
        d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 190 * dt; d.l -= dt;
        if (d.x < -4 || d.y < -4 || d.x > fw + 4 || d.y > fh + 4) continue;
        g.globalAlpha = Math.max(0, Math.min(1, d.l / 0.35)) * fade;
        g.fillStyle = d.c;
        g.fillRect(Math.round(d.x), Math.round(d.y), d.s, d.s);
      }
      g.globalAlpha = 1;
      window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  function startBurst(now) {
    state = 'burst'; burstAt = now; btn.disabled = true;
    if (reduce) return;
    var r = cv.getBoundingClientRect();
    flood(r.left + (sx / W) * r.width, r.top + (sy / H) * r.height);
    var cols = ['#eaf6ff', '#b6dcff', '#7cc0ff', '#ffffff'];
    for (var i = 0; i < 90; i++) {
      var an = Math.random() * Math.PI * 2, sp = 10 + Math.random() * (W * 0.55 + 46), l = 0.7 + Math.random() * 0.7;
      parts.push({ x: sx, y: sy, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * 0.8 - 20, g: 150, l: l, s: Math.random() < 0.25 ? 2 : 1, c: cols[i & 3] });
    }
  }

  function step(now, dt) {
    var i, p;
    if (state === 'come') {
      var pr = Math.min(1, (now - comeAt) / 2.6), ee = pr * pr * (3 - 2 * pr);
      vx = -14 + (vt + 14) * ee; zx = (W + 10) + (zt - W - 10) * ee;
      if (pr >= 1) { vx = vt; zx = zt; state = 'idle'; btn.disabled = false; }
    } else if (state === 'throw') {
      if (now - throwStart >= 0.5) startBurst(now);
    } else if (state === 'burst') {
      var e = now - burstAt;
      if (!vcured && e >= 0.22) cure();
      if (!zSkel && e >= 0.62) toSkeleton();
      if (!said && e >= 0.72) { said = true; say.textContent = DONE; }
      if (e >= 1.35) { state = 'done'; btn.disabled = false; lab.textContent = 'Splash again'; }
    }
    if (reduce) return;
    if (!vcured && (state === 'come' || state === 'idle') && Math.random() < 0.5) {
      var l = 0.45 + Math.random() * 0.45;
      parts.push({ x: vx - 4 + Math.random() * 8, y: 34 + Math.random() * 3, vx: (Math.random() - 0.5) * 9, vy: -(7 + Math.random() * 9), g: -6, l: l, s: 1, c: Math.random() < 0.5 ? '#3d1e5e' : '#241338' });
    }
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.l -= dt;
      if (p.l <= 0) parts.splice(i, 1);
    }
  }

  function wave(e) {
    var r = 5 + e * 125, a = Math.max(0, 1 - e / 1.5);
    if (e < 0.35) {
      var rr = 14 + e * 130, gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, rr);
      gr.addColorStop(0, 'rgba(200, 234, 255,' + (0.55 * (1 - e / 0.35)).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(90, 160, 250, 0)');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, W, H);
    }
    for (var k = 1; k >= 0; k--) {
      var rad = r * (k ? 0.62 : 1), ak = a * (k ? 0.5 : 0.9);
      if (ak <= 0.01) continue;
      ctx.fillStyle = k ? 'rgba(110, 172, 248,' + ak.toFixed(3) + ')' : 'rgba(224, 242, 255,' + ak.toFixed(3) + ')';
      var steps = Math.max(48, Math.round(rad * 4));
      for (var i = 0; i < steps; i++) {
        if (hash(i, k * 5 + Math.floor(e * 12)) < 0.24) continue;
        var an = i / steps * Math.PI * 2, x = Math.round(sx + Math.cos(an) * rad), y = Math.round(sy + Math.sin(an) * rad * 0.78);
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        ctx.fillRect(x, y, 2, 1);
      }
    }
  }

  function paint(now) {
    ctx.clearRect(0, 0, W, H);
    bg(ctx);
    var e = burstAt >= 0 ? now - burstAt : -1;
    shadow(ctx, Math.round(vx), vcured ? 8 : 10);
    shadow(ctx, Math.round(zx), 8);
    if (!vcured) {
      var breath = (reduce || state === 'throw' || state === 'burst') ? 0 : (Math.floor(now * 4.5) % 2);
      draw(ctx, CRAWL, Math.round(vx) - 9, GY - CRAWL.length + (breath ? 1 : 0));
    } else {
      var b2 = reduce ? 0 : (Math.sin(now * 2.6) > 0.75 ? 1 : 0);
      draw(ctx, VIL, Math.round(vx) - 7, GY - VIL.length - b2);
    }
    var zj = 0;
    if (!reduce && state === 'burst' && !zSkel) zj = Math.floor(now * 38) % 2 ? 1 : -1;
    if (!zSkel) {
      var zb = (reduce || state === 'burst') ? 0 : (Math.floor(now * 3.5 + 1) % 2);
      draw(ctx, ZOM, Math.round(zx) - 7 + zj, GY - ZOM.length - zb);
    } else {
      var sb = reduce ? 0 : (Math.floor(now * 2.2) % 2);
      draw(ctx, SKEL, Math.round(zx) - 7, GY - SKEL.length - sb);
    }
    if (state === 'throw') {
      var f = Math.min(1, (now - throwStart) / 0.5);
      var x0 = W - 16, y0 = GY - 6, x = x0 + (sx - x0) * f, y = y0 + (sy - y0) * f - 20 * Math.sin(Math.PI * f);
      draw(ctx, POT, Math.round(x) - 3, Math.round(y) - 4);
    }
    if (e >= 0 && e < 1.6) wave(e);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      ctx.globalAlpha = Math.max(0, Math.min(1, p.l / 0.28));
      ctx.fillStyle = p.c;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    ctx.globalAlpha = 1;
  }

  btn.addEventListener('click', function () {
    if (state === 'idle') {
      if (reduce) { cure(); toSkeleton(); said = true; say.textContent = DONE; lab.textContent = 'Splash again'; state = 'done'; return; }
      state = 'throw'; throwStart = performance.now() / 1000; btn.disabled = true;
    } else if (state === 'done') {
      vcured = false; zSkel = false; said = false; parts = []; burstAt = -1;
      vx = vt; zx = zt;
      say.textContent = START; lab.textContent = 'Throw the Splash Potion'; btn.disabled = false; state = 'idle';
    }
  });

  var last = 0;
  function frame(ms) {
    window.requestAnimationFrame(frame);
    if (ms - last < 30) return;
    var dt = Math.min(0.06, (ms - last) / 1000), now = ms / 1000;
    last = ms;
    step(now, dt);
    paint(now);
  }

  for (var py = 0; py < POT.length; py++) for (var pq = 0; pq < POT[py].length; pq++) {
    var pc = COL[POT[py].charAt(pq)];
    if (!pc) continue;
    ic.fillStyle = pc;
    ic.fillRect(pq * 2 + 1, py * 2, 2, 2);
  }
  layout();
  comeAt = performance.now() / 1000;
  if (reduce) { state = 'idle'; vx = vt; zx = zt; btn.disabled = false; }
  window.addEventListener('resize', layout);
  window.requestAnimationFrame(frame);
})();
