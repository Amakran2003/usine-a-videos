// Chapelle du désert : petite chapelle en terre crème (≈9 de large, 10 de profondeur, clocher ≈15 de haut) avec porte en bois, fenêtre ronde, clocher ouvert où pend une cloche (on peut la retirer), et devant elle une arche de mariage en deux cactus fleuris avec une banderole dont on change le texte (un mot peut être barré en rouge). Face vers +z. Options : mur, toit, bois, arche (true/false), banderole (texte ou null), cloche (true/false).
export const meta = { nom: 'chapelle', options: { mur: '#f6e2c4', toit: '#c98b5a', bois: '#6a3f22', arche: true, banderole: 'MARIAGE N°11', cloche: true } };
const cache = {};
function texBanderole(WD, texte, barre, nouveau) {
  const k = [texte, barre, nouveau].join('|'); if (cache[k]) return cache[k];
  const T = WD.THREE, c = document.createElement('canvas'); c.width = 1024; c.height = 220; const x = c.getContext('2d');
  x.fillStyle = '#fff4e6'; x.fillRect(0, 0, 1024, 220); x.strokeStyle = '#ff7ab8'; x.lineWidth = 16; x.strokeRect(8, 8, 1008, 204);
  x.fillStyle = '#c0306a'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 140; x.font = `${s}px "Archivo Black"`;
  while (x.measureText(texte).width > 900) { s -= 4; x.font = `${s}px "Archivo Black"`; }
  x.fillText(texte, 512, 118);
  if (barre) {                                       // barre le dernier mot (le numéro) et écrit le nouveau au-dessus, au feutre
    const w = x.measureText(texte).width, mot = texte.split(' ').pop(), wm = x.measureText(mot).width, x1 = 512 + w / 2 - wm, x2 = 512 + w / 2;
    x.strokeStyle = '#e8222a'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.moveTo(x1 - 6, 150); x.lineTo(x2 + 6, 80); x.moveTo(x1 - 6, 80); x.lineTo(x2 + 6, 150); x.stroke();
    if (nouveau) { x.save(); x.translate((x1 + x2) / 2 + 10, 110); x.rotate(-.12); x.fillStyle = '#1a1a22'; x.font = '150px "Archivo Black"'; x.lineWidth = 14; x.strokeStyle = '#fff4e6'; x.strokeText(nouveau, 0, 0); x.fillText(nouveau, 0, 0); x.restore(); }
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return (cache[k] = t);
}
// userData.arche : centre de l'arche (où se tiennent les mariés), userData.cloche : point où accrocher une cloche (asset « cloche »).
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'chapelle';
  const mur = WD.mat(opt.mur, { r: .85 }), toit = WD.mat(opt.toit, { r: .7 }), bois = WD.mat(opt.bois, { r: .6 });
  WD.mesh(WD.rbox(9, 8, 10, .5), mur, 0, 4, 0, g);
  const sh = new T.Shape(); sh.moveTo(-5, 0); sh.lineTo(5, 0); sh.lineTo(0, 3.2); sh.lineTo(-5, 0);
  const rg = new T.ExtrudeGeometry(sh, { depth: 10.6, bevelEnabled: false }); rg.translate(0, 0, -5.3); WD.mesh(rg, toit, 0, 8, 0, g);
  // clocher sur l'avant
  WD.mesh(WD.rbox(3.6, 4.2, 3.6, .4), mur, 0, 9.8, 3.4, g);
  for (const [sx, sz] of [[-1.5, 1.9], [1.5, 1.9], [-1.5, 4.9], [1.5, 4.9]]) WD.mesh(WD.rbox(.6, 3.2, .6, .2), mur, sx, 13.4, sz, g);
  WD.mesh(WD.rbox(4, .5, 4, .2), mur, 0, 15.1, 3.4, g); WD.mesh(new T.ConeGeometry(2.6, 2.4, 4), toit, 0, 16.5, 3.4, g).rotation.y = Math.PI / 4;
  // porte, fenêtre ronde, marches
  WD.mesh(WD.rbox(2.6, 4.6, .3, .14), bois, 0, 2.3, 5.05, g);
  WD.mesh(WD.rbox(.1, 3.8, .1, .03), WD.mat('#3a2010'), 0, 2, 5.22, g);
  const rosace = WD.mesh(new T.CylinderGeometry(.9, .9, .2, 20), WD.mat('#5ab0e8', { e: '#ffd28a', ei: .25 }), 0, 6.6, 5.05, g); rosace.rotation.x = Math.PI / 2;
  WD.mesh(WD.rbox(4.4, .4, 1.4, .1), WD.mat('#d9b98a'), 0, .2, 5.6, g);
  // arche de cactus fleuris et banderole
  const ua = { arche: [0, 0, 9], cloche: [0, 14.6, 3.4] };
  if (opt.arche) {
    const vert = WD.mat('#4f9a4a', { vernis: .4, r: .5 }), a = new T.Group(); a.name = 'arche'; a.position.set(...ua.arche); g.add(a);
    for (const sx of [-1, 1]) { WD.mesh(WD.rbox(1.1, 6, 1.1, .5), vert, sx * 2.9, 3, 0, a); WD.mesh(WD.rbox(.7, 1.6, .7, .3), vert, sx * 3.6, 3.4, 0, a); }
    const arc = WD.mesh(new T.TorusGeometry(2.9, .45, 10, 24, Math.PI), vert, 0, 6, 0, a);
    const fl = ['#ff7ab8', '#ffffff', '#ffd23a', '#ff5a7a'];
    for (let k = 0; k <= 10; k++) { const an = k / 10 * Math.PI; WD.mesh(new T.SphereGeometry(.32, 10, 8), WD.mat(fl[k % 4], { vernis: .5 }), Math.cos(an) * 2.9, 6 + Math.sin(an) * 2.9, .35, a); }
    if (opt.banderole) {
      const m = new T.MeshStandardMaterial({ map: texBanderole(WD, opt.banderole, false), roughness: .7 });
      const b = new T.Mesh(new T.BoxGeometry(5.2, 1.1, .08), [WD.mat('#fff4e6'), WD.mat('#fff4e6'), WD.mat('#fff4e6'), WD.mat('#fff4e6'), m, WD.mat('#fff4e6')]);
      b.position.set(0, 7.1, .5); b.rotation.z = .02; a.add(b); ua.banderole = b; ua.texte = opt.banderole;
    }
  }
  g.userData = ua;
  return g;
}
// change la banderole : barre = le numéro est barré, nouveau = ce qu'on écrit à sa place
export function banderole(WD, g, texte, barre = false, nouveau = null) {
  const b = g.userData.banderole; if (!b) return; const tex = texBanderole(WD, texte ?? g.userData.texte, barre, nouveau);
  if (b.material[4].map !== tex) { b.material[4].map = tex; b.material[4].needsUpdate = true; }
}
