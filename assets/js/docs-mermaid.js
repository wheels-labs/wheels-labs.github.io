// Diagrams from ```mermaid blocks (layouts/docs/_markup/render-codeblock-mermaid.html), drawn with the
// self-hosted Mermaid, in the theme of the page; drawn again when the theme switches. If Mermaid
// fails, the block's source stays, as code.
(function () {
  var figures = Array.prototype.slice.call(document.querySelectorAll('[data-mermaid]'));
  if (!figures.length || !window.mermaid) return;
  var root = document.documentElement;
  var count = 0;
  function draw() {
    var dark = root.classList.contains('dark');
    window.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: dark ? 'dark' : 'default', fontFamily: 'Geist, ui-sans-serif, system-ui, sans-serif' });
    figures.forEach(function (figure) {
      var source = figure.querySelector('[data-mermaid-source]');
      var target = figure.querySelector('[data-mermaid-diagram]');
      window.mermaid.render('docs-mermaid-' + (++count), source.textContent).then(function (out) {
        target.innerHTML = out.svg;
        target.hidden = false;
        source.hidden = true;
      }).catch(function () {
        target.hidden = true;
        source.hidden = false;
      });
    });
  }
  draw();
  var last = root.classList.contains('dark');
  new MutationObserver(function () {
    var now = root.classList.contains('dark');
    if (now !== last) { last = now; draw(); }
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
})();
