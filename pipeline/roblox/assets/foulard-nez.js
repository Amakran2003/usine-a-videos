// Foulard de bandit : foulard à pois noué sur le nez (il cache la bouche, les yeux restent visibles), avec sa pointe qui pend devant, à poser sur la tête d'un personnage (perso.head.add(...)) ; on peut le baisser autour du cou. Options : couleur, pois, baisse (0..1).
export const meta = { nom: 'foulard-nez', options: { couleur: '#d8322a', pois: '#ffffff', baisse: 0 } };
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'foulard';
  const f = new T.Group(); g.add(f); const m = WD.mat(opt.couleur, { vernis: .3, r: .6 }), p = WD.mat(opt.pois, { r: .6 });
  WD.mesh(WD.rbox(1.5, .5, 1.42, .22), m, 0, .34, 0, f);
  const pt = WD.mesh(new T.ConeGeometry(.4, .55, 4), m, 0, .02, .66, f); pt.rotation.set(Math.PI, Math.PI / 4, 0); pt.scale.z = .3;
  for (const [x, y] of [[-.45, .4], [0, .28], [.45, .4], [-.22, .5], [.22, .5], [-.6, .26], [.6, .26]]) WD.mesh(new T.SphereGeometry(.05, 6, 5), p, x, y, .72, f).scale.z = .3;
  WD.mesh(WD.rbox(.4, .3, .25, .1), m, 0, .45, -.75, f);   // nœud derrière
  g.userData = { f };
  anime(g, 0, { baisse: opt.baisse });
  return g;
}
// baisse 0 = sur le nez, 1 = autour du cou
export function anime(g, t, o = {}) { const f = g.userData.f, k = o.baisse ?? 0; f.position.y = -.45 * k; f.scale.set(1 + .05 * k, 1, 1 + .08 * k); }
