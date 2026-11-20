// Vélo : petit vélo d'enfant en blocs (≈3 de long, 2,2 de haut) avancé vers +z, cadre brillant, deux roues à rayons qui tournent, selle, guidon à poignées et sonnette. Options : couleur, poignees, taille.
export const meta = { nom: 'velo', options: { couleur: '#e8303a', poignees: '#ffffff', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'vélo';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s); const c = WD.mat(opt.couleur, { vernis: .8, r: .3 }), n = WD.mat('#24242a', { r: .6 }), ch = WD.mat('#d8d8de', { m: .7 });
  const roues = [];
  for (const z of [-1.1, 1.1]) {
    const r = new T.Group(); r.position.set(0, .7, z); s.add(r);
    const p = WD.mesh(new T.TorusGeometry(.62, .1, 8, 24), n, 0, 0, 0, r); p.rotation.y = Math.PI / 2;
    for (let k = 0; k < 4; k++) WD.mesh(WD.rbox(.04, 1.2, .04, .01), ch, 0, 0, 0, r).rotation.x = k * Math.PI / 4;
    roues.push(r);
  }
  const barre = (x1, y1, z1, x2, y2, z2, m = c, e = .14) => { const a = new T.Vector3(x1, y1, z1), b = new T.Vector3(x2, y2, z2), L = a.distanceTo(b); const ms = WD.mesh(WD.rbox(e, L, e, e / 2.2), m, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, s); ms.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); };
  barre(0, .7, -1.1, 0, 1.55, -.35); barre(0, 1.55, -.35, 0, 1.6, .75); barre(0, .7, -1.1, 0, .75, .1); barre(0, .75, .1, 0, 1.55, -.35); barre(0, .75, .1, 0, 1.6, .75); barre(0, .7, 1.1, 0, 1.9, .8);
  WD.mesh(WD.rbox(.45, .16, .75, .08), n, 0, 1.75, -.4, s);                       // selle
  WD.mesh(WD.rbox(1.3, .12, .12, .05), ch, 0, 1.95, .82, s);                       // guidon
  for (const sx of [-.65, .65]) WD.mesh(WD.rbox(.28, .16, .16, .07), WD.mat(opt.poignees, { vernis: .5 }), sx, 1.95, .82, s);
  WD.mesh(new T.SphereGeometry(.1, 10, 8), WD.mat('#ffd23a', { m: .6 }), .35, 2.05, .82, s);   // sonnette
  g.userData = { roues };
  return g;
}
// roule = distance parcourue
export function anime(g, t, o = {}) { for (const r of g.userData.roues) r.rotation.x = (o.roule ?? 0) / .7; }
