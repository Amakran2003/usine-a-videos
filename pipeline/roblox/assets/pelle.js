// Pelle : outil à tenir dans une main (manche le long du bras, lame au bout) : grande pelle en métal, petite pelle de plage en plastique (qui peut se tordre, se casser en deux ou être recollée au scotch) ou petite cuillère. Options : genre ('metal' | 'plage' | 'cuillere'), couleur, etat ('neuve' | 'cassee' | 'scotch'), taille.
export const meta = { nom: 'pelle', options: { genre: 'plage', couleur: '#2f7fe8', etat: 'neuve', taille: 1 } };
// Dans une main : perso.armR.children[1].add(Pelle.build(WD)) ; le manche part de la main vers le bas du bras (-y), la lame est au bout, face vers +z.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'pelle';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const haut = new T.Group(), bas = new T.Group(); s.add(haut, bas);                           // la pelle se casse entre les deux
  let L;
  if (opt.genre === 'metal') {
    L = 2.6; const bois = WD.mat('#8a5a32'), fer = WD.mat(o.couleur || '#9aa4ae', { m: .6, r: .35 });
    WD.mesh(WD.rbox(.7, .18, .18, .06), bois, 0, .2, 0, haut);                                  // poignée
    WD.mesh(WD.rbox(.16, L * .55, .16, .05), bois, 0, -L * .25, 0, haut); WD.mesh(WD.rbox(.16, L * .45, .16, .05), bois, 0, -L * .72, 0, bas);
    WD.mesh(WD.rbox(.9, 1.0, .1, .04), fer, 0, -L - .4, .05, bas);
  } else if (opt.genre === 'cuillere') {
    L = .7; const fer = WD.mat('#d8dde2', { m: .7, r: .25 });
    WD.mesh(WD.rbox(.08, L * .5, .05, .02), fer, 0, -L * .25, 0, haut); WD.mesh(WD.rbox(.08, L * .5, .05, .02), fer, 0, -L * .75, 0, bas);
    WD.mesh(new T.SphereGeometry(.17, 10, 8), fer, 0, -L - .12, .02, bas).scale.set(1, 1.3, .35);
  } else {                                                                                       // pelle de plage en plastique
    L = 1.3; const pl = WD.mat(opt.couleur, { r: .3 });
    WD.mesh(WD.rbox(.42, .16, .16, .06), pl, 0, .12, 0, haut);
    WD.mesh(WD.rbox(.13, L * .5, .13, .05), pl, 0, -L * .25, 0, haut); WD.mesh(WD.rbox(.13, L * .5, .13, .05), pl, 0, -L * .75, 0, bas);
    WD.mesh(WD.rbox(.62, .6, .1, .05), pl, 0, -L - .25, .04, bas);
    if (opt.etat === 'scotch') WD.mesh(WD.rbox(.26, .32, .26, .04), WD.mat('#d8d2c0', { r: .5 }), 0, -L * .5, 0, haut);   // gros scotch
  }
  g.userData = { haut, bas, L, opt };
  if (opt.etat === 'cassee') casser(g, 1);
  return g;
}
// casse 0..1 : le bas de la pelle se détache et tombe à côté
export function casser(g, k) { const { bas } = g.userData; bas.position.set(.3 * k, -.6 * k, .2 * k); bas.rotation.set(0, 0, -1.1 * k); }
// o.casse 0..1 (casser) ; o.torsion 0..1 : la lame en plastique se tord
export function anime(g, t, o = {}) {
  const { bas, L } = g.userData; bas.position.set(0, 0, 0); bas.rotation.set(0, 0, 0);
  if (o.casse) casser(g, o.casse);
  else if (o.torsion) { bas.position.z = -L * .5 * Math.sin(o.torsion * .9); bas.rotation.x = o.torsion * .9; }
}
