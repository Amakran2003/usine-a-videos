// Fronton de western : grande fausse façade en planches (≈14 de large, ≈8 de haut) à poser sur le toit plat d'une boutique pour en faire un saloon de western, avec un haut en escalier, des moulures et un rond où accrocher une horloge (asset « horloge-murale », userData.horloge). Options : largeur, hauteur, bois, moulure.
export const meta = { nom: 'fronton-western', options: { largeur: 14, hauteur: 8, bois: '#c98a4a', moulure: '#7a4a28' } };
// Bas du fronton à l'origine (pose-le au niveau du toit), face vers +z.
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'fronton du saloon';
  const L = opt.largeur, H = opt.hauteur, b = WD.mat(opt.bois, { r: .7 }), m = WD.mat(opt.moulure, { r: .6 });
  WD.mesh(WD.rbox(L, H * .72, .4, .08), b, 0, H * .36, 0, g);
  WD.mesh(WD.rbox(L * .62, H * .2, .4, .08), b, 0, H * .82, 0, g);
  WD.mesh(WD.rbox(L * .3, H * .12, .4, .08), b, 0, H * .97, 0, g);
  for (let k = 1; k < 7; k++) WD.mesh(WD.rbox(L - .2, .05, .05, .02), WD.mat('#a86a3a'), 0, k * H * .72 / 7, .22, g);
  WD.mesh(WD.rbox(L + .3, .3, .6, .08), m, 0, H * .72, .1, g); WD.mesh(WD.rbox(L * .62 + .3, .3, .6, .08), m, 0, H * .92, .1, g); WD.mesh(WD.rbox(L * .3 + .3, .3, .6, .08), m, 0, H * 1.03, .1, g);
  WD.mesh(WD.rbox(L + .3, .4, .6, .08), m, 0, .2, .1, g);
  g.userData = { horloge: [0, H * .5 + .3, .45] };
  return g;
}
