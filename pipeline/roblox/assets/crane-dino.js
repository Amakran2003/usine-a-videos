// Crâne de dinosaure : énorme crâne blanc de face (≈9 de haut, 10 de large à taille 1) avec orbites sombres, arcades, narines et deux rangées de dents ; en option une porte dans la gueule et une enseigne au-dessus, pour en faire un musée. Options : taille, couleur, porte (true/false), enseigne (texte ou null), enseigneCouleurs ([fond, texte]).
export const meta = { nom: 'crane-dino', options: { taille: 1, couleur: '#f2e8d2', porte: false, enseigne: null, enseigneCouleurs: ['#6a3f22', '#ffd58a'] } };
// posé au sol à l'origine, la face (gueule) vers +z ; le dessus du crâne est à y = 9 × taille
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = opt.porte ? 'musée' : 'crâne de dinosaure';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const m = WD.mat(opt.couleur, { r: .6 }), m2 = WD.mat('#e2d4b4', { r: .7 }), noir = WD.mat('#2a1c14', { r: 1 });
  WD.mesh(WD.rbox(10, 5.6, 9, 2.4), m, 0, 6.2, -.2, s);                               // boîte crânienne
  WD.mesh(WD.rbox(3, 1.4, 6, .6), m2, 0, 8.9, -1.4, s);                                // crête
  WD.mesh(WD.rbox(9.4, 1.3, 9.4, .5), m, 0, 3.5, 0, s);                                // mâchoire du haut
  WD.mesh(WD.rbox(8.4, 2.4, 8, .3), noir, 0, 2.1, -.9, s);                             // gueule (sombre)
  for (const sx of [-1, 1]) WD.mesh(WD.rbox(1.1, 2.6, 9.2, .3), m, sx * 4.25, 2.1, 0, s);   // joues
  WD.mesh(WD.rbox(9.6, 1.0, 9.6, .4), m, 0, .5, 0, s);                                 // mâchoire du bas
  for (const sx of [-1, 1]) {
    WD.mesh(WD.rbox(2.6, 2.2, .4, .5), noir, sx * 2.5, 6.3, 4.2, s);                   // orbites
    const ar = WD.mesh(WD.rbox(3.2, .8, 1.2, .35), m2, sx * 2.5, 7.75, 4.0, s); ar.rotation.z = -sx * .22;   // arcades
    WD.mesh(WD.rbox(.8, 1.0, .3, .3), noir, sx * .8, 4.65, 4.35, s);                   // narines
  }
  for (let k = 0; k < 9; k++) {                                                        // dents
    const x = -3.6 + k * .9; if (opt.porte && Math.abs(x) < 1.5) continue;
    const d = WD.mesh(new T.ConeGeometry(.32, 1.1, 6), m, x, 2.4, 4.3, s); d.rotation.x = Math.PI;
  }
  for (let k = 0; k < 8; k++) { const x = -3.15 + k * .9; if (opt.porte && Math.abs(x) < 1.5) continue; WD.mesh(new T.ConeGeometry(.28, .9, 6), m, x, 1.4, 4.4, s); }
  if (opt.porte) {
    WD.mesh(WD.rbox(2.6, 2.3, .3, .1), WD.mat('#6a3f22'), 0, 2.1, 3.25, s);
    WD.mesh(WD.rbox(.2, .2, .2, .05), WD.mat('#e8c35a', { m: .6, r: .3 }), .8, 2.1, 3.45, s);
  }
  if (opt.enseigne) { const e = WD.sign(opt.enseigne, 7, 1.4, opt.enseigneCouleurs[0], opt.enseigneCouleurs[1]); e.position.set(0, 9.4, 3.2); s.add(e); }
  return g;
}
