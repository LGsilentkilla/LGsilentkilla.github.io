/* The Apocalypse stage tracker: select a stage, set the day multiplier, and tick stages off. */
(function () {
  'use strict';
  var box = document.getElementById('tracker');
  var tables = document.querySelectorAll('table.stages[data-series]');
  if (!box || !tables.length) return;

  /* Multipliers stay inside the mod's dayMultiplier range, from 0.05 to 20. */
  var MULT = [0.05, 0.06, 0.07, 0.08, 0.09, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.9, 1.0, 1.25, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0, 12.5, 15.0, 20.0];
  var DEF = 16;
  var KEY = 'maranatha.apocalypse.v1';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var range = box.querySelector('.trk-range');
  var out = box.querySelector('[data-trk-out]');
  var seriesEl = box.querySelector('[data-trk-series]');
  var posEl = box.querySelector('[data-trk-pos]');
  var titleEl = box.querySelector('[data-trk-title]');
  var numEl = box.querySelector('[data-trk-num]');
  var atEl = box.querySelector('[data-trk-at]');
  var noneEl = box.querySelector('[data-trk-none]');
  var gateEl = box.querySelector('[data-trk-gate]');
  var sayEl = box.querySelector('[data-trk-say]');
  var barEl = box.querySelector('[data-trk-bar]');
  var doneEl = box.querySelector('[data-trk-done]');
  var leftEl = box.querySelector('[data-trk-left]');
  var resetBtn = box.querySelector('[data-trk-reset]');
  if (!range || !resetBtn || !seriesEl) return;

  var stages = [], byId = {};
  var current = '', multIdx = DEF, done = {}, doneCount = 0;

  function each(list, fn) {
    for (var i = 0; i < list.length; i++) fn(list[i], i);
  }

  each(tables, function (tbl) {
    var series = tbl.getAttribute('data-series');
    var noun = tbl.getAttribute('data-noun');
    var rows = tbl.querySelectorAll('tbody tr[data-stage]');
    each(rows, function (row, i) {
      var btn = row.querySelector('.trk-sel');
      var check = row.querySelector('.trk-check');
      var what = row.children[1].textContent.replace(/\s+/g, ' ').trim();
      var daysAttr = row.getAttribute('data-days');
      var days = daysAttr === null ? null : parseFloat(daysAttr);
      var st = {
        id: row.getAttribute('data-stage'),
        row: row,
        btn: btn,
        check: check,
        series: series,
        label: btn.textContent.trim() + ' ' + noun,
        what: what,
        pos: i + 1,
        count: rows.length,
        days: days,
        kind: days !== null ? 'days' : (row.hasAttribute('data-last') ? 'last' : 'moves'),
        gate: row.getAttribute('data-gate') || ''
      };
      stages.push(st);
      byId[st.id] = st;
    });
  });

  var total = stages.length;

  function mult() { return MULT[multIdx]; }

  function fmtMult(m) {
    var s = String(Math.round(m * 100) / 100);
    return s.indexOf('.') < 0 ? s + '.0' : s;
  }

  function fmtCents(c) {
    var whole = Math.floor(c / 100);
    var frac = c % 100;
    var s = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (frac) s += '.' + (frac < 10 ? '0' : '') + String(frac).replace(/0+$/, '');
    return s;
  }

  function fmtDays(c) {
    return fmtCents(c) + (c === 100 ? ' day' : ' days');
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (data && typeof data.mult === 'number' && data.mult >= 0 && data.mult < MULT.length) multIdx = Math.round(data.mult);
      if (data && data.done && data.done.length) {
        each(data.done, function (id) {
          if (byId[id] && !done[id]) {
            done[id] = true;
            byId[id].check.checked = true;
          }
        });
      }
    } catch (e) { /* The browser may block storage. */ }
  }

  function save() {
    var ids = [];
    each(stages, function (st) { if (done[st.id]) ids.push(st.id); });
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ mult: multIdx, done: ids }));
    } catch (e) { /* The browser may block storage. */ }
  }

  function firstOpen() {
    for (var i = 0; i < stages.length; i++) if (!done[stages[i].id]) return stages[i].id;
    return stages[stages.length - 1].id;
  }

  function showDays() {
    var st = byId[current];
    if (!st || st.days === null) return;
    numEl.textContent = fmtDays(Math.round(st.days * mult() * 100));
    atEl.textContent = 'at ×' + fmtMult(mult());
  }

  function drawTotals() {
    var m = mult(), baseTotal = 0, baseLeft = 0;
    doneCount = 0;
    each(stages, function (st) {
      var isDone = !!done[st.id];
      st.row.classList.toggle('trk-done', isDone);
      if (isDone) doneCount++;
      if (st.days !== null) {
        baseTotal += st.days;
        if (!isDone) baseLeft += st.days;
      }
    });
    barEl.style.width = (doneCount / total * 100).toFixed(2) + '%';
    doneEl.textContent = doneCount + ' of ' + total + ' stages done';
    if (doneCount === total) leftEl.textContent = 'Every stage is done.';
    else if (doneCount === 0) leftEl.textContent = fmtDays(Math.round(baseTotal * m * 100)) + ' in all at ×' + fmtMult(m) + '.';
    else leftEl.textContent = fmtDays(Math.round(baseLeft * m * 100)) + ' left at ×' + fmtMult(m) + '.';
    resetBtn.setAttribute('aria-disabled', doneCount === 0 ? 'true' : 'false');
  }

  function setMult(idx) {
    multIdx = idx;
    range.value = String(idx);
    var label = '×' + fmtMult(MULT[idx]);
    range.setAttribute('aria-valuetext', label);
    out.textContent = label;
    showDays();
    drawTotals();
  }

  function showStage(announce) {
    var st = byId[current];
    if (!st) return;
    var m = mult();
    var hasDays = st.days !== null;
    seriesEl.textContent = st.series;
    posEl.textContent = 'Stage ' + st.pos + ' of ' + st.count;
    titleEl.textContent = st.label + ' — ' + st.what;
    numEl.hidden = !hasDays;
    atEl.hidden = !hasDays;
    noneEl.hidden = hasDays;
    if (!hasDays) noneEl.textContent = st.kind === 'last' ? 'None — this is the last stage' : 'None — moves on by itself';
    showDays();
    var gateText = st.gate || 'None';
    gateEl.textContent = gateText;
    gateEl.classList.toggle('has-gate', !!st.gate);
    if (announce) {
      var daysText = hasDays ? fmtDays(Math.round(st.days * m * 100)) + ' at ×' + fmtMult(m) : noneEl.textContent;
      var stop = /[.!?]$/.test(st.what) ? ' ' : '. ';
      sayEl.textContent = st.label + ': ' + st.what + stop + 'Day count: ' + daysText + '. Advancement gate: ' + gateText + '.';
    }
  }

  function selectStage(id, opts) {
    if (!byId[id]) return;
    current = id;
    each(stages, function (st) {
      var on = st.id === id;
      st.row.classList.toggle('trk-on', on);
      st.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    showStage(!!(opts && opts.announce));
    if (opts && opts.scroll) {
      var r = box.getBoundingClientRect();
      var head = document.querySelector('.site-header');
      var top = (head ? head.getBoundingClientRect().bottom : 0) + 8;
      if (r.top < top || r.bottom > window.innerHeight) {
        box.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' });
      }
    }
  }

  function bind(st) {
    st.btn.addEventListener('click', function () {
      selectStage(st.id, { announce: true, scroll: true });
    });
    st.check.addEventListener('change', function () {
      if (st.check.checked) done[st.id] = true; else delete done[st.id];
      drawTotals();
      save();
    });
  }

  range.min = '0';
  range.max = String(MULT.length - 1);
  range.addEventListener('input', function () {
    var v = parseInt(range.value, 10);
    if (isNaN(v) || v < 0) v = 0;
    if (v > MULT.length - 1) v = MULT.length - 1;
    setMult(v);
    save();
  });

  resetBtn.addEventListener('click', function () {
    if (!doneCount) return;
    each(stages, function (st) {
      delete done[st.id];
      st.check.checked = false;
    });
    save();
    drawTotals();
    selectStage(firstOpen(), {});
    sayEl.textContent = 'Progress reset. No stages are ticked.';
  });

  load();
  each(stages, bind);
  current = firstOpen();
  setMult(multIdx);
  selectStage(current, {});
})();
