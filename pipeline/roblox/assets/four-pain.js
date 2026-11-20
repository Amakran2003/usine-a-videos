// Four à pain : gros four de boulanger en briques (≈4,5 de haut, 5 de large) avec bouche voûtée qui rougeoie, cheminée qui fume, une horloge ronde au-dessus (heure en chiffres) et une pelle à enfourner posée à côté, face vers +z. Options : brique, heure, feu (0..1).
export const meta = { nom: 'four-pain', options: { brique: '#b5583c', heure: '5:00', feu: 1 } };
const cadCache = {};
function cadran(WD, txt) {
  if (cadCache[txt]) return cadCache[txt];
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#3b2a20'; g.stroke();
  g.fillStyle = '#3b2a20'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 110; g.font = `${s}px "Archivo Black"`; while (g.measureText(txt).width > 180) { s -= 5; g.font = `${s}px "Archivo Black"`; }
  g.fillText(txt, 128, 134);
  const t = new WD.THREE.CanvasTexture(c); t.colorSpace = WD.THREE.SRGBColorSpace; return (cadCache[txt] = t);
}
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'four à pain';
  const br = WD.mat(opt.brique, { r: .9 }), br2 = WD.mat('#9a4630', { r: .9 });
  WD.mesh(WD.rbox(5.2, 1.4, 4.4, .1), br2, 0, .7, 0, g);
  WD.mesh(WD.rbox(5, 2.6, 4.2, .9), br, 0, 2.6, 0, g);
  WD.mesh(new T.SphereGeometry(2.5, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), br, 0, 3.4, -.2, g).scale.set(1, .5, .85);
  for (let k = 0; k < 6; k++) WD.mesh(WD.rbox(.9, .3, .1, .03), br2, -1.9 + (k % 3) * 1.9 + (k > 2 ? .9 : 0), 1.8 + (k > 2 ? 1.4 : 0), 2.12, g);
  const bouche = WD.mesh(new T.CircleGeometry(1, 20, 0, Math.PI), new T.MeshStandardMaterial({ color: '#ff8a2a', emissive: '#ff6a1a', emissiveIntensity: 1.6 * opt.feu }), 0, 1.75, 2.13, g); bouche.castShadow = false;
  WD.mesh(WD.rbox(2.4, .2, .5, .05), br2, 0, 1.6, 2.3, g);
  WD.mesh(WD.rbox(1, 3.2, 1, .1), br, 1.6, 5.4, -1.2, g);
  const fumee = []; for (let k = 0; k < 5; k++) { const f = WD.mesh(new T.SphereGeometry(.5, 10, 8), WD.mat('#eeeeee', { r: 1, t: true, o: .8 }), 1.6, 7.3, -1.2, g); f.castShadow = false; fumee.push(f); }
  // horloge sur un petit fronton
  WD.mesh(WD.rbox(2.8, 2.8, .4, .3), WD.mat('#3b2a20'), -.6, 5.8, .4, g);
  const cm = new T.MeshStandardMaterial({ map: cadran(WD, opt.heure), emissive: '#ffffff', emissiveMap: cadran(WD, opt.heure), emissiveIntensity: .35, roughness: .5 });
  const cad = new T.Mesh(new T.CircleGeometry(1.2, 32), cm); cad.position.set(-.6, 5.8, .62); g.add(cad);
  // pelle à enfourner appuyée
  const pe = WD.mesh(WD.rbox(.14, 4.4, .14, .05), WD.mat('#c8925a'), 3.1, 2.2, 1.6, g); pe.rotation.z = .18;
  WD.mesh(WD.rbox(1, .1, 1.1, .05), WD.mat('#c8925a'), 2.75, .35, 1.6, g);
  g.userData = { fumee, bouche, cm, WD };
  return g;
}
export function heure(g, txt) { const u = g.userData; const t = cadran(u.WD, String(txt)); if (u.cm.map !== t) { u.cm.map = t; u.cm.emissiveMap = t; u.cm.needsUpdate = true; } }
// feu 0..1 : la bouche rougeoie ; la cheminée fume toujours
export function anime(g, t, o = {}) {
  const u = g.userData; u.bouche.material.emissiveIntensity = (o.feu ?? 1) * (1.4 + .3 * Math.sin(t * 7));
  u.fumee.forEach((f, k) => { const ph = (t * .5 + k / 5) % 1; f.position.set(1.6 + ph * 1.2, 7.3 + ph * 4, -1.2 + Math.sin(k) * ph * .5); f.scale.setScalar(.5 + ph * 1.6); });
}
