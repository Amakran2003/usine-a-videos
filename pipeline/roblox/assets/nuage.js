// Nuage : petit nuage tout rond en boules brillantes (≈3,4 de large à taille 1) qui flotte doucement, avec un visage mignon (mêmes expressions que les personnages, il cligne et peut parler) ; blanc, arc-en-ciel qui brille et scintille (le trésor), ou petit gris ; il peut pleuvoir dessous (gouttes bleues, ou pluie scintillante aux couleurs de l'arc-en-ciel) et être tenu en laisse par un fil. Options : genre ('blanc' | 'arcenciel' | 'gris'), taille, visage (true/false), expr (expression du visage), graine.
export const meta = { nom: 'nuage', options: { genre: 'blanc', taille: 1, visage: true, expr: null, graine: 1 } };
const ARC = ['#ff5a6a', '#ff9a3a', '#ffd93a', '#5ad66a', '#3ab0ff', '#9a6bff'];
const EXPR = { blanc: 'smile', arcenciel: 'grin', gris: 'worried' };
const R0 = 1.02;                                     // rayon de la boule du visage
// plan du visage courbé sur la boule de devant (rayon R, centre du plan à dy au-dessus du centre de la boule)
function courbe(T, taille, R, dy) {
  const geo = new T.PlaneGeometry(taille, taille, 16, 16), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + dy; p.setZ(i, Math.sqrt(Math.max(0, R * R - x * x - y * y)) - R); }
  geo.computeVertexNormals(); return geo;
}
// posé à l'origine (le bas du nuage à y ≈ 0), face vers +z
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'nuage';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const r = WD.rng(opt.graine * 13 + 5);
  const base = opt.genre === 'gris' ? '#8f98a8' : '#ffffff';
  const blanc = WD.mat(base, { e: base, ei: opt.genre === 'gris' ? .05 : .22, r: .5, vernis: .4 });
  // la 1re boule, devant, porte le visage
  const boules = [[0, 1.0, .3, R0], [-1.12, .72, .05, .74], [1.12, .74, 0, .78], [-.4, 1.62, -.15, .72], [.52, 1.58, -.1, .68], [-.7, .75, -.55, .62], [.72, .72, -.5, .6], [0, .8, -.5, .8]];
  boules.forEach(([x, y, z, R], k) => {
    const pastel = opt.genre === 'arcenciel' ? '#' + new T.Color(ARC[k % ARC.length]).lerp(new T.Color('#ffffff'), .55).getHexString() : null;
    const m = pastel ? WD.mat(pastel, { e: pastel, ei: .35, r: .45, vernis: .5 }) : blanc;
    const b = WD.mesh(new T.SphereGeometry(k ? R * (0.95 + r() * .1) : R, 22, 16), m, x, y, z, s); b.castShadow = false;
  });
  if (opt.genre === 'arcenciel') {                     // arc-en-ciel qui passe au-dessus du nuage, en bandes
    ARC.forEach((c, k) => { const a = WD.mesh(new T.TorusGeometry(1.9 - k * .14, .075, 6, 32, Math.PI), WD.mat(c, { e: c, ei: .9 }), 0, .9, -.3, s); a.castShadow = false; });
  }
  let visage = null;
  if (opt.visage) {
    const [, y, z] = boules[0], dy = -.1, taille = 1.55;
    visage = WD.visageObjet(s, { x: 0, y: y + dy, z: z + R0 + .015, taille, expr: opt.expr || EXPR[opt.genre] || 'smile' });
    visage.geometry.dispose(); visage.geometry = courbe(T, taille, R0 + .015, dy);
  }
  // étincelles (arc-en-ciel), jamais devant le visage
  const etinc = [];
  if (opt.genre === 'arcenciel') for (let k = 0; k < 14; k++) {
    const c = ARC[k % ARC.length]; let x = (r() - .5) * 4.4; const y = r() * 2.6, z = (r() - .5) * 2.6;
    if (Math.abs(x) < 1 && z > -.2) x = Math.sign(x || 1) * (1.2 + Math.abs(x));
    const e = WD.mesh(new T.OctahedronGeometry(.16), WD.mat('#ffffff', { e: c, ei: 2 }), x, y, z, s);
    e.castShadow = false; etinc.push({ m: e, ph: r() * 6 });
  }
  // pluie : gouttes qui tombent sous le nuage (cachées tant que pluie = 0)
  const gouttes = [];
  const gm = opt.genre === 'arcenciel' ? null : WD.mat('#6fbfff', { e: '#6fbfff', ei: .4, r: .3 });
  for (let k = 0; k < 36; k++) {
    const m = gm || WD.mat(ARC[k % ARC.length], { e: ARC[k % ARC.length], ei: 1.6 });
    const d = WD.mesh(opt.genre === 'arcenciel' ? new T.OctahedronGeometry(.14) : new T.BoxGeometry(.07, .5, .07), m, 0, 0, 0, g); d.castShadow = false; d.visible = false;
    gouttes.push({ m: d, x: (r() - .5) * 2.6, z: (r() - .5) * 2, ph: r() });
  }
  // fil (laisse) du bas du nuage vers une main
  const fil = WD.mesh(new T.CylinderGeometry(.035, .035, 1, 5), WD.mat('#ffffff'), 0, 0, 0, g); fil.visible = false; fil.castShadow = false;
  g.userData = { s, opt, etinc, gouttes, fil, visage, WD, seed: r() * 6 };
  return g;
}
// o : flotte (true par défaut), pluie (0..1), hauteur (de chute de la pluie, en unités du monde), laisse (THREE.Vector3 du monde : la main qui tient le fil), echelle,
// expr (change l'expression du visage : smile, grin, laugh, sad, cry, shock, love, sleepy…), parle (la bouche bouge). Le visage cligne des yeux tout seul.
export function anime(g, t, o = {}) {
  const u = g.userData;
  const bob = o.flotte === false ? 0 : Math.sin(t * 1.6 + u.seed) * .15;
  u.s.position.y = bob; const e = o.echelle ?? 1; u.s.scale.setScalar(u.opt.taille * e * (1 + Math.sin(t * 2.1 + u.seed) * .02));
  if (u.visage) u.WD.visageExpr(u.visage, o.expr || u.opt.expr || EXPR[u.opt.genre] || 'smile', t, { talk: !!o.parle });
  for (const k of u.etinc) { const v = .5 + .5 * Math.sin(t * 5 + k.ph * 3); k.m.scale.setScalar(.4 + v); k.m.rotation.y = t * 2 + k.ph; }
  const p = o.pluie || 0, H = (o.hauteur ?? 6), ts = u.opt.taille * e;
  u.gouttes.forEach((d, k) => {
    d.m.visible = p > 0 && k / u.gouttes.length < p;
    if (!d.m.visible) return;
    const f = (d.ph + t * (u.opt.genre === 'arcenciel' ? .55 : 1.3)) % 1;
    d.m.position.set(d.x * ts, .3 * ts - f * H, d.z * ts); d.m.rotation.y = t * 3 + k;
  });
  if (o.laisse) {
    g.updateMatrixWorld(true); const a = new g.position.constructor(0, .2 * ts, 0), b = g.worldToLocal(o.laisse.clone());
    const d = b.clone().sub(a), L = d.length(); u.fil.visible = L > .1;
    u.fil.position.copy(a).addScaledVector(d, .5); u.fil.scale.set(1, L, 1); u.fil.quaternion.setFromUnitVectors(new g.position.constructor(0, 1, 0), d.normalize());
  } else u.fil.visible = false;
}
