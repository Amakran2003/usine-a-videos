// Squelette de dinosaure : squelette de T-rex en os blancs (≈9 de haut, 18 de long à taille 1) : crâne à dents, cou, colonne, côtes, bassin, grandes pattes, petits bras, longue queue qui peut se courber ; il peut apparaître os par os en partant du bout de la queue (revele). Options : taille, couleur, courbe (courbure de la queue vers le bas), crane (true/false).
export const meta = { nom: 'squelette-dino', options: { taille: 1, couleur: '#f4ecd8', courbe: .02, crane: true } };
// Debout au sol à l'origine, tête vers +x, queue vers -x. Couché à plat sous la ville : mets-le dans un groupe tourné (rotation.x = ±PI/2) et aplatis-le (scale.z petit).
// g.userData.bout : position du bout de la queue dans le repère du squelette (pour le placer pile au bon endroit).
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'squelette de dinosaure';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const m = WD.mat(opt.couleur, { r: .55 }), sombre = WD.mat('#3a2a1a', { r: 1 });
  const os = (th, x1, y1, x2, y2, z, mt = m) => { const L = Math.hypot(x2 - x1, y2 - y1); const b = WD.mesh(WD.rbox(L + th * .6, th, th, th * .4), mt, (x1 + x2) / 2, (y1 + y2) / 2, z, s); b.rotation.z = Math.atan2(y2 - y1, x2 - x1); return b; };
  if (opt.crane) {
    WD.mesh(WD.rbox(3.0, 1.6, 1.3, .5), m, 7.4, 7.6, 0, s);
    const jaw = WD.mesh(WD.rbox(2.6, .45, 1.1, .2), m, 7.5, 6.55, 0, s); jaw.rotation.z = -.12;
    for (const sz of [-1, 1]) { WD.mesh(WD.rbox(.55, .5, .06, .15), sombre, 6.7, 7.95, sz * .66, s); WD.mesh(WD.rbox(.5, .3, .06, .1), sombre, 8.1, 7.3, sz * .66, s); }
    for (let k = 0; k < 6; k++) for (const sz of [-1, 1]) { const d = WD.mesh(new T.ConeGeometry(.12, .4, 6), m, 6.6 + k * .38, 6.75, sz * .5, s); d.rotation.x = Math.PI; }
  }
  for (let k = 0; k < 3; k++) WD.mesh(WD.rbox(.55, .55, .55, .2), m, 4.8 + k * .55, 6.6 + k * .32, 0, s);   // cou
  for (let x = -1.6; x <= 4.4; x += .62) { const y = 6 + Math.sin((x + 1.6) / 6 * Math.PI) * .35; WD.mesh(WD.rbox(.56, .56, .56, .2), m, x, y, 0, s); WD.mesh(WD.rbox(.18, .6, .18, .08), m, x, y + .5, 0, s); }
  for (let x = .2; x <= 3.9; x += .6) for (const sz of [-1, 1]) { os(.2, x, 5.9, x + .25, 4.5, sz * .55); os(.2, x + .25, 4.5, x - .05, 3.6, sz * .45); }   // côtes
  WD.mesh(WD.rbox(1.6, 1.0, 1.5, .35), m, -.4, 5.4, 0, s);                          // bassin
  for (const sz of [-1, 1]) {
    os(.55, -.2, 5.2, .9, 3.1, sz * .8); os(.45, .9, 3.1, -.1, .9, sz * .8); os(.35, -.1, .9, .9, .22, sz * .8);
    for (const dz of [-.25, .25]) os(.16, .8, .2, 1.4, .1, sz * .8 + dz);
    os(.18, 4.2, 5.3, 4.9, 4.6, sz * .55); os(.15, 4.9, 4.6, 5.3, 4.95, sz * .55);   // petits bras
  }
  let x = -1.9, y = 5.9, a = Math.PI + .12; const th0 = .6;
  for (let k = 0; k < 13; k++) {                                                     // queue
    const th = th0 * (1 - k / 16), L = .78; const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
    WD.mesh(WD.rbox(L * .92, th, th, th * .35), m, (x + x2) / 2, (y + y2) / 2, 0, s).rotation.z = a; x = x2; y = y2; a += opt.courbe * (1 + k * .15);
  }
  const bout = new T.Vector3(x, y, 0).multiplyScalar(opt.taille);
  // ordre d'apparition : du bout de la queue (0) au museau (1)
  const ms = []; s.traverse(c => { if (c.isMesh) ms.push(c); }); const xs = ms.map(c => c.position.x), x0 = Math.min(...xs), x1 = Math.max(...xs);
  ms.forEach(c => { c.userData.u = (c.position.x - x0) / (x1 - x0); });
  g.userData = { ms, bout, opt };
  return g;
}
// revele 0..1 : les os apparaissent du bout de la queue jusqu'au museau (1 = tout le squelette)
export function anime(g, t, o = {}) { const r = o.revele ?? 1; for (const c of g.userData.ms) c.visible = c.userData.u <= r + 1e-6; }
