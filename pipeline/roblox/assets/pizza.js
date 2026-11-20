// Pizza : pizza ronde (≈1,6 de large) avec sauce, fromage et rondelles, à tenir à plat dans une main ou sur une boîte ; ou grosse boule de pâte crue toute molle (≈1,8) sur une planche farinée, où un visage peut s'enfoncer (enfonce 0..1). Options : genre ('pizza' | 'pate'), taille.
export const meta = { nom: 'pizza', options: { genre: 'pizza', taille: 1 } };
// Origine au dessous (à plat), face du dessus vers +y. g.userData.dessus = hauteur du dessus.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = opt.genre;
  const k = new T.Group(); k.scale.setScalar(opt.taille); g.add(k); const r = WD.rng(4); let pate = null, dessus;
  if (opt.genre === 'pate') {
    WD.mesh(WD.rbox(2.6, .16, 2, .05), WD.mat('#c99a62'), 0, .08, 0, k);
    for (let i = 0; i < 14; i++) WD.mesh(new T.CircleGeometry(.12 + r() * .1, 10), WD.mat('#ffffff', { r: 1 }), (r() - .5) * 2.2, .17, (r() - .5) * 1.6, k).rotation.x = -Math.PI / 2;
    pate = WD.mesh(new T.SphereGeometry(.9, 28, 18), WD.mat('#f6e6c4', { r: .7 }), 0, .16 + .55, 0, k); pate.scale.set(1.15, .65, 1);
    dessus = .16 + 1.1;
  } else {
    WD.mesh(new T.CylinderGeometry(.82, .8, .14, 30), WD.mat('#e0a95a', { r: .6 }), 0, .07, 0, k);
    WD.mesh(new T.CylinderGeometry(.68, .68, .05, 30), WD.mat('#e8432a', { r: .5 }), 0, .15, 0, k);
    WD.mesh(new T.CylinderGeometry(.62, .62, .04, 30), WD.mat('#ffe08a', { r: .45, vernis: .4 }), 0, .18, 0, k);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + r(), d = .2 + r() * .32; WD.mesh(new T.CylinderGeometry(.11, .11, .04, 14), WD.mat('#c0302a', { vernis: .5 }), Math.cos(a) * d, .21, Math.sin(a) * d, k); }
    for (let i = 0; i < 5; i++) WD.mesh(WD.rbox(.1, .03, .06, .01), WD.mat('#3a9a3a'), (r() - .5) * .9, .22, (r() - .5) * .9, k).rotation.y = r() * 3;
    dessus = .22;
  }
  g.userData = { pate, dessus: dessus * opt.taille };
  return g;
}
// enfonce 0..1 : la pâte s'écrase (quelqu'un s'est endormi dedans)
export function anime(g, t, o = {}) { const p = g.userData.pate; if (!p) return; const e = o.enfonce ?? 0; p.scale.set(1.15 + .25 * e, .65 - .2 * e + Math.sin(t * 2) * .01, 1 + .2 * e); }
