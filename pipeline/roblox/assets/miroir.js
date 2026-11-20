// Miroir sur pied : grand miroir de chambre (≈2,6 × 4,8) dans un cadre arrondi, sur deux pieds ; il peut se fissurer, s'embuer et porter une petite pancarte scotchée (« EN VACANCES »…). Options : cadre (couleur), texte (pancarte), taille.
export const meta = { nom: 'miroir', options: { cadre: '#ffd23a', texte: 'EN VACANCES', taille: 1 } };
// Origine au pied, face vers +z. g.userData.centreY = hauteur du centre de la glace.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'miroir';
  const k = new T.Group(); k.scale.setScalar(opt.taille); g.add(k);
  const W = 2.4, H = 3.8, cy = 3.2, cadre = WD.mat(opt.cadre, { vernis: .8, r: .25, m: .3 });
  WD.mesh(WD.rbox(W + .5, H + .5, .3, .25), cadre, 0, cy, -.05, k);
  const glace = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ color: '#b8dcf2', roughness: .08, metalness: .35, emissive: '#3a5a7a', emissiveIntensity: .5 })); glace.position.set(0, cy, .12); k.add(glace);
  for (const [x, y, w, h] of [[-.5, cy + .6, .18, 2.4], [.2, cy + .9, .1, 1.6]]) { const re = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .35 })); re.position.set(x, y, .13); re.rotation.z = -.5; k.add(re); }
  for (const s of [-1, 1]) { WD.mesh(WD.rbox(.22, 1.3, .22, .08), cadre, s * .9, .65, 0, k); WD.mesh(WD.rbox(.3, .14, 1.4, .06), cadre, s * .9, .07, 0, k); }
  // fissures (en étoile, à partir d'un point d'impact)
  const fis = new T.Group(); fis.position.set(.25, cy + .3, .14); k.add(fis); const fm = new T.MeshBasicMaterial({ color: '#1a2a3a' }); const r = WD.rng(5);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + r() * .4, L = .7 + r() * 1.1; const f = new T.Mesh(new T.PlaneGeometry(.05, L), fm); f.position.set(Math.sin(a) * L / 2, Math.cos(a) * L / 2, 0); f.rotation.z = -a; fis.add(f);
    const b = new T.Mesh(new T.PlaneGeometry(.04, L * .45), fm); b.position.set(Math.sin(a) * L * .7 + Math.sin(a + .7) * L * .2, Math.cos(a) * L * .7 + Math.cos(a + .7) * L * .2, 0); b.rotation.z = -(a + .7); fis.add(b); }
  // buée
  const bueeM = new T.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: 0, depthWrite: false });
  const buee = new T.Mesh(new T.CircleGeometry(1.2, 28), bueeM); buee.scale.set(.95, 1.3, 1); buee.position.set(0, cy - .2, .15); k.add(buee);
  // pancarte scotchée
  const pan = new T.Group(); pan.position.set(0, cy - 1.15, .17); pan.rotation.z = -.08; k.add(pan);
  const sg = WD.sign(opt.texte, 2.2, .7, '#fffdf4', '#e8312a'); sg.scale.z = .2; pan.add(sg);
  for (const s of [-1, 1]) { const sc = new T.Mesh(new T.PlaneGeometry(.45, .16), new T.MeshBasicMaterial({ color: '#e8e2c8', transparent: true, opacity: .8 })); sc.position.set(s * 1.05, .32, .04); sc.rotation.z = s * .5; pan.add(sc); }
  g.userData = { fis, bueeM, pan, centreY: cy * opt.taille };
  etat(g, {});
  return g;
}
// fissure 0..1 (les fêlures s'allongent), buee 0..1, pancarte true/false
export function etat(g, o = {}) {
  const u = g.userData; const f = o.fissure ?? 0; u.fis.visible = f > 0; u.fis.scale.setScalar(Math.max(.01, f));
  u.bueeM.opacity = .75 * (o.buee ?? 0); u.pan.visible = !!o.pancarte;
}
