// Étagère à pains : grand mur d'étagères en bois (≈9 de large, 4,6 de haut) rempli de pains de toutes les formes (baguettes, boules, couronnes, croissants, pains tressés), avec une pancarte au-dessus (ex. « 412 PAINS »), face vers +z. Options : texte, largeur, bois, graine.
export const meta = { nom: 'etagere-pains', options: { texte: '412 PAINS', largeur: 9, bois: '#8a5a32', graine: 4 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'étagère à pains'; const L = opt.largeur;
  const bois = WD.mat(opt.bois), r = WD.rng(opt.graine);
  const croutes = ['#e0a24a', '#c98a3a', '#d9963f', '#b8722e', '#edb865', '#a8652a'];
  WD.mesh(WD.rbox(L, 4.6, .3, .05), WD.mat('#6a4224'), 0, 2.3, -.8, g);
  for (const sx of [-1, 1]) WD.mesh(WD.rbox(.3, 4.6, 1.8, .05), bois, sx * (L / 2 - .15), 2.3, 0, g);
  for (let e = 0; e < 4; e++) {
    const y = .25 + e * 1.15; WD.mesh(WD.rbox(L - .3, .18, 1.7, .04), bois, 0, y, 0, g);
    for (let x = -L / 2 + .7; x < L / 2 - .5;) {
      const k = Math.floor(r() * 5), c = WD.mat(croutes[Math.floor(r() * croutes.length)]);
      if (k === 0) { const b = WD.mesh(WD.rbox(1.5, .32, .32, .15), c, x + .5, y + .26, .1 + r() * .3, g); b.rotation.y = (r() - .5) * .4; x += 1.1; }
      else if (k === 1) { WD.mesh(new T.SphereGeometry(.38, 12, 8), c, x + .3, y + .38, .2, g).scale.y = .75; x += .85; }
      else if (k === 2) { const t = WD.mesh(new T.TorusGeometry(.32, .14, 8, 14), c, x + .35, y + .25, .2, g); t.rotation.x = Math.PI / 2; x += .85; }
      else if (k === 3) { for (let i = 0; i < 3; i++) WD.mesh(new T.SphereGeometry(.2, 8, 6), c, x + .2 + i * .25, y + .28, .2 + (i % 2) * .1, g); x += .95; }
      else { const p = WD.mesh(WD.rbox(.9, .45, .55, .2), c, x + .45, y + .33, .2, g); for (let i = 0; i < 3; i++) WD.mesh(WD.rbox(.08, .05, .5, .02), WD.mat('#f4e2b8'), x + .2 + i * .25, y + .56, .2, g); x += 1.05; }
    }
  }
  const s = WD.sign(opt.texte, Math.min(L - 1, 6), 1.3, '#fff6e0', '#7a3f22'); s.position.set(0, 5.4, 0); g.add(s);
  return g;
}
