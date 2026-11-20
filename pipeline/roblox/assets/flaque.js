// Flaque : grande flaque d'eau bleue brillante, ronde et irrégulière, à plat sur le sol (on marche dedans, un transat peut y flotter). Options : taille (rayon), couleur, graine.
export const meta = { nom: 'flaque', options: { taille: 4, couleur: '#6fd8f0', graine: 3 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'flaque'; const r = WD.rng(opt.graine), R = opt.taille;
  const m = WD.mat(opt.couleur, { r: .05, m: .15 });
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + r(), d = k ? R * (.35 + r() * .3) : 0, rr = k ? R * (.45 + r() * .2) : R * .75; const d0 = WD.mesh(new T.CylinderGeometry(rr, rr, .06, 24), m, Math.cos(a) * d, .04 + k * .002, Math.sin(a) * d, g); d0.castShadow = false; }
  return g;
}
