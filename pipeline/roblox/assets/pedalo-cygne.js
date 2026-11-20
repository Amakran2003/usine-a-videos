// Pédalo cygne : pédalo blanc en forme de cygne (≈7 de long) avec long cou, tête à bec orange, ailes sur les côtés et deux sièges côte à côte (x = ±1) pour deux personnages assis (pose sit, posés à userData.assise). Tête vers +z. Options : couleur, bec, siege (couleur des sièges).
export const meta = { nom: 'pedalo-cygne', options: { couleur: '#ffffff', bec: '#ff9a2a', siege: '#3db7ff' } };
// origine au niveau de l'eau, au centre ; sièges en (±1, assise, -.6)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'pédalo'; const b = WD.mat(opt.couleur, { r: .45 });
  WD.mesh(WD.rbox(4.6, 1.2, 6.4, .6), b, 0, .4, 0, g);
  for (const s of [-1, 1]) { const ai = WD.mesh(WD.rbox(.6, 1.6, 4, .3), b, s * 2.3, 1.2, -.8, g); ai.rotation.x = .25; }
  const cou = WD.mesh(new T.CylinderGeometry(.45, .6, 4.2, 12), b, 0, 2.6, 3); cou.rotation.x = -.2; g.add(cou);
  WD.mesh(new T.SphereGeometry(.8, 16, 12), b, 0, 4.7, 3.5, g);
  const bec = WD.mesh(new T.ConeGeometry(.3, .9, 10), WD.mat(opt.bec), 0, 4.55, 4.5, g); bec.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) WD.mesh(new T.SphereGeometry(.12, 8, 6), WD.mat('#1a1a1a'), s * .62, 4.9, 3.85, g);
  WD.mesh(WD.rbox(.7, 2.2, .7, .3), b, 0, 1.6, -3, g).rotation.x = -.5;               // queue
  for (const s of [-1, 1]) { WD.mesh(WD.rbox(1.7, .3, 1.6, .1), WD.mat(opt.siege), s * 1, 1.15, -.6, g); WD.mesh(WD.rbox(1.7, 1.4, .3, .1), WD.mat(opt.siege), s * 1, 1.9, -1.4, g); }
  g.userData = { assise: 1.3 - 2.0 };
  return g;
}
export function anime(g, t, o = {}) { g.rotation.z = Math.sin(t * 1.8) * .035; g.position.y = (o.y ?? 0) + Math.sin(t * 2.2) * .07; }
