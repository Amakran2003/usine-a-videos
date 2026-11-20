// Bouteille de sirop : petite bouteille en verre (≈1,3 de haut) pleine de sirop rouge grenadine qui brille, étiquette « SIROP », bouchon, et une longue paille rayée pour boire, à tenir dans une main. Options : sirop (couleur), niveau (0..1), paille (true/false), etiquette (texte), taille.
export const meta = { nom: 'bouteille-sirop', options: { sirop: '#e8203a', niveau: .8, paille: true, etiquette: 'SIROP', taille: 1 } };
// Le fond de la bouteille est à l'origine, goulot vers +y.
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'bouteille de sirop';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const verre = WD.mat('#e8f6ff', { r: .05, t: true, o: .35, vernis: 1 });
  WD.mesh(new T.CylinderGeometry(.36, .38, .9, 20), verre, 0, .45, 0, s);
  WD.mesh(new T.CylinderGeometry(.14, .34, .3, 20), verre, 0, 1.05, 0, s);
  WD.mesh(new T.CylinderGeometry(.13, .13, .25, 14), verre, 0, 1.3, 0, s);
  const h = .86 * opt.niveau; WD.mesh(new T.CylinderGeometry(.32, .34, h, 20), WD.mat(opt.sirop, { e: opt.sirop, ei: .25, vernis: .9, r: .2 }), 0, .03 + h / 2, 0, s);
  // étiquette
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#fff6dc'; x.fillRect(0, 0, 256, 96);
  x.fillStyle = '#c0102a'; x.font = '56px "Archivo Black"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(opt.etiquette, 128, 52);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const et = new T.Mesh(new T.CylinderGeometry(.385, .395, .36, 20, 1, true, -Math.PI / 2 - .9, 1.8), new T.MeshStandardMaterial({ map: tex, roughness: .7 })); et.position.y = .45; s.add(et);
  if (opt.paille) {
    const p = new T.Group(); p.position.set(.04, .3, 0); p.rotation.z = -.12; s.add(p);
    for (let k = 0; k < 7; k++) WD.mesh(new T.CylinderGeometry(.045, .045, .26, 8), WD.mat(k % 2 ? '#ffffff' : '#ff3a5a', { vernis: .5 }), 0, .13 + k * .26, 0, p);
    const coude = new T.Group(); coude.position.y = 1.82; p.add(coude); coude.rotation.z = .9;
    WD.mesh(new T.CylinderGeometry(.045, .045, .4, 8), WD.mat('#ff3a5a', { vernis: .5 }), 0, .2, 0, coude);
  }
  return g;
}
