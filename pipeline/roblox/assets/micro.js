// Micro : micro à main noir (≈0,9 de long) à grille argentée, à tenir dans une main, grille vers +y ; ou sur un pied (≈4 de haut) posé sur une scène. Options : couleur, pied (true/false).
export const meta = { nom: 'micro', options: { couleur: '#2a2a30', pied: false } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'micro';
  const h = opt.pied ? 3.9 : 0;
  if (opt.pied) { WD.mesh(new T.CylinderGeometry(.6, .7, .12, 16), WD.mat('#2a2a30'), 0, .06, 0, g); WD.mesh(new T.CylinderGeometry(.06, .06, h, 8), WD.mat('#8a8f98', { m: .6 }), 0, h / 2, 0, g); }
  WD.mesh(new T.CylinderGeometry(.11, .08, .7, 12), WD.mat(opt.couleur, { r: .4 }), 0, h + .35, 0, g);
  WD.mesh(new T.SphereGeometry(.2, 14, 10), WD.mat('#c8ccd4', { m: .6, r: .35 }), 0, h + .8, 0, g);
  return g;
}
