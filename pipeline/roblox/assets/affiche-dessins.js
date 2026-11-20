// Affiche à dessins : grande feuille (≈3 × 2,2) couverte de petits dessins d'enfant au feutre (pain, étoile, train, horloge à 5:00…), à tenir à deux mains, face vers +z ; elle peut être trempée (couleurs délavées, feuille qui gondole). dessin() fait aussi un seul dessin en grand, lumineux, qui flotte. Options : dessins (liste parmi 'pain' | 'etoile' | 'train' | 'horloge' | 'coeur'), largeur, mouillee (0..1), cadre.
export const meta = { nom: 'affiche-dessins', options: { dessins: ['pain', 'etoile', 'train', 'horloge'], largeur: 3, mouillee: 0, cadre: '#ffd21f' } };
const ENCRE = { pain: '#c47a2a', etoile: '#f2b400', train: '#d9443b', horloge: '#2b59c3', coeur: '#e8315a' };
// dessine un pictogramme au feutre centré en (cx, cy), taille s
function picto(x, genre, cx, cy, s, enc) {
  x.save(); x.translate(cx, cy); x.lineWidth = s * .07; x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = '#2a1c14';
  if (genre === 'pain') { x.fillStyle = enc; x.save(); x.rotate(-.35); x.beginPath(); x.ellipse(0, 0, s * .48, s * .17, 0, 0, 7); x.fill(); x.stroke(); for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(k * s * .18 - s * .06, -s * .07); x.lineTo(k * s * .18 + s * .06, s * .07); x.stroke(); } x.restore(); }
  else if (genre === 'etoile') { x.fillStyle = enc; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = (k % 2 ? .2 : .46) * s; k ? x.lineTo(Math.sin(a) * r, -Math.cos(a) * r) : x.moveTo(0, -r); } x.closePath(); x.fill(); x.stroke(); }
  else if (genre === 'train') { x.fillStyle = enc; x.fillRect(-s * .45, -s * .12, s * .5, s * .26); x.strokeRect(-s * .45, -s * .12, s * .5, s * .26); x.fillRect(s * .08, -s * .26, s * .36, s * .4); x.strokeRect(s * .08, -s * .26, s * .36, s * .4); x.fillStyle = '#2a1c14'; for (const wx of [-.32, -.08, .2, .36]) { x.beginPath(); x.arc(wx * s, s * .2, s * .07, 0, 7); x.fill(); } x.fillRect(-s * .38, -s * .3, s * .1, s * .18); }
  else if (genre === 'horloge') { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, 0, s * .42, 0, 7); x.fill(); x.strokeStyle = enc; x.lineWidth = s * .08; x.stroke(); x.fillStyle = enc; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${Math.round(s * .3)}px "Archivo Black"`; x.fillText('5:00', 0, s * .02); }
  else { x.fillStyle = enc; x.beginPath(); x.moveTo(0, s * .38); x.bezierCurveTo(-s * .6, -s * .05, -s * .25, -s * .5, 0, -s * .18); x.bezierCurveTo(s * .25, -s * .5, s * .6, -s * .05, 0, s * .38); x.fill(); x.stroke(); }
  x.restore();
}
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'affiche'; const L = opt.largeur, H = L * .72, m = opt.mouillee;
  const c = document.createElement('canvas'); c.width = 600; c.height = 432; const x = c.getContext('2d');
  x.fillStyle = m > 0 ? '#dfe8f0' : '#fffdf4'; x.fillRect(0, 0, 600, 432); x.globalAlpha = 1 - m * .6;
  const n = opt.dessins.length, cols = Math.ceil(n / 2);
  opt.dessins.forEach((d, k) => picto(x, d, 80 + (k % cols + .5) * 440 / cols + (Math.floor(k / cols) % 2) * 30, 120 + Math.floor(k / cols) * 200, 170, ENCRE[d] || '#333'));
  x.globalAlpha = 1; if (m > 0) { x.fillStyle = 'rgba(80,140,220,.25)'; for (let k = 0; k < 9; k++) x.fillRect(40 + k * 62, 0, 18, 432 * (.4 + (k % 3) * .2)); }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const geo = new T.PlaneGeometry(L, H, 8, 4); if (m > 0) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2.4) * .12 * m); geo.computeVertexNormals(); }
  const f = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: .9, side: T.DoubleSide })); f.castShadow = true; g.add(f);
  WD.mesh(WD.rbox(L + .16, H + .16, .04, .02), WD.mat(m > 0 ? '#c8d0d8' : opt.cadre), 0, 0, -.04, g);
  return g;
}
// un seul dessin en grand (≈taille de large), lumineux, sur fond clair à bord doré, toujours face à +z
export function dessin(WD, genre, o = {}) {
  const T = WD.THREE; const s = o.taille || 4; const g = new T.Group(); g.name = 'dessin ' + genre;
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#fffdf4'; x.beginPath(); x.arc(128, 128, 122, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = '#e8b923'; x.stroke();
  picto(x, genre, 128, 128, 190, ENCRE[genre] || '#333');
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.CircleGeometry(s / 2, 40), new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .7, roughness: .8, side: T.DoubleSide }));
  m.castShadow = false; g.add(m);
  const halo = new T.Mesh(new T.RingGeometry(s / 2, s / 2 + .35, 40), new T.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: .8, toneMapped: false, side: T.DoubleSide })); g.add(halo);
  return g;
}
