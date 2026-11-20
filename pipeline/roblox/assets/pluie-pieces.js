// Pluie de pièces : des centaines de pièces d'or (ou de confettis) qui tombent du ciel en tournoyant sur une zone, en boucle. Options : genre ('pieces' | 'confettis'), nombre, largeur, profondeur, hauteur, vitesse, couleurs, graine.
export const meta = { nom: 'pluie-pieces', options: { genre: 'pieces', nombre: 400, largeur: 40, profondeur: 30, hauteur: 26, vitesse: 7, couleurs: ['#ff5a5f', '#ffb400', '#3db7ff', '#7bd65b', '#c86bff', '#ff8ac6'], graine: 9 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group();
  const geo = opt.genre === 'pieces' ? new T.CylinderGeometry(.34, .34, .09, 14) : new T.BoxGeometry(.4, .03, .26);
  const m = opt.genre === 'pieces' ? WD.mat('#ffd23a', { m: .7, r: .25, e: '#ffb000', ei: .25 }) : new T.MeshStandardMaterial({ roughness: .6 });
  const im = new T.InstancedMesh(geo, m, opt.nombre); im.frustumCulled = false; im.castShadow = false; g.add(im);
  const r = WD.rng(opt.graine); const seeds = Array.from({ length: opt.nombre }, () => [r(), r(), r(), r()]);
  if (opt.genre !== 'pieces') { const c = new T.Color(); for (let k = 0; k < opt.nombre; k++) im.setColorAt(k, c.set(opt.couleurs[k % opt.couleurs.length])); }
  g.userData = { im, seeds, opt, T };
  return g;
}
// depuis = secondes depuis le début de la pluie (les pièces partent du haut) ; sol = pièces qui s'arrêtent au sol
export function anime(g, t, o = {}) {
  const { im, seeds, opt, T } = g.userData; const d = Math.max(0, o.depuis ?? t);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(1, 1, 1), e = new T.Euler();
  for (let k = 0; k < seeds.length; k++) {
    const [a, b, c, dd] = seeds[k]; const v = opt.vitesse * (.7 + dd * .6); const fall = d * v - b * opt.hauteur * 1.5;
    let y = opt.hauteur - (((fall % (opt.hauteur * 1.2)) + opt.hauteur * 1.2) % (opt.hauteur * 1.2));
    if (fall < 0) y = opt.hauteur + 50;                               // pas encore partie
    p.set((a - .5) * opt.largeur + Math.sin(t * 2 + k) * .4, Math.max(.05, y), (c - .5) * opt.profondeur + Math.cos(t * 1.7 + k) * .4);
    e.set(t * (3 + dd * 4) + k, t * 2 + a * 6, k * .7); q.setFromEuler(e); m4.compose(p, q, s); im.setMatrixAt(k, m4);
  }
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
}
