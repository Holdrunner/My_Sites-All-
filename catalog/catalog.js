(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const filters = [...document.querySelectorAll('.tabs button')];
  const views = [...document.querySelectorAll('.views button')];
  const search = $('search');
  const clean = text => text.toLowerCase().replaceAll('ё', 'е').replace(/[\s._()/–—-]+/g, ' ').trim();
  const items = [...document.querySelectorAll('.card')].map(link => ({
    link,
    group: link.dataset.group,
    terms: clean([link.textContent, link.dataset.terms, link.getAttribute('href'),
      filters.find(f => f.dataset.group === link.dataset.group).textContent].join(' '))
  }));
  const all = 'all';
  let group = all;
  const remember = (key, value) => {
    try { localStorage.setItem('holdrunner.catalog.' + key, value); } catch {}
  };

  function filter() {
    const words = clean(search.value).split(' ');
    let count = 0;
    for (const item of items) {
      const show = (group === all || item.group === group) && words.every(word => item.terms.includes(word));
      item.link.hidden = !show;
      if (show) count++;
    }
    filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.group === group)));
    $('clear').hidden = !search.value;
    $('shortcut').hidden = !!search.value;
    $('empty').hidden = !!count;
    $('status').textContent = 'Показано программ: ' + count + ' из ' + items.length;
  }
  function update() {
    const url = new URL(location.href);
    if (group === all) url.searchParams.delete('group');
    else url.searchParams.set('group', group);
    if (search.value.trim()) url.searchParams.set('q', search.value);
    else url.searchParams.delete('q');
    filter();
    if (url.href !== location.href) {
      try { history.replaceState(null, '', url); } catch {}
    }
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    group = filters.find(btn => btn.dataset.group === params.get('group'))?.dataset.group || all;
    search.value = params.get('q') || '';
    filter();
  }
  function clear(resetGroup) {
    search.value = '';
    if (resetGroup) group = all;
    update();
    search.focus();
  }
  function setView(view) {
    $('cards').classList.toggle('list', view === 'list');
    for (const btn of views) btn.setAttribute('aria-pressed', String(btn.dataset.view === view));
  }
  function labelTheme() {
    const next = root.dataset.theme === 'light' ? 'тёмную' : 'светлую';
    $('theme').title = 'Включить ' + next + ' тему';
    $('theme').setAttribute('aria-label', $('theme').title);
  }
  for (const btn of filters) btn.onclick = () => { group = btn.dataset.group; update(); };
  for (const btn of views) btn.onclick = () => {
    setView(btn.dataset.view);
    remember('view', btn.dataset.view);
  };
  $('theme').onclick = () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    remember('theme', root.dataset.theme);
    labelTheme();
  };
  search.addEventListener('input', update);
  document.querySelector('.find').onclick = () => search.focus();
  $('clear').onclick = () => clear(false);
  $('reset').onclick = () => clear(true);
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === '/' && document.activeElement !== search) {
      e.preventDefault();
      search.focus();
      search.select();
    } else if (e.key === 'Escape' && document.activeElement === search) {
      e.preventDefault();
      if (search.value) clear(false);
      else search.blur();
    }
  });
  $('total').textContent = items.length;
  labelTheme();
  try { setView(localStorage.getItem('holdrunner.catalog.view') === 'list' ? 'list' : 'grid'); } catch {}
  restore();
  window.addEventListener('pageshow', restore);
  window.addEventListener('popstate', restore);
})();
