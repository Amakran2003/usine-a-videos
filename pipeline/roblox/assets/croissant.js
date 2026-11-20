// Croissant : croissant doré en blocs (≈1,2 de large), à tenir dans une main ou poser sur une table. Options : taille, couleur.
export const meta = { nom: 'croissant', options: { taille: 1, couleur: '#e8a040' } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'croissant';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s); const m = WD.mat(opt.couleur, { r: .5 }), m2 = WD.mat('#c87a2a', { r: .5 });
  for (let k = 0; k < 5; k++) { const a = -1.1 + k * .55, r = k === 2 ? .34 : k % 4 === 0 ? .2 : .28; WD.mesh(new T.SphereGeometry(r, 12, 8), k % 2 ? m2 : m, Math.sin(a) * .55, 0, -Math.cos(a) * .55 + .3, s).scale.set(1.1, .8, 1); }
  return g;
}
