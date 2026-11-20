// Écharpe de maire : écharpe tricolore bleu-blanc-rouge portée en bandoulière, de l'épaule gauche à la hanche droite, avec ses glands dorés, à mettre sur un personnage (perso.body.add(...)). Options : couleurs (trois couleurs), taille.
export const meta = { nom: 'echarpe-maire', options: { couleurs: ['#2a4fd8', '#ffffff', '#e8312a'], taille: 1 } };
// Repère du corps d'un personnage : buste 2 × 1,78 × 1,16 centré en y = 2,44.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'écharpe de maire'; g.scale.setScalar(opt.taille);
  const a = Math.atan2(3.25 - 1.6, 1.0 - -1.0), L = Math.hypot(2, 1.65) + .4;
  for (const z of [.6, -.6]) {
    const band = new T.Group(); band.position.set(0, 2.43, z); band.rotation.z = a; g.add(band);
    opt.couleurs.forEach((c, k) => WD.mesh(WD.rbox(L, .19, .07, .03), WD.mat(c, { vernis: .5, r: .45 }), 0, (1 - k) * .19, 0, band));
  }
  const or = WD.mat('#ffd23a', { m: .5, r: .3, vernis: .8 });
  for (const dx of [-.12, .12]) { WD.mesh(new T.SphereGeometry(.13, 10, 8), or, -1.0 + dx, 1.5, .68, g); WD.mesh(WD.rbox(.16, .4, .08, .04), or, -1.0 + dx, 1.22, .68, g); }
  return g;
}
