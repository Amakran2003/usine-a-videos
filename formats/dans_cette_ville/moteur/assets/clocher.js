// Clocher : vieux clocher rond pastel (≈36 de haut), le point le plus haut de la ville, avec un escalier extérieur en spirale qu'on peut gravir jusqu'à une terrasse au sommet (garde-corps, fanion), une horloge et des baies à cloche. Options : couleur, bandes, escalier (couleur), hauteur, tours (nombre de tours de l'escalier), rayon.
export const meta = { nom: 'clocher', options: { couleur: '#ffc4dc', bandes: '#ffffff', escalier: '#c9a2ff', hauteur: 30, tours: 4, rayon: 3.6 } };
// Posé au sol à l'origine. Terrasse au sommet à y = hauteur + 0,3 (rayon = rayon + 0,6, garde-corps ouvert là où arrive l'escalier). L'escalier tourne autour de la tour (marches de r = rayon à rayon + 4,2 ; on y marche à r = rayon + 2,5).
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'clocher';
  const H = opt.hauteur, R = opt.rayon, mur = WD.mat(opt.couleur, { r: .8 }), bande = WD.mat(opt.bandes), esc = WD.mat(opt.escalier, { r: .7 });
  WD.mesh(new T.CylinderGeometry(R, R + .4, H, 16), mur, 0, H / 2, 0, g);
  for (let y = 6; y < H - 2; y += 6) WD.mesh(new T.CylinderGeometry(R + .12, R + .12, .5, 16), bande, 0, y, 0, g);
  // porte, horloge, baies de la cloche
  WD.mesh(WD.rbox(2, 3.4, .5, .3), WD.mat('#8a5ad0'), 0, 1.7, R + .15, g);
  const hz = WD.mesh(new T.CylinderGeometry(1.5, 1.5, .3, 24), WD.mat('#ffffff'), 0, H - 9, R + .05, g); hz.rotation.x = Math.PI / 2;
  WD.mesh(new T.TorusGeometry(1.5, .14, 6, 24), WD.mat('#ffd166', { m: .5 }), 0, H - 9, R + .2, g);
  const ai = (l, a) => { const m = WD.mesh(new T.BoxGeometry(.14, l, .1), WD.mat('#2a2a3a'), 0, 0, 0); const p = new T.Group(); p.position.set(0, H - 9, R + .28); p.rotation.z = a; m.position.y = l / 2; p.add(m); g.add(p); };
  ai(1.1, -.8); ai(.75, 1.9);
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4; WD.mesh(WD.rbox(1.6, 3, .4, .5), WD.mat('#4a3a6a'), Math.sin(a) * (R - .05), H - 4, Math.cos(a) * (R - .05), g).rotation.y = a; }
  // escalier en spirale (de l'angle 0 au niveau du sol jusqu'à la terrasse)
  const n = Math.round(opt.tours * 20), da = opt.tours * Math.PI * 2 / n, rm = R + 2.1;
  for (let k = 0; k < n; k++) {
    const a = (k + .5) * da, y = (k + 1) * H / n;
    const m = WD.mesh(WD.rbox(4.2, .4, rm * da + .25, .06, 1), esc, Math.cos(a) * rm, y - .2, Math.sin(a) * rm, g); m.rotation.y = -a;
    if (k % 2 === 0) { const p = WD.mesh(new T.CylinderGeometry(.09, .09, 2.2, 6), bande, Math.cos(a) * (R + 3.9), y + 1.1, Math.sin(a) * (R + 3.9), g); p.castShadow = false; }
    const rail = WD.mesh(WD.rbox(.16, .16, rm * da * 1.18 + .1, .05, 1), bande, Math.cos(a) * (R + 3.9), y + 2.15, Math.sin(a) * (R + 3.9), g); rail.rotation.order = 'YXZ'; rail.rotation.y = -a; rail.rotation.x = -Math.atan2(H / n, (R + 3.9) * da); rail.castShadow = false;
  }
  // terrasse au sommet
  const rt = R + .6;
  WD.mesh(new T.CylinderGeometry(rt, rt - .6, .7, 24), WD.mat(opt.escalier, { r: .7 }), 0, H - .05, 0, g);
  WD.mesh(new T.CylinderGeometry(R + .2, R + .2, .4, 16), bande, 0, H + .32, 0, g);
  const fin = opt.tours * Math.PI * 2;                // là où arrive l'escalier : garde-corps ouvert
  for (let k = 0; k < 28; k++) {
    const a = k / 28 * Math.PI * 2; let d = Math.atan2(Math.sin(a - fin), Math.cos(a - fin)); if (Math.abs(d) < .35) continue;
    WD.mesh(WD.rbox(.35, 1.3, .35, .1), bande, Math.cos(a) * (rt - .3), H + .95, Math.sin(a) * (rt - .3), g);
  }
  const anneau = WD.mesh(new T.TorusGeometry(rt - .3, .14, 6, 40), bande, 0, H + 1.6, 0, g); anneau.rotation.x = Math.PI / 2;
  // fanion au bord de la terrasse
  const fa = Math.PI * 1.25; WD.mesh(new T.CylinderGeometry(.08, .08, 5, 6), WD.mat('#ffd166', { m: .4 }), Math.cos(fa) * (rt - .6), H + 2.8, Math.sin(fa) * (rt - .6), g);
  const dr = WD.mesh(WD.rbox(1.8, 1.1, .1, .05), WD.mat('#ff5fa2'), Math.cos(fa) * (rt - .6) + .9, H + 4.6, Math.sin(fa) * (rt - .6), g); dr.castShadow = false;
  g.userData = { H, R, n, rm: R + 2.5, tours: opt.tours };
  return g;
}
// position sur l'escalier (dans le repère du clocher) pour une progression u (0 = pied, 1 = arrivée sur la terrasse) :
// {x, y, z, ry} ; ry = direction pour monter. Ajouter la position du clocher pour le monde.
export function surEscalier(g, u) {
  const d = g.userData, a = Math.max(0, Math.min(1, u)) * d.tours * Math.PI * 2;
  return { x: Math.cos(a) * d.rm, y: (Math.max(0, Math.min(1, u)) * d.n + 1) * d.H / d.n, z: Math.sin(a) * d.rm, ry: Math.atan2(-Math.sin(a), Math.cos(a)) };
}
