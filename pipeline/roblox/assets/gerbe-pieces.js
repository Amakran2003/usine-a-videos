// Gerbe de pièces : des pièces d'or qui jaillissent d'un point (une main, un gant, un coffre) et retombent en tournoyant tout autour, où elles restent par terre. Options : nombre, hauteur (du point de départ au-dessus du sol), force, etendue, graine.
export const meta = { nom: 'gerbe-pieces', options: { nombre: 40, hauteur: 4, force: 9, etendue: 4, graine: 3 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'gerbe de pièces';
  const im = new T.InstancedMesh(new T.CylinderGeometry(.3, .3, .09, 14), WD.mat('#ffd23a', { m: .55, r: .28, e: '#ffb000', ei: .35 }), opt.nombre);
  im.frustumCulled = false; im.castShadow = false; g.add(im);
  const r = WD.rng(opt.graine); g.userData = { im, opt, T, seeds: Array.from({ length: opt.nombre }, () => [r(), r(), r(), r()]) };
  return g;
}
// depuis = secondes depuis le jaillissement (avant 0 : rien) ; le groupe est posé au sol sous le point de départ
export function anime(g, t, o = {}) {
  const { im, opt, T, seeds } = g.userData; const d = o.depuis ?? t; const G = 22;
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), e = new T.Euler();
  seeds.forEach(([a, b, c, dd], k) => {
    const delai = dd * .25, tt = d - delai;
    if (tt < 0) { s.setScalar(0); m4.compose(p.set(0, opt.hauteur, 0), q.identity(), s); im.setMatrixAt(k, m4); return; }
    const vy = opt.force * (.55 + .6 * b), vh = opt.etendue * (.35 + .9 * c), ang = a * Math.PI * 2;
    const tl = (vy + Math.sqrt(vy * vy + 2 * G * opt.hauteur)) / G, u = Math.min(tt, tl);
    const y = Math.max(.06, opt.hauteur + vy * u - G * u * u / 2);
    p.set(Math.cos(ang) * vh * u, y, Math.sin(ang) * vh * u);
    if (tt < tl) e.set(tt * (6 + dd * 6) + k, tt * 4 + a * 6, 0); else e.set(Math.PI / 2 * (k % 3 ? 0 : .2), a * 6, 0);
    q.setFromEuler(e); s.setScalar(1); m4.compose(p, q, s); im.setMatrixAt(k, m4);
  });
  im.instanceMatrix.needsUpdate = true;
}
