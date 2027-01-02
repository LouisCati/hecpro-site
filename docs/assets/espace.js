import { figure, dessin } from './figures.js?v=ea2eebd1';

const SB = 'https://whenzhbcmlwuzolmnbjp.supabase.co', CLE = 'sb_publishable_PttpYQG1RliSIx7WiBpshA__TVhD8gO';
const app = document.getElementById('app');
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n = '\u00a0';

// ───────── Session
const lire = () => { try { return JSON.parse(localStorage.getItem('hecpro-session')); } catch { return null; } };
const ecrire = (s) => { session = s; try { s ? localStorage.setItem('hecpro-session', JSON.stringify(s)) : localStorage.removeItem('hecpro-session'); } catch { /* navigation privée */ } };
let session = lire();
const auth = async (chemin, corps) => { const r = await fetch(`${SB}/auth/v1/${chemin}`, { method: 'POST', headers: { apikey: CLE, 'content-type': 'application/json' }, body: JSON.stringify(corps) }); return { ...(await r.json().catch(() => ({}))), statut: r.status }; };
const garder = (d) => ecrire({ a: d.access_token, r: d.refresh_token, x: Date.now() + (d.expires_in - 60) * 1000, e: d.user?.email });
// L'étudiant reste connecté : la session se prolonge toute seule. Une clé de renouvellement ne sert qu'une fois,
// donc un seul onglet à la fois la demande, et les autres reprennent la nouvelle. Une panne ou une coupure ne déconnecte jamais.
const seul = (f) => navigator.locks ? navigator.locks.request('hecpro-session', f) : f();
let renouvellement = null;
const renouveler = () => renouvellement ??= seul(async () => {
  const autre = lire(); if (autre && session && autre.r !== session.r) session = autre;
  if (!session || Date.now() < session.x) return;
  const d = await auth('token?grant_type=refresh_token', { refresh_token: session.r });
  if (d.access_token) garder(d); else if ([400, 401, 403].includes(d.statut)) ecrire(null); else throw new Refus('serveur');
}).finally(() => { renouvellement = null; });
const jeton = async () => { if (session && Date.now() >= session.x) await renouveler(); return session?.a ?? null; };
// Connexion ou déconnexion dans un autre onglet
addEventListener('storage', (e) => { if (e.key !== 'hecpro-session') return; const avant = session?.e; session = lire(); if (session?.e !== avant) { memoire.clear(); pagesLues.clear(); afficher(); } });
class Refus extends Error {}
const appel = async (q, o = {}, essai = 0) => {
  const t = await jeton(); if (!t) throw new Refus('connexion');
  const r = await fetch(`${SB}/functions/v1/espace?${q}`, { ...o, headers: { apikey: CLE, authorization: `Bearer ${t}`, ...(o.headers ?? {}) } });
  if (r.ok) { r.jeton = t; return r; }
  const d = await r.json().catch(() => ({}));
  // Une session refusée est d'abord renouvelée, on ne redemande l'email que si elle est vraiment finie
  if (r.status === 401 && d.erreur !== 'appareils' && !essai) { if (session?.a === t) session.x = 0; return appel(q, o, 1); }
  if (r.status === 401) { ecrire(null); memoire.clear(); if (d.erreur === 'appareils') avisConnexion = 'Cet appareil a été déconnecté. Ton compte reste ouvert sur trois appareils au maximum. Reconnecte-toi pour reprendre ici.'; throw new Refus('connexion'); }
  r.erreur = d.erreur; throw new Refus(d.erreur ?? 'serveur');
};
// Les pages et les quiz voyagent chiffrés avec la session : enregistrés depuis le navigateur, ils sont illisibles
const ouvrir = async (q) => {
  const r = await appel(q), t = r.jeton, iv = Uint8Array.from(atob(r.headers.get('x-n') ?? ''), (c) => c.charCodeAt(0));
  const cle = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`hecpro.${t}`)), 'AES-CTR', false, ['decrypt']);
  return crypto.subtle.decrypt({ name: 'AES-CTR', counter: iv, length: 64 }, cle, await r.arrayBuffer());
};
let avisConnexion = '';
const garde = (cle, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(cle) ?? 'null'); localStorage.setItem(cle, JSON.stringify(v)); } catch { return null; } };
const fonction = async (nom, corps) => { const r = await fetch(`${SB}/functions/v1/${nom}`, { method: 'POST', headers: { apikey: CLE, 'content-type': 'application/json' }, body: JSON.stringify(corps) }); return { ok: r.ok, ...(await r.json().catch(() => ({ erreur: 'serveur' }))) }; };

// ───────── Morceaux
const logo = document.getElementById('logo').innerHTML, RACINE = document.body.dataset.racine, AIDE = document.body.dataset.aide;
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const avance = (a, b) => `<span class="avance"><span class="rond" style="--p:${pct(a, b)}"></span>${a} sur ${b} terminés (${pct(a, b)}${n}%)</span>`;
const cadre = (contenu, actif = '') => `<div class="ep"><aside class="ep-cote"><a class="ep-logo" href="#/">${logo}</a><nav aria-label="Espace étudiant"><a href="#/"${actif === 'cours' ? ' aria-current="page"' : ''}>Mes cours</a><a href="${RACINE}formation/">Boutique</a><a href="${RACINE}coaching/">Coaching privé</a><a href="${AIDE}" rel="noopener">Aide sur WhatsApp</a></nav><div class="ep-compte"><span>${h(session?.e)}</span><button type="button" data-sortir="ici">Se déconnecter</button><button type="button" class="discret" data-sortir="partout">Fermer tous mes appareils</button></div></aside><main class="ep-main" id="contenu">${contenu}</main></div>`;
const message = (titre, texte, lien = '') => `<div class="ep-message"><h1>${titre}</h1><p>${texte}</p>${lien}</div>`;
const SIGNE = { document: '<path d="M4 4h12M4 8h12M4 12h12M4 16h7"/>', quiz: '<path d="M4 5.5l2 2 3-3.5M4 13.5l2 2 3-3.5M12 6h5M12 14h5"/>', video: '<path d="M6 4l10 6-10 6z"/>' };
const signe = (g) => `<svg class="signe" viewBox="0 0 20 20" aria-hidden="true">${SIGNE[g]}</svg>`;
const GENRE = { document: 'Document', quiz: 'Quiz', video: 'Vidéo' };

// ───────── Progression : la figure de chaque matière se dessine à mesure que l'étudiant avance
const svg = (c, d) => `<svg class="figure${c}" viewBox="0 0 320 200" aria-hidden="true">${d}</svg>`;
const trace = (slug, q) => `<span class="quadrille trace">${q < 1 ? svg(' fantome', dessin(slug)) : ''}${q ? svg(' encre', dessin(slug, q)) : ''}</span>`;
const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'], s1 = (k, un, des) => `${k}${n}${k > 1 ? des : un}`;
const COCHE = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg>';
const semaine = (r) => {
  const ici = r.jours.includes(r.jour), phrase = r.serie > 1 ? `${r.serie}${n}jours de suite` : ici ? 'Ta journée est cochée' : 'Ouvre une leçon pour cocher ta journée';
  const suite = r.serie > 1 && !ici ? 'Ouvre une leçon aujourd’hui pour continuer.' : r.semaine ? `${s1(r.semaine, 'leçon terminée', 'leçons terminées')} cette semaine.` : ici ? 'Termine une leçon pour faire avancer ta figure.' : 'Une seule suffit.';
  return `<section class="ep-semaine" aria-label="Ta semaine"><ol>${JOURS.map((j, i) => { const fait = r.jours.includes(i + 1), auj = r.jour === i + 1; return `<li class="${fait ? 'fait' : ''}${auj ? ' auj' : ''}"><span aria-hidden="true">${j[0]}</span><i>${fait ? COCHE : ''}</i><span class="sr">${j}${auj ? ', aujourd’hui' : ''}${fait ? ', étudié' : ''}</span></li>`; }).join('')}</ol><p><strong>${phrase}</strong>${suite}</p></section>`;
};
const ETAPES = [['1', 'Première leçon', (r) => [r.faites, 1]], ['10', 'Dix leçons', (r) => [r.faites, 10], (a) => `${a} sur 10`], ['§', 'Premier chapitre', (r) => [r.chapitres, 1]], ['80', 'Un quiz à 80 %', (r) => [r.quiz, 80], (a) => a ? `Ton meilleur : ${a}${n}%` : ''], ['7j', 'Sept jours de suite', (r) => [r.record, 7], (a) => a > 1 ? `Ton record : ${a} jours` : ''], ['✓', 'Une matière entière', (r) => [r.matieres, 1]]];
const etapes = (r) => {
  const faites = ETAPES.filter(([, , f]) => { const [a, b] = f(r); return a >= b; }).map((e) => e[1]), vues = garde('hecpro-etapes'), neuves = vues ? faites.filter((x) => !vues.includes(x)) : [];
  garde('hecpro-etapes', [...new Set([...(vues ?? []), ...faites])]);
  return { neuves, html: `<h2>Tes étapes</h2><ul class="ep-etapes">${ETAPES.map(([m, nom, f, reste]) => { const [a, b] = f(r), ok = a >= b; return `<li class="${ok ? 'fait' : ''}${neuves.includes(nom) ? ' neuve' : ''}"><span class="tampon" aria-hidden="true">${m === '✓' ? COCHE : m}</span><strong>${nom.replace(' %', `${n}%`)}</strong><span>${ok ? 'Franchie' : reste?.(a) || 'À venir'}</span></li>`; }).join('')}</ul>` };
};
// Fin d'un chapitre ou d'une matière : la figure avance sous les yeux de l'étudiant
let finFete; const feter = (slug, nom, titre, texte, avant, apres) => {
  clearTimeout(finFete); document.getElementById('fete')?.remove(); const z = document.createElement('div'); z.id = 'fete'; z.setAttribute('role', 'status');
  const dessinable = slug !== 'pack-decouverte'; z.innerHTML = `${dessinable ? trace(slug, calme ? apres : Math.max(avant, .01)) : ''}<div><strong>${titre}</strong><p>${texte}</p></div><button type="button" aria-label="Fermer">×</button>`;
  const fermer = () => { z.classList.remove('vu'); setTimeout(() => z.remove(), 300); }; z.querySelector('button').onclick = fermer; document.body.append(z); requestAnimationFrame(() => requestAnimationFrame(() => z.classList.add('vu'))); finFete = setTimeout(fermer, 7000);
  const e = z.querySelector('.encre'); if (!e || calme) return; const t0 = performance.now() + 450, pas = (t) => { if (!z.isConnected) return; const k = Math.min(1, Math.max(0, (t - t0) / 1400)), q = avant + (apres - avant) * (1 - (1 - k) ** 3); e.innerHTML = dessin(slug, Math.max(q, .01)); if (k < 1) requestAnimationFrame(pas); else if (apres === 1) z.querySelector('.fantome')?.remove(); }; requestAnimationFrame(pas);
};

// ───────── Vues
const memoire = new Map();
const matiere = async (slug, frais = false) => { if (frais || !memoire.has(slug)) memoire.set(slug, await (await appel(`a=matiere&m=${encodeURIComponent(slug)}`)).json()); return memoire.get(slug); };

const vueConnexion = (lien) => {
  const avis = avisConnexion; avisConnexion = '';
  app.innerHTML = `<main class="ep-entree" id="contenu"><div class="ep-entree-carte"><a class="ep-logo" href="${RACINE}" aria-label="Retour au site HEC Pro">${logo}</a><h1>Accède à tes cours</h1><form id="f1"><label for="email">L’adresse email de ton achat</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" required><button class="bouton">Recevoir mon code</button></form><form id="f2" hidden><label for="code">Le code à 6 chiffres reçu par email</label><input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" pattern="[0-9 ]{6,7}" required><button class="bouton">Entrer</button><div class="ep-liens"><button class="lien" type="button" data-renvoi disabled></button><button class="lien" type="button" data-retour>Changer d’adresse</button></div></form><p class="etat" role="status">${avis}</p><p class="petit">Une seule fois suffit : tu restes connecté sur cet appareil.</p><p class="petit">Pas encore de pack ? <a href="${RACINE}formation/">Comparer les packs</a></p></div></main>`;
  const f1 = app.querySelector('#f1'), f2 = app.querySelector('#f2'), etat = app.querySelector('.etat'), renvoi = f2.querySelector('[data-renvoi]');
  let email = garde('hecpro-email') ?? '', occupe = false, minuteur;
  f1.email.value = email;
  const TEXTES = { email: `L’envoi des codes n’est pas disponible pour l’instant. <a href="${AIDE}" rel="noopener">Écris-nous sur WhatsApp</a>.`, attendre: 'Un code vient déjà de partir. Attends une minute avant d’en demander un autre.', adresse: 'Cette adresse email n’est pas valide. Vérifie-la.', faux: 'Ce code est faux. Vérifie les 6 chiffres.', expire: 'Ce code n’est plus valable. Demande-en un nouveau.', bloque: 'Trop d’essais avec ce code. Demande-en un nouveau.' };
  const dire = (html) => { etat.innerHTML = html; };
  const attente = () => { clearInterval(minuteur); let s = 60; renvoi.disabled = true; const pas = () => { renvoi.textContent = s ? `Renvoyer un code dans ${s} s` : 'Renvoyer un code'; renvoi.disabled = s > 0; if (!s--) clearInterval(minuteur); }; pas(); minuteur = setInterval(pas, 1000); };
  const tenter = async (bouton, f) => { if (occupe) return; occupe = true; bouton.disabled = true; try { await f(); } catch { dire('La connexion au serveur a échoué. Vérifie ton internet, puis réessaie.'); } finally { occupe = false; if (bouton !== renvoi) bouton.disabled = false; } };
  const demander = async () => {
    dire('Envoi du code…'); const d = await fonction('connexion', { email });
    if (!d.ok && d.erreur !== 'attendre') { dire(TEXTES[d.erreur] ?? 'Le code n’est pas parti. Réessaie dans un instant.'); return; }
    garde('hecpro-email', email); f1.hidden = true; f2.hidden = false; f2.code.value = ''; f2.code.focus(); attente();
    dire(d.erreur ? TEXTES.attendre : `Si ${h(email)} a acheté un pack, un code vient d’arriver. Il est valable dix minutes. Regarde aussi dans les spams.`);
  };
  f1.addEventListener('submit', (ev) => { ev.preventDefault(); email = f1.email.value.trim().toLowerCase(); tenter(f1.querySelector('button'), demander); });
  renvoi.addEventListener('click', () => tenter(renvoi, demander));
  f2.addEventListener('submit', (ev) => { ev.preventDefault(); tenter(f2.querySelector('button'), async () => {
    dire('Vérification…'); const d = await fonction('connexion', { email, code: f2.code.value });
    if (!d.session) { dire(TEXTES[d.erreur] ?? 'La vérification a échoué. Réessaie dans un instant.'); f2.code.select(); return; }
    clearInterval(minuteur); if (session?.e !== email) { memoire.clear(); pagesLues.clear(); } garder(d.session); if (/^#\/(merci|acheter)/.test(location.hash)) location.hash = '#/'; await afficher();
  }); });
  // Le sixième chiffre valide tout seul
  f2.code.addEventListener('input', () => { if (f2.code.value.replace(/\D/g, '').length === 6) f2.requestSubmit(); });
  // Lien reçu par email : l'adresse et le code sont déjà dedans
  if (lien) { [email, f2.code.value] = lien; f1.email.value = email; garde('hecpro-email', email); f1.hidden = true; f2.hidden = false; attente(); f2.requestSubmit(); }
  f2.querySelector('[data-retour]').addEventListener('click', () => { clearInterval(minuteur); f2.hidden = true; f1.hidden = false; dire(''); f1.email.focus(); });
};

const NOMS = { 'pack-decouverte': 'Pack Découverte' };
const vignette = (slug, q) => slug === 'pack-decouverte' ? `<img src="${RACINE}assets/img/pack-decouverte-560.webp" alt="" width="560" height="420" loading="lazy">` : q === undefined ? `<span class="quadrille">${figure(slug, true)}</span>` : trace(slug, q);
const vueCours = async () => {
  const d = memoire.get('accueil');
  const cours = d.produits.filter((p) => p.genre === 'matiere' || p.total), ouverts = cours.filter((p) => p.ouvert), fermes = cours.filter((p) => !p.ouvert && p.genre === 'matiere');
  const carte = (p) => `<a class="ep-carte" href="#/cours/${p.slug}" data-slug="${p.slug}" data-nom="${h(p.nom.toLowerCase())}">${vignette(p.slug, p.total ? p.faites / p.total : 0)}<strong>${h(p.nom)}</strong>${avance(p.faites, p.total)}</a>`;
  const ferme = (p) => `<a class="ep-carte ferme" href="${RACINE}${p.slug}/">${vignette(p.slug)}<strong>${h(p.nom)}</strong><span>${p.prix_chf}${n}CHF</span></a>`;
  const l = d.derniere, mat = l && cours.find((p) => p.slug === l.matiere), ou = l?.page > 1 ? `, page ${l.page}${l.pages ? ` sur ${l.pages}` : ''}` : '';
  const reprise = l ? `<a class="ep-reprise" href="#/lecon/${l.matiere}/${l.id}${l.page > 1 ? `/${l.page}` : ''}"><span class="mat">${h(mat?.nom ?? '')}${ou}</span><strong>${h(l.titre)}</strong>${l.pages > 1 ? `<span class="barre" style="--p:${pct(l.page ?? 1, l.pages)}"></span>` : ''}<span class="bouton">Reprendre</span></a>` : ouverts.length ? `<a class="ep-reprise" href="#/cours/${ouverts[0].slug}"><span class="mat">Pour commencer</span><strong>Ouvre ta première leçon, ta progression se dessine ensuite toute seule</strong><span class="bouton">Commencer</span></a>` : '';
  const r = ouverts.length ? d.rythme : null, et = r ? etapes(r) : null;
  await poser(cadre(`<header class="ep-titre"><h1>Mes cours</h1>${ouverts.length > 3 ? '<input type="search" placeholder="Rechercher un cours" aria-label="Rechercher un cours">' : ''}</header>${reprise || r ? `<div class="ep-tete">${reprise}${r ? semaine(r) : ''}</div>` : ''}${ouverts.length ? `<div class="ep-grille">${ouverts.map(carte).join('')}</div>` : `<p class="ep-vide">Aucun cours n’est lié à ${h(d.email)}. Si tu as payé avec une autre adresse, reconnecte-toi avec celle-ci ou <a href="${AIDE}" rel="noopener">écris-nous</a>.</p>`}${et?.html ?? ''}${fermes.length ? `<h2>Pas encore dans ton espace</h2><div class="ep-grille petite">${fermes.map(ferme).join('')}</div>` : ''}`, 'cours'));
  filtrer('.ep-grille:not(.petite) .ep-carte');
  if (et?.neuves.length) annoncer(`Étape franchie : ${et.neuves.at(-1)}`);
  // Le cours se charge dès que la souris passe dessus
  app.querySelectorAll('[data-slug]').forEach((c) => c.addEventListener('pointerenter', () => matiere(c.dataset.slug).catch(() => {}), { once: true }));
};
const plat = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const filtrer = (cible) => app.querySelector('[type=search]')?.addEventListener('input', (e) => {
  const q = plat(e.target.value.trim()); app.querySelectorAll(cible).forEach((c) => { c.hidden = !plat(c.dataset.nom).includes(q); });
  app.querySelectorAll('.ep-matiere details').forEach((d) => { d.hidden = !d.querySelector('li:not([hidden])'); if (q) d.open = true; });
});

const parSection = (lecons) => lecons.reduce((a, l) => { const s = a.at(-1); s?.[0] === l.section ? s[1].push(l) : a.push([l.section, [l]]); return a; }, []);
// Le vu : rouge tant que la leçon reste à faire, vert dès qu'elle est terminée
const vu = (l, texte) => `<button type="button" class="rond-vu${texte === undefined ? '' : ' grand'}" data-vu="${l.id}" aria-pressed="${l.faite}" title="${l.faite ? 'Terminé' : 'Marquer comme terminé'}"${texte ? '' : ` aria-label="Terminé : ${h(l.titre)}"`}><i>${COCHE}</i>${texte ? `<span>${l.faite ? 'Terminé' : 'J’ai terminé'}</span>` : ''}</button>`;
const info = (l) => l.genre === 'document' && l.nb_pages ? `${l.nb_pages}${n}p.` : l.genre === 'quiz' && l.meilleur != null ? `${l.meilleur}${n}%` : '';
const ligne = (slug, l, actif, large) => `<li data-nom="${h(l.titre)}" data-genre="${l.genre}"${l.faite ? ' data-faite' : ''}><a href="#/lecon/${slug}/${l.id}"${actif ? ' aria-current="page"' : ''}>${signe(l.genre)}<span>${h(l.titre)}</span><span class="sr">${GENRE[l.genre]}${large && l.genre === 'quiz' && l.meilleur != null ? ', meilleur résultat' : ''}</span>${large ? `<span class="info">${info(l)}</span>` : ''}</a>${vu(l)}</li>`;

// L'affichage change tout de suite, le serveur suit
const appliquerVu = (slug, d, l, fait) => {
  const avant = l.faite; l.faite = fait; memoire.delete('accueil');
  app.querySelectorAll(`[data-vu="${l.id}"]`).forEach((b) => { b.setAttribute('aria-pressed', fait); b.title = fait ? 'Terminé' : 'Marquer comme terminé'; const t = b.querySelector('span'); if (t) t.textContent = fait ? 'Terminé' : 'J’ai terminé'; b.classList.toggle('vient', fait && !avant); b.closest('li')?.toggleAttribute('data-faite', fait); });
  if (app.querySelector('.ep-matiere')) compter(slug, d);
  if (avant === fait) return; document.getElementById('fete')?.remove(); if (!fait) return;
  const k = d.lecons.filter((x) => x.faite).length, N = d.lecons.length, chapitre = d.lecons.filter((x) => x.section === l.section);
  if (k === N) feter(slug, d.nom, 'Matière terminée', `Tu as fait les ${N} leçons de ${h(d.nom)}. Bravo.`, (k - 1) / N, 1);
  else if (chapitre.length > 1 && chapitre.every((x) => x.faite)) feter(slug, d.nom, 'Chapitre terminé', `${h(l.section)}, ${chapitre.length} leçons. Tu en es à ${k} sur ${N} en ${h(d.nom)}.`, (k - chapitre.length) / N, k / N);
};
// Deux pressions rapides partent dans l'ordre, et seule la dernière compte
const files = new Map();
const marquer = (slug, d, l, fait) => {
  appliquerVu(slug, d, l, fait);
  files.set(l.id, (files.get(l.id) ?? Promise.resolve()).then(async () => {
    if (l.faite !== fait) return;
    try { await appel(`a=terminer&lecon=${l.id}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fait }) }); }
    catch { if (l.faite !== fait) return; appliquerVu(slug, d, l, !fait); document.getElementById('fete')?.remove(); annoncer('Ta progression n’a pas pu être enregistrée. Vérifie ta connexion.'); }
  }));
};
document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-vu]'), slug = location.hash.split('/')[2], d = b && memoire.get(slug), l = d?.lecons.find((x) => x.id === +b.dataset.vu); if (l) marquer(slug, d, l, !l.faite); });

const TRIS = [['', 'Tout'], ['afaire', 'À faire'], ['document', 'Documents'], ['quiz', 'Quiz'], ['video', 'Vidéos']];
const puces = (lecons) => { const k = TRIS.filter(([t]) => !t || (t === 'afaire' ? lecons.length > 3 : lecons.some((l) => l.genre === t) && lecons.some((l) => l.genre !== t))); return k.length > 2 ? `<div class="ep-puces" role="group" aria-label="Filtrer les leçons">${k.map(([t, nom]) => `<button type="button" data-tri="${t}" aria-pressed="${!t}">${nom}</button>`).join('')}</div>` : ''; };
const trier = () => {
  const champ = app.querySelector('[type=search]'), boutons = [...app.querySelectorAll('[data-tri]')]; let tri = ''; const details = [...app.querySelectorAll('.ep-matiere details')], ouverts = details.map((d) => d.open);
  const vide = document.createElement('p'); vide.className = 'ep-vide'; vide.hidden = true; vide.textContent = 'Aucune leçon ne correspond.'; details.at(-1)?.after(vide);
  const passer = () => {
    const q = plat(champ?.value.trim() ?? ''), actif = !!(q || tri); app.querySelectorAll('.ep-matiere li').forEach((c) => { c.hidden = !(plat(c.dataset.nom).includes(q) && (!tri || (tri === 'afaire' ? !('faite' in c.dataset) : c.dataset.genre === tri))); });
    details.forEach((d, i) => { d.hidden = !d.querySelector('li:not([hidden])'); d.dataset.force = actif ? '1' : ''; d.open = actif || ouverts[i]; }); vide.hidden = details.some((d) => !d.hidden);
  };
  champ?.addEventListener('input', passer); boutons.forEach((b) => b.addEventListener('click', () => { tri = b.dataset.tri; boutons.forEach((x) => x.setAttribute('aria-pressed', x === b)); passer(); }));
  details.forEach((d, i) => d.addEventListener('toggle', () => { if (!d.dataset.force) ouverts[i] = d.open; }));
};
const combien = (d) => { const k = d.lecons.filter((l) => l.faite).length, N = d.lecons.length; return { k, N, p: pct(k, N), texte: `${k} sur ${N} terminés (${pct(k, N)}${n}%)` }; };
const fiche = (slug, d) => { const { k, N } = combien(d), suite = d.lecons.find((l) => !l.faite) ?? d.lecons[0], fin = k === N && k; return `${vignette(slug, N ? k / N : 0)}${suite ? `<a class="bouton" href="#/lecon/${slug}/${suite.id}">${fin ? 'Revoir le cours' : k ? 'Continuer' : 'Commencer'}</a><p>${fin ? 'Tu as terminé toutes les leçons.' : `${k ? 'Prochaine leçon' : 'Première leçon'} : ${h(suite.titre)}`}</p>${!fin && slug !== 'pack-decouverte' ? '<p class="petit">Ta figure se dessine à chaque leçon terminée.</p>' : ''}` : ''}`; };
const compteur = (l) => { const k = l.filter((x) => x.faite).length; return `<span${k === l.length ? ' class="plein"' : ''}>${k}/${l.length}</span>`; };
// Après un vu dans la liste, tous les comptes se mettent à jour sur place
const compter = (slug, d) => { const c = combien(d), b = app.querySelector('.ep-matiere .barre'); b.style.setProperty('--p', c.p); b.nextElementSibling.textContent = c.texte; app.querySelector('.ep-fiche').innerHTML = fiche(slug, d); const s = parSection(d.lecons); app.querySelectorAll('.ep-matiere summary').forEach((x, i) => { x.querySelector('span').outerHTML = compteur(s[i][1]); }); };
const vueMatiere = async (slug) => {
  const deja = memoire.get(slug), d = deja ?? await matiere(slug), c = combien(d);
  const fermees = new Set(garde('hecpro-sections') ?? []);
  await poser(cadre(`<a class="ep-retour" href="#/">Mes cours</a><div class="ep-matiere"><div><header class="ep-titre"><h1>${h(d.nom)}</h1>${d.lecons.length > 12 ? '<input type="search" placeholder="Rechercher une leçon" aria-label="Rechercher une leçon">' : ''}</header><div class="barre" style="--p:${c.p}"></div><p>${c.texte}</p>${puces(d.lecons)}${parSection(d.lecons).map(([s, l]) => `<details data-section="${h(slug + s)}"${fermees.has(slug + s) ? '' : ' open'}><summary>${h(s)}${compteur(l)}</summary><ul>${l.map((x) => ligne(slug, x, false, true)).join('')}</ul></details>`).join('')}</div><div class="ep-fiche">${fiche(slug, d)}</div></div>`, 'cours'));
  trier();
  app.querySelectorAll('[data-section]').forEach((x) => x.addEventListener('toggle', () => { if (x.dataset.force) return; x.open ? fermees.delete(x.dataset.section) : fermees.add(x.dataset.section); garde('hecpro-sections', [...fermees]); }));
};

// Chaque page arrive comme une image. L'adresse de l'étudiant figure une fois, en petit, en bas de page.
// Le reste de la marque est trop pâle pour gêner la lecture, mais ressort quand on force le contraste d'une copie.
const marque = () => `${session?.e ?? ''}  ${new Date().toLocaleDateString('fr-CH')}`;
const filigrane = (c, x) => {
  const t = marque(), W = c.width, H = c.height; x.save(); x.fillStyle = '#07363a';
  x.globalAlpha = .42; x.textAlign = 'right'; x.font = `500 ${Math.round(W / 96)}px Figtree,sans-serif`; x.fillText(t, W * .965, H - W * .012); x.textAlign = 'left';
  const f = Math.round(W / 22); x.globalAlpha = .008; x.font = `700 ${f}px Figtree,sans-serif`; x.translate(W / 2, H / 2); x.rotate(-.5); const pas = x.measureText(t).width + f * 2, R = Math.hypot(W, H) / 2;
  for (let y = -R, i = 0; y < R; y += f * 4, i++) for (let X = -R - (i % 2) * pas / 2; X < R; X += pas) x.fillText(t, X, y);
  x.restore();
};
// Un point venu d'un autre domaine verrouille la page dessinée : le navigateur refuse alors de l'exporter en image
let verrou; const verrouiller = () => verrou ??= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `${SB}/functions/v1/espace?a=point`; });
const signature = () => `<p class="lec-marque" aria-hidden="true">${h(marque())}</p>`;
let arret = () => {};
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// Petite phrase en bas de l'écran, lue aussi par les lecteurs d'écran
let bulle; const annoncer = (texte, action) => { clearTimeout(bulle); let z = document.getElementById('annonce'); if (!z) { z = document.createElement('div'); z.id = 'annonce'; z.setAttribute('role', 'status'); document.body.append(z); } z.textContent = texte; if (action) { const b = document.createElement('button'); b.type = 'button'; b.textContent = action[0]; b.onclick = () => { z.classList.remove('vu'); action[1](); }; z.append(b); } requestAnimationFrame(() => z.classList.add('vu')); bulle = setTimeout(() => z.classList.remove('vu'), 5000); };

// Les pages déjà lues restent en mémoire : revenir en arrière ne les redemande pas
const pagesLues = new Map();
const chargerPage = async (id, k) => {
  const cle = `${id}/${k}`; if (pagesLues.has(cle)) { const b = pagesLues.get(cle); pagesLues.delete(cle); pagesLues.set(cle, b); return b; }
  const b = new Blob([await ouvrir(`a=page&lecon=${id}&n=${k}`)]); pagesLues.set(cle, b); if (pagesLues.size > 120) pagesLues.delete(pagesLues.keys().next().value); return b;
};
const fil = (q) => app.querySelector('.lec-haut')?.style.setProperty('--lu', q);
const ZOOMS = [.5, .65, .8, 1, 1.25, 1.5, 2];

const lireDocument = (l, zone, depart) => {
  zone.innerHTML = Array.from({ length: l.nb_pages }, (_, k) => `<div class="page" data-page="${k + 1}" role="img" aria-label="Page ${k + 1} sur ${l.nb_pages}"></div>`).join('');
  const barre = document.createElement('div'); barre.className = 'lec-barre'; barre.setAttribute('role', 'toolbar'); barre.setAttribute('aria-label', 'Lecture');
  barre.innerHTML = `<button type="button" data-zoom="-1" aria-label="Réduire">−</button><output aria-label="Taille"></output><button type="button" data-zoom="1" aria-label="Agrandir">+</button><form><label class="sr" for="num">Aller à la page</label><input id="num" type="text" inputmode="numeric" autocomplete="off" value="1"><span>/ ${l.nb_pages}</span></form>`;
  app.querySelector('.lec').append(barre);
  const cadres = [...zone.querySelectorAll('.page')], num = barre.querySelector('input'), sortie = barre.querySelector('output'), attente = new Set(); let actifs = 0, vivant = true, courante = 1;
  const souvenirs = garde('hecpro-pages') ?? {}; let noter;
  const aller = (k, doux) => { const c = cadres[Math.min(l.nb_pages, Math.max(1, k)) - 1]; c?.scrollIntoView({ block: 'start', behavior: doux && !calme && Math.abs(k - courante) < 3 ? 'smooth' : 'instant' }); };

  let niveau = Math.max(0, ZOOMS.indexOf(garde('hecpro-zoom') ?? 1)); if (!ZOOMS.includes(garde('hecpro-zoom') ?? 1)) niveau = 3;
  const zoomer = (i, garderPage) => { const c = cadres[courante - 1], part = garderPage ? (innerHeight / 2 - c.getBoundingClientRect().top) / c.offsetHeight : 0; niveau = Math.min(ZOOMS.length - 1, Math.max(0, i)); zone.style.setProperty('--zoom', ZOOMS[niveau]); sortie.textContent = `${Math.round(ZOOMS[niveau] * 100)}${n}%`; barre.querySelector('[data-zoom="-1"]').disabled = !niveau; barre.querySelector('[data-zoom="1"]').disabled = niveau === ZOOMS.length - 1; if (garderPage) { scrollBy({ top: c.getBoundingClientRect().top + part * c.offsetHeight - innerHeight / 2, behavior: 'instant' }); garde('hecpro-zoom', ZOOMS[niveau]); const p = zone.parentElement; p.scrollLeft = (p.scrollWidth - p.clientWidth) / 2; } };
  zoomer(niveau);
  barre.addEventListener('click', (e) => { const z = e.target.closest('[data-zoom]'); if (z) zoomer(niveau + +z.dataset.zoom, true); });
  barre.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const k = parseInt(num.value, 10); if (k >= 1 && k <= l.nb_pages) { aller(k); num.blur(); } else num.select(); });
  num.addEventListener('focus', () => num.select()); num.addEventListener('blur', () => { num.value = courante; });

  const dessiner = async (c) => {
    for (let essai = 0; vivant && essai < 6; essai++) {
      try {
        const img = await createImageBitmap(await chargerPage(l.id, c.dataset.page)); if (!vivant || !c.dataset.vue) { img.close(); return; }
        const t = document.createElement('canvas'); t.width = img.width; t.height = img.height; const x = t.getContext('2d'); const point = await verrouiller(); if (point) x.drawImage(point, 0, 0, 1, 1); x.drawImage(img, 0, 0); filigrane(t, x);
        // Une page au-dessus du regard peut changer de hauteur : la lecture ne doit pas bouger
        const r0 = c.getBoundingClientRect(); c.style.aspectRatio = `${img.width}/${img.height}`; c.replaceChildren(t); img.close(); if (r0.bottom < innerHeight * .3) scrollBy({ top: c.offsetHeight - r0.height, behavior: 'instant' }); return;
      } catch (e) {
        if (e.message === 'jour') { c.textContent = 'Tu as ouvert énormément de pages aujourd’hui. La lecture reprend demain. Un souci ? Écris-nous sur WhatsApp.'; return; }
        if (e.message === 'limite') { c.textContent = 'Tu avances très vite. La page arrive dans quelques secondes.'; await pause(8000); } else if (e.message === 'connexion') { afficher(); return; } else if (e.message === 'acces') { c.textContent = 'Cette page n’est pas dans ton pack.'; return; } else await pause(1000 * (essai + 1));
      }
    }
    if (vivant && !c.firstElementChild) c.textContent = 'Cette page n’a pas pu se charger. Recharge la leçon.';
  };
  // La page la plus proche du regard passe toujours en premier
  const tourner = () => { while (vivant && actifs < 4 && attente.size) { let c, d = Infinity; for (const p of attente) { const r = p.getBoundingClientRect(), e = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (e < d) { d = e; c = p; } } attente.delete(c); if (!c.dataset.vue || c.firstElementChild) continue; actifs++; dessiner(c).finally(() => { actifs--; tourner(); }); } };
  let delai; const bientot = () => { clearTimeout(delai); delai = setTimeout(tourner, 90); };
  const o = new IntersectionObserver((es) => { for (const e of es) { const c = e.target; if (e.isIntersecting) { c.dataset.vue = '1'; attente.add(c); } else if (c.dataset.vue) { delete c.dataset.vue; attente.delete(c); c.replaceChildren(); } } bientot(); }, { rootMargin: '1600px 0px' });
  const o2 = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { courante = +e.target.dataset.page; fil(courante / l.nb_pages); if (document.activeElement !== num) num.value = courante; clearTimeout(noter); noter = setTimeout(() => { delete souvenirs[l.id]; souvenirs[l.id] = courante; const c = Object.keys(souvenirs); if (c.length > 200) delete souvenirs[c[0]]; garde('hecpro-pages', souvenirs); }, 800); } }, { rootMargin: '-49% 0px -49% 0px' });
  cadres.forEach((p) => { o.observe(p); o2.observe(p); });
  const clavier = (e) => { if (e.target.closest('input,textarea') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') aller(courante + 1, true); else if (e.key === 'ArrowLeft') aller(courante - 1, true); else if (e.key === '+') zoomer(niveau + 1, true); else if (e.key === '-') zoomer(niveau - 1, true); else return; e.preventDefault(); };
  document.addEventListener('keydown', clavier);
  const reprise = depart ?? (l.faite ? 1 : souvenirs[l.id]);
  if (reprise > 1 && reprise <= l.nb_pages) { aller(reprise); annoncer(`Reprise à la page ${reprise}`, ['Revenir au début', () => aller(1)]); }
  return () => { vivant = false; clearTimeout(noter); clearTimeout(delai); o.disconnect(); o2.disconnect(); document.removeEventListener('keydown', clavier); };
};

// Le quiz tourne dans un cadre fermé : il ne transmet que son pourcentage final, et pas celui d'une reprise des seules erreurs.
// Après une réponse, l'explication et le bouton suivant viennent à l'écran tout seuls
const SUIVI = '(function(){var vu=false,reprise=false,res=function(){return document.getElementById("resultPercent")||document.getElementById("final-pct")};addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button"),r=res();if(b&&r&&r.offsetParent!==null)reprise=/refaire/i.test(b.textContent)},true);setInterval(function(){var r=res(),ok=!!r&&r.offsetParent!==null;if(ok&&!vu){var m=/[0-9]+/.exec(r.textContent);if(m&&!reprise)parent.postMessage({hecpro:"resultat",pct:+m[0]},"*");reprise=false}vu=ok},300);var suite=false,voir=function(){setTimeout(function(){var b=[].find.call(document.querySelectorAll("button"),function(x){return x.offsetParent&&/suivant|résultats/i.test(x.textContent)}),doux=matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth";if(b){var r=b.getBoundingClientRect();if(!suite&&r.bottom>innerHeight-12)scrollBy({top:r.bottom-innerHeight+28,behavior:doux})}else if(suite)scrollTo({top:0,behavior:doux});suite=!!b},140)};addEventListener("click",voir);addEventListener("keydown",voir)})()';
const vueLecon = async (slug, id, page) => {
  const d = await matiere(slug), i = d.lecons.findIndex((l) => l.id === +id), l = d.lecons[i];
  if (!l) throw new Refus('acces');
  const av = d.lecons[i - 1], ap = d.lecons[i + 1];
  app.innerHTML = `<div class="lec"><header class="lec-haut"><a class="ep-retour" href="#/cours/${slug}">${h(d.nom)}</a><h1>${h(l.titre)}</h1><button type="button" class="bouton clair lec-plan-bouton" aria-expanded="false" aria-controls="plan">Leçons</button>${vu(l, '')}</header><nav class="lec-plan" id="plan" aria-label="Leçons de ${h(d.nom)}">${parSection(d.lecons).map(([s, x]) => `<h2>${h(s)}</h2><ul>${x.map((y) => ligne(slug, y, y.id === l.id)).join('')}</ul>`).join('')}</nav><main class="lec-zone" id="contenu" tabindex="-1"><div class="lec-contenu genre-${l.genre}"></div><div class="lec-suite">${av ? `<a class="bouton clair" href="#/lecon/${slug}/${av.id}">Précédent</a>` : '<span></span>'}${vu(l, true)}<a class="bouton" data-suite href="#/${ap ? `lecon/${slug}/${ap.id}` : `cours/${slug}`}">${ap ? 'Suivant' : 'Retour au cours'}</a></div></main></div>`;
  const plan = app.querySelector('.lec-plan'), boutonPlan = app.querySelector('.lec-plan-bouton'), zone = app.querySelector('.lec-contenu');
  const actif = plan.querySelector('[aria-current]'); if (actif) plan.scrollTop = actif.offsetTop - plan.clientHeight / 2;
  scrollTo({ top: 0, behavior: 'instant' }); document.title = `${l.titre} | HEC Pro`;
  const montrerPlan = (o) => { plan.classList.toggle('ouvert', o); boutonPlan.setAttribute('aria-expanded', o); if (o && actif) { plan.scrollTop = actif.offsetTop - plan.clientHeight / 2; actif.focus({ preventScroll: true }); } };
  boutonPlan.addEventListener('click', () => montrerPlan(!plan.classList.contains('ouvert')));
  app.querySelector('.lec-zone').addEventListener('pointerdown', () => montrerPlan(false));
  plan.addEventListener('keydown', (e) => { if (e.key === 'Escape') { montrerPlan(false); boutonPlan.focus(); } });
  if (l.genre === 'quiz') {
    zone.innerHTML = '<p class="ep-charge">Chargement du quiz…</p>';
    const garni = '<style>[hidden]{display:none!important}html{-webkit-user-select:none;user-select:none}@media print{html{display:none!important}}</style><script>addEventListener("contextmenu",function(e){e.preventDefault()});addEventListener("copy",function(e){e.preventDefault()});' + SUIVI + '<\/script>';
    const html = new TextDecoder().decode(await ouvrir(`a=quiz&lecon=${l.id}`)), f = document.createElement('iframe');
    if (!zone.isConnected) return;
    f.setAttribute('sandbox', 'allow-scripts'); f.title = l.titre; f.srcdoc = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + garni) : garni + html; zone.replaceChildren(f); zone.insertAdjacentHTML('beforeend', signature());
    const recevoir = async (e) => {
      const p = e.data?.pct; if (e.source !== f.contentWindow || e.data?.hecpro !== 'resultat' || !Number.isInteger(p) || p < 0 || p > 100) return;
      const avant = l.meilleur; appliquerVu(slug, d, l, true);
      try { const r = await (await appel(`a=resultat&lecon=${l.id}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pct: p }) })).json(); l.meilleur = r.meilleur; if (zone.isConnected) annoncer(avant == null ? `Résultat enregistré : ${p}${n}%.` : p > avant ? `${p}${n}%, ton meilleur résultat sur ce quiz.` : `${p}${n}%. Ton meilleur reste ${r.meilleur}${n}%.`); } catch { annoncer('Ton résultat n’a pas pu être enregistré. Vérifie ta connexion.'); }
    };
    addEventListener('message', recevoir); arret = () => removeEventListener('message', recevoir);
  } else if (l.genre === 'video') {
    const v = await (await appel(`a=video&lecon=${l.id}`)).json(); if (!zone.isConnected) return;
    zone.innerHTML = v.origine === 'google-drive' && /^[\w-]+$/.test(v.reference ?? '') ? `<iframe title="${h(l.titre)}" src="https://drive.google.com/file/d/${v.reference}/preview" allow="autoplay; fullscreen" allowfullscreen referrerpolicy="no-referrer"></iframe><div class="lec-coin" aria-hidden="true"></div>${signature()}` : '<p>Cette vidéo arrive bientôt.</p>';
  } else arret = lireDocument(l, zone, page ? +page : undefined);
};

// La commande : résumé, code de réduction, puis paiement ou ouverture immédiate si tout est offert
const PACKS = JSON.parse(document.body.dataset.packs);
const vueAcheter = async (slug, codeLien = '') => {
  if (!PACKS[slug]) { location.replace(`${RACINE}formation/`); return; }
  const c = { nom: PACKS[slug][0], prix: PACKS[slug][1], pourcent: 0, total: PACKS[slug][1], carte: true, code: '' }, chf = (v) => `${Number.isInteger(v) ? v : v.toFixed(2)}${n}CHF`;
  document.title = `${c.nom}, ta commande | HEC Pro`;
  app.innerHTML = `<main class="ep-entree" id="contenu"><div class="ep-entree-carte commande"><a class="ep-logo" href="${RACINE}" aria-label="Retour au site HEC Pro">${logo}</a><h1>Ta commande</h1><dl class="commande-lignes"></dl><form id="fc"><label for="reduc">Code de réduction</label><div class="commande-code"><input id="reduc" name="reduc" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40"><button class="bouton clair">Appliquer</button></div><p class="etat" role="status"></p></form><form id="fa"><label for="email">Ton adresse email</label><input id="email" name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" required><p class="petit">Tu te connecteras à tes cours avec cette adresse.</p><button class="bouton"></button><p class="etat" role="status"></p></form><p class="petit">En continuant, tu acceptes les <a href="${RACINE}terms/">conditions générales</a>. Satisfait ou remboursé sous 24${n}heures.</p><p class="petit"><a href="${RACINE}${slug}/">Revenir à la page du produit</a></p></div></main>`;
  const fc = app.querySelector('#fc'), fa = app.querySelector('#fa'), dire = (f, html) => { f.querySelector('.etat').innerHTML = html; }, payer = fa.querySelector('button');
  const ecrisNous = () => `${AIDE.split('?')[0]}?text=${encodeURIComponent(`Hello ! Je voudrais commander : ${c.nom} (${c.total} CHF${c.code ? `, code ${c.code}` : ''}).`)}`;
  const montrer = () => {
    app.querySelector('.commande-lignes').innerHTML = `<div><dt>${h(c.nom)}</dt><dd>${chf(c.prix)}</dd></div>${c.pourcent ? `<div class="moins"><dt>Code ${h(c.code)}</dt><dd>−${c.pourcent}${n}%</dd></div>` : ''}<div class="total"><dt>Total</dt><dd>${chf(c.total)}</dd></div>`;
    payer.textContent = !c.total ? 'Ouvrir mon pack' : c.carte ? `Payer ${chf(c.total)}` : 'Commander sur WhatsApp';
    fa.email.required = !c.total || c.carte;
  };
  const REFUS = { code: 'Ce code n’est pas valable pour ce pack. Vérifie les lettres et les chiffres.', essais: 'Trop d’essais. Réessaie dans une heure.', adresse: 'Cette adresse email n’est pas valide. Vérifie-la.', produit: 'Ce pack n’est plus en vente.' }, PANNE = 'Le serveur n’a pas répondu. Vérifie ton internet, puis réessaie.';
  const apercu = async (code) => {
    const d = await fonction('paiement', { action: 'apercu', produit: slug, code, email: fa.email.value });
    if (!fc.isConnected) return false;
    if (!d.ok) { if (code) dire(fc, REFUS[d.erreur] ?? PANNE); return false; }
    Object.assign(c, { nom: d.nom, prix: d.prix, pourcent: d.pourcent, total: d.total, carte: d.carte, code: d.pourcent ? code : '' }); montrer(); return true;
  };
  const occuper = async (b, f, z) => { if (b.disabled) return; b.disabled = true; try { await f(); } catch { if (z.isConnected) dire(z, PANNE); } finally { b.disabled = false; } };
  fa.email.value = session?.e ?? garde('hecpro-email') ?? ''; montrer();
  const appliquer = () => occuper(fc.querySelector('button'), async () => {
    const code = fc.reduc.value.trim().toUpperCase(); fc.reduc.value = code; if (!code) { if (c.code) { dire(fc, ''); await apercu(''); } return; }
    dire(fc, 'Vérification…'); if (await apercu(code)) { dire(fc, c.total ? `Code appliqué, moins ${c.pourcent}${n}%.` : 'Code appliqué, tu n’as rien à payer.'); if (!fa.email.value) fa.email.focus(); }
  }, fc);
  fc.addEventListener('submit', (ev) => { ev.preventDefault(); appliquer(); });
  fa.addEventListener('submit', (ev) => { ev.preventDefault(); occuper(payer, async () => {
    // Un code tapé mais pas encore appliqué compte aussi
    const tape = fc.reduc.value.trim().toUpperCase(); if (tape && tape !== c.code) { await appliquer(); return; }
    if (c.total && !c.carte) { location.assign(ecrisNous()); return; }
    const email = fa.email.value.trim().toLowerCase(); dire(fa, c.total ? 'On ouvre la page de paiement…' : 'On ouvre ton pack…');
    const d = await fonction('paiement', { produit: slug, code: c.code, email }); if (!fa.isConnected) return;
    if (d.url?.startsWith('https://checkout.stripe.com/')) { garde('hecpro-email', email); location.assign(d.url); return; }
    if (!d.ouvert) { dire(fa, d.erreur === 'paiement' || d.erreur === 'stripe' ? `Le paiement par carte n’est pas disponible pour l’instant. <a href="${ecrisNous()}" rel="noopener">Commande sur WhatsApp</a>.` : REFUS[d.erreur] ?? PANNE); return; }
    garde('hecpro-email', email); memoire.clear();
    if (d.session && session?.e !== email) { pagesLues.clear(); garder(d.session); }
    if (session?.e === email) { location.hash = '#/'; annoncer(`${c.nom} est ouvert. Bonne lecture !`); } else { avisConnexion = `${h(c.nom)} est ouvert. Connecte-toi avec cette adresse pour commencer.`; location.hash = '#/'; }
  }, fa); });
  if (codeLien) { fc.reduc.value = decodeURIComponent(codeLien); await appliquer(); } else await apercu('').catch(() => {});
};
const vueMerci = () => { app.innerHTML = `<main class="ep-entree" id="contenu"><div class="ep-entree-carte">${message('Merci, ton pack est ouvert', 'Connecte-toi avec l’adresse email que tu viens d’utiliser pour payer.', '<a class="bouton" href="#/">Accéder à mes cours</a>')}</div></main>`; };

// ───────── Navigation
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const poser = async (html) => {
  if (calme || !document.startViewTransition || document.hidden) { app.innerHTML = html; return; }
  const t = document.startViewTransition(() => { app.innerHTML = html; scrollTo({ top: 0, behavior: 'instant' }); }); t.ready.catch(() => {}); t.finished.catch(() => {}); await t.updateCallbackDone;
};
const attente = (vue) => { const c = '<span class="ep-os carte"></span>', l = '<span class="ep-os ligne"></span>'; app.innerHTML = cadre(`<div role="status" class="sr">Chargement</div><span class="ep-os titre"></span>${vue === 'cours' ? l.repeat(8) : `<div class="ep-grille">${c.repeat(6)}</div>`}`, 'cours'); };
const fraisAccueil = async () => { const d = await (await appel('a=accueil')).json(); memoire.set('accueil', d); return d; };
let passage = 0;
const afficher = async () => {
  arret(); arret = () => {}; const moi = ++passage; document.getElementById('annonce')?.classList.remove('vu');
  const [, vue, a, b, c] = location.hash.split('/'); document.title = 'Mes cours | HEC Pro';
  let patience;
  try {
    if (vue === 'acheter') return await vueAcheter(a, b);
    if (vue === 'merci') return vueMerci();
    if (vue === 'entrer') { const lien = [a, b].map((x) => decodeURIComponent(x ?? '')); history.replaceState(null, '', '#/'); return await jeton() && session?.e === lien[0] ? afficher() : vueConnexion(lien); }
    if (!await jeton()) return vueConnexion();
    // Le squelette n'apparaît que si le serveur met plus d'un instant à répondre
    if (!(vue === 'cours' || vue === 'lecon' ? memoire.has(a) : memoire.has('accueil'))) patience = setTimeout(() => { if (moi === passage) attente(vue); }, app.firstElementChild?.matches('.ep,.lec') ? 180 : 0);
    if (vue === 'cours') await vueMatiere(a);
    else if (vue === 'lecon') await vueLecon(a, b, c);
    else {
      const deja = memoire.get('accueil'); if (!deja) await fraisAccueil(); clearTimeout(patience); if (moi !== passage) return;
      await vueCours();
      if (deja) { const avant = JSON.stringify(deja), d = await fraisAccueil(); if (moi === passage && JSON.stringify(d) !== avant) await vueCours(); }
    }
  } catch (e) {
    clearTimeout(patience); if (moi !== passage) return;
    if (e.message === 'connexion') return vueConnexion();
    const ferme = e.message === 'acces';
    app.innerHTML = cadre(message(ferme ? 'Ce cours n’est pas dans ton pack' : 'La page n’a pas pu se charger', ferme ? 'Tu peux l’ajouter depuis la boutique.' : 'Vérifie ta connexion, puis réessaie.', ferme ? `<a class="bouton" href="${RACINE}formation/">Voir la boutique</a>` : '<button type="button" class="bouton" data-recharger>Réessayer</button>'));
    app.querySelector('[data-recharger]')?.addEventListener('click', afficher);
  } finally { clearTimeout(patience); }
};
addEventListener('hashchange', afficher);
const sortir = (partout) => { const s = session; const finir = () => { ecrire(null); memoire.clear(); pagesLues.clear(); location.hash = '#/'; vueConnexion(); }; if (!s) return finir(); (partout ? appel('a=fermer', { method: 'POST' }) : fetch(`${SB}/auth/v1/logout?scope=local`, { method: 'POST', headers: { apikey: CLE, authorization: `Bearer ${s.a}` } })).catch(() => {}).finally(finir); };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-sortir]'); if (b) sortir(b.dataset.sortir === 'partout'); });

// ───────── Contre la copie : rien à enregistrer, rien à imprimer, et l'écran se voile pendant une capture au clavier
const dansLecon = (e) => e.target.closest?.('.lec-contenu');
for (const g of ['contextmenu', 'dragstart', 'selectstart', 'copy']) document.addEventListener(g, (e) => { if (dansLecon(e) || (g === 'copy' && app.querySelector('.lec'))) e.preventDefault(); });
// Deux raisons de masquer la page : une touche de capture (il faut cliquer pour reprendre) ou une autre fenêtre passée devant (elle revient avec le regard)
const PAUSES = { touche: 'Les cours HEC Pro ne peuvent pas être copiés. Clique ici pour reprendre ta lecture.', absent: 'Lecture en pause. Clique ici pour reprendre.' };
const raisons = new Set(), ordinateur = matchMedia('(hover:hover) and (pointer:fine)').matches;
const pauser = (r, actif) => { actif ? raisons.add(r) : raisons.delete(r); const on = raisons.size > 0; document.body.classList.toggle('capture', on); if (on) document.body.style.setProperty('--pause', `"${PAUSES[raisons.has('touche') ? 'touche' : 'absent']}"`); };
// Une vidéo continue quand on prend des notes à côté, un document ou un quiz se masque
const sensible = () => app.querySelector('.lec-contenu:not(.genre-video)');
let present = false, depuisTouche = 0;
const regarder = () => { if (!ordinateur) return; const ici = document.hasFocus(); if (ici) present = true; pauser('absent', !ici && present && !!sensible()); };
addEventListener('blur', () => setTimeout(regarder)); addEventListener('focus', regarder); setInterval(regarder, 400);
document.addEventListener('visibilitychange', () => { if (document.hidden) pauser('absent', !!sensible()); else ordinateur ? regarder() : pauser('absent', false); });
const capturer = () => { if (!app.querySelector('.lec')) return; depuisTouche = Date.now(); pauser('touche', true); };
document.addEventListener('keydown', (e) => { if (!app.querySelector('.lec')) return; if ((e.ctrlKey || e.metaKey) && ['p', 's', 'u'].includes(e.key.toLowerCase())) e.preventDefault(); if (e.key === 'PrintScreen' || (e.metaKey && e.shiftKey)) capturer(); });
document.addEventListener('keyup', (e) => { if (e.key === 'PrintScreen') { capturer(); navigator.clipboard?.writeText('').catch(() => {}); } });
document.addEventListener('pointerdown', () => { if (raisons.has('touche') && Date.now() - depuisTouche > 800) pauser('touche', false); });
addEventListener('hashchange', () => pauser('touche', false));
// Impression et enregistrement en PDF : les pages dessinées sont retirées avant
addEventListener('beforeprint', () => { if (app.querySelector('.lec')) { app.querySelectorAll('.page canvas').forEach((c) => { c.width = 0; }); capturer(); } });
addEventListener('afterprint', () => { if (app.querySelector('.lec')) afficher(); });
if (top !== self) document.body.replaceChildren(); else afficher();
