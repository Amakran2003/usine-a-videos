// Puits : vieux puits rond en pierres (≈5 de haut) avec margelle, deux poteaux en bois, un petit toit, une manivelle et un seau. Options : pierre, bois, toit.
export const meta = { nom: 'puits', options: { pierre: '#b8a48a', bois: '#7a4a28', toit: '#a0522d' } };
// posé au sol à l'origine (rayon ≈ 2,1)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'puits';
  const p = WD.mat(opt.pierre, { r: .95 }), b = WD.mat(opt.bois), r = WD.rng(17);
  WD.mesh(new T.CylinderGeometry(2, 2.1, 1.6, 18, 1, true), new T.MeshStandardMaterial({ color: opt.pierre, roughness: .95, side: T.DoubleSide }), 0, .8, 0, g);
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; const s = WD.mesh(WD.rbox(.95, .45 + r() * .2, .5, .12), WD.mat(['#c4b094', '#a8957a', '#b8a48a'][k % 3], { r: .95 }), Math.cos(a) * 2.05, 1.6, Math.sin(a) * 2.05, g); s.rotation.y = -a + Math.PI / 2; }
  WD.mesh(new T.CylinderGeometry(1.75, 1.75, .05, 18), WD.mat('#1a1410', { r: 1 }), 0, 1.2, 0, g).castShadow = false;
  for (const sx of [-1, 1]) WD.mesh(WD.rbox(.35, 4, .35, .08), b, sx * 1.9, 3.4, 0, g);
  const ax = WD.mesh(new T.CylinderGeometry(.18, .18, 4, 10), b, 0, 4.2, 0, g); ax.rotation.z = Math.PI / 2;
  WD.mesh(WD.rbox(.15, .7, .15, .05), b, 2.15, 3.9, 0, g);
  const roof = WD.mat(opt.toit, { r: .8 });
  for (const sz of [-1, 1]) { const t = WD.mesh(WD.rbox(4.8, .2, 2.0, .06), roof, 0, 5.6, sz * .8, g); t.rotation.x = sz * .5; }
  WD.mesh(new T.CylinderGeometry(.06, .06, 1.6, 6), WD.mat('#6a5a4a'), .3, 3.4, 0, g);
  WD.mesh(new T.CylinderGeometry(.35, .3, .5, 10), WD.mat('#8a8f96', { m: .5 }), .3, 2.45, 0, g);
  return g;
}
