// Trottinette : trottinette d'enfant (plateau, deux roues, guidon) avancée vers +z ; un personnage se tient debout dessus (pieds à userData.plateau). Options : couleur, guidon (couleur des poignées), taille.
export const meta = { nom: 'trottinette', options: { couleur: '#3db7ff', guidon: '#1a1a1a', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'trottinette'; g.scale.setScalar(opt.taille); const c = WD.mat(opt.couleur, { r: .4 });
  WD.mesh(WD.rbox(1, .2, 3, .08), c, 0, .45, 0, g);
  for (const z of [-1.4, 1.5]) { const w = WD.mesh(new T.CylinderGeometry(.35, .35, .3, 14), WD.mat('#222'), 0, .35, z, g); w.rotation.z = Math.PI / 2; }
  const m = WD.mesh(WD.rbox(.2, 4.2, .2, .06), c, 0, 2.5, 1.7, g); m.rotation.x = -.12;
  WD.mesh(WD.rbox(2, .2, .2, .06), WD.mat(opt.guidon), 0, 4.55, 1.95, g);
  g.userData = { plateau: .55 * opt.taille };
  return g;
}
