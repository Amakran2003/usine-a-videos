// Filet de nuages : gros filet de pêche rond (≈4 de haut) posé par terre, bourré de petits nuages blancs qui dépassent et gonflent doucement, fermé par une corde. Options : taille, corde (couleur du filet), nuages (nombre).
export const meta = { nom: 'filet-nuages', options: { taille: 1, corde: '#c98a52', nuages: 14 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'filet de nuages'; g.scale.setScalar(opt.taille);
  const r = WD.rng(31), blanc = WD.mat('#ffffff', { e: '#ffffff', ei: .2, r: 1 }), corde = WD.mat(opt.corde, { r: .9 });
  const R = 1.9, cy = 2;
  const boules = [];
  for (let k = 0; k < opt.nuages; k++) {
    const a = r() * Math.PI * 2, e = (r() - .3) * 1.4, d = R * (.35 + r() * .5);
    const b = WD.mesh(new T.SphereGeometry(.55 + r() * .35, 14, 10), blanc, Math.cos(a) * Math.cos(e) * d, cy + Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d, g); b.castShadow = false; boules.push({ b, ph: r() * 6, s: b.scale.x });
  }
  for (let k = 0; k < 8; k++) { const m = WD.mesh(new T.TorusGeometry(R, .05, 4, 32), corde, 0, cy, 0, g); m.rotation.y = k / 8 * Math.PI; m.castShadow = false; }
  for (const y of [-1.2, -.4, .4, 1.2]) { const rr = Math.sqrt(R * R - y * y); const m = WD.mesh(new T.TorusGeometry(rr, .05, 4, 32), corde, 0, cy + y, 0, g); m.rotation.x = Math.PI / 2; m.castShadow = false; }
  WD.mesh(new T.CylinderGeometry(.35, .2, .6, 8), corde, 0, cy + R + .1, 0, g);
  g.userData = { boules };
  return g;
}
export function anime(g, t) { for (const k of g.userData.boules) k.b.scale.setScalar(k.s * (1 + Math.sin(t * 2 + k.ph) * .05)); }
