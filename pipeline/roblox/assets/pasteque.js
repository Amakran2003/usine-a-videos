// Pastèque : grosse tranche de pastèque en demi-lune (≈1,6 de large) avec chair rouge, pépins noirs et écorce verte, à tenir dans une main (pour s'éventer ou croquer) ; ou pastèque entière rayée. Options : genre ('tranche' | 'entiere'), taille.
export const meta = { nom: 'pasteque', options: { genre: 'tranche', taille: 1 } };
// tranche : tenue par le milieu de l'écorce, la chair vers le haut (+y), face vers +z
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'pastèque'; const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  if (opt.genre === 'entiere') {
    WD.mesh(new T.SphereGeometry(.9, 20, 14), WD.mat('#2f9a3a', { vernis: .6 }), 0, .8, 0, s).scale.set(1, .85, 1.25);
    for (let k = 0; k < 6; k++) { const m = WD.mesh(new T.SphereGeometry(.905, 20, 14, k * Math.PI / 3, .18), WD.mat('#1d6a28'), 0, .8, 0, s); m.scale.set(1, .85, 1.25); }
    return g;
  }
  const ecorce = WD.mesh(new T.CylinderGeometry(.85, .85, .28, 24, 1, false, -Math.PI / 2, Math.PI), WD.mat('#2f9a3a', { vernis: .5 }), 0, 0, 0, s); ecorce.rotation.x = Math.PI / 2;
  const blanc = WD.mesh(new T.CylinderGeometry(.76, .76, .3, 24, 1, false, -Math.PI / 2, Math.PI), WD.mat('#e9f5d0'), 0, 0, 0, s); blanc.rotation.x = Math.PI / 2;
  const chair = WD.mesh(new T.CylinderGeometry(.68, .68, .32, 24, 1, false, -Math.PI / 2, Math.PI), WD.mat('#ff4a5a', { vernis: .4 }), 0, 0, 0, s); chair.rotation.x = Math.PI / 2;
  for (const [x, y] of [[-.35, .25], [0, .42], [.35, .25], [-.15, .12], [.18, .12]]) for (const z of [-.17, .17]) WD.mesh(new T.SphereGeometry(.05, 8, 6), WD.mat('#1a1a1a'), x, y, z, s).scale.set(.7, 1.2, .5);
  s.rotation.z = Math.PI; s.position.y = .8;                       // tenue par l'écorce, chair vers le haut
  return g;
}
