// Petit bateau : barque à moteur (≈7 de long) rouge à bande blanche, proue vers +z, banc, petit moteur à l'arrière et corde enroulée ; un personnage s'y tient debout (pieds à userData.pont). Options : couleur, bande, longueur.
export const meta = { nom: 'bateau', options: { couleur: '#e8312a', bande: '#ffffff', longueur: 7 } };
// origine au niveau de l'eau, au centre
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'bateau'; const L = opt.longueur;
  const c = WD.mat(opt.couleur, { r: .5 }), w = WD.mat(opt.bande), bois = WD.mat('#c08a5a');
  WD.mesh(WD.rbox(3, 1.2, L - 1.6, .4), c, 0, .3, -.5, g);
  const proue = WD.mesh(WD.rbox(2.1, 1.2, 2.1, .4), c, 0, .3, L / 2 - 1.6, g); proue.rotation.y = Math.PI / 4;
  for (const s of [-1, 1]) WD.mesh(WD.rbox(.1, .3, L - 2, .05), w, s * 1.52, .55, -.5, g);
  WD.mesh(WD.rbox(2.6, .1, L - 2.2, .05), bois, 0, .85, -.5, g);                       // fond intérieur
  WD.mesh(WD.rbox(2.7, .2, .8, .05), bois, 0, 1.05, .8, g);                             // banc
  WD.mesh(WD.rbox(.9, 1.4, .8, .15), WD.mat('#30343c'), 0, 1.3, -L / 2 + .4, g);         // moteur
  WD.mesh(WD.rbox(.2, 1.6, .2, .05), WD.mat('#30343c'), 0, .1, -L / 2 + .2, g);
  WD.mesh(new T.TorusGeometry(.4, .14, 8, 16), WD.mat('#e8d6a0'), .7, .98, -1.8, g).rotation.x = Math.PI / 2;
  g.userData = { pont: .9 };
  return g;
}
// tangue sur les vagues ; vitesse > 0 = petite écume à l'avant (rien à faire ici, la proue se soulève)
export function anime(g, t, o = {}) { g.rotation.z = Math.sin(t * 2.1) * .04; g.rotation.x = -Math.sin(t * 1.7) * .03 - (o.vitesse ? .05 : 0); g.position.y = (o.y ?? 0) + Math.sin(t * 2.4) * .08; }
