// Glacière à roulettes : petite glacière bleu pâle (≈2 de haut) sur quatre roulettes, avec couvercle blanc qui s'ouvre, flocons peints et timon pour la tirer (timon côté +z). Un passager peut s'y asseoir (pose sit, posé à g.userData.siege). Options : couleur, couvercle, taille, timon (true/false).
export const meta = { nom: 'glaciere-roulettes', options: { couleur: '#a8dcf5', couvercle: '#ffffff', taille: 1, timon: true } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'glacière';
  const c = new T.Group(); c.scale.setScalar(opt.taille); g.add(c);
  const caisse = new T.Group(); c.add(caisse);
  WD.mesh(WD.rbox(2.4, 1.6, 1.8, .28), WD.mat(opt.couleur, { r: .45 }), 0, 1.25, 0, caisse);
  WD.mesh(WD.rbox(2.46, .28, 1.86, .1), WD.mat(opt.couvercle), 0, .62, 0, caisse);
  WD.mesh(new T.BoxGeometry(2.1, .04, 1.5), WD.mat('#e8f8ff', { e: '#bfeaff', ei: .25 }), 0, 2.03, 0, caisse);   // dedans : glace
  const flocon = WD.mat('#ffffff');
  for (const [x, y] of [[-.6, 1.35], [.55, 1.1]]) for (let k = 0; k < 3; k++) { const b = WD.mesh(WD.rbox(.5, .08, .04, .02), flocon, x, y, .92, caisse); b.rotation.z = k * Math.PI / 3; b.castShadow = false; }
  for (const s of [-1, 1]) WD.mesh(WD.rbox(.2, .25, .9, .08), WD.mat(opt.couvercle), s * 1.27, 1.7, 0, caisse);   // poignées
  const couv = new T.Group(); couv.position.set(0, 2.05, -.9); caisse.add(couv);
  WD.mesh(WD.rbox(2.5, .32, 1.9, .14), WD.mat(opt.couvercle), 0, .16, .95, couv);
  const roues = [];
  for (const [x, z] of [[-.85, .65], [.85, .65], [-.85, -.65], [.85, -.65]]) {
    const w = new T.Group(); w.position.set(x * 1.05, .3, z); c.add(w); roues.push(w);
    const m = WD.mesh(new T.CylinderGeometry(.3, .3, .22, 14), WD.mat('#2e3440'), 0, 0, 0, w); m.rotation.z = Math.PI / 2;
    WD.mesh(new T.BoxGeometry(.24, .5, .08), WD.mat('#dfe6ee'), 0, 0, 0, w);
  }
  let timon = null;
  if (opt.timon) {
    timon = new T.Group(); timon.position.set(0, .55, .9); timon.rotation.x = -.5; c.add(timon);
    WD.mesh(WD.rbox(.14, .14, 2.3, .05), WD.mat('#dfe6ee', { m: .3 }), 0, 0, 1.15, timon);
    WD.mesh(WD.rbox(.9, .2, .2, .08), WD.mat('#ff6a6a'), 0, 0, 2.3, timon);
  }
  // siege : pour un passager de taille 1 (ses cuisses, assis, sont à 1,61 au-dessus de ses pieds) ; dessus : haut du couvercle,
  // pour un passager d'une autre taille s : root.y = dessus - 1,61 × s
  g.userData = { caisse, couv, roues, timon, siege: 2.37 * opt.taille - 1.61, dessus: 2.37 * opt.taille, opt };
  return g;
}
// ouvert 0..1 (couvercle levé), roule = distance parcourue (roulettes qui tournent), cahot 0..1 (rebonds sur les pavés)
export function anime(g, t, o = {}) {
  const u = g.userData; u.couv.rotation.x = -(o.ouvert ?? 0) * 1.95;
  for (const w of u.roues) w.rotation.x = (o.roule ?? 0) / .3;
  const ch = o.cahot ?? 0; u.caisse.position.y = ch * Math.abs(Math.sin(t * 15)) * .22; u.caisse.rotation.z = ch * Math.sin(t * 11) * .06;
}
