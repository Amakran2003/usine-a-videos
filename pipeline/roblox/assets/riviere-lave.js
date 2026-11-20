// Rivière de lave : long canal de lave brillante qui coule (le long de l'axe x), bordé de roche sombre, avec des bulles qui gonflent et éclatent ; en option des pierres plates pour la traverser à sauts. Plat (≈0,5 de haut) : on marche sur les bords. Options : longueur, largeur, lave, roche, pierres ([[x, z], …] en coordonnées locales), graine.
export const meta = { nom: 'riviere-lave', options: { longueur: 60, largeur: 6, lave: '#ff5a14', roche: '#2e2424', pierres: [], graine: 7 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'rivière de lave';
  const L = opt.longueur, Wd = opt.largeur, r = WD.rng(opt.graine);
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = opt.lave; x.fillRect(0, 0, 256, 64);
  for (let k = 0; k < 40; k++) { x.fillStyle = k % 3 ? '#ffb03a' : '#c8280a'; x.globalAlpha = .55; x.beginPath(); x.ellipse(r() * 256, r() * 64, 8 + r() * 26, 2 + r() * 4, 0, 0, 7); x.fill(); }
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(L / 12, 1); tex.colorSpace = T.SRGBColorSpace;
  const lave = new T.Mesh(new T.BoxGeometry(L, .2, Wd), new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 1.1, roughness: .5 }));
  lave.position.y = .05; lave.receiveShadow = true; g.add(lave);
  const roche = WD.mat(opt.roche, { r: .95 });
  for (const s of [-1, 1]) {
    WD.mesh(WD.rbox(L + 1, .45, 1.2, .18), roche, 0, .22, s * (Wd / 2 + .55), g);
    for (let k = 0; k < L / 4; k++) WD.mesh(WD.rbox(1.2 + r() * 1.6, .5, .9 + r() * .5, .3), roche, -L / 2 + 2 + k * 4 + r() * 2, .25, s * (Wd / 2 + .6 + r() * .4), g);
  }
  const pierres = opt.pierres.map(([px, pz], k) => { const m = WD.mesh(WD.rbox(2, .5, 1.8, .3), WD.mat('#4a3c3a', { r: .9 }), px, .25, pz, g); m.rotation.y = (r() - .5) * .5; return m; });
  const bulleM = WD.mat('#ffd04a', { e: '#ffb02a', ei: 2 }); const bulles = [];
  for (let k = 0; k < Math.round(L / 3); k++) { const b = WD.mesh(new T.SphereGeometry(.4, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), bulleM, (r() - .5) * (L - 2), .1, (r() - .5) * (Wd - 1.5), g); b.castShadow = false; bulles.push([b, r() * 3]); }
  g.userData = { tex, bulles, pierres, opt };
  return g;
}
export function anime(g, t) {
  const u = g.userData; u.tex.offset.x = -t * .04;
  u.bulles.forEach(([b, ph]) => { const k = ((t * .8 + ph) % 1.6) / 1.6; b.scale.setScalar(k < .85 ? .3 + k * .94 : 0); });   // reste plate (< 0,6 de haut)
}
