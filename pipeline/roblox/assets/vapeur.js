// Vapeur : jets de vapeur blanche qui sortent d'un point en petites bouffées rondes, montent, grossissent et s'effacent, en boucle (oreilles d'un personnage qui bout, bouilloire, cheminée). Options : nombre, taille, couleur, direction ([x, y, z] : sens du jet), vitesse.
export const meta = { nom: 'vapeur', options: { nombre: 10, taille: .35, couleur: '#ffffff', direction: [0, 1, 0], vitesse: 2.2 } };
// Origine au point de sortie.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'vapeur';
  const m = new T.MeshStandardMaterial({ color: opt.couleur, roughness: .9, transparent: true, opacity: .85, emissive: opt.couleur, emissiveIntensity: .25 }); const r = WD.rng(23); const b = [];
  for (let i = 0; i < opt.nombre; i++) { const s = new T.Mesh(new T.SphereGeometry(opt.taille, 12, 10), m); s.castShadow = false; s.userData = { ph: i / opt.nombre, dx: (r() - .5) * .6, dz: (r() - .5) * .6 }; g.add(s); b.push(s); }
  g.userData = { b, opt, dir: new T.Vector3(...opt.direction).normalize() };
  anime(g, 0, {});
  return g;
}
// force 0..1 (0 = plus rien ne sort)
export function anime(g, t, o = {}) {
  const u = g.userData, f = o.force ?? 1, d = u.dir;
  for (const s of u.b) {
    const a = ((t * u.opt.vitesse * .5 + s.userData.ph) % 1), L = a * 2.2;
    s.position.set(d.x * L + s.userData.dx * a, d.y * L + s.userData.dx * a * .5, d.z * L + s.userData.dz * a);
    s.scale.setScalar(f * (.4 + a * 1.6) * (a > .75 ? (1 - a) / .25 : 1));
  }
}
