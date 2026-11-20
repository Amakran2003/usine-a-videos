// Table de collection : petite table (≈2,4 de haut, 4 de large) sur laquelle une collection est rangée bien en ordre : fusées miniatures par taille, boutons triés par couleur ou cailloux classés dans une boîte à cases ; face vers +z. Options : genre ('fusees' | 'boutons' | 'cailloux'), nappe, largeur ; anime(g, t, {montre: n}) n'affiche que les n premiers éléments.
export const meta = { nom: 'table-collection', options: { genre: 'fusees', nappe: '#ffffff', largeur: 4 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'table de collection'; const L = opt.largeur;
  const bois = WD.mat('#a46a3c'); const y = 2.3;
  WD.mesh(WD.rbox(L, .2, 2, .05), bois, 0, y - .1, 0, g); WD.mesh(WD.rbox(L + .1, .08, 2.1, .03), WD.mat(opt.nappe), 0, y + .02, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) WD.mesh(WD.rbox(.2, y - .2, .2, .04), bois, sx * (L / 2 - .2), (y - .2) / 2, sz * .8, g);
  const items = [];
  if (opt.genre === 'fusees') {
    const cs = ['#ff5a5f', '#3db7ff', '#ffb400', '#7bd65b', '#c86bff', '#ff8c3a'];
    for (let k = 0; k < 6; k++) {
      const s = .45 + k * .14, f = new T.Group(); f.position.set(-L / 2 + .45 + k * (L - .9) / 5, y + .06, 0); g.add(f);
      WD.mesh(new T.CylinderGeometry(.16 * s * 2, .16 * s * 2, 1.1 * s, 12), WD.mat('#f4f4f4'), 0, .55 * s + .25 * s, 0, f);
      WD.mesh(new T.ConeGeometry(.32 * s, .55 * s, 12), WD.mat(cs[k]), 0, 1.35 * s + .27 * s, 0, f);
      for (let a = 0; a < 3; a++) { const fi = WD.mesh(WD.rbox(.06, .4 * s, .35 * s, .02), WD.mat(cs[k]), Math.sin(a * 2.1) * .3 * s, .3 * s, Math.cos(a * 2.1) * .3 * s, f); fi.rotation.y = a * 2.1; }
      items.push(f);
    }
  } else if (opt.genre === 'boutons') {
    const cs = ['#ff5a5f', '#ffb400', '#ffe14d', '#7bd65b', '#3db7ff', '#c86bff'];
    cs.forEach((c, k) => { const p = new T.Group(); p.position.set(-L / 2 + .45 + k * (L - .9) / 5, y + .06, .1); g.add(p); for (let i = 0; i < 5; i++) { const b = WD.mesh(new T.CylinderGeometry(.22, .22, .08, 14), WD.mat(c), (i % 2) * .08, .05 + i * .09, (i % 3) * .05, p); b.castShadow = false; } items.push(p); });
  } else {
    WD.mesh(WD.rbox(L - .4, .2, 1.6, .05), WD.mat('#7a4a28'), 0, y + .15, 0, g); const r = WD.rng(8);
    const cs = ['#9aa0a8', '#c8b49a', '#e8e2d6', '#6a6f78', '#b0784a', '#f2c9c0', '#8fb0c8', '#d0d0c0'];
    for (let k = 0; k < 8; k++) { const cx = -L / 2 + .7 + (k % 4) * (L - 1.4) / 3, cz = k < 4 ? -.4 : .4; WD.mesh(WD.rbox(.8, .1, .7, .02), WD.mat('#5a3a20'), cx, y + .27, cz, g); const s = WD.mesh(new T.SphereGeometry(.22 + r() * .08, 10, 8), WD.mat(cs[k]), cx, y + .4, cz, g); s.scale.y = .65; items.push(s); }
  }
  g.userData = { items };
  return g;
}
// montre = nombre d'éléments posés (les autres sont cachés) : on voit la collection se ranger
export function anime(g, t, o = {}) { const it = g.userData.items; const n = o.montre ?? it.length; it.forEach((m, k) => { m.visible = k < n; }); }
