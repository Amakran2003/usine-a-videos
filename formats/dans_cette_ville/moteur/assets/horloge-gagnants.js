// Horloge des gagnants : tour pastel (≈22 de haut) avec une grande horloge (heure affichée en chiffres), un tableau des noms des gagnants en lettres dorées (un nom peut s'allumer) et une loi gravée sur le socle, face vers +z. Options : couleur, toit, pierre, heure, titre, noms (liste), loi.
export const meta = { nom: 'horloge-gagnants', options: { couleur: '#a8d8ea', toit: '#5b6c8f', pierre: '#f4f1ea', heure: '12:00', titre: 'GAGNANTS', noms: ['LÉON', 'MAMIE ROSE', 'SAMI'], loi: "DIRE EXACTEMENT CE QU'ON PENSE" } };
const cadCache = {};
function cadran(WD, txt) {
  if (cadCache[txt]) return cadCache[txt];
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#2a3a5a'; g.stroke();
  g.fillStyle = '#2a3a5a'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.arc(128 + Math.sin(a) * 102, 128 - Math.cos(a) * 102, k % 3 ? 5 : 9, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 110; g.font = `${s}px "Archivo Black"`; while (g.measureText(txt).width > 180) { s -= 5; g.font = `${s}px "Archivo Black"`; }
  g.fillText(txt, 128, 134);
  const t = new WD.THREE.CanvasTexture(c); t.colorSpace = WD.THREE.SRGBColorSpace; return (cadCache[txt] = t);
}
function texte(WD, txt, w, h, bg, fg, font = 'Archivo Black') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = c.height * .6; g.font = `${s}px "${font}"`; while (g.measureText(txt).width > c.width * .92) { s -= 3; g.font = `${s}px "${font}"`; }
  g.fillText(txt, c.width / 2, c.height / 2 + s * .05);
  const t = new WD.THREE.CanvasTexture(c); t.colorSpace = WD.THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'horloge des gagnants';
  const mur = WD.mat(opt.couleur), pierre = WD.mat(opt.pierre), or = WD.mat('#e8b923', { m: .6, r: .3 });
  WD.mesh(WD.rbox(8, 1, 8, .2), pierre, 0, .5, 0, g);                                   // socle
  WD.mesh(WD.rbox(7, 9, 7, .25), mur, 0, 5.5, 0, g);                                    // bas (tableau des noms)
  WD.mesh(WD.rbox(7.6, .6, 7.6, .2), pierre, 0, 10.2, 0, g);
  WD.mesh(WD.rbox(6, 7, 6, .25), mur, 0, 13.8, 0, g);                                   // fût (horloge)
  WD.mesh(WD.rbox(6.8, .6, 6.8, .2), pierre, 0, 17.5, 0, g);
  const toit = WD.mesh(new T.ConeGeometry(5, 4.5, 4), WD.mat(opt.toit, { r: .7 }), 0, 20, 0, g); toit.rotation.y = Math.PI / 4;
  WD.mesh(new T.SphereGeometry(.45, 12, 8), or, 0, 22.5, 0, g);
  // loi gravée sur le bas, au-dessus du socle
  const loi = new T.Mesh(new T.PlaneGeometry(6.6, 1.3), new T.MeshStandardMaterial({ map: texte(WD, opt.loi, 6.6, 1.3, '#e9e2d0', '#5a4a3a'), roughness: .9 }));
  loi.position.set(0, 1.9, 3.52); g.add(loi);
  // tableau des noms
  const c = document.createElement('canvas'); c.width = 512; c.height = 560;
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const nm = new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .55, roughness: .8 });
  const tab = new T.Mesh(new T.PlaneGeometry(5.6, 6.1), nm); tab.position.set(0, 6.1, 3.52); g.add(tab);
  WD.mesh(WD.rbox(6.1, .35, .3, .1), or, 0, 9.3, 3.5, g); WD.mesh(WD.rbox(6.1, .35, .3, .1), or, 0, 2.9, 3.5, g);
  // horloge
  const cm = new T.MeshStandardMaterial({ map: cadran(WD, opt.heure), emissive: '#ffffff', emissiveMap: cadran(WD, opt.heure), emissiveIntensity: .25, roughness: .5 });
  const cad = new T.Mesh(new T.CircleGeometry(2.4, 40), cm); cad.position.set(0, 13.9, 3.03); g.add(cad);
  const ring = new T.Mesh(new T.TorusGeometry(2.45, .22, 8, 40), or); ring.position.copy(cad.position); g.add(ring);
  g.userData = { WD, c, tex, nm, cm, opt, cle: '' };
  noms(g, {});
  return g;
}
// change l'heure affichée ("5:00", "12:00")
export function heure(g, txt) { const u = g.userData; const t = cadran(u.WD, String(txt)); if (u.cm.map !== t) { u.cm.map = t; u.cm.emissiveMap = t; u.cm.needsUpdate = true; } }
// noms : {noms: [...], allume: indice du nom qui s'allume (ou -1), eclat: 0..1}
export function noms(g, e = {}) {
  const u = g.userData; const L = e.noms || u.opt.noms, al = e.allume ?? -1, k = Math.round((e.eclat ?? 1) * 10) / 10;
  const cle = JSON.stringify([L, al, k, u.opt.titre]); if (cle === u.cle) return; u.cle = cle;
  const x = u.c.getContext('2d'), W = u.c.width, H = u.c.height;
  x.fillStyle = '#2a2350'; x.fillRect(0, 0, W, H); x.strokeStyle = '#e8b923'; x.lineWidth = 10; x.strokeRect(8, 8, W - 16, H - 16);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd23a'; x.font = '62px "Archivo Black"'; x.fillText(u.opt.titre, W / 2, 62);
  x.fillRect(40, 102, W - 80, 5);
  const rh = Math.min(84, (H - 130) / Math.max(1, L.length));
  L.forEach((n, i) => {
    const y = 130 + (i + .5) * rh; const lit = i === al;
    if (lit && k > 0) { x.fillStyle = `rgba(255,210,60,${.35 * k})`; x.fillRect(30, y - rh * .45, W - 60, rh * .9); }
    let s = Math.round(rh * .62); x.font = `${s}px "Archivo Black"`; while (x.measureText(n).width > W - 90) { s -= 2; x.font = `${s}px "Archivo Black"`; }
    if (lit) { x.shadowColor = '#ffcc33'; x.shadowBlur = 30 * k; x.fillStyle = k > 0 ? '#fff6b0' : '#5a5070'; }
    else x.fillStyle = '#e8b923';
    x.fillText(n, W / 2, y + 3); x.shadowBlur = 0;
  });
  u.tex.needsUpdate = true;
}
// eclat : le tableau des noms brille plus fort (0..1)
export function anime(g, t, o = {}) { g.userData.nm.emissiveIntensity = .55 + (o.eclat || 0) * (.6 + .25 * Math.sin(t * 6)); }
