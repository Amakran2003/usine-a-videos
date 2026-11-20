// Banane : banane jaune courbée en blocs (≈1,3 de long) avec bouts bruns, à tenir dans une main (par exemple contre l'oreille comme un faux téléphone). Options : couleur, taille.
export const meta = { nom: 'banane', options: { couleur: '#ffd84a', taille: 1 } };
// origine au milieu, banane le long de y, courbée vers +z
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'banane'; g.scale.setScalar(opt.taille); const c = WD.mat(opt.couleur, { r: .5 });
  for (let k = 0; k < 5; k++) { const a = (k - 2) * .28; const m = WD.mesh(WD.rbox(.3, .34, .3, .12), c, 0, Math.sin(a) * 1.1, (1 - Math.cos(a)) * 1.1, g); m.rotation.x = -a; }
  for (const s of [-1, 1]) WD.mesh(WD.rbox(.14, .16, .14, .05), WD.mat('#6a4a2a'), 0, s * .78, .4, g);
  return g;
}
