// Coffre aux pièces : gros coffre au trésor ouvert (≈5 de haut) qui déborde de pièces d'or, avec des pièces tombées autour. Options : bois, ferrures, taille, pieces (nombre).
export const meta = { nom: 'coffre-pieces', options: { bois: '#8a4f24', ferrures: '#f2b821', taille: 1, pieces: 90 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.scale.setScalar(opt.taille);
  const gold = WD.mat(opt.ferrures, { m: .6, r: .3 }), wood = WD.mat(opt.bois);
  WD.mesh(WD.rbox(5, 2.6, 3.4, .2), wood, 0, 1.3, 0, g);
  for (const x of [-2.1, 0, 2.1]) WD.mesh(WD.rbox(.4, 2.7, 3.5, .08), gold, x, 1.3, 0, g);
  const lid = new T.Group(); lid.position.set(0, 2.6, -1.7); lid.rotation.x = -1.15; g.add(lid);
  WD.mesh(WD.rbox(5, .9, 3.4, .35), wood, 0, .45, 1.7, lid); for (const x of [-2.1, 2.1]) WD.mesh(WD.rbox(.4, .95, 3.5, .1), gold, x, .45, 1.7, lid);
  WD.mesh(WD.rbox(.7, .8, .2, .08), gold, 0, 1.6, 1.75, g);
  // tas de pièces
  WD.mesh(new T.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), WD.mat('#ffcc2a', { m: .6, r: .28 }), 0, 2.45, 0, g).scale.set(2.3, .9, 1.5);
  const r = WD.rng(17); const coin = new T.CylinderGeometry(.32, .32, .1, 14); const cm = WD.mat('#ffd23a', { m: .7, r: .25, e: '#ffb000', ei: .15 });
  const im = new T.InstancedMesh(coin, cm, opt.pieces); const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  for (let k = 0; k < opt.pieces; k++) {
    let x, y, z; if (k < opt.pieces * .55) { x = (r() - .5) * 4.4; z = (r() - .5) * 2.8; y = 2.6 + (1 - Math.min(1, Math.hypot(x / 2.3, z / 1.5))) * .9 + r() * .2; }
    else { const a = r() * Math.PI * 2, d = 2.4 + r() * 2.6; x = Math.cos(a) * d * 1.1; z = Math.sin(a) * d * .9 + .8; y = .06 + r() * .1; }
    e.set((r() - .5) * 1.2, r() * 3, (r() - .5) * 1.2); q.setFromEuler(e); m4.compose(new T.Vector3(x, y, z), q, new T.Vector3(1, 1, 1)); im.setMatrixAt(k, m4);
  }
  im.castShadow = true; g.add(im);
  return g;
}
