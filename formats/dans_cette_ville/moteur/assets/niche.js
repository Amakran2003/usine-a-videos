// Niche : niche de chien en bois (≈3,4 de haut) avec toit, entrée ronde et petite plaque au nom du chien, gamelle devant en option ; en or massif qui brille (or: true). Options : couleur, toit, nom, gamelle, or.
export const meta = { nom: 'niche', options: { couleur: '#e8a85a', toit: '#e63946', nom: 'BISCUIT', gamelle: false, or: false } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...(o.or ? { couleur: '#ffc928', toit: '#ffb000' } : {}), ...o }; const g = new T.Group();
  const M = c => opt.or ? WD.mat(c, { m: .45, r: .22, e: '#ff9a00', ei: .3, vernis: .9 }) : WD.mat(c);
  WD.mesh(WD.rbox(3, 2.4, 3.2, .12), M(opt.couleur), 0, 1.2, 0, g);
  const sh = new T.Shape(); sh.moveTo(-1.9, 0); sh.lineTo(1.9, 0); sh.lineTo(0, 1.4); sh.lineTo(-1.9, 0);
  const rg = new T.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }); rg.translate(0, 0, -1.8); WD.mesh(rg, M(opt.toit), 0, 2.35, 0, g);
  const hole = WD.mesh(new T.CircleGeometry(.75, 20), WD.mat('#2a1a12'), 0, 1, 1.62, g); hole.scale.y = 1.25;
  if (opt.nom) { const s = WD.sign(opt.nom, 1.8, .45, '#ffffff', '#3a2a20'); s.position.set(0, 2.15, 1.65); g.add(s); }
  const bowl = new T.Group(); bowl.position.set(1.2, 0, 2.6); g.add(bowl); bowl.visible = !!opt.gamelle;
  WD.mesh(new T.CylinderGeometry(.55, .45, .35, 16), WD.mat('#3db7ff'), 0, .18, 0, bowl); WD.mesh(new T.CylinderGeometry(.45, .45, .05, 16), WD.mat('#bfe8ff', { r: .1 }), 0, .34, 0, bowl);
  g.userData = { bowl }; return g;
}
