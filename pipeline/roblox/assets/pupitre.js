// Pupitre : petite table d'écolier et sa chaise, à la hauteur d'un personnage assis (pose sit : posé au centre de la chaise, face vers +z, la table devant lui). Options : bois, metal, cahier (couleur du cahier ouvert, ou null).
export const meta = { nom: 'pupitre', options: { bois: '#d8a060', metal: '#4a5a6a', cahier: '#ffffff' } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'pupitre';
  const bois = WD.mat(opt.bois, { vernis: .5, r: .4 }), metal = WD.mat(opt.metal, { m: .4, r: .35 });
  WD.mesh(WD.rbox(2.2, .25, 1.6, .1), bois, 0, 1.485, -.1, g);                                    // assise : dessus à 1,61, sous les cuisses du personnage assis à l'origine
  WD.mesh(WD.rbox(2.2, 1.6, .2, .1), bois, 0, 2.45, -.95, g);
  for (const sx of [-.9, .9]) for (const z of [-.8, .6]) WD.mesh(WD.rbox(.16, 1.4, .16, .05), metal, sx, .7, z, g);
  WD.mesh(WD.rbox(3, .25, 1.6, .1), bois, 0, 3.0, 2.6, g);                                       // table
  for (const sx of [-1.3, 1.3]) WD.mesh(WD.rbox(.16, 3, 1.3, .04), metal, sx, 1.5, 2.6, g);
  if (opt.cahier) WD.mesh(WD.rbox(1.3, .06, .9, .02), WD.mat(opt.cahier), 0, 3.16, 2.5, g);
  return g;
}
