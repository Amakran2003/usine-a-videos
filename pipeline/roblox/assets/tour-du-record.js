// Tour du Record : grande tour dorée (≈46 de haut) avec horloge sur deux faces, cloche au sommet et étoile ; elle peut s'illuminer de bas en haut et sa cloche peut sonner. Options : couleur, pierre, texteHorloge, taille.
export const meta = { nom: 'tour-du-record', options: { couleur: '#f2b821', pierre: '#fff1c8', texteHorloge: '12:00', taille: 1 } };
const clockCache = {};
function clockTex(WD, txt) {
  if (clockCache[txt]) return clockCache[txt];
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#b07a00'; g.stroke();
  g.fillStyle = '#d89a10'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100, 7, 0, 7); g.fill(); }
  g.fillStyle = '#2a1c50'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 120; g.font = `${s}px "Archivo Black"`;
  while (g.measureText(txt).width > 170) { s -= 6; g.font = `${s}px "Archivo Black"`; }
  g.fillText(txt, 128, 136);
  const t = new WD.THREE.CanvasTexture(c); t.colorSpace = WD.THREE.SRGBColorSpace; return (clockCache[txt] = t);
}
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.scale.setScalar(opt.taille);
  const gold = c => new T.MeshStandardMaterial({ color: c, metalness: .55, roughness: .32, emissive: '#ffcc33', emissiveIntensity: 0 });
  const glowMats = [];
  const part = (w, h, d, y, c, r = .3) => { const m = gold(c); glowMats.push({ m, y }); return WD.mesh(WD.rbox(w, h, d, r), m, 0, y, 0, g); };
  WD.mesh(WD.rbox(14, 1.2, 14, .3), WD.mat(opt.pierre), 0, .6, 0, g);           // socle
  WD.mesh(WD.rbox(12, 1.2, 12, .3), WD.mat(opt.pierre), 0, 1.8, 0, g);
  part(10, 8, 10, 6.4, opt.couleur); part(10.8, 1, 10.8, 10.8, '#fff0b0');
  part(8.4, 12, 8.4, 17.3, opt.couleur); part(9.2, 1, 9.2, 23.6, '#fff0b0');
  part(7.6, 7, 7.6, 27.6, opt.couleur); part(8.4, 1, 8.4, 31.4, '#fff0b0');
  // clocher ouvert : 4 piliers + toit
  for (const [x, z] of [[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2]]) { const m = gold(opt.couleur); glowMats.push({ m, y: 34 }); WD.mesh(WD.rbox(1.1, 5, 1.1, .2), m, x, 34.4, z, g); }
  part(8.4, 1, 8.4, 37.3, '#fff0b0');
  const roofM = gold('#e8a010'); glowMats.push({ m: roofM, y: 40 }); WD.mesh(new T.ConeGeometry(5.6, 5, 4), roofM, 0, 40.3, 0, g).rotation.y = Math.PI / 4;
  // étoile au sommet
  const sh = new T.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = k % 2 ? .7 : 1.6; k ? sh.lineTo(Math.sin(a) * r, Math.cos(a) * r) : sh.moveTo(0, r); }
  const sg = new T.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: false }); sg.translate(0, 0, -.25);
  const starM = new T.MeshStandardMaterial({ color: '#fff3a0', emissive: '#ffd23a', emissiveIntensity: .6, metalness: .3, roughness: .3 });
  const star = WD.mesh(sg, starM, 0, 44.6, 0, g);
  // cloche
  const bell = new T.Group(); bell.position.set(0, 36.6, 0); g.add(bell);
  const bp = []; for (let k = 0; k <= 10; k++) { const v = k / 10; bp.push(new T.Vector2(.4 + Math.pow(v, 1.6) * 1.9 + (k === 10 ? .25 : 0), -v * 3)); }
  const bellM = new T.MeshStandardMaterial({ color: '#ffcf3a', metalness: .7, roughness: .25, emissive: '#ffb000', emissiveIntensity: .1, side: T.DoubleSide });
  WD.mesh(new T.LatheGeometry(bp, 20), bellM, 0, 0, 0, bell); WD.mesh(new T.SphereGeometry(.45, 10, 8), WD.mat('#7a4a00'), 0, -2.9, 0, bell);
  // horloges (face sud +z et face ouest -x)
  const clockM = new T.MeshStandardMaterial({ map: clockTex(WD, opt.texteHorloge), roughness: .5, emissive: '#ffffff', emissiveIntensity: .15, emissiveMap: clockTex(WD, opt.texteHorloge) });
  const c1 = new T.Mesh(new T.CircleGeometry(3.2, 32), clockM); c1.position.set(0, 18.5, 4.25); g.add(c1);
  const c2 = new T.Mesh(new T.CircleGeometry(3.2, 32), clockM); c2.position.set(-4.25, 18.5, 0); c2.rotation.y = -Math.PI / 2; g.add(c2);
  for (const c of [c1, c2]) { const ring = new T.Mesh(new T.TorusGeometry(3.3, .3, 8, 32), gold('#b07a00')); c.add(ring); }
  g.userData = { WD, glowMats, bell, starM, star, clockM, bellM };
  return g;
}
// change le texte de l'horloge ("10", "3", "12:00"…)
export function horloge(g, txt) { const u = g.userData; const t = clockTex(u.WD, String(txt)); if (u.clockM.map !== t) { u.clockM.map = t; u.clockM.emissiveMap = t; u.clockM.needsUpdate = true; } }
// allume 0..1 : la tour s'illumine de bas en haut ; cloche = secondes depuis le coup (balance puis s'arrête), ou undefined
export function anime(g, t, o = {}) {
  const u = g.userData; const al = o.allume || 0;
  for (const { m, y } of u.glowMats) m.emissiveIntensity = Math.max(0, Math.min(1, al * 1.3 - y / 46 * .6)) * 1.4;
  u.starM.emissiveIntensity = .6 + al * 2 + Math.sin(t * 3) * .15; u.star.rotation.y = t * .8;
  u.bellM.emissiveIntensity = .1 + al * .8;
  const c = o.cloche; u.bell.rotation.z = c !== undefined && c >= 0 ? Math.sin(c * 9) * .45 * Math.exp(-c * 1.2) : 0;
}
