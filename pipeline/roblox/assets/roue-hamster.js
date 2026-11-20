// Roue de hamster : roue d'exercice toute neuve (≈1,8 de haut) sur son support, barreaux brillants, avec en option un gros nœud cadeau sur le dessus ; elle peut tourner. Options : couleur, noeud (couleur ou null), taille.
export const meta = { nom: 'roue-hamster', options: { couleur: '#3df5ff', noeud: '#ff6fb5', taille: 1 } };
// Origine au pied, la roue tourne autour de l'axe z (face vers +z).
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'roue de hamster';
  const k = new T.Group(); k.scale.setScalar(opt.taille); g.add(k);
  const m = WD.mat(opt.couleur, { vernis: .9, r: .2, m: .2 }), metal = WD.mat('#d8dce6', { m: .7, r: .25 });
  const roue = new T.Group(); roue.position.y = 1; k.add(roue);
  for (const z of [-.3, .3]) { const t = new T.Mesh(new T.TorusGeometry(.8, .07, 8, 36), m); t.position.z = z; roue.add(t); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const b = WD.mesh(new T.CylinderGeometry(.03, .03, .62, 6), metal, Math.cos(a) * .8, Math.sin(a) * .8, 0, roue); b.rotation.x = Math.PI / 2; }
  WD.mesh(new T.CylinderGeometry(.09, .09, .7, 10), metal, 0, 0, 0, roue).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const p = WD.mesh(WD.rbox(.1, 1.1, .1, .04), m, s * .35, .5, -.42, k); p.rotation.z = s * .3; }
  WD.mesh(WD.rbox(1.2, .1, .7, .04), m, 0, .05, -.3, k);
  let noeud = null;
  if (opt.noeud) {
    noeud = new T.Group(); noeud.position.set(0, 1.85, 0); k.add(noeud); const nm = WD.mat(opt.noeud, { vernis: .8, r: .3 });
    for (const s of [-1, 1]) { const c = WD.mesh(new T.ConeGeometry(.22, .45, 12), nm, s * .24, 0, 0, noeud); c.rotation.z = s * Math.PI / 2; }
    WD.mesh(new T.SphereGeometry(.13, 12, 10), nm, 0, 0, 0, noeud);
    for (const s of [-1, 1]) { const ru = WD.mesh(WD.rbox(.1, .4, .03, .02), nm, s * .1, -.25, 0, noeud); ru.rotation.z = s * .4; }
  }
  g.userData = { roue };
  return g;
}
export function anime(g, t, o = {}) { g.userData.roue.rotation.z = -(o.vitesse ?? 0) * t; }
