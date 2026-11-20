// Menottes : paire de menottes argentées brillantes (deux gros anneaux reliés par une courte chaîne), à poser autour des poignets d'un personnage dont les mains se touchent devant lui, ou à tenir dans une main (ouvertes). Options : couleur, taille, ouvertes (true/false).
export const meta = { nom: 'menottes', options: { couleur: '#d8dce6', taille: 1, ouvertes: false } };
// Le milieu de la chaîne est à l'origine ; les anneaux sont à x = ±0,45, à plat dans le plan vertical (on y passe une main le long de z).
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'menottes';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s); const m = WD.mat(opt.couleur, { m: .85, r: .25, vernis: .6 });
  for (const sx of [-1, 1]) {
    const a = WD.mesh(new T.TorusGeometry(.42, .09, 10, 24, opt.ouvertes ? Math.PI * 1.4 : Math.PI * 2), m, sx * .62, 0, 0, s); a.rotation.y = Math.PI / 2;
    WD.mesh(WD.rbox(.22, .3, .3, .06), m, sx * .62, .45, 0, s);
  }
  for (let k = -1; k <= 1; k++) WD.mesh(new T.TorusGeometry(.08, .03, 6, 10), m, k * .13, .48, 0, s).rotation.y = k % 2 ? Math.PI / 2 : 0;
  return g;
}
