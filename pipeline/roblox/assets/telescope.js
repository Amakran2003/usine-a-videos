// Télescope : lunette astronomique blanche et bleue (≈3 de haut) sur un trépied, tube orientable, oculaire vers -z. Options : couleur, bande, hauteur (du pivot), inclinaison (radians, tube vers le ciel côté +z).
export const meta = { nom: 'telescope', options: { couleur: '#f4f4f4', bande: '#2b59c3', hauteur: 2.6, inclinaison: .6 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'télescope'; const h = opt.hauteur;
  const metal = WD.mat('#3a3f48', { m: .5, r: .4 });
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; const p = WD.mesh(WD.rbox(.14, h + .2, .14, .05), metal, Math.sin(a) * .55, h / 2, Math.cos(a) * .55, g); p.rotation.set(Math.cos(a) * .22, 0, -Math.sin(a) * .22); }
  const piv = new T.Group(); piv.position.y = h; piv.rotation.x = -opt.inclinaison; g.add(piv);
  const tube = WD.mesh(new T.CylinderGeometry(.42, .34, 3.2, 16), WD.mat(opt.couleur), 0, 0, .6, piv); tube.rotation.x = Math.PI / 2;
  WD.mesh(new T.CylinderGeometry(.47, .47, .35, 16), WD.mat(opt.bande), 0, 0, 2.1, piv).rotation.x = Math.PI / 2;
  WD.mesh(new T.CylinderGeometry(.47, .47, .25, 16), WD.mat(opt.bande), 0, 0, -.2, piv).rotation.x = Math.PI / 2;
  WD.mesh(new T.CylinderGeometry(.12, .12, .5, 10), metal, 0, 0, -1.2, piv).rotation.x = Math.PI / 2;
  WD.mesh(new T.CylinderGeometry(.42, .42, .05, 16), WD.mat('#9ad0ff', { r: .1, m: .3 }), 0, 0, 2.29, piv).rotation.x = Math.PI / 2;
  g.userData = { piv, oculaire: new T.Vector3(0, h, -1.4) };
  return g;
}
