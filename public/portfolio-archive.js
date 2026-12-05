(() => {
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const rows = [...document.querySelectorAll('[data-group]')];
  const input = document.getElementById('query');
  const empty = document.getElementById('empty');
  let group = 'All';
  function update() {
    const query = input.value.trim().toLowerCase();
    let n = 0;
    for (const row of rows) {
      const visible = (group === 'All' || row.dataset.group === group) && row.textContent.toLowerCase().includes(query);
      row.hidden = !visible;
      const detail = row.querySelector('details');
      if (!visible && detail.hasAttribute('data-peek')) { detail.removeAttribute('data-peek'); detail.open = false; }
      if (visible) n++;
    }
    empty.hidden = n !== 0;
    document.getElementById('archive-status').textContent = n === 1 ? 'One matching project' : n + ' matching projects';
  }
  for (const button of buttons) button.addEventListener('click', () => {
    group = button.dataset.filter;
    for (const btn of buttons) btn.setAttribute('aria-pressed', String(btn === button));
    update();
  });
  input.addEventListener('input', update);
  const canHover = matchMedia('(hover: hover) and (pointer: fine)');
  function closePeek(detail) {
    if (!detail.hasAttribute('data-peek')) return;
    detail.removeAttribute('data-peek');
    detail.open = false;
  }
  for (const row of rows) {
    const detail = row.querySelector('details');
    const summary = detail.querySelector('summary');
    let timer;
    let dismissed = false;
    function enter() {
      clearTimeout(timer);
      if (!canHover.matches || detail.open || dismissed) return;
      timer = setTimeout(() => {
        if (!row.matches(':hover') || row.hidden || detail.open) return;
        rows.forEach(other => closePeek(other.querySelector('details')));
        detail.setAttribute('data-peek','');
        detail.open = true;
      }, 160);
    }
    summary.addEventListener('pointerenter', enter);
    row.addEventListener('pointerleave', () => {
      clearTimeout(timer);
      dismissed = false;
      timer = setTimeout(() => { if(!row.matches(':hover')) closePeek(detail); }, 120);
    });
    summary.addEventListener('click', e => {
      clearTimeout(timer);
      if (detail.hasAttribute('data-peek')) {
        e.preventDefault();
        detail.removeAttribute('data-peek');
        detail.open = true;
      } else if (detail.open) {
        dismissed = true;
      }
    });
    row.addEventListener('keydown', e => {
      if (e.key === 'Escape' && detail.open) {
        e.preventDefault(); dismissed = true; closePeek(detail); detail.open = false; summary.focus({preventScroll:true});
      }
    });
    document.addEventListener('keydown', e => {
      if(e.key === 'Escape' && detail.hasAttribute('data-peek')) {
        dismissed = true; clearTimeout(timer); closePeek(detail);
      }
    });
  }
  function reveal(shouldFocus) {
    const key = location.hash.slice(1);
    if (!key.startsWith('project-')) return;
    const row = document.getElementById(key);
    if (!row) return;
    if (row.hidden) { group = 'All'; input.value = ''; buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === 'All'))); update(); }
    const details = row.querySelector('details');
    details.removeAttribute('data-peek');
    details.open = true;
    if (shouldFocus) { details.querySelector('summary').focus({preventScroll:true}); row.scrollIntoView({block:'start'}); }
  }
  addEventListener('hashchange', () => reveal(true));
  for(const a of document.querySelectorAll('.featured-open')) a.addEventListener('click', () => { if(location.hash===a.hash)reveal(true); });
  reveal(false);
})();
