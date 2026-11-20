// Phare : grand phare rayé rouge et blanc (≈24 de haut) sur un socle de pierre, avec porte, hublots, balcon à garde-corps, lanterne vitrée qui s'allume et toit rouge en dôme ; un faisceau de lumière peut tourner. Options : couleurs (deux couleurs des rayures), hauteur, lumiere, faisceau (true/false).
export const meta = { nom: 'phare', options: { couleurs: ['#ff4a4a', '#ffffff'], hauteur: 24, lumiere: '#fff3a0', faisceau: false } };
// posé à l'origine, porte vers +z
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'phare';
  const H = opt.hauteur, n = 6, h = (H - 7) / n, R0 = 3.4, R1 = 2.4;
  WD.mesh(new T.CylinderGeometry(4.6, 5, 1.6, 20), WD.mat('#cfc6b4', { r: .9 }), 0, .8, 0, g);
  for (let k = 0; k < n; k++) {
    const ra = R0 + (R1 - R0) * k / n, rb = R0 + (R1 - R0) * (k + 1) / n;
    WD.mesh(new T.CylinderGeometry(rb, ra, h, 24), WD.mat(opt.couleurs[k % 2], { vernis: .4, r: .4 }), 0, 1.6 + h * (k + .5), 0, g);
  }
  WD.mesh(WD.rbox(1.8, 3, .5, .3), WD.mat('#2f6fa8'), 0, 3.1, R0 - .05, g);
  for (const y of [.35, .62]) WD.mesh(new T.CylinderGeometry(.5, .5, .3, 14), WD.mat('#2a3a50', { r: .2 }), 0, 1.6 + (H - 7) * y, R0 - (R0 - R1) * y + .05, g).rotation.x = Math.PI / 2;
  const top = 1.6 + n * h;
  WD.mesh(new T.CylinderGeometry(3.4, 3.4, .4, 24), WD.mat('#3a3a42'), 0, top + .2, 0, g);
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; WD.mesh(WD.rbox(.12, 1.2, .12, .04), WD.mat('#3a3a42'), Math.cos(a) * 3.2, top + 1, Math.sin(a) * 3.2, g); }
  const rail = new T.Mesh(new T.TorusGeometry(3.2, .08, 6, 32), WD.mat('#3a3a42')); rail.rotation.x = Math.PI / 2; rail.position.y = top + 1.6; g.add(rail);
  const lum = WD.mat(opt.lumiere, { e: opt.lumiere, ei: .3 });
  const lant = WD.mesh(new T.CylinderGeometry(1.8, 1.8, 2.6, 16), lum, 0, top + 1.7, 0, g);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; WD.mesh(WD.rbox(.16, 2.6, .16, .05), WD.mat('#3a3a42'), Math.cos(a) * 1.85, top + 1.7, Math.sin(a) * 1.85, g); }
  WD.mesh(new T.SphereGeometry(2.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), WD.mat(opt.couleurs[0], { vernis: .5 }), 0, top + 3, 0, g);
  WD.mesh(new T.SphereGeometry(.35, 10, 8), WD.mat('#3a3a42'), 0, top + 5.3, 0, g);
  const fx = new T.Mesh(new T.ConeGeometry(4, 40, 16, 1, true), new T.MeshBasicMaterial({ color: opt.lumiere, transparent: true, opacity: .18, depthWrite: false, side: T.DoubleSide }));
  fx.geometry.translate(0, -20, 0); fx.rotation.z = Math.PI / 2; const piv = new T.Group(); piv.position.y = top + 1.7; piv.add(fx); g.add(piv); piv.visible = opt.faisceau;
  g.userData = { lant, piv, lum };
  return g;
}
// o.allume 0..1 ; o.faisceau true/false (tourne)
export function anime(g, t, o = {}) { const u = g.userData; u.lant.material.emissiveIntensity = .3 + (o.allume || 0) * 2; u.piv.visible = !!o.faisceau; u.piv.rotation.y = t * 1.5; }
