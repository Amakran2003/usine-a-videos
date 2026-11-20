// Couette : grosse couette moelleuse à étoiles (≈3,8 × 3) ; en bosse (quelqu'un caché dessous, un câble qui sort et la lumière d'un téléphone qui filtre au bord), en tente sur un personnage assis (ouverte devant : on voit son visage éclairé par l'écran), roulée sous le bras, ou étalée à plat. Options : forme ('bosse' | 'tente' | 'roulee' | 'plate'), couleur, etoiles (couleur), lumiere (couleur de l'écran), cable (true/false), taille.
export const meta = { nom: 'couette', options: { forme: 'bosse', couleur: '#4a6cff', etoiles: '#ffe03d', lumiere: '#bfe8ff', cable: true, taille: 1 } };
// Origine : 'bosse' et 'plate' posées à plat (dessous à y = 0) ; 'tente' au niveau du siège du personnage assis (posée à sa position, y ≈ hauteur des hanches - 0,1) ;
// 'roulee' au centre du rouleau, couché le long de z (à mettre sous un bras).
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'couette';
  const tissu = new T.MeshStandardMaterial({ color: WD.vif(opt.couleur), roughness: .75, emissive: opt.lumiere, emissiveIntensity: 0, side: T.DoubleSide });
  if (opt.forme === 'tente') tissu.transparent = true;   // coque creuse (opacité 1) : le personnage est dessous, pas dans la matière
  const etoileM = new T.MeshStandardMaterial({ color: WD.vif(opt.etoiles), roughness: .5, emissive: opt.etoiles, emissiveIntensity: .25 });
  const corps = new T.Group(); corps.scale.setScalar(opt.taille); g.add(corps);
  const r = WD.rng(17); const glowM = new T.MeshBasicMaterial({ color: opt.lumiere, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  let lum = null, fente = null;
  const etoile = (p, n, s = .16) => { const e = new T.Mesh(new T.OctahedronGeometry(s, 0), etoileM); e.position.copy(p); e.scale.set(1, 1, .35); e.lookAt(p.clone().add(n)); corps.add(e); };
  if (opt.forme === 'bosse') {
    const b = new T.Mesh(new T.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), tissu); b.scale.set(1.9, 1.15, 1.5); b.castShadow = b.receiveShadow = true; corps.add(b);
    WD.mesh(WD.rbox(3.9, .22, 3.1, .1), tissu, 0, .11, 0, corps);
    for (let k = 0; k < 16; k++) { const a = r() * Math.PI * 2, e = .25 + r() * 1.1, n = new T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); etoile(new T.Vector3(n.x * 1.9, n.y * 1.15, n.z * 1.5).multiplyScalar(1.01), n); }
    fente = new T.Mesh(new T.PlaneGeometry(1.6, .5), glowM); fente.position.set(.2, .2, 1.56); corps.add(fente);
    lum = new T.PointLight(opt.lumiere, 0, 7, 1.5); lum.position.set(.2, .5, 2); corps.add(lum);
    if (opt.cable) {
      const crb = new T.CatmullRomCurve3([new T.Vector3(.8, .15, 1.3), new T.Vector3(1.6, .1, 1.9), new T.Vector3(2.8, .1, 1.7), new T.Vector3(4.2, .1, 2.2)]);
      WD.mesh(new T.TubeGeometry(crb, 24, .06, 6), WD.mat('#f2f2f2'), 0, 0, 0, corps);
    }
  } else if (opt.forme === 'tente') {
    const R = 3, b = new T.Mesh(new T.SphereGeometry(R, 32, 20, Math.PI / 2 + .95, Math.PI * 2 - 1.9, 0, Math.PI / 2 + .12), tissu); b.scale.set(1, 1.35, 1); b.castShadow = true; corps.add(b);
    for (let k = 0; k < 18; k++) { const a = Math.PI / 2 + 1.05 + r() * (Math.PI * 2 - 2.1), e = .1 + r() * 1.2, n = new T.Vector3(-Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); etoile(new T.Vector3(n.x * R, n.y * R * 1.35, n.z * R).multiplyScalar(1.01), n, .22); }
    lum = new T.PointLight(opt.lumiere, 0, 9, 1.3); lum.position.set(0, 2.4, 1.8); corps.add(lum);
  } else if (opt.forme === 'roulee') {
    const c = WD.mesh(new T.CylinderGeometry(.62, .62, 2.6, 20), tissu, 0, 0, 0, corps); c.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { const sp = new T.Mesh(new T.TorusGeometry(.32, .07, 6, 18), WD.mat('#2a3a9a')); sp.position.z = s * 1.31; corps.add(sp); }
    for (let k = 0; k < 6; k++) { const a = r() * Math.PI * 2, n = new T.Vector3(Math.cos(a), Math.sin(a), 0); etoile(new T.Vector3(n.x * .63, n.y * .63, -1 + k * .4), n, .13); }
  } else {
    WD.mesh(WD.rbox(3.8, .3, 3, .14), tissu, 0, .15, 0, corps);
    for (let k = 0; k < 10; k++) etoile(new T.Vector3(-1.6 + r() * 3.2, .31, -1.2 + r() * 2.4), new T.Vector3(0, 1, 0), .2);
  }
  g.userData = { opt, corps, tissu, glowM, lum, fente };
  return g;
}
// lumiere 0..1 : l'écran du téléphone éclaire (la couette luit, la fente brille) ; huss 0..1 : la couette se gonfle d'un coup
export function anime(g, t, o = {}) {
  const u = g.userData; const L = o.lumiere ?? 0, h = o.huss ?? 0;
  u.tissu.emissiveIntensity = (u.opt.forme === 'tente' ? .05 : .22) * L;
  u.glowM.opacity = .9 * L; if (u.lum) u.lum.intensity = (u.opt.forme === 'tente' ? 9 : 14) * L;
  const t0 = u.opt.taille; if (u.opt.forme === 'bosse') u.corps.scale.set(t0 * (1 + .03 * h), t0 * (1 + .1 * h), t0 * (1 + .03 * h));
}
