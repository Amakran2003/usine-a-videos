// Canne à pêche : longue canne (≈6 de long) avec poignée, moulinet et fil qui va jusqu'à un point du monde (un nuage, l'eau…) avec un petit bouchon ; en bois ou en or qui brille ; le fil peut casser. Options : couleur ('bois' | 'or' | couleur), longueur, pend (longueur du fil quand il pend).
export const meta = { nom: 'canne-peche', options: { couleur: 'bois', longueur: 6, pend: 2 } };
// La poignée est à l'origine, la canne monte le long de +y. Pour la tenir : poser le groupe à la main (getWorldPosition de perso.armR.children[1]),
// rotation.y = direction du personnage, rotation.x = inclinaison vers l'avant (0 = droite, 0.9 = penchée vers ce qu'on pêche). Ordre YXZ.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'canne à pêche'; g.rotation.order = 'YXZ';
  const L = opt.longueur;
  const cm = opt.couleur === 'or' ? WD.mat('#ffcc33', { m: .75, r: .25, e: '#ffb000', ei: .35 }) : opt.couleur === 'bois' ? WD.mat('#9a6a3a', { r: .6 }) : WD.mat(opt.couleur, { r: .5 });
  WD.mesh(new T.CylinderGeometry(.13, .15, 1.4, 8), WD.mat(opt.couleur === 'or' ? '#7a4a18' : '#3a2a20'), 0, .2, 0, g);   // poignée
  const brin = WD.mesh(new T.CylinderGeometry(.04, .09, L - .9, 8), cm, 0, .9 + (L - .9) / 2, 0, g);
  const mou = WD.mesh(new T.CylinderGeometry(.28, .28, .22, 12), WD.mat('#d8dce4', { m: .6, r: .3 }), .3, .9, 0, g); mou.rotation.z = Math.PI / 2;
  WD.mesh(new T.SphereGeometry(.09, 8, 6), cm, 0, L, 0, g);
  const fil = WD.mesh(new T.CylinderGeometry(.03, .03, 1, 5), WD.mat('#ffffff', { e: '#ffffff', ei: .3 }), 0, L, 0, g); fil.castShadow = false;
  const bouchon = new T.Group(); g.add(bouchon);
  WD.mesh(new T.SphereGeometry(.2, 10, 8), WD.mat('#ff3a3a'), 0, .1, 0, bouchon); WD.mesh(new T.SphereGeometry(.2, 10, 8), WD.mat('#ffffff'), 0, -.1, 0, bouchon);
  g.userData = { L, fil, bouchon, brin, opt };
  ligne(g, null);
  return g;
}
// cible : THREE.Vector3 du monde (le fil va jusque-là) ou null (le fil pend) ; o.cassee : le fil casse (il ne reste qu'un bout qui pend)
export function ligne(g, cible, o = {}) {
  const T = g.position.constructor; const u = g.userData; g.updateMatrixWorld(true);
  const tip = new T(0, u.L, 0); let end;
  if (cible && !o.cassee) end = g.worldToLocal(cible.clone());
  else { const tw = g.localToWorld(tip.clone()); tw.y -= o.cassee ? .8 : u.opt.pend; end = g.worldToLocal(tw); }
  const d = end.clone().sub(tip), L = Math.max(.01, d.length());
  u.fil.position.copy(tip).addScaledVector(d, .5); u.fil.scale.set(1, L, 1); u.fil.quaternion.setFromUnitVectors(new T(0, 1, 0), d.normalize());
  u.bouchon.position.copy(end); u.bouchon.visible = !o.cassee;
}
