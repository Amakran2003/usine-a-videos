// Sueur : grosses gouttes de sueur bleues et brillantes qui perlent du front d'un personnage et tombent en boucle, pour montrer qu'il a très chaud ou qu'il a peur. À poser sur la tête (perso.head.add(...)). Options : nombre, couleur, taille.
export const meta = { nom: 'sueur', options: { nombre: 6, couleur: '#7fd4ff', taille: 1 } };
// repère de la tête d'un personnage (front à y ≈ 1,1, avant à z ≈ 0,66)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'sueur'; const r = WD.rng(5);
  const m = new T.MeshStandardMaterial({ color: opt.couleur, roughness: .05, metalness: .1, emissive: opt.couleur, emissiveIntensity: .25 });
  const geo = new T.SphereGeometry(.085 * opt.taille, 12, 10); geo.scale(1, 1.45, .8);
  const gouttes = []; for (let k = 0; k < opt.nombre; k++) { const a = (k % 2 ? 1 : -1) * (.8 + k / opt.nombre * .55);   // sur les tempes, pas devant les yeux
const d = new T.Mesh(geo, m); g.add(d); gouttes.push([d, a, r()]); }
  g.userData = { gouttes };
  anime(g, 0, {});
  return g;
}
// o.force 0..1 (0 = pas de sueur)
export function anime(g, t, o = {}) {
  const f = o.force ?? 1;
  for (const [d, a, ph] of g.userData.gouttes) {
    const k = (t * 1.3 + ph) % 1; d.visible = f > 0 && k < .9;
    d.position.set(Math.sin(a) * .78, 1.05 - k * 1.3, Math.cos(a) * .72 + .05); d.scale.setScalar(.6 + Math.min(1, k * 3) * .5 * (.5 + f));
  }
}
