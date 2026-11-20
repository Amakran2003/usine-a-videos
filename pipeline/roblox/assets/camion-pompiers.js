// Camion de pompiers : gros camion rouge en blocs (≈11 de long, 4,8 de haut), nez vers +z, cabine vitrée, grande échelle sur le toit, bandes blanches, six roues qui tournent, phares, et une rampe de gyrophares qui clignotent (rose et bleu néon par défaut). Options : couleur, gyro (deux couleurs), bande, taille.
export const meta = { nom: 'camion-pompiers', options: { couleur: '#e8312a', gyro: ['#ff3df2', '#3df5ff'], bande: '#ffffff', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'camion de pompiers'; g.scale.setScalar(opt.taille);
  const rouge = WD.mat(opt.couleur, { vernis: .7, r: .35 }), gris = WD.mat('#c8ccd4', { m: .6, r: .3 }), noir = WD.mat('#1a1a22', { r: .7 });
  const vitre = new T.MeshStandardMaterial({ color: '#1a2a4a', emissive: '#3df5ff', emissiveIntensity: .25, roughness: .1, metalness: .2 });
  WD.mesh(WD.rbox(4, 2.6, 7.6, .3), rouge, 0, 2.3, -1.6, g);                                   // caisse
  WD.mesh(WD.rbox(4, 3.3, 3.2, .45), rouge, 0, 2.65, 3.6, g);                                  // cabine
  WD.mesh(new T.BoxGeometry(3.5, 1.3, .1), vitre, 0, 3.4, 5.22, g);                            // pare-brise
  for (const sx of [-1, 1]) { const v = WD.mesh(new T.BoxGeometry(.1, 1.1, 1.8), vitre, sx * 2.02, 3.4, 3.8, g); v.castShadow = false; }
  WD.mesh(WD.rbox(4.3, .5, .5, .15), gris, 0, 1.15, 5.25, g);                                   // pare-chocs
  for (const sx of [-1, 1]) {
    const ph = new T.Mesh(new T.BoxGeometry(.7, .45, .1), new T.MeshBasicMaterial({ color: '#fff6d0', toneMapped: false })); ph.position.set(sx * 1.35, 1.9, 5.22); g.add(ph);
    WD.mesh(new T.BoxGeometry(.08, .5, 7.4), WD.mat(opt.bande), sx * 2.02, 1.7, -1.6, g);      // bande blanche
    for (let k = 0; k < 3; k++) WD.mesh(WD.rbox(.1, .9, 1.6, .05), WD.mat('#b02020', { r: .5 }), sx * 2.02, 2.7, -4.4 + k * 2.2, g);   // coffres
  }
  // échelle sur le toit
  const ech = new T.Group(); ech.position.set(0, 3.75, -1.2); g.add(ech);
  for (const sx of [-.6, .6]) WD.mesh(WD.rbox(.16, .16, 8.4, .05), gris, sx, 0, 0, ech);
  for (let k = 0; k < 11; k++) WD.mesh(new T.CylinderGeometry(.05, .05, 1.2, 6), gris, 0, 0, -4 + k * .8, ech).rotation.z = Math.PI / 2;
  WD.mesh(WD.rbox(1, .5, 1, .1), gris, 0, -.3, -3.4, ech);
  // roues
  const roues = [];
  for (const z of [3.4, -2.2, -4]) for (const sx of [-1, 1]) {
    const r = new T.Group(); r.position.set(sx * 1.85, .75, z); g.add(r);
    const w = WD.mesh(new T.CylinderGeometry(.75, .75, .55, 16), noir, 0, 0, 0, r); w.rotation.z = Math.PI / 2;
    const j = WD.mesh(new T.CylinderGeometry(.35, .35, .58, 10), gris, 0, 0, 0, r); j.rotation.z = Math.PI / 2;
    WD.mesh(new T.BoxGeometry(.6, .12, .9), gris, 0, 0, 0, r); roues.push(r);
  }
  // rampe de gyrophares
  WD.mesh(WD.rbox(3, .25, .7, .1), noir, 0, 4.4, 3.6, g);
  const gyros = [];
  for (let k = 0; k < 4; k++) { const c = opt.gyro[k % 2]; const m = new T.MeshBasicMaterial({ color: c, toneMapped: false }); const b = new T.Mesh(WD.rbox(.6, .4, .55, .12), m); b.position.set(-1.1 + k * .73, 4.7, 3.6); g.add(b); gyros.push({ m, c }); }
  g.userData = { roues, gyros, opt };
  return g;
}
// roule = distance parcourue (les roues tournent) ; gyro (true par défaut) : la rampe clignote
export function anime(g, t, o = {}) {
  const u = g.userData; for (const r of u.roues) r.rotation.x = (o.roule || 0) / .75;
  const on = o.gyro ?? true; u.gyros.forEach(({ m, c }, k) => { const f = on ? (Math.sin(t * 14 + (k % 2) * Math.PI) > 0 ? 1 : .15) : .15; m.color.set(c).multiplyScalar(f); });
}
