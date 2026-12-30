/* The Sanctuary builder on the Faith page.
   Click two cells to place two Holy Stone. An opposite pair makes holy ground.
   Any other pair shows a faint false sanctuary. You can have five sanctuaries. */
(function () {
  'use strict';
  var demo = document.querySelector('.sn-demo');
  if (!demo) return;
  var canvas = demo.querySelector('.sn-map');
  var grid = demo.querySelector('.sn-grid');
  var say = demo.querySelector('.sn-say');
  var hint = demo.querySelector('.sn-hint');
  var countEl = demo.querySelector('.sn-count');
  var resetBtn = demo.querySelector('.sn-reset');
  if (!canvas || !canvas.getContext || !grid || !say || !hint || !countEl || !resetBtn) return;
  var ctx = canvas.getContext('2d');

  var N = 11;                 // cells on each side
  var CELL = 24;              // canvas pixels per cell
  var PAD = 12;               // frame around the field, in canvas pixels
  var W = N * CELL + PAD * 2;
  var BLOCK = 8;              // blocks per cell
  var MAXSPAN = 8;            // 8 cells make 64 blocks
  var MAXSANCT = 5;
  var HINT = 'One cell is 8 blocks. Use two opposite corners, up to 64 blocks a side. You can have five sanctuaries.';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var sancs = [];
  var pending = null;
  var falsePair = null;
  var hover = null;
  var occ = [];
  var btns = [];

  function hash(r, c, k) {
    var h = Math.imul(r + 3, 374761393) ^ Math.imul(c + 7, 668265263) ^ Math.imul(k + 11, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Small grass marks, fixed for every visit.
  var specks = [];
  (function () {
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        for (var k = 0; k < 5; k++) {
          var kind = hash(r, c, k * 3 + 2);
          var x = PAD + c * CELL + 2 + Math.floor(hash(r, c, k * 3) * (CELL - 6));
          var y = PAD + r * CELL + 2 + Math.floor(hash(r, c, k * 3 + 1) * (CELL - 6));
          var col = kind < 0.45 ? '#172314' : kind < 0.965 ? '#2b3f26' : '#777492';
          var w = kind < 0.965 && hash(r, c, k + 31) < 0.5 ? 3 : 2;
          specks.push({ x: x, y: y, w: w, h: 2, c: col });
        }
      }
    }
  })();

  // Returns why a pair is not holy ground: '' is a good pair.
  function check(a, b) {
    var dr = Math.abs(a.r - b.r), dc = Math.abs(a.c - b.c);
    if (dr === 0 || dc === 0) return 'line';
    if (dr > MAXSPAN || dc > MAXSPAN) return 'big';
    return '';
  }

  function rectOf(a, b) {
    var r0 = Math.min(a.r, b.r), r1 = Math.max(a.r, b.r);
    var c0 = Math.min(a.c, b.c), c1 = Math.max(a.c, b.c);
    return {
      r0: r0, r1: r1, c0: c0, c1: c1,
      x0: PAD + c0 * CELL + CELL / 2, y0: PAD + r0 * CELL + CELL / 2,
      x1: PAD + c1 * CELL + CELL / 2, y1: PAD + r1 * CELL + CELL / 2
    };
  }

  function isFalseStone(r, c) {
    return !!(falsePair && ((falsePair.a.r === r && falsePair.a.c === c) || (falsePair.b.r === r && falsePair.b.c === c)));
  }

  // Checker tiles inside a rectangle, cut to its edges.
  function fillZone(s, rgb, alpha) {
    var r, c, X, Y, ix0, ix1, iy0, iy1;
    ctx.fillStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
    for (r = s.r0; r <= s.r1; r++) {
      for (c = s.c0; c <= s.c1; c++) {
        if ((r + c) % 2) continue;
        X = PAD + c * CELL;
        Y = PAD + r * CELL;
        ix0 = Math.max(s.x0, X);
        ix1 = Math.min(s.x1, X + CELL);
        iy0 = Math.max(s.y0, Y);
        iy1 = Math.min(s.y1, Y + CELL);
        if (ix1 > ix0 && iy1 > iy0) ctx.fillRect(ix0, iy0, ix1 - ix0, iy1 - iy0);
      }
    }
  }

  // A band around a box. e grows the box outward, w is the band width.
  function band(x0, y0, x1, y1, e, w, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x0 - e, y0 - e, x1 - x0 + e * 2, w);
    ctx.fillRect(x0 - e, y1 + e - w, x1 - x0 + e * 2, w);
    ctx.fillRect(x0 - e, y0 - e + w, w, y1 - y0 + e * 2 - w * 2);
    ctx.fillRect(x1 + e - w, y0 - e + w, w, y1 - y0 + e * 2 - w * 2);
  }

  function drawStone(r, c, holy, p) {
    var cx = PAD + c * CELL + CELL / 2, cy = PAD + r * CELL + CELL / 2, g;
    if (holy) {
      g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 18);
      g.addColorStop(0, 'rgba(255,224,140,' + (0.32 + 0.16 * p).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,224,140,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - 18, cy - 18, 36, 36);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(cx - 6, cy + 6, 13, 3);
    ctx.fillStyle = holy ? '#3f392a' : '#33313a';
    ctx.fillRect(cx - 7, cy - 7, 14, 14);
    ctx.fillStyle = holy ? '#cfc4a6' : '#807c88';
    ctx.fillRect(cx - 6, cy - 6, 12, 12);
    ctx.fillStyle = holy ? '#f4eddb' : '#9d99a6';
    ctx.fillRect(cx - 6, cy - 6, 12, 2);
    ctx.fillRect(cx - 6, cy - 4, 2, 10);
    ctx.fillStyle = holy ? '#9d9177' : '#5a5664';
    ctx.fillRect(cx - 6, cy + 4, 12, 2);
    ctx.fillRect(cx + 4, cy - 4, 2, 8);
    ctx.fillStyle = holy ? '#d9b46a' : '#a6a1b0';
    ctx.fillRect(cx - 1, cy - 4, 2, 8);
    ctx.fillRect(cx - 3, cy - 3, 6, 2);
    if (holy) {
      ctx.fillStyle = '#fffdf2';
      ctx.fillRect(cx - 5, cy - 5, 2, 1);
    } else {
      ctx.fillStyle = '#3b3842';
      ctx.fillRect(cx + 2, cy - 2, 1, 4);
      ctx.fillRect(cx + 3, cy + 2, 2, 1);
    }
  }

  function draw(t) {
    var i, r, c, s, p, X, Y;
    ctx.fillStyle = '#0d0b12';
    ctx.fillRect(0, 0, W, W);

    for (r = 0; r < N; r++) {
      for (c = 0; c < N; c++) {
        ctx.fillStyle = (r + c) % 2 ? '#223320' : '#1f2e1d';
        ctx.fillRect(PAD + c * CELL, PAD + r * CELL, CELL, CELL);
      }
    }
    for (i = 0; i < specks.length; i++) {
      s = specks[i];
      ctx.fillStyle = s.c;
      ctx.fillRect(s.x, s.y, s.w, s.h);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (i = 1; i < N; i++) {
      ctx.fillRect(PAD + i * CELL, PAD, 1, N * CELL);
      ctx.fillRect(PAD, PAD + i * CELL, N * CELL, 1);
    }
    ctx.fillStyle = '#0a0810';
    ctx.fillRect(PAD - 2, PAD - 2, N * CELL + 4, 2);
    ctx.fillRect(PAD - 2, W - PAD, N * CELL + 4, 2);
    ctx.fillRect(PAD - 2, PAD, 2, N * CELL);
    ctx.fillRect(W - PAD, PAD, 2, N * CELL);

    if (hover && !pending && !occ[hover.r][hover.c]) {
      X = PAD + hover.c * CELL;
      Y = PAD + hover.r * CELL;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(X, Y, CELL, CELL);
      ctx.fillStyle = 'rgba(255,255,255,0.20)';
      ctx.fillRect(X, Y, CELL, 1);
      ctx.fillRect(X, Y + CELL - 1, CELL, 1);
      ctx.fillRect(X, Y + 1, 1, CELL - 2);
      ctx.fillRect(X + CELL - 1, Y + 1, 1, CELL - 2);
    }

    for (i = 0; i < sancs.length; i++) {
      s = rectOf(sancs[i].a, sancs[i].b);
      p = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.1);
      ctx.fillStyle = 'rgba(240,196,92,' + (0.07 + 0.035 * p).toFixed(3) + ')';
      ctx.fillRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
      fillZone(s, '255,236,170', 0.03 + 0.015 * p);
      band(s.x0, s.y0, s.x1, s.y1, 5, 3, 'rgba(255,205,100,' + (0.10 + 0.07 * p).toFixed(3) + ')');
      band(s.x0, s.y0, s.x1, s.y1, 2, 2, 'rgba(255,215,120,' + (0.24 + 0.14 * p).toFixed(3) + ')');
      band(s.x0, s.y0, s.x1, s.y1, 0, 2, 'rgba(247,220,146,' + (0.84 + 0.16 * p).toFixed(3) + ')');
    }

    if (falsePair) {
      s = rectOf(falsePair.a, falsePair.b);
      p = 0.5 + 0.5 * Math.sin(t * 1.5);
      ctx.fillStyle = 'rgba(150,142,170,' + (0.05 + 0.02 * p).toFixed(3) + ')';
      ctx.fillRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
      fillZone(s, '160,152,180', 0.025 + 0.01 * p);
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(176,168,194,' + (0.34 + 0.10 * p).toFixed(3) + ')';
      ctx.strokeRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
      ctx.restore();
    }

    if (pending && hover && !(hover.r === pending.r && hover.c === pending.c) && !occ[hover.r][hover.c]) {
      s = rectOf(pending, hover);
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 2;
      ctx.fillStyle = check(pending, hover) ? 'rgba(150,142,170,0.05)' : 'rgba(240,196,92,0.08)';
      ctx.strokeStyle = check(pending, hover) ? 'rgba(176,168,194,0.55)' : 'rgba(247,220,146,0.72)';
      ctx.fillRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
      ctx.strokeRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
      ctx.restore();
    }

    for (i = 0; i < sancs.length; i++) {
      p = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.1);
      drawStone(sancs[i].a.r, sancs[i].a.c, true, p);
      drawStone(sancs[i].b.r, sancs[i].b.c, true, p);
    }
    if (falsePair) {
      drawStone(falsePair.a.r, falsePair.a.c, false, 0);
      drawStone(falsePair.b.r, falsePair.b.c, false, 0);
    }
    if (pending) {
      p = 0.5 + 0.5 * Math.sin(t * 3);
      X = PAD + pending.c * CELL;
      Y = PAD + pending.r * CELL;
      ctx.fillStyle = 'rgba(247,220,146,' + (0.55 + 0.45 * p).toFixed(3) + ')';
      ctx.fillRect(X + 2, Y + 2, 6, 2);
      ctx.fillRect(X + 2, Y + 2, 2, 6);
      ctx.fillRect(X + CELL - 8, Y + 2, 6, 2);
      ctx.fillRect(X + CELL - 4, Y + 2, 2, 6);
      ctx.fillRect(X + 2, Y + CELL - 4, 6, 2);
      ctx.fillRect(X + 2, Y + CELL - 8, 2, 6);
      ctx.fillRect(X + CELL - 8, Y + CELL - 4, 6, 2);
      ctx.fillRect(X + CELL - 4, Y + CELL - 8, 2, 6);
      drawStone(pending.r, pending.c, true, p);
    }
  }

  var raf = 0, onScreen = true;

  function loop(now) {
    raf = 0;
    draw(now / 1000);
    if (!reduce && onScreen && !document.hidden) raf = window.requestAnimationFrame(loop);
  }

  function wake() {
    if (reduce) {
      draw(0);
      return;
    }
    if (!raf && onScreen) raf = window.requestAnimationFrame(loop);
  }

  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      if (onScreen) wake();
    }, { threshold: 0.05 }).observe(canvas);
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) wake();
  });

  function setHint() {
    var h = HINT, why, dr, dc;
    if (pending) {
      if (hover && !(hover.r === pending.r && hover.c === pending.c) && !occ[hover.r][hover.c]) {
        why = check(pending, hover);
        dr = Math.abs(hover.r - pending.r);
        dc = Math.abs(hover.c - pending.c);
        if (!why) h = 'This pair is ' + dc * BLOCK + ' by ' + dr * BLOCK + ' blocks. Click to place the second Holy Stone.';
        else if (why === 'line') h = 'Same row or column: not opposite corners. Click another cell.';
        else h = 'A side would be ' + Math.max(dr, dc) * BLOCK + ' blocks. That is over the 64-block limit.';
      } else {
        h = 'Click a cell on the other side to place the second Holy Stone.';
      }
    } else if (sancs.length >= MAXSANCT) {
      h = 'The map is full. Press Reset to clear it and try again.';
    } else if (falsePair) {
      h = 'Not holy ground. Click a cell to start a new pair.';
    }
    hint.textContent = h;
  }

  function relabel() {
    var r, c, b, s;
    for (r = 0; r < N; r++) {
      for (c = 0; c < N; c++) {
        b = btns[r][c];
        s = 'Row ' + (r + 1) + ', column ' + (c + 1);
        if (occ[r][c]) s += ', Holy Stone';
        else if (pending && pending.r === r && pending.c === c) s += ', first Holy Stone';
        else if (isFalseStone(r, c)) s += ', false Holy Stone';
        b.setAttribute('aria-label', s);
      }
    }
  }

  function refresh() {
    countEl.textContent = 'Sanctuaries: ' + sancs.length + ' of ' + MAXSANCT;
    resetBtn.disabled = sancs.length === 0 && !pending && !falsePair;
    setHint();
    relabel();
    wake();
  }

  function click(r, c) {
    var why, a, dr, dc, msg;
    if (sancs.length >= MAXSANCT) {
      say.textContent = 'You already have five sanctuaries, the most you can have. Press Reset to start again.';
      return;
    }
    if (occ[r][c]) {
      say.textContent = 'A Holy Stone already stands there. Click an empty cell.';
      return;
    }
    if (!pending) {
      falsePair = null;
      pending = { r: r, c: c };
      say.textContent = 'First Holy Stone placed. Click a cell on the other side to place the second one.';
    } else {
      if (pending.r === r && pending.c === c) {
        say.textContent = 'The second Holy Stone needs its own cell. Click another cell.';
        return;
      }
      a = pending;
      pending = null;
      why = check(a, { r: r, c: c });
      dr = Math.abs(a.r - r);
      dc = Math.abs(a.c - c);
      if (!why) {
        sancs.push({ a: a, b: { r: r, c: c } });
        occ[a.r][a.c] = true;
        occ[r][c] = true;
        msg = 'This is holy ground: ' + dc * BLOCK + ' by ' + dr * BLOCK + ' blocks. Sanctuary ' + sancs.length + ' of ' + MAXSANCT + '.';
        if (sancs.length === MAXSANCT) msg += ' That is all five. Press Reset to start again.';
        say.textContent = msg;
      } else {
        falsePair = { a: a, b: { r: r, c: c } };
        if (why === 'line') {
          say.textContent = 'False sanctuary. The two stones share a row or a column, so they are not opposite corners. Click a cell to try again.';
        } else {
          say.textContent = 'False sanctuary. A side is ' + Math.max(dr, dc) * BLOCK + ' blocks. That is over the 64-block limit. Click a cell to try again.';
        }
      }
    }
    refresh();
  }

  function setHover(r, c) {
    if (hover && hover.r === r && hover.c === c) return;
    hover = { r: r, c: c };
    setHint();
    wake();
  }

  function clearHover(r, c) {
    if (!hover || hover.r !== r || hover.c !== c) return;
    hover = null;
    setHint();
    wake();
  }

  function reset() {
    var r, c;
    sancs = [];
    pending = null;
    falsePair = null;
    for (r = 0; r < N; r++) {
      for (c = 0; c < N; c++) occ[r][c] = false;
    }
    say.textContent = 'Click a grass cell to place the first Holy Stone.';
    refresh();
  }

  var frag = document.createDocumentFragment();
  for (var rr = 0; rr < N; rr++) {
    occ[rr] = [];
    btns[rr] = [];
    for (var cc = 0; cc < N; cc++) {
      occ[rr][cc] = false;
      (function (r, c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'sn-cell';
        b.tabIndex = r === 0 && c === 0 ? 0 : -1;
        b.setAttribute('data-r', r);
        b.setAttribute('data-c', c);
        b.addEventListener('click', function () { click(r, c); });
        b.addEventListener('pointerenter', function () { setHover(r, c); });
        b.addEventListener('pointerleave', function () { clearHover(r, c); });
        b.addEventListener('focus', function () { setHover(r, c); });
        b.addEventListener('blur', function () { clearHover(r, c); });
        btns[r][c] = b;
        frag.appendChild(b);
      })(rr, cc);
    }
  }
  grid.appendChild(frag);

  grid.addEventListener('keydown', function (e) {
    var b = e.target, r, c, nr, nc, nb;
    if (!b || b.className !== 'sn-cell') return;
    r = +b.getAttribute('data-r');
    c = +b.getAttribute('data-c');
    nr = r;
    nc = c;
    if (e.key === 'ArrowLeft') nc = c - 1;
    else if (e.key === 'ArrowRight') nc = c + 1;
    else if (e.key === 'ArrowUp') nr = r - 1;
    else if (e.key === 'ArrowDown') nr = r + 1;
    else return;
    e.preventDefault();
    if (nr < 0 || nc < 0 || nr >= N || nc >= N) return;
    nb = btns[nr][nc];
    b.tabIndex = -1;
    nb.tabIndex = 0;
    nb.focus();
  });

  resetBtn.addEventListener('click', reset);

  relabel();
  setHint();
  wake();
})();