// Coupe dorée : grand trophée en or qui brille (≈2,4 de haut à taille 1), coupe arrondie sur un pied, deux anses, socle sombre avec une plaque, et des étincelles qui scintillent autour ; à brandir, à porter ou à poser en géant sur un socle. Options : couleur, socle (couleur), taille, etincelles (nombre).
export const meta = { nom: 'coupe-doree', options: { couleur: '#ffcf2e', socle: '#2a2238', taille: 1, etincelles: 8 } };
// Origine au pied, face vers +z.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'coupe';
  const k = new T.Group(); k.scale.setScalar(opt.taille); g.add(k);
  const or = WD.mat(opt.couleur, { m: .75, r: .2, vernis: 1, e: opt.couleur, ei: .18 });
  WD.mesh(WD.rbox(1.1, .45, 1.1, .1), WD.mat(opt.socle, { vernis: .6 }), 0, .23, 0, k);
  WD.mesh(WD.rbox(.7, .2, .05, .04), or, 0, .25, .56, k);
  WD.mesh(new T.CylinderGeometry(.18, .35, .3, 18), or, 0, .6, 0, k);
  WD.mesh(new T.CylinderGeometry(.1, .14, .6, 14), or, 0, 1.05, 0, k);
  WD.mesh(new T.SphereGeometry(.16, 14, 10), or, 0, 1.3, 0, k);
  const pts = []; for (let i = 0; i <= 12; i++) { const a = i / 12; pts.push(new T.Vector2(.12 + Math.sin(a * Math.PI / 2) * .62 + a * .05, 1.35 + a * 1)); }
  const cup = new T.Mesh(new T.LatheGeometry(pts, 28), or); cup.material = or; cup.castShadow = true; k.add(cup);
  const bord = new T.Mesh(new T.TorusGeometry(.79, .06, 8, 28), or); bord.rotation.x = Math.PI / 2; bord.position.y = 2.35; k.add(bord);
  for (const s of [-1, 1]) { const a = new T.Mesh(new T.TorusGeometry(.3, .07, 8, 18, Math.PI * 1.2), or); a.position.set(s * .78, 1.9, 0); a.rotation.z = s > 0 ? -Math.PI * .6 : Math.PI * .4 + Math.PI; k.add(a); }
  const etM = new T.MeshBasicMaterial({ color: '#fff6c0', toneMapped: false }); const et = []; const r = WD.rng(9);
  for (let i = 0; i < opt.etincelles; i++) { const e = new T.Mesh(new T.OctahedronGeometry(.09, 0), etM); e.position.set((r() - .5) * 2.2, .8 + r() * 2, (r() - .5) * 1.2 + .4); e.userData.ph = r() * 6; k.add(e); et.push(e); }
  g.userData = { et };
  anime(g, 0);
  return g;
}
export function anime(g, t, o = {}) { for (const e of g.userData.et) { const s = Math.max(0, Math.sin(t * 4 + e.userData.ph)); e.scale.setScalar(.3 + s * 1.4); e.rotation.y = t * 3; } }
