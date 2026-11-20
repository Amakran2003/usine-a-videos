// Chambre : décor de chambre d'enfant ouvert vers +z (sol en parquet, trois murs ≈6 de haut, ≈12 × 10), avec lit, bureau et chaise, étagères (vides ou garnies) et une pancarte au mur avec un court texte ; on filme depuis le côté ouvert. Options : mur, sol, couverture (du lit), texte, vide (étagères vides), largeur, profondeur, hauteur (des murs).
export const meta = { nom: 'chambre', options: { mur: '#cfe3f5', sol: '#c89a6a', couverture: '#ffd21f', texte: 'MES PASSIONS : 0', vide: true, largeur: 12, profondeur: 10, hauteur: 6.2 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'chambre'; const L = opt.largeur, P = opt.profondeur, H = opt.hauteur;
  const mur = WD.mat(opt.mur), bois = WD.mat('#a46a3c'), blanc = WD.mat('#ffffff');
  WD.mesh(WD.rbox(L, .2, P, .03), WD.mat(opt.sol, { r: .8 }), 0, .1, 0, g);
  for (let k = 1; k < 8; k++) WD.mesh(WD.rbox(.05, .02, P, .01), WD.mat('#a87a4a'), -L / 2 + k * L / 8, .21, 0, g);
  WD.mesh(WD.rbox(L, H, .3, .05), mur, 0, H / 2, -P / 2, g);
  for (const sx of [-1, 1]) WD.mesh(WD.rbox(.3, H, P, .05), mur, sx * L / 2, H / 2, 0, g);
  WD.mesh(WD.rbox(L, .4, .35, .05), blanc, 0, .2, -P / 2 + .2, g);
  // fenêtre au mur de gauche
  WD.mesh(WD.rbox(.1, 2.2, 2.6, .05), WD.mat('#bfe4ff', { e: '#bfe4ff', ei: .3 }), -L / 2 + .2, 3.6, -1, g); WD.mesh(WD.rbox(.15, 2.5, .15, .03), blanc, -L / 2 + .25, 3.6, -1, g);
  // lit (à gauche, contre le fond)
  const lit = new T.Group(); lit.position.set(-L / 2 + 2.2, 0, -P / 2 + 3); g.add(lit);
  WD.mesh(WD.rbox(3.4, 1, 5.4, .1), bois, 0, .6, 0, lit); WD.mesh(WD.rbox(3.2, .5, 5.2, .2), blanc, 0, 1.3, 0, lit);
  WD.mesh(WD.rbox(3.3, .3, 3.4, .15), WD.mat(opt.couverture), 0, 1.6, .8, lit); WD.mesh(WD.rbox(2, .5, 1.1, .25), blanc, 0, 1.7, -1.9, lit);
  WD.mesh(WD.rbox(3.4, 2.4, .3, .1), bois, 0, 1.6, -2.7, lit);
  // bureau + chaise (à droite)
  const bu = new T.Group(); bu.position.set(L / 2 - 2.6, 0, -P / 2 + 1.4); g.add(bu);
  WD.mesh(WD.rbox(3.8, .2, 1.8, .05), bois, 0, 2.3, 0, bu); for (const sx of [-1.7, 1.7]) WD.mesh(WD.rbox(.2, 2.2, 1.6, .03), bois, sx, 1.1, 0, bu);
  WD.mesh(WD.rbox(1.4, 1.2, 1.4, .1), WD.mat('#5a7bff'), 0, 1.1, 1.8, bu); WD.mesh(WD.rbox(1.4, 1.4, .2, .1), WD.mat('#5a7bff'), 0, 2.2, 2.4, bu);
  // étagères au fond (centre)
  const et = new T.Group(); et.position.set(.6, 0, -P / 2 + .5); g.add(et);
  for (let k = 0; k < 3; k++) WD.mesh(WD.rbox(3.4, .15, .8, .03), bois, 0, 2.9 + k * 1.05, 0, et);
  if (!opt.vide) { const r = WD.rng(3); for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) WD.mesh(WD.rbox(.35, .7 + r() * .2, .6, .05), WD.mat(['#ff5a5f', '#3db7ff', '#7bd65b', '#ffb400'][(i + k) % 4]), -1.3 + i * .5, 3.35 + k * 1.05, 0, et); }
  // pancarte au mur, au-dessus du bureau
  const s = WD.sign(opt.texte, 3.8, 1.2, '#fffdf4', '#c0303a'); s.position.set(L / 2 - 2.6, 4.7, -P / 2 + .3); g.add(s);
  g.userData = { bureau: new T.Vector3(L / 2 - 2.6, 2.4, -P / 2 + 1.4), chaise: new T.Vector3(L / 2 - 2.6, 0, -P / 2 + 3.2) };
  return g;
}
