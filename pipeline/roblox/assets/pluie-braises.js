// Pluie de braises : des dizaines de braises brillantes (rouges, oranges, quelques bleues) qui tombent du ciel en tournoyant sur une zone, en boucle, comme crachées par un volcan. Options : nombre, bleues (part de bleues, 0..1), largeur, profondeur, hauteur, vitesse, taille, couleurs ([chaudes…]), bleu, graine.
export const meta = { nom: 'pluie-braises', options: { nombre: 90, bleues: .15, largeur: 50, profondeur: 40, hauteur: 30, vitesse: 5, taille: 1, couleurs: ['#ff3a12', '#ff7a1a', '#ffb02a'], bleu: '#2a8cff', graine: 4 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'pluie de braises';
  const geo = WD.rbox(.5 * opt.taille, .5 * opt.taille, .5 * opt.taille, .14);
  const r = WD.rng(opt.graine); const nb = Math.round(opt.nombre * opt.bleues), nc = opt.nombre - nb;
  const chaud = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ff5a1a', emissiveIntensity: 1.2, roughness: .5 }), nc);
  const bleu = new T.InstancedMesh(geo, WD.mat(opt.bleu, { e: opt.bleu, ei: 2 }), Math.max(1, nb));
  const c = new T.Color(); for (let k = 0; k < nc; k++) chaud.setColorAt(k, c.set(opt.couleurs[k % opt.couleurs.length]));
  for (const im of [chaud, bleu]) { im.frustumCulled = false; im.castShadow = false; g.add(im); }
  bleu.count = nb;
  const seeds = Array.from({ length: opt.nombre }, () => [r(), r(), r(), r()]);
  g.userData = { chaud, bleu, nc, nb, seeds, opt, T };
  return g;
}
export function anime(g, t, o = {}) {
  const { chaud, bleu, nc, seeds, opt, T } = g.userData; const H = opt.hauteur, v0 = opt.vitesse * (o.vitesse ?? 1);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(1, 1, 1), e = new T.Euler();
  seeds.forEach(([a, b, c, d], k) => {
    const v = v0 * (.7 + d * .6), y = H - ((((b * H + t * v) % H) + H) % H);
    p.set((a - .5) * opt.largeur + (H - y) * (.15 + d * .1), y + .2, (c - .5) * opt.profondeur + Math.sin(t * 1.3 + k) * .4);
    e.set(t * (2 + d * 3) + k, t * 2.4 + a * 6, k); q.setFromEuler(e); s.setScalar(.75 + .35 * Math.sin(t * 9 + k)); m4.compose(p, q, s);
    if (k < nc) chaud.setMatrixAt(k, m4); else bleu.setMatrixAt(k - nc, m4);
  });
  chaud.instanceMatrix.needsUpdate = true; bleu.instanceMatrix.needsUpdate = true;
}
