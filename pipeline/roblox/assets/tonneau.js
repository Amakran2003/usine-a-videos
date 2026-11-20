// Tonneau : gros tonneau en bois bombé cerclé de fer (≈1,6 de haut, à la hauteur d'une chaise : un personnage s'y assoit avec la pose sit, posé au centre du tonneau à y = 0). Options : bois, cercles, taille.
export const meta = { nom: 'tonneau', options: { bois: '#b5763a', cercles: '#4a4a52', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'tonneau';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const pts = [[0, 0], [.78, 0], [.92, .4], [.98, .8], [.92, 1.2], [.78, 1.6], [0, 1.6]].map(([x, y]) => new T.Vector2(x, y));
  WD.mesh(new T.LatheGeometry(pts, 24), WD.mat(opt.bois, { r: .7, vernis: .2 }), 0, 0, 0, s);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; WD.mesh(WD.rbox(.03, 1.5, .03, .01), WD.mat('#7a4a28'), Math.cos(a) * .955, .8, Math.sin(a) * .955, s); }
  for (const [y, r] of [[.22, .87], [.8, .985], [1.38, .87]]) WD.mesh(new T.TorusGeometry(r, .05, 6, 28), WD.mat(opt.cercles, { m: .6, r: .4 }), 0, y, 0, s).rotation.x = Math.PI / 2;
  WD.mesh(new T.CylinderGeometry(.76, .76, .04, 24), WD.mat('#c98a4a', { r: .7 }), 0, 1.6, 0, s);
  return g;
}
