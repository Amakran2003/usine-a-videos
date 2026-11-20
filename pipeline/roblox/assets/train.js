// Train : locomotive en blocs avec cheminée et phare, suivie de wagons (≈8 de long chacun, 5 de haut), avancé vers +x ; un wagon peut être plein de gros sacs « FARINE » ; les roues tournent et la cheminée fume. Options : couleur, bande, wagons, farine (indice du wagon à sacs, ou -1), taille.
export const meta = { nom: 'train', options: { couleur: '#d9443b', bande: '#ffd21f', wagons: 3, farine: 1, taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'train'; g.scale.setScalar(opt.taille);
  const coul = WD.mat(opt.couleur), bande = WD.mat(opt.bande), noir = WD.mat('#2a2a30', { m: .4, r: .5 }), vitre = WD.mat('#a9d8ff', { r: .15, m: .1 });
  const roues = []; const roue = (p, x, z) => { const w = WD.mesh(new T.CylinderGeometry(.6, .6, .3, 16), noir, x, .7, z, p); w.rotation.x = Math.PI / 2; WD.mesh(WD.rbox(.3, .3, .32, .05), WD.mat('#c0c0c8'), 0, .3, 0, w); roues.push(w); };
  // locomotive (tête vers +x)
  const loco = new T.Group(); g.add(loco);
  WD.mesh(WD.rbox(8, .6, 3.2, .1), noir, 0, 1.2, 0, loco);
  WD.mesh(new T.CylinderGeometry(1.35, 1.35, 5, 18), coul, 1.3, 2.9, 0, loco).rotation.z = Math.PI / 2;
  WD.mesh(new T.CylinderGeometry(1.4, 1.4, .3, 18), bande, 3.85, 2.9, 0, loco).rotation.z = Math.PI / 2;
  WD.mesh(WD.rbox(3, 3.8, 3.2, .2), coul, -2.6, 3.4, 0, loco); WD.mesh(WD.rbox(3.6, .4, 3.6, .1), noir, -2.6, 5.5, 0, loco);
  for (const z of [1.62, -1.62]) WD.mesh(WD.rbox(1.6, 1.2, .08, .05), vitre, -2.6, 4.1, z, loco);
  WD.mesh(new T.CylinderGeometry(.45, .35, 1.4, 12), noir, 2.6, 4.7, 0, loco);
  WD.mesh(new T.CylinderGeometry(.35, .35, .3, 12), WD.mat('#fff6c0', { e: '#ffe38a', ei: 1.2 }), 3.95, 3.5, 0, loco).rotation.z = Math.PI / 2;
  for (const x of [-2.5, 0, 2.5]) for (const z of [1.5, -1.5]) roue(loco, x, z);
  const fumee = []; for (let k = 0; k < 5; k++) { const f = WD.mesh(new T.SphereGeometry(.6, 10, 8), WD.mat('#f4f4f4', { r: 1, t: true, o: .85 }), 2.6, 5.6, 0, loco); f.castShadow = false; fumee.push(f); }
  // wagons (vers -x)
  const sacs = [];
  for (let k = 0; k < opt.wagons; k++) {
    const w = new T.Group(); w.position.x = -9 - k * 8.6; g.add(w);
    WD.mesh(WD.rbox(8, .6, 3.2, .1), noir, 0, 1.2, 0, w);
    if (k === opt.farine) {
      WD.mesh(WD.rbox(8, 1.6, 3.2, .1), WD.mat('#8a5a32'), 0, 2.3, 0, w);
      const lbl = WD.sign('FARINE', 5, 1, '#f4ecd8', '#7a4a20'); lbl.position.set(0, 2.3, 1.63); w.add(lbl);
      const lb2 = WD.sign('FARINE', 5, 1, '#f4ecd8', '#7a4a20'); lb2.position.set(0, 2.3, -1.63); lb2.rotation.y = Math.PI; w.add(lb2);
      for (let i = 0; i < 6; i++) { const s = WD.mesh(WD.rbox(1.9, 1.3, 1.3, .5), WD.mat('#f4ecd8'), -2.6 + (i % 3) * 2.6, 3.6 + Math.floor(i / 3) * .9, (i % 2 ? .6 : -.6) * (i > 2 ? 0 : 1), w); s.rotation.y = (i % 2) * .2; sacs.push(s); }
    } else {
      WD.mesh(WD.rbox(8, 3.6, 3.2, .2), coul, 0, 3.3, 0, w); WD.mesh(WD.rbox(8.4, .35, 3.5, .1), bande, 0, 5.2, 0, w);
      for (const x of [-2.4, 0, 2.4]) for (const z of [1.62, -1.62]) WD.mesh(WD.rbox(1.6, 1.2, .08, .05), vitre, x, 3.7, z, w);
    }
    for (const x of [-2.6, 2.6]) for (const z of [1.5, -1.5]) roue(w, x, z);
  }
  g.userData = { roues, fumee, longueur: 9 + opt.wagons * 8.6 };
  return g;
}
// avance = distance parcourue (fait tourner les roues) ; fume = la cheminée fume
export function anime(g, t, o = {}) {
  const u = g.userData; const d = o.avance ?? 0; for (const r of u.roues) r.rotation.y = -d / .6;
  u.fumee.forEach((f, k) => { const ph = ((t * .8 + k / 5) % 1); f.visible = o.fume !== false; f.position.set(2.6 - ph * 3, 5.6 + ph * 3.5, Math.sin(k * 2) * ph * .5); f.scale.setScalar(.6 + ph * 1.6); });
}
