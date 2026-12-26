(function () {
  var canvas = document.getElementById('embers');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var hero = canvas.parentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['255, 122, 47', '226, 72, 63', '255, 176, 87', '194, 43, 47'];
  var w = 0, h = 0, dpr = 1, embers = [];
  var last = 0, raf = 0, visible = true;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeEmber(initial) {
    var r = 0.7 + Math.random() * 1.8;
    var vy = -(18 + Math.random() * 55) * (1.2 - r / 4);
    var maxLife = 5 + Math.random() * 6;
    // Kindle at any height, and a little below the edge: starting them all at the bottom made them crowd there.
    var reach = initial ? 0 : -vy * maxLife * 0.5;
    return {
      x: Math.random() * w,
      y: Math.random() * (h + reach),
      r: r,
      vx: (Math.random() - 0.5) * 14,
      vy: vy,
      wobble: 8 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2,
      freq: 0.6 + Math.random() * 1.4,
      life: 0,
      maxLife: maxLife,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      flick: 0.55 + Math.random() * 0.45
    };
  }

  function targetCount() {
    return Math.max(28, Math.min(90, Math.round(w / 13)));
  }

  function sync() {
    var n = targetCount();
    while (embers.length < n) embers.push(makeEmber(true));
    if (embers.length > n) embers.length = n;
  }

  function step(dt, t) {
    // Clear every real pixel: at 125% or 175% display scaling the last row is only partly inside w x h, and light stayed in it.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (var i = 0; i < embers.length; i++) {
      var e = embers[i];
      e.life += dt;
      if (e.life > e.maxLife || e.y < -12) { embers[i] = makeEmber(false); continue; }
      e.x += (e.vx + Math.sin(t * e.freq + e.phase) * e.wobble * 0.35) * dt;
      e.y += e.vy * dt;
      var fadeIn = Math.min(1, e.life / 0.8);
      var fadeOut = Math.min(1, (e.maxLife - e.life) / 2.2);
      var a = fadeIn * fadeOut * e.flick * (0.75 + 0.25 * Math.sin(t * 9 * e.freq + e.phase));
      if (a <= 0.01) continue;
      var glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4);
      glow.addColorStop(0, 'rgba(' + e.color + ',' + (a * 0.95).toFixed(3) + ')');
      glow.addColorStop(0.35, 'rgba(' + e.color + ',' + (a * 0.35).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(' + e.color + ',0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 214, 150,' + (a * 0.85).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(e.x, e.y, Math.max(0.35, e.r * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame(ts) {
    if (!last) last = ts;
    var dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    step(dt, ts / 1000);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  }

  function stop() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function reset() {
    resize();
    embers.length = 0;
    sync();
    if (reduce) step(0.001, 0);
  }

  reset();

  if (!reduce) {
    start();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if (visible) start();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !document.hidden) start();
        else stop();
      }, { threshold: 0.02 }).observe(hero);
    }
  }

  window.addEventListener('resize', reset);
})();
