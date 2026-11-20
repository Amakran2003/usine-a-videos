// Ponton : jetée en planches de bois (≈4 de large, 10 de long) qui part du bord de la ville vers +z, au-dessus du vide ou de l'eau, sur de longs poteaux, avec deux bittes d'amarrage au bout. Options : longueur, largeur, bois, poteaux (longueur des poteaux sous le plancher).
export const meta = { nom: 'ponton', options: { longueur: 10, largeur: 4, bois: '#c98a52', poteaux: 7 } };
// Le plancher commence à l'origine et va jusqu'à z = longueur ; dessus à y = 0,3 (y des personnages debout dessus).
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'ponton';
  const L = opt.longueur, W = opt.largeur, b1 = WD.mat(opt.bois, { r: .85 }), b2 = WD.mat(new T.Color(opt.bois).multiplyScalar(.85).getStyle(), { r: .85 });
  const n = Math.round(L / 1);
  for (let k = 0; k < n; k++) WD.mesh(WD.rbox(W, .3, .92, .05, 1), k % 2 ? b1 : b2, 0, .15, k + .5, g);
  for (const sx of [-1, 1]) {
    WD.mesh(WD.rbox(.3, .35, L, .05, 1), b2, sx * (W / 2 - .15), -.15, L / 2, g);
    for (let z = 1.5; z <= L - .3; z += 4) WD.mesh(new T.CylinderGeometry(.22, .22, opt.poteaux, 8), b2, sx * (W / 2 - .2), -opt.poteaux / 2, z, g);
    WD.mesh(new T.CylinderGeometry(.24, .28, .8, 10), WD.mat('#6a4a2a'), sx * (W / 2 - .45), .7, L - .45, g);
  }
  return g;
}
