// Casquette : casquette de livreur (calotte ronde, longue visière, bouton) avec un petit écusson coloré, à poser sur la tête d'un personnage (perso.head.add(...)). Options : couleur, visiere, ecusson (couleur ou null), taille.
export const meta = { nom: 'casquette', options: { couleur: '#2f7ad9', visiere: '#1f4f9a', ecusson: '#ffd23a', taille: 1 } };
// Déjà posée à la bonne hauteur sur la tête (repère de la tête) ; visière vers +z.
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'casquette';
  const s = new T.Group(); s.scale.setScalar(opt.taille); s.position.y = 1.18; g.add(s);
  const m = WD.mat(opt.couleur, { vernis: .4, r: .5 });
  WD.mesh(WD.rbox(1.6, .62, 1.56, .3), m, 0, .2, -.02, s);
  WD.mesh(WD.rbox(1.5, .1, .8, .05), WD.mat(opt.visiere, { vernis: .5 }), 0, -.02, .98, s).rotation.x = .12;
  WD.mesh(new T.SphereGeometry(.1, 8, 6), m, 0, .52, 0, s);
  if (opt.ecusson) WD.mesh(WD.rbox(.5, .32, .06, .06), WD.mat(opt.ecusson, { vernis: .5 }), 0, .25, .78, s);
  return g;
}
