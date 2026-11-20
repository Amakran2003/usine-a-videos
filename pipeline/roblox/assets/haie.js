// Haie d'athlétisme : barre rayée sur deux pieds (≈2 de haut), qu'on peut renverser. Options : couleur, largeur, hauteur.
export const meta = { nom: 'haie', options: { couleur: '#ff5a5f', largeur: 3.2, hauteur: 2 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); const top = new T.Group(); g.add(top);
  for (const s of [-1, 1]) { WD.mesh(WD.rbox(.2, opt.hauteur, .2, .06), WD.mat('#f4f4f4'), s * opt.largeur / 2, opt.hauteur / 2, 0, top); WD.mesh(WD.rbox(.22, .16, 1.4, .06), WD.mat('#3a3f8f'), s * opt.largeur / 2, .08, .3, g); }
  const n = 6; for (let k = 0; k < n; k++) WD.mesh(WD.rbox(opt.largeur / n, .4, .14, .04), WD.mat(k % 2 ? '#ffffff' : opt.couleur), -opt.largeur / 2 + (k + .5) * opt.largeur / n, opt.hauteur - .2, 0, top);
  g.userData = { top }; return g;
}
// tombe 0..1 : la haie bascule vers l'avant (+z)
export function anime(g, t, o = {}) { g.userData.top.rotation.x = (o.tombe || 0) * 1.45; }
