// Mégaphone : porte-voix blanc et rouge (≈1,6 de long) avec poignée, pavillon vers +z, à tenir dans une main. Options : couleur, pavillon (couleur du bord), taille.
export const meta = { nom: 'megaphone', options: { couleur: '#ffffff', pavillon: '#e8312a', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'mégaphone'; g.scale.setScalar(opt.taille);
  const c = WD.mesh(new T.CylinderGeometry(.22, .75, 1.5, 16, 1, true), new T.MeshStandardMaterial({ color: opt.couleur, roughness: .4, side: T.DoubleSide }), 0, 0, .45, g); c.rotation.x = Math.PI / 2;
  const bord = WD.mesh(new T.TorusGeometry(.74, .08, 8, 20), WD.mat(opt.pavillon), 0, 0, 1.2, g);
  WD.mesh(new T.CylinderGeometry(.24, .24, .5, 12), WD.mat(opt.pavillon), 0, 0, -.5, g).rotation.x = Math.PI / 2;
  WD.mesh(WD.rbox(.22, .6, .26, .06), WD.mat('#333'), 0, -.4, -.25, g);
  return g;
}
