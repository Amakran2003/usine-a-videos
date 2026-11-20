// Chaise de maître-nageur : haute chaise en bois blanc (siège à ≈4,6 de haut) sur quatre pieds, avec échelle devant, petite plaque rouge à croix blanche et un fanion ; un personnage s'y assoit (pose sit, posé à userData.assise). Options : hauteur (du siège), bois, plaque, fanion.
export const meta = { nom: 'chaise-maitre-nageur', options: { hauteur: 4.6, bois: '#f4f1ea', plaque: '#e8312a', fanion: '#ff5a5f' } };
// face vers +z ; origine au sol au centre
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'chaise de maître-nageur';
  const b = WD.mat(opt.bois, { vernis: .5, r: .45 }), h = opt.hauteur;
  // assez large pour les bras d'un personnage assis (ils descendent jusqu'à x = ±2,1)
  for (const sx of [-1.9, 1.9]) for (const z of [-1.4, 1.2]) { const l = WD.mesh(WD.rbox(.3, h + .4, .3, .1), b, sx * (z > 0 ? 1.1 : 1), (h + .4) / 2, z, g); l.rotation.z = -Math.sign(sx) * .06; }
  for (const y of [1.2, 2.8]) { WD.mesh(WD.rbox(4.1, .18, .18, .06), b, 0, y, -1.4, g); for (const sx of [-1.85, 1.85]) WD.mesh(WD.rbox(.18, .18, 2.7, .06), b, sx, y, -.1, g); }
  WD.mesh(WD.rbox(4.7, .3, 3.2, .12), b, 0, h, -.1, g);                                     // plateforme / siège
  WD.mesh(WD.rbox(4.4, 2.4, .25, .1), b, 0, h + 1.3, -1.5, g);                              // dossier
  for (const sx of [-2.22, 2.22]) WD.mesh(WD.rbox(.22, .9, 2.6, .1), b, sx, h + .6, -.2, g); // accoudoirs
  // échelle devant
  for (const sx of [-.7, .7]) { const m = WD.mesh(WD.rbox(.16, h + .2, .16, .04), b, sx, h / 2, 2.4, g); m.rotation.x = -.3; }
  for (let k = 1; k < 5; k++) WD.mesh(WD.rbox(1.4, .12, .16, .03), b, 0, k * h / 5, 2.4 + (h / 2 - k * h / 5) * Math.tan(.3), g);
  // plaque à croix
  WD.mesh(WD.rbox(1.6, 1.6, .12, .05), WD.mat(opt.plaque), 0, h + 1.4, -1.32, g);
  WD.mesh(WD.rbox(1, .3, .05, .02), WD.mat('#ffffff'), 0, h + 1.4, -1.24, g); WD.mesh(WD.rbox(.3, 1, .05, .02), WD.mat('#ffffff'), 0, h + 1.4, -1.24, g);
  // mât et fanion
  WD.mesh(new T.CylinderGeometry(.06, .06, 3.4, 6), WD.mat('#c8c8c8'), 2.0, h + 2.6, -1.5, g);
  const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(1.6, -.45); sh.lineTo(0, -.9); sh.lineTo(0, 0);
  const f = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshStandardMaterial({ color: opt.fanion, side: T.DoubleSide })); f.position.set(2.05, h + 4.2, -1.5); g.add(f);
  g.userData = { assise: h + .15 - 1.61, fanion: f };                                     // les cuisses d'un personnage assis sont à 1,61 au-dessus de ses pieds
  return g;
}
export function anime(g, t) { g.userData.fanion.rotation.y = Math.sin(t * 3) * .4; }
