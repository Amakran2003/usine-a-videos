// Fanions : guirlande de petits drapeaux triangulaires colorés sur une corde qui pend un peu, pour un jour de fête (le long de l'axe x, accrochée à y=0 aux deux bouts). Options : longueur, affaissement, nombre, couleurs.
export const meta = { nom: 'fanions', options: { longueur: 20, affaissement: 1.2, nombre: 16, couleurs: ['#ff5a5f', '#ffb400', '#3db7ff', '#7bd65b', '#c86bff', '#ff8ac6'] } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); const L = opt.longueur;
  const yAt = x => -opt.affaissement * (1 - Math.pow(2 * x / L, 2));
  const pts = []; for (let k = 0; k <= 24; k++) { const x = -L / 2 + k * L / 24; pts.push(new T.Vector3(x, yAt(x), 0)); }
  g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: '#ffffff' })));
  const sh = new T.Shape(); sh.moveTo(-.45, 0); sh.lineTo(.45, 0); sh.lineTo(0, -1.1); sh.lineTo(-.45, 0); const geo = new T.ShapeGeometry(sh);
  for (let k = 0; k < opt.nombre; k++) { const x = -L / 2 + (k + .5) * L / opt.nombre; const f = new T.Mesh(geo, new T.MeshStandardMaterial({ color: opt.couleurs[k % opt.couleurs.length], side: T.DoubleSide, roughness: .7 })); f.position.set(x, yAt(x), 0); g.add(f); }
  return g;
}
