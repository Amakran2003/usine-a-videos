// Toile d'araignée : petite toile blanche en éventail (rayons et fils en rond), pour montrer que quelqu'un attend depuis très longtemps (entre la tête et l'épaule d'un personnage, dans un coin, sous un chapeau) ; une araignée toute ronde peut pendre au bout d'un fil. Options : taille, couleur, araignee (true/false), angle (ouverture de l'éventail, radians).
export const meta = { nom: 'toiles-araignee', options: { taille: 1, couleur: '#f4f4ff', araignee: true, angle: Math.PI / 2 } };
// Origine au coin de la toile (le centre de l'éventail), la toile s'ouvre vers +x et +y, à plat face à +z.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'toile';
  const k = new T.Group(); k.scale.setScalar(opt.taille); g.add(k);
  const m = new T.MeshBasicMaterial({ color: opt.couleur, transparent: true, opacity: .9 }); const n = 6, R = 1.3, A = opt.angle;
  const fil = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0); const f = new T.Mesh(new T.PlaneGeometry(.035, L), m); f.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); f.rotation.z = -Math.atan2(x1 - x0, y1 - y0); k.add(f); };
  for (let i = 0; i <= n; i++) { const a = i / n * A; fil(0, 0, Math.cos(a) * R, Math.sin(a) * R); }
  for (let j = 1; j <= 4; j++) { const rr = j / 4 * R; for (let i = 0; i < n; i++) { const a0 = i / n * A, a1 = (i + 1) / n * A, s = .88; fil(Math.cos(a0) * rr, Math.sin(a0) * rr, Math.cos((a0 + a1) / 2) * rr * s, Math.sin((a0 + a1) / 2) * rr * s); fil(Math.cos((a0 + a1) / 2) * rr * s, Math.sin((a0 + a1) / 2) * rr * s, Math.cos(a1) * rr, Math.sin(a1) * rr); } }
  if (opt.araignee) {
    const ax = Math.cos(A / 2) * R * .9, ay = Math.sin(A / 2) * R * .9; fil(ax, ay, ax, ay - .7);
    const a = WD.mesh(new T.SphereGeometry(.13, 12, 10), WD.mat('#2a2a33', { vernis: .8 }), ax, ay - .78, .02, k);
    const y = WD.yeux(a, { y: .02, z: .1, ecart: .1, taille: .05 }); y.regarde(0, -.5);
  }
  return g;
}
