import { dessin, repos } from './figures.js?v=25cdbbc9';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const doux = (x) => 1 - (1 - x) ** 3;
const animer = (ms, f) => new Promise((fin) => { let t0; const pas = (t) => { t0 ??= t; const x = Math.min(1, (t - t0) / ms); const suite = f(x); if (x < 1 && suite !== false) requestAnimationFrame(pas); else fin(); }; requestAnimationFrame(pas); });
const auPassage = (els, f, seuil = .3) => { const o = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { o.unobserve(e.target); f(e.target); } }), { threshold: seuil }); els.forEach((e) => o.observe(e)); };

// Menu
const bouton = $('.menu-bouton'), menu = $('#menu');
const basculer = (ouvert) => { bouton.setAttribute('aria-expanded', ouvert); menu.classList.toggle('ouvert', ouvert); };
bouton.addEventListener('click', () => basculer(bouton.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('ouvert')) { basculer(false); bouton.focus(); } });

// Déjà connecté : le lien mène droit aux cours et le dit
try { if (localStorage.getItem('hecpro-session')) $$('a[href$="espace/"]').forEach((a) => { if (a.textContent.trim() === 'Se connecter') a.textContent = 'Mes cours'; }); } catch { /* stockage bloqué */ }

// En-tête : il se resserre en descendant
const tete = $('.tete'); new IntersectionObserver(([e]) => tete.classList.toggle('mince', !e.isIntersecting)).observe(tete.previousElementSibling.insertAdjacentElement('afterend', Object.assign(document.createElement('i'), { className: 'repere', ariaHidden: 'true' })));

// Navigateurs sans préchargement automatique : la page suivante se prépare au survol
if (!HTMLScriptElement.supports?.('speculationrules')) { const vus = new Set(); const preparer = (e) => { const a = e.target.closest?.('a[href]'); if (!a || a.origin !== location.origin || vus.has(a.pathname) || a.pathname === location.pathname || navigator.connection?.saveData) return; vus.add(a.pathname); document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: a.pathname })); }; document.addEventListener('pointerover', preparer, { passive: true }); document.addEventListener('touchstart', preparer, { passive: true }); }

// Reste informé
$('[data-nouvelles]')?.addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.currentTarget, dire = $('[role=status]', f), b = $('button', f); b.disabled = true; dire.textContent = 'Inscription…';
  const d = await fetch('https://whenzhbcmlwuzolmnbjp.supabase.co/functions/v1/newsletter', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: f.email.value, site: f.site.value }) }).then((r) => r.json()).catch(() => ({}));
  dire.textContent = d.ok ? 'C’est noté. Tu recevras les prochaines nouvelles.' : d.erreur === 'adresse' ? 'Cette adresse n’est pas valide. Vérifie-la.' : 'L’inscription n’a pas marché. Réessaie dans un instant.'; if (d.ok) f.email.value = ''; b.disabled = false;
});

// Vidéo : démarre seule et sans son, les navigateurs bloquent le son automatique
const video = $('#video');
if (video) {
  const cadre = video.parentElement, son = $('[data-son]'), pause = $('[data-pause]');
  let choixPause = false;
  const etat = () => { pause.setAttribute('aria-label', video.paused ? 'Lancer la vidéo' : 'Mettre la vidéo en pause'); pause.classList.toggle('arret', video.paused); };
  const lancer = () => video.play().catch(() => {}).finally(etat);
  const avecSon = () => { choixPause = false; video.muted = false; video.loop = false; video.currentTime = 0; video.controls = true; cadre.classList.add('sonore'); lancer(); };
  video.controls = false; cadre.classList.add('pret');
  video.addEventListener('play', etat); video.addEventListener('pause', etat);
  if (calme || navigator.connection?.saveData) { choixPause = true; video.pause(); } else { video.muted = true; lancer(); }
  etat();
  son.addEventListener('click', avecSon);
  pause.addEventListener('click', () => { choixPause = !video.paused; video.paused ? lancer() : video.pause(); });
  $('[data-lire-video]')?.addEventListener('click', (e) => { e.preventDefault(); video.scrollIntoView({ block: 'center', behavior: calme ? 'auto' : 'smooth' }); avecSon(); });
  new IntersectionObserver(([e]) => { if (!video.muted || choixPause) return; e.isIntersecting ? lancer() : video.pause(); }, { threshold: .15 }).observe(video);
}

if (!calme) {
  // Figures : elles se tracent à l'arrivée, puis bougent sous la souris ou le doigt
  const vivantes = new Map();
  $$('[data-figure]').forEach((svg) => {
    const slug = svg.dataset.figure, zone = svg.closest('.tuile') ?? svg.parentElement, e = { svg, slug, prete: false, v: repos[slug], cible: null, course: 0 };
    vivantes.set(svg, e);
    const bas = svg.getBoundingClientRect().top > innerHeight * .9;
    if (bas) svg.innerHTML = dessin(slug, 0);
    const suivre = () => { if (e.boucle) return; e.boucle = true; const pas = () => { if (e.cible === null) { const d = repos[slug] - e.v; if (Math.abs(d) < .004) { e.v = repos[slug]; svg.innerHTML = dessin(slug); e.boucle = false; return; } e.v += d * .12; } else e.v += (e.cible - e.v) * .16; svg.innerHTML = dessin(slug, 1, e.v); requestAnimationFrame(pas); }; requestAnimationFrame(pas); };
    const viser = (ev) => { if (!e.prete) return; e.course++; const r = svg.getBoundingClientRect(); e.cible = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)); suivre(); };
    zone.addEventListener('pointermove', viser); zone.addEventListener('pointerdown', viser);
    zone.addEventListener('pointerleave', () => { e.cible = null; });
  });
  const balayer = async (e, ms) => { const c = ++e.course, v0 = repos[e.slug]; await animer(ms, (x) => { if (e.course !== c || e.boucle) return false; const tour = e.slug === 'informatique' || e.slug === 'management' ? x * .999 : e.slug === 'durabilite-a' ? x : v0 + (x < .5 ? (1 - v0) : v0) * Math.sin(2 * Math.PI * x); e.v = tour; e.svg.innerHTML = dessin(e.slug, 1, tour); }); if (e.course === c && !e.boucle) { e.v = v0; e.svg.innerHTML = dessin(e.slug); } };
  const relais = []; let enCours = false;
  const passer = async () => { if (enCours) return; enCours = true; while (relais.length) { const e = relais.shift(); await attendre(250); await balayer(e, 2400); } enCours = false; };
  auPassage([...vivantes.keys()], async (svg) => {
    const e = vivantes.get(svg), rang = Math.max(0, $$('[data-figure]', svg.closest('.tuiles') ?? document).indexOf(svg)) % 4;
    await attendre(rang * 110);
    await animer(1100, (x) => { svg.innerHTML = dessin(e.slug, doux(x)); });
    svg.innerHTML = dessin(e.slug); e.prete = true;
    if (svg.closest('.grande')) { await attendre(400); for (let i = 0; i < 3 && !e.boucle; i++) await balayer(e, 4200); } else { relais.push(e); passer(); }
  }, .35);

  // Prix : il descend depuis le total des matières achetées séparément
  const nombres = $$('[data-depuis]');
  nombres.forEach((n) => { n.dataset.fin = n.textContent; });
  auPassage(nombres, (n) => { const a = +n.dataset.depuis, b = parseInt(n.dataset.fin, 10), unite = n.dataset.fin.replace(/^\d+/, ''); animer(1500, (x) => { n.textContent = Math.round(a + (b - a) * doux(x)) + unite; }).then(() => { n.textContent = n.dataset.fin; n.classList.add('arrive'); }); }, .9);

  // Blocs sous la ligne de flottaison
  const blocs = $$('.pile .encadre, .avis figure, .offre, .apercu img, .definitions > div, .etapes li, .ok.grand li, .contenu-liste li, .comparatif tbody tr');
  const caches = blocs.filter((b) => b.getBoundingClientRect().top > innerHeight * .95);
  caches.forEach((b) => b.classList.add('attend'));
  auPassage(caches, (b) => { const freres = [...b.parentElement.children].filter((x) => x.classList.contains('attend')); b.style.setProperty('--retard', `${Math.min(5, Math.max(0, freres.indexOf(b))) * 70}ms`); b.classList.add('entre'); b.classList.remove('attend'); }, .15);

  // Héros : les feuilles suivent la souris
  const objets = $('.hero-objets');
  if (objets && matchMedia('(hover: hover)').matches) $('.hero').addEventListener('pointermove', (e) => { objets.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); objets.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); });
}
