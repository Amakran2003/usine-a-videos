// Sac de courses : sac en papier (≈1,5 de haut) qui déborde de poireaux, de pommes ou de pain. Options : couleur, contenu ('poireaux' | 'pommes' | 'pain'), taille.
export const meta = { nom: 'sac-courses', options: { couleur: '#d9b27a', contenu: 'poireaux', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.scale.setScalar(opt.taille);
  WD.mesh(WD.rbox(1.1, 1.2, .8, .08), WD.mat(opt.couleur), 0, .6, 0, g); WD.mesh(WD.rbox(1.14, .14, .84, .04), WD.mat('#b08850'), 0, 1.15, 0, g);
  if (opt.contenu === 'poireaux') for (let k = 0; k < 3; k++) { const l = new T.Group(); l.position.set(-.28 + k * .28, 1, (k - 1) * .1); l.rotation.z = (k - 1) * .25; g.add(l); WD.mesh(new T.CylinderGeometry(.11, .11, 1, 8), WD.mat('#f4f4e8'), 0, .4, 0, l); WD.mesh(WD.rbox(.24, .9, .1, .05), WD.mat('#4caf3a'), 0, 1.3, 0, l); }
  if (opt.contenu === 'pommes') for (let k = 0; k < 5; k++) WD.mesh(new T.SphereGeometry(.24, 10, 8), WD.mat(k % 2 ? '#e63946' : '#8bd34a'), -.3 + (k % 3) * .3, 1.2 + Math.floor(k / 3) * .2, (k % 2 - .5) * .3, g);
  if (opt.contenu === 'pain') { const b = WD.mesh(WD.rbox(.24, 1.4, .24, .11), WD.mat('#e0a050'), .15, 1.4, 0, g); b.rotation.z = -.2; WD.mesh(new T.SphereGeometry(.26, 10, 8), WD.mat('#e63946'), -.25, 1.25, .1, g); }
  return g;
}
