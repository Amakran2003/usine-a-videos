// Échelle : échelle en bois (longueur au choix) à appuyer contre un mur ou un toit ; posée au pied (y=0), elle monte le long de +y, barreaux face à +z. Options : longueur, bois, largeur, inclinaison (radians, le haut part vers -z).
export const meta = { nom: 'echelle', options: { longueur: 11, bois: '#b07a42', largeur: 1.6, inclinaison: .22 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'échelle';
  const e = new T.Group(); e.rotation.x = -opt.inclinaison; g.add(e); const m = WD.mat(opt.bois), L = opt.longueur;
  for (const s of [-1, 1]) WD.mesh(WD.rbox(.2, L, .2, .06), m, s * opt.largeur / 2, L / 2, 0, e);
  for (let y = .8; y < L - .3; y += .9) WD.mesh(WD.rbox(opt.largeur, .14, .14, .04), m, 0, y, 0, e);
  return g;
}
