// Feu d'artifice : des fusées montent en traînée lumineuse puis éclatent en gerbes d'étincelles colorées dans le ciel, qui retombent et s'éteignent ; une gerbe peut dessiner un motif lisible (une tête de licorne : tête ronde, grands yeux, sourire, corne et crinière). Options : gerbes ([[x, y, z, départ (s), motif ('boule' | 'licorne'), taille], …] relatifs au groupe), nombre (étincelles par gerbe), couleurs, graine.
export const meta = { nom: 'feu-artifice', options: { gerbes: [[0, 30, 0, 0, 'licorne', 9], [-16, 26, -4, .5, 'boule', 6], [15, 24, -2, .9, 'boule', 6]], nombre: 320, couleurs: ['#ff3df2', '#3df5ff', '#ffe03d', '#7dff6a', '#ff8a3d'], graine: 7 } };
// points d'un motif dans le plan (x, y), rayon ~1 ; chaque point : [x, y, couleur]
function motif(nom, n, r, couleurs) {
  const P = [];
  if (nom === 'licorne') {
    const add = (x, y, c) => P.push([x, y, c]);
    const tete = Math.floor(n * .42);
    for (let k = 0; k < tete; k++) {                                                           // contour de tête arrondie (carré aux coins ronds)
      const a = k / tete * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 4;
      add(Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * .85, Math.sign(s) * Math.pow(Math.abs(s), 2 / e) * .78 - .1, '#ff8ad8');
    }
    for (const sx of [-1, 1]) for (let k = 0; k < Math.floor(n * .06); k++) { const a = k * 2.4, d = Math.sqrt(k / (n * .06)) * .16; add(sx * .32 + Math.cos(a) * d, .02 + Math.sin(a) * d * 1.25, '#3df5ff'); }
    for (let k = 0; k < Math.floor(n * .08); k++) { const a = Math.PI * (1.15 + .7 * k / (n * .08)); add(Math.cos(a) * .32, -.3 + Math.sin(a) * .2, '#ffffff'); }
    const corne = Math.floor(n * .12);
    for (let k = 0; k < corne; k++) { const u = k / corne, side = k % 2 ? 1 : -1; add(side * .17 * (1 - u) + .05 * u, .68 + u * .75, '#ffe03d'); }
    const crin = ['#ff5a8a', '#ffb43a', '#ffe14d', '#6be36b', '#3db7ff', '#a86bff'];
    while (P.length < n) { const k = P.length; const u = (k % 23) / 23; add(.88 + Math.sin(u * 9) * .08 + (k % 3) * .06, .6 - u * 1.3, crin[k % 6]); }
    return P.slice(0, n).map(([x, y, c]) => [x * r, y * r, c]);
  }
  for (let k = 0; k < n; k++) { const a = k * 2.399, z = 1 - 2 * (k + .5) / n, s = Math.sqrt(1 - z * z); P.push([Math.cos(a) * s * r, z * r, couleurs[k % couleurs.length], Math.sin(a) * s * r]); }
  return P;
}
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = "feu d'artifice";
  const total = opt.gerbes.length * (opt.nombre + 8);
  const im = new T.InstancedMesh(new T.SphereGeometry(.28, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, fog: false }), total);
  im.frustumCulled = false; im.castShadow = false; g.add(im);
  const r = WD.rng(opt.graine), col = new T.Color(); let i = 0; const gerbes = [];
  for (const [x, y, z, dep, nom = 'boule', taille = 6] of opt.gerbes) {
    const pts = motif(nom, opt.nombre, taille, opt.couleurs).map(p => ({ x: p[0], y: p[1], z: p[3] ?? (r() - .5) * .6, c: p[2], j: r() }));
    const g0 = { x, y, z, dep, nom, i0: i, pts }; gerbes.push(g0);
    for (const p of pts) im.setColorAt(i++, col.set(p.c));
    for (let k = 0; k < 8; k++) im.setColorAt(i++, col.set('#fff3c0'));                       // la traînée de la fusée
  }
  g.userData = { im, gerbes, T, montee: 1.1 };
  return g;
}
// depuis = secondes depuis le début du spectacle (avant 0 : rien) ; tenue = durée pendant laquelle un motif reste net avant de tomber
export function anime(g, t, o = {}) {
  const { im, gerbes, T, montee } = g.userData; const d = o.depuis ?? t, tenue = o.tenue ?? 2.2;
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3();
  const pose = (k, x, y, z, sc) => { s.setScalar(Math.max(0, sc)); p.set(x, y, z); m4.compose(p, q, s); im.setMatrixAt(k, m4); };
  for (const G of gerbes) {
    const tt = d - G.dep, n = G.pts.length;
    for (let k = 0; k < 8; k++) {                                                              // fusée qui monte
      const u = WD_clamp(tt / montee) - k * .03, vis = tt > 0 && tt < montee;
      pose(G.i0 + n + k, G.x + Math.sin(u * 9) * .2, G.y * Math.max(0, u), G.z, vis ? (1 - k / 8) * 1.2 : 0);
    }
    const e = tt - montee;
    G.pts.forEach((pt, k) => {
      if (e < 0) { pose(G.i0 + k, 0, -100, 0, 0); return; }
      const ouv = 1 - Math.pow(1 - WD_clamp(e / .45), 3), chute = Math.max(0, e - (G.nom === 'licorne' ? tenue : .6));
      const sc = (G.nom === 'licorne' ? 1.15 : 1) * (1 - WD_clamp(chute / 1.6)) * (.75 + .5 * Math.abs(Math.sin(t * 9 + k)));
      pose(G.i0 + k, G.x + pt.x * ouv, G.y + pt.y * ouv - chute * chute * 1.2 - (1 - ouv) * 0, G.z + pt.z * ouv, sc);
    });
  }
  im.instanceMatrix.needsUpdate = true;
}
const WD_clamp = (x) => Math.max(0, Math.min(1, x));
