// Chien : chiot tout rond et brillant (≈3 de haut), grosse tête, grands yeux qui clignent, joues roses, museau en ω, oreilles tombantes qui ballottent, queue qui remue, langue, collier à médaille ; il marche, s'assoit, tourne la tête, lève une patte. Options : couleur, taches, collier, taille, langue.
export const meta = { nom: 'chien', options: { couleur: '#d9a066', taches: '#8a5a32', collier: '#e63946', taille: 1, langue: false } };
const VERNIS = { vernis: .6, r: .4 };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'chien'; g.scale.setScalar(opt.taille);
  const M = (c, x) => WD.mat(c, { ...VERNIS, ...x });
  const poil = M(opt.couleur), tache = M(opt.taches), creme = M('#fff3e2'), noir = M('#2a1c18', { vernis: 1, r: .2 });
  const body = new T.Group(); g.add(body);
  WD.mesh(WD.rbox(1.5, 1.25, 2.2, .55), poil, 0, 1.4, 0, body);                            // corps tout rond
  WD.mesh(WD.rbox(1.56, .8, .9, .36), tache, 0, 1.55, -.45, body);                          // tache sur le dos
  WD.mesh(new T.SphereGeometry(.5, 18, 12), creme, 0, 1.35, 1.0, body).scale.set(1, .85, .4);   // poitrail
  const legs = [];
  for (const [x, z] of [[.42, .65], [-.42, .65], [.42, -.65], [-.42, -.65]]) {
    const l = new T.Group(); l.position.set(x, 1.0, z); body.add(l);
    WD.mesh(WD.rbox(.5, .85, .5, .22), poil, 0, -.38, 0, l);
    WD.mesh(WD.rbox(.58, .3, .64, .14), creme, 0, -.82, .06, l);                            // patte blanche
    legs.push(l);
  }
  const head = new T.Group(); head.position.set(0, 2.05, .9); body.add(head);
  WD.mesh(WD.rbox(1.8, 1.5, 1.45, .6), poil, 0, .5, .2, head);                              // grosse tête
  WD.mesh(WD.rbox(1.0, .62, .55, .27), creme, 0, .12, .88, head);                           // museau
  WD.mesh(new T.SphereGeometry(.16, 14, 10), noir, 0, .36, 1.15, head).scale.set(1.35, .9, .8);   // truffe
  for (const s of [-1, 1]) {
    const m = WD.mesh(new T.TorusGeometry(.11, .03, 6, 14, Math.PI), noir, s * .11, .1, 1.155, head); m.rotation.z = Math.PI;   // bouche en ω
    WD.mesh(new T.SphereGeometry(.15, 12, 8), M('#ff8fa8', { r: .8, vernis: 0 }), s * .66, .32, .9, head).scale.set(1, .6, .3);   // joues
  }
  const yeux = WD.yeux(head, { x: 0, y: .72, z: .93, ecart: .74, taille: .25 });
  const oreilles = [];
  for (const s of [-1, 1]) {                                                                 // oreilles tombantes, pivot en haut
    const p = new T.Group(); p.position.set(s * .82, 1.0, .1); head.add(p);
    WD.mesh(WD.rbox(.34, 1.0, .72, .17), tache, 0, -.4, 0, p); oreilles.push([p, s]);
  }
  const tongue = WD.mesh(new T.SphereGeometry(.17, 14, 10), M('#ff6f86'), 0, -.08, 1.12, head); tongue.scale.set(1, 1.35, .45); tongue.rotation.x = .25; tongue.visible = !!opt.langue;
  WD.mesh(new T.TorusGeometry(.58, .1, 8, 22), M(opt.collier), 0, 1.95, .85, body).rotation.x = Math.PI / 2 - .4;
  WD.mesh(new T.CylinderGeometry(.15, .15, .06, 16), WD.mat('#ffd23a', { m: .5, r: .25, vernis: 1 }), 0, 1.66, 1.38, body).rotation.x = Math.PI / 2 - .3;   // médaille
  const tail = new T.Group(); tail.position.set(0, 1.85, -1.05); body.add(tail);
  WD.mesh(WD.rbox(.26, .8, .26, .13), poil, 0, .35, 0, tail); WD.mesh(new T.SphereGeometry(.17, 12, 8), tache, 0, .78, 0, tail);
  tail.rotation.x = -.6;
  g.userData = { body, legs, head, tail, tongue, yeux, oreilles, seed: (opt.couleur.length * 1.7 + opt.taille * 3) % 3 };
  return g;
}
// walk = phase de marche ; sit ; wag = vitesse de la queue (0 = immobile) ; yaw/pitch = tête ; paw 0..1 = lève la patte avant droite ; langue ; lift = saut ;
// regard [x, y] (pupilles -1..1) ; yeux 0..1 (fermés à 1). Il cligne des yeux tout seul.
export function anime(g, t, o = {}) {
  const u = g.userData; const { body, legs, head, tail } = u;
  body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); legs.forEach(l => l.rotation.set(0, 0, 0));
  body.scale.set(1, 1 + Math.sin(t * 2.4 + u.seed) * .015, 1);                            // respire
  if (o.walk !== undefined) { const s = Math.sin(o.walk) * .6; legs[0].rotation.x = s; legs[3].rotation.x = s; legs[1].rotation.x = -s; legs[2].rotation.x = -s; body.position.y = Math.abs(Math.cos(o.walk)) * .12; }
  if (o.sit) { body.rotation.x = -.45; body.position.set(0, -.22, -.2); legs[2].rotation.x = legs[3].rotation.x = -1.2; legs[0].rotation.x = legs[1].rotation.x = .45; }
  if (o.paw) legs[1].rotation.x = -1.3 * o.paw;
  head.rotation.set(o.pitch || 0, o.yaw || 0, Math.sin(t * 1.3 + u.seed) * .05); if (o.sit) head.rotation.x += .45;
  tail.rotation.set(-.6, 0, Math.sin(t * (o.wag ?? 8)) * ((o.wag ?? 8) > 0 ? .5 : 0));
  const ball = o.walk !== undefined ? Math.sin(o.walk * 2) * .12 : 0;                     // les oreilles ballottent
  for (const [p, s] of u.oreilles) p.rotation.set(0, 0, s * (.18 + Math.sin(t * 2.2 + u.seed) * .05 + ball));
  u.tongue.visible = !!o.langue;
  if (o.lift) body.position.y += o.lift;
  const bp = (t + u.seed) % 3.4, cl = bp < .16 ? Math.sin(bp / .16 * Math.PI) : 0;
  u.yeux.cligne(Math.max(cl, o.yeux ?? 0)); u.yeux.regarde(...(o.regard || [0, 0]));
}
