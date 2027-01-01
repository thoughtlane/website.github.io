// Counts which pages are opened, for our own report. No cookie, no name, and nothing after ? or # is sent.
if (location.hostname.endsWith('thoughtlane.com') && !navigator.webdriver) {
  fetch('https://myclassroom.thoughtlane.com/_gateway/visit', {
    method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true,
    body: JSON.stringify({ page: location.pathname, from: document.referrer.includes('//' + location.host + '/') ? '' : document.referrer.split('/').slice(0, 3).join('/') }),
  }).catch(() => {});
}
(() => {
  const nav = document.getElementById('nav'), burger = document.getElementById('burger'), menu = document.getElementById('products');
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  if (!nav) return;
  const close = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); menu.open = false; };
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    menu.open = open;
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.top')) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !(menu.open || nav.classList.contains('open'))) return;
    const back = nav.classList.contains('open') ? burger : menu.querySelector('summary');
    close(); back.focus();
  });
})();

// A family that came with someone's referral code: keep it for sign-up, and say so. join.html uses ?ref= for something else.
(() => {
  const main = document.getElementById('main');
  if (!main || /\/join(\.html)?$/.test(location.pathname)) return;
  const code = (new URLSearchParams(location.search).get('ref') || '').toUpperCase().replace(/[\s-]/g, '');
  if (!/^[A-Z]{2,8}[0-9][0-9A-Z]{2,6}$/.test(code)) return;
  const ours = /(^|\.)thoughtlane\.com$/.test(location.hostname) ? '; Domain=thoughtlane.com; Secure' : '';
  document.cookie = `tl_ref=${code}; Path=/; Max-Age=${90 * 86400}; SameSite=Lax${ours}`;
  const box = document.createElement('section');
  box.className = 'panel tint small';
  box.id = 'invited';
  box.innerHTML = '<h2>You’re invited to Thoughtlane</h2><p>Your code is <b></b>. It’s free to start.</p><div class="btns"><a class="btn main">Create a family account</a></div>';
  box.querySelector('b').textContent = code;
  box.querySelector('a').href = `https://myclassroom.thoughtlane.com/login?mode=signup&as=parent&ref=${code}`;
  main.prepend(box);
})();
