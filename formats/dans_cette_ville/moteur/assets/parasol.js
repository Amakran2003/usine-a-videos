// Parasol de plage : grand parasol à rayures (≈5 de large, 5,4 de haut) planté dans le sable, toile à huit pans. Options : couleurs (deux couleurs en alternance), hauteur, largeur, inclinaison.
export const meta = { nom: 'parasol', options: { couleurs: ['#ff5a5f', '#ffffff'], hauteur: 5.4, largeur: 5, inclinaison: .12 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'parasol';
  const tige = new T.Group(); tige.rotation.z = opt.inclinaison; g.add(tige); const h = opt.hauteur, R = opt.largeur / 2;
  WD.mesh(new T.CylinderGeometry(.09, .09, h, 8), WD.mat('#f4f4f4'), 0, h / 2, 0, tige);
  for (let k = 0; k < 8; k++) {
    const m = new T.Mesh(new T.ConeGeometry(R, 1.3, 8, 1, true, k * Math.PI / 4, Math.PI / 4), new T.MeshStandardMaterial({ color: opt.couleurs[k % opt.couleurs.length], roughness: .8, side: T.DoubleSide }));
    m.position.y = h - .2; m.castShadow = true; tige.add(m);
  }
  WD.mesh(new T.SphereGeometry(.16, 8, 6), WD.mat('#f4f4f4'), 0, h + .5, 0, tige);
  return g;
}
