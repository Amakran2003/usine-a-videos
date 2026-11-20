// Rivière sèche : lit de rivière asséché le long de l'axe x (sable plus pâle craquelé, galets) entre deux rangées de grands rochers rouges, pour un décor de désert. Options : longueur, largeur, roche (couleurs), graine.
export const meta = { nom: 'riviere-seche', options: { longueur: 60, largeur: 9, roche: ['#c8693a', '#b85a32', '#d47a48'], graine: 3 } };
// posée au sol, centrée à l'origine ; le lit (plat) fait largeur × longueur, les rochers sont au-delà de ±largeur/2
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'rivière sèche'; const L = opt.longueur, Wd = opt.largeur, r = WD.rng(opt.graine);
  WD.mesh(WD.rbox(L, .08, Wd, .03), WD.mat('#f0dcb0', { r: 1 }), 0, .04, 0, g);
  const fis = WD.mat('#c9a878', { r: 1 });
  for (let k = 0; k < 40; k++) { const f = WD.mesh(WD.rbox(1 + r() * 2, .02, .12, .01), fis, (r() - .5) * L * .95, .09, (r() - .5) * Wd * .8, g); f.rotation.y = r() * 3; f.castShadow = false; }
  for (let k = 0; k < 18; k++) WD.mesh(WD.rbox(.5 + r() * .5, .25, .4 + r() * .4, .15), WD.mat('#b8a890'), (r() - .5) * L * .9, .12, (r() - .5) * Wd * .7, g);
  for (const sz of [-1, 1]) for (let x = -L / 2; x < L / 2; x += 5 + r() * 4) {
    const h = 3 + r() * 6, w = 4 + r() * 4; WD.mesh(WD.rbox(w, h, 3 + r() * 3, 1), WD.mat(opt.roche[Math.floor(r() * opt.roche.length)], { r: .95 }), x, h / 2, sz * (Wd / 2 + 2 + r() * 2), g);
  }
  return g;
}
