// Robe de mariée : grande jupe blanche en cloche avec un nœud rose et un petit bouquet, à mettre sur un personnage (perso.body.add(...)) ; partie 'voile' : voile blanc avec une couronne de fleurs, à poser sur la tête (perso.head.add(...)). Options : partie ('robe' | 'voile'), couleur, fleurs.
export const meta = { nom: 'robe-mariee', options: { partie: 'robe', couleur: '#ffffff', fleurs: '#ff7ab8' } };
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = opt.partie === 'voile' ? 'voile' : 'robe de mariée';
  const b = WD.mat(opt.couleur, { vernis: .4, r: .45 }), fl = WD.mat(opt.fleurs, { vernis: .5 });
  if (opt.partie === 'voile') {
    const v = new T.Mesh(new T.CylinderGeometry(.75, 1.05, 1.9, 20, 1, true, Math.PI * .35, Math.PI * 1.3), new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .75, side: T.DoubleSide, roughness: .6 }));
    v.position.set(0, .55, -.1); g.add(v);
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .38; WD.mesh(new T.SphereGeometry(.14, 10, 8), k % 2 ? fl : WD.mat('#ffe14d', { vernis: .5 }), Math.sin(a) * .74 * -1, 1.42, Math.cos(a) * .7 * -1 + .02, g); }
    return g;
  }
  WD.mesh(new T.CylinderGeometry(1.05, 1.75, 1.9, 24), b, 0, .98, 0, g);                       // jupe (au-dessus des pieds)
  WD.mesh(new T.TorusGeometry(1.05, .12, 8, 24), WD.mat(opt.fleurs, { vernis: .5 }), 0, 1.9, 0, g).rotation.x = Math.PI / 2;
  WD.mesh(WD.rbox(.5, .35, .2, .12), fl, 0, 1.95, 1.08, g);
  return g;
}
