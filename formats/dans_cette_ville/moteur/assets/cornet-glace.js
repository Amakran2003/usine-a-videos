// Cornet de glace : cornet gaufré (≈1,3 de haut) avec deux boules, à tenir dans une main ; ou tombé par terre (boules écrasées en flaque, cornet couché). Options : parfums (deux couleurs), tombe (true/false), taille.
export const meta = { nom: 'cornet-glace', options: { parfums: ['#ff9ad5', '#fff1c8'], tombe: false, taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.scale.setScalar(opt.taille);
  const cone = WD.mat('#d9a05a'), [a, b] = opt.parfums;
  if (!opt.tombe) {
    WD.mesh(new T.ConeGeometry(.3, .9, 12), cone, 0, -.45, 0, g).rotation.x = Math.PI;
    const b1 = WD.mesh(new T.SphereGeometry(.33, 14, 10), WD.mat(a), 0, .1, 0, g), b2 = WD.mesh(new T.SphereGeometry(.3, 14, 10), WD.mat(b), 0, .5, 0, g);
    const coul = [0, 1, 2, 3, 4].map(k => { const m = WD.mesh(new T.SphereGeometry(.09, 8, 6), WD.mat(k % 2 ? b : a), 0, 0, 0, g); m.scale.y = 1.6; m.visible = false; return [m, k]; });
    g.userData = { b1, b2, coul };
  } else {
    const f = WD.mesh(new T.CylinderGeometry(.75, .8, .06, 18), WD.mat(a), 0, .03, 0, g); f.scale.z = .8; f.castShadow = false;
    WD.mesh(new T.SphereGeometry(.3, 12, 8), WD.mat(b), .25, .12, .1, g).scale.y = .5;
    const c = WD.mesh(new T.ConeGeometry(.3, .9, 12), cone, -.7, .3, -.2, g); c.rotation.z = Math.PI / 2 + .2;
  }
  return g;
}
// o.fonte 0..1 (cornet debout) : les boules s'affaissent, coulent en gouttes, puis la dernière boule glisse et tombe (fonte ≥ .8) ; o.chute = distance de chute de la boule
export function anime(g, t, o = {}) {
  const u = g.userData; if (!u?.b1) return; const f = o.fonte || 0;
  u.b2.scale.set(1 + f * .35, Math.max(.3, 1 - f * .6), 1 + f * .35); u.b1.scale.set(1 + f * .25, Math.max(.4, 1 - f * .4), 1 + f * .25);
  const glisse = Math.max(0, (f - .8) / .2); u.b2.position.set(glisse * .25, .5 - f * .18 - (o.chute || 0), 0);
  for (const [m, k] of u.coul) { const ph = (t * 1.6 + k * .23) % 1; m.visible = f > .15; m.position.set(Math.cos(k * 1.3) * .3, .05 - ph * (.6 + f * 1.4), Math.sin(k * 1.3) * .3); }
}
