// Vague : langue d'eau turquoise bordée d'un rouleau d'écume blanche qui monte sur la plage (plate, on la pose au bord de l'eau), le front d'écume vers -z. Options : largeur, profondeur, eau, ecume.
export const meta = { nom: 'vague', options: { largeur: 24, profondeur: 10, eau: '#5fe0e8', ecume: '#ffffff' } };
// origine au milieu du front d'écume ; l'eau s'étend derrière vers +z
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'vague'; const L = opt.largeur;
  WD.mesh(WD.rbox(L, .2, opt.profondeur, .1), WD.mat(opt.eau, { r: .1, m: .1 }), 0, .15, opt.profondeur / 2, g);
  const ec = []; const r = WD.rng(7);
  for (let k = 0; k < Math.round(L / 1.2); k++) { const m = WD.mesh(new T.SphereGeometry(.7 + r() * .3, 10, 8), WD.mat(opt.ecume, { r: .6 }), -L / 2 + .6 + k * 1.2, .3, .2 + r() * .4, g); m.scale.y = .45; ec.push([m, r() * 6]); }
  g.userData = { ec };
  return g;
}
export function anime(g, t) { for (const [m, s] of g.userData.ec) { m.position.y = .25 + Math.abs(Math.sin(t * 4 + s)) * .2; m.scale.x = 1 + Math.sin(t * 3 + s) * .15; } }
