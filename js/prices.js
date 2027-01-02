// The prices set in Administration at myclassroom. They are asked for once, kept in this browser, and asked for again on a visit 3 hours later.
// The prices typed in the pages and their scripts show first and stay when myclassroom can't be reached. Keep them right: search engines read those.
// The list has Canadian prices too: the US price times the rate set in Administration. They show beside the US ones, and only when the list has come, so the pages never show a Canadian price that is not charged.
// <b data-price="family-w:month"> gets one price, and the lowest one when it names more plans. data-save="family" gets the most a yearly plan saves.
// <span data-currency> says which money the prices are in.
(() => {
  const LIST = 'https://myclassroom.thoughtlane.com/prices.json', KEY = 'tl-prices-v1', FRESH = 3 * 3600e3, OLD = 7 * 24 * 3600e3;
  const cents = (n) => Number.isInteger(n) && n > 0 && n < 1e7;
  const valid = (d) => d && d.currency === 'usd' && d.prices && typeof d.prices === 'object';
  let prices = {}, canada = {}, seen = '';
  const calls = [];
  const from = (list, id) => { const p = Object.hasOwn(list, id) && list[id]; return p && cents(p.month) && cents(p.year) ? [p.month / 100, p.year / 100] : null; };
  const of = (id) => from(prices, id), cad = (id) => (of(id) ? from(canada, id) : null);
  const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 });
  function fill() {
    for (const el of document.querySelectorAll('[data-price]')) {
      const [ids, period] = el.dataset.price.split(':'), least = (list) => (list.every(Boolean) ? money(Math.min(...list.map((p) => p[period === 'year' ? 1 : 0]))) : '');
      const us = least(ids.split(' ').map(of)), ca = us && least(ids.split(' ').map(cad));
      if (us) el.textContent = ca ? `US${us} / CA${ca}` : us;
    }
    if (Object.keys(canada).length) for (const el of document.querySelectorAll('[data-currency]')) el.textContent = 'Prices are in US dollars, or in Canadian dollars with a card from Canada,';
    for (const el of document.querySelectorAll('[data-save]')) {
      const saves = Object.keys(prices).filter((id) => id.startsWith(el.dataset.save + '-')).map(of).filter(Boolean).map(([m, y]) => 1 - y / (12 * m));
      if (saves.length && Math.max(...saves) >= 0.01) el.textContent = Math.round(Math.max(...saves) * 100) + '%';
    }
  }
  function use(d) {
    const now = JSON.stringify([d.prices, d.cad]);
    if (now === seen) return;
    seen = now; prices = d.prices; canada = d.cad && typeof d.cad === 'object' ? d.cad : {};
    fill();
    calls.forEach((f) => f());
  }
  let kept = null;
  try { kept = JSON.parse(localStorage.getItem(KEY)); } catch { /* ask again */ }
  const age = kept && valid(kept.list) ? Date.now() - kept.at : Infinity;
  if (age >= 0 && age < OLD) use(kept.list);
  if (!(age >= 0 && age < FRESH)) {
    fetch(LIST, { credentials: 'omit', signal: AbortSignal.timeout?.(8000) }).then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!valid(d)) return;
      try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), list: d })); } catch { /* works without */ }
      use(d);
    }).catch(() => { /* the typed prices stay */ });
  }
  /** put(typed, id, from): writes the month and year price of a plan over the typed ones, when we have them. cad(id): [month, year] in Canadian dollars, or null. onChange: after newer prices came. */
  window.tlPrices = { put: (typed, id, from = 0) => { const p = of(id); if (p) [typed[from], typed[from + 1]] = p; }, cad, onChange: (f) => calls.push(f) };
})();
