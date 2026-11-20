// Pingouin : petit pingouin tout rond et brillant (≈2,2 de haut), grands yeux qui clignent, joues roses, ventre blanc, bec et pattes orange ; il se dandine, bat des ailes, hoche la tête, glisse à plat ventre, transpire à grosses gouttes et fume de vapeur froide. Options : taille, corps, ventre, bec, joues.
export const meta = { nom: 'pingouin', options: { taille: 1, corps: '#23262e', ventre: '#ffffff', bec: '#ff9a1a', joues: '#ff9ab0' } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'pingouin';
  const sc = new T.Group(); sc.scale.setScalar(opt.taille); g.add(sc);
  const corps = new T.Group(); corps.position.y = .95; sc.add(corps);
  const noir = WD.mat(opt.corps, { vernis: .7, r: .38 }), blanc = WD.mat(opt.ventre, { vernis: .5, r: .45 }), orange = WD.mat(opt.bec, { vernis: .7, r: .35 });
  WD.mesh(new T.SphereGeometry(.9, 22, 16), noir, 0, 0, 0, corps).scale.set(1, 1.22, .95);
  WD.mesh(new T.SphereGeometry(.72, 20, 14), blanc, 0, -.12, .36, corps).scale.set(.95, 1.12, .62);
  WD.mesh(new T.SphereGeometry(.5, 18, 12), blanc, 0, .55, .42, corps).scale.set(1.15, .85, .7);
  const tete = new T.Group(); tete.position.set(0, .55, .55); corps.add(tete);
  for (const s of [-1, 1]) WD.mesh(new T.SphereGeometry(.11, 10, 8), WD.mat(opt.joues, { r: .8 }), s * .38, -.06, .16, tete).scale.set(1, .6, .5);   // joues
  const yeux = WD.yeux(tete, { x: 0, y: .16, z: .26, ecart: .44, taille: .17 });
  const bec = WD.mesh(new T.ConeGeometry(.16, .42, 10), orange, 0, -.04, .38, tete); bec.rotation.x = Math.PI / 2;
  const sourcils = new T.Group(); tete.add(sourcils);
  for (const s of [-1, 1]) { const b = WD.mesh(WD.rbox(.26, .07, .07, .03), WD.mat('#0c0c10'), s * .2, .42, .3, sourcils); b.rotation.z = s * .45; }
  WD.mesh(WD.rbox(.12, .3, .12, .05), noir, 0, 1.15, -.05, corps).rotation.x = -.4;   // mèche
  const ailes = [];
  for (const s of [-1, 1]) {
    const a = new T.Group(); a.position.set(s * .86, .3, 0); corps.add(a); ailes.push(a);
    WD.mesh(WD.rbox(.22, 1, .5, .1), noir, 0, -.45, 0, a);
  }
  for (const s of [-1, 1]) WD.mesh(WD.rbox(.42, .14, .6, .06), orange, s * .3, -.9, .28, corps);
  // gouttes de sueur et vapeur (transparentes)
  const goutteM = new T.MeshStandardMaterial({ color: '#8fd8ff', transparent: true, opacity: .85, roughness: .1, emissive: '#3aa8ff', emissiveIntensity: .25 });
  const gouttes = new T.Group(); corps.add(gouttes);
  for (let k = 0; k < 7; k++) { const d = new T.Mesh(new T.SphereGeometry(.11, 10, 8), goutteM); d.scale.set(1, 1.5, 1); gouttes.add(d); }
  const vapM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .4, depthWrite: false });
  const vapeur = new T.Group(); sc.add(vapeur);
  for (let k = 0; k < 8; k++) vapeur.add(new T.Mesh(new T.SphereGeometry(.4, 10, 8), vapM));
  g.userData = { sc, corps, tete, ailes, sourcils, gouttes, vapeur, vapM, opt, yeux };
  return g;
}
// glisse 0..1 (à plat ventre), sueur 0..1, vapeur 0..1, dandine 0..1, ailes 0..1 (battements), tete (hochement, en radians), saut (hauteur), decide (sourcils froncés),
// regard [x, y] (pupilles -1..1), yeux 0..1 (fermés à 1). Il cligne des yeux tout seul.
export function anime(g, t, o = {}) {
  const u = g.userData, gl = o.glisse ?? 0;
  u.corps.rotation.set(gl * 1.42, 0, (o.dandine ?? 0) * Math.sin(t * 9) * .18);
  u.corps.position.y = .95 - gl * .18 + (o.saut ?? 0);
  u.tete.rotation.x = (o.tete ?? 0) - gl * .9;
  const fl = (o.ailes ?? 0) * Math.abs(Math.sin(t * 16)) * .9;
  u.ailes.forEach((a, k) => { const s = k ? 1 : -1; a.rotation.z = s * (.18 + fl + gl * .9); a.rotation.x = gl * .6; });
  u.sourcils.visible = !!o.decide;
  const bp = (t + .7) % 3.1, cl = bp < .15 ? Math.sin(bp / .15 * Math.PI) : 0;
  u.yeux.cligne(Math.max(cl, o.yeux ?? 0)); u.yeux.regarde(...(o.regard || [0, 0]));
  const sw = o.sueur ?? 0; u.gouttes.visible = sw > 0;
  u.gouttes.children.forEach((d, k) => {
    const ph = ((t * (.9 + k * .07) + k / 7) % 1), a = (k / 7) * Math.PI * 1.6 - Math.PI * .8;
    d.position.set(Math.sin(a) * (.78 + ph * .3), 1.05 - ph * 2.1, Math.cos(a) * .55 + .2); d.scale.setScalar(sw * (1 - ph * .3)); d.scale.y *= 1.5;
  });
  const vp = o.vapeur ?? 0; u.vapeur.visible = vp > 0; u.vapM.opacity = .42 * Math.min(1, vp);
  u.vapeur.children.forEach((s, k) => {
    const ph = ((t * .7 + k / 8) % 1), a = k * 2.4;
    s.position.set(Math.cos(a) * (.5 + ph * .7), 1.2 + ph * 2.6 - gl * .6, Math.sin(a) * (.4 + ph * .6) - gl * .8); s.scale.setScalar((.5 + ph * 1.6) * Math.min(1.4, vp));
  });
}
