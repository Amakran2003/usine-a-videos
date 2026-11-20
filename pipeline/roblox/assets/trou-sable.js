// Trou dans le sable : trou rond sombre creusé dans le sol avec un petit tas de sable à côté (plat, on peut marcher autour). Options : taille, sable (couleur du tas), tas (true/false).
export const meta = { nom: 'trou-sable', options: { taille: 1, sable: '#d9b47a', tas: true } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'trou';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  WD.mesh(new T.CylinderGeometry(1.25, 1.35, .14, 20), WD.mat(opt.sable, { r: 1 }), 0, .07, 0, s);
  WD.mesh(new T.CylinderGeometry(1, 1, .02, 20), WD.mat('#5a3e22', { r: 1 }), 0, .15, 0, s).castShadow = false;
  if (opt.tas) WD.mesh(new T.SphereGeometry(.9, 12, 8), WD.mat(opt.sable, { r: 1 }), 1.9, 0, .2, s).scale.set(1, .5, .8);
  return g;
}
