// Lézard : gros lézard vert tout rond et brillant (≈2 de haut, 8 de long avec la queue), grands yeux sur le dessus de la tête avec paupières lourdes, sourire, joues roses, crête de boules orange ; il dort (respire, petits « z » qui montent), marche, ouvre un œil, cligne, remue la queue. Options : couleur, ventre, crete, taille.
export const meta = { nom: 'lezard', options: { couleur: '#5fb84a', ventre: '#e2ec9a', crete: '#ff9a3a', taille: 1 } };
const zTex = {};
function texZ(WD) {
  if (zTex.t) return zTex.t; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.font = '100px "Archivo Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a2a4a'; g.strokeText('z', 64, 70); g.fillStyle = '#ffffff'; g.fillText('z', 64, 70);
  const t = new WD.THREE.CanvasTexture(c); t.colorSpace = WD.THREE.SRGBColorSpace; return (zTex.t = t);
}
// posé au sol à l'origine, face vers +z ; la queue part vers -z
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'lézard';
  const s = new T.Group(); s.scale.setScalar(opt.taille); g.add(s);
  const V = { vernis: .6, r: .4 };
  const peau = WD.mat(opt.couleur, V), ventre = WD.mat(opt.ventre, V), crete = WD.mat(opt.crete, V), noir = WD.mat('#1e1418', { r: .3 });
  const corps = new T.Group(); s.add(corps);
  WD.mesh(WD.rbox(2.3, 1.25, 3.4, .6), peau, 0, 1.02, .1, corps);
  WD.mesh(WD.rbox(2.0, .36, 3.0, .17), ventre, 0, .5, .1, corps);
  for (let k = 0; k < 5; k++) WD.mesh(new T.SphereGeometry(.22, 12, 10), crete, 0, 1.66, -1.3 + k * .62, corps).scale.set(.75, 1.15, 1);
  const tete = new T.Group(); tete.position.set(0, 1.25, 1.9); corps.add(tete);
  WD.mesh(WD.rbox(1.8, 1.1, 1.6, .45), peau, 0, .1, .65, tete);
  WD.mesh(WD.rbox(1.6, .3, 1.4, .14), ventre, 0, -.4, .72, tete);
  const sourire = WD.mesh(new T.TorusGeometry(.26, .045, 6, 18, Math.PI * .8), noir, 0, .05, 1.46, tete); sourire.rotation.set(.3, 0, -Math.PI / 2 - Math.PI * .4);
  for (const sx of [-1, 1]) {
    WD.mesh(new T.SphereGeometry(.44, 18, 14), peau, sx * .5, .9, .8, tete);               // bosse de l'œil, sur le dessus de la tête
    WD.mesh(new T.SphereGeometry(.15, 12, 8), WD.mat('#ff8fa8', { r: .8 }), sx * .62, -.02, 1.38, tete).scale.set(1, .6, .3);   // joues
  }
  const yeux = WD.yeux(tete, { x: 0, y: .95, z: 1.26, ecart: 1.0, taille: .34 });
  const paupieres = [];
  for (const sx of [-1, 1]) {                                                               // paupière : un dôme qui descend sur l'œil
    const p = new T.Group(); p.position.set(sx * .5, .95, 1.26); tete.add(p);
    WD.mesh(new T.SphereGeometry(.41, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), WD.mat(opt.couleur, { vernis: .6, r: .35 }), 0, 0, 0, p);
    paupieres.push(p);
  }
  const pattes = [];
  for (const [x, z] of [[1.25, 1.3], [-1.25, 1.3], [1.25, -.9], [-1.25, -.9]]) {
    const p = new T.Group(); p.position.set(x, .8, z); corps.add(p); const sx = Math.sign(x);
    WD.mesh(WD.rbox(.9, .5, .55, .22), peau, sx * .35, 0, 0, p);
    WD.mesh(WD.rbox(.5, .75, .5, .22), peau, sx * .7, -.4, 0, p);
    WD.mesh(new T.SphereGeometry(.34, 14, 10), peau, sx * .76, -.7, .12, p).scale.set(1, .4, 1.15);   // pied tout rond
    for (let d = -1; d <= 1; d++) WD.mesh(new T.SphereGeometry(.11, 10, 8), ventre, sx * .76 + d * .2, -.72, .5, p);   // orteils
    pattes.push(p);
  }
  const queue = []; let parent = corps, z0 = -1.4;
  for (let k = 0; k < 6; k++) {
    const q = new T.Group(); q.position.set(0, k ? 0 : .95, k ? -.85 : z0); parent.add(q);
    const w = 1.2 - k * .17; WD.mesh(WD.rbox(w, w * .72, 1.05, w * .34), peau, 0, 0, -.4, q);
    if (k < 4) WD.mesh(new T.SphereGeometry(.16 - k * .025, 10, 8), crete, 0, w * .36, -.4, q).scale.set(.75, 1.1, 1);
    queue.push(q); parent = q;
  }
  WD.mesh(new T.SphereGeometry(.2, 12, 10), peau, 0, 0, -.95, parent);                     // bout de la queue arrondi
  const zs = []; for (let k = 0; k < 3; k++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: texZ(WD), transparent: true, depthWrite: false })); sp.visible = false; s.add(sp); zs.push(sp); }
  g.userData = { corps, tete, yeux, paupieres, pattes, queue, zs };
  return g;
}
// dort : yeux fermés, respire, « z » qui montent (zzz: false pour les enlever) ; yeux 0..1 (ouverture) ; walk = phase de marche ; tete = tourne la tête ; queue = remue (0..1) ;
// regard [x, y] (pupilles -1..1). Éveillé, il cligne des yeux tout seul.
export function anime(g, t, o = {}) {
  const u = g.userData; const dort = !!o.dort, bp = t % 3.6, cl = !dort && bp < .16 ? Math.sin(bp / .16 * Math.PI) : 0;
  const ouv = (o.yeux ?? (dort ? 0 : 1)) * (1 - cl);
  u.paupieres.forEach(p => { p.rotation.x = -1 + (1 - ouv) * 2.25; });                  // paupière lourde, toute baissée quand l'œil est fermé
  u.yeux.cligne((1 - ouv) * .6); u.yeux.regarde(...(o.regard || [0, 0]));
  const br = dort ? Math.sin(t * 2.2) : 0; u.corps.scale.set(1 + br * .03, 1 + br * .05, 1); u.corps.position.y = 0;
  u.tete.rotation.set(dort ? .12 : 0, o.tete || 0, 0);
  u.pattes.forEach((p, i) => { p.rotation.set(0, 0, 0); if (o.walk !== undefined) p.rotation.x = Math.sin(o.walk + (i === 0 || i === 3 ? 0 : Math.PI)) * .6; });
  const sw = o.queue ?? (o.walk !== undefined ? .6 : .15);
  u.queue.forEach((q, k) => { q.rotation.y = Math.sin(t * 2 - k * .6) * .12 * sw + (o.courbe || 0); q.rotation.x = k ? 0 : .08; });
  u.zs.forEach((z, k) => {
    const ph = ((t * .45 + k / 3) % 1); z.visible = dort && o.zzz !== false;
    z.position.set(.6 + ph * 1.2, 2.9 + ph * 2.4, 2.6); const sc = .5 + ph * .7; z.scale.set(sc, sc, 1); z.material.opacity = Math.min(1, (1 - ph) * 2);
  });
}
