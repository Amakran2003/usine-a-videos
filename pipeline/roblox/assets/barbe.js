// Barbe : grosse barbe ronde de vieux marin qui encadre le menton (la bouche reste visible), à poser sur la tête d'un personnage (perso.head.add(...)). Options : couleur, taille.
export const meta = { nom: 'barbe', options: { couleur: '#f2f2f2', taille: 1 } };
// repère de la tête d'un personnage (le bas du visage est à y ≈ 0,05, l'avant à z ≈ 0,66)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'barbe'; const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const m = WD.mat(opt.couleur, { r: .85 });
  WD.mesh(new T.SphereGeometry(.5, 16, 12), m, 0, -.08, .5, s).scale.set(1.25, .75, .6);
  for (const sx of [-1, 1]) { WD.mesh(new T.SphereGeometry(.3, 12, 10), m, sx * .62, .22, .45, s).scale.set(.8, 1.3, .9); WD.mesh(new T.SphereGeometry(.26, 12, 10), m, sx * .5, -.02, .55, s); }
  return g;
}
