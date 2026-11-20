// Transat : chaise longue de plage en bois avec toile à rayures, inclinée ; allonger() y couche un personnage (pieds vers +z, tête vers -z, visage vers le ciel). Options : rayures (deux couleurs), bois, angle (inclinaison en radians depuis l'horizontale), longueur.
export const meta = { nom: 'transat', options: { rayures: ['#ff5a5f', '#ffffff'], bois: '#c08a5a', angle: .4, longueur: 6.4 } };
// origine au pied du transat ; il monte vers -z
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'transat';
  const bois = WD.mat(opt.bois, { vernis: .5, r: .4 }), a = opt.angle, L = opt.longueur;
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
  for (let k = 0; k < 8; k++) { x.fillStyle = opt.rayures[k % 2]; x.fillRect(0, k * 32, 64, 32); }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const toile = new T.MeshStandardMaterial({ map: tex, roughness: .8 });
  const S = new T.Vector3(0, .45, .8), d = new T.Vector3(0, Math.sin(a), -Math.cos(a)), mid = S.clone().addScaledVector(d, L / 2);
  const pl = new T.Mesh(new T.BoxGeometry(2.1, .14, L), toile); pl.position.copy(mid); pl.rotation.x = a; pl.castShadow = pl.receiveShadow = true; g.add(pl);
  for (const s of [-1, 1]) {
    const b = WD.mesh(WD.rbox(.18, .2, L + .2, .05), bois, s * 1.1, mid.y - .05, mid.z, g); b.rotation.x = a;
    WD.mesh(WD.rbox(.16, .5, .16, .04), bois, s * 1.05, .25, S.z - .2, g);
    const hb = S.y + Math.sin(a) * L * .8; WD.mesh(WD.rbox(.16, hb, .16, .04), bois, s * 1.05, hb / 2, S.z - Math.cos(a) * L * .8, g);
  }
  g.userData = { a, S, d, n: new T.Vector3(0, Math.cos(a), Math.sin(a)) };
  return g;
}
// couche le personnage c sur le transat g (déjà placé) ; à appeler après WD.pose (la pose des bras reste) ;
// la grosse tête est un peu relevée (menton vers la poitrine), sinon elle s'enfonce dans la toile
export function allonger(WD, c, g) {
  const u = g.userData; g.updateMatrixWorld(true);
  const p = u.S.clone().addScaledVector(u.d, .1).addScaledVector(u.n, .65).applyMatrix4(g.matrixWorld);   // dos du buste (demi-épaisseur .58) posé sur la toile
  c.root.position.copy(p); c.root.rotation.order = 'YXZ'; c.root.rotation.set(u.a - Math.PI / 2, g.rotation.y, 0);
  c.head.rotation.x = Math.max(c.head.rotation.x, .5);
  c.root.visible = true;
}
