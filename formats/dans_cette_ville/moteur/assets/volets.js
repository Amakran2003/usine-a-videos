// Volets : paire de volets en bois peints (à lattes), de part et d'autre d'une fenêtre (≈2,6 de large en tout, 2,4 de haut), qui s'ouvrent à plat contre le mur ou se ferment devant la vitre. Options : couleur, largeur (de la fenêtre), hauteur.
export const meta = { nom: 'volets', options: { couleur: '#2fa8c8', largeur: 2.4, hauteur: 2.4 } };
// centre de la fenêtre à l'origine, mur dans le plan z = 0, volets côté +z
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'volets'; const L = opt.largeur / 2, H = opt.hauteur;
  const m = WD.mat(opt.couleur, { vernis: .3 }), f = WD.mat(new T.Color(opt.couleur).multiplyScalar(.75).getStyle());
  const battants = [-1, 1].map(s => {
    const piv = new T.Group(); piv.position.set(s * L, 0, .12); g.add(piv);
    WD.mesh(WD.rbox(L, H, .12, .04), m, -s * L / 2, 0, 0, piv);
    for (let k = 0; k < 6; k++) WD.mesh(WD.rbox(L * .86, .06, .05, .02), f, -s * L / 2, -H / 2 + .3 + k * (H - .6) / 5, .08, piv);
    return [piv, s];
  });
  g.userData = { battants };
  anime(g, 0, { ferme: 0 });
  return g;
}
// o.ferme 0..1 (0 = ouverts contre le mur, 1 = fermés)
export function anime(g, t, o = {}) { const k = o.ferme ?? 0; for (const [p, s] of g.userData.battants) p.rotation.y = s * (1 - k) * Math.PI * .97 * -1; }
