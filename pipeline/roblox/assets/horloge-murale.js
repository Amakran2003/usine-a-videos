// Horloge murale : grosse horloge ronde à aiguilles (≈4,4 de large à taille 1), cadran crème à gros chiffres 12, 3, 6, 9, cerclage doré, à clouer sur une façade (face vers +z) ; on règle l'heure et la grande aiguille peut avancer d'un cran avec un petit « tac ». Options : cadran, cerclage, aiguilles, taille.
export const meta = { nom: 'horloge-murale', options: { cadran: '#fff6dc', cerclage: '#d9a23a', aiguilles: '#2a1a12', taille: 1 } };
// Centre du cadran à l'origine du groupe (pas posée au sol : place-la sur un mur, ex. y = 12).
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'horloge';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = opt.cadran; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill();
  x.strokeStyle = '#3a2a1a'; x.lineCap = 'round';
  for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, L = k % 5 ? 14 : 30; x.lineWidth = k % 5 ? 5 : 11; x.beginPath(); x.moveTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); x.lineTo(256 + Math.sin(a) * (236 - L), 256 - Math.cos(a) * (236 - L)); x.stroke(); }
  x.fillStyle = '#2a1a12'; x.font = '92px "Archivo Black"'; x.textAlign = 'center'; x.textBaseline = 'middle';
  [['12', 0, -158], ['3', 160, 4], ['6', 0, 166], ['9', -160, 4]].forEach(([n, dx, dy]) => x.fillText(n, 256 + dx, 256 + dy));
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const R = 2.2;
  WD.mesh(new T.CylinderGeometry(R + .35, R + .35, .5, 40), WD.mat(opt.cerclage, { vernis: .8, m: .45, r: .3 }), 0, 0, 0, s).rotation.x = Math.PI / 2;
  const face = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshStandardMaterial({ map: tex, roughness: .5 })); face.position.z = .27; s.add(face);
  const am = WD.mat(opt.aiguilles, { vernis: .5 });
  const hh = new T.Group(), mm = new T.Group(); hh.position.z = .34; mm.position.z = .4; s.add(hh, mm);
  WD.mesh(WD.rbox(.26, 1.25, .08, .05), am, 0, .5, 0, hh);
  WD.mesh(WD.rbox(.16, 1.85, .08, .04), am, 0, .78, 0, mm);
  WD.mesh(new T.CylinderGeometry(.18, .18, .2, 16), WD.mat(opt.cerclage, { m: .5 }), 0, 0, .46, s).rotation.x = Math.PI / 2;
  g.userData = { hh, mm, s };
  return g;
}
// heure (0..23) et minute (0..59, fractionnaire = aiguille entre deux crans) ; tac (0..1, depuis le dernier cran) fait trembler l'horloge et rebondir l'aiguille
export function anime(g, t, o = {}) {
  const u = g.userData, h = o.heure ?? 10, m = o.minute ?? 10, tac = o.tac ?? 1;
  const rebond = tac < 1 ? Math.sin(tac * Math.PI * 3) * (1 - tac) * .06 : 0;
  u.mm.rotation.z = -(m / 60) * Math.PI * 2 - rebond;
  u.hh.rotation.z = -((h % 12) / 12 + m / 720) * Math.PI * 2;
  u.s.rotation.z = tac < 1 ? Math.sin(tac * 40) * (1 - tac) * .03 : 0;
}
