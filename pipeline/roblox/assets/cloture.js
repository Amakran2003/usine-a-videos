// Clôture : barrière de jardin en planches de bois (≈2 de haut), le long de l'axe x à partir de l'origine, avec un espace sous la planche du bas. Options : longueur, bois, hauteur.
export const meta = { nom: 'cloture', options: { longueur: 12, bois: '#a8743f', hauteur: 2 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'clôture'; const L = opt.longueur, H = opt.hauteur;
  const b = WD.mat(opt.bois, { r: .85 }), b2 = WD.mat('#8a5a32', { r: .85 });
  for (let x = 0; x <= L + .01; x += 1.2) WD.mesh(WD.rbox(.3, H, .25, .06), x % 3.6 < .1 ? b2 : b, x, H / 2 + .1, 0, g);
  for (const y of [.75, H - .3]) WD.mesh(WD.rbox(L + .3, .25, .12, .04), b2, L / 2, y, .16, g);
  return g;
}
