// Éclaboussure : gerbe d'eau qui jaillit quand quelque chose tombe dans l'eau (une colonne et des dizaines de gouttes bleues et blanches qui montent puis retombent, avec un anneau qui s'élargit à la surface). Options : taille, couleur, nombre, graine.
export const meta = { nom: 'eclaboussure', options: { taille: 1, couleur: '#6fc3ef', nombre: 40, graine: 5 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.scale.setScalar(opt.taille); const r = WD.rng(opt.graine);
  const gouttes = []; for (let k = 0; k < opt.nombre; k++) { const m = WD.mesh(new T.SphereGeometry(.16 + r() * .14, 8, 6), WD.mat(k % 3 ? opt.couleur : '#ffffff', { r: .15, m: .1 }), 0, 0, 0, g); m.castShadow = false; gouttes.push({ m, a: r() * Math.PI * 2, v: 3 + r() * 4, h: 5 + r() * 5 }); }
  const col = WD.mesh(new T.CylinderGeometry(.35, .7, 1, 12), WD.mat('#ffffff', { t: true, o: .8 }), 0, .5, 0, g); col.castShadow = false;
  const ring = new T.Mesh(new T.TorusGeometry(1, .08, 6, 32), new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .8 })); ring.rotation.x = -Math.PI / 2; g.add(ring);
  g.userData = { gouttes, col, ring };
  return g;
}
// depuis = secondes depuis le plongeon (rien avant 0)
export function anime(g, t, o = {}) {
  const u = g.userData, d = o.depuis ?? 0; g.visible = d >= 0 && d < 2.2; if (!g.visible) return;
  for (const q of u.gouttes) { const x = Math.cos(q.a) * q.v * d * .5, z = Math.sin(q.a) * q.v * d * .5, y = q.h * d - 9 * d * d; q.m.position.set(x, Math.max(0, y), z); q.m.visible = y > -.1; }
  const k = Math.min(1, d / .35), f = Math.max(0, 1 - Math.max(0, d - .35) / .6); u.col.scale.set(1, 4 * k * f + .01, 1); u.col.position.y = 2 * k * f;
  u.ring.scale.setScalar(.5 + d * 2.5); u.ring.material.opacity = Math.max(0, .8 - d * .4);
}
