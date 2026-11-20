// Tableau noir : tableau d'école vert foncé sur deux pieds (≈5 de haut, 6 de large) avec une opération écrite à la craie et un rebord avec des craies, face vers +z, pour faire classe dehors. Options : texte, couleur, cadre, largeur, etoiles (true : constellations à la craie jaune par-dessus).
export const meta = { nom: 'tableau-noir', options: { texte: '7 x 8 = 56', couleur: '#24473a', cadre: '#8a5a32', largeur: 6 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'tableau noir'; const L = opt.largeur;
  const bois = WD.mat(opt.cadre);
  for (const s of [-1, 1]) WD.mesh(WD.rbox(.3, 5.2, .3, .08), bois, s * (L / 2 + .1), 2.6, 0, g);
  WD.mesh(WD.rbox(L + .4, 3.1, .3, .1), bois, 0, 3.3, 0, g);
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * 2.6 / L); const x = c.getContext('2d');
  x.fillStyle = opt.couleur; x.fillRect(0, 0, c.width, c.height); x.fillStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < 30; k++) x.fillRect((k * 97) % 512, (k * 53) % c.height, 60, 3);
  x.fillStyle = '#f4f4ee'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 90; x.font = `${s}px "Archivo Black"`;
  while (x.measureText(opt.texte).width > 440) { s -= 4; x.font = `${s}px "Archivo Black"`; } x.fillText(opt.texte, 256, c.height / 2);
  if (opt.etoiles) {                                   // constellations à la craie jaune dessinées par-dessus (option ajoutée, 0 par défaut)
    const pts = [[60, 40], [120, 70], [175, 35], [230, 80], [300, 50], [360, 95], [420, 40], [470, 85], [90, 150], [160, 175], [380, 165], [450, 150]];
    x.strokeStyle = '#ffe066'; x.fillStyle = '#ffe066'; x.lineWidth = 4; x.setLineDash([10, 8]);
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [8, 9], [10, 11]]) { x.beginPath(); x.moveTo(...pts[a]); x.lineTo(...pts[b]); x.stroke(); }
    x.setLineDash([]);
    pts.forEach(([px, py], k) => { const r = k === 4 ? 18 : 10; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, rr = i % 2 ? r * .45 : r; i ? x.lineTo(px + Math.sin(a) * rr, py - Math.cos(a) * rr) : x.moveTo(px, py - rr); } x.closePath(); x.fill(); });
  }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const p = new T.Mesh(new T.PlaneGeometry(L - .3, 2.6), new T.MeshStandardMaterial({ map: tex, roughness: .95 })); p.position.set(0, 3.3, .16); g.add(p);
  WD.mesh(WD.rbox(L, .15, .5, .05), bois, 0, 1.8, .3, g);
  for (let k = 0; k < 3; k++) WD.mesh(WD.rbox(.35, .1, .1, .03), WD.mat(['#ffffff', '#ffe066', '#ff8ac6'][k]), -1 + k * .6, 1.92, .35, g);
  return g;
}
