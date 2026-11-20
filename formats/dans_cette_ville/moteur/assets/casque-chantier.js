// Casque de chantier : casque de protection jaune brillant (dôme, arête sur le dessus, petite visière), à poser sur la tête d'un personnage (perso.head.add(...)). Options : couleur, taille.
export const meta = { nom: 'casque-chantier', options: { couleur: '#ffcc1a', taille: 1 } };
// repère de la tête d'un personnage (le haut du crâne est à y ≈ 1,33)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'casque de chantier'; const s = new T.Group(); s.scale.setScalar(opt.taille); s.position.y = 1.1; g.add(s);
  const m = WD.mat(opt.couleur, { vernis: .8, r: .3 });
  WD.mesh(new T.SphereGeometry(.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0, 0, s).scale.set(1, .85, 1);
  WD.mesh(WD.rbox(.22, .2, 1.5, .08), m, 0, .66, 0, s);
  WD.mesh(new T.CylinderGeometry(.86, .9, .1, 24), m, 0, .02, 0, s);
  WD.mesh(WD.rbox(1.1, .08, .5, .04), m, 0, .02, .85, s);
  return g;
}
