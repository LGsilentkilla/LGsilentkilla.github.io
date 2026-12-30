(function () {
  'use strict';
  /* ---------- Mob models: boxes on the real 64x64 (or 64x32) skin layout ----------
     Model space: y up, feet on y = 0, the face looks toward +z. */

  var POSS = [
    { name: 'body', pivot: [0, 12, 0], parent: null, boxes: [
      { min: [-4, 12, -3], size: [8, 12, 6], uv: [16, 20] },
      { min: [-4, 4, -3], size: [8, 20, 6], uv: [0, 38], inf: 0.06 }
    ] },
    { name: 'head', pivot: [0, 24, 0], parent: 'body', boxes: [
      { min: [-4, 24, -4], size: [8, 10, 8], uv: [0, 0] },
      { min: [-1, 23, 4], size: [2, 4, 2], uv: [24, 0] }
    ] },
    { name: 'armR', pivot: [-5, 22, 0], parent: 'body', boxes: [
      { min: [-8, 12, -2], size: [4, 12, 4], uv: [44, 22] },
      { min: [-8.5, 14, -2.5], size: [5, 2, 5], uv: [28, 38] },
      { min: [-6.5, 8, -0.5], size: [1, 6, 1], uv: [28, 45] }
    ] },
    { name: 'armL', pivot: [5, 22, 0], parent: 'body', boxes: [
      { min: [4, 12, -2], size: [4, 12, 4], uv: [44, 22] },
      { min: [3.5, 14, -2.5], size: [5, 2, 5], uv: [28, 38] },
      { min: [5.5, 8, -0.5], size: [1, 6, 1], uv: [28, 45] }
    ] },
    { name: 'legR', pivot: [-2, 12, 0], parent: null, boxes: [
      { min: [-4, 0, -2], size: [4, 12, 4], uv: [0, 22] }
    ] },
    { name: 'legL', pivot: [2, 12, 0], parent: null, boxes: [
      { min: [0, 0, -2], size: [4, 12, 4], uv: [0, 22] }
    ] }
  ];

  var ZOM = [
    { name: 'body', pivot: [0, 12, 0], parent: null, boxes: [
      { min: [-4, 12, -2], size: [8, 12, 4], uv: [16, 16] }
    ] },
    { name: 'head', pivot: [0, 24, 0], parent: 'body', boxes: [
      { min: [-4, 24, -4], size: [8, 8, 8], uv: [0, 0] }
    ] },
    { name: 'armR', pivot: [-5, 22, 0], parent: 'body', boxes: [
      { min: [-8, 12, -2], size: [4, 12, 4], uv: [40, 16] }
    ] },
    { name: 'armL', pivot: [5, 22, 0], parent: 'body', boxes: [
      { min: [4, 12, -2], size: [4, 12, 4], uv: [40, 16] }
    ] },
    { name: 'legR', pivot: [-2, 12, 0], parent: null, boxes: [
      { min: [-4, 0, -2], size: [4, 12, 4], uv: [0, 16] }
    ] },
    { name: 'legL', pivot: [2, 12, 0], parent: null, boxes: [
      { min: [0, 0, -2], size: [4, 12, 4], uv: [0, 16] }
    ] }
  ];

  var SKEL = [
    { name: 'body', pivot: [0, 12, 0], parent: null, boxes: [
      { min: [-4, 12, -2], size: [8, 12, 4], uv: [16, 16] }
    ] },
    { name: 'head', pivot: [0, 24, 0], parent: 'body', boxes: [
      { min: [-4, 24, -4], size: [8, 8, 8], uv: [0, 0] }
    ] },
    { name: 'armR', pivot: [-5, 22, 0], parent: 'body', boxes: [
      { min: [-6, 12, -1], size: [2, 12, 2], uv: [40, 16] }
    ] },
    { name: 'armL', pivot: [5, 22, 0], parent: 'body', boxes: [
      { min: [4, 12, -1], size: [2, 12, 2], uv: [40, 16] }
    ] },
    { name: 'legR', pivot: [-2, 12, 0], parent: null, boxes: [
      { min: [-3, 0, -1], size: [2, 12, 2], uv: [0, 16] }
    ] },
    { name: 'legL', pivot: [2, 12, 0], parent: null, boxes: [
      { min: [1, 0, -1], size: [2, 12, 2], uv: [0, 16] }
    ] }
  ];

  var VIL = [
    { name: 'body', pivot: [0, 12, 0], parent: null, boxes: [
      { min: [-4, 12, -3], size: [8, 12, 6], uv: [16, 20] },
      { min: [-4, 4, -3], size: [8, 20, 6], uv: [0, 38], inf: 0.06 }
    ] },
    { name: 'head', pivot: [0, 24, 0], parent: 'body', boxes: [
      { min: [-4, 24, -4], size: [8, 10, 8], uv: [0, 0] },
      { min: [-1, 23, 4], size: [2, 4, 2], uv: [24, 0] }
    ] },
    { name: 'armR', pivot: [-5, 22, 0], parent: 'body', boxes: [
      { min: [-8, 12, -2], size: [4, 12, 4], uv: [44, 22] }
    ] },
    { name: 'armL', pivot: [5, 22, 0], parent: 'body', boxes: [
      { min: [4, 12, -2], size: [4, 12, 4], uv: [44, 22] }
    ] },
    { name: 'legR', pivot: [-2, 12, 0], parent: null, boxes: [
      { min: [-4, 0, -2], size: [4, 12, 4], uv: [0, 22] }
    ] },
    { name: 'legL', pivot: [2, 12, 0], parent: null, boxes: [
      { min: [0, 0, -2], size: [4, 12, 4], uv: [0, 22] }
    ] }
  ];

  function mul3(A, B) {
    var C = new Array(9);
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        C[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
      }
    }
    return C;
  }

  function mulV(A, v) {
    return [
      A[0] * v[0] + A[1] * v[1] + A[2] * v[2],
      A[3] * v[0] + A[4] * v[1] + A[5] * v[2],
      A[6] * v[0] + A[7] * v[1] + A[8] * v[2]
    ];
  }

  function rotM(rx, ry, rz) {
    var cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    var X = [1, 0, 0, 0, cx, -sx, 0, sx, cx];
    var Y = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
    var Z = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
    return mul3(mul3(Y, X), Z);
  }

  /* the six textured faces of a box in the standard Minecraft UV layout */
  function faces(b) {
    if (b._f) return b._f;
    var u = b.uv[0], v = b.uv[1];
    var w0 = b.size[0], h0 = b.size[1], d0 = b.size[2];
    var inf = b.inf || 0;
    var x0 = b.min[0] - inf, y0 = b.min[1] - inf, z0 = b.min[2] - inf;
    var x1 = x0 + w0 + 2 * inf, y1 = y0 + h0 + 2 * inf, z1 = z0 + d0 + 2 * inf;
    b._f = [
      { n: [0, 0, 1], k: 0, p: [[x0, y1, z1], [x1, y1, z1], [x0, y0, z1]], t: [u + d0, v + d0, w0, h0] },
      { n: [0, 0, -1], k: 0.1, p: [[x1, y1, z0], [x0, y1, z0], [x1, y0, z0]], t: [u + w0 + 2 * d0, v + d0, w0, h0] },
      { n: [1, 0, 0], k: 0.14, p: [[x1, y1, z1], [x1, y1, z0], [x1, y0, z1]], t: [u, v + d0, d0, h0] },
      { n: [-1, 0, 0], k: 0.14, p: [[x0, y1, z0], [x0, y1, z1], [x0, y0, z0]], t: [u + d0 + w0, v + d0, d0, h0] },
      { n: [0, 1, 0], k: 0, p: [[x0, y1, z0], [x1, y1, z0], [x0, y1, z1]], t: [u + d0, v, w0, d0] },
      { n: [0, -1, 0], k: 0.35, p: [[x0, y0, z1], [x1, y0, z1], [x0, y0, z0]], t: [u + d0 + w0, v, w0, d0] }
    ];
    return b._f;
  }

  var TS = 1.02;
  var PITCH = 0.2, CP = Math.cos(PITCH), SP = Math.sin(PITCH);

  function drawFace(g, res, q) {
    var p0 = q.pts[0], p1 = q.pts[1], p2 = q.pts[2], t = q.t;
    var tx = t[0], ty = t[1], tw = t[2], th = t[3];
    if (tw <= 0 || th <= 0) return;
    var a = (p1[0] - p0[0]) / tw, b = (p1[1] - p0[1]) / tw;
    var c = (p2[0] - p0[0]) / th, d = (p2[1] - p0[1]) / th;
    var e = p0[0] - a * tx - c * ty, f = p0[1] - b * tx - d * ty;
    g.setTransform(res * a, res * b, res * c, res * d, res * e, res * f);
    g.drawImage(q.img, tx, ty, tw, th, tx, ty, tw, th);
    if (q.k) {
      g.fillStyle = 'rgba(0,0,0,' + q.k + ')';
      g.fillRect(tx, ty, tw, th);
    }
  }

  /* draw one mob from its real skin; (mx, my) is the spot under its feet in scene units */
  function drawMob(c, res, model, pose, tex, eyes, mx, my, yaw) {
    if (!tex || !tex.complete || !tex.naturalWidth) return;
    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var list = [], eyePts = null, eyeT = null, i, j, f, k;
    var base = [1, 0, 0, 0, 1, 0, 0, 0, 1], zero = [0, 0, 0], done = {};
    for (i = 0; i < model.length; i++) {
      var part = model[i];
      var par = part.parent ? done[part.parent] : { m: base, b: zero };
      var r = pose[part.name] || [0, 0, 0];
      var R = rotM(r[0], r[1], r[2]);
      var M = mul3(par.m, R), P = part.pivot, RP = mulV(R, P);
      var dd = mulV(par.m, [P[0] - RP[0], P[1] - RP[1], P[2] - RP[2]]);
      var tr = { m: M, b: [dd[0] + par.b[0], dd[1] + par.b[1], dd[2] + par.b[2]] };
      done[part.name] = tr;
      for (j = 0; j < part.boxes.length; j++) {
        var bf = faces(part.boxes[j]);
        for (f = 0; f < bf.length; f++) {
          var fc = bf[f];
          var n = mulV(tr.m, fc.n);
          var nz = -n[0] * sy + n[2] * cy;
          if (n[1] * SP + nz * CP <= 0.0001) continue;
          var pts = [], dep = 0;
          for (k = 0; k < 3; k++) {
            var L3 = mulV(tr.m, fc.p[k]);
            var X = L3[0] + tr.b[0], Y = L3[1] + tr.b[1], Z = L3[2] + tr.b[2];
            var xr = X * cy + Z * sy, zr = -X * sy + Z * cy;
            dep += Y * SP + zr * CP;
            pts.push([mx + xr * TS, my + (zr * SP - Y * CP) * TS]);
          }
          if (eyes && part.name === 'head' && fc.n[2] === 1) { eyePts = pts; eyeT = fc.t; }
          list.push({ pts: pts, t: fc.t, depth: dep / 3, img: tex, k: fc.k });
        }
      }
    }
    list.sort(function (a, b) { return a.depth - b.depth; });
    for (i = 0; i < list.length; i++) drawFace(c, res, list[i]);
    if (eyes && eyes.complete && eyes.naturalWidth && eyePts) drawFace(c, res, { pts: eyePts, t: eyeT, img: eyes, k: 0 });
    c.setTransform(res, 0, 0, res, 0, 0);
  }

  /* ---------- Poses ---------- */

  function posePossessed(t, moving) {
    var ph = t * 3.6, sw = moving ? Math.sin(ph) * 0.5 : Math.sin(t * 1.7) * 0.12;
    var jerk = Math.sin(t * 1.1) * Math.sin(t * 2.7);
    var k = jerk > 0.6 ? (jerk - 0.6) * 2.5 : 0;
    return {
      body: [0.2 + (moving ? Math.abs(Math.sin(ph)) * 0.04 : 0), 0, 0],
      head: [-0.18 + 0.05 * Math.sin(t * 2.3), 0.12 * Math.sin(t * 1.3) + k * 0.3, k * 0.4 * Math.sin(t * 9)],
      armR: [-1.18 + 0.1 * Math.sin(t * 3.2), 0, -0.06],
      armL: [-1.3 + 0.1 * Math.sin(t * 3.2 + 1.4), 0, 0.06],
      legR: [sw, 0, 0],
      legL: [-sw, 0, 0]
    };
  }

  function posePossessedBurst(t) {
    var sh = Math.sin(t * 26);
    return {
      body: [-0.12 + sh * 0.06, 0, 0],
      head: [-0.65 + sh * 0.18, 0, sh * 0.35],
      armR: [-0.35 + sh * 0.25, 0, -1.05 - sh * 0.2],
      armL: [-0.35 - sh * 0.25, 0, 1.05 + sh * 0.2],
      legR: [0.1, 0, -0.1],
      legL: [-0.1, 0, 0.1]
    };
  }

  function poseVillager(t) {
    return {
      body: [0, 0, 0],
      head: [0.03 * Math.sin(t * 1.4), 0.15 * Math.sin(t * 1.1), 0],
      armR: [-0.8, 0, 0.85],
      armL: [-0.8, 0, -0.85],
      legR: [0, 0, 0],
      legL: [0, 0, 0]
    };
  }

  function poseZombie(t, moving, shaking) {
    var sw = moving ? Math.sin(t * 3.0) * 0.5 : 0;
    var sh = shaking ? Math.sin(t * 30) : 0;
    return {
      body: [0.08, 0, sh * 0.06],
      head: [0.04 * Math.sin(t * 1.9), 0.1 * Math.sin(t * 1.2) + sh * 0.15, sh * 0.1],
      armR: [-1.32 + 0.08 * Math.sin(t * 2.1), 0, -0.05],
      armL: [-1.24 + 0.08 * Math.sin(t * 2.1 + 0.9), 0, 0.05],
      legR: [sw, 0, 0],
      legL: [-sw, 0, 0]
    };
  }

  function poseSkeleton(t) {
    var sway = Math.sin(t * 2.4);
    return {
      body: [0.04, 0, 0],
      head: [0.02 * Math.sin(t * 2), 0.12 * sway, 0.08 * Math.sin(t * 1.7)],
      armR: [-0.35, 0, -0.1],
      armL: [-0.25, 0, 0.1],
      legR: [0, 0, 0],
      legL: [0, 0, 0]
    };
  }

  window.HWM = {
    POSS: POSS, ZOM: ZOM, SKEL: SKEL, VIL: VIL,
    draw: drawMob,
    posePossessed: posePossessed, posePossessedBurst: posePossessedBurst,
    poseVillager: poseVillager, poseZombie: poseZombie, poseSkeleton: poseSkeleton
  };
})();
