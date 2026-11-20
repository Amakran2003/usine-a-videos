// Vague géante : immense mur d'eau turquoise (≈18 de haut, 80 de large à taille 1) dont la crête s'enroule vers l'avant, bordée d'écume blanche qui bouillonne, avec des embruns ; elle peut se dresser (monte) puis s'écraser et retomber (ecrase). Options : largeur, hauteur, eau, crete (couleur claire du haut), ecume.
export const meta = { nom: 'vague-geante', options: { largeur: 80, hauteur: 18, eau: '#1fb8cf', crete: '#7fe6f0', ecume: '#ffffff' } };
// posée à l'origine (pied du mur d'eau), elle avance vers +z (la crête penche vers +z)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'vague géante';
  const s = new T.Group(); g.add(s); const H = opt.hauteur / 18, L = opt.largeur;
  // profil (z vers l'avant, y vers le haut), extrudé sur toute la largeur
  const pts = [[-14, 0], [-8, 3], [-4, 8], [-1.5, 13], [1, 16.5], [4, 18], [7, 17.4], [8.8, 15.6], [8.6, 13.6], [7.2, 13.2], [6.2, 14.6], [4.4, 14.2], [3.2, 11], [3, 6], [4.5, 0]];
  const sh = new T.Shape(); pts.forEach(([z, y], i) => i ? sh.lineTo(z, y * H) : sh.moveTo(z, y * H));
  const geo = new T.ExtrudeGeometry(sh, { depth: L, bevelEnabled: true, bevelSize: .6, bevelThickness: .6, bevelSegments: 2, curveSegments: 6 });
  geo.translate(0, 0, -L / 2); geo.rotateY(-Math.PI / 2);
  const eau = new T.Mesh(geo, WD.mat(opt.eau, { vernis: .4, r: .3, e: opt.eau, ei: .25 })); eau.castShadow = true; eau.receiveShadow = true; s.add(eau);
  const haut = WD.mesh(WD.rbox(L, 2.4 * H, 5, 1), WD.mat(opt.crete, { vernis: .4, r: .3, e: opt.crete, ei: .25 }), 0, 16.6 * H, 3.6, s); haut.rotation.x = -.25;   // crête plus claire
  // écume le long de la crête et au pied
  const r = WD.rng(11), ecume = [], em = WD.mat(opt.ecume, { r: .5 });
  for (let k = 0; k < Math.round(L / 1.6); k++) {
    const x = -L / 2 + .8 + k * 1.6;
    ecume.push([WD.mesh(new T.SphereGeometry(1.1 + r() * .7, 10, 8), em, x, 16.8 * H + r() * .8, 4 + r() * 3, s), r() * 6, 16.8 * H]);
    if (k % 2 === 0) ecume.push([WD.mesh(new T.SphereGeometry(.9 + r() * .6, 10, 8), em, x, 13.6 * H, 8.2 + r() * .6, s), r() * 6, 13.6 * H]);
    if (k % 2 === 1) ecume.push([WD.mesh(new T.SphereGeometry(1.2 + r() * .6, 10, 8), em, x, .6, 5 + r(), s), r() * 6, .6]);
  }
  const embruns = []; for (let k = 0; k < 50; k++) { const m = WD.mesh(new T.SphereGeometry(.3 + r() * .3, 8, 6), em, (r() - .5) * L, 0, 0, s); m.castShadow = false; embruns.push([m, r(), r(), r()]); }
  g.userData = { s, ecume, embruns, H };
  anime(g, 0, {});
  return g;
}
// o.monte 0..1 (la vague sort de la mer et se dresse), o.ecrase 0..1 (elle s'écrase et retombe en écume)
export function anime(g, t, o = {}) {
  const u = g.userData, m = o.monte ?? 1, e = o.ecrase ?? 0;
  u.s.scale.set(1, Math.max(.02, m * (1 - e * .85)), 1 + e * .4); u.s.position.y = 0;
  for (const [b, ph, y0] of u.ecume) { b.position.y = y0 + Math.sin(t * 5 + ph) * .3; b.scale.setScalar(1 + Math.sin(t * 4 + ph) * .15 + e * .8); }
  for (const [b, a, c, d] of u.embruns) {
    const ph = (t * (.6 + d * .5) + a) % 1; b.visible = m > .3;
    b.position.y = 16 * u.H + ph * (4 + e * 10); b.position.z = 6 + ph * (4 + c * 4 + e * 6); b.scale.setScalar(1 - ph * .7);
  }
}
