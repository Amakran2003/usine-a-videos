// Robot-livreur : petit robot-caisse tout rond et brillant sur 4 roues (≈3 de haut) avec un écran qui affiche un visage mignon (mêmes expressions que les personnages, il cligne et peut parler), antenne qui clignote et colis sur le dos ; il roule, tombe en panne (fumée, écran noir aux yeux en croix, lettres qui s'envolent) et peut porter du scotch après réparation. Options : couleur, colis, scotch, taille, expr.
export const meta = { nom: 'robot-livreur', options: { couleur: '#3db7ff', colis: true, scotch: false, taille: 1, expr: 'smile' } };
const texCache = {};
function ecranTex(WD, kind) {
  if (texCache[kind]) return texCache[kind];
  const c = document.createElement('canvas'); c.width = 256; c.height = 176; const g = c.getContext('2d');
  if (kind === 'panne') {                          // écran noir, yeux en croix rouges
    g.fillStyle = '#122030'; g.fillRect(0, 0, 256, 176); g.strokeStyle = '#ff4a4a'; g.lineWidth = 18; g.lineCap = 'round';
    for (const x of [80, 176]) { g.beginPath(); g.moveTo(x - 24, 58); g.lineTo(x + 24, 106); g.moveTo(x + 24, 58); g.lineTo(x - 24, 106); g.stroke(); }
    g.beginPath(); g.moveTo(96, 140); for (let i = 1; i <= 4; i++) g.lineTo(96 + i * 16, 140 + (i % 2 ? -8 : 8)); g.lineWidth = 8; g.stroke();
  } else {                                         // écran allumé : bleu clair lumineux, lignes fines
    const d = g.createLinearGradient(0, 0, 0, 176); d.addColorStop(0, '#e6fdff'); d.addColorStop(1, '#a8eeff'); g.fillStyle = d; g.fillRect(0, 0, 256, 176);
    g.fillStyle = 'rgba(80,170,210,.12)'; for (let y = 0; y < 176; y += 8) g.fillRect(0, y, 256, 3);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(52, 30, 40, 12, -.25, 0, 7); g.fill();
  }
  const t = new WD.THREE.CanvasTexture(c); t.colorSpace = WD.THREE.SRGBColorSpace; return (texCache[kind] = t);
}
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'robot-livreur'; g.scale.setScalar(opt.taille);
  const V = { vernis: .7, r: .36 };
  const body = new T.Group(); g.add(body);
  WD.mesh(WD.rbox(2.4, 2.0, 2.7, .6), WD.mat(opt.couleur, V), 0, 1.7, 0, body);
  WD.mesh(WD.rbox(2.5, .32, 2.8, .14), WD.mat('#ffffff', V), 0, .78, 0, body);
  WD.mesh(WD.rbox(1.95, 1.42, .2, .12), WD.mat('#1d2633', { vernis: 1, r: .25 }), 0, 1.85, 1.3, body);   // cadre de l'écran
  const ecranM = new T.MeshBasicMaterial({ map: ecranTex(WD, 'ok'), toneMapped: false });
  const ecran = new T.Mesh(new T.PlaneGeometry(1.74, 1.2), ecranM); ecran.position.set(0, 1.85, 1.405); body.add(ecran);
  const visage = WD.visageObjet(body, { x: 0, y: 1.8, z: 1.415, taille: 1.22, expr: opt.expr });
  for (const s of [-1, 1]) {                                                                 // oreilles-haut-parleurs
    const e = WD.mesh(new T.CylinderGeometry(.34, .34, .16, 20), WD.mat('#ffffff', V), s * 1.24, 1.9, .2, body); e.rotation.z = Math.PI / 2;
    WD.mesh(new T.CylinderGeometry(.18, .18, .18, 16), WD.mat('#1d2633', V), s * 1.26, 1.9, .2, body).rotation.z = Math.PI / 2;
  }
  WD.mesh(new T.CylinderGeometry(.06, .06, 1, 8), WD.mat('#9aa4b0', { m: .5, r: .3 }), .85, 3.2, -.95, body);
  const bulb = WD.mesh(new T.SphereGeometry(.22, 14, 10), WD.mat('#ffd23a', { e: '#ffd23a', ei: .8, vernis: 1 }).clone(), .85, 3.78, -.95, body);   // à soi : il clignote
  const box = (w, h, d, c, x, y, z) => { WD.mesh(WD.rbox(w, h, d, .12), WD.mat(c, { r: .6 }), x, y, z, body); WD.mesh(WD.rbox(w + .02, h + .02, .16, .03), WD.mat('#e8d6a0'), x, y, z, body); };
  if (opt.colis) { box(1.4, .9, 1.2, '#c8955a', -.3, 3.15, -.3); box(1, .7, .9, '#b07d45', .2, 3.95, -.3); }
  const tape = new T.Group(); body.add(tape); tape.visible = !!opt.scotch;                  // pansement en croix au coin de l'écran
  for (const r of [.6, -.6]) WD.mesh(WD.rbox(.95, .22, .05, .03), WD.mat('#e6dcc0', { r: .4 }), .55, 1.4, 1.43, tape).rotation.z = r;
  const wheels = [];
  for (const [x, z] of [[-1.25, .9], [1.25, .9], [-1.25, -.9], [1.25, -.9]]) {
    const w = new T.Group(); w.position.set(x, .5, z); g.add(w); wheels.push(w);
    WD.mesh(new T.CylinderGeometry(.5, .5, .36, 20), WD.mat('#2a2a30', { vernis: .6, r: .4 }), 0, 0, 0, w).rotation.z = Math.PI / 2;
    WD.mesh(new T.CylinderGeometry(.24, .24, .4, 14), WD.mat('#ffd23a', V), 0, 0, 0, w).rotation.z = Math.PI / 2;   // enjoliveur
  }
  // fumée et lettres (panne)
  const puffs = []; for (let k = 0; k < 6; k++) { const p = WD.mesh(new T.SphereGeometry(.5, 10, 8), WD.mat('#8a8a92', { t: true, o: .7 }), 0, 3, 0, g); p.castShadow = false; puffs.push(p); }
  const letters = []; for (let k = 0; k < 7; k++) { const l = WD.mesh(WD.rbox(.7, .05, .5, .02), WD.mat('#ffffff'), 0, 3, 0, g); letters.push(l); }
  g.userData = { body, ecran, ecranM, visage, wheels, puffs, letters, tape, bulb, WD, opt };
  return g;
}
// roule = distance parcourue (roues) ; panne = secondes depuis la panne (ou undefined) ; content (grand sourire) ; expr (expression de l'écran : smile, laugh, sad, shock, love…) ; parle ; scotch
export function anime(g, t, o = {}) {
  const u = g.userData; const p = o.panne, panne = p !== undefined && p >= 0;
  u.ecranM.map = ecranTex(u.WD, panne ? 'panne' : 'ok'); u.visage.visible = !panne;
  if (!panne) u.WD.visageExpr(u.visage, o.expr || (o.content ? 'laugh' : u.opt.expr), t, { talk: !!o.parle });
  u.bulb.material.emissiveIntensity = panne ? 0 : .5 + .5 * Math.abs(Math.sin(t * 3));
  u.wheels.forEach(w => { w.rotation.x = (o.roule || 0) * 2; });
  u.body.position.y = o.roule !== undefined && !panne ? Math.abs(Math.sin(t * 14)) * .05 : 0;
  u.body.rotation.z = panne ? Math.sin(p * 40) * .04 * Math.exp(-p * 2) + .06 : 0;
  if (o.scotch !== undefined) u.tape.visible = o.scotch;
  u.puffs.forEach((q, k) => { q.visible = panne; if (!panne) return; const c = ((p * .8 + k / 6) % 1); q.position.set(.3 + Math.sin(k * 2.3) * .5 + c * .8, 3.2 + c * 4, -.4 + Math.cos(k) * .4); q.scale.setScalar(.5 + c * 1.6); });
  u.letters.forEach((l, k) => { const on = panne && p < 3; l.visible = on; if (!on) return; const a = k * .9 + 1, s = Math.min(p * 1.3, 2.5); l.position.set(Math.cos(a) * s * 2.2, 3.4 + s * (1.2 + (k % 3) * .5) - s * s * .25, Math.sin(a) * s * 2); l.rotation.set(t * 3 + k, t * 2, k); });
}
