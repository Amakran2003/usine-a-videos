// Pépite d'or : grosse pépite d'or bosselée et brillante (≈1,4 de large) avec des étincelles qui scintillent autour. Options : taille, couleur, etincelles (nombre).
export const meta = { nom: 'pepite-or', options: { taille: 1, couleur: '#ffc928', etincelles: 6 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'pépite d\'or';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s); const or = WD.mat(opt.couleur, { m: .45, r: .25, e: '#ffa000', ei: .45 });
  for (const [x, y, z, r] of [[0, 0, 0, .62], [.4, .15, .1, .42], [-.38, .1, -.1, .46], [.05, .4, .05, .4], [.1, -.2, .35, .35]]) WD.mesh(new T.IcosahedronGeometry(r, 0), or, x, y, z, s);
  const sp = []; const sm = WD.mat('#fffbe0', { e: '#fff6c0', ei: 2.6 });
  for (let k = 0; k < opt.etincelles; k++) { const m = WD.mesh(new T.OctahedronGeometry(.12), sm, 0, 0, 0, s); m.castShadow = false; sp.push(m); }
  g.userData = { s, sp };
  return g;
}
export function anime(g, t) {
  const u = g.userData; u.s.rotation.y = t * .8;
  u.sp.forEach((m, k) => { const a = k * 1.05 + t * .6, ph = (t * 1.3 + k * .37) % 1; m.position.set(Math.cos(a) * 1.05, Math.sin(k * 2.2) * .6, Math.sin(a) * 1.05); m.scale.setScalar(Math.sin(ph * Math.PI) * 1.4); });
}
