// Lee Flag Co. shared script. Every page works without it; this adds the interactive parts.
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Keep the copyright year current
  $$('.copyright-year').forEach(el => { el.textContent = new Date().getFullYear(); });

  // Pick black or white text, whichever reads better on a wall colour
  function textOn(hex) {
    const [r, g, b] = [1, 3, 5].map(i => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return 1.05 / (light + 0.05) >= 4.5 ? '#fff' : '#171513';
  }
  function paint(el, hex) {
    el.style.setProperty('--wall', hex);
    el.style.setProperty('--on', textOn(hex));
  }

  // Home page: choose which flag hangs on the wall
  const picker = $('.picker');
  if (picker) {
    const wall = $('.wall'), img = $('#hero-flag');
    picker.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      $$('button', picker).forEach(x => x.setAttribute('aria-pressed', x === b));
      const d = b.dataset;
      paint(wall, d.wall);
      img.removeAttribute('srcset');
      img.src = `/assets/flags/${d.img}-1400.webp`;
      img.alt = d.name;
      $('#hero-title').textContent = d.title;
      $('#hero-name').textContent = d.name;
      $('#hero-buy').href = d.buy;
      $$('.hero-link').forEach(a => { a.href = d.page; });
    });
  }

  // Shop page: filter, search and sort
  const grid = $('#shop-grid');
  if (grid) {
    const items = $$('li', grid), search = $('#shop-search'), sort = $('#shop-sort'), chips = $$('.chips button');
    let category = 'all';
    const by = {
      newest: (a, b) => b.dataset.no - a.dataset.no,
      best: (a, b) => a.dataset.rank - b.dataset.rank,
      name: (a, b) => a.dataset.name.localeCompare(b.dataset.name)
    };
    const update = () => {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      items.sort(by[sort.value]).forEach(li => {
        const ok = (category === 'all' || li.dataset.category.split(' ').includes(category)) &&
          `${li.dataset.name} ${li.dataset.words} ${li.dataset.category}`.toLowerCase().includes(q);
        li.hidden = !ok;
        shown += ok;
        grid.append(li);
      });
      $('#shop-none').hidden = shown > 0;
      $('#shop-count').textContent = shown === 1 ? '1 flag' : `${shown} flags`;
    };
    chips.forEach(c => c.addEventListener('click', () => {
      category = c.dataset.category;
      chips.forEach(x => x.setAttribute('aria-pressed', x === c));
      update();
    }));
    $('#shop-reset').addEventListener('click', () => { search.value = ''; chips[0].click(); });
    search.value = new URLSearchParams(location.search).get('search') || '';
    search.addEventListener('input', update);
    sort.addEventListener('change', update);
    update();
  }

  // Flag pages: try a wall colour
  const swatches = $('.paint');
  if (swatches) {
    const wall = $('.wall'), buttons = $$('button', swatches), custom = $('input', swatches);
    const choose = (hex, from) => {
      paint(wall, hex);
      buttons.forEach(b => b.setAttribute('aria-pressed', b === from));
    };
    buttons.forEach(b => b.addEventListener('click', () => choose(b.dataset.wall, b)));
    custom.addEventListener('input', () => choose(custom.value, null));
  }

  // Flag pages: full-screen photos
  const dialog = $('dialog');
  if (dialog) {
    const big = $('img', dialog);
    $$('.zoom').forEach(z => z.addEventListener('click', () => {
      big.src = z.dataset.full;
      big.alt = $('img', z).alt;
      const hung = z.classList.contains('on-wall');
      dialog.style.setProperty('--wall', hung ? getComputedStyle($('.wall')).getPropertyValue('--wall') : z.dataset.bg);
      dialog.showModal();
    }));
    dialog.addEventListener('click', () => dialog.close());
  }

  // Flag pages on phones: show the buy bar once the main button scrolls away
  const bar = $('.buybar'), buy = $('#buy');
  if (bar && buy) {
    const watch = new IntersectionObserver(([e]) => bar.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0));
    watch.observe(buy);
  }
}
