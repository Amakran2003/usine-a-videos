// Déambulateur : cadre de marche à 4 pieds (2 roues devant) avec poignées, à poser devant un personnage (poignées côté -z, roues côté +z). Options : couleur, poignees, taille.
export const meta = { nom: 'deambulateur', options: { couleur: '#c8ccd6', poignees: '#3a3f8f', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.scale.setScalar(opt.taille);
  const tube = WD.mat(opt.couleur, { m: .6, r: .3 }); const H = 2.5;
  for (const x of [-1.15, 1.15]) {
    for (const z of [-.75, .75]) WD.mesh(new T.CylinderGeometry(.09, .09, H, 8), tube, x, H / 2 + .1, z, g);
    WD.mesh(new T.CylinderGeometry(.09, .09, 1.6, 8), tube, x, H, 0, g).rotation.x = Math.PI / 2;
    WD.mesh(WD.rbox(.3, .3, .7, .12), WD.mat(opt.poignees), x, H + .12, -.6, g);
    const w = WD.mesh(new T.CylinderGeometry(.28, .28, .18, 14), WD.mat('#2a2a30'), x, .28, .75, g); w.rotation.z = Math.PI / 2;
  }
  WD.mesh(new T.CylinderGeometry(.09, .09, 2.3, 8), tube, 0, H, .75, g).rotation.z = Math.PI / 2;
  WD.mesh(new T.CylinderGeometry(.08, .08, 2.3, 8), tube, 0, 1, .75, g).rotation.z = Math.PI / 2;
  return g;
}
