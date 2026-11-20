// Râteau : râteau de plage (≈5,5 de haut) à long manche en bois et tête à dents, posé debout dents au sol, à tenir à côté de soi d'une main. Options : bois, tete (couleur), hauteur.
export const meta = { nom: 'rateau', options: { bois: '#c08a5a', tete: '#ff8c3a', hauteur: 5.5 } };
// origine au sol, sous la tête du râteau ; manche le long de +y, dents vers +z
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'râteau'; const h = opt.hauteur, c = WD.mat(opt.tete, { r: .4 });
  WD.mesh(WD.rbox(.2, h, .2, .06), WD.mat(opt.bois), 0, h / 2 + .3, 0, g);
  WD.mesh(WD.rbox(2, .3, .3, .08), c, 0, .45, 0, g);
  for (let k = 0; k < 7; k++) WD.mesh(WD.rbox(.12, .4, .12, .03), c, -.9 + k * .3, .2, .1, g);
  return g;
}
