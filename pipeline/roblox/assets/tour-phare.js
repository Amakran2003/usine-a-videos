// Tour-phare : grande tour néon (≈42 de haut) avec une jauge lumineuse verticale sur sa face avant (niveau 0..1, du rouge au vert), une lanterne au sommet qui s'allume plus ou moins fort avec deux faisceaux qui tournent, et des anneaux néon qui peuvent clignoter en rythme ; pour un défi de lumière entre villes. Options : couleur (corps), neon (anneaux), lanterne (couleur de la lumière), hauteur, jauge (true/false).
export const meta = { nom: 'tour-phare', options: { couleur: '#2a2440', neon: '#3df5ff', lanterne: '#fff1a8', hauteur: 42, jauge: true } };
// Origine au pied, face (jauge) vers +z. g.userData.lanterneY = hauteur de la lanterne ; g.userData.jaugeY = [bas, haut] de la jauge.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'tour-phare';
  const H = opt.hauteur, y0 = 3, y1 = H - 9, r0 = 4.2, r1 = 2.8;
  const corps = WD.mat(opt.couleur, { r: .45, vernis: .4 }), sombre = WD.mat('#14121e', { r: .5 });
  // socle et fût (8 pans, un pan plat face à +z)
  WD.mesh(new T.CylinderGeometry(5, 5.6, y0, 8), sombre, 0, y0 / 2, 0, g).rotation.y = Math.PI / 8;
  const fut = WD.mesh(new T.CylinderGeometry(r1, r0, y1 - y0, 8), corps, 0, (y0 + y1) / 2, 0, g); fut.rotation.y = Math.PI / 8;
  const rAt = y => r0 + (r1 - r0) * (y - y0) / (y1 - y0);
  // anneaux néon
  const neonM = new T.MeshBasicMaterial({ color: opt.neon, toneMapped: false }); const anneaux = [];
  for (let y = y0 + 1.5; y < y1 - 1; y += 4.5) { const r = rAt(y) + .12; const a = new T.Mesh(new T.CylinderGeometry(r, r, .35, 8, 1, true), neonM); a.position.y = y; a.rotation.y = Math.PI / 8; g.add(a); anneaux.push(a); }
  // galerie, lanterne, toit
  WD.mesh(new T.CylinderGeometry(4.2, 3.6, .7, 16), sombre, 0, y1 + .35, 0, g);
  const rail = new T.Mesh(new T.TorusGeometry(4, .1, 6, 32), neonM); rail.rotation.x = Math.PI / 2; rail.position.y = y1 + 1.6; g.add(rail);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; WD.mesh(new T.CylinderGeometry(.08, .08, 1.3, 6), sombre, Math.cos(a) * 4, y1 + 1, Math.sin(a) * 4, g); }
  const lanterneY = y1 + 3.2;
  const verreM = new T.MeshBasicMaterial({ color: '#1a1a2a', toneMapped: false });
  WD.mesh(new T.CylinderGeometry(2.5, 2.5, 4.4, 16), verreM, 0, lanterneY, 0, g);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; WD.mesh(WD.rbox(.25, 4.6, .25, .08), sombre, Math.cos(a) * 2.55, lanterneY, Math.sin(a) * 2.55, g); }
  WD.mesh(new T.ConeGeometry(3.3, 3.2, 16), corps, 0, lanterneY + 3.8, 0, g);
  WD.mesh(new T.SphereGeometry(.55, 14, 10), neonM, 0, lanterneY + 5.6, 0, g);
  // halo et faisceaux
  const haloM = new T.MeshBasicMaterial({ color: opt.lanterne, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false });
  const halo = new T.Mesh(new T.SphereGeometry(5.5, 20, 14), haloM); halo.position.y = lanterneY; g.add(halo);
  const fx = new T.Group(); fx.position.y = lanterneY; g.add(fx);
  const faisM = new T.MeshBasicMaterial({ color: opt.lanterne, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false, fog: false });
  for (const s of [-1, 1]) { const c = new T.Mesh(new T.CylinderGeometry(.6, 7, 60, 20, 1, true), faisM); c.rotation.z = s * Math.PI / 2; c.position.x = s * 31; c.castShadow = false; fx.add(c); }
  const lum = new T.PointLight(opt.lanterne, 0, 90, 1.2); lum.position.y = lanterneY; g.add(lum);
  // jauge sur la face avant
  let jauge = null; const jy = [y0 + .8, y0 + 12.8];
  if (opt.jauge) {
    const jg = new T.Group(); const ym = (jy[0] + jy[1]) / 2, hh = jy[1] - jy[0];
    const zf = rAt(ym) * Math.cos(Math.PI / 8) + .35; jg.position.set(0, ym, zf); jg.rotation.x = -Math.atan((rAt(jy[0]) - rAt(jy[1])) * Math.cos(Math.PI / 8) / hh); g.add(jg);
    WD.mesh(WD.rbox(2.8, hh + .8, .6, .25), sombre, 0, 0, 0, jg);
    const vide = new T.Mesh(new T.PlaneGeometry(2, hh), new T.MeshBasicMaterial({ color: '#0c0a18', toneMapped: false })); vide.position.z = .31; jg.add(vide);
    const pleinM = new T.MeshBasicMaterial({ color: '#7dff6a', toneMapped: false });
    const plein = new T.Mesh(new T.PlaneGeometry(2, hh), pleinM); plein.position.z = .32; jg.add(plein);
    for (let k = 1; k < 10; k++) { const tk = new T.Mesh(new T.PlaneGeometry(k % 5 ? .5 : 2, .07), new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true, opacity: .55 })); tk.position.set(k % 5 ? -.75 : 0, -hh / 2 + k * hh / 10, .33); jg.add(tk); }
    const cad = new T.Mesh(new T.TorusGeometry(1, .06, 4, 4), neonM); cad.scale.set(1.5, (hh + .4) / 1.41, 1); cad.rotation.z = Math.PI / 4; cad.position.z = .32; jg.add(cad);
    jauge = { plein, pleinM, hh };
  }
  g.userData = { opt, anneaux, neonM, neonC: new T.Color(opt.neon), verreM, lanC: new T.Color(opt.lanterne), haloM, faisM, fx, lum, jauge, lanterneY, jaugeY: jy };
  anime(g, 0, {});
  return g;
}
const ROUGE = [1, .24, .36], JAUNE = [1, .88, .24], VERT = [.49, 1, .42];
// lumiere 0..1 (lanterne et faisceaux) ; jauge 0..1 ; rythme 0..1 (les anneaux clignotent : 1 = allumés) ; gresille 0..1 (tout tremble)
export function anime(g, t, o = {}) {
  const u = g.userData; const gr = o.gresille || 0; const tremble = 1 - gr * (.5 + .5 * Math.abs(Math.sin(t * 41) * Math.sin(t * 17)));
  const L = Math.max(0, Math.min(1, (o.lumiere ?? 0) * tremble));
  u.verreM.color.setRGB(.1, .1, .16).lerp(u.lanC, Math.min(1, L * 1.4));
  u.haloM.opacity = .35 * L; u.faisM.opacity = .22 * L * L; u.fx.visible = L > .25; u.fx.rotation.y = t * .9;
  u.lum.intensity = 260 * L;
  const R = o.rythme ?? 1; u.neonM.color.copy(u.neonC).multiplyScalar(.25 + .75 * R);
  if (u.jauge) {
    const k = Math.max(0, Math.min(1, o.jauge ?? 0)) * (gr ? tremble : 1), j = u.jauge;
    j.plein.visible = k > .005; j.plein.scale.y = Math.max(.001, k); j.plein.position.y = -j.hh / 2 + j.hh * k / 2;
    const c = k < .5 ? ROUGE.map((a, i) => a + (JAUNE[i] - a) * k * 2) : JAUNE.map((a, i) => a + (VERT[i] - a) * (k - .5) * 2);
    j.pleinM.color.setRGB(c[0], c[1], c[2]);
  }
}
