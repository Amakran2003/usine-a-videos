// Foreuse : énorme foreuse dorée sur chenilles (≈5 de haut) avec une grosse mèche en spirale à l'avant qui tourne et s'enfonce dans le sol en soulevant de la poussière ; un personnage peut se tenir debout sur le pont ; en option une chaîne et un cadenas (foreuse interdite). Options : couleur, chenilles, taille, cadenas.
export const meta = { nom: 'foreuse', options: { couleur: '#f2c230', chenilles: '#3a3530', taille: 1, cadenas: false } };
// posée au sol, mèche à l'avant (+z) ; un personnage sur le pont : WD.place(perso, x, z, ry, foreuse.userData.pont) (pont à x=0, z=-0.6 dans la foreuse)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'foreuse';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const or = WD.mat(opt.couleur, { m: .75, r: .25 }), orF = WD.mat('#c8901a', { m: .7, r: .3 }), ch = WD.mat(opt.chenilles, { r: .8 }), gris = WD.mat('#6a6a70', { m: .5, r: .4 });
  for (const sx of [-1, 1]) {                                                         // chenilles
    WD.mesh(WD.rbox(1.1, 1.2, 5.2, .5), ch, sx * 1.9, .6, -.6, s);
    for (let k = 0; k < 4; k++) WD.mesh(new T.CylinderGeometry(.35, .35, 1.16, 12), gris, sx * 1.9, .6, -2.4 + k * 1.2, s).rotation.z = Math.PI / 2;
  }
  WD.mesh(WD.rbox(3.6, 1.6, 4.6, .3), or, 0, 1.9, -.6, s);                             // caisse
  WD.mesh(WD.rbox(3.9, .25, 4.9, .08), orF, 0, 2.8, -.6, s);                           // pont
  for (const sx of [-1, 1]) WD.mesh(WD.rbox(.12, .9, 4.4, .04), orF, sx * 1.85, 3.3, -.6, s);   // garde-corps
  WD.mesh(WD.rbox(.3, 1.6, .3, .1), gris, -1.3, 3.5, -2.6, s); WD.mesh(WD.rbox(.45, .3, .45, .1), gris, -1.3, 4.35, -2.6, s);   // pot d'échappement
  WD.mesh(WD.rbox(1.2, 3.8, 1.0, .2), or, 0, 2.6, 2.2, s);                             // mât de la mèche
  WD.mesh(WD.rbox(1.8, .5, 1.6, .15), orF, 0, 4.4, 2.6, s);
  const meche = new T.Group(); meche.position.set(0, 3.9, 3.0); s.add(meche);
  WD.mesh(new T.CylinderGeometry(.25, .25, 1.2, 10), gris, 0, 0, 0, meche);
  const cone = WD.mesh(new T.ConeGeometry(1.0, 3.4, 10), or, 0, -2.2, 0, meche); cone.rotation.x = Math.PI;
  for (let k = 0; k < 5; k++) { const sp = WD.mesh(WD.rbox(1.9 - k * .32, .16, .3, .06), orF, 0, -1.0 - k * .6, 0, meche); sp.rotation.y = k * 1.1; }   // spirale
  const poussiere = []; const pm = WD.mat('#e0c08a', { r: 1 });
  for (let k = 0; k < 7; k++) { const p = WD.mesh(new T.SphereGeometry(.7, 10, 8), pm, 0, 0, 0, s); p.castShadow = false; p.visible = false; poussiere.push(p); }
  if (opt.cadenas) {                                                                   // chaîne autour de la chenille et gros cadenas
    const fer = WD.mat('#8a9098', { m: .7, r: .3 });
    for (let k = 0; k < 9; k++) { const m = WD.mesh(new T.TorusGeometry(.22, .07, 6, 10), fer, 2.55, .4 + k * .3, .4 + (k % 2) * .05, s); m.rotation.y = (k % 2) * Math.PI / 2; }
    WD.mesh(WD.rbox(.9, .8, .4, .12), WD.mat('#e0b020', { m: .6, r: .3 }), 2.65, 1.2, 1.0, s);
    WD.mesh(new T.TorusGeometry(.3, .08, 6, 12, Math.PI), fer, 2.65, 1.6, 1.0, s);
  }
  g.userData = { meche, poussiere, pont: 2.95 * opt.taille, base: 3.9 };
  return g;
}
// forage 0..1 : la mèche descend dans le sol ; tourne = vitesse de rotation ; poussiere 0..1 : nuage autour de la mèche
export function anime(g, t, o = {}) {
  const u = g.userData; const f = o.forage ?? 0;
  u.meche.position.y = u.base - f * 2.4; u.meche.rotation.y = t * (o.tourne ?? 8);
  const pz = o.poussiere ?? 0;
  u.poussiere.forEach((p, k) => {
    const ph = (t * .9 + k / 7) % 1, a = k * 2.4;
    p.visible = pz > 0; p.position.set(Math.cos(a) * (1 + ph * 2.2), .3 + ph * 1.8, 3 + Math.sin(a) * (1 + ph * 2.2)); p.scale.setScalar((.4 + ph * .9) * pz * (1 - ph * .5));
  });
}
