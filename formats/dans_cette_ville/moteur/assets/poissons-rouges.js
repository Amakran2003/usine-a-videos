// Poissons rouges : des petits poissons rouge-orange tout ronds et brillants (≈0,9 de long), grands yeux qui clignent, l'air vide, qui tournent en rond à la surface d'un bassin (ou un seul, au fond d'un verre). Options : nombre, rayon (du cercle), taille, couleur, vitesse, graine.
export const meta = { nom: 'poissons-rouges', options: { nombre: 7, rayon: 3.6, taille: 1, couleur: '#ff6a1a', vitesse: .7, graine: 3 } };
// Posé à l'origine : les poissons nagent autour de (0, 0, 0), à plat (le dos à y≈0,2) ; pose le groupe à la hauteur de l'eau.
// Un seul poisson qui ne tourne pas : { nombre: 1, rayon: 0 } (il regarde vers +z).
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'poissons rouges';
  const r = WD.rng(opt.graine * 31 + 5), corps = WD.mat(opt.couleur, { vernis: .8, r: .3 }), nag = WD.mat('#ffb15a', { vernis: .6, r: .35, t: true, o: .9 });
  const fish = [];
  for (let i = 0; i < opt.nombre; i++) {
    const f = new T.Group(); g.add(f); const s = new T.Group(); s.scale.setScalar(opt.taille * (.85 + r() * .3)); f.add(s);
    WD.mesh(new T.SphereGeometry(.34, 18, 14), corps, 0, 0, 0, s).scale.set(.85, .9, 1.25);                 // corps rond, nez vers +z
    const queue = new T.Group(); queue.position.z = -.38; s.add(queue);
    const q = WD.mesh(new T.ConeGeometry(.26, .42, 12), nag, 0, 0, -.18, queue); q.rotation.x = -Math.PI / 2; q.scale.set(.35, 1, 1.2);
    WD.mesh(new T.ConeGeometry(.12, .3, 8), nag, 0, .3, -.05, s).scale.set(.3, 1, 1);                         // nageoire du dos
    const y = WD.yeux(s, { y: .1, z: .27, ecart: .36, taille: .13 });
    fish.push({ f, queue, y, a0: i / Math.max(1, opt.nombre) * Math.PI * 2 + r() * .4, rr: opt.rayon * (.75 + r() * .35), ph: r() * 6, sp: opt.vitesse * (.85 + r() * .3) });
  }
  g.userData = { fish, opt };
  return g;
}
// Ils tournent en rond (toujours dans le même sens), la queue frétille, les yeux clignent ; vide = 1 : pupilles qui fixent droit devant
export function anime(g, t, o = {}) {
  const u = g.userData;
  for (const p of u.fish) {
    const a = p.a0 + t * p.sp * (u.opt.rayon > 0 ? 1 : 0), R = p.rr;
    p.f.position.set(Math.cos(a) * R, Math.sin(t * 2.2 + p.ph) * .05, Math.sin(a) * R);
    p.f.rotation.y = R > 0 ? -a : Math.sin(t * .8 + p.ph) * .25;
    p.queue.rotation.y = Math.sin(t * 9 + p.ph) * .5;
    const bl = ((t + p.ph) % 3.3) < .12 ? 1 : 0; p.y.cligne(bl); p.y.regarde(0, o.vide ? 0 : Math.sin(t + p.ph) * .3);
  }
}
