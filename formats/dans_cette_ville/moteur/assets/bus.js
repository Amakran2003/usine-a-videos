// Bus : gros bus jaune tout rond (≈12 de long, 4,8 de large, 7,6 de haut), nez vers +z, grand pare-brise ouvert, fenêtres sur les côtés, pare-chocs, phares qui ont l'air de deux yeux, quatre roues qui tournent ; un chauffeur s'assoit au volant (userData.chauffeur). Il peut être couvert de poussière. Options : couleur, bande, poussiere (0..1), texte (panneau de ligne).
export const meta = { nom: 'bus', options: { couleur: '#ffc61a', bande: '#2a2a32', poussiere: 0, texte: 'LIGNE 1' } };
// userData.chauffeur : [x, y, z] où poser le chauffeur (pose sit, face vers +z, volant devant lui).
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'bus';
  const base = new T.Color(opt.couleur).lerp(new T.Color('#c8a878'), opt.poussiere * .45).getStyle();
  const c = WD.mat(base, { vernis: .7, r: .35 }), noir = WD.mat(opt.bande, { r: .5 });
  const L = 12, Wd = 4.8;
  // caisse : un plancher, deux flancs percés, le toit, l'arrière ; l'avant reste ouvert (pare-brise sans vitre)
  WD.mesh(WD.rbox(Wd, 1.2, L, .4), c, 0, 1.4, 0, g);                                      // bas de caisse (plancher à 2)
  for (const sx of [-1, 1]) {
    WD.mesh(WD.rbox(.35, 1.6, L, .15), c, sx * (Wd / 2 - .18), 2.6, 0, g);                 // sous les fenêtres
    WD.mesh(WD.rbox(.36, .3, L, .1), noir, sx * (Wd / 2 - .17), 2.25, 0, g);               // bande
    for (let k = 0; k < 5; k++) WD.mesh(WD.rbox(.35, 2.9, .45, .12), c, sx * (Wd / 2 - .18), 4.85, -L / 2 + .3 + k * 2.6, g);   // montants
  }
  WD.mesh(WD.rbox(Wd, 1.3, L, .5), c, 0, 6.85, 0, g);                                     // toit
  WD.mesh(WD.rbox(Wd, 5.2, .4, .2), c, 0, 4.7, -L / 2 + .2, g);                            // arrière
  WD.mesh(WD.rbox(Wd, .6, .4, .2), c, 0, 6.1, L / 2 - .2, g);                              // haut du pare-brise
  for (const sx of [-1, 1]) WD.mesh(WD.rbox(.45, 3.1, .45, .15), c, sx * (Wd / 2 - .22), 4.65, L / 2 - .2, g);
  WD.mesh(WD.rbox(Wd + .2, .6, .6, .25), noir, 0, 1.0, L / 2 + .15, g);                    // pare-chocs
  for (const sx of [-1.5, 1.5]) {                                                            // phares (deux grands yeux ronds)
    WD.mesh(new T.CylinderGeometry(.5, .5, .2, 20), WD.mat('#ffffff', { e: '#fff6c8', ei: .6 }), sx, 2.1, L / 2 + .05, g).rotation.x = Math.PI / 2;
    WD.mesh(new T.CylinderGeometry(.22, .22, .22, 14), WD.mat('#2a1a12'), sx, 2.1, L / 2 + .1, g).rotation.x = Math.PI / 2;
  }
  // panneau de ligne au-dessus du pare-brise
  const pn = WD.sign(opt.texte, 3, .5, '#1a1a22', '#ffb020'); pn.position.set(0, 6.85, L / 2 + .02); g.add(pn);
  // intérieur : siège et volant du chauffeur (au milieu, devant), quelques banquettes
  const ch = [0, 2.45 - 1.61, L / 2 - 2.9];
  WD.mesh(WD.rbox(1.6, .3, 1.4, .1), WD.mat('#3a5a9a'), ch[0], 2.3, ch[2], g); WD.mesh(WD.rbox(1.6, 1.6, .3, .1), WD.mat('#3a5a9a'), ch[0], 3.1, ch[2] - 1.0, g);
  const vol = WD.mesh(new T.TorusGeometry(.55, .1, 8, 20), noir, ch[0], 4.1, ch[2] + 2.25, g); vol.rotation.x = -.9;
  WD.mesh(WD.rbox(.2, 1.2, .2, .05), noir, ch[0], 3.5, ch[2] + 2.5, g).rotation.x = .5;
  for (let k = 0; k < 3; k++) for (const sx of [-1.2, 1.2]) if (!(sx > 0 && k === 0)) WD.mesh(WD.rbox(1.5, 1.4, .3, .1), WD.mat('#3a5a9a'), sx, 2.7, 1 - k * 2.6, g);
  // roues
  const roues = [];
  for (const [x, z] of [[-2.2, 3.6], [2.2, 3.6], [-2.2, -3.6], [2.2, -3.6]]) {
    const w = new T.Group(); w.position.set(x, 1.1, z); g.add(w); const r = new T.Group(); w.add(r);
    const pneu = WD.mesh(new T.CylinderGeometry(1.1, 1.1, .8, 22), WD.mat('#24242a', { r: .7 }), 0, 0, 0, r); pneu.rotation.z = Math.PI / 2;
    const j = WD.mesh(new T.CylinderGeometry(.5, .5, .84, 12), WD.mat('#d8d8de', { m: .6 }), 0, 0, 0, r); j.rotation.z = Math.PI / 2;
    WD.mesh(WD.rbox(.86, .25, .9, .05), WD.mat('#8a8a92'), 0, 0, 0, r);
    roues.push(r);
  }
  g.userData = { roues, chauffeur: ch };
  return g;
}
// roule = distance parcourue (les roues tournent)
export function anime(g, t, o = {}) {
  const u = g.userData; for (const r of u.roues) r.rotation.x = (o.roule ?? 0) / 1.1;
}
