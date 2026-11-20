// Lunettes de soleil : énormes lunettes de soleil à monture fluo et verres miroir qui brillent, à poser sur la tête d'un personnage (perso.head.add(...)), juste devant les yeux. Options : monture, verres, taille.
export const meta = { nom: 'lunettes-soleil', options: { monture: '#c6ff3d', verres: '#1a1030', taille: 1 } };
// Repère de la tête d'un personnage : les yeux sont en (±0,18, 0,65, 0,66).
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'lunettes de soleil';
  const s = new T.Group(); s.scale.setScalar(opt.taille); s.position.set(0, .66, .7); g.add(s);
  const mont = WD.mat(opt.monture, { vernis: .9, r: .3, e: opt.monture, ei: .25 });
  const verre = new T.MeshStandardMaterial({ color: opt.verres, roughness: .05, metalness: .9, emissive: '#5a2a9a', emissiveIntensity: .35 });
  for (const sx of [-1, 1]) {
    WD.mesh(WD.rbox(.56, .44, .1, .14), mont, sx * .3, 0, 0, s);
    const v = WD.mesh(WD.rbox(.46, .34, .06, .12), verre, sx * .3, 0, .04, s); v.castShadow = false;
    const reflet = new T.Mesh(new T.PlaneGeometry(.1, .26), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55 })); reflet.position.set(sx * .3 - .1, .02, .08); reflet.rotation.z = -.5; s.add(reflet);
    WD.mesh(WD.rbox(.08, .1, .62, .03), mont, sx * .6, .08, -.3, s);                           // branches
  }
  WD.mesh(WD.rbox(.16, .07, .07, .03), mont, 0, .08, 0, s);                                    // pont
  return g;
}
