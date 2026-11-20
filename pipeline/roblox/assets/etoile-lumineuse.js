// Étoile lumineuse : petite étoile à cinq branches qui brille (≈1 de large) et tourne sur elle-même ; pour un niveau offert, un bonus, une étincelle. Options : couleur, taille.
export const meta = { nom: 'etoile-lumineuse', options: { couleur: '#ffe066', taille: 1 } };
let geo = null;
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o };
  if (!geo) { const sh = new T.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = k % 2 ? .22 : .5; k ? sh.lineTo(Math.sin(a) * r, Math.cos(a) * r) : sh.moveTo(0, r); } geo = new T.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: true, bevelThickness: .05, bevelSize: .04, bevelSegments: 1 }); geo.translate(0, 0, -.08); }
  const g = new T.Group(); g.scale.setScalar(opt.taille);
  const m = WD.mesh(geo, new T.MeshStandardMaterial({ color: opt.couleur, emissive: opt.couleur, emissiveIntensity: 1.4, roughness: .3, toneMapped: false }), 0, 0, 0, g); m.castShadow = false;
  const halo = new T.Mesh(new T.SphereGeometry(.6, 12, 8), new T.MeshBasicMaterial({ color: opt.couleur, transparent: true, opacity: .25, depthWrite: false, toneMapped: false })); g.add(halo);
  return g;
}
export function anime(g, t, o = {}) { g.rotation.y = t * 5 + (o.phase || 0); const s = 1 + .12 * Math.sin(t * 9 + (o.phase || 0)); g.children[1].scale.setScalar(s); }
