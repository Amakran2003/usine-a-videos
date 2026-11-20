// Texte dans le sable : lettres géantes tracées au râteau dans le sable (sillons sombres bordés de sable clair), à plat sur le sol, lisibles d'en haut, sur une ou plusieurs lignes (séparées par « | ») ; on peut effacer les premières lettres (une vague passe). Options : texte, taille (hauteur d'une lettre), sillon (couleur), bord (couleur), interligne.
export const meta = { nom: 'texte-sable', options: { texte: 'HUSS|HUSS|HUSS', taille: 4.4, sillon: '#c9a868', bord: '#fff0c4', interligne: 1.25 } };
// à plat à l'origine (centre du texte), chaque ligne le long de +x, lisible pour une caméra placée côté +z qui regarde vers -z
// (haut des lettres et première ligne vers -z) ; tourne le groupe de PI pour le lire depuis l'autre côté
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'texte dans le sable';
  const H = opt.taille, W = H * .78, gap = H * .12; const lettres = []; const lignes = opt.texte.split('|'); const LH = H * opt.interligne;
  lignes.forEach((li, j) => {
    const chars = [...li]; const total = chars.reduce((s, ch) => s + (ch === ' ' ? W * .6 : W + gap), 0) - gap; let x = -total / 2;
    const z = (j - (lignes.length - 1) / 2) * LH;
    for (const ch of chars) {
      if (ch === ' ') { x += W * .6; continue; }
      const c = document.createElement('canvas'); c.width = 128; c.height = 160; const k = c.getContext('2d');
      k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '170px "Archivo Black"'; k.lineJoin = 'round';
      k.lineWidth = 14; k.strokeStyle = opt.bord; k.strokeText(ch, 64, 88); k.fillStyle = opt.sillon; k.fillText(ch, 64, 88);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
      const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: 1, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(x + W / 2, .04, z); m.receiveShadow = true; g.add(m); lettres.push(m); x += W + gap;
    }
  });
  g.userData = { lettres };
  return g;
}
// efface les n premières lettres (ordre de lecture) : k = 0 (intactes) .. 1 (disparues) ; elles s'effacent l'une après l'autre
export function effacer(g, n, k) {
  g.userData.lettres.forEach((m, i) => { const a = i < n ? Math.max(0, Math.min(1, k * n - i)) : 0; m.material.opacity = 1 - a; m.scale.set(1 + a * .3, 1 - a * .2, 1); });
}
