// Manique-poule : manique de cuisine jaune et brillante en forme de poule toute ronde (crête rouge, bec orange, grands yeux qui clignent, joues roses, petites ailes), à enfiler sur la main d'un personnage ; elle peut prendre feu (flamme comique) et finir un peu brûlée. Options : couleur, taille.
// Sur un personnage : perso.armR.children[1].add(Manique.build(WD)) (la main ; le bout de la main = la tête de la poule).
// Elle se lit le mieux bras levé sur le côté (pose armR: [0, -2.7]) : la crête en haut, le visage vers l'avant.
export const meta = { nom: 'manique-poule', options: { couleur: '#ffd23a', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'manique-poule';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const V = { vernis: .45, r: .5 };
  const jaune = WD.mat(opt.couleur, V), brule = WD.mat('#8a6a30', { r: .9 }), rouge = WD.mat('#e8302a', V), orange = WD.mat('#ff9a1a', V);
  const corps = WD.mesh(WD.rbox(1.2, 1.05, 1.2, .5), jaune, 0, .05, 0, s);
  const tete = WD.mesh(WD.rbox(1.06, .95, 1.1, .48), jaune, 0, -.8, .05, s);
  for (let k = 0; k < 3; k++) WD.mesh(new T.SphereGeometry(.17, 12, 10), rouge, 0, -1.32 - (k === 1) * .1, -.28 + k * .28, s).scale.set(.85, 1.15, 1);   // crête au bout
  const bec = WD.mesh(new T.ConeGeometry(.16, .36, 12), orange, 0, -.62, .7, s); bec.rotation.x = Math.PI / 2;
  WD.mesh(new T.SphereGeometry(.1, 10, 8), rouge, 0, -.42, .58, s).scale.set(.8, 1.3, .6);                         // barbillon
  for (const x of [-.36, .36]) WD.mesh(new T.SphereGeometry(.1, 10, 8), WD.mat('#ff8fa8', { r: .8 }), x, -.62, .58, s).scale.set(1, .6, .35);   // joues
  // les yeux tournés pour se lire crête en haut (main levée)
  const yeux = WD.yeux(s, { x: 0, y: -.9, z: .55, ecart: .44, taille: .17 }); yeux.rotation.z = Math.PI;
  for (const x of [-1, 1]) WD.mesh(new T.SphereGeometry(.3, 12, 10), jaune, x * .62, .1, 0, s).scale.set(.4, 1, .9);   // ailes
  for (let k = 0; k < 3; k++) WD.mesh(new T.SphereGeometry(.14, 10, 8), jaune, (k - 1) * .28, .72, -.45, s).scale.set(.9, 1.6, .7);   // plumes de la queue
  const taches = new T.Group(); s.add(taches);
  for (const [x, y, z] of [[.3, .2, .61], [-.35, -.2, .61], [.61, -.6, .1], [-.2, .45, -.61]]) WD.mesh(WD.rbox(.28, .24, .05, .08), WD.mat('#2a2018'), x, y, z, taches).lookAt(x * 10, y, z * 10);
  const feu = new T.Group(); feu.position.y = -1.2; s.add(feu);
  const fm = [WD.mat('#ff4a12', { e: '#ff3a0a', ei: 2 }), WD.mat('#ffb02a', { e: '#ffa01a', ei: 2.2 }), WD.mat('#fff2a0', { e: '#fff0a0', ei: 2.4 })];
  for (let k = 0; k < 7; k++) { const f = WD.mesh(new T.ConeGeometry(.32 - (k % 3) * .07, 1.1 - (k % 3) * .25, 7), fm[k % 3], Math.cos(k * 2.1) * .32, 0, Math.sin(k * 2.1) * .32, feu); f.castShadow = false; }
  g.userData = { s, corps, tete, jaune, brule, taches, feu, yeux };
  return g;
}
// feu 0..1 (flamme qui grandit), brulee 0..1 (roussie, taches noires) ; regard [x, y] ; elle cligne des yeux toute seule (yeux fermés à moitié une fois brûlée)
export function anime(g, t, o = {}) {
  const u = g.userData, f = o.feu ?? 0, b = o.brulee ?? 0;
  u.corps.material = u.tete.material = b > .5 ? u.brule : u.jaune; u.taches.visible = b > .2;
  u.feu.visible = f > 0; u.feu.scale.setScalar(Math.max(.01, f));
  // les flammes montent toujours vers le haut du monde, quelle que soit la main
  if (f > 0) { const q = u.feu.quaternion.clone(); u.feu.parent.getWorldQuaternion(q); u.feu.quaternion.copy(q.invert()); }
  u.feu.children.forEach((c, k) => { c.scale.set(1, .7 + .6 * Math.abs(Math.sin(t * 13 + k * 1.7)), 1); c.position.y = .3 + (k % 3) * .25; });
  const bp = (t + 2.1) % 2.9, cl = bp < .14 ? Math.sin(bp / .14 * Math.PI) : 0;
  u.yeux.cligne(Math.max(cl, b > .5 ? .5 : 0)); u.yeux.regarde(...(o.regard || [0, 0]));
}
