// Brosse à dents : vieille brosse à dents (≈1,3 de long) avec ses poils blancs, à tenir dans une main pour brosser délicatement le sable. Options : couleur, taille.
export const meta = { nom: 'brosse-dents', options: { couleur: '#ff7ab8', taille: 1 } };
// Dans une main : perso.armR.children[1].add(Brosse.build(WD)) ; le manche part de la main vers le bas du bras (-y), les poils vers +z.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'brosse à dents';
  const s = new T.Group(); s.scale.setScalar(opt.taille * 1.4); g.add(s); const m = WD.mat(opt.couleur, { r: .3 });
  WD.mesh(WD.rbox(.16, .9, .1, .05), m, 0, -.4, 0, s);
  WD.mesh(WD.rbox(.2, .3, .1, .05), m, 0, -.9, 0, s);
  WD.mesh(WD.rbox(.17, .26, .16, .04), WD.mat('#ffffff', { r: .8 }), 0, -.92, .12, s);
  return g;
}
