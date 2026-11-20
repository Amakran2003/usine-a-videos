// Tableau de classement : grand panneau en roche noire (≈15 de haut, 11 de large) sur un socle, bordure de lave, titre lumineux et lignes « rang, nom, score » qu'on peut changer et faire glisser (un nom qui monte à la première place). Options : titre, lignes ([[nom, score], …]), roche, lumiere (couleur du texte), largeur, hauteur.
export const meta = { nom: 'tableau-classement', options: { titre: 'CLASSEMENT', lignes: [['ENZO', '48 000'], ['MAX', '9 120'], ['LILA', '7 450'], ['SAM', '3 980'], ['LÉO', '0']], roche: '#221c1c', lumiere: '#ffb04a', largeur: 11, hauteur: 13 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'tableau de classement';
  const L = opt.largeur, H = opt.hauteur, roche = WD.mat(opt.roche, { r: .95 }), lave = WD.mat('#ff6a1a', { e: '#ff5a10', ei: 1.6 });
  WD.mesh(WD.rbox(L + 2.4, 1.6, 3.2, .4), roche, 0, .8, 0, g);                                   // socle
  for (const s of [-1, 1]) WD.mesh(WD.rbox(1.3, H + 1.5, 1.6, .35), roche, s * (L / 2 + .3), 1.6 + (H + 1.5) / 2, 0, g);
  WD.mesh(WD.rbox(L + 1.2, H, .9, .3), roche, 0, 2.2 + H / 2, -.2, g);
  WD.mesh(WD.rbox(L + 2.6, 1.3, 1.8, .45), roche, 0, 2.9 + H, 0, g);                              // chapeau
  for (const [x, y, w, h] of [[0, 2.35, L - .2, .16], [0, 2.05 + H, L - .2, .16], [-(L / 2 - .2), 2.2 + H / 2, .16, H - .3], [L / 2 - .2, 2.2 + H / 2, .16, H - .3]]) WD.mesh(WD.rbox(w, h, .2, .05), lave, x, y, .3, g).castShadow = false;
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * (H - .6) / (L - .6));
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const ecran = new T.Mesh(new T.PlaneGeometry(L - .6, H - .6), new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .75, roughness: .9 }));
  ecran.position.set(0, 2.2 + H / 2, .27); g.add(ecran);
  g.userData = { c, tex, opt, cle: '' };
  ecrire(g, opt.lignes);
  return g;
}
// lignes : [[nom, score], …] (dans l'ordre) ou [{nom, score, rang, or}] où rang (1 = en haut) peut être fractionnaire pour faire glisser une ligne
export function ecrire(g, lignes) {
  const u = g.userData; const L = lignes.map((l, i) => Array.isArray(l) ? { nom: l[0], score: l[1], rang: i + 1 } : { rang: i + 1, ...l });
  const cle = JSON.stringify(L.map(l => [l.nom, l.score, Math.round(l.rang * 100), l.or])); if (cle === u.cle) return; u.cle = cle;
  const { c, opt } = u, x = c.getContext('2d'), W = c.width, Hh = c.height;
  x.fillStyle = '#141010'; x.fillRect(0, 0, W, Hh);
  x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = opt.lumiere; x.shadowColor = opt.lumiere; x.shadowBlur = 18;
  let s = 64; x.font = `${s}px "Archivo Black"`; while (x.measureText(opt.titre).width > W * .9) { s -= 3; x.font = `${s}px "Archivo Black"`; }
  x.fillText(opt.titre, W / 2, 62); x.shadowBlur = 0;
  x.fillStyle = opt.lumiere; x.fillRect(30, 108, W - 60, 5);
  const top = 130, rh = (Hh - top - 20) / Math.max(5, L.length);
  [...L].sort((a, b) => b.rang - a.rang).forEach(l => {
    const y = top + (l.rang - .5) * rh, premier = l.or ?? l.rang < 1.5;
    if (premier) { const gr = x.createLinearGradient(0, y - rh / 2, 0, y + rh / 2); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(1, '#ffb400'); x.fillStyle = gr; }
    else x.fillStyle = '#3a2c28';
    x.beginPath(); x.roundRect(24, y - rh * .42, W - 48, rh * .84, 16); x.fill();
    x.fillStyle = premier ? '#2a1400' : '#ffffff'; x.textAlign = 'left'; x.font = `${Math.round(rh * .46)}px "Archivo Black"`;
    x.fillText(String(Math.round(l.rang)), 44, y + 2); x.fillText(l.nom, 104, y + 2);
    x.textAlign = 'right'; x.fillText(l.score, W - 44, y + 2);
  });
  u.tex.needsUpdate = true;
}
export function anime(g, t, o = {}) { if (o.lignes) ecrire(g, o.lignes); }
