// Valise : valise de voyage à roulettes (≈1,8 de haut) avec poignée, sangles et étiquette, posée debout. Options : couleur, sangle, taille.
export const meta = { nom: 'valise', options: { couleur: '#3db7ff', sangle: '#1c2a5a', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'valise'; g.scale.setScalar(opt.taille);
  WD.mesh(WD.rbox(1.3, 1.6, .7, .15), WD.mat(opt.couleur, { r: .4 }), 0, 1, 0, g);
  for (const y of [.6, 1.4]) WD.mesh(WD.rbox(1.34, .14, .74, .04), WD.mat(opt.sangle), 0, y, 0, g);
  WD.mesh(WD.rbox(.6, .14, .14, .05), WD.mat('#30343c'), 0, 1.9, 0, g);
  WD.mesh(WD.rbox(.3, .4, .05, .02), WD.mat('#fff6dc'), .4, 1.1, .38, g);
  for (const x of [-.45, .45]) WD.mesh(new T.SphereGeometry(.12, 8, 6), WD.mat('#222'), x, .12, .2, g);
  return g;
}
