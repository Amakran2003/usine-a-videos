// Cuisine : décor de cuisine de maison en terre ouvert vers +z (sol en tomettes, trois murs crème ≈6,5 de haut, ≈14 × 11), avec une fenêtre au fond, un fourneau et sa poêle, une étagère à bocaux, une grande table et trois chaises à la hauteur d'un personnage assis (userData.chaises), et un bol de céréales. Le mur de droite s'arrête à mi-chemin : on entre par là. Options : mur, sol, bois, nappe.
export const meta = { nom: 'cuisine', options: { mur: '#f2dcc0', sol: '#c8693a', bois: '#a8693a', nappe: '#ff8a8a' } };
// Repère : le centre du sol est à l'origine, fond à z = -6, ouverture vers +z (z = 4,5). Table au centre (dessus à y = 3,0) en (0, -1).
// userData.chaises : [x, z, angle] des trois chaises (pose sit, personnage posé à y = 0) : au fond face à +z, à gauche face à +x, à droite face à -x.
// userData.bol : position du bol devant la chaise du fond ; userData.table : position du centre de la table.
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'cuisine';
  const mur = WD.mat(opt.mur, { r: .9 }), bois = WD.mat(opt.bois, { vernis: .3, r: .55 }), fonce = WD.mat('#6a3f22', { r: .6 });
  // sol en tomettes
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = opt.sol; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(255,230,200,.55)'; x.lineWidth = 5; for (let k = 0; k <= 256; k += 64) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, 256); x.moveTo(0, k); x.lineTo(256, k); x.stroke(); }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(4, 3);
  const sol = new T.Mesh(new T.BoxGeometry(14, .2, 11), new T.MeshStandardMaterial({ map: tex, roughness: .8 })); sol.position.set(0, .1, -.75); sol.receiveShadow = true; g.add(sol);
  // murs : fond, gauche, droite (moitié du fond)
  WD.mesh(WD.rbox(14.4, 6.5, .5, .1), mur, 0, 3.25, -6.25, g);
  WD.mesh(WD.rbox(.5, 6.5, 11, .1), mur, -7.2, 3.25, -.75, g);
  WD.mesh(WD.rbox(.5, 6.5, 6, .1), mur, 7.2, 3.25, -3.25, g);
  for (const [w, h, d, px, pz] of [[14.4, .4, .6, 0, -6.1], [.6, .4, 11, -7.1, -.75], [.6, .4, 6, 7.1, -3.25]]) WD.mesh(WD.rbox(w, h, d, .1), WD.mat('#c9a06a'), px, 6.6, pz, g);
  // fenêtre au fond (ciel du matin)
  WD.mesh(WD.rbox(3.2, 2.6, .3, .1), fonce, 3.4, 4.1, -5.95, g); WD.mesh(new T.BoxGeometry(2.7, 2.1, .1), WD.mat('#9fd4ff', { e: '#ffe6b0', ei: .45 }), 3.4, 4.1, -5.8, g);
  WD.mesh(WD.rbox(.12, 2.1, .14, .03), fonce, 3.4, 4.1, -5.75, g); WD.mesh(WD.rbox(2.7, .12, .14, .03), fonce, 3.4, 4.1, -5.75, g);
  WD.mesh(new T.SphereGeometry(.35, 12, 10), WD.mat('#ff7ab8'), 2.4, 3.05, -5.6, g); WD.mesh(WD.rbox(.7, .5, .5, .12), WD.mat('#c8693a'), 2.4, 2.75, -5.6, g);
  // fourneau, poêle et cheminée
  WD.mesh(WD.rbox(3, 2.6, 2, .2), WD.mat('#3a3a44', { m: .4, r: .4 }), -5.2, 1.3, -4.8, g);
  WD.mesh(WD.rbox(1.4, .8, .5, .1), WD.mat('#ff8a3a', { e: '#ff6a1a', ei: .9 }), -5.2, .9, -3.78, g);
  WD.mesh(new T.CylinderGeometry(.6, .5, .15, 18), WD.mat('#2a2a30', { m: .5 }), -4.6, 2.7, -4.8, g);
  WD.mesh(WD.rbox(1.6, 3.6, 1.4, .2), mur, -5.2, 4.8, -5.3, g);
  // étagère à bocaux
  WD.mesh(WD.rbox(3.6, .2, .9, .05), bois, -1.6, 4.6, -5.6, g);
  ['#ffd23a', '#e8203a', '#7ad05a', '#ff8a3a', '#e8203a'].forEach((col, k) => { WD.mesh(new T.CylinderGeometry(.25, .25, .6, 12), WD.mat(col, { vernis: .6, r: .3 }), -3 + k * .7, 5.0, -5.6, g); WD.mesh(new T.CylinderGeometry(.27, .27, .1, 12), WD.mat('#d8d8de', { m: .5 }), -3 + k * .7, 5.35, -5.6, g); });
  // table et nappe
  WD.mesh(WD.rbox(5, .3, 3.4, .1), bois, 0, 2.85, -1, g); WD.mesh(WD.rbox(5.1, .05, 3.5, .02), WD.mat(opt.nappe, { r: .8 }), 0, 3.02, -1, g);
  for (const sx of [-2.2, 2.2]) for (const sz of [-2.4, .4]) WD.mesh(WD.rbox(.3, 2.7, .3, .08), fonce, sx, 1.35, sz, g);
  // chaises
  const chaises = [[0, -4.1, 0], [-4.1, -1, Math.PI / 2], [4.1, -1, -Math.PI / 2]];
  for (const [cx, cz, ry] of chaises) {
    const ch = new T.Group(); ch.position.set(cx, 0, cz); ch.rotation.y = ry; g.add(ch);
    WD.mesh(WD.rbox(1.8, .25, 1.6, .08), bois, 0, 1.485, -.1, ch); WD.mesh(WD.rbox(1.8, 2.2, .2, .08), bois, 0, 2.6, -.95, ch);
    for (const sx of [-.75, .75]) for (const sz of [-.8, .6]) WD.mesh(WD.rbox(.16, 1.4, .16, .05), fonce, sx, .7, sz, ch);
  }
  // bol de céréales devant la chaise du fond
  const bol = new T.Group(); bol.position.set(0, 3.05, -2.1); g.add(bol);
  WD.mesh(new T.CylinderGeometry(.55, .35, .45, 16), WD.mat('#4aa3df', { vernis: .6 }), 0, .22, 0, bol);
  for (let k = 0; k < 9; k++) WD.mesh(new T.SphereGeometry(.12, 8, 6), WD.mat('#f0b040'), Math.cos(k * 2.4) * .3 * (k % 3) / 2, .45, Math.sin(k * 2.4) * .3 * (k % 3) / 2, bol);
  g.userData = { chaises, bol: [0, 3.05, -2.1], table: [0, 3.0, -1] };
  return g;
}
