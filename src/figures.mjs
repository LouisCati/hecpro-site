// Une figure par matière, tracée comme dans une fiche.
const W = 320, H = 200;
const pts = (f, a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; const [x, y] = f(t); return `${x.toFixed(1)} ${y.toFixed(1)}`; });
const line = (p, c) => `<path class="${c}" d="M${p.join('L')}"/>`;
const t = (x, y, s, a = 'middle', c = '') => `<text x="${x}" y="${y}" text-anchor="${a}"${c ? ` class="${c}"` : ''}>${s}</text>`;
const axes = (x0 = 44, y0 = 168, x1 = 292, y1 = 24) => `<path class="ax" d="M${x0} ${y1}V${y0}H${x1}"/>`;

const maths = () => {
  const f = (x) => { const u = (x - 50) / 226; return 152 - 90 * u - 32 * Math.sin(6.91 * u); };
  const d = (x) => (f(x + .01) - f(x - .01)) / .02;
  const x0 = 98, y0 = f(x0), m = d(x0);
  return axes() + line(pts((x) => [x, f(x)], 50, 276), 'c1') + line([`${x0 - 44} ${(y0 - 44 * m).toFixed(1)}`, `${x0 + 92} ${(y0 + 92 * m).toFixed(1)}`], 'c2')
    + `<path class="tir" d="M${x0} ${y0.toFixed(1)}V168"/><circle class="pt" cx="${x0}" cy="${y0.toFixed(1)}" r="4.5"/>` + t(x0, 184, 'x₀') + t(x0 + 98, y0 + 92 * m + 2, 'f′(x₀)', 'start') ;
};
const stats = () => {
  const g = (x) => 162 - 122 * Math.exp(-(((x - 168) / 42) ** 2) / 2);
  const c = 168 + 42 * 1.645;
  return `<path class="aire" d="M${c.toFixed(1)} 162L${pts((x) => [x, g(x)], c, 296).join('L')}V162Z"/><path class="ax" d="M36 162H300"/>` + line(pts((x) => [x, g(x)], 40, 296, 80), 'c1')
    + `<path class="tir" d="M168 40V162"/>` + t(168, 180, 'μ') + t(c, 180, '1,645') + t(262, 128, '5 %', 'start');
};
const micro = () => `<path class="aire" d="M44 44L158 101H44Z"/>` + axes() + `<path class="c1" d="M44 44L272 158"/><path class="c2" d="M44 158L272 44"/><path class="tir" d="M44 101H158V168"/><circle class="pt" cx="158" cy="101" r="4.5"/>`
  + t(280, 162, 'D', 'start') + t(280, 48, 'O', 'start') + t(34, 105, 'P*', 'end') + t(158, 184, 'Q*');
const compta = () => `<path class="ax" d="M40 52H280M160 52V172"/>` + t(100, 40, 'Actif') + t(220, 40, 'Passif')
  + `<rect class="bloc1" x="52" y="62" width="96" height="40"/><rect class="bloc2" x="52" y="106" width="96" height="58"/><rect class="bloc2" x="172" y="62" width="96" height="62"/><rect class="bloc1" x="172" y="128" width="96" height="36"/>`
  + t(100, 86, 'Circulant') + t(100, 139, 'Immobilisé') + t(220, 97, 'Dettes') + t(220, 150, 'Fonds propres');
const info = () => {
  const tab = (x, y, h, r, k) => `<rect class="cadre" x="${x}" y="${y}" width="96" height="${24 + r.length * 20}"/><rect class="bloc1" x="${x}" y="${y}" width="96" height="24"/>` + t(x + 48, y + 16, h) + r.map((s, i) => t(x + 10, y + 39 + i * 20, s, 'start', i === k ? 'fort' : '')).join('');
  return tab(34, 30, 'Client', ['id', 'nom', 'ville'], 0) + tab(190, 66, 'Commande', ['no', 'client_id', 'total'], 1) + `<path class="c2" d="M130 65H160V125H190"/><circle class="pt" cx="130" cy="65" r="4"/><circle class="pt" cx="190" cy="125" r="4"/>`;
};
const mgmt = () => [['Forces', 46, 24, 1], ['Faiblesses', 164, 24, 2], ['Opportunités', 46, 102, 2], ['Menaces', 164, 102, 1]].map(([s, x, y, b]) => `<rect class="bloc${b}" x="${x}" y="${y}" width="110" height="70"/>` + t(x + 55, y + 40, s)).join('');
const dura = () => {
  const r = [62, 48, 78, 40, 70, 84, 52, 66, 44], cx = 160, cy = 100, k = .98;
  const p = (a, d) => `${(cx + d * Math.cos(a)).toFixed(1)} ${(cy + d * Math.sin(a)).toFixed(1)}`;
  return r.map((d, i) => { const a = i * 2 * Math.PI / 9 - Math.PI / 2 + .03, b = a + 2 * Math.PI / 9 - .06; return `<path class="${d > 56 ? 'bloc2' : 'bloc1'}" d="M${cx} ${cy}L${p(a, d * k)}A${d * k} ${d * k} 0 0 1 ${p(b, d * k)}Z"/>`; }).join('') + `<circle class="tir" cx="${cx}" cy="${cy}" r="56"/>`;
};
const F = { mathematiques: [maths, 'Courbe d’une fonction et sa tangente au point x₀'], 'statistiques-i': [stats, 'Loi normale avec la zone de rejet à 5 %'], microeconomie: [micro, 'Offre, demande et équilibre du marché'], comptabilite: [compta, 'Bilan avec actif et passif équilibrés'], informatique: [info, 'Deux tables reliées par une clé étrangère'], management: [mgmt, 'Matrice forces, faiblesses, opportunités, menaces'], 'durabilite-a': [dura, 'Schéma en neuf secteurs inspiré des limites planétaires'] };
export const figure = (slug, decoratif = false) => { const [f, alt] = F[slug]; return `<svg class="figure" viewBox="0 0 ${W} ${H}" ${decoratif ? 'aria-hidden="true"' : `role="img" aria-label="${alt}"`}>${f()}</svg>`; };
