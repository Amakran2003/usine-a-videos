// Os fossile : un os, une grosse dent pointue ou une vertèbre de dinosaure, blanc cassé (≈1,6 de long), à poser dans le sable ou à tenir dans une main. Options : genre ('os' | 'dent' | 'vertebre'), couleur, taille.
export const meta = { nom: 'os-fossile', options: { genre: 'os', couleur: '#f4ecd8', taille: 1 } };
// Au sol : posé à y=0 (l'os couché le long de x, la dent pointe vers le haut). Dans une main : perso.armR.children[1].add(Os.build(WD, {genre: 'dent'})).
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = opt.genre === 'dent' ? 'dent fossile' : 'os fossile';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s); const m = WD.mat(opt.couleur, { r: .55 });
  if (opt.genre === 'dent') {
    const c = WD.mesh(new T.ConeGeometry(.42, 1.6, 8), m, 0, 1.0, 0, s); c.rotation.z = .12;
    WD.mesh(WD.rbox(.75, .4, .65, .15), WD.mat('#d9c9a8'), 0, .2, 0, s);
  } else if (opt.genre === 'vertebre') {
    WD.mesh(WD.rbox(.9, .8, .9, .25), m, 0, .4, 0, s); WD.mesh(WD.rbox(.3, .9, .3, .1), m, 0, 1.1, 0, s);
    for (const sx of [-1, 1]) WD.mesh(WD.rbox(.6, .22, .3, .08), m, sx * .65, .55, 0, s);
  } else {
    WD.mesh(WD.rbox(1.2, .32, .32, .14), m, 0, .28, 0, s);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) WD.mesh(new T.SphereGeometry(.24, 10, 8), m, sx * .62, .28, sz * .16, s);
  }
  return g;
}
