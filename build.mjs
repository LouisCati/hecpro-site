// Génère le site statique dans docs/. Aucune dépendance : node build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { matieres, comparatif, packDecouverte, avis, faq, coachingPoints, cgv, confidentialite } from './src/contenu.mjs';
import { figure } from './src/figures.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const C = JSON.parse(readFileSync(join(ICI, 'config.json'), 'utf8'));
const OUT = join(ICI, 'docs');
const SITE = C.siteUrl.replace(/\/$/, ''), SHOP = C.boutiqueUrl.replace(/\/$/, '');
const WA = `https://wa.me/${C.whatsapp.numero}`;
const WA_OFFRE = `${WA}?text=${encodeURIComponent('Hello ! J’aimerais obtenir mon accès gratuit au cours de micro.')}`;
const WA_SALUT = `${WA}?text=${encodeURIComponent('Hello ! J’ai une question sur HECPro.')}`;
const elite = C.packs.elite, dec = C.packs.decouverte;
const totalSepare = matieres.reduce((s, m) => s + m.prix, 0);
const totalLecons = matieres.reduce((s, m) => s + m.lecons, 0);
const parMatiere = Math.ceil(elite.prix / matieres.length);
const pagesDecouverte = packDecouverte.reduce((t, [, , p]) => t + p, 0);
const offreSur = (slug) => C.offreGratuite.active && C.offreGratuite.matiere === slug;
// Tant que espaceActif vaut false, les achats passent par Podia. connexionInterne envoie déjà la connexion sur notre espace
const achat = (slug) => C.espaceActif ? `@@R@@espace/#/acheter/${slug}` : `${SHOP}/${slug}/buy`;
const COMPTE = C.espaceActif || C.connexionInterne ? '@@R@@espace/' : `${SHOP}/account/sessions/new`;
const logoTxt = readFileSync(join(ICI, 'src/assets/logo.path.txt'), 'utf8').split('\n');
const [lw, lh] = logoTxt[0].split(' ');
const logo = `<svg class="logo" viewBox="0 0 ${lw} ${lh}" role="img" aria-label="HEC Pro"><path fill="currentColor" fill-rule="evenodd" d="${logoTxt[1]}"/></svg>`;
const prix = (p, depuis) => `<span class="prix">${p.prixBarre ? `<s><span class="sr">Ancien prix </span>${p.prixBarre} CHF</s> ` : ''}<strong${depuis ? ` data-depuis="${depuis}"` : ''}>${p.prix} CHF</strong></span>`;
const mots = (s) => s.split(' ').map((m, i) => `<span class="mot"><span style="--i:${i}">${m}</span></span>`).join(' ');
const ext = 'rel="noopener"';
// Version ajoutée aux fichiers de style et de script : un visiteur ne garde jamais l'ancienne
const V = createHash('sha256').update(['style.css', 'site.js', 'figures.mjs', 'espace/espace.js', 'espace/espace.css'].map((f) => readFileSync(join(ICI, 'src', f))).join('')).digest('hex').slice(0, 8);

// Espaces insécables devant ? ! : » et % dans le texte, jamais dans les balises
const typo = (html) => html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/).map((s) => s.startsWith('<') ? s : s.replace(/ ([?!:»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (CHF|minutes|heures|matières)/g, '$1\u00a0$2')).join('');

const img = (r, nom, alt, w, h, sizes, { eager = false, petite = 560, grande = 1120 } = {}) =>
  `<img src="${r}assets/img/${nom}-${grande}.webp" srcset="${r}assets/img/${nom}-${petite}.webp ${petite}w, ${r}assets/img/${nom}-${grande}.webp ${grande}w" sizes="${sizes}" width="${w}" height="${h}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

const nav = [['formation', 'Packs'], ['coaching', 'Coaching privé'], ['avis', 'Avis']];
const pages = [];

function page({ chemin, titre, desc, corps, actif = '', ld = [], classe = '', barre = '' }) {
  const r = chemin ? '../'.repeat(chemin.split('/').length) : './';
  const url = chemin ? `${SITE}/${chemin}/` : `${SITE}/`;
  const fil = chemin ? [{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: titre, item: url }] }] : [];
  const graph = { '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', '@id': `${SITE}/#organisation`, name: 'HEC Pro', url: `${SITE}/`, logo: `${SITE}/assets/icone-180.png` }, ...fil, ...ld] };
  const html = `<!doctype html>
<html lang="fr-CH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titre}${chemin ? ' | HEC Pro' : ''}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="HEC Pro"><meta property="og:locale" content="fr_CH">
<meta property="og:title" content="${titre}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/partage.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0abab5">
<link rel="icon" href="${r}assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${r}assets/icone-180.png">
<link rel="preload" href="${r}assets/fonts/alegreya.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r}assets/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="modulepreload" href="${r}assets/figures.js?v=${V}">
<link rel="stylesheet" href="${r}assets/style.css?v=${V}">
<script type="application/ld+json">${JSON.stringify(graph)}</script>
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/*/buy"}},{"not":{"href_matches":"/*/espace/*"}}]},"eagerness":"moderate"}]}</script>
</head>
<body class="${classe}">
<a class="saut" href="#contenu">Aller au contenu</a>
<header class="tete">
  <div class="cadre-page tete-ligne">
    <a class="tete-logo" href="${r}">${logo}</a>
    <button class="menu-bouton" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
    <nav id="menu" class="menu" aria-label="Navigation principale">
      ${nav.map(([h, n]) => `<a href="${r}${h}/"${actif === h ? ' aria-current="page"' : ''}>${n}</a>`).join('\n      ')}
      <a class="menu-compte" href="${COMPTE}">Se connecter</a>
      <a class="bouton" href="${r}pack-elite/">Voir le Pack Elite</a>
    </nav>
  </div>
</header>
<main id="contenu">
${corps(r)}
</main>
<footer class="pied">
  <div class="cadre-page pied-grille">
    <div class="pied-marque">${logo}<p>La plateforme de révision pour la première année à HEC Lausanne.</p></div>
    <nav aria-label="Matières"><h2>Matières</h2>${matieres.map((m) => `<a href="${r}${m.slug}/">${m.nom}</a>`).join('')}</nav>
    <nav aria-label="Offres"><h2>Offres</h2><a href="${r}pack-elite/">Pack Elite</a><a href="${r}pack-decouverte/">Pack Découverte</a><a href="${r}coaching/">Coaching privé</a><a href="${COMPTE}">Se connecter</a></nav>
    <div><h2>Contact</h2><a href="${WA_SALUT}" ${ext}>WhatsApp ${C.whatsapp.affichage}</a>${C.exploitant.email ? `<a href="mailto:${C.exploitant.email}">${C.exploitant.email}</a>` : ''}${C.exploitant.nom ? `<p>${C.exploitant.nom}</p>` : ''}${C.exploitant.adresse ? `<p>${C.exploitant.adresse}</p>` : ''}<a href="${r}terms/">Conditions générales de vente</a><a href="${r}privacy/">Politique de confidentialité</a></div>
  </div>
  <p class="cadre-page pied-note">HEC Pro est un projet indépendant, non affilié à l’Université de Lausanne.</p>
</footer>
${barre}
<script src="${r}assets/site.js?v=${V}" type="module"></script>
</body>
</html>`;
  const dossier = join(OUT, chemin);
  mkdirSync(dossier, { recursive: true });
  writeFileSync(join(dossier, 'index.html'), typo(html.replaceAll('@@R@@', r)));
  pages.push(chemin);
}

// ───────── Morceaux réutilisés
const garanties = ['Accès immédiat après l’achat', 'Satisfait ou remboursé sous 24 h', 'Conçu pour HEC Lausanne'];
const listeOk = (l, c = '') => `<ul class="ok ${c}">${l.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const tuile = (r, m) => `<a class="tuile" href="${r}${m.slug}/"><span class="quadrille" style="view-transition-name:fig-${m.slug}">${figure(m.slug, true)}</span><span class="tuile-nom">${m.nom}</span><span class="tuile-bas"><span>${m.lecons} leçons</span><span>${offreSur(m.slug) ? 'Gratuit en ce moment' : `${m.prix} CHF`}</span></span></a>`;
const tuiles = (r, avecPack = true) => `<div class="tuiles">${matieres.map((m) => tuile(r, m)).join('')}${avecPack ? `<a class="tuile tuile-pack" href="${r}pack-elite/"><span class="tuile-nom">Les 7 matières ensemble</span><span class="tuile-texte">Pack Elite, ${totalLecons} leçons. Achetées une par une, les matières coûtent ${totalSepare} CHF.</span>${prix(elite, totalSepare)}<span class="tuile-lien">Voir le Pack Elite</span></a>` : ''}</div>`;
const oui = '<svg class="coche" viewBox="0 0 20 20" role="img" aria-label="Inclus"><path d="M4 10.5l4 4 8-9"/></svg>';
const non = '<span class="tiret" role="img" aria-label="Non inclus"></span>';
const tableau = (r) => `<div class="comparatif"><table>
<caption class="sr">Comparaison des packs HECPro</caption>
<thead><tr><td></td><th scope="col">${img(r, 'pack-decouverte', '', 1120, 840, '(max-width:700px) 30vw, 280px')}<span class="pack-nom">Pack Découverte</span>${prix(dec)}<span class="pack-sous">Pour prendre tes repères</span></th><th scope="col" class="col-elite">${img(r, 'pack-elite', '', 1120, 840, '(max-width:700px) 30vw, 280px')}<span class="pack-nom">Pack Elite</span>${prix(elite)}<span class="pack-sous">Moins de ${parMatiere} CHF par matière</span></th></tr></thead>
<tbody>${comparatif.map(([n, a, b]) => `<tr><th scope="row">${n}</th><td>${a ? oui : non}</td><td class="col-elite">${b ? oui : non}</td></tr>`).join('')}</tbody>
<tfoot><tr><td></td><td><a class="bouton clair" href="${r}pack-decouverte/">Voir le détail</a></td><td class="col-elite"><a class="bouton" href="${achat('pack-elite')}" rel="nofollow">Obtenir le Pack Elite</a></td></tr></tfoot>
</table></div>`;
const listeAvis = (n = avis.length) => `<div class="avis">${avis.slice(0, n).map(([nom, qui, txt]) => `<figure><blockquote><p>${txt}</p></blockquote><figcaption><strong>${nom}</strong><span>${qui}</span></figcaption></figure>`).join('')}</div>`;
const listeFaq = (l) => `<div class="faq">${l.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
const fiches = (r) => `<div class="apercu">${[[1, 'Première page d’une fiche HECPro de statistiques : objectif de la fiche, définition d’une variable et types de variables'], [4, 'Quatrième page de la même fiche : diagramme en barres, histogramme et quantiles']].map(([n, alt]) => img(r, `fiche-stat-p${n}`, alt, 960, 1530, '(max-width:700px) 90vw, 480px', { petite: 480, grande: 960 })).join('')}</div>`;
const offre = () => C.offreGratuite.active ? `<section class="cadre-page"><div class="encadre ambre offre"><h2>Toute la microéconomie, gratuite</h2><div><p>Plus de 400 questions d’entraînement, des fiches de révision, des exercices corrigés et des anciens examens corrigés en vidéo par des assistants. Accède à l’intégralité du cours, sans engagement.</p><a class="bouton" href="${WA_OFFRE}" ${ext}>Obtenir mon accès gratuit sur WhatsApp</a></div></div></section>` : '';
const nouvelles = () => `<section class="cadre-page section nouvelles"><div><h2>Reste informé</h2><p>Reçois les nouveautés et les offres HEC Pro par email. Tu te désinscris quand tu veux.</p></div><form data-nouvelles><label for="nl">Ton adresse email</label><div><input id="nl" name="email" type="email" autocomplete="email" required><button class="bouton">Recevoir</button></div><input class="sr" name="site" tabindex="-1" autocomplete="off" aria-hidden="true"><p role="status"></p></form></section>`;
const appel = (r) => `<section class="bande"><div class="cadre-page bande-ligne"><div><h2>Arrive aux examens avec une préparation déjà construite.</h2><p>7 matières, ${totalLecons} leçons, accès immédiat. Satisfait ou remboursé sous 24 heures.</p></div><div class="bande-achat">${prix(elite, totalSepare)}<a class="bouton" href="${achat('pack-elite')}" rel="nofollow">Obtenir le Pack Elite</a></div></div></section>`;
const barreAchat = (nom, p, href, texte) => `<div class="barre-achat"><span><strong>${nom}</strong>${p}</span><a class="bouton" href="${href}"${href.startsWith(SHOP) ? ' rel="nofollow"' : ` ${ext}`}>${texte}</a></div>`;
const ldProduit = (nom, desc, p, chemin) => ({ '@type': 'Product', name: nom, description: desc, brand: { '@type': 'Brand', name: 'HEC Pro' }, image: `${SITE}/assets/partage.jpg`, offers: { '@type': 'Offer', price: p, priceCurrency: 'CHF', availability: 'https://schema.org/InStock', url: `${SITE}/${chemin}/` } });
const ldFaq = (l) => ({ '@type': 'FAQPage', mainEntity: l.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

// ───────── Préparation du dossier
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'assets'), { recursive: true });
for (const d of ['img', 'fonts', 'video', 'favicon.svg', 'icone-180.png', 'partage.jpg']) { try { cpSync(join(ICI, 'src/assets', d), join(OUT, 'assets', d), { recursive: true }); } catch { console.warn('Fichier absent :', d); } }
for (const [de, vers] of [['style.css', 'style.css'], ['site.js', 'site.js'], ['figures.mjs', 'figures.js'], ['espace/espace.js', 'espace.js'], ['espace/espace.css', 'espace.css']]) writeFileSync(join(OUT, 'assets', vers), readFileSync(join(ICI, 'src', de), 'utf8').replace("'./figures.js'", `'./figures.js?v=${V}'`));

// ───────── Accueil
page({
  chemin: '', titre: 'HEC Pro, réussir ta première année à HEC Lausanne', classe: 'accueil',
  desc: 'Guides, fiches, QCM, anciens examens et corrections vidéo pour les 7 matières du premier semestre à HEC Lausanne. Accès immédiat, satisfait ou remboursé sous 24 h.',
  ld: [{ '@type': 'WebSite', name: 'HEC Pro', url: `${SITE}/`, inLanguage: 'fr-CH' }, ldFaq(faq)],
  corps: (r) => `
<section class="hero"><svg class="hero-courbe" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 560C180 560 260 470 380 480S560 560 700 400 930 90 1220 40"/></svg><div class="cadre-page hero-grille">
  <div class="hero-texte">
    <h1>${mots('La 1re année HEC ne se révise pas au hasard.')}</h1>
    <p class="chapeau">HECPro transforme les 7 matières du premier semestre en un parcours clair : tu comprends plus vite, tu sais quoi maîtriser et tu avances vers les examens avec une vraie direction.</p>
    <div class="actions"><a class="bouton" href="#packs">Comparer les packs</a><a class="bouton contour" href="#video" data-lire-video>Regarder avec le son</a></div>
    ${listeOk(['Plus de 150 étudiants HEC', 'Accès immédiat', 'Satisfait ou remboursé sous 24 h'], 'en-ligne')}
  </div>
  <div class="hero-objets">
    ${img(r, 'fiche-stat-p4', '', 960, 1530, '300px', { eager: true, petite: 480, grande: 960 }).replace('<img', '<img class="feuille f2"')}
    ${img(r, 'fiche-stat-p1', 'Première page d’une vraie fiche HECPro de statistiques', 960, 1530, '340px', { eager: true, petite: 480, grande: 960 }).replace('<img', '<img class="feuille f1"')}
    <div class="telephone"><video id="video" controls autoplay muted loop playsinline preload="auto" poster="${r}assets/img/video-poster.webp" width="480" height="848" aria-label="Présentation de HECPro en 37 secondes, sous-titrée en français"><source src="${r}assets/video/presentation.mp4" type="video/mp4"></video><div class="video-barre"><button type="button" data-son>Activer le son</button><button type="button" data-pause aria-label="Mettre la vidéo en pause"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="ic-pause" d="M6 4v12M14 4v12"/><path class="ic-lire" d="M6 3.5v13l10-6.5z"/></svg></button></div></div>
  </div>
</div></section>
${offre()}
<section class="cadre-page section"><div class="titre-section"><h2>Les 7 matières du premier semestre</h2><p>Chaque matière a son guide, ses fiches et son entraînement. Ouvre celle qui te bloque.</p></div>${tuiles(r)}</section>
<section class="section gel" id="packs"><div class="cadre-page"><div class="titre-section"><h2>Deux packs, selon où tu en es</h2><p>Découverte pour comprendre les cours. Elite pour aller jusqu’aux examens, avec tout le Pack Découverte inclus.</p></div>${tableau(r)}</div></section>
<section class="cadre-page section fiche-methode">
  <div><h2>La première année HEC ne pardonne pas l’improvisation.</h2><p>HECPro te donne une direction dès le début. Tu comprends mieux tes cours pendant le semestre, tu sais ce que tu dois maîtriser et tu arrives aux examens avec une préparation déjà construite.</p></div>
  <div class="pile">
    <div class="encadre rose"><h3>Le piège</h3><p>Beaucoup d’étudiants ne passent pas le cap. Pas forcément parce qu’ils ne travaillent pas, mais parce que les cours s’enchaînent vite et qu’il devient facile de perdre du temps sans savoir ce qui compte vraiment.</p></div>
    <div class="encadre vert"><h3>Comprendre plus vite</h3><p>Tu ne restes plus bloqué après un cours. Les notions sont reprises clairement pour que tu comprennes ce que tu fais et que tu puisses avancer.</p></div>
    <div class="encadre bleu"><h3>Gagner un temps précieux</h3><p>Plus besoin de passer des heures à chercher, trier et reconstruire tes propres supports. L’essentiel est déjà structuré pour toi.</p></div>
    <div class="encadre ambre"><h3>Arriver prêt aux examens</h3><p>Quand les examens approchent, tu ne repars pas de zéro. Tu sais déjà ce que tu maîtrises, ce qu’il reste à travailler et comment t’entraîner.</p></div>
  </div>
</section>
<section class="section gel"><div class="cadre-page"><div class="titre-section"><h2>L’expérience HECPro, racontée par les étudiants</h2></div>${listeAvis()}</div></section>
<section class="cadre-page section duo"><div><h2>Une heure pour débloquer ce qui te fait perdre des jours</h2><p>Un cours que tu ne comprends pas, un exercice qui bloque ou un examen à préparer ? Réserve une séance individuelle avec un assistant HECPro et va directement à ce qui te pose problème.</p><p class="ligne-prix"><strong>${C.coaching.prix} CHF</strong> pour ${C.coaching.duree}</p><a class="bouton" href="${r}coaching/">Voir le coaching privé</a></div>${img(r, 'coaching', 'Un assistant explique un exercice à une étudiante', 1120, 924, '(max-width:900px) 100vw, 560px')}</section>
<section class="section gel"><div class="cadre-page faq-grille"><div><h2>Questions fréquentes</h2><p>Ta question n’y est pas ? <a href="${WA_SALUT}" ${ext}>Écris-nous sur WhatsApp</a>.</p></div>${listeFaq(faq)}</div></section>
${nouvelles()}
${C.sponsors.length ? `<section class="cadre-page sponsors"><h2>Nos sponsors</h2><ul>${C.sponsors.map((s) => `<li>${s}</li>`).join('')}</ul></section>` : ''}
${appel(r)}`,
});

// ───────── Packs
page({
  chemin: 'formation', actif: 'formation', titre: 'Packs HECPro',
  desc: `Compare le Pack Découverte (${dec.prix} CHF) et le Pack Elite (${elite.prix} CHF) pour la 1re année à HEC Lausanne : contenu, prix et matières incluses.`,
  ld: [ldProduit('Pack Elite', `Préparation complète aux 7 matières du premier semestre, ${totalLecons} leçons.`, elite.prix, 'pack-elite'), ldProduit('Pack Découverte', 'Guides et fiches pour les 7 matières du premier semestre.', dec.prix, 'pack-decouverte')],
  corps: (r) => `<section class="entete"><div class="cadre-page"><h1>Quel pack pour ton semestre ?</h1><p class="chapeau">Les deux couvrent les 7 matières du premier semestre. Le Pack Elite ajoute tout l’entraînement aux examens.</p></div></section>
<section class="cadre-page section">${tableau(r)}</section>
<section class="section gel"><div class="cadre-page"><div class="titre-section"><h2>Une seule matière te pose problème ?</h2><p>Chaque matière s’achète aussi séparément.</p></div>${tuiles(r)}</div></section>
<section class="cadre-page section faq-grille"><div><h2>Pour t’aider à choisir</h2></div>${listeFaq(faq.slice(0, 5))}</section>${appel(r)}`,
});

page({
  chemin: 'pack-elite', actif: 'formation', titre: 'Pack Elite, les 7 matières du 1er semestre HEC Lausanne', classe: 'avec-barre',
  desc: `La préparation complète aux 7 matières du premier semestre HEC Lausanne : guides, fiches, QCM, anciens examens et corrections vidéo. ${elite.prix} CHF.`,
  ld: [ldProduit('Pack Elite', `Préparation complète aux 7 matières du premier semestre, ${totalLecons} leçons.`, elite.prix, 'pack-elite')],
  barre: barreAchat('Pack Elite', prix(elite), achat('pack-elite'), 'Obtenir le pack'),
  corps: (r) => `<section class="entete"><div class="cadre-page produit"><div><h1>Tout ton semestre. Une seule préparation.</h1><p class="chapeau">Tout ce dont tu as besoin pour maîtriser tes cours, gagner du temps et réussir tes examens dans les 7 matières du premier semestre.</p><div class="achat">${prix(elite, totalSepare)}<span>Moins de ${parMatiere} CHF par matière, au lieu de ${totalSepare} CHF achetées une par une</span><a class="bouton" href="${achat('pack-elite')}" rel="nofollow">Obtenir le Pack Elite</a></div>${listeOk(garanties)}</div>${img(r, 'pack-elite', 'Coffret Pack Elite HECPro posé sur un bureau', 1120, 840, '(max-width:900px) 100vw, 560px', { eager: true })}</div></section>
<section class="cadre-page section duo haut"><div><h2>Ce que tu reçois</h2><p>Le Pack Découverte complet est inclus.</p></div>${listeOk(comparatif.map((l) => l[0]), 'grand')}</section>
<section class="section gel"><div class="cadre-page"><div class="titre-section"><h2>Un aperçu concret de ce qui t’attend</h2><p>Deux pages d’une vraie fiche HECPro de statistiques : claire, structurée et pensée pour aller directement à l’essentiel.</p></div>${fiches(r)}</div></section>
<section class="cadre-page section"><div class="titre-section"><h2>Les 7 matières incluses</h2><p>${totalLecons} leçons au total.</p></div>${tuiles(r, false)}</section>
<section class="section gel"><div class="cadre-page"><div class="titre-section"><h2>Ce qu’en disent les étudiants</h2></div>${listeAvis(3)}</div></section>
<section class="cadre-page section faq-grille"><div><h2>Avant d’acheter</h2></div>${listeFaq([faq[2], faq[3], faq[6], faq[8], faq[9]])}</section>${appel(r)}`,
});

page({
  chemin: 'pack-decouverte', actif: 'formation', titre: 'Pack Découverte, bien commencer HEC Lausanne', classe: 'avec-barre',
  desc: `7 guides et des fiches d’explication pour prendre tes repères en première année à HEC Lausanne. ${dec.prix} CHF, accès immédiat.`,
  ld: [ldProduit('Pack Découverte', 'Guides et fiches pour les 7 matières du premier semestre.', dec.prix, 'pack-decouverte')],
  barre: barreAchat('Pack Découverte', prix(dec), achat('pack-decouverte'), 'Obtenir le pack'),
  corps: (r) => `<section class="entete"><div class="cadre-page produit"><div><h1>Commence HEC avec les bons repères.</h1><p class="chapeau">Moins de flou, plus de repères. Tout ce qu’il faut pour prendre un bon départ dès les premières semaines.</p><div class="achat">${prix(dec)}<span>Les 7 matières du premier semestre</span><a class="bouton" href="${achat('pack-decouverte')}" rel="nofollow">Obtenir le Pack Découverte</a></div>${listeOk(garanties)}</div>${img(r, 'pack-decouverte', 'Guide du Pack Découverte HECPro et deux fiches', 1120, 840, '(max-width:900px) 100vw, 560px', { eager: true })}</div></section>
<section class="cadre-page section duo haut"><div><h2>Ce que tu reçois</h2><p>Le point de départ pour comprendre HEC Lausanne, prendre tes repères et ne plus subir tes premiers cours.</p></div>${listeOk(['7 guides, un par matière', 'Contexte, fonctionnement et attentes de chaque matière', 'Fiches d’explication pour chaque cours', 'Une progression claire, semaine après semaine'], 'grand')}</section>
<section class="section gel"><div class="cadre-page"><div class="titre-section"><h2>Les ${packDecouverte.length} documents du pack</h2><p>${pagesDecouverte.toLocaleString('fr-CH')} pages à lire en ligne, sur ton ordinateur, ta tablette ou ton téléphone.</p></div><ul class="documents">${packDecouverte.map(([t, d, p]) => `<li><strong>${t}</strong><span>${d}</span><span class="nb">${p} pages</span></li>`).join('')}</ul></div></section>
<section class="cadre-page section"><div><div class="titre-section"><h2>Et si tu prenais directement Elite ?</h2><p>Le Pack Elite contient tout le Pack Découverte. Pas besoin d’acheter les deux.</p></div>${tableau(r)}</div></section>`,
});

// ───────── Matières
matieres.forEach((m, i) => {
  const libre = offreSur(m.slug);
  const lien = libre ? WA_OFFRE : achat(m.slug);
  const texte = libre ? 'Obtenir mon accès gratuit' : `Obtenir ${m.nom}`;
  const p = { prix: m.prix, prixBarre: null };
  const aff = libre ? `<span class="prix"><s><span class="sr">Ancien prix </span>${m.prix} CHF</s> <strong>Gratuit</strong></span>` : prix(p);
  const suiv = matieres[(i + 1) % matieres.length];
  page({
    chemin: m.slug, actif: 'formation', titre: `${m.nom}, 1re année HEC Lausanne`, classe: 'avec-barre', desc: m.desc,
    ld: [ldProduit(m.nom, m.desc, libre ? 0 : m.prix, m.slug)],
    barre: barreAchat(m.nom, aff, lien, libre ? 'Accès gratuit' : 'Obtenir'),
    corps: (r) => `<section class="entete"><div class="cadre-page produit"><div><h1>${m.nom}</h1><p class="chapeau">${m.accroche}</p><div class="achat">${aff}<span>${libre ? 'Accès à l’intégralité du cours, sans engagement' : `${m.lecons} leçons, accès immédiat`}</span><a class="bouton" href="${lien}" ${libre ? ext : 'rel="nofollow"'}>${texte}</a></div></div><div><div class="quadrille grande" style="view-transition-name:fig-${m.slug}">${figure(m.slug)}</div><p class="legende">Passe la souris ou le doigt sur la figure pour la faire bouger.</p></div></div></section>
<section class="cadre-page section duo haut"><div><h2>Ce que tu vas savoir faire</h2><p>${m.desc}</p></div>${listeOk(m.points, 'grand')}</section>
<section class="section gel"><div class="cadre-page duo haut"><div><h2>Tout ce qu’il te faut pour maîtriser la matière</h2><p>Tout est réuni pour progresser pendant le semestre et arriver aux examens sans repartir de zéro.</p></div><ul class="contenu-liste">${m.contenu.map((x) => `<li>${x}</li>`).join('')}</ul></div></section>
<section class="cadre-page section"><div class="encadre bleu offre"><h2>Les 7 matières dans un seul pack</h2><div><p>Le Pack Elite réunit ${m.nom} et les 6 autres matières du semestre pour ${elite.prix} CHF, soit moins de ${parMatiere} CHF par matière.</p><a class="bouton" href="${r}pack-elite/">Voir le Pack Elite</a></div></div><p class="suivante">Matière suivante : <a href="${r}${suiv.slug}/">${suiv.nom}</a></p></section>`,
  });
});

// ───────── Coaching, avis, textes légaux
page({
  chemin: 'coaching', actif: 'coaching', titre: 'Coaching privé HEC Lausanne', classe: 'avec-barre',
  desc: `Débloque un cours, un exercice ou une préparation d’examen avec une séance individuelle HECPro. ${C.coaching.prix} CHF pour ${C.coaching.duree}.`,
  ld: [{ '@type': 'Service', name: 'Coaching privé HEC Lausanne', provider: { '@id': `${SITE}/#organisation` }, offers: { '@type': 'Offer', price: C.coaching.prix, priceCurrency: 'CHF' } }],
  barre: barreAchat('Coaching privé', `<span class="prix"><strong>${C.coaching.prix} CHF</strong></span>`, C.whatsapp.coaching, 'Réserver'),
  corps: (r) => `<section class="entete"><div class="cadre-page produit"><div><h1>Une heure pour débloquer ce qui te fait perdre des jours.</h1><p class="chapeau">Un cours que tu ne comprends pas, un exercice qui bloque ou un examen à préparer ? Réserve une séance individuelle avec un assistant HECPro et va directement à ce qui te pose problème.</p><div class="achat"><span class="prix"><strong>${C.coaching.prix} CHF</strong></span><span>${C.coaching.duree}, séance individuelle</span><a class="bouton" href="${C.whatsapp.coaching}" ${ext}>Réserver ma séance sur WhatsApp</a></div></div>${img(r, 'coaching', 'Un assistant explique un exercice à une étudiante', 1120, 924, '(max-width:900px) 100vw, 560px', { eager: true })}</div></section>
<section class="cadre-page section duo haut"><div><h2>Tu bloques ? On va droit au problème.</h2><p>Pas de cours générique ni de temps perdu. La séance part de ce qui te bloque réellement et se concentre dessus jusqu’à ce que ce soit clair.</p></div><dl class="definitions">${coachingPoints.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
<section class="section gel"><div class="cadre-page"><div class="titre-section"><h2>Comment ça se passe</h2></div><ol class="etapes"><li><h3>Écris-nous</h3><p>Dis-nous sur WhatsApp quelle matière et quels chapitres te bloquent.</p></li><li><h3>On prépare ta séance</h3><p>L’assistant prépare des explications et des exemples sur ces chapitres.</p></li><li><h3>On travaille dessus ensemble</h3><p>Viens avec tes questions. On les reprend une par une, sans détour.</p></li></ol></div></section>`,
});
page({
  chemin: 'avis', actif: 'avis', titre: 'Avis des étudiants',
  desc: 'Les avis d’étudiants de HEC Lausanne sur HECPro : clarté, temps gagné, méthode de travail et préparation aux examens.',
  corps: (r) => `<section class="entete"><div class="cadre-page"><h1>L’expérience HECPro, racontée par les étudiants</h1><p class="chapeau">Des retours concrets sur le temps gagné, la clarté apportée et la différence ressentie tout au long du semestre.</p></div></section><section class="cadre-page section">${listeAvis()}</section>${appel(r)}`,
});
const legal = (l) => l.map(([t, ps], i) => `<h2>${i + 1}. ${t}</h2>${ps.map((p) => Array.isArray(p) ? `<ul>${p.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${p}</p>`).join('')}`).join('');
page({ chemin: 'terms', titre: 'Conditions générales de vente', desc: 'Conditions générales de vente de HEC Pro : prix, paiement, accès aux contenus, garantie satisfait ou remboursé sous 24 heures.', corps: () => `<article class="legal cadre-page"><h1>Conditions générales de vente</h1>${legal(cgv)}</article>` });
page({ chemin: 'privacy', titre: 'Politique de confidentialité', desc: 'Quelles données HEC Pro traite, pourquoi, avec quels prestataires, et quels sont tes droits.', corps: () => `<article class="legal cadre-page"><h1>Politique de confidentialité</h1>${legal(confidentialite(C))}</article>` });

// ───────── Espace étudiant : une coquille vide, tout le contenu vient du serveur après connexion
mkdirSync(join(OUT, 'espace'), { recursive: true });
writeFileSync(join(OUT, 'espace/index.html'), `<!doctype html>
<html lang="fr-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Mes cours | HEC Pro</title><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#0abab5">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src https://whenzhbcmlwuzolmnbjp.supabase.co; frame-src https://drive.google.com; base-uri 'none'; form-action 'self'">
<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="../assets/style.css?v=${V}"><link rel="stylesheet" href="../assets/espace.css?v=${V}"></head>
<body class="espace" data-racine="../" data-aide="${WA_SALUT}"><template id="logo">${logo}</template><a class="saut" href="#contenu">Aller au contenu</a><div id="app"></div><noscript><p class="ep-charge">Active JavaScript pour ouvrir tes cours.</p></noscript><script type="module" src="../assets/espace.js?v=${V}"></script></body></html>`);

// ───────── Redirections, 404, sitemap
const redirige = (chemin, vers) => { mkdirSync(join(OUT, chemin), { recursive: true }); writeFileSync(join(OUT, chemin, 'index.html'), `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${vers}"><title>Redirection</title><p><a href="${vers}">Continuer</a></p></html>`); };
redirige('5e03136e-d781-4c58-a356-1863f514d574', '../avis/');
if (C.espaceActif) {
  redirige('account/sessions/new', '../../../espace/');
  redirige('p/products', '../../espace/');
  redirige('p/join', '../../espace/');
  redirige('checkout/cart', '../../formation/');
  for (const s of ['pack-elite', 'pack-decouverte', ...matieres.map((m) => m.slug)]) redirige(`${s}/buy`, `../../espace/#/acheter/${s}`);
} else if (SHOP !== SITE) {
  redirige('account/sessions/new', C.connexionInterne ? '../../../espace/' : `${SHOP}/account/sessions/new`);
  redirige('checkout/cart', `${SHOP}/checkout/cart`);
  redirige('p/join', `${SHOP}/p/join`);
  for (const s of ['pack-elite', 'pack-decouverte', ...matieres.map((m) => m.slug)]) redirige(`${s}/buy`, achat(s));
}
writeFileSync(join(OUT, '404.html'), typo(`<!doctype html><html lang="fr-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page introuvable | HEC Pro</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;padding:2rem;background:#0abab5;color:#07363a;font:1.1rem/1.5 system-ui,sans-serif}h1{font:600 2.6rem/1.1 Georgia,serif;margin:0 0 .5rem}a{color:inherit}</style></head><body><h1>Cette page n’existe pas.</h1><p>Elle a peut-être changé d’adresse. <a href="${SITE}/">Retourne à l’accueil</a> ou <a href="${SITE}/formation/">compare les packs</a>.</p></body></html>`));
const jour = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${SITE}/${p ? p + "/" : ""}</loc><lastmod>${jour}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(OUT, '.nojekyll'), '');
if (C.domaineGithubPages) writeFileSync(join(OUT, 'CNAME'), C.domaineGithubPages + '\n');

console.log(`${pages.length} pages générées dans docs/`);
const manque = Object.entries(C.exploitant).filter(([, v]) => !v).map(([k]) => k);
if (manque.length) console.warn(`À compléter dans config.json > exploitant : ${manque.join(', ')}`);
if (SHOP === SITE) console.warn('boutiqueUrl et siteUrl sont identiques : normal tant que hecpro.ch pointe sur Podia. À changer avant de basculer le domaine.');
