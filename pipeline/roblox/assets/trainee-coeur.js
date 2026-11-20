// Traînée en cœur : grand cœur dessiné dans le ciel par une traînée de fumée blanche (boules de fumée), qui se trace peu à peu comme derrière un avion. Options : taille (hauteur ≈ 2 × taille), couleur, boules (nombre).
export const meta = { nom: 'trainee-coeur', options: { taille: 10, couleur: '#ffffff', boules: 90 } };
// centre du cœur à l'origine, face vers +z ; pointe vers le bas
const coeur = u => { const a = u * Math.PI * 2; return [16 * Math.sin(a) ** 3 / 16, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'cœur de fumée'; const bs = [];
  const m = new T.MeshStandardMaterial({ color: opt.couleur, roughness: 1, emissive: opt.couleur, emissiveIntensity: .25 });
  for (let k = 0; k < opt.boules; k++) { const [x, y] = coeur(k / opt.boules); const b = new T.Mesh(new T.SphereGeometry(opt.taille * .09, 10, 8), m); b.position.set(x * opt.taille, y * opt.taille, 0); g.add(b); bs.push(b); }
  g.userData = { bs };
  return g;
}
// k = 0..1 : part du cœur déjà tracée (les deux moitiés en même temps, depuis le creux du haut)
export function anime(g, t, o = {}) {
  const { bs } = g.userData, n = bs.length, k = o.k ?? 1;
  bs.forEach((b, i) => { const u = i / n, d = Math.min(u, 1 - u) * 2; const on = d <= k; const age = on ? (k - d) : 0; b.visible = on; b.scale.setScalar(on ? Math.min(1, .3 + age * 4) * (1 + .08 * Math.sin(t * 2 + i)) : 0); });
}
