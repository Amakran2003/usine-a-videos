// Pain en étoile : gros pain doré en forme d'étoile à cinq branches (≈1,6 de large), bien gonflé, avec des entailles et du sucre, à tenir à deux mains ou poser sur une table, face vers +z. Options : couleur, taille.
export const meta = { nom: 'pain-etoile', options: { couleur: '#e0a24a', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.scale.setScalar(opt.taille);
  const sh = new T.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = k % 2 ? .38 : .82; k ? sh.lineTo(Math.sin(a) * r, Math.cos(a) * r) : sh.moveTo(0, r); }
  const geo = new T.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: true, bevelThickness: .14, bevelSize: .12, bevelSegments: 3 }); geo.translate(0, 0, -.15);
  WD.mesh(geo, WD.mat(opt.couleur, { r: .55 }), 0, 0, 0, g);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const e = WD.mesh(WD.rbox(.06, .32, .05, .02), WD.mat('#b8722e'), Math.sin(a) * .45, Math.cos(a) * .45, .3, g); e.rotation.z = -a; }
  WD.mesh(new T.SphereGeometry(.16, 10, 8), WD.mat('#fff6e0'), 0, 0, .3, g).scale.z = .4;
  return g;
}
