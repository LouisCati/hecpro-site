import { figure } from './figures.js?v=aa427ef6';

const SB = 'https://whenzhbcmlwuzolmnbjp.supabase.co', CLE = 'sb_publishable_PttpYQG1RliSIx7WiBpshA__TVhD8gO';
const app = document.getElementById('app');
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n = '\u00a0';

// ───────── Session
const lire = () => { try { return JSON.parse(localStorage.getItem('hecpro-session')); } catch { return null; } };
const ecrire = (s) => { session = s; try { s ? localStorage.setItem('hecpro-session', JSON.stringify(s)) : localStorage.removeItem('hecpro-session'); } catch { /* navigation privée */ } };
let session = lire();
const auth = async (chemin, corps) => { const r = await fetch(`${SB}/auth/v1/${chemin}`, { method: 'POST', headers: { apikey: CLE, 'content-type': 'application/json' }, body: JSON.stringify(corps) }); const d = await r.json().catch(() => ({})); return r.ok ? d : null; };
const garder = (d) => ecrire({ a: d.access_token, r: d.refresh_token, x: Date.now() + (d.expires_in - 60) * 1000, e: d.user?.email });
let renouvellement = null;
const jeton = async () => {
  if (!session) return null;
  if (Date.now() < session.x) return session.a;
  renouvellement ??= auth('token?grant_type=refresh_token', { refresh_token: session.r }).then((d) => { d ? garder(d) : ecrire(null); }).finally(() => { renouvellement = null; });
  await renouvellement; return session?.a ?? null;
};
class Refus extends Error {}
const appel = async (q, o = {}) => {
  const t = await jeton(); if (!t) throw new Refus('connexion');
  const r = await fetch(`${SB}/functions/v1/espace?${q}`, { ...o, headers: { apikey: CLE, authorization: `Bearer ${t}`, ...(o.headers ?? {}) } });
  if (r.ok) return r;
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) { ecrire(null); throw new Refus('connexion'); }
  throw new Refus(d.erreur ?? 'serveur');
};
const fonction = async (nom, corps) => { const r = await fetch(`${SB}/functions/v1/${nom}`, { method: 'POST', headers: { apikey: CLE, 'content-type': 'application/json' }, body: JSON.stringify(corps) }); return { ok: r.ok, ...(await r.json().catch(() => ({ erreur: 'serveur' }))) }; };

// ───────── Morceaux
const logo = document.getElementById('logo').innerHTML, RACINE = document.body.dataset.racine, AIDE = document.body.dataset.aide;
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const avance = (a, b) => `<span class="avance"><span class="rond" style="--p:${pct(a, b)}"></span>${a} sur ${b} terminés (${pct(a, b)}${n}%)</span>`;
const cadre = (contenu, actif = '') => `<div class="ep"><aside class="ep-cote"><a class="ep-logo" href="#/">${logo}</a><nav aria-label="Espace étudiant"><a href="#/"${actif === 'cours' ? ' aria-current="page"' : ''}>Mes cours</a><a href="${RACINE}formation/">Boutique</a><a href="${RACINE}coaching/">Coaching privé</a><a href="${AIDE}" rel="noopener">Aide sur WhatsApp</a></nav><div class="ep-compte"><span>${h(session?.e)}</span><button type="button" data-sortir>Se déconnecter</button></div></aside><main class="ep-main" id="contenu">${contenu}</main></div>`;
const message = (titre, texte, lien = '') => `<div class="ep-message"><h1>${titre}</h1><p>${texte}</p>${lien}</div>`;
const SIGNE = { document: '<path d="M4 4h12M4 8h12M4 12h12M4 16h7"/>', quiz: '<path d="M4 5.5l2 2 3-3.5M4 13.5l2 2 3-3.5M12 6h5M12 14h5"/>', video: '<path d="M6 4l10 6-10 6z"/>' };
const signe = (g) => `<svg class="signe" viewBox="0 0 20 20" aria-hidden="true">${SIGNE[g]}</svg>`;
const GENRE = { document: 'Document', quiz: 'Quiz', video: 'Vidéo' };

// ───────── Vues
const memoire = new Map();
const matiere = async (slug, frais = false) => { if (frais || !memoire.has(slug)) memoire.set(slug, await (await appel(`a=matiere&m=${encodeURIComponent(slug)}`)).json()); return memoire.get(slug); };

const vueConnexion = () => {
  app.innerHTML = `<main class="ep-entree" id="contenu"><div class="ep-entree-carte"><a class="ep-logo" href="${RACINE}" aria-label="Retour au site HEC Pro">${logo}</a><h1>Accède à tes cours</h1><form id="f1"><label for="email">L’adresse email de ton achat</label><input id="email" name="email" type="email" autocomplete="email" required><button class="bouton">Recevoir mon code</button></form><form id="f2" hidden><label for="code">Le code à 6 chiffres reçu par email</label><input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,8}" required><button class="bouton">Entrer</button><button class="lien" type="button" data-retour>Changer d’adresse</button></form><p class="etat" role="status"></p><p class="petit">Pas encore de pack ? <a href="${RACINE}formation/">Comparer les packs</a></p></div></main>`;
  const f1 = app.querySelector('#f1'), f2 = app.querySelector('#f2'), etat = app.querySelector('.etat'); let email = '';
  const TEXTES = { email: `L’envoi des codes n’est pas disponible pour l’instant. <a href="${AIDE}" rel="noopener">Écris-nous sur WhatsApp</a>.`, attendre: 'Un code vient d’être envoyé. Attends une minute avant d’en demander un autre.', adresse: 'Cette adresse email n’est pas valide. Vérifie-la.' };
  f1.addEventListener('submit', async (ev) => { ev.preventDefault(); email = f1.email.value.trim().toLowerCase(); etat.textContent = 'Envoi du code…'; const r = await fonction('connexion', { email }); if (!r.ok && r.erreur !== 'attendre') { etat.innerHTML = TEXTES[r.erreur] ?? 'Le code n’est pas parti. Réessaie dans un instant.'; return; } f1.hidden = true; f2.hidden = false; f2.code.focus(); etat.textContent = r.erreur ? TEXTES.attendre : `Si ${email} a acheté un pack, un code vient d’arriver. Regarde aussi dans les spams.`; });
  f2.addEventListener('submit', async (ev) => { ev.preventDefault(); etat.textContent = 'Vérification…'; const d = await auth('verify', { type: 'email', email, token: f2.code.value.replace(/\s/g, '') }); if (!d?.access_token) { etat.textContent = 'Ce code est faux ou expiré. Vérifie-le ou demandes-en un nouveau.'; return; } garder(d); location.hash = '#/'; afficher(); });
  f2.querySelector('[data-retour]').addEventListener('click', () => { f2.hidden = true; f1.hidden = false; etat.textContent = ''; f1.email.focus(); });
};

const vueCours = async () => {
  const d = await (await appel('a=accueil')).json();
  const ouverts = d.produits.filter((p) => p.genre === 'matiere' && p.ouvert), fermes = d.produits.filter((p) => p.genre === 'matiere' && !p.ouvert);
  const carte = (p) => `<a class="ep-carte" href="#/cours/${p.slug}" data-nom="${h(p.nom.toLowerCase())}"><span class="quadrille">${figure(p.slug, true)}</span><strong>${h(p.nom)}</strong>${avance(p.faites, p.total)}</a>`;
  const ferme = (p) => `<a class="ep-carte ferme" href="${RACINE}${p.slug}/"><span class="quadrille">${figure(p.slug, true)}</span><strong>${h(p.nom)}</strong><span>${p.prix_chf}${n}CHF</span></a>`;
  app.innerHTML = cadre(`<header class="ep-titre"><h1>Mes cours</h1>${ouverts.length > 3 ? '<input type="search" placeholder="Rechercher un cours" aria-label="Rechercher un cours">' : ''}</header>${ouverts.length ? `<div class="ep-grille">${ouverts.map(carte).join('')}</div>` : `<p class="ep-vide">Aucun cours n’est lié à ${h(d.email)}. Si tu as payé avec une autre adresse, reconnecte-toi avec celle-ci ou <a href="${AIDE}" rel="noopener">écris-nous</a>.</p>`}${fermes.length ? `<h2>Pas encore dans ton espace</h2><div class="ep-grille petite">${fermes.map(ferme).join('')}</div>` : ''}`, 'cours');
  app.querySelector('[type=search]')?.addEventListener('input', (e) => { const q = e.target.value.trim().toLowerCase(); app.querySelectorAll('.ep-grille:not(.petite) .ep-carte').forEach((c) => { c.hidden = !c.dataset.nom.includes(q); }); });
};

const parSection = (lecons) => lecons.reduce((a, l) => { const s = a.at(-1); s?.[0] === l.section ? s[1].push(l) : a.push([l.section, [l]]); return a; }, []);
const ligne = (slug, l, actif) => `<li><a href="#/lecon/${slug}/${l.id}"${actif ? ' aria-current="page"' : ''}>${signe(l.genre)}<span>${h(l.titre)}</span><span class="sr">${GENRE[l.genre]}${l.faite ? ', terminé' : ''}</span>${l.faite ? '<svg class="faite" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg>' : ''}</a></li>`;

const vueMatiere = async (slug) => {
  const d = await matiere(slug, true), faites = d.lecons.filter((l) => l.faite).length, suite = d.lecons.find((l) => !l.faite) ?? d.lecons[0];
  app.innerHTML = cadre(`<a class="ep-retour" href="#/">Mes cours</a><div class="ep-matiere"><div><h1>${h(d.nom)}</h1><div class="barre" style="--p:${pct(faites, d.lecons.length)}"></div><p>${faites} sur ${d.lecons.length} terminés (${pct(faites, d.lecons.length)}${n}%)</p>${parSection(d.lecons).map(([s, l]) => `<details open><summary>${h(s)}<span>${l.filter((x) => x.faite).length}/${l.length}</span></summary><ul>${l.map((x) => ligne(slug, x)).join('')}</ul></details>`).join('')}</div><div class="ep-fiche"><div class="quadrille">${figure(slug, true)}</div>${suite ? `<a class="bouton" href="#/lecon/${slug}/${suite.id}">${faites ? 'Continuer' : 'Commencer'}</a><p>${faites ? 'Prochaine leçon' : 'Première leçon'} : ${h(suite.titre)}</p>` : ''}</div></div>`, 'cours');
};

// Chaque page arrive comme une image, redessinée avec l'adresse de l'étudiant par-dessus
const filigrane = (c, x) => { const t = session?.e ?? '', f = Math.round(c.width / 42); x.save(); x.globalAlpha = .1; x.fillStyle = '#07363a'; x.font = `600 ${f}px Figtree,sans-serif`; x.translate(c.width / 2, c.height / 2); x.rotate(-.5); const pas = x.measureText(t).width + f * 3, R = Math.hypot(c.width, c.height) / 2; for (let y = -R, i = 0; y < R; y += f * 9, i++) for (let X = -R - (i % 2) * pas / 2; X < R; X += pas) x.fillText(t, X, y); x.restore(); };
let arret = () => {};
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const vueLecon = async (slug, id) => {
  const d = await matiere(slug), i = d.lecons.findIndex((l) => l.id === +id), l = d.lecons[i];
  if (!l) throw new Refus('acces');
  const av = d.lecons[i - 1], ap = d.lecons[i + 1];
  app.innerHTML = `<div class="lec"><header class="lec-haut"><a class="ep-retour" href="#/cours/${slug}">${h(d.nom)}</a><h1>${h(l.titre)}</h1><button type="button" class="bouton clair" data-faite aria-pressed="${l.faite}">${l.faite ? 'Terminé' : 'Marquer comme terminé'}</button></header><nav class="lec-plan" aria-label="Leçons de ${h(d.nom)}">${parSection(d.lecons).map(([s, x]) => `<h2>${h(s)}</h2><ul>${x.map((y) => ligne(slug, y, y.id === l.id)).join('')}</ul>`).join('')}</nav><main class="lec-zone" id="contenu" tabindex="-1"><div class="lec-contenu genre-${l.genre}"></div><div class="lec-suite">${av ? `<a class="bouton clair" href="#/lecon/${slug}/${av.id}">Précédent</a>` : '<span></span>'}${ap ? `<button type="button" class="bouton" data-suite>Terminer et continuer</button>` : ''}</div></main></div>`;
  app.querySelector('.lec-plan [aria-current]')?.scrollIntoView({ block: 'center' }); scrollTo(0, 0);
  const marquer = async (fait) => { await appel(`a=terminer&lecon=${l.id}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fait }) }); l.faite = fait; };
  const b = app.querySelector('[data-faite]');
  b.addEventListener('click', async () => { b.disabled = true; try { await marquer(!l.faite); b.textContent = l.faite ? 'Terminé' : 'Marquer comme terminé'; b.setAttribute('aria-pressed', l.faite); } finally { b.disabled = false; } });
  app.querySelector('[data-suite]')?.addEventListener('click', async () => { await marquer(true).catch(() => {}); location.hash = `#/lecon/${slug}/${ap.id}`; });
  const zone = app.querySelector('.lec-contenu');
  if (l.genre === 'quiz') {
    const html = await (await appel(`a=quiz&lecon=${l.id}`)).text(), f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts'); f.title = l.titre; f.srcdoc = html; zone.append(f);
  } else if (l.genre === 'video') {
    const v = await (await appel(`a=video&lecon=${l.id}`)).json();
    zone.innerHTML = v.origine === 'google-drive' && /^[\w-]+$/.test(v.reference ?? '') ? `<iframe title="${h(l.titre)}" src="https://drive.google.com/file/d/${v.reference}/preview" allow="autoplay; fullscreen" allowfullscreen></iframe>` : '<p>Cette vidéo arrive bientôt.</p>';
  } else {
    zone.innerHTML = Array.from({ length: l.nb_pages }, (_, k) => `<div class="page" data-page="${k + 1}" role="img" aria-label="Page ${k + 1} sur ${l.nb_pages}"></div>`).join('') + `<p class="lec-compte" aria-hidden="true"><span>1</span> / ${l.nb_pages}</p>`;
    const compte = zone.querySelector('.lec-compte span'), file = []; let actifs = 0, vivant = true;
    const charger = async (p) => {
      for (let essai = 0; vivant && essai < 6; essai++) {
        try { const img = await createImageBitmap(await (await appel(`a=page&lecon=${l.id}&n=${p.dataset.page}`)).blob()); if (!vivant || !p.dataset.vue) return; const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); filigrane(c, x); p.style.aspectRatio = `${img.width}/${img.height}`; p.replaceChildren(c); img.close(); return; } catch (e) { if (e.message === 'limite') { p.textContent = 'Tu avances très vite. La page arrive dans quelques secondes.'; await pause(8000); } else if (e.message === 'connexion') { afficher(); return; } else await pause(1200 * (essai + 1)); }
      }
      if (vivant && !p.firstElementChild) p.textContent = 'Cette page n’a pas pu se charger. Recharge la leçon.';
    };
    const tourner = () => { while (actifs < 3 && file.length) { const p = file.shift(); if (!p.dataset.vue || p.firstElementChild) continue; actifs++; charger(p).finally(() => { actifs--; tourner(); }); } };
    const o = new IntersectionObserver((es) => { for (const e of es) { if (e.isIntersecting) { e.target.dataset.vue = '1'; file.push(e.target); } else if (e.target.dataset.vue) { delete e.target.dataset.vue; e.target.replaceChildren(); } } tourner(); }, { rootMargin: '1400px 0px' });
    const o2 = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) compte.textContent = e.target.dataset.page; }, { rootMargin: '-45% 0px -45% 0px' });
    zone.querySelectorAll('.page').forEach((p) => { o.observe(p); o2.observe(p); });
    arret = () => { vivant = false; o.disconnect(); o2.disconnect(); };
  }
};

const vueAcheter = async (slug) => {
  app.innerHTML = `<main class="ep-entree" id="contenu"><div class="ep-entree-carte">${message('Un instant', 'On ouvre la page de paiement.')}</div></main>`;
  const r = await fonction('paiement', { produit: slug });
  if (r.url?.startsWith('https://checkout.stripe.com/')) location.assign(r.url);
  else app.querySelector('.ep-entree-carte').innerHTML = message('Le paiement n’est pas encore ouvert ici', 'Reviens sur la page du pack pour l’acheter.', `<a class="bouton" href="${RACINE}formation/">Voir les packs</a>`);
};
const vueMerci = () => { app.innerHTML = `<main class="ep-entree" id="contenu"><div class="ep-entree-carte">${message('Merci, ton pack est ouvert', 'Connecte-toi avec l’adresse email que tu viens d’utiliser pour payer.', '<a class="bouton" href="#/">Accéder à mes cours</a>')}</div></main>`; };

// ───────── Navigation
const afficher = async () => {
  arret(); arret = () => {};
  const [, vue, a, b] = location.hash.split('/');
  try {
    if (vue === 'acheter') return await vueAcheter(a);
    if (vue === 'merci') return vueMerci();
    if (!await jeton()) return vueConnexion();
    if (!app.querySelector('.ep,.lec')) app.innerHTML = '<p class="ep-charge" role="status">Chargement…</p>';
    if (vue === 'cours') await vueMatiere(a); else if (vue === 'lecon') await vueLecon(a, b); else await vueCours();
  } catch (e) {
    if (e.message === 'connexion') return vueConnexion();
    app.innerHTML = cadre(message(e.message === 'acces' ? 'Ce cours n’est pas dans ton pack' : 'La page n’a pas pu se charger', e.message === 'acces' ? 'Tu peux l’ajouter depuis la boutique.' : 'Vérifie ta connexion, puis recharge la page.', `<a class="bouton" href="${e.message === 'acces' ? RACINE + 'formation/' : '#/'}">${e.message === 'acces' ? 'Voir la boutique' : 'Mes cours'}</a>`));
  }
};
addEventListener('hashchange', afficher);
document.addEventListener('click', (e) => { if (e.target.closest('[data-sortir]')) { const s = session; ecrire(null); memoire.clear(); if (s) fetch(`${SB}/auth/v1/logout`, { method: 'POST', headers: { apikey: CLE, authorization: `Bearer ${s.a}` } }).catch(() => {}); location.hash = '#/'; vueConnexion(); } });
document.addEventListener('contextmenu', (e) => { if (e.target.closest('.lec-contenu')) e.preventDefault(); });
document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && ['p', 's'].includes(e.key.toLowerCase()) && app.querySelector('.lec')) e.preventDefault(); });
afficher();
