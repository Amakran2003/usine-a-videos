// Liste de prénoms : long rouleau de papier déroulé à plat sur le sol (le long de +z, à partir de l'origine), couvert de prénoms écrits en gros, chacun barré d'un trait rouge, avec le reste du rouleau au bout. Options : prenoms (liste), longueur, largeur, barres (true/false), papier, encre.
export const meta = { nom: 'liste-prenoms', options: { prenoms: ['CHLOÉ', 'NATHAN', 'YASMINE', 'LUCAS', 'JADE', 'ADAM', 'MANON', 'RAYAN', 'ZOÉ', 'NOAH', 'SARAH', 'ILYÈS', 'EMMA', 'KAÏS', 'LOUISE', 'TOM', 'AYA', 'HUGO', 'MAËL', 'ROSE'], longueur: 40, largeur: 3.2, barres: true, papier: '#fff8e8', encre: '#1e2a6a' } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'liste de prénoms';
  const W = 256, H = Math.min(8192, Math.round(W * opt.longueur / opt.largeur));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = opt.papier; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(80,120,200,.25)'; x.lineWidth = 3; const pas = H / opt.prenoms.length;
  for (let y = pas; y < H; y += pas) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  opt.prenoms.forEach((p, k) => {
    const y = (k + .5) * pas; let s = Math.min(pas * .5, 64); x.font = `${s}px "Archivo Black"`; while (x.measureText(p).width > W * .85) { s -= 2; x.font = `${s}px "Archivo Black"`; }
    x.fillStyle = opt.encre; x.fillText(p, W / 2, y);
    if (opt.barres) { const w = x.measureText(p).width; x.strokeStyle = '#e8312a'; x.lineWidth = s * .16; x.lineCap = 'round'; x.beginPath(); x.moveTo(W / 2 - w / 2 - 6, y + 4); x.lineTo(W / 2 + w / 2 + 6, y - 6); x.stroke(); }
  });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const papier = new T.Mesh(new T.PlaneGeometry(opt.largeur, opt.longueur), new T.MeshStandardMaterial({ map: t, roughness: .8, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .35 }));
  papier.rotation.x = -Math.PI / 2; papier.rotation.z = Math.PI; papier.position.set(0, .06, opt.longueur / 2); papier.receiveShadow = true; g.add(papier);
  const rouleau = WD.mesh(new T.CylinderGeometry(.45, .45, opt.largeur + .1, 18), WD.mat(opt.papier, { r: .8 }), 0, .45, opt.longueur + .3, g); rouleau.rotation.z = Math.PI / 2;
  return g;
}
