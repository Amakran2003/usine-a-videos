// Pluie de ballons d'eau : des centaines de gros ballons d'eau colorés (≈1,3 de large, gros comme des pastèques) qui tombent sur une zone et éclatent au sol en gerbes d'eau bleue, en boucle. Options : nombre, largeur, profondeur, hauteur, vitesse, taille, couleurs, graine.
export const meta = { nom: 'pluie-ballons-eau', options: { nombre: 260, largeur: 50, profondeur: 40, hauteur: 30, vitesse: 14, taille: 1, couleurs: ['#ff5a5f', '#ffb400', '#3db7ff', '#7bd65b', '#c86bff', '#ff8ac6', '#35d0c0'], graine: 21 } };
// origine au sol au centre de la zone
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'ballons d\'eau'; const n = opt.nombre;
  const geo = new T.SphereGeometry(.65 * opt.taille, 12, 10); geo.scale(1, 1.15, 1);
  const im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ roughness: .2, metalness: .05 }), n); im.frustumCulled = false; im.castShadow = false; g.add(im);
  const sg = new T.InstancedMesh(new T.SphereGeometry(.5, 10, 6), new T.MeshStandardMaterial({ color: '#8fe0ff', roughness: .1, emissive: '#3db7ff', emissiveIntensity: .25 }), n * 4); sg.frustumCulled = false; sg.castShadow = false; g.add(sg);
  const c = new T.Color(); for (let k = 0; k < n; k++) im.setColorAt(k, c.set(opt.couleurs[k % opt.couleurs.length]));
  const r = WD.rng(opt.graine); g.userData = { im, sg, opt, T, seeds: Array.from({ length: n }, () => [r(), r(), r(), r()]) };
  anime(g, 0, { depuis: -1 });
  return g;
}
// depuis = secondes depuis le début de la pluie (les premiers ballons partent du haut)
export function anime(g, t, o = {}) {
  const { im, sg, opt, T, seeds } = g.userData; const d = o.depuis ?? t, H = opt.hauteur, cyc = H / opt.vitesse + .6;
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), e = new T.Euler();
  for (let k = 0; k < seeds.length; k++) {
    const [a, b, c, dd] = seeds[k]; const x = (a - .5) * opt.largeur, z = (c - .5) * opt.profondeur;
    const u = d - b * cyc * 1.6; const ph = u < 0 ? -1 : u % cyc; const fall = ph * opt.vitesse * (.85 + dd * .3);
    const y = H - fall; const vole = ph >= 0 && y > .5;
    p.set(x, vole ? y : -50, z); e.set(Math.sin(t * 3 + k) * .3, k, Math.cos(t * 2 + k) * .3); q.setFromEuler(e); s.setScalar(1); m4.compose(p, q, s); im.setMatrixAt(k, m4);
    const tb = ph >= 0 && !vole ? (ph - (H - .5) / (opt.vitesse * (.85 + dd * .3))) : -1;      // temps depuis l'éclatement
    for (let j = 0; j < 4; j++) {
      const ang = j * 1.57 + k, ok = tb >= 0 && tb < .5, v = tb * (5 + j);
      p.set(x + Math.cos(ang) * v * .6, ok ? .3 + v * .9 - tb * tb * 16 : -50, z + Math.sin(ang) * v * .6); s.setScalar(ok ? (1 - tb * 1.6) * opt.taille : 0); q.identity(); m4.compose(p, q, s); sg.setMatrixAt(k * 4 + j, m4);
    }
  }
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; sg.instanceMatrix.needsUpdate = true;
}
