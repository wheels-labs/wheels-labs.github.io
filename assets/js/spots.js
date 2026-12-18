// Search and filters of the page /spots/. The address holds them, so a search can be shared.
(function () {
  var form = document.getElementById('spot-filters');
  var count = document.getElementById('spot-count');
  var none = document.getElementById('spot-none');
  var entries = Array.from(document.querySelectorAll('#spot-list > li'));

  function read() {
    var data = new FormData(form);
    return { q: data.get('q').trim(), type: data.get('type') || '', runs: data.get('runs') || '', tags: data.getAll('tag') };
  }

  function show() {
    var f = read();
    var words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    var found = 0;
    entries.forEach(function (li) {
      var d = li.dataset;
      var tags = d.tags.split(' ');
      var ok = (!f.type || d.type === f.type) &&
        (!f.runs || d.runs.split(' ').includes(f.runs)) &&
        f.tags.every(function (t) { return tags.includes(t); }) &&
        words.every(function (w) { return d.text.includes(w); });
      li.hidden = !ok;
      li.classList.toggle('flex', ok);
      if (ok) found++;
    });
    count.textContent = found + ' found';
    none.hidden = found > 0;
    none.classList.toggle('flex', found === 0);
  }

  function load() {
    var p = new URLSearchParams(location.search);
    form.reset();
    form.elements.q.value = p.get('q') || '';
    ['type', 'runs'].forEach(function (name) {
      form.querySelectorAll('input[name=' + name + ']').forEach(function (i) {
        if (i.value && i.value === p.get(name)) i.checked = true;
      });
    });
    form.querySelectorAll('input[name=tag]').forEach(function (i) { i.checked = p.getAll('tag').includes(i.value); });
    show();
  }

  function changed() {
    var f = read();
    var p = new URLSearchParams();
    if (f.q) p.set('q', f.q);
    if (f.type) p.set('type', f.type);
    if (f.runs) p.set('runs', f.runs);
    f.tags.forEach(function (t) { p.append('tag', t); });
    var query = p.toString();
    history.replaceState(null, '', location.pathname + (query ? '?' + query : ''));
    show();
  }

  form.addEventListener('input', changed);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  document.getElementById('spot-clear').addEventListener('click', function () {
    form.reset();
    changed();
    form.elements.q.focus();
  });
  window.addEventListener('popstate', load);

  if (navigator.clipboard) {
    document.querySelectorAll('[data-copy]').forEach(function (b) {
      b.hidden = false;
      b.addEventListener('click', function () {
        navigator.clipboard.writeText(b.dataset.copy).then(function () {
          b.textContent = 'Copied';
          setTimeout(function () { b.textContent = 'Copy'; }, 1500);
        });
      });
    });
  }
  form.hidden = false;
  load();
})();
