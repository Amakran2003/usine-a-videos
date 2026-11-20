// Tableau géant : grand panneau d'affichage en bois et or sur deux poteaux (≈15 de haut, 13 de large), écran lumineux avec un titre, des lignes « nom … valeur », un grand chiffre au centre et un sablier dessiné qui se vide (temps qui reste). On peut tout changer pendant le plan, l'éteindre ou le faire clignoter. Options : titre, lignes ([[nom, valeur], …]), gros (grand texte), temps (texte du sablier ou null), sable (0..1), bois, lumiere, largeur, hauteur.
export const meta = { nom: 'tableau-geant', options: { titre: 'PRIX DU MUSÉE', lignes: [['DENT', '100 €'], ['SQUELETTE', '1 000 000 €']], gros: null, temps: null, sable: 1, bois: '#7a4a28', lumiere: '#ffd23a', largeur: 13, hauteur: 9 } };
// posé au sol à l'origine, l'écran face vers +z (bas de l'écran à y ≈ 5)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'tableau géant';
  const L = opt.largeur, H = opt.hauteur, bois = WD.mat(opt.bois, { r: .8 }), or = WD.mat('#e8b923', { m: .7, r: .3 }), y0 = 5;
  for (const sx of [-1, 1]) WD.mesh(WD.rbox(1, y0 + H + .6, 1, .2), bois, sx * (L / 2 + .2), (y0 + H + .6) / 2, -.3, g);
  WD.mesh(WD.rbox(L + 1.4, H + 1, .7, .25), bois, 0, y0 + H / 2, -.3, g);
  WD.mesh(WD.rbox(L + 2.2, 1, 1.2, .3), or, 0, y0 + H + .7, -.2, g);                 // corniche dorée
  WD.mesh(WD.rbox(L + 1.2, .4, 1, .15), or, 0, y0 - .45, -.1, g);
  const c = document.createElement('canvas'); c.width = 640; c.height = Math.round(640 * H / L);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const ecranM = new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .8, roughness: .9 });
  const ecran = new T.Mesh(new T.PlaneGeometry(L, H), ecranM); ecran.position.set(0, y0 + H / 2, .08); g.add(ecran);
  g.userData = { c, tex, ecranM, opt, cle: '' };
  ecrire(g, {});
  return g;
}
// change ce qui est affiché : {titre, lignes, gros, temps, sable, eteint}
export function ecrire(g, e) {
  const u = g.userData; const v = { ...u.opt, ...e }; const cle = JSON.stringify([v.titre, v.lignes, v.gros, v.temps, Math.round((v.sable ?? 1) * 40), !!v.eteint]);
  if (cle === u.cle) return; u.cle = cle;
  const { c } = u, x = c.getContext('2d'), W = c.width, Hh = c.height, lum = v.lumiere;
  x.fillStyle = v.eteint ? '#1a1410' : '#2a1a10'; x.fillRect(0, 0, W, Hh);
  if (v.eteint) { u.tex.needsUpdate = true; return; }
  x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = lum; x.shadowColor = lum; x.shadowBlur = 16;
  let s = 70; x.font = `${s}px "Archivo Black"`; while (x.measureText(v.titre).width > W * .9) { s -= 3; x.font = `${s}px "Archivo Black"`; }
  x.fillText(v.titre, W / 2, 60); x.shadowBlur = 0; x.fillRect(30, 104, W - 60, 6);
  const sabW = v.temps ? 150 : 0;                                                      // sablier à droite
  if (v.gros) {
    s = 120; x.font = `${s}px "Archivo Black"`; while (x.measureText(v.gros).width > (W - sabW) * .9) { s -= 4; x.font = `${s}px "Archivo Black"`; }
    const gr = x.createLinearGradient(0, Hh * .45, 0, Hh * .75); gr.addColorStop(0, '#fff6b0'); gr.addColorStop(1, '#ffb400'); x.fillStyle = gr;
    x.shadowColor = '#ffcc33'; x.shadowBlur = 30; x.fillText(v.gros, (W - sabW) / 2 + 10, (v.lignes?.length ? Hh * .72 : Hh * .6)); x.shadowBlur = 0;
  }
  const L = v.lignes || [], top = 130, rh = v.gros ? 78 : Math.min(110, (Hh - top - 20) / Math.max(1, L.length));
  L.forEach((l, i) => {
    const y = top + (i + .5) * rh, w = W - 48 - sabW;
    x.fillStyle = l[2] ? '#ffcc33' : '#4a3020'; x.beginPath(); x.roundRect(24, y - rh * .42, w, rh * .84, 14); x.fill();
    x.fillStyle = l[2] ? '#2a1400' : '#ffffff'; let fs = Math.round(rh * .5); x.font = `${fs}px "Archivo Black"`;
    while (fs > 14 && x.measureText(l[0]).width + x.measureText(l[1]).width + 50 > w - 20) { fs -= 2; x.font = `${fs}px "Archivo Black"`; }
    x.textAlign = 'left'; x.fillText(l[0], 44, y + 2); x.textAlign = 'right'; x.fillText(l[1], 24 + w - 20, y + 2);
  });
  if (v.temps) {                                                                       // sablier
    const cx = W - 90, cy = Hh * .5 + 10, hw = 46, hh = 80, k = Math.max(0, Math.min(1, v.sable ?? 1));
    x.strokeStyle = lum; x.lineWidth = 7; x.beginPath(); x.moveTo(cx - hw, cy - hh); x.lineTo(cx + hw, cy - hh); x.lineTo(cx + 5, cy); x.lineTo(cx + hw, cy + hh); x.lineTo(cx - hw, cy + hh); x.lineTo(cx - 5, cy); x.closePath(); x.stroke();
    x.fillStyle = '#ffcf6a'; const ht = (hh - 8) * k, hb = (hh - 8) * (1 - k);
    if (ht > 1) { const w2 = hw * (ht / hh); x.beginPath(); x.moveTo(cx - w2 + 4, cy - ht); x.lineTo(cx + w2 - 4, cy - ht); x.lineTo(cx + 3, cy - 4); x.lineTo(cx - 3, cy - 4); x.fill(); }
    if (hb > 1) { x.beginPath(); x.moveTo(cx - hw + 8, cy + hh - 4); x.lineTo(cx + hw - 8, cy + hh - 4); x.lineTo(cx + hw * (1 - hb / hh) + 4, cy + hh - hb); x.lineTo(cx - hw * (1 - hb / hh) - 4, cy + hh - hb); x.fill(); }
    if (k > 0 && k < 1) x.fillRect(cx - 2, cy - 4, 4, hh - hb);
    x.fillStyle = lum; x.textAlign = 'center'; s = 52; x.font = `${s}px "Archivo Black"`; while (x.measureText(v.temps).width > 150) { s -= 3; x.font = `${s}px "Archivo Black"`; }
    x.fillText(v.temps, cx, cy + hh + 44);
  }
  u.tex.needsUpdate = true;
}
// o : ce qu'il faut afficher (voir ecrire) ; clignote = le tableau clignote (célébration)
export function anime(g, t, o = {}) { ecrire(g, o); g.userData.ecranM.emissiveIntensity = o.eteint ? .1 : o.clignote ? .7 + .5 * Math.abs(Math.sin(t * 8)) : .8; }
