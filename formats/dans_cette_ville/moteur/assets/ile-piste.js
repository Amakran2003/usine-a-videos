// Île à piste : petite île de sable dans la mer (≈44 × 80) avec une piste d'avions le long de z (bandes blanches, bord jaune), une grande villa blanche à toit plat et sa piscine, de l'herbe et des palmiers, à poser dans la mer (dessus à y = 1,2). Options : largeur, longueur, sable, herbe, villa (true/false), palmiers (nombre), graine.
export const meta = { nom: 'ile-piste', options: { largeur: 44, longueur: 80, sable: '#f6e2aa', herbe: '#5cbf5a', villa: true, palmiers: 10, graine: 4 } };
export const HAUT = 1.2;
function palmier(WD, g, x, z, s, r) {
  const T = WD.THREE; const p = new T.Group(); p.position.set(x, HAUT, z); p.scale.setScalar(s); g.add(p); const lean = (r() - .5) * .5;
  for (let i = 0; i < 6; i++) WD.mesh(WD.rbox(.75 - i * .04, 1.5, .75 - i * .04, .2), WD.mat('#a07a4a'), lean * i * .9, .75 + i * 1.4, 0, p);
  const can = new T.Group(); can.position.set(lean * 5.4, 8.6, 0); p.add(can);
  for (let k = 0; k < 7; k++) { const l = new T.Group(); l.rotation.y = k / 7 * Math.PI * 2 + r() * .3; can.add(l); WD.mesh(WD.rbox(4.4, .22, 1.2, .1), WD.mat(['#3fae4a', '#4cbc52', '#35a040'][k % 3]), 2.1, -.3, 0, l).rotation.z = -.38; }
  return p;
}
// origine au centre de l'île, au niveau de la mer ; la piste va de z = -L/2 + 6 à z = L/2 - 6, en x = 0
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'île'; const W = opt.largeur, L = opt.longueur, r = WD.rng(opt.graine);
  WD.mesh(WD.rbox(W + 6, 2.4, L + 6, 1.2), WD.mat('#ecd598', { r: .95 }), 0, -.4, 0, g);          // pied de l'île (plage mouillée)
  WD.mesh(WD.rbox(W, 1.4, L, .7), WD.mat(opt.sable, { r: .95 }), 0, .5, 0, g);
  WD.mesh(WD.rbox(W - 8, .12, L - 8, .06), WD.mat(opt.herbe, { r: .95 }), 0, HAUT + .02, 0, g);
  // piste
  WD.mesh(WD.rbox(9, .12, L - 10, .04), WD.mat('#4a4f58', { r: .9 }), 0, HAUT + .08, 0, g);
  for (const s of [-1, 1]) WD.mesh(WD.rbox(.3, .05, L - 11, .02), WD.mat('#ffd21f'), s * 4.1, HAUT + .16, 0, g);
  for (let z = -L / 2 + 9; z < L / 2 - 8; z += 5) WD.mesh(WD.rbox(.5, .05, 2.6, .02), WD.mat('#ffffff'), 0, HAUT + .16, z, g);
  for (const e of [-1, 1]) for (let k = -3; k <= 3; k++) WD.mesh(WD.rbox(.6, .05, 2, .02), WD.mat('#ffffff'), k * 1.1, HAUT + .16, e * (L / 2 - 7.5), g);
  // villa
  if (opt.villa) {
    const v = new T.Group(); v.name = 'villa'; v.position.set(-W / 2 + 10, HAUT, -L / 2 + 13); g.add(v);
    WD.mesh(WD.rbox(14, 5, 9, .15), WD.mat('#ffffff'), 0, 2.5, 0, v); WD.mesh(WD.rbox(15, .5, 10, .1), WD.mat('#3fb6c8'), 0, 5.25, 0, v);
    WD.mesh(WD.rbox(8, 3.4, 6, .15), WD.mat('#ffffff'), 2.5, 7.1, -1, v); WD.mesh(WD.rbox(8.6, .4, 6.6, .1), WD.mat('#3fb6c8'), 2.5, 9, -1, v);
    const vitre = WD.mat('#7fd0ef', { r: .1, m: .2 });
    for (const x of [-4.5, -1.5, 1.5, 4.5]) WD.mesh(WD.rbox(2, 2.6, .2, .05), vitre, x, 2.2, 4.55, v);
    for (const x of [.5, 4.5]) WD.mesh(WD.rbox(2.4, 2, .2, .05), vitre, x, 7.1, 2.05, v);
    WD.mesh(WD.rbox(10, .1, 4, .05), WD.mat('#3fd0e0', { r: .1 }), 0, .1, 8, v);                       // piscine
    WD.mesh(WD.rbox(10.8, .2, 4.8, .05), WD.mat('#ffffff'), 0, .02, 8, v);
  }
  // palmiers sur les bords
  for (let k = 0; k < opt.palmiers; k++) { const s = k % 2 ? 1 : -1; palmier(WD, g, s * (W / 2 - 3 - r() * 3), -L / 2 + 6 + (k / Math.max(1, opt.palmiers - 1)) * (L - 12), .8 + r() * .4, r); }
  return g;
}
