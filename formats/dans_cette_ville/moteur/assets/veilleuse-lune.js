// Veilleuse lune : petite veilleuse en forme de croissant de lune endormi (≈1 de haut) sur un petit socle, qui s'allume plus ou moins fort et peut clignoter faiblement. Options : couleur, taille.
export const meta = { nom: 'veilleuse-lune', options: { couleur: '#ffe680', taille: 1 } };
// Origine au pied, face vers +z.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'veilleuse';
  const k = new T.Group(); k.scale.setScalar(opt.taille); g.add(k);
  WD.mesh(new T.CylinderGeometry(.32, .38, .18, 18), WD.mat('#f2f2ff', { vernis: .6 }), 0, .09, 0, k);
  const luneM = new T.MeshStandardMaterial({ color: WD.vif(opt.couleur), emissive: opt.couleur, emissiveIntensity: 0, roughness: .4 });
  const lune = new T.Mesh(new T.TorusGeometry(.36, .17, 14, 28, Math.PI * 1.25), luneM); lune.position.set(0, .62, 0); lune.rotation.z = Math.PI * .62; k.add(lune);
  const yeux = WD.yeux(k, { x: .2, y: .62, z: .1, ecart: .14, taille: .045 }); yeux.cligne(.85);
  const haloM = new T.MeshBasicMaterial({ color: opt.couleur, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  const halo = new T.Mesh(new T.SphereGeometry(.75, 18, 12), haloM); halo.position.y = .62; k.add(halo);
  const lum = new T.PointLight(opt.couleur, 0, 6, 1.6); lum.position.set(0, .7, .4); k.add(lum);
  g.userData = { luneM, haloM, lum };
  return g;
}
// lumiere 0..1 ; clignote 0..1 (la lumière vacille)
export function anime(g, t, o = {}) {
  const u = g.userData; const v = 1 - (o.clignote ?? 0) * (.5 + .5 * Math.sin(t * 9) * Math.sin(t * 3.7)); const L = (o.lumiere ?? 0) * v;
  u.luneM.emissiveIntensity = 1.6 * L; u.haloM.opacity = .35 * L; u.lum.intensity = 6 * L;
}
