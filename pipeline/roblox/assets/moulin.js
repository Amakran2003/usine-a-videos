// Moulin à vent : moulin pastel (≈20 de haut) à tour octogonale, toit pointu, porte et fenêtres, quatre grandes ailes en treillis qui tournent face à +z. Options : couleur, toit, ailes (couleur des toiles), taille.
export const meta = { nom: 'moulin', options: { couleur: '#d6ecff', toit: '#ff8fbf', ailes: '#ffffff', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'moulin'; g.scale.setScalar(opt.taille);
  const mur = WD.mat(opt.couleur, { r: .8 }), bois = WD.mat('#8a5a3a');
  WD.mesh(new T.CylinderGeometry(2.8, 3.8, 12, 8), mur, 0, 6, 0, g);
  WD.mesh(new T.CylinderGeometry(3, 3, .5, 8), WD.mat('#ffffff'), 0, 12.1, 0, g);
  WD.mesh(new T.ConeGeometry(3.6, 4.4, 8), WD.mat(opt.toit, { r: .6 }), 0, 14.5, 0, g);
  WD.mesh(WD.rbox(1.8, 3, .4, .3), WD.mat('#9f8aff'), 0, 1.5, 3.55, g);
  for (const [x, y] of [[-1.3, 6.5], [1.3, 6.5], [0, 9.5]]) { WD.mesh(WD.rbox(1, 1.3, .3, .2), WD.mat('#ffffff'), x, y, 3.05 - y * .07, g); WD.mesh(new T.BoxGeometry(.7, 1, .1), WD.mat('#6fa8dc'), x, y, 3.2 - y * .07, g); }
  WD.mesh(new T.CylinderGeometry(.5, .5, 1.6, 10), bois, 0, 11.4, 3.3, g).rotation.x = Math.PI / 2;
  const ailes = new T.Group(); ailes.position.set(0, 11.4, 4.2); g.add(ailes);
  WD.mesh(new T.SphereGeometry(.6, 12, 8), WD.mat('#ffd166'), 0, 0, 0, ailes);
  const toile = WD.mat(opt.ailes, { r: .9 });
  for (let k = 0; k < 4; k++) {
    const a = new T.Group(); a.rotation.z = k * Math.PI / 2; ailes.add(a);
    WD.mesh(WD.rbox(.35, 9, .25, .08), bois, 0, 4.8, 0, a);
    WD.mesh(WD.rbox(2, 6.6, .12, .05), toile, 1.15, 5.6, .05, a);
    for (let j = 0; j < 5; j++) WD.mesh(WD.rbox(2.2, .12, .18, .03), bois, 1.15, 2.6 + j * 1.5, .12, a);
  }
  g.userData = { ailes };
  return g;
}
// vitesse : tours par seconde (0,25 par défaut)
export function anime(g, t, o = {}) { g.userData.ailes.rotation.z = -t * (o.vitesse ?? .25) * Math.PI * 2; }
