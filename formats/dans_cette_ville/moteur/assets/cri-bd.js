// Cri de BD : grosses lettres de bande dessinée (par défaut « HUSS HUSS HUSS ») qui sautillent en l'air, mot par mot, toujours face à la caméra, pour montrer que des gens crient. Options : texte (les mots sautent chacun leur tour), couleur, contour, taille (largeur d'un mot ≈ 2,6 × taille), inclinaison.
export const meta = { nom: 'cri-bd', options: { texte: 'HUSS HUSS HUSS', couleur: '#ffe14d', contour: '#1a1a1a', taille: 1, inclinaison: .12 } };
const cache = {};
function tex(WD, mot, o) {
  const k = [mot, o.couleur, o.contour].join('|'); if (cache[k]) return cache[k];
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  let s = 190; g.font = `${s}px "Archivo Black"`; while (g.measureText(mot).width > 430) { s -= 6; g.font = `${s}px "Archivo Black"`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 40; g.strokeStyle = o.contour; g.strokeText(mot, 256, 134);
  const gr = g.createLinearGradient(0, 60, 0, 210); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.25, o.couleur); gr.addColorStop(1, o.couleur);
  g.fillStyle = gr; g.fillText(mot, 256, 130);
  const t = new WD.THREE.CanvasTexture(c); t.colorSpace = WD.THREE.SRGBColorSpace; t.anisotropy = 4;
  return (cache[k] = t);
}
// posé à l'origine (centre des lettres) ; à placer au-dessus d'une tête ou d'une foule
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'cri';
  const mots = opt.texte.split(/\s+/).filter(Boolean); const sp = [];
  mots.forEach((m, i) => {
    const mt = new T.SpriteMaterial({ map: tex(WD, m, opt), transparent: true, depthWrite: false, fog: false, toneMapped: false });
    const s = new T.Sprite(mt); s.renderOrder = 6; g.add(s); sp.push(s);
  });
  g.userData = { sp, opt, n: mots.length };
  anime(g, 0, {});
  return g;
}
// k = 0..1 apparition (les mots arrivent l'un après l'autre) ; force = amplitude des sauts ; echelle = taille en plus
export function anime(g, t, o = {}) {
  const { sp, opt, n } = g.userData; const k = o.k ?? 1, f = o.force ?? 1, E = (o.echelle ?? 1) * opt.taille;
  sp.forEach((s, i) => {
    const a = Math.max(0, Math.min(1, k * (n + 1) - i));
    const sc = a <= 0 ? 0 : (a < 1 ? (1 - Math.pow(1 - a, 3)) * (1 + .35 * Math.sin(a * Math.PI)) : 1);
    const saut = Math.abs(Math.sin(t * 9 + i * 1.9)) * .22 * f;
    s.scale.set(2.6 * E * sc, 1.3 * E * sc, 1);
    s.center.set(.5 - (i - (n - 1) / 2) * 1.02, .5 - saut);
    s.material.rotation = (i % 2 ? -1 : 1) * opt.inclinaison + Math.sin(t * 7 + i) * .05 * f;
    s.visible = sc > 0;
  });
}
