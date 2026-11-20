// Bulle de souvenir : grosse bulle transparente et irisée (≈1,6 de large à taille 1) qui flotte doucement autour d'une tête, avec un petit objet miniature à l'intérieur (un souvenir : on met dedans ce qu'on veut, userData.dedans) ; elle peut éclater. Options : couleur (reflet), taille.
export const meta = { nom: 'bulle-souvenir', options: { couleur: '#bfe8ff', taille: 1 } };
// Centre de la bulle à l'origine. Mets la miniature dans g.userData.dedans (ex. dedans.add(Bus.build(WD)) puis dedans.scale.setScalar(.1)).
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'bulle de souvenir';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const m = new T.MeshPhysicalMaterial({ color: opt.couleur, transparent: true, opacity: .28, roughness: .05, clearcoat: 1, iridescence: .8, depthWrite: false });
  const b = new T.Mesh(new T.SphereGeometry(.8, 28, 20), m); b.renderOrder = 3; s.add(b);
  WD.mesh(new T.SphereGeometry(.14, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 }), -.34, .38, .55, s).castShadow = false;
  const dedans = new T.Group(); s.add(dedans);
  g.userData = { s, dedans, b, taille: opt.taille };
  return g;
}
// flotte (t), apparait 0..1 (gonfle), eclate 0..1 (grossit et disparaît)
export function anime(g, t, o = {}) {
  const u = g.userData, ap = o.apparait ?? 1, ec = o.eclate ?? 0;
  const k = ap < 1 ? WD_back(ap) : 1; u.s.position.y = Math.sin(t * 1.8 + (o.phase || 0)) * .15;
  u.s.scale.setScalar(k * (1 + ec * .6) * u.taille); u.dedans.rotation.y = Math.sin(t * .9 + (o.phase || 0)) * .5;
  g.visible = ap > 0 && ec < 1;
}
function WD_back(x) { x = Math.max(0, Math.min(1, x)); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
