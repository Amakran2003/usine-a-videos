// Château de sable : grand château de sable à trois étages (≈12 de haut à taille 1) avec tours d'angle crénelées, fenêtres, coquillages, et une plateforme au sommet où un personnage peut se tenir (userData.sommet) ; il peut monter étage par étage (croissance) et s'écrouler en tas de sable avec un nuage de grains (ecroule). Options : sable, coquillages, drapeau (couleur ou null), taille, graine.
export const meta = { nom: 'chateau-sable', options: { sable: '#f0cf86', coquillages: ['#ffb3c7', '#ffffff', '#ffd6a0'], drapeau: null, taille: 1, graine: 3 } };
// posé à l'origine, face vers +z ; sommet = hauteur (repère du monde, taille comprise) où poser les pieds d'un personnage au sommet
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'château de sable';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const sab = WD.mat(opt.sable, { r: .95 }), fonce = WD.mat(new T.Color(opt.sable).multiplyScalar(.82).getStyle(), { r: .95 }), trou = WD.mat('#6a4a2a', { r: 1 });
  const r = WD.rng(opt.graine);
  const etages = [];                                                   // [largeur, hauteur, base]
  const def = [[12, 4, 0, 1.5, 5.6], [8.6, 3.6, 4, 1.05, 4.6], [5.4, 3, 7.6, 0, 0]];
  for (const [L, h, y0, rt, ht] of def) {
    const e = new T.Group(); e.position.y = y0; s.add(e); etages.push(e);
    WD.mesh(WD.rbox(L, h, L, .35), sab, 0, h / 2, 0, e);
    for (let k = 0; k < Math.round(L / 1.4); k++) for (const [dx, dz, ry] of [[1, 0, 0], [-1, 0, 0], [0, 1, 1], [0, -1, 1]]) {   // créneaux
      if (k % 2) continue; const q = -L / 2 + .7 + k * 1.4; WD.mesh(WD.rbox(.8, .7, .8, .15), sab, dx ? dx * (L / 2 - .4) : q, h + .3, dz ? dz * (L / 2 - .4) : q, e);
    }
    WD.mesh(WD.rbox(.9, 1.1, .2, .3), trou, -L * .22, h * .55, L / 2 + .02, e); WD.mesh(WD.rbox(.9, 1.1, .2, .3), trou, L * .22, h * .55, L / 2 + .02, e);
    if (rt) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {      // tours d'angle
      WD.mesh(new T.CylinderGeometry(rt, rt * 1.12, ht, 14), sab, sx * L / 2, ht / 2, sz * L / 2, e);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; WD.mesh(WD.rbox(.5, .55, .5, .1), fonce, sx * L / 2 + Math.cos(a) * rt * .8, ht + .25, sz * L / 2 + Math.sin(a) * rt * .8, e); }
    }
    for (let k = 0; k < 5; k++) { const c = opt.coquillages[k % 3]; const m = WD.mesh(new T.SphereGeometry(.22, 10, 8), WD.mat(c, { vernis: .5 }), (r() - .5) * L * .8, .5 + r() * (h - 1), L / 2 + .05, e); m.scale.z = .5; }
  }
  // donjon au sommet : plateforme où se tenir
  const don = new T.Group(); don.position.y = 10.6; s.add(don); etages.push(don);
  WD.mesh(new T.CylinderGeometry(2, 2.2, 1.4, 18), sab, 0, .7, 0, don);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; WD.mesh(WD.rbox(.5, .5, .5, .1), fonce, Math.cos(a) * 1.85, 1.55, Math.sin(a) * 1.85, don); }
  if (opt.drapeau) { WD.mesh(new T.CylinderGeometry(.06, .06, 3, 6), WD.mat('#8a5a32'), 1.4, 2.8, -1.2, don); WD.mesh(WD.rbox(1.4, .9, .06, .03), WD.mat(opt.drapeau), 2.1, 3.8, -1.2, don); }
  // tas de sable (écroulé) et grains qui volent
  const tas = WD.mesh(new T.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), sab, 0, 0, 0, s); tas.scale.set(7, 3, 7);
  const grains = []; for (let k = 0; k < 40; k++) { const m = WD.mesh(WD.rbox(.35, .35, .35, .1), k % 2 ? sab : fonce, 0, 0, 0, s); m.castShadow = false; grains.push({ m, a: r() * Math.PI * 2, v: 2 + r() * 5, h: 6 + r() * 6, y0: 2 + r() * 8 }); }
  g.userData = { s, etages, tas, grains, sommet: 12 * opt.taille, opt };
  anime(g, 0, {});
  return g;
}
// o.croissance 0..1 : les étages montent l'un après l'autre (1 = fini) ; o.ecroule 0..1 : tout s'effondre en tas (grains qui volent au début)
export function anime(g, t, o = {}) {
  const u = g.userData, cr = o.croissance ?? 1, ec = o.ecroule ?? 0, n = u.etages.length;
  u.etages.forEach((e, i) => {
    const k = Math.max(0, Math.min(1, cr * n - i)); const f = 1 - Math.min(1, ec * 1.6);
    e.visible = k > 0 && f > .02; e.scale.set(1 + ec * .5, Math.max(.02, k * f), 1 + ec * .5);
    e.position.y = [0, 4, 7.6, 10.6][i] * (1 - Math.min(1, ec * 1.6));
  });
  u.tas.visible = ec > 0; u.tas.scale.set(4 + ec * 4, Math.max(.01, ec * 3.2), 4 + ec * 4);
  u.grains.forEach(q => {
    const d = ec * 1.1; const vis = ec > 0 && ec < .95; q.m.visible = vis; if (!vis) return;
    q.m.position.set(Math.cos(q.a) * q.v * d * 2, Math.max(.2, q.y0 + q.h * d - 16 * d * d), Math.sin(q.a) * q.v * d * 2); q.m.rotation.set(t * 3 + q.a, t * 2, 0);
  });
}
