// Mouette : oiseau de mer tout rond et brillant (≈2 d'envergure), grosse tête blanche, grands yeux qui clignent, joues roses, bec jaune, ailes grises à bout noir ; elle bat des ailes en vol ou se pose (ailes repliées, pattes orange). Options : taille, aile (couleur).
export const meta = { nom: 'mouette', options: { taille: 1, aile: '#b8c0cc' } };
// bec vers +z ; posée, le bas des pattes est à y ≈ -0,25 (comme le bas du corps de l'ancienne mouette)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'mouette'; g.scale.setScalar(opt.taille);
  const V = { vernis: .6, r: .4 }, w = WD.mat('#ffffff', V), gris = WD.mat(opt.aile, V), noir = WD.mat('#2a2a2e', V), jaune = WD.mat('#ffc21f', V);
  const corps = new T.Group(); corps.position.y = .33; g.add(corps);
  WD.mesh(new T.SphereGeometry(.4, 20, 14), w, 0, 0, 0, corps).scale.set(1, .92, 1.35);
  WD.mesh(new T.SphereGeometry(.36, 20, 14), w, 0, .36, .38, corps);                      // grosse tête
  const bec = WD.mesh(new T.ConeGeometry(.1, .34, 12), jaune, 0, .27, .82, corps); bec.rotation.x = Math.PI / 2;
  WD.mesh(new T.SphereGeometry(.035, 8, 6), WD.mat('#ff3a2a'), 0, .22, .9, corps);         // point rouge du bec
  for (const s of [-1, 1]) WD.mesh(new T.SphereGeometry(.07, 10, 8), WD.mat('#ff9ab0', { r: .8 }), s * .25, .26, .66, corps).scale.set(1, .6, .4);   // joues
  const yeux = WD.yeux(corps, { x: 0, y: .44, z: .68, ecart: .32, taille: .12 });
  const queue = WD.mesh(WD.rbox(.36, .1, .42, .05), gris, 0, .06, -.62, corps); queue.rotation.x = -.25;
  const pattes = new T.Group(); corps.add(pattes);
  for (const s of [-1, 1]) { WD.mesh(WD.rbox(.07, .26, .07, .03), WD.mat('#ff9a3a', V), s * .14, -.42, .02, pattes); WD.mesh(WD.rbox(.2, .05, .24, .02), WD.mat('#ff9a3a', V), s * .14, -.56, .08, pattes); }
  const ailes = [];
  for (const s of [-1, 1]) {
    const p = new T.Group(); p.position.set(s * .3, .1, 0); corps.add(p);
    WD.mesh(new T.SphereGeometry(.5, 16, 10), gris, s * .55, 0, 0, p).scale.set(1.1, .16, .52);
    WD.mesh(new T.SphereGeometry(.24, 12, 8), noir, s * 1.08, 0, -.04, p).scale.set(1, .2, .9);
    ailes.push([p, s]);
  }
  g.userData = { corps, ailes, yeux, pattes };
  return g;
}
// pose : posée (ailes repliées, pattes) ; sinon vol (vitesse = battements) ; regard [x, y] ; elle cligne des yeux toute seule
export function anime(g, t, o = {}) {
  const u = g.userData, f = o.pose ? 0 : Math.sin(t * (o.vitesse || 12)) * .7;
  for (const [p, s] of u.ailes) { p.rotation.set(0, o.pose ? s * 1.2 : 0, o.pose ? -s * .25 : s * f); p.scale.set(o.pose ? .5 : 1, 1, 1); }   // repliées le long du dos
  u.corps.position.y = .33 - (o.pose ? 0 : f * .05); u.pattes.visible = !!o.pose;
  const bp = (t + 1.3) % 3.2, cl = bp < .14 ? Math.sin(bp / .14 * Math.PI) : 0;
  u.yeux.cligne(cl); u.yeux.regarde(...(o.regard || [0, 0]));
}
