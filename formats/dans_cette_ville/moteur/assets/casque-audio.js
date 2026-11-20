// Casque audio : gros casque de DJ (arceau et deux écouteurs ronds, bande néon) à poser sur la tête d'un personnage (perso.head.add(...)). Options : couleur, neon, taille.
export const meta = { nom: 'casque-audio', options: { couleur: '#1c1c26', neon: '#3df5ff', taille: 1 } };
// dans le repère de la tête (avant agrandissement) : les écouteurs sur les côtés, l'arceau par-dessus les cheveux
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'casque'; g.scale.setScalar(opt.taille);
  const m = WD.mat(opt.couleur, { vernis: .7, r: .3 }), neonM = new T.MeshBasicMaterial({ color: opt.neon, toneMapped: false });
  const arc = new T.Mesh(new T.TorusGeometry(.86, .08, 8, 28, Math.PI), m); arc.position.set(0, .74, 0); g.add(arc);
  for (const s of [-1, 1]) {
    const e = WD.mesh(new T.CylinderGeometry(.34, .34, .26, 22), m, s * .8, .7, 0, g); e.rotation.z = Math.PI / 2;
    const n = new T.Mesh(new T.TorusGeometry(.25, .04, 6, 22), neonM); n.position.set(s * .94, .7, 0); n.rotation.y = Math.PI / 2; g.add(n);
  }
  return g;
}
