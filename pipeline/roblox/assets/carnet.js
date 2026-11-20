// Carnet : petit carnet ouvert (couverture colorée, page blanche) avec un chiffre écrit à la main en gros sur la page, qu'on peut changer. Options : couverture, texte, taille.
export const meta = { nom: 'carnet', options: { couverture: '#2b59c3', texte: '1', taille: 1 } };
const cache = {};
function pageTex(WD, txt) {
  if (cache[txt]) return cache[txt];
  const c = document.createElement('canvas'); c.width = 256; c.height = 192; const g = c.getContext('2d');
  g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 256, 192); g.strokeStyle = '#a8c8f0'; g.lineWidth = 3; for (let y = 36; y < 192; y += 30) { g.beginPath(); g.moveTo(10, y); g.lineTo(246, y); g.stroke(); }
  g.fillStyle = '#1a2a8a'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 150; g.font = `italic ${s}px "Bricolage Grotesque"`;
  while (g.measureText(txt).width > 220) { s -= 8; g.font = `italic ${s}px "Bricolage Grotesque"`; }
  g.fillText(txt, 128, 104);
  const t = new WD.THREE.CanvasTexture(c); t.colorSpace = WD.THREE.SRGBColorSpace; return (cache[txt] = t);
}
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.scale.setScalar(opt.taille);
  WD.mesh(WD.rbox(1.5, 1.1, .08, .03), WD.mat(opt.couverture), 0, 0, -.05, g);
  const pm = new T.MeshStandardMaterial({ map: pageTex(WD, String(opt.texte)), roughness: .8, emissive: '#ffffff', emissiveIntensity: .25, emissiveMap: pageTex(WD, String(opt.texte)) });
  const page = new T.Mesh(new T.PlaneGeometry(1.4, 1.0), pm); page.position.z = .001; g.add(page);
  g.userData = { WD, pm }; return g;
}
export function set(g, txt) { const u = g.userData; const t = pageTex(u.WD, String(txt)); if (u.pm.map !== t) { u.pm.map = t; u.pm.emissiveMap = t; } }
