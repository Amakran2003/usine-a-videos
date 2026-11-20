// Les personnages « mignons » et toutes leurs expressions (référence : node formats/dans_cette_ville/moteur/render3d.js videos/03-personnages --preview shots).
let WD, A;
const EXPR = ['smile', 'grin', 'laugh', 'sad', 'cry', 'shock', 'scared', 'worried', 'determined', 'angry', 'love', 'stars', 'smug', 'wink', 'sleepy', 'neutral'];
export function setup(wd) {
  WD = wd;
  A = {
    lina: WD.makeChar('lina', { skin: 'b', hair: 'pigtails', hairColor: '#5a2e1a', shirt: '#ff4f8b', pants: '#2d3a8c', shoes: '#ffffff', face: { lashes: true } }),
    max: WD.makeChar('max', { skin: 'a', hair: 'spiky', hairColor: '#ffcc33', shirt: '#2f7bff', pants: '#22252e', shoes: '#ff5a3c' }),
    sami: WD.makeChar('sami', { skin: 'd', hair: 'afro', hairColor: '#1d1410', shirt: '#ffb21f', pants: '#3a7d44', shoes: '#ffffff', face: { eyes: '#6b3a1e' } }),
    mamie: WD.makeChar('mamie', { skin: 'e', hair: 'grey', hairColor: '#e8e8ee', shirt: '#9b6bff', pants: '#5a4a7a', face: { glasses: true } }),
    leo: WD.makeChar('leo', { skin: 'c', hair: 'cap', capColor: '#22c47a', shirt: '#ff7a1a', pants: '#2f4a7a', shoes: '#2a2a2e', face: { freckles: true } }),
    ines: WD.makeChar('ines', { skin: 'a', hair: 'long', hairColor: '#2a1a14', shirt: '#19c3c3', pants: '#ffffff', shoes: '#ff4f8b', face: { eyes: '#2f7bff', lashes: true } }),
  };
}
function S(focus, t) { WD.setMood('day'); const f = new WD.THREE.Vector3(...focus); WD.aimSun(f); WD.updateEnv(t, f, 0); }
const gros = (c, t, p, o = {}) => {   // gros plan visage, à hauteur des yeux, de face
  S([0, 0, 5.5], t); WD.place(c, 0, 5.5, Math.PI); WD.pose(c, t, o);
  WD.cam([-1.2, WD.VISAGE_Y + .2, -1.2], [1.2, WD.VISAGE_Y + .2, -1.2], [0, WD.VISAGE_Y - .15, 5.5], [0, WD.VISAGE_Y - .15, 5.5], p, 40, 0, t);
};
export const shots = {
  groupe(t, p) {
    S([0, 0, 5.5], t); const L = ['lina', 'max', 'sami', 'mamie', 'leo', 'ines'];
    L.forEach((k, i) => { WD.place(A[k], -6.5 + i * 2.6, 5.5, Math.PI); WD.pose(A[k], t + i, { face: ['grin', 'smile', 'laugh', 'smile', 'stars', 'love'][i] }); });
    WD.cam([-2, 4, -12], [2, 4, -12], [0, 2.8, 5.5], [0, 2.8, 5.5], p, 50, 0, t);
  },
  saut(t, p) { S([0, 0, 5.5], t); WD.place(A.max, 0, 5.5, Math.PI); WD.pose(A.max, t, { hop: t * 7, face: 'stars' }); WD.cam([-4, 3.5, -5], [-3, 3.5, -5], [0, 3, 5.5], [0, 3, 5.5], p, 50, 0, t); },
  parle(t, p) { gros(A.ines, t, p, { face: 'smile', talk: true, regard: [.5, 0] }); return () => WD.bubble(A.ines, 'Salut !', 1); },
  ...Object.fromEntries(EXPR.map((e, i) => ['v_' + e, (t, p) => gros(A[['lina', 'max', 'sami', 'leo', 'ines', 'mamie'][i % 6]], t, p, { face: e })])),
};
