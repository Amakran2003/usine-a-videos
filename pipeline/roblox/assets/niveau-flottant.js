// Niveau flottant : chiffre lumineux qui flotte au-dessus d'une tête (toujours face à la caméra), pour les villes où chacun a un niveau, un score ou un compteur. Options : valeur, couleur, contour, or (doré brillant), taille, hauteur.
export const meta = { nom: 'niveau-flottant', options: { valeur: 1, couleur: '#7df9ff', contour: '#16163a', or: false, taille: 1, hauteur: 7 } };
const cache = {};
function texture(WD, txt, o) {
  const k = [txt, o.couleur, o.contour, !!o.or].join('|'); if (cache[k]) return cache[k];
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  let s = 196; g.font = `${s}px "Archivo Black"`; while (g.measureText(txt).width > 440) { s -= 8; g.font = `${s}px "Archivo Black"`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = o.or ? 'rgba(255,190,40,.95)' : o.couleur; g.shadowBlur = 30;
  g.lineWidth = 28; g.strokeStyle = o.contour; g.strokeText(txt, 256, 136);
  g.shadowBlur = 0;
  if (o.or) { const gr = g.createLinearGradient(0, 50, 0, 220); gr.addColorStop(0, '#fff8c0'); gr.addColorStop(.45, '#ffd23a'); gr.addColorStop(1, '#e88a00'); g.fillStyle = gr; }
  else g.fillStyle = o.couleur;
  g.fillText(txt, 256, 136);
  const t = new WD.THREE.CanvasTexture(c); t.colorSpace = WD.THREE.SRGBColorSpace; t.anisotropy = 4;
  return (cache[k] = t);
}
// À ajouter comme enfant d'un personnage : perso.root.add(Niveau.build(WD, {valeur: 63}))
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o };
  const g = new T.Group(); g.position.y = opt.hauteur;
  const m = new T.SpriteMaterial({ map: texture(WD, String(opt.valeur), opt), transparent: true, depthWrite: false, fog: false, toneMapped: false });
  const sp = new T.Sprite(m); sp.scale.set(2 * opt.taille, opt.taille, 1); sp.renderOrder = 5; g.add(sp);
  g.userData = { WD, sp, opt, valeur: opt.valeur, seed: (String(opt.valeur).length * 1.7 + opt.hauteur) % 6 };
  return g;
}
// change le chiffre affiché ; o peut changer l'apparence ({or: true, couleur: '#fff'})
export function set(g, valeur, o) {
  const u = g.userData; if (o) u.opt = { ...u.opt, ...o };
  const tex = texture(u.WD, String(valeur), u.opt); if (u.sp.material.map !== tex) u.sp.material.map = tex; u.valeur = valeur;
}
// flotte doucement ; pop 0..1 = saut quand il change ; echelle = taille en plus ; faible = clignote faiblement
export function anime(g, t, o = {}) {
  const u = g.userData; g.position.y = u.opt.hauteur + Math.sin(t * 2.4 + u.seed) * .1;
  const pop = o.pop > 0 && o.pop < 1 ? Math.sin(o.pop * Math.PI) * .7 : 0; const s = (o.echelle ?? 1) * (1 + pop);
  u.sp.scale.set(2 * u.opt.taille * s, u.opt.taille * s, 1);
  u.sp.material.opacity = o.faible ? .45 + .4 * Math.abs(Math.sin(t * 4)) : 1;
  g.visible = o.visible ?? true;
}
