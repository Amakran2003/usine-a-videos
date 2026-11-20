// Étoile de shérif : insigne en étoile à cinq branches à boules, en métal doré qui brille, à épingler sur la poitrine d'un personnage (perso.body.add(...)) ; ou une fausse étoile dessinée au feutre noir, toute tremblante, directement sur la chemise (feutre: true). Options : couleur, feutre (true/false), taille.
export const meta = { nom: 'etoile-sherif', options: { couleur: '#ffc93a', feutre: false, taille: 1 } };
// Déjà posée sur le côté gauche de la poitrine (repère du corps), face vers +z.
export function build(WD, o = {}) {
  const T = WD.THREE, opt = { ...meta.options, ...o }, g = new T.Group(); g.name = 'étoile de shérif';
  const s = new T.Group(); s.scale.setScalar(opt.taille); s.position.set(.5, 2.75, .6); g.add(s);
  if (opt.feutre) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const r = WD.rng(7);
    x.strokeStyle = '#151018'; x.lineWidth = 11; x.lineJoin = x.lineCap = 'round'; x.beginPath();
    for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, R = k % 2 ? 46 : 112; const px = 128 + Math.cos(a) * R + (r() - .5) * 16, py = 132 + Math.sin(a) * R + (r() - .5) * 16; k ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke(); x.font = '44px "Archivo Black"'; x.fillStyle = '#151018'; x.textAlign = 'center'; x.fillText('SHÉRIF', 128, 245);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const pl = new T.Mesh(new T.PlaneGeometry(.75, .75), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 })); pl.position.z = .005; s.add(pl);
  } else {
    const sh = new T.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, R = k % 2 ? .15 : .36; k ? sh.lineTo(Math.cos(a) * R, Math.sin(a) * R) : sh.moveTo(Math.cos(a) * R, Math.sin(a) * R); }
    const m = WD.mat(opt.couleur, { vernis: .9, m: .7, r: .25, e: opt.couleur, ei: .15 });
    WD.mesh(new T.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }), m, 0, 0, 0, s);
    for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + k * 2 * Math.PI / 5; WD.mesh(new T.SphereGeometry(.06, 8, 6), m, Math.cos(a) * .37, Math.sin(a) * .37, .05, s); }
  }
  return g;
}
