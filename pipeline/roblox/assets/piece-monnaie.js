// Pièce de monnaie : une pièce dorée qui brille (≈0,5 de large), avec un rebord, à tenir entre les doigts ou à faire passer d'une main à l'autre. Options : couleur, taille.
export const meta = { nom: 'piece-monnaie', options: { couleur: '#ffd23a', taille: 1 } };
// pièce debout, face vers +z
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'pièce'; g.scale.setScalar(opt.taille);
  const m = WD.mat(opt.couleur, { m: .7, r: .25, e: '#ffb000', ei: .35 });
  WD.mesh(new T.CylinderGeometry(.26, .26, .07, 18), m, 0, 0, 0, g).rotation.x = Math.PI / 2;
  WD.mesh(new T.TorusGeometry(.24, .035, 6, 18), m, 0, 0, 0, g);
  return g;
}
