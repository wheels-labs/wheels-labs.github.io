// The docs' small helpers (layouts/docs/baseof.html). The pages read without them.
(function () {
  var root = document.documentElement;

  // Light or dark: the system's choice until you pick one, then yours, kept in localStorage.
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  var toggle = document.querySelector('[data-theme-toggle]');
  function stored() { try { return localStorage.getItem('theme'); } catch (e) { return null; } }
  function apply(dark) {
    root.classList.toggle('dark', dark);
    var meta = document.getElementById('theme-color-meta');
    if (meta) meta.setAttribute('content', dark ? '#09090b' : '#fcfcfc');
    if (toggle) toggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }
  apply(root.classList.contains('dark'));
  if (toggle) toggle.addEventListener('click', function () {
    var dark = !root.classList.contains('dark');
    apply(dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  });
  media.addEventListener('change', function (e) { if (!stored()) apply(e.matches); });

  // The drawer and the version menu are <details>: Esc, a click outside, or a link closes them.
  var drawer = document.querySelector('[data-docs-drawer]');
  var popovers = document.querySelectorAll('[data-docs-popover]');
  function shut(d) { if (d && d.open) { d.open = false; return true; } return false; }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    popovers.forEach(function (p) { if (shut(p)) p.querySelector('summary').focus(); });
    if (shut(drawer)) drawer.querySelector('summary').focus();
  });
  document.addEventListener('click', function (e) {
    popovers.forEach(function (p) { if (!p.contains(e.target)) shut(p); });
  });
  if (drawer) {
    var backdrop = drawer.querySelector('[data-docs-drawer-backdrop]');
    if (backdrop) backdrop.addEventListener('click', function () { shut(drawer); });
    drawer.addEventListener('toggle', function () {
      document.body.style.overflow = drawer.open ? 'hidden' : '';
      if (drawer.open) { var here = drawer.querySelector('[aria-current="page"]'); if (here) here.scrollIntoView({ block: 'center' }); }
    });
  }
  // The sidebar starts scrolled to this page.
  var side = document.querySelector('[data-docs-sidebar] [aria-current="page"]');
  if (side) { var box = side.closest('[data-docs-sidebar]'); if (box) box.scrollTop = side.offsetTop - box.clientHeight / 3; }

  // Copy buttons on code blocks. For console blocks, only the commands, without "$ ".
  document.querySelectorAll('[data-copy]').forEach(function (button) {
    button.addEventListener('click', function () {
      var block = button.closest('.code-block');
      var text = block.querySelector('pre').innerText.replace(/\n$/, '');
      if (block.dataset.lang === 'console') {
        text = text.split('\n').filter(function (l) { return /^\$ /.test(l); }).map(function (l) { return l.slice(2); }).join('\n');
      }
      var label = button.querySelector('[data-copy-label]');
      navigator.clipboard.writeText(text).then(function () {
        label.textContent = 'Copied';
        button.setAttribute('aria-label', 'Copied');
        setTimeout(function () { label.textContent = 'Copy'; button.setAttribute('aria-label', 'Copy the code'); }, 1600);
      });
    });
  });

  // "On this page": mark the section in view, the last heading above the top fifth of the window.
  var toc = document.querySelector('[data-docs-toc]');
  if (toc) {
    var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]')).filter(function (a) { return a.getAttribute('href').length > 1; });
    var heads = links.map(function (a) { return document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });
    var ticking = false;
    function mark() {
      ticking = false;
      var line = window.innerHeight / 5, at = -1;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top <= line) at = i; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) at = heads.length - 1;
      links.forEach(function (a, i) { if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }
})();
