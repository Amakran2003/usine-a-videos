// Éponge : éponge de tableau (≈0,9 de long) en bois avec feutre gris, à tenir dans une main pour effacer un tableau noir. Options : bois, feutre.
export const meta = { nom: 'eponge', options: { bois: '#c08a5a', feutre: '#8a8f99' } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'éponge';
  WD.mesh(WD.rbox(.9, .3, .4, .08), WD.mat(opt.bois), 0, .1, 0, g); WD.mesh(WD.rbox(.9, .2, .42, .06), WD.mat(opt.feutre), 0, -.12, 0, g);
  return g;
}
