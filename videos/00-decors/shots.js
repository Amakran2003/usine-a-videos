// Visite d'un décor en 8 vues fixes (ne sert qu'à vérifier les thèmes de themes.json).
let WD, A;
export function setup(wd) {
  WD = wd;
  A = { lea: WD.makeChar('lea', { skin: 'b', hair: 'long', hairColor: '#3a2416', shirt: '#ff7a3d', pants: '#2f4a7a', face: { blush: true } }) };
}
function S(focus, t) { WD.setMood('day'); const f = new WD.THREE.Vector3(...focus); WD.aimSun(f); WD.updateEnv(t, f, 0); }
export const shots = {
  rue(t, p) { S([0, 0, 0], t); WD.cam([-34, 7, 0], [-30, 7, 0], [0, 4, 0], [0, 4, 0], p, 52, 0, t); },
  facades(t, p) { S([0, 0, -13], t); WD.cam([-4, 5, 3], [4, 5, 3], [0, 6, -7], [0, 6, -7], p, 55, 0, t); },
  arbre(t, p) { S([0, 0, 7], t); WD.cam([-2, 4, -3], [2, 4, -3], [0, 5.5, 3.5], [0, 5.5, 3.5], p, 55, 0, t); },
  place(t, p) { S([108, 0, -4], t); WD.cam([82, 12, 26], [86, 12, 26], [110, 6, -22], [110, 6, -22], p, 55, 0, t); },
  ecole(t, p) { S([-104, 0, -10], t); WD.cam([-104, 6, 15], [-100, 6, 15], [-104, 6, -20], [-104, 6, -20], p, 60, 0, t); },
  visage(t, p) {
    S([0, 0, 5.5], t); WD.place(A.lea, 0, 5.5, Math.PI); WD.pose(A.lea, t, { face: 'grin' });
    WD.cam([0, 4.9, .6], [0, 4.9, 1], [0, 4.7, 5.5], [0, 4.7, 5.5], p, 42, 0, t); return () => WD.nameTag(A.lea, 'Léa');
  },
  ciel_nord(t, p) { S([0, 0, -20], t); WD.cam([10, 40, 60], [14, 40, 60], [0, 12, -150], [0, 12, -150], p, 60, 0, t); },
  ciel_sud(t, p) { S([0, 0, 20], t); WD.cam([0, 55, -70], [4, 55, -70], [0, 0, 70], [0, 0, 70], p, 60, 0, t); },
};
