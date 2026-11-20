// Piste de duel : piste de course peinte au sol (plate, posée sur la route ou une cour), couloirs séparés de lignes blanches, ligne de départ et ligne d'arrivée en damier, le long de l'axe x. Options : longueur, couloirs, largeur (d'un couloir), couleur (null = juste les lignes), ligne, depart, arrivee, y.
export const meta = { nom: 'piste-duel', options: { longueur: 40, couloirs: 2, largeur: 3.4, couleur: null, ligne: '#ffffff', depart: true, arrivee: true, y: .12 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group();
  const L = opt.longueur, W = opt.couloirs * opt.largeur, y = opt.y; const flat = (w, d, c, x, z, yy = y) => { const m = WD.mesh(new T.BoxGeometry(w, .02, d), WD.mat(c, { r: .8 }), x, yy, z, g); m.castShadow = false; return m; };
  if (opt.couleur) flat(L, W + .4, opt.couleur, 0, 0, y - .01);
  for (let k = 0; k <= opt.couloirs; k++) flat(L, .22, opt.ligne, 0, -W / 2 + k * opt.largeur, y + .005);
  if (opt.depart) flat(.5, W, opt.ligne, -L / 2 + 1, 0, y + .006);
  if (opt.arrivee) for (let i = 0; i < 2; i++) for (let j = 0; j < Math.round(W / .6); j++) flat(.6, .6, (i + j) % 2 ? '#1c1c22' : '#ffffff', L / 2 - 1.3 + i * .6, -W / 2 + .3 + j * .6, y + .007);
  return g;
}
