// Braise : petite braise brillante (≈0,9 de large) qui rougeoie, crépite et tourne ; rouge, bleue ou dorée ; elle peut s'éteindre en caillou gris qui fume. Options : couleur ('rouge' | 'bleue' | 'doree' ou une couleur), taille, etincelles (nombre d'étincelles autour).
export const meta = { nom: 'braise', options: { couleur: 'rouge', taille: 1, etincelles: 0 } };
const TEINTES = { rouge: ['#ff3a12', '#ffc04a'], bleue: ['#1f7dff', '#a8e8ff'], doree: ['#ffb400', '#fff3a0'] };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'braise';
  const [c1, c2] = TEINTES[opt.couleur] || [opt.couleur, '#ffffff'];
  const coeur = new T.Group(); coeur.scale.setScalar(opt.taille); g.add(coeur);
  const chaud = WD.mat(c1, { e: c1, ei: 1.7, r: .4 }), vif = WD.mat(c2, { e: c2, ei: 2.2, r: .3 }), froid = WD.mat('#5e5a58', { r: .95 });
  const a = WD.mesh(WD.rbox(.7, .7, .7, .22), chaud, 0, 0, 0, coeur); a.rotation.set(.6, .4, .2); a.castShadow = false;
  const b = WD.mesh(WD.rbox(.42, .42, .42, .14), vif, .2, .22, .16, coeur); b.rotation.set(.2, .9, .5); b.castShadow = false;
  const halo = new T.Mesh(new T.SphereGeometry(.8, 16, 12), new T.MeshBasicMaterial({ color: c2, transparent: true, opacity: .3, depthWrite: false, fog: false })); coeur.add(halo);
  const flammes = new T.Group(); coeur.add(flammes);
  for (let k = 0; k < 3; k++) { const f = WD.mesh(new T.ConeGeometry(.2, .6, 6), k === 1 ? vif : chaud, (k - 1) * .22, .55 + (k === 1) * .12, 0, flammes); f.castShadow = false; }
  const fumee = new T.Group(); g.add(fumee); const fm = new T.MeshBasicMaterial({ color: '#d8d4d0', transparent: true, opacity: .45, depthWrite: false });
  for (let k = 0; k < 4; k++) fumee.add(new T.Mesh(new T.SphereGeometry(.35, 10, 8), fm));
  const sparks = []; const sm = WD.mat(c2, { e: c2, ei: 2.5 });
  for (let k = 0; k < opt.etincelles; k++) { const s = WD.mesh(new T.OctahedronGeometry(.13 * opt.taille), sm, 0, 0, 0, g); s.castShadow = false; sparks.push(s); }
  g.userData = { coeur, a, b, halo, flammes, fumee, sparks, chaud, froid, opt, fm };
  return g;
}
// eteinte 0..1 : 0 = braise vive, 1 = caillou gris (fumée entre les deux) ; depuis = secondes depuis l'extinction (fumée qui monte)
export function anime(g, t, o = {}) {
  const u = g.userData, e = o.eteinte ?? 0, vive = e < .5;
  u.coeur.rotation.set(o.fixe ? 0 : t * 2.1, o.fixe ? 0 : t * 2.7, 0);
  u.a.material = vive ? u.chaud : u.froid; u.b.visible = vive; u.halo.visible = vive; u.flammes.visible = e < .3;
  u.halo.scale.setScalar(1 + .14 * Math.sin(t * 13 + u.opt.taille * 3));
  u.flammes.children.forEach((f, k) => { f.scale.y = .8 + .4 * Math.abs(Math.sin(t * 11 + k * 2)); });
  u.fumee.visible = e > 0; const d = o.depuis ?? t;
  u.fumee.children.forEach((s, k) => { const ph = ((d * .8 + k / 4) % 1); s.position.set(Math.sin(k * 2.3 + d) * .25, .3 + ph * 2.2, Math.cos(k * 1.7) * .2); s.scale.setScalar(.5 + ph * 1.4); });
  u.fm.opacity = .5 * Math.min(1, e * 2);
  u.sparks.forEach((s, k) => { const a = t * 3 + k * 2.4, r = .9 + .3 * Math.sin(t * 5 + k); s.position.set(Math.cos(a) * r, Math.sin(t * 4 + k * 1.3) * .6 - k * .12, Math.sin(a) * r); s.rotation.set(t * 4, t * 3 + k, 0); });
}
