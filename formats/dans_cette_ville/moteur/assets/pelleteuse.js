// Pelleteuse : pelleteuse jaune vif sur chenilles (≈8 de long, 6 de haut, bras levé ≈9), avec cabine ouverte (toit sur quatre montants, siège où un personnage s'assoit : userData.assis), gros bras articulé et godet plein de sable, phares, gyrophare orange ; le bras monte et descend, le godet bascule, les chenilles roulent. Options : couleur, chenilles, taille.
export const meta = { nom: 'pelleteuse', options: { couleur: '#ffc21f', chenilles: '#2e2e34', taille: 1 } };
// posée à l'origine, avant (côté du bras) vers +z ; userData.assis = [x, y, z] (repère de la pelleteuse) où poser un personnage assis (pose sit)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'pelleteuse'; g.scale.setScalar(opt.taille);
  const J = WD.mat(opt.couleur, { vernis: .6, r: .35 }), N = WD.mat(opt.chenilles, { r: .7 }), gris = WD.mat('#8a919a', { m: .6, r: .35 }), sab = WD.mat('#e9c77d', { r: .95 });
  // chenilles
  const roues = [];
  for (const s of [-1, 1]) {
    WD.mesh(WD.rbox(1.4, 1.6, 7.6, .7), N, s * 2.3, .8, 0, g);
    for (let k = -1; k <= 1; k++) { const w = WD.mesh(new T.CylinderGeometry(.55, .55, 1.5, 12), gris, s * 2.3, .8, k * 2.6, g); w.rotation.z = Math.PI / 2; roues.push(w); }
  }
  WD.mesh(WD.rbox(3.4, .8, 6, .2), N, 0, 1.4, 0, g);
  // tourelle
  const tour = new T.Group(); tour.position.y = 1.8; g.add(tour);
  WD.mesh(WD.rbox(5.4, 1.8, 6, .4), J, 0, .9, -.4, tour);
  WD.mesh(WD.rbox(5.2, 1.2, 1.6, .4), WD.mat('#3a3a42', { r: .5 }), 0, 1.4, -3.2, tour);      // contrepoids
  WD.mesh(WD.rbox(5.6, .25, 6.2, .1), WD.mat('#2a2a30'), 0, .05, -.4, tour);
  // cabine ouverte à gauche (x > 0), siège
  WD.mesh(WD.rbox(1.6, .5, 1.6, .2), WD.mat('#3a3a42'), 1.4, 2.05, -.6, tour);                  // assise
  WD.mesh(WD.rbox(1.6, 1.8, .4, .2), WD.mat('#3a3a42'), 1.4, 2.9, -1.4, tour);                  // dossier
  for (const [x, z] of [[.3, -1.9], [2.5, -1.9], [.3, 1.5], [2.5, 1.5]]) WD.mesh(WD.rbox(.22, 5.6, .22, .08), J, x, 4.6, z, tour);
  WD.mesh(WD.rbox(2.8, .3, 3.9, .12), J, 1.4, 7.45, -.2, tour);
  WD.mesh(new T.CylinderGeometry(.3, .3, .45, 12), WD.mat('#ff8a1a', { e: '#ff7a00', ei: .8 }), 2.2, 7.8, -1.6, tour);   // gyrophare
  for (const x of [.6, 2.2]) WD.mesh(new T.CylinderGeometry(.25, .25, .2, 12), WD.mat('#fffbe0', { e: '#fff6c0', ei: .9 }), x, 7.2, 1.8, tour).rotation.x = Math.PI / 2;
  WD.mesh(WD.rbox(.2, .9, .2, .06), WD.mat('#2a2a30'), 1.1, 2.7, .4, tour); WD.mesh(WD.rbox(.2, .9, .2, .06), WD.mat('#2a2a30'), 1.7, 2.7, .4, tour);   // leviers
  // bras : flèche + balancier + godet (à droite, x < 0)
  const fleche = new T.Group(); fleche.position.set(-1.2, 1.8, 2.2); tour.add(fleche);
  WD.mesh(WD.rbox(.9, .9, 6, .3), J, 0, 0, 3, fleche).rotation.x = 0;
  const bal = new T.Group(); bal.position.set(0, 0, 6); fleche.add(bal);
  WD.mesh(WD.rbox(.75, 4.4, .75, .25), J, 0, -2.2, 0, bal);
  const god = new T.Group(); god.position.set(0, -4.4, 0); bal.add(god);
  WD.mesh(WD.rbox(2.2, 1.4, 1.6, .2), gris, 0, -.5, .5, god);
  WD.mesh(new T.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), sab, 0, .1, .5, god).scale.set(1, .6, .8);
  g.userData = { tour, fleche, bal, god, roues, assis: [1.4, 1.8 + 2.3 - 1.6, -.6] };
  anime(g, 0, {});
  return g;
}
// o.bras 0..1 (0 = godet au sol, 1 = bras levé), o.godet 0..1 (bascule pour vider), o.roule (distance parcourue : les roues tournent), o.tourne (rotation de la tourelle)
export function anime(g, t, o = {}) {
  const u = g.userData, b = o.bras ?? .4;
  u.fleche.rotation.x = .55 - b * 1.25; u.bal.rotation.x = -.55 + b * .45 + (o.godet || 0) * .4; u.god.rotation.x = -.3 - (o.godet || 0) * 1.6;
  u.tour.rotation.y = o.tourne || 0;
  for (const w of u.roues) w.rotation.x = (o.roule || 0) / .55;
}
