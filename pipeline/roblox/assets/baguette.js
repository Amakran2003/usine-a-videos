// Baguette : baguette de pain dorée (≈2,4 de long) avec ses entailles, à tenir dans une main ; trempée, elle devient molle, pend et goutte. Options : couleur, longueur, molle (0..1 : 1 = toute pendante).
export const meta = { nom: 'baguette', options: { couleur: '#e0a24a', longueur: 2.4, molle: 0 } };
// origine au milieu de la baguette tenue, le long de +x
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'baguette';
  const c = WD.mat(opt.couleur, { r: .7 }), cl = WD.mat('#f6d49a', { r: .8 }); const segs = [];
  let parent = g; const n = 6, L = opt.longueur / n;
  for (let k = 0; k < n; k++) {
    const piv = new T.Group(); piv.position.x = k === 0 ? 0 : L; parent.add(piv);
    WD.mesh(WD.rbox(L + .05, .36, .36, .16), c, L / 2, 0, 0, piv); if (k % 2) WD.mesh(WD.rbox(.3, .06, .2, .03), cl, L / 2, .18, 0, piv).rotation.y = .5;
    segs.push(piv); parent = piv;
  }
  g.children[0].position.x = -opt.longueur * .15;
  g.userData = { segs, opt };
  plier(g, opt.molle);
  return g;
}
// molle : 0 (raide) .. 1 (pendante)
export function plier(g, molle) { g.userData.segs.forEach((p, k) => { p.rotation.z = k > 1 ? -molle * .42 : 0; }); }
