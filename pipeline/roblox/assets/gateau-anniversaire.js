// Gâteau d'anniversaire : gâteau rond à la crème (≈1,6 de large) sur une assiette, nappage rose qui coule, fraises, et une grosse bougie en chiffres (« 66 », « 67 »…) dont les flammes vacillent et s'éteignent quand on souffle. À tenir à deux mains ou poser sur une table, face vers +z. Options : texte (chiffres de la bougie), creme, nappage, taille.
export const meta = { nom: 'gateau-anniversaire', options: { texte: '66', creme: '#fff4e6', nappage: '#ff8fb8', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'gâteau'; const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  WD.mesh(new T.CylinderGeometry(1.15, 1.1, .1, 24), WD.mat('#ffffff', { vernis: .6 }), 0, .05, 0, s);
  WD.mesh(new T.CylinderGeometry(.85, .85, .7, 24), WD.mat(opt.creme, { vernis: .3 }), 0, .45, 0, s);
  WD.mesh(new T.CylinderGeometry(.9, .9, .16, 24), WD.mat(opt.nappage, { vernis: .6 }), 0, .82, 0, s);
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; WD.mesh(WD.rbox(.18, .3 + (k % 3) * .1, .12, .06), WD.mat(opt.nappage, { vernis: .6 }), Math.cos(a) * .86, .66 - (k % 3) * .05, Math.sin(a) * .86, s).rotation.y = -a; }
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + .3; WD.mesh(new T.SphereGeometry(.13, 10, 8), WD.mat('#ff3a4a', { vernis: .7 }), Math.cos(a) * .62, .95, Math.sin(a) * .62, s); }
  // bougie en chiffres : texte en relief (deux faces) + mèches et flammes
  const c = document.createElement('canvas'); c.width = 256; c.height = 192; const x = c.getContext('2d');
  x.font = '170px "Archivo Black"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 18; x.strokeStyle = '#ffffff'; x.strokeText(opt.texte, 128, 100);
  const gr = x.createLinearGradient(0, 30, 0, 170); gr.addColorStop(0, '#7ad0ff'); gr.addColorStop(1, '#2f7fe8'); x.fillStyle = gr; x.fillText(opt.texte, 128, 100);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const bm = new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .4, side: T.DoubleSide, roughness: .4 });
  const bg = new T.Mesh(new T.PlaneGeometry(1.2, .9), bm); bg.position.set(0, 1.35, .1); s.add(bg);
  const flammes = [];
  for (const fx of [-.27, .27]) {
    WD.mesh(WD.rbox(.03, .14, .03, .01), WD.mat('#333'), fx, 1.86, .1, s);
    const f = new T.Mesh(new T.SphereGeometry(.09, 10, 8), new T.MeshStandardMaterial({ color: '#ffcc33', emissive: '#ffaa00', emissiveIntensity: 2.5 })); f.geometry.scale(1, 1.8, 1); f.position.set(fx, 2.04, .1); s.add(f); flammes.push(f);
  }
  g.userData = { flammes };
  return g;
}
// o.souffle 0..1 : les flammes se couchent puis s'éteignent (≥ 1)
export function anime(g, t, o = {}) {
  const k = o.souffle || 0;
  g.userData.flammes.forEach((f, i) => { f.visible = k < 1; f.rotation.z = -k * 1.2 + Math.sin(t * 13 + i) * .12; f.scale.setScalar((1 - k * .6) * (1 + Math.sin(t * 17 + i * 2) * .1)); });
}
