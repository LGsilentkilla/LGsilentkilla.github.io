/* Rotating 3D view of the gallery creatures.
   The models come from the Maranatha mod. Click a gallery picture to swap it
   for the model. Drag to turn the model. Click the model to go back. */
(function (root) {
  'use strict';

  var MODELS = {
    'great-red-dragon': { gecko: true, geo: '/models/great-red-dragon.geo.json', tex: '/models/great-red-dragon.png', glow: '/models/great-red-dragon-glow.png', yaw: 220, pitch: 14 },
    'great-red-dragon-true-form': { gecko: true, geo: '/models/great-red-dragon-true-form.geo.json', tex: '/models/great-red-dragon-true-form.png', glow: '/models/great-red-dragon-true-form-glow.png', yaw: 203, pitch: 12 },
    'beast-from-the-earth': { gecko: true, geo: '/models/beast-from-the-earth.geo.json', tex: '/models/beast-from-the-earth.png', glow: '/models/beast-from-the-earth-glow.png', hide: ['left_flame', 'right_flame', 'baton'], yaw: 208, pitch: 10 },
    'man-of-sin-normal': { gecko: true, geo: '/models/man-of-sin.geo.json', tex: '/models/man-of-sin.png', glow: '/models/man-of-sin-glow.png', hide: ['wound'], hidePrefix: ['true_'], yaw: 152, pitch: 10 },
    'man-of-sin-wounded': { gecko: true, geo: '/models/man-of-sin.geo.json', tex: '/models/man-of-sin.png', glow: '/models/man-of-sin-glow.png', yaw: 152, pitch: 10 },
    'man-of-sin-beast-from-the-sea': { gecko: true, geo: '/models/beast-from-the-sea.geo.json', tex: '/models/beast-from-the-sea.png', glow: '/models/beast-from-the-sea-glow.png', yaw: 222, pitch: 14 },
    'locust-of-the-abyss': { gecko: true, geo: '/models/locust-of-the-abyss.geo.json', tex: '/models/locust-of-the-abyss.png', glow: '/models/locust-of-the-abyss-glow.png', yaw: 218, pitch: 18 },
    'abaddon': { gecko: true, geo: '/models/abaddon.geo.json', tex: '/models/abaddon.png', glow: '/models/abaddon-glow.png', hide: ['stream', 'orbit'], yaw: 196, pitch: 12 },
    /* items */
    'sword-of-saint-michael': { sprite: '/models/sword.png', glow: '/models/sword-glow.png', roll: 45, yaw: 25, pitch: 4 },
    'lambs-mask': { geo: '/models/lambs-mask.geo.json', tex: '/models/lambs-mask.png', yaw: 215, pitch: 18 },
    'washed-lambs-mask': { geo: '/models/washed-lambs-mask.geo.json', tex: '/models/washed-lambs-mask.png', yaw: 215, pitch: 18 },
    'scale-shield': { geo: '/models/scale-shield.geo.json', tex: '/models/scale-shield.png', glow: '/models/scale-shield-glow.png', yaw: 212, pitch: 6 },
    'dragons-gift': { gecko: true, geo: '/models/dragons-gift.geo.json', tex: '/models/dragons-gift.png', glow: '/models/dragons-gift-glow.png', hide: ['wingR', 'wingL'], yaw: 195, pitch: 6 },
    'dragons-fang': { gecko: true, geo: '/models/dragons-fang.geo.json', tex: '/models/dragons-fang.png', glow: '/models/dragons-fang-glow.png', yaw: 125, pitch: 4 },
    'thy-will-be-done': { gecko: true, geo: '/models/thy-will-be-done.geo.json', tex: '/models/thy-will-be-done.png', glint: true, yaw: 200, pitch: 6 }
  };
  var GLINT = '/models/holy-glint.png';

  /* ---- geometry helpers. Same maths as the tool that renders the pictures. ---- */

  function mul3(a, b) {
    var o = new Array(9);
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
      }
    }
    return o;
  }

  function rotMatrix(rxD, ryD, rzD) {
    var d = Math.PI / 180;
    var rx = rxD * d, ry = ryD * d, rz = rzD * d;
    var cx = Math.cos(rx), sx = Math.sin(rx);
    var cy = Math.cos(ry), sy = Math.sin(ry);
    var cz = Math.cos(rz), sz = Math.sin(rz);
    var Rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx];
    var Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
    var Rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
    return mul3(Rx, mul3(Ry, Rz));
  }

  /* The game's order: about x first, then y, then z. */
  function rotGame(x, y, z) {
    return mul3(rotMatrix(0, 0, z), mul3(rotMatrix(0, y, 0), rotMatrix(x, 0, 0)));
  }

  function rotAbout(p, R) {
    var o = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1];
    for (var r = 0; r < 3; r++) {
      var a = R[r * 3], b = R[r * 3 + 1], c = R[r * 3 + 2];
      o[r * 4] = a; o[r * 4 + 1] = b; o[r * 4 + 2] = c;
      o[r * 4 + 3] = p[r] - (a * p[0] + b * p[1] + c * p[2]);
    }
    return o;
  }

  function mirrorX(px) {
    return [-1, 0, 0, 2 * px, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  }

  function mul4(a, b) {
    var o = new Array(16);
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) {
        o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + a[r * 4 + 3] * b[12 + c];
      }
    }
    return o;
  }

  var FACE_NORMALS = { north: [0, 0, -1], south: [0, 0, 1], east: [1, 0, 0], west: [-1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] };

  function boxFaces(origin, size, uv, inflate) {
    var x0 = origin[0] - inflate, y0 = origin[1] - inflate, z0 = origin[2] - inflate;
    var x1 = origin[0] + size[0] + inflate, y1 = origin[1] + size[1] + inflate, z1 = origin[2] + size[2] + inflate;
    var u = uv[0], v = uv[1], w = size[0], h = size[1], d = size[2];
    var rects = Array.isArray(uv) ? {
      east: [u, v + d, d, h],
      north: [u + d, v + d, w, h],
      west: [u + d + w, v + d, d, h],
      south: [u + d + w + d, v + d, w, h],
      up: [u + d, v, w, d],
      down: [u + d + w, v, w, d]
    } : null;
    var corners = {
      north: [[x1, y1, z0], [x0, y1, z0], [x0, y0, z0], [x1, y0, z0]],
      south: [[x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1]],
      east: [[x1, y1, z1], [x1, y1, z0], [x1, y0, z0], [x1, y0, z1]],
      west: [[x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x0, y0, z0]],
      up: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]],
      down: [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]]
    };
    var order = ['north', 'south', 'east', 'west', 'up', 'down'];
    var out = [];
    for (var i = 0; i < order.length; i++) {
      var name = order[i];
      var rc;
      if (rects) {
        rc = rects[name];
        if (rc[2] <= 0 || rc[3] <= 0) continue;
      } else {
        if (!uv[name]) continue;                         /* a face of its own, or none */
        rc = uv[name].uv.concat(uv[name].uv_size);
      }
      out.push({ name: name, corners: corners[name], rect: rc, normal: FACE_NORMALS[name] });
    }
    return out;
  }

  /* From the file's space to the game's, as GeckoLib does it: x is mirrored,
     and the turns about x and y change sign. */
  function toGame(b) {
    var o = {};
    for (var k in b) o[k] = b[k];
    function px(v) { return [-v[0], v[1], v[2]]; }
    function turn(r) { return [-r[0], -r[1], r[2]]; }
    o.game = true;
    o.mirror = false;
    if (b.pivot) o.pivot = px(b.pivot);
    if (b.rotation) o.rotation = turn(b.rotation);
    o.cubes = (b.cubes || []).map(function (c) {
      var n = {};
      for (var j in c) n[j] = c[j];
      n.origin = [-(c.origin[0] + c.size[0]), c.origin[1], c.origin[2]];
      if (c.pivot) n.pivot = px(c.pivot);
      if (c.rotation) n.rotation = turn(c.rotation);
      return n;
    });
    return o;
  }

  function buildGeometry(geoJson, def) {
    def = def || {};
    var g = geoJson['minecraft:geometry'][0];
    var desc = g.description || {};
    var tw = desc.texture_width || 64, th = desc.texture_height || 64;
    var bones = g.bones || [];
    if (def.gecko) bones = bones.map(toGame);
    var byName = {}, children = {};
    for (var i = 0; i < bones.length; i++) {
      var b = bones[i];
      byName[b.name] = b;
      var pk = b.parent || '';
      (children[pk] = children[pk] || []).push(b.name);
    }
    var hidden = {};
    function markHidden(name) {
      if (hidden[name]) return;
      hidden[name] = true;
      var ch = children[name] || [];
      for (var k = 0; k < ch.length; k++) markHidden(ch[k]);
    }
    var hideNames = def.hide || [], hidePrefix = def.hidePrefix || [];
    for (var j = 0; j < bones.length; j++) {
      var nm = bones[j].name;
      var match = false;
      for (var a = 0; a < hideNames.length; a++) if (nm === hideNames[a]) match = true;
      for (var c2 = 0; c2 < hidePrefix.length; c2++) if (nm.indexOf(hidePrefix[c2]) === 0) match = true;
      if (match) markHidden(nm);
    }
    var world = {};
    var ident = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    function rec(name, parentM) {
      var bn = byName[name];
      if (!bn) return;
      var M = parentM;
      var p = bn.pivot || [0, 0, 0];
      if (bn.rotation) M = mul4(M, rotAbout(p, (bn.game ? rotGame : rotMatrix)(bn.rotation[0], bn.rotation[1], bn.rotation[2])));
      if (bn.mirror) M = mul4(M, mirrorX(p[0]));
      world[name] = M;
      var ch = children[name] || [];
      for (var q = 0; q < ch.length; q++) rec(ch[q], M);
    }
    var roots = children[''] || [];
    for (var r = 0; r < roots.length; r++) rec(roots[r], ident);

    var pos = [], nor = [], uvs = [], idx = [];
    var vcount = 0;
    for (var bi = 0; bi < bones.length; bi++) {
      var bone = bones[bi];
      if (hidden[bone.name]) continue;
      var Mb0 = world[bone.name];
      if (!Mb0) continue;
      var cubes = bone.cubes || [];
      for (var ci = 0; ci < cubes.length; ci++) {
        var cube = cubes[ci];
        var origin = cube.origin, size = cube.size;
        var Mb = Mb0;
        if (cube.rotation) {
          var cp = cube.pivot || [origin[0] + size[0] / 2, origin[1] + size[1] / 2, origin[2] + size[2] / 2];
          Mb = mul4(Mb0, rotAbout(cp, (bone.game ? rotGame : rotMatrix)(cube.rotation[0], cube.rotation[1], cube.rotation[2])));
        }
        var faces = boxFaces(origin, size, cube.uv, cube.inflate || 0);
        for (var fi = 0; fi < faces.length; fi++) {
          var f = faces[fi];
          var nx = Mb[0] * f.normal[0] + Mb[1] * f.normal[1] + Mb[2] * f.normal[2];
          var ny = Mb[4] * f.normal[0] + Mb[5] * f.normal[1] + Mb[6] * f.normal[2];
          var nz = Mb[8] * f.normal[0] + Mb[9] * f.normal[1] + Mb[10] * f.normal[2];
          var nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
          nx /= nl; ny /= nl; nz /= nl;
          var rc = f.rect;
          var cuvs = [[rc[0], rc[1]], [rc[0] + rc[2], rc[1]], [rc[0] + rc[2], rc[1] + rc[3]], [rc[0], rc[1] + rc[3]]];
          for (var vi = 0; vi < 4; vi++) {
            var c3 = f.corners[vi];
            pos.push(
              Mb[0] * c3[0] + Mb[1] * c3[1] + Mb[2] * c3[2] + Mb[3],
              Mb[4] * c3[0] + Mb[5] * c3[1] + Mb[6] * c3[2] + Mb[7],
              Mb[8] * c3[0] + Mb[9] * c3[1] + Mb[10] * c3[2] + Mb[11]
            );
            nor.push(nx, ny, nz);
            uvs.push(cuvs[vi][0] / tw, cuvs[vi][1] / th);
          }
          idx.push(vcount, vcount + 1, vcount + 2, vcount, vcount + 2, vcount + 3);
          vcount += 4;
        }
      }
    }

    var n = pos.length / 3;
    var minx = Infinity, miny = Infinity, minz = Infinity, maxx = -Infinity, maxy = -Infinity, maxz = -Infinity;
    for (i = 0; i < n; i++) {
      var px = pos[i * 3], py = pos[i * 3 + 1], pz = pos[i * 3 + 2];
      if (px < minx) minx = px; if (px > maxx) maxx = px;
      if (py < miny) miny = py; if (py > maxy) maxy = py;
      if (pz < minz) minz = pz; if (pz > maxz) maxz = pz;
    }
    var cx = (minx + maxx) / 2, cyy = (miny + maxy) / 2, cz = (minz + maxz) / 2;

    return {
      positions: new Float32Array(pos),
      normals: new Float32Array(nor),
      texcoords: new Float32Array(uvs),
      indices: n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx),
      count: idx.length,
      center: [cx, cyy, cz]
    };
  }

  /* A flat picture given thickness, one pixel at a time, as the game does it. */
  function buildSprite(data, w, h, roll) {
    var pos = [], nor = [], uvs = [], idx = [], n = 0;
    var a = (roll || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), t = w / 32;
    function solid(x, y) { return x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 127; }
    function quad(c, nn, x, y) {
      for (var i = 0; i < 4; i++) {
        var X = c[i][0] - w / 2, Y = h / 2 - c[i][1];
        pos.push(X * ca - Y * sa, X * sa + Y * ca, c[i][2]);
        nor.push(nn[0] * ca - nn[1] * sa, nn[0] * sa + nn[1] * ca, nn[2]);
        uvs.push((x + 0.5) / w, (y + 0.5) / h);
      }
      idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
      n += 4;
    }
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        if (!solid(x, y)) continue;
        var X1 = x + 1, Y1 = y + 1;
        quad([[x, y, t], [X1, y, t], [X1, Y1, t], [x, Y1, t]], [0, 0, 1], x, y);
        quad([[x, y, -t], [X1, y, -t], [X1, Y1, -t], [x, Y1, -t]], [0, 0, -1], x, y);
        if (!solid(x - 1, y)) quad([[x, y, t], [x, y, -t], [x, Y1, -t], [x, Y1, t]], [-1, 0, 0], x, y);
        if (!solid(X1, y)) quad([[X1, y, t], [X1, y, -t], [X1, Y1, -t], [X1, Y1, t]], [1, 0, 0], x, y);
        if (!solid(x, y - 1)) quad([[x, y, t], [x, y, -t], [X1, y, -t], [X1, y, t]], [0, 1, 0], x, y);
        if (!solid(x, Y1)) quad([[x, Y1, t], [x, Y1, -t], [X1, Y1, -t], [X1, Y1, t]], [0, -1, 0], x, y);
      }
    }
    var lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (var i = 0; i < pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], pos[i]); hi[i % 3] = Math.max(hi[i % 3], pos[i]); }
    return {
      positions: new Float32Array(pos), normals: new Float32Array(nor), texcoords: new Float32Array(uvs),
      indices: new Uint16Array(idx), count: idx.length,
      center: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]
    };
  }

  function readSprite(img, roll) {
    var c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    var g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    return buildSprite(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, roll);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MODELS: MODELS, buildGeometry: buildGeometry };
  }
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  /* ---- browser part ---- */

  var canvas = null, gl = null, prog = null, loc = {};
  var active = null, model = null, raf = 0, lastT = 0, lastInteract = 0;
  var ang = { yaw: 0, pitch: 0 };
  var dragging = false, dragId = null, lastX = 0, lastY = 0, moved = 0, downT = 0;
  var tokenSeq = 0;
  var cache = {};
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function injectStyle() {
    var st = document.createElement('style');
    st.textContent =
      '.shot img[data-model]{cursor:pointer}' +
      '.cv3d{display:block;width:100%;height:auto;aspect-ratio:16/10;background:#0d0b0f;touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}' +
      '.cv3d.cv3d-cell{aspect-ratio:auto}' +
      '.cv3d.cv3d-drag{cursor:grabbing}' +
      '.shot img[data-model]:focus-visible{outline:2px solid #d9b46a;outline-offset:3px;border-radius:6px}' +
      '.cv3d:focus-visible{outline:2px solid #d9b46a;outline-offset:-2px}';
    document.head.appendChild(st);
  }

  function ensureGL() {
    if (gl) return true;
    canvas = document.createElement('canvas');
    canvas.className = 'cv3d';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('tabindex', '0');
    gl = canvas.getContext('webgl', { antialias: true, alpha: false, depth: true }) || canvas.getContext('experimental-webgl');
    if (!gl) { gl = null; canvas = null; return false; }
    var vs =
      'attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aUv;' +
      'uniform mat3 uRot;uniform vec3 uCenter;uniform float uK;uniform float uAspect;' +
      'varying vec2 vUv;varying float vBright;' +
      'void main(){vec3 p=aPos-uCenter;vec3 r=uRot*p;' +
      'gl_Position=vec4(r.x*uK/uAspect,r.y*uK,-r.z*uK*0.1,1.0);' +
      'vec3 n=normalize(uRot*aNor);' +
      'float b=0.64+0.50*max(0.0,dot(n,normalize(vec3(0.45,0.8,-0.6))));' +
      'vBright=min(b,1.08);vUv=aUv;}';
    var fs =
      'precision mediump float;uniform sampler2D uTex;uniform sampler2D uGlow;uniform sampler2D uGlint;' +
      'uniform float uHasGlow;uniform float uHasGlint;uniform vec2 uShift;varying vec2 vUv;varying float vBright;' +
      'void main(){vec4 c=texture2D(uTex,vUv);if(c.a<0.5)discard;vec3 o=c.rgb*vBright;' +
      /* what glows in the game is lit whatever way it faces */
      'if(uHasGlow>0.5)o=mix(o,max(c.rgb*1.08,o),texture2D(uGlow,vUv).a);' +
      /* the holy glint: turned ten degrees, drifting, added as light */
      'if(uHasGlint>0.5){vec2 g=mat2(0.985,0.174,-0.174,0.985)*vUv*0.5+uShift;vec3 s=texture2D(uGlint,g).rgb*0.85;o+=s*s;}' +
      'gl_FragColor=vec4(o,1.0);}';
    var vsh = gl.createShader(gl.VERTEX_SHADER); gl.shaderSource(vsh, vs); gl.compileShader(vsh);
    var fsh = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(fsh, fs); gl.compileShader(fsh);
    if (!gl.getShaderParameter(vsh, gl.COMPILE_STATUS) || !gl.getShaderParameter(fsh, gl.COMPILE_STATUS)) {
      gl = null; canvas = null; return false;
    }
    prog = gl.createProgram(); gl.attachShader(prog, vsh); gl.attachShader(prog, fsh); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; canvas = null; return false; }
    gl.useProgram(prog);
    loc.pos = gl.getAttribLocation(prog, 'aPos');
    loc.nor = gl.getAttribLocation(prog, 'aNor');
    loc.uv = gl.getAttribLocation(prog, 'aUv');
    loc.rot = gl.getUniformLocation(prog, 'uRot');
    loc.center = gl.getUniformLocation(prog, 'uCenter');
    loc.k = gl.getUniformLocation(prog, 'uK');
    loc.aspect = gl.getUniformLocation(prog, 'uAspect');
    loc.tex = gl.getUniformLocation(prog, 'uTex');
    ['uGlow', 'uGlint', 'uHasGlow', 'uHasGlint', 'uShift'].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
    gl.enableVertexAttribArray(loc.pos);
    gl.enableVertexAttribArray(loc.nor);
    gl.enableVertexAttribArray(loc.uv);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    bindCanvas();
    return true;
  }

  function loadTexture(url) {
    return new Promise(function (res, rej) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { rej(new Error('texture')); };
      im.src = url;
    });
  }

  function makeTexture(img, tiled) {
    var t = gl.createTexture();
    var f = tiled ? gl.LINEAR : gl.NEAREST, w = tiled ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
    return t;
  }

  function uploadModel(geo, img, glow, glint) {
    var m = { geo: geo };
    m.posBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.posBuf); gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW);
    m.norBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.norBuf); gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.STATIC_DRAW);
    m.uvBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.uvBuf); gl.bufferData(gl.ARRAY_BUFFER, geo.texcoords, gl.STATIC_DRAW);
    m.idxBuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idxBuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);
    m.idxType = geo.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    if (m.idxType === gl.UNSIGNED_INT && !gl.getExtension('OES_element_index_uint')) throw new Error('index');
    m.tex = makeTexture(img, false);
    m.glow = glow ? makeTexture(glow, false) : null;
    m.glint = glint ? makeTexture(glint, true) : null;
    return m;
  }

  function loadModel(key) {
    if (cache[key]) return cache[key];
    var def = MODELS[key];
    var p = Promise.all([
      def.sprite ? null : fetch(def.geo).then(function (r) { if (!r.ok) throw new Error('geo'); return r.json(); }),
      loadTexture(def.sprite || def.tex),
      def.glow ? loadTexture(def.glow) : null,
      def.glint ? loadTexture(GLINT) : null
    ]).then(function (res) {
      if (!gl) throw new Error('gl');
      return uploadModel(def.sprite ? readSprite(res[1], def.roll) : buildGeometry(res[0], def), res[1], res[2], res[3]);
    });
    cache[key] = p;
    p.catch(function () { delete cache[key]; });
    return p;
  }

  /* Scale the model so that, at the current angle, its wider side fills 86% of
     the view. The fit follows the turn, so the model stays large and never
     leaves the frame. */
  function fitScale(geo, aspect, r00, r01, r02, r10, r11, r12) {
    var p = geo.positions, c = geo.center, n = p.length / 3;
    var hx = 0, hy = 0;
    for (var i = 0; i < n; i++) {
      var x = p[i * 3] - c[0], y = p[i * 3 + 1] - c[1], z = p[i * 3 + 2] - c[2];
      var rx = r00 * x + r01 * y + r02 * z;
      var ry = r10 * x + r11 * y + r12 * z;
      if (rx < 0) rx = -rx;
      if (ry < 0) ry = -ry;
      if (rx > hx) hx = rx;
      if (ry > hy) hy = ry;
    }
    var ax = hx / aspect;
    var m = ax > hy ? ax : hy;
    return m > 1e-6 ? 0.86 / m : 1;
  }

  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(13 / 255, 11 / 255, 15 / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!model) return;
    var cy = Math.cos(ang.yaw), sy = Math.sin(ang.yaw);
    var cp = Math.cos(ang.pitch), sp = Math.sin(ang.pitch);
    /* R = Rx(pitch) * Ry(yaw), row-major; GL expects column-major. */
    var r00 = cy, r01 = 0, r02 = sy;
    var r10 = sp * sy, r11 = cp, r12 = -sp * cy;
    var r20 = -cp * sy, r21 = sp, r22 = cp * cy;
    var mat = new Float32Array([r00, r10, r20, r01, r11, r21, r02, r12, r22]);
    var aspect = canvas.width / Math.max(1, canvas.height);
    var k = fitScale(model.geo, aspect, r00, r01, r02, r10, r11, r12);
    gl.useProgram(prog);
    gl.uniformMatrix3fv(loc.rot, false, mat);
    gl.uniform3fv(loc.center, model.geo.center);
    gl.uniform1f(loc.k, k);
    gl.uniform1f(loc.aspect, aspect);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, model.tex);
    gl.uniform1i(loc.tex, 0);
    gl.uniform1i(loc.uGlow, 1);
    gl.uniform1i(loc.uGlint, 2);
    gl.uniform1f(loc.uHasGlow, model.glow ? 1 : 0);
    gl.uniform1f(loc.uHasGlint, model.glint ? 1 : 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, model.glow || model.tex);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, model.glint || model.tex);
    var secs = performance.now() / 1000;
    gl.uniform2f(loc.uShift, -(secs / 27.5) % 1, (secs / 7.5) % 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, model.posBuf); gl.vertexAttribPointer(loc.pos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, model.norBuf); gl.vertexAttribPointer(loc.nor, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, model.uvBuf); gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, model.idxBuf);
    gl.drawElements(gl.TRIANGLES, model.geo.count, model.idxType, 0);
  }

  function loop(t) {
    if (!active || !canvas) return;
    raf = window.requestAnimationFrame(loop);
    var now = t || 0;
    var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
    lastT = now;
    if (model && !dragging && !reduce && (now - lastInteract) > 1500) ang.yaw += dt * 0.45;
    var w = canvas.clientWidth, h = canvas.clientHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var bw = Math.max(1, Math.round(w * dpr)), bh = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    draw();
  }

  function closeViewer() {
    if (!active) return;
    var img = active.img;
    active = null;
    model = null;
    dragging = false;
    if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    if (canvas) { canvas.className = 'cv3d'; canvas.style.height = ''; }
    var wasFocused = !document.activeElement || document.activeElement === document.body || document.activeElement === canvas;
    img.style.display = '';
    if (wasFocused) { try { img.focus({ preventScroll: true }); } catch (err) { img.focus(); } }
  }

  function openViewer(img) {
    var key = img.getAttribute('data-model');
    if (!key || !MODELS[key]) return;
    closeViewer();
    if (!ensureGL()) return;
    var cell = img.getAttribute('data-cell') === '1';
    var rect = img.getBoundingClientRect();
    canvas.className = 'cv3d' + (cell ? ' cv3d-cell' : '');
    canvas.style.height = cell && rect.height > 0 ? rect.height + 'px' : '';
    canvas.setAttribute('aria-label', (img.alt || 'Creature model') + ' Drag or use the arrow keys to turn it. Click it or press Enter to go back to the picture.');
    img.style.display = 'none';
    img.parentNode.insertBefore(canvas, img);
    try { canvas.focus({ preventScroll: true }); } catch (err) { canvas.focus(); }
    var def = MODELS[key];
    ang.yaw = def.yaw * Math.PI / 180;
    ang.pitch = def.pitch * Math.PI / 180;
    lastInteract = 0;
    lastT = 0;
    active = { img: img, key: key, token: ++tokenSeq };
    var myToken = active.token;
    loadModel(key).then(function (m) {
      if (!active || active.token !== myToken) return;
      model = m;
    }).catch(function () {
      if (active && active.token === myToken) closeViewer();
    });
    raf = window.requestAnimationFrame(loop);
  }

  function bindCanvas() {
    canvas.addEventListener('pointerdown', function (e) {
      if (!active) return;
      dragging = true; dragId = e.pointerId;
      lastX = e.clientX; lastY = e.clientY;
      moved = 0; downT = Date.now();
      canvas.classList.add('cv3d-drag');
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!active || !dragging || e.pointerId !== dragId) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      ang.yaw += dx * 0.009;
      ang.pitch = Math.max(-1.25, Math.min(1.25, ang.pitch + dy * 0.006));
      lastInteract = performance.now();
      e.preventDefault();
    });
    function endDrag(e) {
      if (!active || !dragging || e.pointerId !== dragId) return;
      dragging = false;
      canvas.classList.remove('cv3d-drag');
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
      if (e.type === 'pointerup' && moved < 8 && (Date.now() - downT) < 600) {
        closeViewer();
      } else {
        lastInteract = performance.now();
      }
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  function init() {
    injectStyle();
    var imgs = document.querySelectorAll('img[data-model]');
    for (var i = 0; i < imgs.length; i++) {
      if (!imgs[i].closest || !imgs[i].closest('#gallery, [data-viewer]')) continue;
      imgs[i].setAttribute('tabindex', '0');
      imgs[i].setAttribute('role', 'button');
    }
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || t.tagName !== 'IMG' || !t.getAttribute('data-model')) return;
      if (!t.closest || !t.closest('#gallery, [data-viewer]')) return;
      openViewer(t);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeViewer(); return; }
      var t = e.target;
      if (!t) return;
      var press = e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar';
      if (t.tagName === 'IMG' && t.getAttribute('data-model')) {
        if (!t.closest || !t.closest('#gallery, [data-viewer]')) return;
        if (press) { e.preventDefault(); if (!e.repeat) openViewer(t); }
        return;
      }
      if (canvas && t === canvas && active) {
        if (press) { e.preventDefault(); if (!e.repeat) closeViewer(); return; }
        var turn = true;
        if (e.key === 'ArrowLeft') ang.yaw -= 0.18;
        else if (e.key === 'ArrowRight') ang.yaw += 0.18;
        else if (e.key === 'ArrowUp') ang.pitch = Math.max(-1.25, ang.pitch + 0.1);
        else if (e.key === 'ArrowDown') ang.pitch = Math.min(1.25, ang.pitch - 0.1);
        else turn = false;
        if (turn) { e.preventDefault(); lastInteract = performance.now(); }
      }
    });
  }

  root.CreatureViewer = {
    models: MODELS,
    open: openViewer,
    close: closeViewer,
    isOpen: function (img) { return !!(active && active.img === img); },
    refresh: function (img) {
      if (active && active.img === img) {
        closeViewer();
        openViewer(img);
      }
    },
    status: function () {
      if (!active) return null;
      return {
        key: active.key,
        loaded: !!model,
        yaw: ang.yaw,
        pitch: ang.pitch,
        width: canvas ? canvas.width : 0,
        height: canvas ? canvas.height : 0
      };
    }
  };

  init();
})(typeof window !== 'undefined' ? window : globalThis);
