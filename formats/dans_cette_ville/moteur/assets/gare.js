// Gare : quai en pierre (≈50 de long, dessus à y=0,8) le long de l'axe x, voie ferrée derrière lui (côté -z, centre de la voie à z=-6,8), petit bâtiment « GARE », grand tableau des départs (lignes heure + destination), horloge de quai dont on change l'heure et un banc ; face vers +z. Options : longueur, pierre, toit, titre, lignes, heure.
export const meta = { nom: 'gare', options: { longueur: 50, pierre: '#d8d2c8', toit: '#c0504d', titre: 'DÉPARTS', lignes: [['5:00', 'FARINE'], ['8:00', 'MER'], ['12:00', 'MONTAGNE'], ['17:00', 'CAPITALE']], heure: '14:00' } };
const cadCache = {};
function cadran(WD, txt) {
  if (cadCache[txt]) return cadCache[txt];
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#1c2a44'; g.stroke();
  g.fillStyle = '#1c2a44'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100, k % 3 ? 5 : 9, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 110; g.font = `${s}px "Archivo Black"`; while (g.measureText(txt).width > 180) { s -= 5; g.font = `${s}px "Archivo Black"`; }
  g.fillText(txt, 128, 134);
  const t = new WD.THREE.CanvasTexture(c); t.colorSpace = WD.THREE.SRGBColorSpace; return (cadCache[txt] = t);
}
export const QUAI = .8, VOIE = -6.8;
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'gare'; const L = opt.longueur;
  const pierre = WD.mat(opt.pierre, { r: .9 }), metal = WD.mat('#6a6f78', { m: .6, r: .4 }), bois = WD.mat('#7a5236');
  WD.mesh(WD.rbox(L, QUAI, 7, .08), pierre, 0, QUAI / 2, 0, g);                         // quai
  WD.mesh(WD.rbox(L, .04, .5, .02), WD.mat('#ffd21f'), 0, QUAI + .02, -3, g);             // ligne jaune
  WD.mesh(WD.rbox(L + 30, .12, 4.4, .04), WD.mat('#8a7f72', { r: 1 }), 0, .06, VOIE, g);  // ballast
  for (let x = -L / 2 - 14; x <= L / 2 + 14; x += 1.6) WD.mesh(WD.rbox(.5, .14, 3.4, .04), bois, x, .18, VOIE, g);
  for (const dz of [-1.1, 1.1]) WD.mesh(WD.rbox(L + 30, .22, .22, .04), metal, 0, .33, VOIE + dz, g);
  // bâtiment de la gare, au bout du quai
  const b = new T.Group(); b.position.set(-L / 2 - 6, 0, 1); g.add(b);
  WD.mesh(WD.rbox(11, 7, 9, .15), WD.mat('#f7e3a1'), 0, 3.5, 0, b); WD.mesh(WD.rbox(12, .8, 10, .2), WD.mat(opt.toit), 0, 7.4, 0, b);
  WD.mesh(WD.rbox(2, 3.4, .3, .05), WD.mat('#7a4b35'), 2, 1.7, 4.55, b);
  const sg = WD.sign('GARE', 6, 1.4, '#1c2a44', '#ffffff'); sg.position.set(0, 5.6, 4.6); b.add(sg);
  // tableau des départs (à gauche, x=-8)
  const tb = new T.Group(); tb.position.set(-8, QUAI, .8); g.add(tb);
  for (const sx of [-3.4, 3.4]) WD.mesh(WD.rbox(.4, 7.4, .4, .1), metal, sx, 3.7, -.2, tb);
  WD.mesh(WD.rbox(7.4, 4.6, .5, .15), WD.mat('#1c2a44'), 0, 5, -.2, tb);
  const c = document.createElement('canvas'); c.width = 640; c.height = 384;
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const ecran = new T.Mesh(new T.PlaneGeometry(7, 4.2), new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .8, roughness: .9 }));
  ecran.position.set(0, 5, .07); tb.add(ecran);
  // horloge de quai (x=6), deux faces
  const hq = new T.Group(); hq.position.set(6, QUAI, .8); g.add(hq);
  WD.mesh(new T.CylinderGeometry(.18, .22, 6.2, 10), metal, 0, 3.1, 0, hq);
  const cm = new T.MeshStandardMaterial({ map: cadran(WD, opt.heure), emissive: '#ffffff', emissiveMap: cadran(WD, opt.heure), emissiveIntensity: .3, roughness: .5 });
  WD.mesh(new T.CylinderGeometry(1.5, 1.5, .5, 28), WD.mat('#1c2a44'), 0, 7.2, 0, hq).rotation.x = Math.PI / 2;
  for (const s of [1, -1]) { const f = new T.Mesh(new T.CircleGeometry(1.35, 32), cm); f.position.set(0, 7.2, s * .27); if (s < 0) f.rotation.y = Math.PI; hq.add(f); }
  // banc (x=1)
  const bc = new T.Group(); bc.position.set(1, QUAI, 1.6); g.add(bc);
  WD.mesh(WD.rbox(5, .35, 1.6, .1), bois, 0, 1.85, 0, bc); WD.mesh(WD.rbox(5, 1.2, .3, .1), bois, 0, 2.8, -.75, bc);
  for (const sx of [-2.1, 2.1]) WD.mesh(WD.rbox(.3, 1.8, 1.4, .05), metal, sx, .9, 0, bc);
  g.userData = { c, tex, cm, WD, opt, cle: '', banc: new T.Vector3(1, QUAI, 1.6), tableau: tb, horloge: hq };
  tableau(g, {});
  return g;
}
// change le tableau des départs : {titre, lignes: [[heure, destination, surligné?], …]}
export function tableau(g, e = {}) {
  const u = g.userData; const v = { titre: u.opt.titre, lignes: u.opt.lignes, ...e }; const cle = JSON.stringify(v); if (cle === u.cle) return; u.cle = cle;
  const x = u.c.getContext('2d'), W = u.c.width, H = u.c.height;
  x.fillStyle = '#101a30'; x.fillRect(0, 0, W, H); x.textBaseline = 'middle';
  x.fillStyle = '#ffffff'; x.font = '58px "Archivo Black"'; x.textAlign = 'center'; x.fillText(v.titre, W / 2, 44); x.fillRect(24, 82, W - 48, 4);
  const rh = (H - 100) / Math.max(1, v.lignes.length);
  v.lignes.forEach(([h, d, hi], i) => {
    const y = 100 + (i + .5) * rh;
    if (hi) { x.fillStyle = '#ffd21f'; x.fillRect(16, y - rh * .44, W - 32, rh * .88); }
    x.font = `${Math.round(rh * .58)}px "Archivo Black"`; x.textAlign = 'left'; x.fillStyle = hi ? '#101a30' : '#ffd21f'; x.fillText(h, 30, y + 2);
    x.textAlign = 'right'; x.fillStyle = hi ? '#101a30' : '#ffffff'; x.fillText(d, W - 30, y + 2);
  });
  u.tex.needsUpdate = true;
}
// change l'heure de l'horloge du quai
export function heure(g, txt) { const u = g.userData; const t = cadran(u.WD, String(txt)); if (u.cm.map !== t) { u.cm.map = t; u.cm.emissiveMap = t; u.cm.needsUpdate = true; } }
