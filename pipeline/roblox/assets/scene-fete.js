// Scène de fête : estrade en bois (≈9 × 12, dessus à y=1,6) avec jupe rayée, marches sur le côté (+x), deux mâts à l'arrière qui portent une grande banderole et des fanions, face vers +z (le public est devant). Options : texte, largeur, profondeur, jupe (deux couleurs), banderole (fond, encre), mats (hauteur des mâts).
export const meta = { nom: 'scene-fete', options: { texte: 'FÊTE DES PASSIONS', largeur: 12, profondeur: 9, jupe: ['#e8312a', '#ffffff'], banderole: ['#ffd21f', '#c0303a'], mats: 13.5 } };
export const HAUT = 1.6;
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'scène'; const L = opt.largeur, P = opt.profondeur;
  WD.mesh(WD.rbox(L, .3, P, .08), WD.mat('#b98a5a'), 0, HAUT - .15, 0, g);
  for (let k = 0; k < L; k++) WD.mesh(WD.rbox(1, HAUT - .3, .2, .03), WD.mat(opt.jupe[k % 2]), -L / 2 + .5 + k, (HAUT - .3) / 2, P / 2 - .1, g);
  for (const sx of [-1, 1]) WD.mesh(WD.rbox(.2, HAUT - .3, P, .03), WD.mat(opt.jupe[0]), sx * (L / 2 - .1), (HAUT - .3) / 2, 0, g);
  WD.mesh(WD.rbox(.2, HAUT - .3, L, .03), WD.mat(opt.jupe[0]), 0, (HAUT - .3) / 2, -P / 2 + .1, g).rotation.y = Math.PI / 2;
  for (let k = 0; k < 3; k++) WD.mesh(WD.rbox(1.2, (k + 1) * HAUT / 3.4, 3, .05), WD.mat('#a0784e'), L / 2 + 1.8 - k * 1.2 + .6, (k + 1) * HAUT / 6.8, P / 2 - 2.2, g);
  // mâts + banderole
  const mh = opt.mats; for (const sx of [-1, 1]) WD.mesh(new T.CylinderGeometry(.22, .26, mh, 10), WD.mat('#ffffff'), sx * (L / 2 - .3), mh / 2, -P / 2 + .3, g);
  const bw = L - .8, bh = 2.2; const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * bh / bw); const x = c.getContext('2d');
  x.fillStyle = opt.banderole[0]; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = opt.banderole[1]; x.lineWidth = 14; x.strokeRect(10, 10, c.width - 20, c.height - 20);
  x.fillStyle = opt.banderole[1]; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = c.height * .62; x.font = `${s}px "Archivo Black"`;
  while (x.measureText(opt.texte).width > c.width * .9) { s -= 3; x.font = `${s}px "Archivo Black"`; } x.fillText(opt.texte, c.width / 2, c.height / 2 + 4);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const ban = new T.Mesh(new T.BoxGeometry(bw, bh, .1), [WD.mat(opt.banderole[0]), WD.mat(opt.banderole[0]), WD.mat(opt.banderole[0]), WD.mat(opt.banderole[0]), new T.MeshStandardMaterial({ map: tex, roughness: .8 }), WD.mat(opt.banderole[0])]);
  ban.position.set(0, mh - 1.6, -P / 2 + .3); ban.castShadow = true; g.add(ban);
  g.userData = { dessus: HAUT };
  return g;
}
