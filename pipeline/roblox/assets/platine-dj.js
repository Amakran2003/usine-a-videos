// Platine de DJ : table de mixage néon (≈3,6 de large, 2,3 de haut) avec deux disques qui tournent, une console à boutons, deux petites enceintes et une bande lumineuse en façade qui pulse sur les basses ; le DJ se tient derrière (côté -z), le public devant (+z). Options : neon (couleur), caisson (couleur du meuble), largeur.
export const meta = { nom: 'platine-dj', options: { neon: '#ff3df2', caisson: '#1a1626', largeur: 3.6 } };
// Origine au pied, façade vers +z. g.userData.dessus = hauteur du plateau (pour y poser une tête endormie).
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'platine';
  const L = opt.largeur, H = 2.1, caisson = WD.mat(opt.caisson, { r: .4, vernis: .5 }), noir = WD.mat('#0c0c12', { r: .3, vernis: .6 });
  WD.mesh(WD.rbox(L, H, 1.5, .15), caisson, 0, H / 2, 0, g);
  const neonM = new T.MeshBasicMaterial({ color: opt.neon, toneMapped: false });
  const bande = new T.Mesh(new T.BoxGeometry(L - .3, .22, .05), neonM); bande.position.set(0, H * .62, .77); g.add(bande);
  const bande2 = new T.Mesh(new T.BoxGeometry(L - .3, .08, .05), neonM); bande2.position.set(0, H * .3, .77); g.add(bande2);
  WD.mesh(WD.rbox(L + .1, .14, 1.6, .05), noir, 0, H + .07, 0, g);
  const disques = [];
  for (const s of [-1, 1]) {
    const d = new T.Group(); d.position.set(s * L * .3, H + .2, 0); g.add(d);
    WD.mesh(new T.CylinderGeometry(.55, .55, .08, 28), WD.mat('#16161c', { r: .2, vernis: .8 }), 0, 0, 0, d);
    WD.mesh(new T.CylinderGeometry(.2, .2, .1, 18), WD.mat(s < 0 ? '#3df5ff' : '#ffe03d'), 0, .02, 0, d);
    WD.mesh(WD.rbox(.08, .04, .4, .02), WD.mat('#ffffff'), .3, .07, 0, d);
    disques.push(d);
  }
  WD.mesh(WD.rbox(.7, .14, .9, .05), WD.mat('#24243a'), 0, H + .2, 0, g);
  for (let k = 0; k < 6; k++) WD.mesh(new T.CylinderGeometry(.06, .06, .12, 10), WD.mat(['#ff3df2', '#3df5ff', '#ffe03d'][k % 3]), -.2 + (k % 3) * .2, H + .3, -.2 + Math.floor(k / 3) * .4, g);
  const membranes = [];
  for (const s of [-1, 1]) {
    const e = new T.Group(); e.position.set(s * (L / 2 + .75), 0, 0); g.add(e);
    WD.mesh(WD.rbox(1.2, 2.6, 1.1, .12), noir, 0, 1.3, 0, e);
    const m = WD.mesh(new T.CylinderGeometry(.42, .42, .1, 22), WD.mat('#33334a', { vernis: .6 }), 0, 1.75, .56, e); m.rotation.x = Math.PI / 2; membranes.push(m);
    WD.mesh(new T.CylinderGeometry(.22, .22, .1, 18), WD.mat('#33334a', { vernis: .6 }), 0, .75, .56, e).rotation.x = Math.PI / 2;
  }
  g.userData = { disques, neonM, neonC: new T.Color(opt.neon), membranes, dessus: H + .3 };
  anime(g, 0, {});
  return g;
}
// basse 0..1 : la façade s'allume et les enceintes bougent ; tourne (true par défaut) : les disques tournent
export function anime(g, t, o = {}) {
  const u = g.userData; const b = o.basse ?? .5;
  if (o.tourne !== false) u.disques.forEach((d, i) => { d.rotation.y = t * (3.5 + i * .3); });
  u.neonM.color.copy(u.neonC).multiplyScalar(.2 + .8 * b);
  for (const m of u.membranes) m.scale.set(1 + .18 * b, 1, 1 + .18 * b);
}
