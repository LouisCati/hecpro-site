// Une figure par matière, tracée comme dans une fiche.
// p : avancement du tracé (0 à 1). v : paramètre vivant (0 à 1), null pour l'état de repos.
const W = 320, H = 200;
const borne = (x) => Math.min(1, Math.max(0, x));
const part = (p, a, b) => borne((p - a) / (b - a));
const pts = (f, a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = f(a + (b - a) * i / n); return `${x.toFixed(1)} ${y.toFixed(1)}`; });
const trait = (x1, y1, x2, y2, c, p = 1) => `<path class="${c}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(x1 + (x2 - x1) * p).toFixed(1)} ${(y1 + (y2 - y1) * p).toFixed(1)}"/>`;
const t = (x, y, s, a = 'middle', c = '', o = 1) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}"${c ? ` class="${c}"` : ''}${o < 1 ? ` opacity="${o.toFixed(2)}"` : ''}>${s}</text>`;
const axes = (x0 = 44, y0 = 168, x1 = 292, y1 = 24) => `<path class="ax" d="M${x0} ${y1}V${y0}H${x1}"/>`;
const fr = (n, d) => n.toFixed(d).replace('.', ',').replace('-', '−');

const maths = (p, v) => {
  const f = (x) => { const u = (x - 50) / 226; return 152 - 90 * u - 32 * Math.sin(6.91 * u); };
  const x0 = v === null ? 98 : 62 + 200 * v, y0 = f(x0), m = (f(x0 + .01) - f(x0 - .01)) / .02, q = part(p, .6, 1);
  const L = 62 / Math.hypot(1, m) * q;
  return axes() + `<path class="c1" d="M${pts((x) => [x, f(x)], 50, 50 + 226 * Math.max(.01, part(p, 0, .7))).join('L')}"/>`
    + (q ? trait(x0 - L, y0 - L * m, x0 + L, y0 + L * m, 'c2') + `<path class="tir" d="M${x0.toFixed(1)} ${y0.toFixed(1)}V168"/><circle class="pt" cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" r="${(4.5 * q).toFixed(1)}"/>` + t(x0, 184, 'x₀', 'middle', '', q) + t(56, 36, `f′(x₀) = ${fr(-m, 2)}`, 'start', '', q) : '');
};
const phi = (z) => { const k = 1 / (1 + .2316419 * z); return Math.exp(-z * z / 2) / 2.5066283 * (.31938153 * k - .356563782 * k ** 2 + 1.781477937 * k ** 3 - 1.821255978 * k ** 4 + 1.330274429 * k ** 5); };
const stats = (p, v) => {
  const g = (x) => 162 - 122 * Math.exp(-(((x - 168) / 42) ** 2) / 2);
  const z = v === null ? 1.645 : 2.6 - 1.9 * v, c = 168 + 42 * z, q = part(p, .65, 1), fin = c + (296 - c) * q;
  return (q ? `<path class="aire" d="M${c.toFixed(1)} 162L${pts((x) => [x, g(x)], c, fin, 30).join('L')}V162Z"/>` : '') + `<path class="ax" d="M36 162H300"/><path class="c1" d="M${pts((x) => [x, g(x)], 40, 40 + 256 * Math.max(.01, part(p, 0, .7)), 80).join('L')}"/>`
    + (q ? `<path class="tir" d="M168 40V162"/>` + t(168, 180, 'μ', 'middle', '', q) + t(c, 180, fr(z, v === null ? 3 : 2), 'middle', '', q) + t(300, 60, `α = ${fr(phi(z) * 100, v === null ? 0 : 1)} %`, 'end', '', q) : '');
};
const micro = (p, v) => {
  const s = v === null ? 0 : (v - .5) * 72, x = 158 + s / 2, y = 101 - s / 4, a = part(p, 0, .5), b = part(p, .25, .75), q = part(p, .7, 1);
  const dx = 44, dy = 44 - s / 2, fx = Math.min(288, 272 + s), fy = 44 + (fx - 44 - s) / 2;
  return (q ? `<path class="aire" opacity="${q.toFixed(2)}" d="M44 ${(44 - s / 2).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}H44Z"/>` : '') + axes() + trait(dx, dy, fx, fy, 'c1', a) + trait(44, 158, 272, 44, 'c2', b)
    + (q ? `<path class="tir" d="M44 ${y.toFixed(1)}H${x.toFixed(1)}V168"/><circle class="pt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4.5 * q).toFixed(1)}"/>` + t(Math.min(300, fx + 8), fy + 4, 'D', 'start', '', q) + t(280, 48, 'O', 'start', '', q) + t(34, y + 4, 'P*', 'end', '', q) + t(x, 184, 'Q*', 'middle', '', q) : '');
};
const compta = (p, v) => {
  const act = v === null ? 40 : 30 + 38 * v, pas = v === null ? 62 : 68 - 38 * v, B = 164;
  const pile = (x, h1, n1, c1, n2, c2, d) => { const g = part(p, d, d + .5), h2 = 98 - h1, a = h2 * g, b = h1 * g; return `<rect class="${c2}" x="${x}" y="${(B - a).toFixed(1)}" width="96" height="${a.toFixed(1)}"/><rect class="${c1}" x="${x}" y="${(B - a - 4 - b).toFixed(1)}" width="96" height="${b.toFixed(1)}"/>` + (g > .6 ? t(x + 48, B - a / 2 + 4, n2, 'middle', '', part(g, .6, 1)) + t(x + 48, B - a - 4 - b / 2 + 4, n1, 'middle', '', part(g, .6, 1)) : ''); };
  return `<path class="ax" d="M40 52H280M160 52V172"/>` + t(100, 40, 'Actif') + t(220, 40, 'Passif') + pile(52, act, 'Circulant', 'bloc1', 'Immobilisé', 'bloc2', 0) + pile(172, pas, 'Dettes', 'bloc2', 'Fonds propres', 'bloc1', .4);
};
const info = (p, v) => {
  const a = part(p, 0, .4), b = part(p, .2, .6), q = part(p, .55, 1);
  const tab = (x, y, h, r, k, o) => `<g opacity="${o.toFixed(2)}"><rect class="cadre" x="${x}" y="${y}" width="96" height="${24 + r.length * 20}"/><rect class="bloc1" x="${x}" y="${y}" width="96" height="24"/>` + t(x + 48, y + 16, h) + r.map((s, i) => t(x + 10, y + 39 + i * 20, s, 'start', i === k ? 'fort' : '')).join('') + '</g>';
  const sur = (d) => d < 30 ? [130 + d, 65] : d < 90 ? [160, 35 + d] : [70 + d, 125];
  const fil = [[130, 65]]; for (const c of [30, 90, 120]) { if (120 * q >= c) fil.push(sur(c)); else { fil.push(sur(120 * q)); break; } }
  const bal = v === null ? '' : ((d) => { const [x, y] = sur(d); return `<circle class="bille" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7"/>`; })(120 * v);
  return tab(34 - 30 * (1 - a), 30, 'Client', ['id', 'nom', 'ville'], 0, a) + tab(190 + 30 * (1 - b), 66, 'Commande', ['no', 'client_id', 'total'], 1, b) + (q ? `<path class="c2" d="M${fil.map((c) => c.join(' ')).join('L')}"/><circle class="pt" cx="130" cy="65" r="4"/>` + (q === 1 ? '<circle class="pt" cx="190" cy="125" r="4"/>' : '') : '') + bal;
};
const mgmt = (p, v) => [['Forces', 46, 24], ['Faiblesses', 164, 24], ['Opportunités', 46, 102], ['Menaces', 164, 102]].map(([s, x, y], i) => {
  const q = part(p, i * .18, i * .18 + .45), ordre = [0, 1, 3, 2][Math.min(3, Math.floor((v ?? 0) * 4))], plein = v === null ? i === 0 || i === 3 : ordre === i;
  return q ? `<g transform="translate(${x + 55} ${y + 35}) scale(${q.toFixed(3)}) translate(-55 -35)"><rect class="bloc${plein ? 1 : 2}" width="110" height="70"/>${t(55, 40, s)}</g>` : '';
}).join('');
const dura = (p, v) => {
  const r = [62, 48, 78, 40, 70, 84, 52, 66, 44], cx = 160, cy = 100;
  const c = (a, d) => `${(cx + d * Math.cos(a)).toFixed(1)} ${(cy + d * Math.sin(a)).toFixed(1)}`;
  return r.map((d0, i) => { const d = Math.max(.1, (v === null ? d0 : d0 + 20 * Math.sin(2 * Math.PI * v + i * 1.7)) * .98 * part(p, i * .07, i * .07 + .4)), a = i * 2 * Math.PI / 9 - Math.PI / 2 + .03, b = a + 2 * Math.PI / 9 - .06; return `<path class="${d > 55 ? 'bloc2' : 'bloc1'}" d="M${cx} ${cy}L${c(a, d)}A${d.toFixed(1)} ${d.toFixed(1)} 0 0 1 ${c(b, d)}Z"/>`; }).join('') + `<circle class="tir" cx="${cx}" cy="${cy}" r="56"/>`;
};
const F = { mathematiques: [maths, 'Courbe d’une fonction et sa tangente au point x₀'], 'statistiques-i': [stats, 'Loi normale avec la zone de rejet à 5 %'], microeconomie: [micro, 'Offre, demande et équilibre du marché'], comptabilite: [compta, 'Bilan avec actif et passif équilibrés'], informatique: [info, 'Deux tables reliées par une clé étrangère'], management: [mgmt, 'Matrice forces, faiblesses, opportunités, menaces'], 'durabilite-a': [dura, 'Schéma en neuf secteurs inspiré des limites planétaires'] };
// Valeur de v qui correspond à l'état de repos, pour repartir et revenir sans saut
export const repos = { mathematiques: .18, 'statistiques-i': .5, microeconomie: .5, comptabilite: .2, informatique: 0, management: 0, 'durabilite-a': 0 };
export const dessin = (slug, p = 1, v = null) => F[slug][0](p, v);
export const figure = (slug, decoratif = false) => `<svg class="figure" data-figure="${slug}" viewBox="0 0 ${W} ${H}" ${decoratif ? 'aria-hidden="true"' : `role="img" aria-label="${F[slug][1]}"`}>${dessin(slug)}</svg>`;
