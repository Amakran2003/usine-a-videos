// Cloche : grosse cloche en bronze doré (≈1,8 de haut à taille 1) avec anneau et battant, qui peut se balancer et sonner (on l'accroche dans un clocher ou on la porte à deux mains). Options : couleur, taille.
export const meta = { nom: 'cloche', options: { couleur: '#d9a23a', taille: 1 } };
// Le point d'attache (l'anneau) est à l'origine : la cloche pend vers le bas (jusqu'à y ≈ -1,8).
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'cloche';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s); const m = WD.mat(opt.couleur, { vernis: .8, m: .6, r: .3 });
  const pts = [[.0, 0], [.45, -.05], [.55, -.3], [.6, -.8], [.75, -1.3], [1, -1.62], [1.02, -1.72], [.9, -1.72]].map(([x, y]) => new T.Vector2(x, y));
  const cl = WD.mesh(new T.LatheGeometry(pts, 28), m, 0, -.05, 0, s); cl.material = m;
  const mi = WD.mat(opt.couleur, { m: .6, r: .45 }); mi.side = T.DoubleSide; cl.material = mi;
  WD.mesh(new T.TorusGeometry(.22, .08, 8, 16), m, 0, .12, 0, s);
  const bat = new T.Group(); bat.position.y = -.3; s.add(bat);
  WD.mesh(WD.rbox(.08, 1.2, .08, .03), WD.mat('#4a3a2a'), 0, -.6, 0, bat); WD.mesh(new T.SphereGeometry(.2, 12, 10), WD.mat('#6a5a4a', { m: .4 }), 0, -1.25, 0, bat);
  WD.mesh(WD.rbox(2.6, .25, .3, .08), WD.mat('#6a3f22'), 0, .25, 0, s);    // joug en bois
  g.userData = { s, bat };
  return g;
}
// sonne = 0..1 (force du balancement)
export function anime(g, t, o = {}) {
  const u = g.userData, k = o.sonne ?? 0; u.s.rotation.z = Math.sin(t * 5) * .5 * k; u.bat.rotation.z = Math.sin(t * 5 - 1) * .35 * k;
}
