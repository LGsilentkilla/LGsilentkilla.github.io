/* A little secret on the Bosses page: press the dragon six times, and see what he is. */
(function () {
  'use strict';
  var fig = document.getElementById('the-dragon');
  if (!fig) return;
  var img = fig.querySelector('img'), text = fig.querySelector('.about');
  var FORMS = [
    { src: img.getAttribute('src'), model: 'great-red-dragon', alt: img.alt, text: text.textContent },
    {
      src: '/images/great-red-dragon-true-form.png',
      model: 'great-red-dragon-true-form',
      alt: 'The dragon in his true form: a dark red serpent of many heads, with a burning crown of rays',
      text: '“That old serpent, who is called the devil and Satan.” Revelation 12:9'
    }
  ];
  var form = 0, count = 0, last = 0, from = null;

  function change() {
    form = 1 - form;
    var f = FORMS[form], v = window.CreatureViewer;
    if (v) v.close();
    img.src = f.src;
    img.alt = f.alt;
    img.setAttribute('data-model', f.model);
    text.textContent = f.text;
    fig.classList.remove('revealed');
    void fig.offsetWidth;                       /* so the flash can play again */
    if (form) fig.classList.add('revealed');
    if (v) v.open(img);
  }

  /* Six quick presses, with a mouse, a finger or the keyboard. */
  function tally() {
    var now = Date.now();
    count = now - last < 2500 ? count + 1 : 1;
    last = now;
    if (count < 6) return;
    count = 0;
    window.setTimeout(change, 60);              /* once this press has opened or closed the model */
  }

  fig.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; });
  fig.addEventListener('pointerup', function (e) {
    var still = from && Math.abs(e.clientX - from[0]) + Math.abs(e.clientY - from[1]) < 8;
    from = null;
    if (!still || e.button > 0) return;         /* turning the model is not a press */
    if (e.target !== img && e.target.tagName !== 'CANVAS') return;
    tally();
  });
  fig.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    if (e.repeat) return;
    if (e.target !== img && e.target.tagName !== 'CANVAS') return;
    tally();
  });
})();
