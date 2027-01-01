const bouton = document.querySelector('.menu-bouton'), menu = document.getElementById('menu');
const basculer = (ouvert) => { bouton.setAttribute('aria-expanded', ouvert); menu.classList.toggle('ouvert', ouvert); };
bouton.addEventListener('click', () => basculer(bouton.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('ouvert')) { basculer(false); bouton.focus(); } });
document.querySelector('[data-lire-video]')?.addEventListener('click', (e) => {
  e.preventDefault();
  const v = document.getElementById('video');
  v.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  v.focus({ preventScroll: true });
  v.play().catch(() => {});
});
