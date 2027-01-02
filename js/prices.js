// The prices set in Administration at myclassroom. The last list is kept in this browser and shows at once, and every visit asks for a new one behind it.
// The prices typed in the pages and their scripts show first and stay when myclassroom can't be reached. Keep them right: search engines read those.
// The list has Canadian prices too: the US price times the rate set in Administration. Without them the switch stays away and the page is in US dollars, so it never shows a Canadian price that is not charged.
// <b data-price="family-w:month"> gets one price, and the lowest one when it names more plans. data-save="family" gets the most a yearly plan saves.
// <div data-money> becomes the switch between USD and CAD. <span data-currency> says which money the prices are in.
(() => {
  const LIST = 'https://myclassroom.thoughtlane.com/prices.json', KEY = 'tl-prices-v1', MONEY = 'tl-currency', OLD = 7 * 24 * 3600e3, AGAIN = 10 * 60e3;
  const cents = (n) => Number.isInteger(n) && n > 0 && n < 1e7;
  const valid = (d) => d && d.currency === 'usd' && d.prices && typeof d.prices === 'object';
  let prices = {}, canada = {}, seen = '', asked = 0;
  const calls = [];
  const from = (list, id) => { const p = Object.hasOwn(list, id) && list[id]; return p && cents(p.month) && cents(p.year) ? [p.month / 100, p.year / 100] : null; };
  const of = (id) => from(prices, id), cad = (id) => (of(id) ? from(canada, id) : null);
  // Until someone chooses, a device on Canadian time starts with Canadian dollars. The Plan page at myclassroom guesses the same way (billingShared.js).
  const CITIES = 'Toronto Montreal Vancouver Edmonton Winnipeg Halifax St_Johns Regina Moncton Whitehorse Yellowknife Iqaluit Thunder_Bay Nipigon Rainy_River Atikokan Goose_Bay Glace_Bay Blanc-Sablon Swift_Current Dawson Dawson_Creek Fort_Nelson Creston Inuvik Cambridge_Bay Rankin_Inlet Resolute Pangnirtung'.split(' ');
  const guess = () => { const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; return zone.startsWith('Canada/') || (zone.startsWith('America/') && CITIES.includes(zone.slice(8))) ? 'cad' : 'usd'; };
  let chosen = null;
  try { chosen = localStorage.getItem(MONEY); } catch { /* guess */ }
  if (chosen !== 'cad' && chosen !== 'usd') chosen = guess();
  const both = () => Object.keys(canada).length > 0, currency = () => (both() ? chosen : 'usd');
  const money = (n) => (currency() === 'cad' ? 'CA$' : 'US$') + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 });
  function fill() {
    const ca = currency() === 'cad', now = ca ? cad : of;
    for (const el of document.querySelectorAll('[data-price]')) {
      const [ids, period] = el.dataset.price.split(':'), found = ids.split(' ').map(now);
      if (found.every(Boolean)) el.textContent = money(Math.min(...found.map((p) => p[period === 'year' ? 1 : 0])));
    }
    for (const el of document.querySelectorAll('[data-currency]')) el.textContent = `Prices are in ${ca ? 'Canadian' : 'US'} dollars`;
    for (const el of document.querySelectorAll('[data-save]')) {
      const saves = Object.keys(prices).filter((id) => id.startsWith(el.dataset.save + '-')).map(of).filter(Boolean).map(([m, y]) => 1 - y / (12 * m));
      if (saves.length && Math.max(...saves) >= 0.01) el.textContent = Math.round(Math.max(...saves) * 100) + '%';
    }
    for (const el of document.querySelectorAll('[data-money]')) {
      if (both() && !el.firstChild) {
        el.className = 'money';
        el.innerHTML = '<div role="group" aria-label="Currency"><button type="button" data-to="usd" aria-label="US dollars, USD">USD</button><button type="button" data-to="cad" aria-label="Canadian dollars, CAD">CAD</button></div><small>Cards from Canada pay in CAD, all others in USD.</small>';
        el.addEventListener('click', (e) => { const to = e.target.closest('[data-to]')?.dataset.to; if (to) choose(to); });
      }
      el.hidden = !both();
      for (const b of el.querySelectorAll('[data-to]')) b.setAttribute('aria-pressed', String(b.dataset.to === currency()));
    }
  }
  const tell = () => { fill(); calls.forEach((f) => f()); };
  function choose(to) {
    if (to === chosen) return;
    chosen = to;
    try { localStorage.setItem(MONEY, to); } catch { /* for this page only */ }
    tell();
  }
  function use(d) {
    const now = JSON.stringify([d.prices, d.cad]);
    if (now === seen) return;
    seen = now; prices = d.prices; canada = d.cad && typeof d.cad === 'object' ? d.cad : {};
    tell();
  }
  function ask() {
    asked = Date.now();
    fetch(LIST, { credentials: 'omit', signal: AbortSignal.timeout?.(8000) }).then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!valid(d)) return;
      try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), list: d })); } catch { /* works without */ }
      use(d);
    }).catch(() => { /* the prices on the page stay */ });
  }
  let kept = null;
  try { kept = JSON.parse(localStorage.getItem(KEY)); } catch { /* the new list comes */ }
  const age = kept && valid(kept.list) ? Date.now() - kept.at : Infinity;
  if (age >= 0 && age < OLD) use(kept.list);
  ask();
  // A tab that stayed open asks again when someone comes back to it.
  const back = () => { if (document.visibilityState === 'visible' && Date.now() - asked > AGAIN) ask(); };
  document.addEventListener('visibilitychange', back);
  window.addEventListener('pageshow', back);
  /**
   * put(typed, id, from): writes the month and year price of a plan in US dollars over the typed ones, when we have them.
   * cad(id): [month, year] in Canadian dollars, or null. currency(): 'usd' or 'cad', what the page shows now. onChange: after newer prices came, or the switch was pressed.
   */
  window.tlPrices = { put: (typed, id, from = 0) => { const p = of(id); if (p) [typed[from], typed[from + 1]] = p; }, cad, currency, onChange: (f) => calls.push(f) };
})();
