// Crabe géant : énorme crabe rouge corail tout rond et brillant (≈30 de large avec les pattes à taille 1), carapace bombée à taches, deux grands yeux sur tiges qui clignent, joues roses, bouche (sourire, « o », langue pendante), huit pattes qui touchent toujours le sol (ou les toits), deux grosses pinces qui s'ouvrent ; il se tient debout, s'assoit très haut au-dessus d'une maison, dort sous l'eau (seuls les yeux dépassent, des bulles montent), lève ou pousse avec ses pinces, fait un geste de bascule (une pince monte, l'autre descend) et court. Options : couleur, ventre, taille.
export const meta = { nom: 'crabe-geant', options: { couleur: '#ff5a46', ventre: '#ffb98f', taille: 1 } };
// posé à l'origine (milieu, au sol), face vers +z ; anime() règle la hauteur du corps, le sol des pattes, les pinces et le visage
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'crabe géant'; g.scale.setScalar(opt.taille);
  const V = { vernis: .7, r: .35 }, rouge = WD.mat(opt.couleur, V), ventre = WD.mat(opt.ventre, V), fonce = WD.mat('#d8402f', V), noir = WD.mat('#2a1a1a', { r: .4 });
  const corps = new T.Group(); g.add(corps);
  WD.mesh(new T.SphereGeometry(1, 32, 20), rouge, 0, .4, 0, corps).scale.set(10.5, 4.6, 7.6);           // carapace
  WD.mesh(new T.SphereGeometry(1, 28, 14), ventre, 0, -1, 0, corps).scale.set(9.6, 2.4, 7);              // ventre
  const r = WD.rng(23);
  for (let k = 0; k < 9; k++) { const a = r() * Math.PI * 2, d = .25 + r() * .5; const m = WD.mesh(new T.SphereGeometry(.9 + r() * .7, 14, 10), fonce, Math.cos(a) * d * 9, 3.6 + (1 - d) * 1.1, Math.sin(a) * d * 6.5 - 1, corps); m.scale.y = .35; }
  // visage sur l'avant : joues, bouche
  for (const s of [-1, 1]) WD.mesh(new T.SphereGeometry(1, 14, 10), WD.mat('#ff9ab0', { r: .8 }), s * 3.6, .4, 7.05, corps).scale.set(1.1, .6, .4);
  const sourire = WD.mesh(new T.TorusGeometry(1.3, .26, 8, 20, Math.PI), noir, 0, .9, 7.5, corps); sourire.rotation.z = Math.PI;
  const bo = WD.mesh(new T.SphereGeometry(.9, 16, 12), noir, 0, .2, 7.45, corps); bo.scale.set(1, 1.2, .4);
  const langue = WD.mesh(WD.rbox(1.2, 2, .4, .4), WD.mat('#ff6f8a', V), 0, -.9, 7.55, corps);
  // yeux sur tiges
  const tiges = [];
  for (const s of [-1, 1]) {
    const tg = new T.Group(); tg.position.set(s * 2.7, 3.4, 4.6); corps.add(tg);
    WD.mesh(new T.CylinderGeometry(.45, .6, 4.2, 12), rouge, 0, 2.1, 0, tg);
    WD.mesh(new T.SphereGeometry(1.45, 22, 16), WD.mat('#ffffff', { vernis: .9, r: .2 }), 0, 4.9, 0, tg);
    tiges.push(tg);
  }
  const yeux = tiges.map(tg => { const y = WD.yeux(tg, { x: 0, y: 4.95, z: .95, ecart: 0, taille: 1.05 }); y.children[1].visible = false; return y; });
  // paupières (pour dormir) : demi-sphères rouges qui descendent sur les yeux
  const paup = tiges.map(tg => { const p = WD.mesh(new T.SphereGeometry(1.8, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), rouge, 0, 4.9, 0, tg); return p; });
  // pattes : 4 de chaque côté, deux segments chacune, recalculées à chaque image pour toucher le sol
  const seg = () => { const m = WD.mesh(new T.CylinderGeometry(.62, .72, 1, 12), rouge, 0, 0, 0, g); return m; };
  const pattes = [];
  for (const s of [-1, 1]) for (const zk of [-4.2, -1.4, 1.4, 4.2]) pattes.push({ s, zk, a: seg(), b: seg(), j: WD.mesh(new T.SphereGeometry(.85, 12, 10), rouge, 0, 0, 0, g), pied: WD.mesh(new T.ConeGeometry(.6, 1.4, 10), fonce, 0, 0, 0, g) });
  // pinces
  const pinces = [-1, 1].map(s => {
    const p = { s, a: seg(), b: seg(), j: WD.mesh(new T.SphereGeometry(1, 12, 10), rouge, 0, 0, 0, g), main: new T.Group() }; g.add(p.main);
    WD.mesh(new T.SphereGeometry(1, 22, 16), rouge, 0, 0, 0, p.main).scale.set(2.2, 1.9, 2.6);
    WD.mesh(new T.SphereGeometry(1, 14, 10), fonce, s * .8, 1.2, -.5, p.main).scale.set(.9, .5, 1.1);
    const fixe = WD.mesh(WD.rbox(1.2, 1.1, 3.2, .5), rouge, 0, -.6, 2.6, p.main);
    p.doigt = new T.Group(); p.doigt.position.set(0, .5, 1.6); p.main.add(p.doigt);
    WD.mesh(WD.rbox(1.1, 1, 3, .48), rouge, 0, 0, 1.4, p.doigt);
    fixe.rotation.x = .12; return p;
  });
  const bulles = []; const bm = new T.MeshStandardMaterial({ color: '#e8fbff', transparent: true, opacity: .55, roughness: .1 });
  for (let k = 0; k < 4; k++) { const b = new T.Mesh(new T.SphereGeometry(.7 + k * .25, 14, 10), bm); corps.add(b); bulles.push(b); }
  g.userData = { corps, sourire, bo, langue, tiges, yeux, paup, pattes, pinces, bulles, T };
  anime(g, 0, {});
  return g;
}
const Y = [0, 1, 0];
function poser(T, m, a, b) {                          // cylindre de longueur 1 tendu entre deux points (repère du crabe)
  const d = new T.Vector3().subVectors(b, a), L = d.length(); m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, L, 1);
  m.quaternion.setFromUnitVectors(new T.Vector3(...Y), d.normalize());
}
// o : hauteur (centre du corps, 9 = debout), sol (hauteur où posent les pattes, ex. le toit des voisins), pieds (écart avant-arrière des pieds, 1,35), course (vitesse des pattes, 0 = immobile),
//     geste (0..1 : une pince monte pendant que l'autre descend), leve (0..1 : pinces en l'air), pousse (0..1 : pinces en avant),
//     ouvre (0..1), dort (yeux fermés), bulles, bouche ('sourire' | 'o' | 'langue'), regard [x, y], penche (roulis du corps)
export function anime(g, t, o = {}) {
  const u = g.userData, T = u.T, H = o.hauteur ?? 9, sol = o.sol ?? 0, crs = o.course || 0;
  const souffle = Math.sin(t * 2) * .15;
  u.corps.position.set(0, H + souffle + (crs ? Math.abs(Math.sin(t * crs)) * .5 : 0), 0); u.corps.rotation.set(0, 0, (o.penche || 0) + (crs ? Math.sin(t * crs) * .04 : 0));
  // visage
  const b = o.bouche || 'sourire'; u.sourire.visible = b === 'sourire'; u.bo.visible = b !== 'sourire'; u.langue.visible = b === 'langue';
  if (b === 'langue') u.langue.rotation.z = Math.sin(t * 9) * .2;
  const bp = (t + .7) % 3.4, cl = o.dort ? 1 : bp < .15 ? Math.sin(bp / .15 * Math.PI) : 0;
  u.yeux.forEach((y, i) => { y.regarde(...(o.regard || [0, 0])); });
  u.paup.forEach(p => { p.visible = cl > .02; p.rotation.x = cl * Math.PI / 2; });
  u.tiges.forEach((tg, i) => { tg.rotation.z = (i ? -1 : 1) * (.12 + Math.sin(t * 2.3 + i) * .06); tg.rotation.x = Math.sin(t * 1.7 + i * 2) * .06; });
  u.bulles.forEach((m, k) => { const ph = ((t * .5 + k * .25) % 1); m.visible = !!o.bulles; m.position.set(Math.sin(k * 2.1) * 1.5, 2 + ph * 9, 8 + k * .3); m.scale.setScalar(.6 + ph * .8); });
  // pattes
  const cy = u.corps.position.y, v = (x, y, z) => new T.Vector3(x, y, z);
  u.pattes.forEach((p, k) => {
    const ph = t * crs + k * 1.7 + (p.s > 0 ? Math.PI : 0), lev = crs ? Math.max(0, Math.sin(ph)) * 2.2 : 0, avance = crs ? Math.cos(ph) * 1.6 : 0;
    const haut = Math.max(0, cy - sol - 9);                                     // corps perché : pattes plus écartées
    const A = v(p.s * 8.8, cy - .6, p.zk), F = v(p.s * (15 + Math.abs(p.zk) * .35 + Math.min(haut * .3, 3)), sol + .7 + lev, p.zk * (o.pieds ?? 1.35) + avance);
    const K = v(p.s * (13.2 + Math.min(haut * .4, 6)), Math.max(A.y, F.y) + 3.2 - Math.min(haut * .1, 1.5), (A.z + F.z) / 2);
    poser(T, p.a, A, K); poser(T, p.b, K, F); p.j.position.copy(K); p.pied.position.copy(F).add(v(0, -.05, 0)); p.pied.rotation.set(Math.PI, 0, 0);
  });
  // pinces
  const gs = Math.sin(t * 7) * (o.geste || 0), lv = o.leve || 0, ps = o.pousse || 0;
  u.pinces.forEach(p => {
    const S = v(p.s * 7.2, cy + .4, 5.6);
    const P = v(p.s * (10.5 - ps * 2 - (o.geste || 0) * 3),cy + 2.4 + p.s * gs * 3.4 + lv * 8, 11 + ps * 5 + lv * .5);
    const E = v(p.s * 12.5, (S.y + P.y) / 2 - 1.2 + lv * 1.5, (S.z + P.z) / 2 - 1);
    poser(T, p.a, S, E); poser(T, p.b, E, P); p.j.position.copy(E);
    p.main.position.copy(P); p.main.rotation.set(-lv * .9 - ps * .3, -p.s * .25, p.s * gs * .25);
    p.doigt.rotation.x = -.15 - (o.ouvre ?? (.15 + Math.max(0, Math.sin(t * 3)) * .2)) * .9;
  });
}
