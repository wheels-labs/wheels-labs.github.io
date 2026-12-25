// The docs' search, with Pagefind (layouts/partials/docs/search.html). The index is static, made
// after hugo; it's loaded on first use, and every search runs here, in the browser.
(function () {
  var dialog = document.getElementById('docs-search');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  var input = document.getElementById('docs-search-input');
  var results = document.getElementById('docs-search-results');
  var status = document.getElementById('docs-search-status');
  var version = dialog.dataset.version;
  var opener = null;
  var pagefind = null;
  var loading = null;
  var latest = 0;

  var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  document.querySelectorAll('[data-search-key]').forEach(function (k) { k.textContent = mac ? '⌘ K' : 'Ctrl K'; });

  function load() {
    if (!loading) {
      loading = import(dialog.dataset.bundle + 'pagefind.js').then(function (pf) {
        pagefind = pf;
        return pf.options({ excerptLength: 18 }).then(function () { return pf.init && pf.init(); });
      });
    }
    return loading;
  }

  function open() {
    if (dialog.open) return;
    opener = document.activeElement;
    dialog.showModal();
    input.select();
    load().catch(function () {
      status.textContent = 'The search index is made by "npm run build"; with "npm run dev" there is none. Try "npm run preview".';
    });
  }

  function close() { if (dialog.open) dialog.close(); }

  dialog.addEventListener('close', function () { if (opener && opener.focus) opener.focus(); });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) close(); }); // the backdrop
  dialog.querySelector('[data-search-close]').addEventListener('click', close);
  document.querySelectorAll('[data-search-open]').forEach(function (b) { b.addEventListener('click', open); });

  document.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); dialog.open ? close() : open(); }
    else if (e.key === '/' && !typing && !dialog.open) { e.preventDefault(); open(); }
  });

  function escapeHTML(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  // Pagefind's excerpts are escaped text with <mark> around the words found.
  function item(url, title, excerpt, sub) {
    return '<li><a href="' + escapeHTML(url) + '" class="search-hit' + (sub ? ' search-hit-sub' : '') + '">' +
      '<span class="search-hit-title">' + escapeHTML(title) + '</span>' +
      (excerpt ? '<span class="search-hit-excerpt">' + excerpt + '</span>' : '') + '</a></li>';
  }

  function render(pages, query) {
    if (!pages.length) {
      results.innerHTML = '';
      status.textContent = 'Nothing found for “' + query + '” in v' + version + '.';
      return;
    }
    results.innerHTML = pages.map(function (p) {
      var subs = (p.sub_results || []).filter(function (s) { return s.url !== p.url && s.title !== p.meta.title; }).slice(0, 3);
      return '<section class="search-group"><ul>' +
        item(p.url, p.meta.title || p.url, subs.length ? '' : p.excerpt, false) +
        subs.map(function (s) { return item(s.url, s.title, s.excerpt, true); }).join('') +
        '</ul></section>';
    }).join('');
    status.textContent = pages.length + (pages.length === 1 ? ' page' : ' pages') + ' found. ↑ ↓ to move, Enter to open, Esc to close.';
  }

  input.addEventListener('input', function () {
    var query = input.value.trim();
    var mine = ++latest;
    if (!query) { results.innerHTML = ''; status.textContent = 'Type to search. Your search stays in your browser.'; return; }
    load().then(function () {
      return pagefind.debouncedSearch(query, { filters: { version: version } }, 150);
    }).then(function (search) {
      if (!search || mine !== latest) return null; // a newer search took over
      return Promise.all(search.results.slice(0, 8).map(function (r) { return r.data(); }));
    }).then(function (pages) {
      if (pages && mine === latest) render(pages, query);
    }).catch(function () {
      status.textContent = 'The search index is made by "npm run build"; with "npm run dev" there is none. Try "npm run preview".';
    });
  });

  // Up and down move between the results, from the box too. Esc always closes: in a search box
  // with text the browser would only clear it.
  dialog.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var links = Array.prototype.slice.call(results.querySelectorAll('a'));
    if (!links.length) return;
    e.preventDefault();
    var i = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') (i < links.length - 1 ? links[i + 1] : links[0]).focus();
    else if (i <= 0) input.focus();
    else links[i - 1].focus();
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var first = results.querySelector('a'); if (first) { e.preventDefault(); first.click(); } }
  });
})();
