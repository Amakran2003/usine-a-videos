// Sourcils-abdos : deux sourcils épais découpés en petits carrés d'abdos (2 × 3 blocs chacun), à coller sur le visage d'un personnage (perso.head.add(...)) ; ils se gonflent et se froncent quand il force. Pour cacher ses sourcils dessinés, donne-lui face.brow = couleur de sa peau. Options : couleur, taille.
export const meta = { nom: 'sourcils-abdos', options: { couleur: '#6a4020', taille: 1 } };
// dans le repère de la tête (avant agrandissement), juste au-dessus des yeux
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'sourcils-abdos';
  const m = WD.mat(opt.couleur, { vernis: .8, r: .3 }); const cotes = [];
  for (const s of [-1, 1]) {
    const c = new T.Group(); c.position.set(s * .2, .89, .66); c.scale.setScalar(opt.taille); g.add(c); cotes.push({ c, s });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) WD.mesh(WD.rbox(.085, .075, .07, .03), m, (i - 1) * .095, (j - .5) * .085, 0, c);
  }
  g.userData = { cotes, t0: opt.taille };
  return g;
}
// gonfle 0..1 : les blocs grossissent ; fronce -1..1 : l'intérieur descend (1 = colère, -1 = étonné)
export function anime(g, t, o = {}) {
  const u = g.userData; const k = o.gonfle ?? 0, f = o.fronce ?? 0;
  for (const { c, s } of u.cotes) { c.scale.set(u.t0 * (1 + .45 * k), u.t0 * (1 + .45 * k), u.t0 * (1 + .9 * k)); c.rotation.z = s * f * .35; c.position.y = .89 + .03 * k; }
}
