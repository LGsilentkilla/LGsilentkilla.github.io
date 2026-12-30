/* The Seal of the Pit scene on the World page.
   A sealed spawner holds sixteen creatures back. Click the lever to lift the
   seal, and all sixteen come out at once. Click it again to seal them in. */
(function () {
  'use strict';
  var demo = document.querySelector('.pt-demo');
  if (!demo) return;
  var canvas = demo.querySelector('.pt-map');
  var lever = demo.querySelector('.pt-lever');
  var say = demo.querySelector('.pt-say');
  var countEl = demo.querySelector('.pt-count');
  if (!canvas || !canvas.getContext || !lever || !say || !countEl) return;
  var ctx = canvas.getContext('2d');
  var W = 480, H = 270;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var IMG = {
    zombie: new Image(), skeleton: new Image(), possessed: new Image(), eyes: new Image(), seal: new Image()
  };
  IMG.zombie.src = '/images/mobs/zombie.png';
  IMG.skeleton.src = '/images/mobs/skeleton.png';
  IMG.possessed.src = '/images/mobs/the_possessed.png';
  IMG.eyes.src = '/images/mobs/the_possessed_eyes.png';
  IMG.seal.src = '/images/items/seal_of_the_pit.png';

  var LABEL_OFF = 'Lever, off. Sixteen creatures are held in the spawner. Press to lift the seal.';
  var LABEL_ON = 'Lever, on. Sixteen creatures are out. Press to seal the spawner again.';
  var SAY_OPEN = 'The seal breaks, and all sixteen creatures come out at once.';
  var SAY_SHUT = 'The spawner is off again. The seal holds sixteen creatures inside.';

  var OFF_ROT = -0.5, ON_ROT = 2.15;
  var OUT_TRAVEL = 0.5, IN_TRAVEL = 0.4;
  var OUT_DUR = 0.62, IN_DUR = 0.48, SEAL_AT = 0.26;

  // One floor spot and one look for each of the sixteen creatures.
  var CREW = [
    { k: 'skeleton', x: 34, y: 134, yaw: 0.4 },
    { k: 'possessed', x: 88, y: 124, yaw: 0.25 },
    { k: 'zombie', x: 150, y: 138, yaw: 0.1 },
    { k: 'possessed', x: 330, y: 130, yaw: -0.25 },
    { k: 'skeleton', x: 392, y: 138, yaw: -0.4 },
    { k: 'zombie', x: 446, y: 126, yaw: -0.3 },
    { k: 'zombie', x: 44, y: 188, yaw: 0.45 },
    { k: 'skeleton', x: 104, y: 180, yaw: 0.3 },
    { k: 'possessed', x: 160, y: 198, yaw: 0.15 },
    { k: 'skeleton', x: 326, y: 192, yaw: -0.3 },
    { k: 'zombie', x: 386, y: 184, yaw: -0.35 },
    { k: 'possessed', x: 440, y: 194, yaw: -0.45 },
    { k: 'possessed', x: 100, y: 238, yaw: 0.2 },
    { k: 'zombie', x: 182, y: 246, yaw: 0.05 },
    { k: 'skeleton', x: 300, y: 244, yaw: -0.1 },
    { k: 'zombie', x: 378, y: 236, yaw: -0.2 }
  ];
  var N = CREW.length;
  var DOUT = [], DIN = [], i;
  for (i = 0; i < N; i++) {
    CREW[i].sx = 220 + (i % 4) * 13;
    CREW[i].sy = 156 + Math.floor(i / 4) * 8;
    CREW[i].z = 0.34 + (CREW[i].y - 120) * 0.0019;
    CREW[i].leap = 10 + (i % 4) * 5;
    DOUT.push(((i * 5) % 4) * 0.022 + Math.floor(i / 4) * 0.012);
    DIN.push(((N - 1 - i) * 3 % 4) * 0.015 + (i % 3) * 0.01);
  }

  var state = 'sealed';
  var phaseT = 0, ambT = 0, leverRot = OFF_ROT, heldShown = N;
  var shards = [], rings = [];

  function hash(a, b, c) {
    var h = Math.imul(a + 3, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c + 11, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Embers that drift up from the pit floor.
  var embers = [];
  for (i = 0; i < 14; i++) {
    embers.push({
      x: 20 + hash(i, 1, 2) * 440,
      sp: 9 + hash(i, 2, 3) * 13,
      off: hash(i, 3, 4) * 300,
      amp: 5 + hash(i, 4, 5) * 10,
      ph: hash(i, 5, 6) * 6.283,
      v: i % 4 === 0
    });
  }

  function poly(pts) {
    var k;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.closePath();
    ctx.fill();
  }

  function sq(x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  }

  // The room, the lever plate, and the torch bracket never change, so draw them once.
  function bakeBg() {
    var cv = document.createElement('canvas'), g, r, col, x, y, y0, y1, xa, xb, x0, x1, ry, bx;
    cv.width = W;
    cv.height = H;
    g = cv.getContext('2d');
    g.fillStyle = '#0e0b14';
    g.fillRect(0, 0, W, H);

    // Wall bricks
    var tones = ['#1b1627', '#191523', '#1d1829', '#181421'];
    var bh = 11, bw = 36;
    for (ry = 0, r = 0; ry < 88; ry += bh, r++) {
      for (bx = r % 2 ? -bw / 2 : 0, col = 0; bx < W; bx += bw, col++) {
        x0 = Math.max(0, bx + 1);
        x1 = Math.min(W, bx + bw - 1);
        y0 = ry + 1;
        y1 = Math.min(88, ry + bh - 1);
        if (x1 <= x0 || y1 <= y0) continue;
        g.fillStyle = tones[Math.floor(hash(r, col, 9) * 4)];
        g.fillRect(x0, y0, x1 - x0, y1 - y0);
        g.fillStyle = 'rgba(255,255,255,0.025)';
        g.fillRect(x0, y0, x1 - x0, 1);
      }
    }

    // Dark alcove behind the seal
    g.fillStyle = '#0f0b18';
    g.fillRect(178, 0, 124, 88);
    g.fillStyle = '#08060d';
    g.fillRect(175, 0, 3, 88);
    g.fillRect(302, 0, 3, 88);
    g.fillStyle = 'rgba(255,255,255,0.04)';
    g.fillRect(179, 0, 1, 88);
    g.fillRect(301, 0, 1, 88);

    // Stone trim between wall and floor
    g.fillStyle = '#2a2435';
    g.fillRect(0, 88, W, 8);
    g.fillStyle = '#3d3550';
    g.fillRect(0, 88, W, 1);
    g.fillStyle = '#0d0a13';
    g.fillRect(0, 94, W, 2);
    g.fillStyle = '#171320';
    for (x = 0; x < W; x += 48) g.fillRect(x, 89, 1, 6);

    // Floor tiles in perspective
    g.fillStyle = '#15111e';
    g.fillRect(0, 96, W, H - 96);
    var rows = [96, 102, 110, 120, 132, 147, 165, 187, 213, 243, 270];
    var vx = 240, vy = 8;
    function fx(yy) { return (yy - vy) / (H - vy); }
    function px(yy, xb2) { return vx + (xb2 - vx) * fx(yy); }
    g.lineWidth = 1;
    g.strokeStyle = '#0e0b14';
    for (r = 0; r < rows.length - 1; r++) {
      y0 = rows[r];
      y1 = rows[r + 1];
      for (col = 0; col < 27; col++) {
        xa = -540 + col * 60;
        xb = xa + 60;
        g.beginPath();
        g.moveTo(px(y0, xa), y0);
        g.lineTo(px(y0, xb), y0);
        g.lineTo(px(y1, xb), y1);
        g.lineTo(px(y1, xa), y1);
        g.closePath();
        g.fillStyle = (r + col) % 2 ? '#251f32' : '#201a2b';
        g.fill();
        g.stroke();
      }
    }
    var gr = g.createLinearGradient(0, 96, 0, 172);
    gr.addColorStop(0, 'rgba(8,6,13,0.62)');
    gr.addColorStop(1, 'rgba(8,6,13,0)');
    g.fillStyle = gr;
    g.fillRect(0, 96, W, 80);

    // Floor cracks
    g.strokeStyle = 'rgba(6,5,10,0.55)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(128, 214);
    g.lineTo(142, 222);
    g.lineTo(136, 232);
    g.lineTo(154, 238);
    g.lineTo(150, 248);
    g.moveTo(352, 212);
    g.lineTo(344, 222);
    g.lineTo(360, 228);
    g.lineTo(356, 238);
    g.moveTo(250, 236);
    g.lineTo(262, 244);
    g.lineTo(256, 254);
    g.stroke();

    // A small skull and a bone on the left
    g.fillStyle = '#0d0b12';
    g.fillRect(64, 240, 14, 12);
    g.fillStyle = '#d8d0bc';
    g.fillRect(65, 241, 12, 8);
    g.fillRect(68, 249, 6, 2);
    g.fillStyle = '#a49b86';
    g.fillRect(74, 246, 3, 3);
    g.fillStyle = '#1a1620';
    g.fillRect(67, 244, 2, 2);
    g.fillRect(72, 244, 2, 2);
    g.fillStyle = '#0d0b12';
    g.fillRect(38, 252, 18, 6);
    g.fillStyle = '#cfc7b3';
    g.fillRect(39, 253, 16, 2);
    g.fillRect(39, 256, 16, 1);

    // Shadow under the spawner
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.beginPath();
    g.ellipse(246, 197, 56, 10, 0, 0, 6.283);
    g.fill();

    // Lever plate on the right wall
    g.fillStyle = '#0b0910';
    g.fillRect(369, 39, 34, 34);
    g.fillStyle = '#484252';
    g.fillRect(371, 41, 30, 30);
    for (r = 0; r < 14; r++) {
      x = 372 + Math.floor(hash(r, 1, 7) * 26);
      y = 42 + Math.floor(hash(r, 2, 7) * 26);
      g.fillStyle = r % 2 ? '#5a5466' : '#393443';
      g.fillRect(x, y, 3, 2);
    }
    g.fillStyle = '#655e75';
    g.fillRect(371, 41, 30, 2);
    g.fillStyle = '#2a2533';
    g.fillRect(371, 69, 30, 2);
    g.fillRect(399, 41, 2, 30);
    g.fillStyle = '#1c1826';
    g.fillRect(374, 45, 3, 3);
    g.fillRect(395, 45, 3, 3);
    g.fillRect(374, 64, 3, 3);
    g.fillRect(395, 64, 3, 3);

    // Torch bracket on the left wall
    g.fillStyle = '#0b0910';
    g.fillRect(59, 57, 12, 6);
    g.fillStyle = '#3a3542';
    g.fillRect(60, 58, 10, 2);
    g.fillStyle = '#0b0910';
    g.fillRect(62, 63, 6, 11);
    g.fillStyle = '#2a2632';
    g.fillRect(63, 63, 4, 10);
    g.fillRect(60, 70, 10, 4);
    return cv;
  }

  var bg = bakeBg();
  var vig = ctx.createRadialGradient(240, 150, 120, 240, 150, 300);
  vig.addColorStop(0, 'rgba(4,3,7,0)');
  vig.addColorStop(1, 'rgba(4,3,7,0.6)');

  function heatNow() {
    var h;
    if (state === 'sealed') return 1;
    if (state === 'open') return 0;
    if (state === 'opening') h = 1 - phaseT / 0.45;
    else h = (phaseT - 0.12) / 0.3;
    return h < 0 ? 0 : h > 1 ? 1 : h;
  }

  function sealAlpha() {
    var h;
    if (state === 'sealed') return 1;
    if (state === 'open') return 0;
    if (state === 'opening') return phaseT < 0.12 ? 1 - phaseT / 0.12 : 0;
    if (phaseT < SEAL_AT) return 0;
    h = (phaseT - SEAL_AT) / 0.2;
    return h > 1 ? 1 : h;
  }

  // 0 means held inside the spawner, 1 means standing on the floor.
  function prog(i2) {
    var k;
    if (state === 'sealed') return 0;
    if (state === 'open') return 1;
    if (state === 'opening') {
      k = (phaseT - DOUT[i2]) / OUT_TRAVEL;
      if (k <= 0) return 0;
      if (k >= 1) return 1;
      return 1 - Math.pow(1 - k, 3);
    }
    k = (phaseT - DIN[i2]) / IN_TRAVEL;
    if (k <= 0) return 1;
    if (k >= 1) return 0;
    return 1 - k * k * (3 - 2 * k);
  }

  function pos(i2, p) {
    var c = CREW[i2];
    return {
      x: c.sx + (c.x - c.sx) * p,
      y: c.sy + (c.y - c.sy) * p - Math.sin(Math.PI * p) * c.leap,
      sc: 0.2 + (c.z - 0.2) * p
    };
  }

  function heldNow() {
    var n = 0, k;
    if (state === 'sealed') return N;
    if (state === 'open') return 0;
    for (k = 0; k < N; k++) if (prog(k) < 0.5) n++;
    return n;
  }

  function setHeld(n) {
    if (n === heldShown) return;
    heldShown = n;
    countEl.textContent = 'Held inside: ' + n + ' of ' + N;
  }

  function addRing(x, y, dur, r0, r1, rgb) {
    rings.push({ x: x, y: y, t: 0, dur: dur, r0: r0, r1: r1, rgb: rgb });
  }

  function burst() {
    var cols = ['#f3d58f', '#d9b46a', '#fff3c4', '#b98d45'], k, ang, sp;
    for (k = 0; k < 28; k++) {
      ang = (k / 28) * 6.283 + Math.random() * 0.3;
      sp = 55 + Math.random() * 150;
      shards.push({
        x: 240 + Math.cos(ang) * 8, y: 76 + Math.sin(ang) * 8,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 45,
        t: 0, max: 0.45 + Math.random() * 0.3,
        s: 2 + Math.floor(Math.random() * 3), c: cols[k % 4]
      });
    }
    addRing(240, 150, 0.32, 8, 78, '255,225,150');
    addRing(240, 78, 0.26, 6, 52, '255,236,180');
  }

  // Use the 3D mob renderer from holymobs.js on the floor of this scene.
  function drawMob(c, x, y, yaw, sc, moving) {
    var m = window.HWM, tex = IMG[c.k], pose, model;
    if (!m || !tex || !tex.complete || !tex.naturalWidth) return;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 18 * sc, 5 * sc, 0, 0, 6.283);
    ctx.fill();
    if (c.k === 'zombie') {
      model = m.ZOM;
      pose = m.poseZombie(ambT, moving, false);
    } else if (c.k === 'skeleton') {
      model = m.SKEL;
      pose = m.poseSkeleton(ambT);
    } else {
      model = m.POSS;
      pose = m.posePossessed(ambT, moving);
    }
    ctx.imageSmoothingEnabled = false;
    m.draw(ctx, 4, model, pose, tex, c.k === 'possessed' ? IMG.eyes : null, x / 4, y / 4, yaw, sc, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }

  function drawCrewAt(i2, q, p, t) {
    var c = CREW[i2];
    var moving = p > 0.03 && p < 0.97;
    drawMob(c, q.x, q.y, c.yaw + (moving ? 0 : 0.06 * Math.sin(t * 1.1 + i2)), q.sc, moving);
  }

  function drawTorch(t) {
    var fl = 0.5 + 0.5 * Math.sin(t * 9) * Math.sin(t * 5.3 + 1);
    var g = ctx.createRadialGradient(65, 52, 4, 65, 52, 50);
    g.addColorStop(0, 'rgba(255,150,70,' + (0.18 + 0.07 * fl).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255,150,70,0)');
    ctx.fillStyle = g;
    ctx.fillRect(15, 2, 100, 100);
    var h = 9 + Math.round(fl * 3);
    sq(62, 57 - h, 6, h, '#ff7a2a');
    sq(63, 58 - h, 4, h - 2, '#ffb24a');
    sq(64, 59 - h, 2, h - 5, '#ffe28a');
    sq(63, 56 - h, 1, 2, '#ff5a1f');
    sq(67, 54 - h, 1, 2, '#ff5a1f');
  }

  function drawLever() {
    ctx.save();
    ctx.translate(386, 58);
    ctx.rotate(leverRot);
    sq(-4, -34, 8, 36, '#1b130c');
    sq(-3, -33, 6, 33, '#8a6a3f');
    sq(-3, -33, 2, 33, '#b58a55');
    sq(-5, -42, 10, 10, '#21170d');
    sq(-4, -41, 8, 8, '#c9a063');
    sq(-4, -41, 3, 2, '#f0d08c');
    ctx.restore();
    sq(383, 55, 6, 6, '#17121f');
    sq(384, 56, 2, 2, '#6a6478');
  }

  function strokeBar(x0, y0, x1, y1, dark, lite) {
    ctx.strokeStyle = dark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = lite;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }

  function drawCage(t) {
    var heat = heatNow(), k, c, x, y, fy, fx, gr, fk, s;

    // Floor light from the spawner fire
    if (heat > 0.01) {
      fk = 0.7 + 0.3 * Math.sin(t * 6.1) * Math.sin(t * 2.3);
      ctx.save();
      ctx.translate(240, 198);
      ctx.scale(1, 0.28);
      gr = ctx.createRadialGradient(0, 0, 4, 0, 0, 80);
      gr.addColorStop(0, 'rgba(255,130,60,' + (0.22 * heat * fk).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(255,130,60,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(-80, -80, 160, 160);
      ctx.restore();
    }

    // Right face
    ctx.fillStyle = '#1b1725';
    poly([[282, 112], [294, 100], [292, 184], [282, 196]]);
    if (heat > 0.01) {
      ctx.fillStyle = 'rgba(255,120,50,' + (0.09 * heat).toFixed(3) + ')';
      poly([[282, 112], [294, 100], [292, 184], [282, 196]]);
    }
    for (k = 0; k < 3; k++) {
      s = 0.3 + k * 0.25;
      strokeBar(282, 112 + 84 * s, 293, 100 + 84 * s, '#0b0910', '#343040');
    }
    for (k = 0; k < 2; k++) {
      s = 0.34 + k * 0.33;
      strokeBar(282 + 12 * s, 112 - 12 * s, 282 + 11 * s, 196 - 12 * s, '#0b0910', '#343040');
    }

    // Top face
    ctx.fillStyle = '#2f2a3a';
    poly([[198, 112], [210, 100], [294, 100], [282, 112]]);
    if (heat > 0.01) {
      ctx.fillStyle = 'rgba(255,140,70,' + (0.10 * heat).toFixed(3) + ')';
      poly([[198, 112], [210, 100], [294, 100], [282, 112]]);
    }
    for (k = 0; k < 5; k++) {
      s = 0.14 + k * 0.18;
      strokeBar(198 + 84 * s, 112, 210 + 84 * s, 100, '#0b0910', '#55506a');
    }
    for (k = 0; k < 2; k++) {
      s = 0.4 + k * 0.35;
      strokeBar(198 + 12 * s, 112 - 12 * s, 282 + 12 * s, 112 - 12 * s, '#0b0910', '#55506a');
    }

    // Front face
    ctx.fillStyle = '#14111c';
    ctx.fillRect(198, 112, 84, 84);
    ctx.fillStyle = '#0d0a13';
    ctx.fillRect(206, 121, 68, 67);

    if (heat > 0.01) {
      fk = 0.75 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 0.7);
      gr = ctx.createRadialGradient(240, 164, 4, 240, 164, 46);
      gr.addColorStop(0, 'rgba(255,176,80,' + (0.95 * heat * fk).toFixed(3) + ')');
      gr.addColorStop(0.45, 'rgba(206,70,42,' + (0.72 * heat).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(40,12,26,' + (0.5 * heat).toFixed(3) + ')');
      ctx.fillStyle = gr;
      ctx.fillRect(206, 121, 68, 67);
      for (k = 0; k < 7; k++) {
        fy = 188 - ((t * (26 + k * 4) + k * 23) % 62);
        fx = 214 + ((k * 9.3 + Math.sin(t * 3 + k) * 4) % 52);
        ctx.fillStyle = k % 2 ? 'rgba(255,214,120,' + (0.7 * heat).toFixed(3) + ')' : 'rgba(255,130,60,' + (0.75 * heat).toFixed(3) + ')';
        ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
      }
    }

    // The held creatures crowd the window while the seal is whole
    if (state === 'sealed') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(206, 121, 68, 67);
      ctx.clip();
      for (k = 0; k < N; k++) {
        c = CREW[k];
        x = c.sx + Math.sin(t * 2.2 + k * 1.3) * 1.5;
        y = c.sy + Math.round(Math.sin(t * 3 + k));
        drawMob(c, x, y, c.yaw + 0.35 * Math.sin(t * 1.4 + k * 0.8), 0.2, false);
      }
      ctx.restore();
    }

    if (state === 'opening' && phaseT < 0.2) {
      ctx.fillStyle = 'rgba(255,232,176,' + (0.8 * (1 - phaseT / 0.2)).toFixed(3) + ')';
      ctx.fillRect(206, 121, 68, 67);
    }

    // Front bars
    for (k = 0; k < 6; k++) {
      x = 202 + k * 15;
      sq(x, 112, 4, 84, '#0b0910');
      sq(x, 112, 1, 84, '#4c4659');
    }
    sq(198, 138, 84, 4, '#0b0910');
    sq(198, 138, 84, 1, '#4c4659');
    sq(198, 168, 84, 4, '#0b0910');
    sq(198, 168, 84, 1, '#4c4659');

    // Frame and outlines
    sq(198, 112, 84, 3, '#0b0910');
    sq(198, 193, 84, 3, '#0b0910');
    sq(198, 112, 3, 84, '#0b0910');
    sq(279, 112, 3, 84, '#0b0910');
    sq(201, 115, 78, 1, '#3c3649');
    sq(201, 115, 1, 78, '#3c3649');
    ctx.strokeStyle = '#07060b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(198, 112);
    ctx.lineTo(210, 100);
    ctx.lineTo(294, 100);
    ctx.lineTo(294, 184);
    ctx.lineTo(282, 196);
    ctx.lineTo(198, 196);
    ctx.closePath();
    ctx.moveTo(282, 112);
    ctx.lineTo(294, 100);
    ctx.moveTo(282, 112);
    ctx.lineTo(282, 196);
    ctx.stroke();
  }

  function drawSeal(t, a) {
    var cx = 240, cy = Math.round(72 + 3 * Math.sin(t * 1.7));
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.4), k, ang, sx, sy, g;
    ctx.save();
    ctx.globalAlpha = a;
    g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 40);
    g.addColorStop(0, 'rgba(255,214,120,' + (0.40 + 0.18 * pulse).toFixed(3) + ')');
    g.addColorStop(0.55, 'rgba(255,190,90,' + (0.15 + 0.07 * pulse).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 42, cy - 42, 84, 84);
    ctx.fillStyle = 'rgba(247,220,146,' + (0.22 + 0.14 * pulse).toFixed(3) + ')';
    ctx.fillRect(cx - 10, cy + 18, 2, 14);
    ctx.fillRect(cx - 1, cy + 20, 2, 16);
    ctx.fillRect(cx + 8, cy + 18, 2, 14);
    if (IMG.seal.complete && IMG.seal.naturalWidth) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(IMG.seal, cx - 20, cy - 20, 40, 40);
    } else {
      ctx.fillStyle = '#d9b46a';
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, 6.283);
      ctx.fill();
    }
    for (k = 0; k < 2; k++) {
      ang = t * 1.5 + k * 3.1416;
      sx = Math.round(cx + Math.cos(ang) * 27);
      sy = Math.round(cy + Math.sin(ang) * 15);
      sq(sx - 1, sy - 3, 2, 6, '#fff3c4');
      sq(sx - 3, sy - 1, 6, 2, '#fff3c4');
    }
    ctx.restore();
  }

  function drawShards() {
    var k, sh, a;
    for (k = 0; k < shards.length; k++) {
      sh = shards[k];
      a = 1 - sh.t / sh.max;
      ctx.globalAlpha = a;
      sq(Math.round(sh.x - sh.s / 2), Math.round(sh.y - sh.s / 2), sh.s, sh.s, sh.c);
    }
    ctx.globalAlpha = 1;
  }

  function drawRings() {
    var k, r, w, a;
    for (k = 0; k < rings.length; k++) {
      r = rings[k];
      w = r.t / r.dur;
      a = Math.pow(1 - w, 1.6);
      ctx.strokeStyle = 'rgba(' + r.rgb + ',' + (a * 0.85).toFixed(3) + ')';
      ctx.lineWidth = 1 + 3 * (1 - w);
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * w, 0, 6.283);
      ctx.stroke();
    }
  }

  function drawEmbers(t) {
    var k, e, life, x, y, a;
    for (k = 0; k < embers.length; k++) {
      e = embers[k];
      life = ((t * e.sp + e.off) % 300) / 300;
      y = 276 - life * 300;
      if (y < 96) continue;
      x = e.x + Math.sin(t * 0.7 + e.ph) * e.amp;
      a = Math.sin(Math.PI * life) * 0.6;
      ctx.fillStyle = e.v ? 'rgba(186,116,250,' + a.toFixed(3) + ')' : 'rgba(255,150,80,' + a.toFixed(3) + ')';
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
  }

  function draw() {
    var t = ambT, k, p, q, sa;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bg, 0, 0);
    drawTorch(t);
    ctx.strokeStyle = 'rgba(217,180,106,' + (0.13 + 0.09 * Math.sin(t * 2.6)).toFixed(3) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(386, 55, 31, 0, 6.283);
    ctx.stroke();
    drawLever();
    if (state !== 'sealed') {
      for (k = 0; k < N; k++) {
        p = prog(k);
        q = pos(k, p);
        if (q.y <= 198) drawCrewAt(k, q, p, t);
      }
    }
    drawCage(t);
    sa = sealAlpha();
    if (sa > 0.01) drawSeal(t, sa);
    drawShards();
    if (state !== 'sealed') {
      for (k = 0; k < N; k++) {
        p = prog(k);
        q = pos(k, p);
        if (q.y > 198) drawCrewAt(k, q, p, t);
      }
    }
    drawRings();
    drawEmbers(t);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  var raf = 0, last = 0, acc = 0, onScreen = true;

  function step(dt) {
    var before, k, sh, target;
    ambT += dt;
    if (state === 'opening') {
      phaseT += dt;
      if (phaseT >= OUT_DUR) {
        state = 'open';
        phaseT = 0;
        say.textContent = SAY_OPEN;
      }
    } else if (state === 'closing') {
      before = phaseT;
      phaseT += dt;
      if (before < SEAL_AT && phaseT >= SEAL_AT) addRing(240, 78, 0.34, 8, 48, '247,220,146');
      if (phaseT >= IN_DUR) {
        state = 'sealed';
        phaseT = 0;
        say.textContent = SAY_SHUT;
      }
    }
    target = state === 'opening' || state === 'open' ? ON_ROT : OFF_ROT;
    leverRot += (target - leverRot) * Math.min(1, dt * 16);
    if (Math.abs(target - leverRot) < 0.002) leverRot = target;
    for (k = shards.length - 1; k >= 0; k--) {
      sh = shards[k];
      sh.t += dt;
      if (sh.t >= sh.max) {
        shards.splice(k, 1);
        continue;
      }
      sh.vy += 230 * dt;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
    }
    for (k = rings.length - 1; k >= 0; k--) {
      rings[k].t += dt;
      if (rings[k].t >= rings[k].dur) rings.splice(k, 1);
    }
    setHeld(heldNow());
  }

  function tick(now) {
    var t = now / 1000, dt;
    raf = 0;
    dt = last ? t - last : 0.016;
    last = t;
    if (dt > 0.06) dt = 0.06;
    acc += dt;
    if (acc >= 0.03) {
      step(acc);
      draw();
      acc = 0;
    }
    if (!reduce && onScreen && !document.hidden) raf = window.requestAnimationFrame(tick);
  }

  function wake() {
    if (reduce) {
      draw();
      return;
    }
    if (!raf && onScreen) {
      last = 0;
      acc = 0;
      raf = window.requestAnimationFrame(tick);
    }
  }

  function toggle() {
    if (state === 'sealed') {
      if (reduce) {
        state = 'open';
        phaseT = 0;
        leverRot = ON_ROT;
      } else {
        state = 'opening';
        phaseT = 0;
        burst();
      }
      lever.setAttribute('aria-label', LABEL_ON);
      say.textContent = SAY_OPEN;
      setHeld(reduce ? 0 : heldNow());
      if (reduce) draw();
    } else if (state === 'open') {
      if (reduce) {
        state = 'sealed';
        phaseT = 0;
        leverRot = OFF_ROT;
      } else {
        state = 'closing';
        phaseT = 0;
      }
      lever.setAttribute('aria-label', LABEL_OFF);
      say.textContent = SAY_SHUT;
      setHeld(reduce ? N : heldNow());
      if (reduce) draw();
    } else {
      say.textContent = state === 'opening' ? 'Wait for the seal to break.' : 'Wait for the spawner to close.';
    }
  }

  lever.addEventListener('click', toggle);

  var keys = ['zombie', 'skeleton', 'possessed', 'eyes', 'seal'];
  for (i = 0; i < keys.length; i++) IMG[keys[i]].onload = wake;

  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      if (onScreen) wake();
    }, { threshold: 0.05 }).observe(canvas);
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) wake();
  });

  wake();
})();