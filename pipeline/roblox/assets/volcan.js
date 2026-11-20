// Volcan : grand volcan de roche sombre (≈60 de haut) avec coulées de lave qui brillent, cratère rougeoyant, panache de fumée et gerbe de braises colorées qui jaillit du cratère, beaucoup plus forte pendant une éruption (colonne de feu). Options : hauteur, rayon, roche, lave, braises (nombre), couleurs (des braises), coulees (nombre).
export const meta = { nom: 'volcan', options: { hauteur: 60, rayon: 52, roche: '#3a2c2a', lave: '#ff5a14', braises: 160, couleurs: ['#ff3a12', '#ff8a1a', '#ffc02a', '#2a8cff'], coulees: 7 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'volcan';
  const H = opt.hauteur, R = opt.rayon, rt = R * .2, r = WD.rng(31);
  const roche = WD.mat(opt.roche, { r: 1 }), roche2 = WD.mat('#4a3834', { r: 1 }), lave = WD.mat(opt.lave, { e: opt.lave, ei: 1.8, r: .4 });
  WD.mesh(new T.CylinderGeometry(rt, R, H, 18, 1), roche, 0, H / 2, 0, g);
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + r(), d = R * (.55 + r() * .3); WD.mesh(new T.CylinderGeometry(4, 9 + r() * 6, 10 + r() * 10, 7), roche2, Math.cos(a) * d, 6, Math.sin(a) * d, g); }
  const lip = WD.mesh(new T.TorusGeometry(rt * .9, rt * .25, 8, 22), roche2, 0, H, 0, g); lip.rotation.x = Math.PI / 2;
  WD.mesh(new T.CylinderGeometry(rt * .85, rt * .85, .6, 22), lave, 0, H - .2, 0, g);
  const up = new T.Vector3(0, -1, 0);
  for (let k = 0; k < opt.coulees; k++) {
    const a = k / opt.coulees * Math.PI * 2 + r() * .4, f1 = .55 + r() * .4, rb = rt + (R - rt) * f1;
    const p0 = new T.Vector3(Math.cos(a) * rt * 1.02, H - .5, Math.sin(a) * rt * 1.02), p1 = new T.Vector3(Math.cos(a) * rb * 1.02, H * (1 - f1), Math.sin(a) * rb * 1.02);
    const d = p1.clone().sub(p0), L = d.length(); const geo = new T.BoxGeometry(1.6 + r() * 1.4, L, .6); geo.translate(0, -L / 2, 0);
    const m = new T.Mesh(geo, lave); m.position.copy(p0); m.quaternion.setFromUnitVectors(up, d.normalize()); m.position.add(new T.Vector3(Math.cos(a), .3, Math.sin(a)).multiplyScalar(.5)); g.add(m);
  }
  const fumeeM = new T.MeshStandardMaterial({ color: '#5a4a48', roughness: 1, transparent: true, opacity: .85 });
  const fumee = new T.Group(); fumee.position.y = H; g.add(fumee);
  for (let k = 0; k < 7; k++) fumee.add(new T.Mesh(new T.SphereGeometry(5, 12, 8), fumeeM));
  const n = opt.braises, im = new T.InstancedMesh(WD.rbox(1.2, 1.2, 1.2, .3), new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ff6a1a', emissiveIntensity: 1.3 }), n);
  const c = new T.Color(); for (let k = 0; k < n; k++) im.setColorAt(k, c.set(opt.couleurs[k % opt.couleurs.length]));
  im.frustumCulled = false; im.castShadow = false; im.position.y = H; g.add(im);
  const colonne = new T.Mesh(new T.CylinderGeometry(rt * .5, rt * .8, 1, 16, 1, true), new T.MeshBasicMaterial({ color: '#ffb03a', transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide }));
  colonne.position.y = H; g.add(colonne);
  g.traverse(m => { m.castShadow = false; });
  g.userData = { fumee, im, colonne, seeds: Array.from({ length: n }, () => [r(), r(), r(), r()]), opt, T };
  return g;
}
// eruption 0..1 : la gerbe de braises monte plus haut, plus fort, et une colonne de feu sort du cratère
export function anime(g, t, o = {}) {
  const { fumee, im, colonne, seeds, opt, T } = g.userData, e = o.eruption ?? 0, rt = opt.rayon * .2;
  fumee.children.forEach((s, k) => { const ph = ((t * .05 + k / 7) % 1); s.position.set(Math.sin(k * 2.1) * 4 + ph * 14, 4 + ph * 45, Math.cos(k * 1.7) * 4); s.scale.setScalar(.8 + ph * 1.8); });
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), eu = new T.Euler(), G = 9;
  seeds.forEach(([a, b, c, d], k) => {
    const per = 4 + d * 3, ph = ((t + b * per) % per), ang = a * Math.PI * 2, vh = (4 + c * 9) * (1 + e * .6), vy = (16 + d * 14) * (1 + e * .9);
    const y = vy * ph - G * ph * ph / 2; const vis = k < seeds.length * (.45 + .55 * e) && y > -3;
    p.set(Math.cos(ang) * (rt * .5 + vh * ph), y, Math.sin(ang) * (rt * .5 + vh * ph));
    eu.set(t * 3 + k, t * 2 + k, 0); q.setFromEuler(eu); s.setScalar(vis ? (1 + e * .6) : 0); m4.compose(p, q, s); im.setMatrixAt(k, m4);
  });
  im.instanceMatrix.needsUpdate = true;
  colonne.visible = e > .02; const hc = 10 + e * 70; colonne.scale.set(1 + e, hc, 1 + e); colonne.position.y = opt.hauteur + hc / 2; colonne.material.opacity = .25 + .35 * e + .1 * Math.sin(t * 9);
}
