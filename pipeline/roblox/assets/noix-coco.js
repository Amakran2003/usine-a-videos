// Noix de coco à boire : noix de coco brune ouverte (≈0,7 de large) avec une paille et une petite ombrelle colorée, à tenir dans une main pour trinquer. Options : ombrelle (couleur), taille.
export const meta = { nom: 'noix-coco', options: { ombrelle: '#ff8ac6', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'noix de coco'; g.scale.setScalar(opt.taille);
  WD.mesh(new T.SphereGeometry(.38, 14, 10), WD.mat('#7a4a28', { r: .9 }), 0, 0, 0, g);
  WD.mesh(new T.CylinderGeometry(.26, .26, .05, 14), WD.mat('#f8f4e8'), 0, .3, 0, g);
  const p = WD.mesh(new T.CylinderGeometry(.03, .03, .8, 6), WD.mat('#ff5a5f'), .1, .62, 0, g); p.rotation.z = -.25;
  const om = WD.mesh(new T.ConeGeometry(.32, .16, 8), WD.mat(opt.ombrelle), -.12, .85, 0, g); om.rotation.z = .3;
  return g;
}
