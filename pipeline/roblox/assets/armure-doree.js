// Armure dorée : plastron, épaulières, ceinture et gros gants dorés vernis qui brillent, à mettre sur un personnage (makeChar) ; les gants peuvent fondre en gouttes. Options : couleur, gants (taille des gants), eclat (brillance).
// Usage : const arm = Armure.habiller(WD, perso, {…}) dans setup ; Armure.anime(arm, t, {fondu: 0..1}) dans un plan.
export const meta = { nom: 'armure-doree', options: { couleur: '#ffc928', gants: 1, eclat: .3 } };
const M = (WD, o) => WD.mat(o.couleur, { m: .35, r: .28, e: '#ff9a00', ei: o.eclat, vernis: .8 });
const MAIN_Y = -1.6;                                 // la main dans le repère du bras (personnage.js)
// le plastron seul (groupe posé comme le buste d'un personnage : buste 2 × 1,78 × 1,16 centré en y = 2,44)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'armure dorée'; const or = M(WD, opt);
  WD.mesh(WD.rbox(2.14, 1.44, 1.36, .28), or, 0, 2.64, 0, g);
  const brun = WD.mat('#b8860b', { m: .4, r: .32, vernis: .6 });
  WD.mesh(WD.rbox(2.16, .46, 1.34, .2), brun, 0, 1.8, 0, g);                                       // ceinture
  WD.mesh(WD.rbox(.5, .36, .12, .08), or, 0, 1.8, .68, g);                                         // boucle
  WD.mesh(new T.OctahedronGeometry(.3), WD.mat('#ff3a2a', { e: '#ff2a1a', ei: .8, vernis: 1, r: .15 }), 0, 2.8, .69, g).scale.set(1, 1.2, .5);
  g.userData = { opt };
  return g;
}
export function habiller(WD, perso, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const or = M(WD, opt);
  const plastron = build(WD, opt); perso.body.add(plastron);
  const gants = [], gouttes = [];
  for (const arm of [perso.armL, perso.armR]) {
    WD.mesh(WD.rbox(1.22, .62, 1.22, .3), or, 0, -.08, 0, arm);                        // épaulière
    const gant = new T.Group(); gant.position.set(0, MAIN_Y, 0); arm.add(gant); gants.push(gant);
    const sz = opt.gants;
    WD.mesh(WD.rbox(1.1 * sz, .42, 1.1 * sz, .18), or, 0, .38, 0, gant);                 // manchette
    WD.mesh(WD.rbox(1.15 * sz, 1.0 * sz, 1.15 * sz, .4), or, 0, -.15, 0, gant);
    WD.mesh(WD.rbox(.4 * sz, .66 * sz, .4 * sz, .18), or, .56 * sz, .02, .2, gant).rotation.z = -.3;   // pouce
    for (let k = 0; k < 3; k++) { const d = WD.mesh(new T.SphereGeometry(.16, 10, 8), or, 0, 0, 0, arm); d.visible = false; d.castShadow = false; gouttes.push(d); }
  }
  const arm = { perso, plastron, gants, gouttes, opt };
  perso.armure = arm; return arm;
}
// fondu 0..1 : les gants s'affaissent et coulent (gouttes), puis disparaissent ; scintille : reflet qui passe
export function anime(arm, t, o = {}) {
  const f = o.fondu ?? 0;
  arm.gants.forEach(g => { g.visible = f < .97; g.scale.set(1 + f * .25, Math.max(.05, 1 - f * .95), 1 + f * .25); g.position.y = MAIN_Y - f * .35; });
  arm.gouttes.forEach((d, k) => { d.visible = f > .05 && f < 1; const ph = ((t * 1.6 + k / 3) % 1); d.position.set(0, MAIN_Y - .45 - ph * 2.2, 0); d.scale.set(1, 1.4, 1).multiplyScalar(f > .05 ? 1 : 0); });
  const m = arm.plastron.children[0].material; m.emissiveIntensity = arm.opt.eclat + (o.scintille ?? 0) * (.5 + .5 * Math.sin(t * 6));
}
