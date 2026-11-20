// Gros bouton : énorme bouton rouge brillant sur un socle (≈2,7 de haut), qu'on enfonce d'un coup de main ; il s'allume quand on appuie. Options : couleur, socle, taille.
export const meta = { nom: 'gros-bouton', options: { couleur: '#ff2a3a', socle: '#ffd23a', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'gros bouton'; g.scale.setScalar(opt.taille);
  WD.mesh(new T.CylinderGeometry(.9, 1.1, 2, 20), WD.mat('#2a2a3a', { m: .4, r: .4 }), 0, 1, 0, g);
  WD.mesh(new T.CylinderGeometry(1.25, 1.25, .35, 24), WD.mat(opt.socle, { m: .5, r: .3, vernis: .8 }), 0, 2.1, 0, g);
  const m = WD.mat(opt.couleur, { vernis: 1, r: .2, e: opt.couleur, ei: .15 });
  const cap = new T.Group(); cap.position.y = 2.25; g.add(cap);
  const dome = WD.mesh(new T.SphereGeometry(.95, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0, 0, cap); dome.scale.y = .55;
  WD.mesh(new T.CylinderGeometry(.95, .95, .25, 24), m, 0, .02, 0, cap);
  g.userData = { cap, m };
  return g;
}
// appui 0..1 : le bouton s'enfonce et s'allume
export function anime(g, t, o = {}) {
  const u = g.userData, a = o.appui || 0; u.cap.position.y = 2.25 - a * .25; u.m.emissiveIntensity = .15 + a * 1.4;
}
