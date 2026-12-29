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
