// Projecteur de stade : grand mât (≈14 de haut) avec une rampe de 3 × 2 gros spots tournée vers l'avant et un peu vers le bas ; éteint, il est sombre ; allumé, les spots brillent et un large faisceau de lumière descend vers le terrain. Options : hauteur, couleur (du mât), lumiere (couleur), inclinaison (radians vers le bas).
export const meta = { nom: 'projecteur-stade', options: { hauteur: 14, couleur: '#2a2a3a', lumiere: '#fff6d8', inclinaison: .55 } };
// Origine au pied, la rampe regarde vers +z.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'projecteur';
  const H = opt.hauteur, m = WD.mat(opt.couleur, { m: .5, r: .4 });
  WD.mesh(new T.CylinderGeometry(.3, .45, H, 10), m, 0, H / 2, 0, g);
  WD.mesh(WD.rbox(1.6, .4, 1.6, .1), m, 0, .2, 0, g);
  const tete = new T.Group(); tete.position.set(0, H, 0); tete.rotation.x = opt.inclinaison; g.add(tete);
  WD.mesh(WD.rbox(4.2, 2.8, .5, .15), m, 0, 0, -.2, tete);
  const spotM = new T.MeshBasicMaterial({ color: '#2a2a33', toneMapped: false }); const c = new T.Color(opt.lumiere);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    WD.mesh(new T.CylinderGeometry(.6, .6, .5, 18), m, (i - 1) * 1.3, (j - .5) * 1.3, .2, tete).rotation.x = Math.PI / 2;
    const s = new T.Mesh(new T.CircleGeometry(.5, 18), spotM); s.position.set((i - 1) * 1.3, (j - .5) * 1.3, .46); tete.add(s);
  }
  const faisM = new T.MeshBasicMaterial({ color: opt.lumiere, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false });
  const f = new T.Mesh(new T.CylinderGeometry(2.2, 9, 24, 20, 1, true), faisM); f.rotation.x = Math.PI / 2; f.position.z = 12.5; f.castShadow = false; tete.add(f);
  const halo = new T.Mesh(new T.CircleGeometry(3.2, 24), new T.MeshBasicMaterial({ color: opt.lumiere, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); halo.position.z = .55; tete.add(halo);
  const lum = new T.SpotLight(opt.lumiere, 0, 60, .6, .5, 1); lum.position.set(0, 0, .5); tete.add(lum); const cible = new T.Object3D(); cible.position.set(0, 0, 20); tete.add(cible); lum.target = cible;
  g.userData = { spotM, c, faisM, halo, lum };
  anime(g, 0, {});
  return g;
}
// allume 0..1
export function anime(g, t, o = {}) {
  const u = g.userData, k = o.allume ?? 0;
  u.spotM.color.setRGB(.16, .16, .2).lerp(u.c, k); u.faisM.opacity = .08 * k; u.halo.material.opacity = .45 * k; u.lum.intensity = 260 * k;
}
