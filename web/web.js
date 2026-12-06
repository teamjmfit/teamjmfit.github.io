// TEAM JMFIT · web pública: menú del móvil y selector de duración de las tarifas. No manda datos a ningún sitio.
(function () {
  const btn = document.querySelector('[data-menu]'), nav = document.getElementById('nav');
  const setMenu = open => { btn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const seg = document.querySelector('[data-seg]'), prices = document.querySelector('[data-prices]');
  if (seg && prices) seg.addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    seg.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    prices.dataset.sel = b.dataset.p;
  });

  const y = document.querySelector('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();
