// Cases de plateau : rangée de dalles carrées colorées, comme les cases d'un jeu de société, à poser à plat sur un trottoir ou une allée (le long de l'axe x). Options : longueur, case (taille d'une case), couleurs, y, graine.
export const meta = { nom: 'cases-plateau', options: { longueur: 148, case: 3.4, couleurs: ['#ffffff', '#ffd84a', '#ffffff', '#7fd0ff', '#ffffff', '#ff8ac6', '#ffffff', '#8be36a'], y: .31, graine: 3 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group();
  const n = Math.floor(opt.longueur / (opt.case + .2)); const x0 = -(n - 1) * (opt.case + .2) / 2;
  for (let k = 0; k < n; k++) { const m = WD.mesh(new T.BoxGeometry(opt.case, .02, opt.case), WD.mat(opt.couleurs[(k + opt.graine) % opt.couleurs.length], { r: .8 }), x0 + k * (opt.case + .2), opt.y, 0, g); m.castShadow = false; }
  return g;
}
