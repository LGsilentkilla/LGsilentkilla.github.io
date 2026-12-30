/* The Marked or Sealed page: the normal Sealed view, and the Marked view in hellfire. */
(function () {
  'use strict';
  var root = document.documentElement;
  var btns = document.querySelectorAll('.pv-btn');
  if (!btns.length) return;
  var say = document.querySelector('.pv-say');
  var esc = document.querySelector('.pv-escape');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PX = 4, W = 0, H = 0;
  var view = 'sealed';
  var built = false, canvas = null, ctx = null, img = null, heat = null, flash = null;
  var raf = 0, last = 0, sparks = [];
  var SAY = { sealed: 'Sealed view: the default look of this site.', marked: 'Marked view: the same page in hellfire.' };
  var FIRE = [[58, 8, 5], [107, 15, 6], [165, 28, 8], [214, 53, 13], [246, 90, 22], [255, 138, 36], [255, 184, 67], [255, 223, 122], [255, 246, 200]];

  function hash(x, y) {
    var n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function build() {
    built = true;
    flash = document.createElement('div');
    flash.className = 'pv-flash';
    flash.setAttribute('aria-hidden', 'true');
    document.body.appendChild(flash);
    heat = document.createElement('div');
    heat.className = 'pv-heat';
    heat.setAttribute('aria-hidden', 'true');
    document.body.appendChild(heat);
    canvas = document.createElement('canvas');
    canvas.className = 'pv-fire';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
  }

  function spawn(p, fromBottom) {
    p.x = Math.random() * W;
    p.y = fromBottom ? H - Math.random() * 10 : Math.random() * H;
    p.vy = -(7 + Math.random() * 15);
    p.vx = (Math.random() - 0.5) * 5;
    p.s = Math.random() < 0.3 ? 2 : 1;
    p.c = ['#ffd75a', '#ff9a2e', '#ff6a1c', '#ffe9a8'][Math.floor(Math.random() * 4)];
    p.ph = Math.random() * 6.28;
    return p;
  }

  function size() {
    W = Math.max(70, Math.ceil(window.innerWidth / PX));
    H = Math.max(70, Math.ceil(window.innerHeight / PX));
    canvas.width = W; canvas.height = H;
    img = ctx.createImageData(W, H);
    sparks = [];
    for (var i = 0; i < 70; i++) sparks.push(spawn({}, false));
  }

  function updateSparks(dt, t) {
    for (var i = 0; i < sparks.length; i++) {
      var p = sparks[i];
      p.x += (p.vx + Math.sin(t * 2.2 + p.ph) * 3) * dt;
      p.y += p.vy * dt;
      if (p.y < -4 || p.x < -3 || p.x > W + 3) spawn(p, true);
    }
  }

  /* Bone ribs and spikes at the sides, rising out of the fire */
  var RIBS = [[0.105, -1, 34], [0.895, 1, 34], [0.3, 1, 22], [0.7, -1, 22]];
  var SPIKES = [[0.045, 30, 5], [0.2, 22, 4], [0.35, 30, 5], [0.655, 28, 5], [0.8, 24, 4], [0.955, 32, 5]];

  function bone(x, y, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  }

  function drawRibs(t) {
    var base = H - 1;
    for (var n = 0; n < RIBS.length; n++) {
      var cx = Math.round(W * RIBS[n][0]), dir = RIBS[n][1], hgt = RIBS[n][2];
      var lean = Math.sin(t * 1.4 + n * 1.7) * 0.6;
      for (var y = 0; y <= hgt; y++) {
        var bx = Math.round(cx + Math.sin(y / hgt * 2.1 + n) * dir * 1.4 + lean * y / hgt);
        var low = y < 12;
        bone(bx, base - y, low ? '#ffb264' : '#e2ad76');
        bone(bx + 1, base - y, low ? '#b04c24' : '#8f5232');
        if (hash(bx + 3, base - y + n) > 0.88) bone(bx, base - y, '#ffe6be');
      }
      for (var r = 0; r < 4; r++) {
        var ay = Math.round(hgt * (0.26 + r * 0.16));
        var len = Math.round(hgt * (0.46 - r * 0.06));
        var rise = Math.round(hgt * (0.28 - r * 0.04));
        for (var i = 0; i <= len; i++) {
          var a = i / len;
          var px = Math.round(cx + dir * (len * a + Math.sin(a * Math.PI) * 0.8));
          var py = Math.round(base - ay - Math.sin(a * Math.PI * 0.85) * rise + a * a * rise * 0.85);
          var lowR = base - py < 12, thick = a < 0.62 ? 2 : 1;
          bone(px, py, lowR ? '#ffb264' : ((i + r) % 3 === 0 ? '#ffe2b2' : '#e2ad76'));
          if (thick > 1) bone(px + 1, py, lowR ? '#a8421e' : '#8d5030');
        }
      }
    }
  }

  function drawSpikes(t) {
    var base = H - 1;
    for (var s = 0; s < SPIKES.length; s++) {
      var x0 = Math.round(W * SPIKES[s][0]), hgt = SPIKES[s][1], bw = SPIKES[s][2];
      var sway = Math.sin(t * 1.8 + s * 2.3) * 0.8;
      for (var y = 0; y < hgt; y++) {
        var k = y / hgt, half = Math.max(0.5, (bw * (1 - k) + 0.6) / 2);
        var cxp = x0 + Math.round(sway * k + Math.sin(k * 2.6 + s) * 0.9);
        for (var dx = -Math.ceil(half); dx <= Math.ceil(half); dx++) {
          if (Math.abs(dx) > half + 0.15) continue;
          var col = y < 9 ? (dx <= 0 ? '#ffa24e' : '#a53c1e') : (dx < 0 ? '#f4c98f' : dx === 0 ? '#c98852' : '#7c422a');
          if (hash(x0 + dx + 13, y + s * 7) > 0.9) col = '#ffe8c0';
          bone(cxp + dx, base - y, col);
        }
      }
    }
  }

  function draw(ms) {
    var t = ms / 1000, d = img.data, x, y, k, hh, hv, ci, col, q;
    d.fill(0);
    for (x = 0; x < W; x++) {
      var n1 = Math.sin(x * 0.21 + t * 4.6) + 0.6 * Math.sin(x * 0.43 - t * 6.9) + 0.5 * Math.sin(x * 0.09 + t * 2.3);
      var flare = Math.pow(Math.max(0, Math.sin(x * 0.045 + t * 1.1 + 1.4)), 6);
      var h = 7 + n1 * 2.5 + flare * 15 + 2.2 * Math.sin(x * 0.8 + t * 11);
      hh = Math.max(2, Math.min(Math.round(H * 0.34), Math.round(h)));
      var top = H - hh, slot = Math.floor(t * 14);
      for (y = H - 1; y >= top; y--) {
        k = (H - 1 - y) / hh;
        hv = (1 - k) * 1.06 + (hash(x, y + slot * 3) - 0.5) * 0.24;
        if (hv < 0.06) continue;
        ci = hv > 0.95 ? 8 : hv > 0.83 ? 7 : hv > 0.69 ? 6 : hv > 0.55 ? 5 : hv > 0.41 ? 4 : hv > 0.29 ? 3 : hv > 0.18 ? 2 : hv > 0.1 ? 1 : 0;
        col = FIRE[ci]; q = (y * W + x) * 4;
        d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    drawRibs(t);
    drawSpikes(t);
    for (var i = 0; i < sparks.length; i++) {
      var p = sparks[i];
      if (!reduce) {
        if (hash(Math.floor(p.x), Math.floor(t * 9 + p.ph)) < 0.2) continue;
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 6 + p.ph);
      } else ctx.globalAlpha = 0.85;
      ctx.fillStyle = p.c;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    ctx.globalAlpha = 1;
  }

  function frame(ms) {
    if (view !== 'marked') { raf = 0; return; }
    raf = window.requestAnimationFrame(frame);
    if (ms - last < 30) return;
    var dt = Math.min(0.06, (ms - last) / 1000);
    last = ms;
    updateSparks(dt, ms / 1000);
    draw(ms);
  }

  function start() {
    if (!built) build();
    size();
    if (reduce) { draw(0); return; }
    if (!raf) { last = 0; raf = window.requestAnimationFrame(frame); }
  }

  function stop() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  }

  function setView(v) {
    if (v === view) return;
    view = v;
    root.classList.toggle('view-marked', v === 'marked');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-view') === v ? 'true' : 'false');
    }
    if (say) say.textContent = SAY[v];
    if (v === 'marked') start(); else stop();
  }

  for (var i = 0; i < btns.length; i++) {
    btns[i].addEventListener('click', function () { setView(this.getAttribute('data-view')); });
  }
  if (esc) esc.addEventListener('click', function () {
    setView('sealed');
    var b = document.querySelector('.pv-sealed');
    if (b) b.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && view === 'marked') setView('sealed');
  });
  window.addEventListener('resize', function () {
    if (view !== 'marked') return;
    size();
    if (reduce) draw(0);
  });
})();
