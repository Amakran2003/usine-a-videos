// Aiguilles à tricoter : deux longues aiguilles avec un petit tricot rayé et une pelote de laine qui pend, à tenir dans une main (comme la manique : main.add(...)). Options : laine (couleur), rayure, taille.
export const meta = { nom: 'aiguilles-tricot', options: { laine: '#ff6a9a', rayure: '#ffffff', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'aiguilles à tricoter';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const metal = WD.mat('#d8dce4', { m: .5, r: .3 });
  for (const x of [-.18, .18]) { const a = WD.mesh(new T.CylinderGeometry(.05, .05, 2.6, 6), metal, x, -1.1, .1, s); a.rotation.z = x * .4; WD.mesh(new T.SphereGeometry(.12, 8, 6), WD.mat('#ff4a6a'), x - x * .5, .2, .1, s); }
  for (let k = 0; k < 4; k++) WD.mesh(WD.rbox(.9, .2, .12, .05), WD.mat(k % 2 ? opt.rayure : opt.laine), 0, -.5 - k * .2, .3, s);
  WD.mesh(new T.SphereGeometry(.42, 12, 10), WD.mat(opt.laine, { r: .95 }), .5, -1.6, .5, s);
  return g;
}
