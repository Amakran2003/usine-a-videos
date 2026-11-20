// Avion géant : gros avion blanc en blocs (≈30 de long, 30 d'envergure), nez vers +z, avec un emblème peint sur la dérive et les flancs (éclair jaune ou flocon bleu), une rangée de hublots, une grande verrière ronde sur le dessus où un passager peut faire coucou, des trappes sous le ventre qui s'ouvrent et un train d'atterrissage qui se rentre. Options : embleme ('eclair' | 'flocon' | null), couleur, bande, taille.
export const meta = { nom: 'avion', options: { embleme: 'eclair', couleur: '#f6f7fa', bande: null, taille: 1 } };
const BANDE = { eclair: '#ffd21f', flocon: '#6cc8ff' };
function eclair(WD, g, m, x, y, z, s, ry) {
  const T = WD.THREE; const sh = new T.Shape(); const P = [[.8, 3], [-1.4, -.4], [0, -.4], [-.8, -3], [1.6, .6], [.2, .6], [1, 3]];
  P.forEach(([a, b], i) => (i ? sh.lineTo(a * s, b * s) : sh.moveTo(a * s, b * s)));
  const geo = new T.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }); const me = WD.mesh(geo, m, x, y, z, g); me.rotation.y = ry; return me;
}
function flocon(WD, g, m, x, y, z, s, ry) {
  const T = WD.THREE; const f = new T.Group(); f.position.set(x, y, z); f.rotation.y = ry; g.add(f);
  for (let k = 0; k < 3; k++) { const b = WD.mesh(WD.rbox(.45 * s, 5.4 * s, .14, .1), m, 0, 0, 0, f); b.rotation.z = k * Math.PI / 3; }
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 2; for (const d of [-1, 1]) { const b = WD.mesh(WD.rbox(.3 * s, 1.3 * s, .14, .08), m, Math.cos(a) * 1.7 * s + Math.cos(a + d * .9) * .45 * s, Math.sin(a) * 1.7 * s + Math.sin(a + d * .9) * .45 * s, 0, f); b.rotation.z = a + d * .9 - Math.PI / 2; } }
  return f;
}
// posé au sol, roues à y = 0 ; le centre du fuselage est à y = 3,4
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'avion';
  const root = new T.Group(); root.scale.setScalar(opt.taille); g.add(root);
  const blanc = WD.mat(opt.couleur, { r: .35, m: .1 }), bande = WD.mat(opt.bande || BANDE[opt.embleme] || '#3db7ff', { r: .4 }), noir = WD.mat('#20242e', { r: .2 }), gris = WD.mat('#b8bec8', { m: .5, r: .35 });
  const Y = 3.4, R = 2.3;
  const fus = WD.mesh(new T.CylinderGeometry(R, R, 22, 24), blanc, 0, Y, 0, root); fus.rotation.x = Math.PI / 2;
  const nez = WD.mesh(new T.SphereGeometry(R, 24, 16), blanc, 0, Y, 11, root); nez.scale.z = 1.9;
  const queue = WD.mesh(new T.CylinderGeometry(R, .7, 7, 24), blanc, 0, Y + .6, -14.4, root); queue.rotation.x = -Math.PI / 2 - .08;
  WD.mesh(new T.CylinderGeometry(R + .04, R + .04, 22, 24, 1, true, Math.PI * .35, Math.PI * .3), bande, 0, Y, 0, root).rotation.x = Math.PI / 2;      // bande sur un flanc
  WD.mesh(new T.CylinderGeometry(R + .04, R + .04, 22, 24, 1, true, Math.PI * 1.35, Math.PI * .3), bande, 0, Y, 0, root).rotation.x = Math.PI / 2;
  // cockpit (vitres sombres du nez)
  for (const s of [-1, 1]) { const v = WD.mesh(WD.rbox(1.1, .6, 1.4, .2), noir, s * .9, Y + 1.25, 13.6, root); v.rotation.y = s * .5; }
  // hublots
  for (let z = -9; z <= 8; z += 1.7) for (const s of [-1, 1]) WD.mesh(WD.rbox(.12, .55, .45, .1), noir, s * (R - .02), Y + .7, z, root);
  // verrière sur le dessus (le passager s'y met debout : userData.siege)
  const verre = new T.Mesh(new T.SphereGeometry(1.7, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: '#bfefff', transparent: true, opacity: .32, roughness: .05, metalness: .2, depthWrite: false }));
  verre.position.set(0, Y + R - .3, 6.5); verre.scale.set(1, 1.9, 1.15); root.add(verre);
  WD.mesh(new T.TorusGeometry(1.7, .18, 8, 24), gris, 0, Y + R - .25, 6.5, root).rotation.x = Math.PI / 2;
  // ailes (en flèche) et moteurs
  for (const s of [-1, 1]) {
    const a = WD.mesh(WD.rbox(14, .45, 4.6, .2), blanc, s * 8.6, Y - .9, -.6, root); a.rotation.y = s * .32;
    const bout = WD.mesh(WD.rbox(.4, 1.6, 1.6, .15), bande, s * 15.3, Y - .3, -3, root);
    const mot = WD.mesh(new T.CylinderGeometry(1, 1.05, 3.4, 18), gris, s * 6.4, Y - 2, 1.2, root); mot.rotation.x = Math.PI / 2;
    WD.mesh(new T.CylinderGeometry(.75, .75, .1, 18), noir, s * 6.4, Y - 2, 2.92, root).rotation.x = Math.PI / 2;
    const st = WD.mesh(WD.rbox(5.4, .3, 2, .1), blanc, s * 3.4, Y + 1, -15.6, root); st.rotation.y = s * .3;     // stabilisateurs
  }
  // dérive avec l'emblème des deux côtés
  const fin = WD.mesh(WD.rbox(.5, 6, 4.4, .2), blanc, 0, Y + 4.6, -15.4, root); fin.rotation.x = -.35;
  if (opt.embleme) for (const s of [-1, 1]) {
    const f = opt.embleme === 'flocon' ? flocon : eclair;
    f(WD, root, bande, s * .3, Y + 4.8, -15.6, .62, s > 0 ? Math.PI / 2 : -Math.PI / 2).rotation.x = opt.embleme === 'flocon' ? 0 : 0;
    f(WD, root, bande, s * (R + .02), Y + .2, 9, .42, s > 0 ? Math.PI / 2 : -Math.PI / 2);
  }
  // train d'atterrissage
  const train = new T.Group(); root.add(train);
  for (const [x, z] of [[0, 10.5], [-2.2, -1.5], [2.2, -1.5]]) {
    WD.mesh(WD.rbox(.3, 1.6, .3, .1), gris, x, 1.6, z, train);
    for (const d of [-.32, .32]) { const w = WD.mesh(new T.CylinderGeometry(.55, .55, .4, 14), noir, x + d, .55, z, train); w.rotation.z = Math.PI / 2; }
  }
  // trappes sous le ventre
  const trappes = [];
  for (const s of [-1, 1]) {
    const piv = new T.Group(); piv.position.set(s * 1.3, Y - R + .25, -3); root.add(piv);
    WD.mesh(WD.rbox(1.3, .15, 8, .05), bande, -s * .65, 0, 0, piv); trappes.push([piv, s]);
  }
  WD.mesh(WD.rbox(2.4, .3, 7.6, .1), noir, 0, Y - R + .45, -3, root);     // le trou noir de la soute (sous les trappes)
  g.userData = { root, train, trappes, verre, siege: new T.Vector3(0, Y + R - 2.1, 6.5), taille: opt.taille, Y };
  return g;
}
// k = 0..1 : ouverture des trappes ; train = true/false
export function trappes(g, k) { for (const [piv, s] of g.userData.trappes) piv.rotation.z = s * k * 1.4; }
export function train(g, sorti) { g.userData.train.visible = sorti; }
// position du monde où poser les pieds d'un passager debout dans la verrière (sa tête et ses bras dépassent)
export function siege(g) { g.updateMatrixWorld(true); return g.userData.root.localToWorld(g.userData.siege.clone()); }
// vol : petit roulis et tangage (vire = roulis en plus)
export function anime(g, t, o = {}) { const r = g.userData.root; r.rotation.z = Math.sin(t * 1.3) * .03 + (o.vire || 0); r.rotation.x = (o.monte || 0); }
