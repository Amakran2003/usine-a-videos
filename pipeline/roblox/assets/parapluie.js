// Parapluie : vieux parapluie à tenir dans une main (manche à crosse, baleines, toile à huit pans avec une pièce rapiécée) ; il s'ouvre et se ferme, et le vent peut le retourner. Options : couleur, piece (couleur de la pièce rapiécée, ou null), taille.
export const meta = { nom: 'parapluie', options: { couleur: '#ffd23a', piece: '#f2a93a', taille: 1 } };
// La poignée est à l'origine, le manche monte le long de +y (toile en haut, à y ≈ 3,4 × taille). Pour le tenir : poser le groupe à la main
// (getWorldPosition de perso.armR.children[1]) ; il reste droit, quelle que soit la pose du bras.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'parapluie';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const metal = WD.mat('#7a6a5a', { m: .4, r: .5 }), H = 3.4;
  WD.mesh(new T.CylinderGeometry(.06, .06, H, 6), metal, 0, H / 2, 0, s);
  const crosse = WD.mesh(new T.TorusGeometry(.28, .09, 6, 12, Math.PI), WD.mat('#7a4a28'), .28, 0, 0, s); crosse.rotation.z = Math.PI;
  WD.mesh(new T.CylinderGeometry(.1, .1, .5, 8), WD.mat('#7a4a28'), 0, .25, 0, s);
  const toile = new T.Group(); toile.position.y = H; s.add(toile);
  const tm = new T.MeshStandardMaterial({ color: opt.couleur, roughness: .75, side: T.DoubleSide });
  const cone = new T.ConeGeometry(2.6, 1.1, 8, 1, true); cone.translate(0, -.55, 0);
  const c = new T.Mesh(cone, tm); c.castShadow = true; toile.add(c);
  const bm = WD.mat('#5a4a3a');
  for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * Math.PI * 2; const b = WD.mesh(new T.BoxGeometry(.06, .06, 2.75), bm, Math.sin(a) * 1.3, -.58, Math.cos(a) * 1.3, toile); b.rotation.y = a; b.rotation.x = .4; b.castShadow = false; }
  if (opt.piece) { const p = WD.mesh(new T.BoxGeometry(.7, .06, .6), WD.mat(opt.piece), .2, -.68, 1.45, toile); p.rotation.x = .42; p.castShadow = false; }
  WD.mesh(new T.CylinderGeometry(.04, .07, .5, 6), metal, 0, .25, 0, toile);
  g.userData = { toile, opt };
  anime(g, 0, {});
  return g;
}
// o : ouvert (0 fermé .. 1 ouvert, 1 par défaut), retourne (0..1 : le vent le retourne en coupe), tremble (0..1)
export function anime(g, t, o = {}) {
  const u = g.userData, k = Math.max(0, Math.min(1, o.ouvert ?? 1)), r = Math.max(0, Math.min(1, o.retourne || 0));
  const w = (.14 + .86 * k) * (1 + r * .15), hy = (2.4 + (1 - 2.4) * k) * (1 - r) - 1.1 * r;
  u.toile.scale.set(w, Math.abs(hy) < .05 ? .05 : hy, w);
  const tr = (o.tremble || 0) * .12; u.toile.rotation.set(Math.sin(t * 23) * tr, 0, Math.cos(t * 19) * tr);
}
