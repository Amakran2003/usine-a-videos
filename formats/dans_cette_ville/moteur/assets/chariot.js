// Chariot de western : grand chariot en bois ouvert (≈4,6 de large, 8 de long, ≈15 avec ses deux chevaux), nez vers +z, quatre grandes roues à rayons, banc du cocher, tiré par deux chevaux tout ronds et brillants (grands yeux qui clignent, crinière, queue) qui marchent ou galopent ; il peut se remplir d'un tas d'affaires (caisses, sacs, lampe, tableau, chaise). Options : bois, roues, chevaux (deux couleurs), criniere, charge (0..1 au départ).
export const meta = { nom: 'chariot', options: { bois: '#a8693a', roues: '#6a3f22', chevaux: ['#8a5228', '#f2ece0'], criniere: '#3a2418', charge: 0 } };
// userData.siege : point où poser un personnage assis sur le banc du cocher (pose sit, face vers +z) ; userData.plateau : hauteur du plancher.
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'chariot';
  const bois = WD.mat(opt.bois, { vernis: .3, r: .6 }), fonce = WD.mat(opt.roues, { r: .6 }), fer = WD.mat('#4a4a52', { m: .6, r: .4 });
  // caisse du chariot
  WD.mesh(WD.rbox(4.2, .3, 8, .08), bois, 0, 1.75, 0, g);
  for (const sx of [-1, 1]) { WD.mesh(WD.rbox(.25, 1.1, 8, .08), bois, sx * 2.05, 2.4, 0, g); for (let k = -3; k <= 3; k++) WD.mesh(WD.rbox(.3, 1.2, .25, .06), fonce, sx * 2.12, 2.4, k * 1.25, g); }
  for (const sz of [-1, 1]) WD.mesh(WD.rbox(4.3, 1.1, .25, .08), bois, 0, 2.4, sz * 3.95, g);
  WD.mesh(WD.rbox(1, .4, 7, .1), fonce, 0, 1.4, 0, g);                                           // essieu central
  // banc du cocher (dessus à 3,1) et dossier
  WD.mesh(WD.rbox(3.6, .3, 1.4, .1), bois, 0, 3.0, 3.4, g); WD.mesh(WD.rbox(3.6, .9, .2, .08), bois, 0, 3.55, 2.35, g);
  for (const sx of [-1.5, 1.5]) WD.mesh(WD.rbox(.25, 1.2, .25, .06), fonce, sx, 2.4, 3.3, g);
  // roues
  const roues = [];
  for (const [x, z, R] of [[-2.45, 2.7, 1.25], [2.45, 2.7, 1.25], [-2.45, -2.7, 1.45], [2.45, -2.7, 1.45]]) {
    const w = new T.Group(); w.position.set(x, R, z); g.add(w); const r = new T.Group(); w.add(r); r.rotation.y = Math.PI / 2;
    WD.mesh(new T.TorusGeometry(R - .1, .14, 8, 28), fonce, 0, 0, 0, r);
    for (let k = 0; k < 8; k++) WD.mesh(WD.rbox(.12, R * 2 - .3, .12, .04), bois, 0, 0, 0, r).rotation.z = k * Math.PI / 8;
    WD.mesh(new T.CylinderGeometry(.28, .28, .4, 14), fer, 0, 0, 0, r).rotation.x = Math.PI / 2;
    roues.push({ r, R });
  }
  // timon vers les chevaux
  WD.mesh(WD.rbox(.3, .3, 6, .1), fonce, 0, 2.1, 6.8, g);
  // chevaux
  const chevaux = [];
  [-1.35, 1.35].forEach((x, i) => {
    const h = new T.Group(); h.position.set(x, 0, 9.4); g.add(h); const c = WD.mat(opt.chevaux[i % 2], { vernis: .6, r: .4 }), cr = WD.mat(opt.criniere, { vernis: .4, r: .5 });
    const corps = new T.Group(); h.add(corps);
    WD.mesh(WD.rbox(1.6, 1.8, 3.6, .75), c, 0, 3.0, 0, corps);
    const pattes = [];
    for (const [px, pz] of [[-.5, 1.2], [.5, 1.2], [-.5, -1.2], [.5, -1.2]]) { const p = new T.Group(); p.position.set(px, 2.4, pz); corps.add(p); WD.mesh(WD.rbox(.5, 2.3, .5, .2), c, 0, -1.1, 0, p); WD.mesh(WD.rbox(.56, .4, .62, .15), WD.mat('#2a1a12'), 0, -2.2, .04, p); pattes.push(p); }
    const tete = new T.Group(); tete.position.set(0, 3.8, 1.7); corps.add(tete);
    WD.mesh(WD.rbox(.9, 1.8, .9, .4), c, 0, .7, .1, tete).rotation.x = .35;                       // cou
    WD.mesh(WD.rbox(1.25, 1.2, 1.9, .55), c, 0, 1.7, .75, tete);                                   // tête ronde
    WD.mesh(WD.rbox(1.0, .8, .7, .3), WD.mat('#f6d8c8', { vernis: .5 }), 0, 1.45, 1.62, tete);     // museau
    for (const sx of [-.2, .2]) WD.mesh(new T.SphereGeometry(.07, 8, 6), WD.mat('#5a3a2a'), sx, 1.55, 1.98, tete);
    for (const sx of [-.38, .38]) WD.mesh(new T.ConeGeometry(.18, .55, 8), c, sx, 2.45, .35, tete);
    for (let k = 0; k < 4; k++) WD.mesh(WD.rbox(.3, .5, .5, .14), cr, 0, 2.35 - k * .4, .1 - k * .28, tete);
    const yeux = WD.yeux(tete, { y: 1.95, z: 1.5, ecart: .62, taille: .2 });
    WD.mesh(new T.SphereGeometry(.12, 8, 6), WD.mat('#ff9ab8', { r: .8 }), -.55, 1.6, 1.35, tete); WD.mesh(new T.SphereGeometry(.12, 8, 6), WD.mat('#ff9ab8', { r: .8 }), .55, 1.6, 1.35, tete);
    const queue = new T.Group(); queue.position.set(0, 3.5, -1.8); corps.add(queue); WD.mesh(WD.rbox(.35, 1.6, .35, .15), cr, 0, -.7, -.15, queue).rotation.x = -.3;
    WD.mesh(WD.rbox(1.7, .35, .9, .1), WD.mat('#c0503a'), 0, 3.95, .3, corps);                    // harnais rouge
    chevaux.push({ h, corps, pattes, tete, yeux, queue, ph: i * 1.7 });
  });
  // le tas d'affaires (apparaît morceau par morceau quand charge monte)
  const tas = []; const r = WD.rng(17), coul = ['#c98a4a', '#e8d2a8', '#7a9a5a', '#b5764a', '#d4a050', '#8a6a9a'];
  const pose = (m, seuil) => { m.visible = false; g.add(m); tas.push({ m, seuil }); };
  for (let k = 0; k < 14; k++) {
    const gx = (k % 3 - 1) * 1.25 + (r() - .5) * .3, gz = -2.8 + Math.floor(k / 3) * 1.1 + (r() - .5) * .3, gy = 2.2 + (k > 8 ? 1 : 0) * 1.1;
    const it = new T.Group(); it.position.set(gx, gy, gz); it.rotation.y = (r() - .5) * .8;
    if (k % 4 === 1) WD.mesh(new T.SphereGeometry(.65, 12, 10), WD.mat('#e8d2a8', { r: .9 }), 0, .45, 0, it).scale.set(1, .8, 1);   // sac
    else WD.mesh(WD.rbox(1.1, 1, 1, .1), WD.mat(coul[k % coul.length], { r: .7 }), 0, .5, 0, it);                                   // caisse
    pose(it, (k + 1) / 16);
  }
  const lampe = new T.Group(); lampe.position.set(-1, 3.4, 0.6); WD.mesh(new T.CylinderGeometry(.12, .25, 1.4, 10), WD.mat('#d4a050', { m: .4 }), 0, .7, 0, lampe); WD.mesh(new T.ConeGeometry(.75, .7, 14, 1, true), WD.mat('#ff8fb8', { r: .6 }), 0, 1.55, 0, lampe); pose(lampe, .55);
  const cadre = new T.Group(); cadre.position.set(1.1, 3.6, -1.6); cadre.rotation.set(-.2, .3, .1); WD.mesh(WD.rbox(1.8, 1.4, .15, .05), WD.mat('#d9a23a', { m: .4 }), 0, 0, 0, cadre); WD.mesh(new T.BoxGeometry(1.5, 1.1, .05), WD.mat('#5ab0e8'), 0, 0, .08, cadre); WD.mesh(new T.ConeGeometry(.4, .6, 4), WD.mat('#6aa850'), 0, -.15, .12, cadre); pose(cadre, .7);
  const chaise = new T.Group(); chaise.position.set(.2, 4.3, 1.5); chaise.rotation.set(.4, .5, 2.6); WD.mesh(WD.rbox(1, .15, 1, .05), bois, 0, 0, 0, chaise); WD.mesh(WD.rbox(1, 1.1, .12, .05), bois, 0, .6, -.45, chaise); for (const [a, b] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) WD.mesh(WD.rbox(.1, .9, .1, .03), bois, a, -.45, b, chaise); pose(chaise, .85);
  g.userData = { roues, chevaux, tas, siege: [0, 3.15 - 1.61, 3.45], plateau: 1.9 };
  anime(g, 0, { charge: opt.charge });
  return g;
}
// roule = distance parcourue (les roues tournent) ; allure = 0 à l'arrêt, 1 au pas, 2 au galop (pattes et tête) ; charge 0..1 = le tas qui monte
export function anime(g, t, o = {}) {
  const u = g.userData, d = o.roule ?? 0, al = o.allure ?? 0, ch = o.charge ?? 0;
  for (const w of u.roues) w.r.rotation.x = -d / w.R;
  for (const c of u.chevaux) {
    const v = al > 1.5 ? 11 : 6.5, a = al > 0 ? (al > 1.5 ? .6 : .35) : 0, ph = t * v + c.ph;
    c.pattes.forEach((p, k) => { p.rotation.x = Math.sin(ph + (k === 0 || k === 3 ? 0 : Math.PI)) * a; });
    c.corps.position.y = al > 0 ? Math.abs(Math.sin(ph)) * (al > 1.5 ? .35 : .12) : 0;
    c.tete.rotation.x = al > 0 ? Math.sin(ph * 2) * .08 : Math.sin(t * .9 + c.ph) * .05 + (o.broute ? .5 : 0);
    c.queue.rotation.z = Math.sin(t * 3 + c.ph) * .3;
    c.yeux.cligne(((t + c.ph) % 3.1) < .13 ? 1 : 0);
  }
  for (const it of u.tas) it.m.visible = ch >= it.seuil;
}
