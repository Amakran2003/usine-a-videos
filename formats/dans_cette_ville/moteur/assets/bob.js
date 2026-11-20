// Bob : chapeau bob en tissu (calotte ronde et bord qui retombe), à poser sur la tête d'un personnage (perso.head.add(...)). Options : couleur, bande (couleur du ruban), taille.
export const meta = { nom: 'bob', options: { couleur: '#ffd21f', bande: '#ff8a1a', taille: 1 } };
// repère de la tête d'un personnage (le haut du crâne est à y ≈ 1,33)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'bob'; const s = new T.Group(); s.scale.setScalar(opt.taille); s.position.y = 1.08; g.add(s);
  const m = WD.mat(opt.couleur, { vernis: .3, r: .6 });
  WD.mesh(new T.CylinderGeometry(.66, .78, .5, 22), m, 0, .3, 0, s);
  WD.mesh(new T.SphereGeometry(.66, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, .55, 0, s).scale.y = .35;
  WD.mesh(new T.CylinderGeometry(.79, .79, .14, 22), WD.mat(opt.bande, { r: .6 }), 0, .12, 0, s);
  WD.mesh(new T.CylinderGeometry(.82, 1.12, .28, 26, 1, true), new T.MeshStandardMaterial({ color: WD.vif(opt.couleur), roughness: .6, side: T.DoubleSide }), 0, -.08, 0, s);
  return g;
}
