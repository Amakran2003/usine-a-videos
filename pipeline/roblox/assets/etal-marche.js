// Étal de marché : stand en bois (≈5 de haut, 7 de large) avec auvent en damier coloré et cagettes de fruits et légumes, face vers +z. Options : auvent (deux couleurs), bois, largeur, graine.
export const meta = { nom: 'etal-marche', options: { auvent: ['#ff5a5f', '#ffffff'], bois: '#c8874a', largeur: 7, graine: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); const L = opt.largeur;
  WD.mesh(WD.rbox(L, 1.8, 2.4, .1), WD.mat(opt.bois), 0, .9, 0, g); WD.mesh(WD.rbox(L + .2, .2, 2.6, .05), WD.mat('#8a5a32'), 0, 1.85, 0, g);
  for (const sx of [-1, 1]) for (const z of [-1.1, 1.1]) WD.mesh(WD.rbox(.25, 4.8, .25, .06), WD.mat('#8a5a32'), sx * (L / 2 - .2), 2.4, z, g);
  const n = 8; for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) { const m = WD.mesh(WD.rbox(L / n + .02, .2, 1.6, .03), WD.mat(opt.auvent[(k + j) % 2]), -L / 2 + (k + .5) * L / n, 4.9 - j * .35, -.6 + j * 1.6, g); m.rotation.x = .22; }
  const r = WD.rng(opt.graine * 13 + 5); const prods = ['#e63946', '#8bd34a', '#ffb400', '#ff7b00', '#7b2cbf', '#f4f4e8'];
  for (let k = 0; k < 4; k++) {
    const cx = -L / 2 + .9 + k * (L - 1.8) / 3; WD.mesh(WD.rbox(1.4, .5, 1.1, .05), WD.mat('#e0b070'), cx, 2.2, .3, g); const c = prods[Math.floor(r() * prods.length)];
    for (let i = 0; i < 6; i++) WD.mesh(new T.SphereGeometry(.24, 8, 6), WD.mat(c), cx - .4 + (i % 3) * .4, 2.55 + Math.floor(i / 3) * .12, .05 + Math.floor(i / 3) * .45, g);
  }
  return g;
}
