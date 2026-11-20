// Muret : petit mur de pierres blanches (≈2 de haut, à la hauteur d'un banc : un personnage s'y assoit avec la pose sit, posé à y = 0) le long de l'axe x, avec un chaperon plat. Options : longueur, pierre, chaperon, hauteur.
export const meta = { nom: 'muret', options: { longueur: 12, pierre: '#f4ecd8', chaperon: '#ffffff', hauteur: 2 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'muret'; const L = opt.longueur, h = opt.hauteur;
  WD.mesh(WD.rbox(L, h - .25, 1.4, .12), WD.mat(opt.pierre, { r: .9 }), 0, (h - .25) / 2, 0, g);
  for (let x = -L / 2 + 1; x < L / 2; x += 2) for (let r = 0; r < 2; r++) WD.mesh(WD.rbox(.06, .5, .06, .02), WD.mat('#d8ccb0'), x + r, .5 + r * .8, .71, g);
  WD.mesh(WD.rbox(L + .3, .3, 1.7, .1), WD.mat(opt.chaperon), 0, h - .15, 0, g);
  return g;
}
