// Chapeau de cow-boy : chapeau à larges bords relevés sur les côtés, avec un ruban, à poser sur la tête d'un personnage (perso.head.add(...)). Options : couleur, ruban, taille.
export const meta = { nom: 'chapeau-cowboy', options: { couleur: '#d43a2a', ruban: '#3a2418', taille: 1 } };
// Sur un personnage : perso.head.add(Chapeau.build(WD, {couleur: '#d43a2a'})) ; il est déjà posé à la bonne hauteur sur la tête.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'chapeau de cow-boy';
  const s = new T.Group(); s.scale.setScalar(opt.taille); s.position.y = 1.2; g.add(s);                 // repère de la tête (agrandie ×1,5 par le moteur) : le bord descend sur les cheveux
  const m = WD.mat(opt.couleur, { r: .5, vernis: .4 });
  WD.mesh(new T.CylinderGeometry(1.35, 1.4, .12, 24), m, 0, 0, 0, s).scale.z = .85;          // bord
  for (const sx of [-1, 1]) { const b = WD.mesh(WD.rbox(.5, .12, 2.1, .05), m, sx * 1.12, .2, 0, s); b.rotation.z = sx * .7; }   // bords relevés
  WD.mesh(WD.rbox(1.64, 1.0, 1.58, .4), m, 0, .52, 0, s);                                     // calotte (couvre les cheveux)
  WD.mesh(WD.rbox(.5, .2, 1.5, .08), WD.mat(opt.couleur, { r: .7 }), 0, 1.0, 0, s);          // creux du dessus
  WD.mesh(WD.rbox(1.68, .22, 1.62, .1), WD.mat(opt.ruban, { vernis: .4, r: .5 }), 0, .15, 0, s);   // ruban
  return g;
}
