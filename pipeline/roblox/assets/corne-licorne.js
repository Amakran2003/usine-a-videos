// Corne de licorne : corne dorée torsadée et crinière arc-en-ciel à poser sur la tête d'un personnage (perso.head.add(...)), avec en option des étincelles de diamant qui scintillent autour de lui. Options : corne (couleur), criniere (couleurs), etincelles (nombre), taille.
export const meta = { nom: 'corne-licorne', options: { corne: '#ffd23a', criniere: ['#ff5a8a', '#ffb43a', '#ffe14d', '#6be36b', '#3db7ff', '#a86bff'], etincelles: 10, taille: 1 } };
// Repère de la tête d'un personnage (agrandie ×1,5 par le moteur) : crâne de 1,38 × 1,3 centré en y = 0,68, visage vers +z.
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'corne de licorne';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const or = WD.mat(opt.corne, { m: .35, r: .25, e: '#ffb000', ei: .25, vernis: 1 });
  const corne = new T.Group(); corne.position.set(0, 1.28, .22); corne.rotation.x = .28; s.add(corne);
  WD.mesh(new T.ConeGeometry(.2, 1.05, 14), or, 0, .52, 0, corne);
  for (let k = 0; k < 4; k++) { const r = .17 - k * .038; const m = WD.mesh(new T.TorusGeometry(r, .035, 6, 16), WD.mat('#fff3b0', { vernis: 1, r: .2 }), 0, .12 + k * .22, 0, corne); m.rotation.x = Math.PI / 2 + .25; }
  // crinière : mèches arrondies du dessus de la tête jusqu'à la nuque, une couleur par mèche
  const C = opt.criniere;
  for (let k = 0; k < 7; k++) {
    const a = k / 6, y = 1.3 - a * a * 1.05, z = .05 - a * .78;
    WD.mesh(WD.rbox(.42, .5, .42, .2), WD.mat(C[k % C.length], { vernis: .7, r: .35 }), 0, y, z, s).rotation.x = -a * 1.1;
  }
  for (const sx of [-1, 1]) WD.mesh(WD.rbox(.3, .38, .5, .14), WD.mat(C[(sx + 2) % C.length], { vernis: .7, r: .35 }), sx * .45, 1.32, .25, s).rotation.z = -sx * .35;
  const et = [];
  for (let k = 0; k < opt.etincelles; k++) {
    const m = new T.Mesh(new T.OctahedronGeometry(.09, 0), new T.MeshBasicMaterial({ color: k % 3 ? '#ffffff' : '#bff6ff', toneMapped: false })); m.castShadow = false; g.add(m); et.push(m);
  }
  g.userData = { et, corne };
  return g;
}
// les étincelles tournent et scintillent autour de la tête
export function anime(g, t) {
  g.userData.et.forEach((m, k) => {
    const a = t * .9 + k * 2.4, r = 1.15 + (k % 3) * .25, y = .2 + ((k * 0.37) % 1) * 1.6;
    m.position.set(Math.cos(a) * r, y + Math.sin(t * 2 + k) * .12, Math.sin(a) * r * .8); m.rotation.set(t * 3 + k, t * 2, 0);
    m.scale.setScalar(Math.max(0, Math.sin(t * 5 + k * 1.7)) * 1.4 + .1);
  });
}
