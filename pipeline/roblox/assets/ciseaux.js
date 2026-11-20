// Ciseaux : grands ciseaux de coiffeur (≈1,9 de long) argentés à anneaux colorés, à tenir dans une main, lames vers le haut ; les lames s'ouvrent et se ferment (clac clac). Options : anneaux (couleur), taille.
export const meta = { nom: 'ciseaux', options: { anneaux: '#ff3df2', taille: 1 } };
// Origine : au milieu des anneaux (là où on les tient) ; lames le long de +y.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'ciseaux'; g.scale.setScalar(opt.taille);
  const acier = WD.mat('#dfe6f0', { m: .8, r: .18 }), anneau = WD.mat(opt.anneaux, { vernis: .8, r: .3 });
  const branches = [];
  for (const sx of [-1, 1]) {
    const b = new T.Group(); b.position.set(0, .55, 0); g.add(b); branches.push([b, sx]);   // pivot à la vis
    WD.mesh(WD.rbox(.16, 1.3, .06, .03), acier, sx * .04, .65, sx * .02, b).rotation.z = sx * .03;   // lame
    WD.mesh(new T.ConeGeometry(.08, .25, 6), acier, sx * .02, 1.4, sx * .02, b);
    WD.mesh(WD.rbox(.12, .45, .08, .03), acier, sx * .1, -.25, 0, b);
    const r = WD.mesh(new T.TorusGeometry(.2, .06, 8, 16), anneau, sx * .22, -.55, 0, b);
  }
  WD.mesh(new T.CylinderGeometry(.06, .06, .14, 10), WD.mat('#ffd23a', { m: .6 }), 0, .55, 0, g).rotation.x = Math.PI / 2;
  g.userData = { branches };
  return g;
}
// coupe = vitesse des coups de ciseaux (0 = fermés) ; ouvert 0..1 = ouverture fixe
export function anime(g, t, o = {}) {
  const a = o.coupe ? (.5 + .5 * Math.sin(t * o.coupe)) * .45 : (o.ouvert || 0) * .45;
  for (const [b, sx] of g.userData.branches) b.rotation.z = -sx * a;
}
