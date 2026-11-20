// Panneau en bois : planche peinte clouée sur un piquet (≈3,4 de haut), avec un court texte en grosses lettres (ou plusieurs lignes), face vers +z ; le texte peut être barré d'une grande croix rouge (interdit). Options : texte, lignes (liste de lignes, chacune texte ou [texte, couleur]), bois, encre, largeur, piquet (true/false : sans piquet, à clouer sur un mur), barre (true/false).
export const meta = { nom: 'panneau-bois', options: { texte: 'OS CASSÉ = 0 €', lignes: null, bois: '#c8925a', encre: '#3a2010', largeur: 4, piquet: true, barre: false } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'panneau'; const L = opt.largeur, H = L * .42;
  const y = opt.piquet ? 2.6 : 0;
  if (opt.piquet) WD.mesh(WD.rbox(.3, 3.2, .3, .06), WD.mat('#7a4a28'), 0, 1.6, -.2, g);
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * H / L); const x = c.getContext('2d');
  x.fillStyle = opt.bois; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = 'rgba(80,40,10,.25)'; x.lineWidth = 4;
  for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(0, k * c.height / 4); x.lineTo(c.width, k * c.height / 4 + 6); x.stroke(); }
  x.fillStyle = opt.encre; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (opt.lignes && opt.lignes.length) {           // plusieurs lignes : [texte, couleur?] ou texte
    const n = opt.lignes.length, lh = c.height * .84 / n;
    opt.lignes.forEach((l, k) => { const [tx, col] = Array.isArray(l) ? l : [l]; let s = lh * .78; x.font = `${s}px "Archivo Black"`; while (x.measureText(tx).width > c.width * .88) { s -= 2; x.font = `${s}px "Archivo Black"`; } x.fillStyle = col || opt.encre; x.fillText(tx, c.width / 2, c.height * .08 + lh * (k + .5) + 3); });
  } else {
    let s = c.height * .5; x.font = `${s}px "Archivo Black"`;
    while (x.measureText(opt.texte).width > c.width * .88) { s -= 3; x.font = `${s}px "Archivo Black"`; }
    x.fillText(opt.texte, c.width / 2, c.height / 2 + 4);
  }
  if (opt.barre) { x.strokeStyle = 'rgba(232,34,42,.85)'; x.lineWidth = c.height * .07; x.lineCap = 'round'; const m = c.height * .14; x.beginPath(); x.moveTo(c.width * .2, m); x.lineTo(c.width * .8, c.height - m); x.moveTo(c.width * .8, m); x.lineTo(c.width * .2, c.height - m); x.stroke(); }
  for (const [px, py] of [[16, 16], [c.width - 16, 16], [16, c.height - 16], [c.width - 16, c.height - 16]]) { x.fillStyle = '#555'; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill(); }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const b = WD.mat(opt.bois); WD.mesh(new T.BoxGeometry(L, H, .2), [b, b, b, b, new T.MeshStandardMaterial({ map: tex, roughness: .8 }), b], 0, y, 0, g);
  return g;
}
