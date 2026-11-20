// Banc d'essai des assets vivants (yeux, expressions) et de ceux qui s'ajustent au corps des personnages
// (référence : node formats/dans_cette_ville/moteur/render3d.js videos/04-assets --preview shots).
import * as Chien from '/formats/dans_cette_ville/moteur/assets/chien.js';
import * as Lezard from '/formats/dans_cette_ville/moteur/assets/lezard.js';
import * as Pingouin from '/formats/dans_cette_ville/moteur/assets/pingouin.js';
import * as Mouette from '/formats/dans_cette_ville/moteur/assets/mouette.js';
import * as Manique from '/formats/dans_cette_ville/moteur/assets/manique-poule.js';
import * as Nuage from '/formats/dans_cette_ville/moteur/assets/nuage.js';
import * as Robot from '/formats/dans_cette_ville/moteur/assets/robot-livreur.js';
import * as Armure from '/formats/dans_cette_ville/moteur/assets/armure-doree.js';
import * as Chaise from '/formats/dans_cette_ville/moteur/assets/chaise-maitre-nageur.js';
import * as Pupitre from '/formats/dans_cette_ville/moteur/assets/pupitre.js';
import * as Transat from '/formats/dans_cette_ville/moteur/assets/transat.js';
import * as Chapeau from '/formats/dans_cette_ville/moteur/assets/chapeau-cowboy.js';
import * as Glaciere from '/formats/dans_cette_ville/moteur/assets/glaciere-roulettes.js';

let WD, A, P, arm, mq;
const X = -3.5, Z = 3, PI = Math.PI;           // coin de rue filmé ; tout regarde vers -z (la caméra)
export function setup(wd) {
  WD = wd;
  A = {
    ami: WD.makeChar('ami', { skin: 'a', hair: 'messy', hairColor: '#6b3a1e', shirt: '#ff4f8b', pants: '#2d3a8c', shoes: '#ffffff' }),
    cuisto: WD.makeChar('cuisto', { skin: 'b', hair: 'toque', shirt: '#ffffff', pants: '#2f4a7a', apron: '#ff7a1a' }),
    chevalier: WD.makeChar('chevalier', { skin: 'c', hair: 'short', hairColor: '#1d1410', shirt: '#7a2a9a', pants: '#3a3a4a' }),
    nageur: WD.makeChar('nageur', { skin: 'b', hair: 'cap', capColor: '#e8312a', shirt: '#ff3a3a', pants: '#ffd23a', shoes: '#ffffff' }),
    eleve: WD.makeChar('eleve', { skin: 'a', hair: 'pigtails', hairColor: '#5a2e1a', shirt: '#19c3c3', pants: '#2d3a8c', face: { lashes: true } }),
    plage: WD.makeChar('plage', { skin: 'd', hair: 'afro', hairColor: '#1d1410', shirt: '#ffb21f', pants: '#3a7dff' }),
    cowboy: WD.makeChar('cowboy', { skin: 'a', hair: 'short', hairColor: '#8a4a1e', shirt: '#2f7bff', pants: '#3a2a20', shoes: '#5a3a20' }),
    passager: WD.makeChar('passager', { skin: 'e', hair: 'spiky', hairColor: '#ffcc33', shirt: '#7bd65b', pants: '#22252e' }),
  };
  P = {
    chien: Chien.build(WD), chien2: Chien.build(WD, { couleur: '#f4f1ea', taches: '#3a3030', collier: '#2f7bff', taille: .8 }),
    lezard: Lezard.build(WD), pingouin: Pingouin.build(WD), mouette: Mouette.build(WD),
    nuageB: Nuage.build(WD, { visage: true }), nuageA: Nuage.build(WD, { genre: 'arcenciel', visage: true, graine: 2 }), nuageG: Nuage.build(WD, { genre: 'gris', graine: 3, visage: true }),
    nuageN: Nuage.build(WD, { visage: false, graine: 4 }),
    robot: Robot.build(WD), robot2: Robot.build(WD, { couleur: '#ff8ac6', scotch: true, colis: false }),
    chaise: Chaise.build(WD), pupitre: Pupitre.build(WD), transat: Transat.build(WD), glaciere: Glaciere.build(WD),
  };
  for (const k in P) WD.scene.add(P[k]);
  arm = Armure.habiller(WD, A.chevalier);
  A.cowboy.head.add(Chapeau.build(WD));
  mq = Manique.build(WD); A.cuisto.armR.children[1].add(mq);
}
const V = (x, y, z) => new WD.THREE.Vector3(x, y, z);
// ambiance de jour, et seuls les objets nommés restent visibles
function S(t, ...vus) { WD.setMood('day'); const f = V(X, 0, Z); WD.aimSun(f); WD.updateEnv(t, f, 0); for (const k in P) P[k].visible = vus.includes(k); }
const pose = (o, x, y, z, ry = PI) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); };
// caméra qui glisse un peu de côté : depuis (cx, cy, cz) vers (lx, ly, lz)
const vue = (p, t, [cx, cy, cz], [lx, ly, lz], fov = 45, g = .5) => WD.cam([cx - g, cy, cz], [cx + g, cy, cz], [lx, ly, lz], [lx, ly, lz], p, fov, 0, t);
const ami = (t, x, z, o = {}) => { WD.place(A.ami, x, z, o.ry ?? PI); WD.pose(A.ami, t, { face: 'grin', ...o }); };

// étiquette du plan en haut de l'image (pas de sous-titres dans ce banc d'essai)
const etiquette = nom => g => { g.save(); g.font = '800 54px "Bricolage Grotesque"'; g.lineWidth = 10; g.strokeStyle = '#111'; g.fillStyle = '#fff'; g.strokeText(nom, 40, 90); g.fillText(nom, 40, 90); g.restore(); };
const PLANS = {
  chien(t, p) {
    S(t, 'chien', 'chien2'); ami(t, X - 1.2, Z + 1.2, { armR: [-.6, -.3] });
    pose(P.chien, X + 1, 0, Z - 1); Chien.anime(P.chien, t, { wag: 8 });
    pose(P.chien2, X - 1.4, 0, Z - 1.6, PI + .5); Chien.anime(P.chien2, t + 1, { sit: true, wag: 12, langue: true });
    vue(p, t, [X, 3.4, Z - 11], [X, 2.4, Z]);
  },
  chien_gros(t, p) { S(t, 'chien'); pose(P.chien, X, 0, Z); Chien.anime(P.chien, t, { wag: 8, langue: true, regard: [.4, 0] }); vue(p, t, [X, 3.2, Z - 6], [X, 2.5, Z - 1], 40); },
  chien_assis(t, p) { S(t, 'chien'); pose(P.chien, X, 0, Z, PI + .6); Chien.anime(P.chien, t, { sit: true, paw: 1, yaw: -.3 }); vue(p, t, [X - 1, 3, Z - 8], [X, 2, Z], 40); },
  chien_marche(t, p) { S(t, 'chien'); pose(P.chien, X, 0, Z, PI / 2); Chien.anime(P.chien, t, { walk: t * 9 }); vue(p, t, [X + 6, 3, Z - 8], [X, 1.9, Z], 40); },
  lezard(t, p) {
    S(t, 'lezard'); ami(t, X - 1.2, Z + 2.5, { face: 'shock', armL: [-.8, .5], armR: [-.8, -.5] });
    pose(P.lezard, X + 2.5, 0, Z - 1.5, PI + .9); Lezard.anime(P.lezard, t, { tete: -.3, regard: [.5, .2] });
    vue(p, t, [X + 2, 5, Z - 14], [X + .6, 2.2, Z]);
  },
  lezard_dort(t, p) { S(t, 'lezard'); pose(P.lezard, X, 0, Z, PI - .4); Lezard.anime(P.lezard, t, { dort: true }); vue(p, t, [X - 1.4, 3, Z - 8], [X - .6, 2, Z - 1.6], 40); },
  lezard_gros(t, p) { S(t, 'lezard'); pose(P.lezard, X, 0, Z); Lezard.anime(P.lezard, t, { yeux: .5 }); vue(p, t, [X, 2.6, Z - 7], [X, 1.8, Z - 2.4], 40); },
  lezard_eveil(t, p) { S(t, 'lezard'); pose(P.lezard, X, 0, Z, PI + .15); Lezard.anime(P.lezard, t, { regard: [.4, .2] }); vue(p, t, [X - .4, 3.4, Z - 8], [X - .2, 2.1, Z - 2.4], 40); },
  pingouin(t, p) {
    S(t, 'pingouin'); ami(t, X - 1, Z + 1.2, { face: 'laugh' });
    pose(P.pingouin, X + .9, 0, Z - 1); Pingouin.anime(P.pingouin, t, { dandine: 1, ailes: .5 });
    vue(p, t, [X, 3.2, Z - 10], [X, 2.4, Z]);
  },
  pingouin_gros(t, p) { S(t, 'pingouin'); pose(P.pingouin, X, 0, Z); Pingouin.anime(P.pingouin, t, { sueur: 1, vapeur: .6, decide: true }); vue(p, t, [X, 2, Z - 5.5], [X, 1.6, Z], 40); },
  pingouin_calme(t, p) { S(t, 'pingouin'); pose(P.pingouin, X, 0, Z, PI + .3); Pingouin.anime(P.pingouin, t, { regard: [.6, .2] }); vue(p, t, [X, 2, Z - 5.5], [X, 1.6, Z], 40); },
  pingouin_glisse(t, p) { S(t, 'pingouin'); pose(P.pingouin, X, 0, Z, PI / 2); Pingouin.anime(P.pingouin, t, { glisse: 1 }); vue(p, t, [X - 1, 2.4, Z - 6], [X, 1, Z], 40); },
  mouette(t, p) {
    S(t, 'mouette'); ami(t, X - .6, Z + 1, { face: 'stars', armR: [-2.6, -.3], armL: [-.4, .4] });
    pose(P.mouette, X + .8, 6.2, Z - .5, PI + .4); Mouette.anime(P.mouette, t);
    vue(p, t, [X, 3.8, Z - 11], [X, 3.6, Z]);
  },
  mouette_gros(t, p) { S(t, 'mouette'); pose(P.mouette, X, .6, Z, PI + .35); Mouette.anime(P.mouette, t, { pose: true }); vue(p, t, [X, 1.6, Z - 4.5], [X, 1, Z], 40); },
  mouette_vol(t, p) { S(t, 'mouette'); pose(P.mouette, X, 2, Z, PI + .2); Mouette.anime(P.mouette, t); vue(p, t, [X, 2.6, Z - 5], [X, 2.2, Z], 40); },
  manique(t, p) {
    S(t); WD.place(A.cuisto, X, Z, PI); WD.pose(A.cuisto, t, { face: 'grin', armR: [0, -2.7] }); Manique.anime(mq, t);
    vue(p, t, [X + 1.2, 3.8, Z - 11], [X + 1.2, 3.6, Z]);
  },
  manique_gros(t, p) {
    S(t); WD.place(A.cuisto, X, Z, PI); WD.pose(A.cuisto, t, { face: 'smile', armR: [0, -2.7] }); Manique.anime(mq, t);
    vue(p, t, [X + 2.3, 5.6, Z - 5], [X + 2.3, 5.3, Z], 40);
  },
  manique_feu(t, p) {
    S(t); WD.place(A.cuisto, X, Z, PI); WD.pose(A.cuisto, t, { face: 'scared', armR: [0, -2.7] }); Manique.anime(mq, t, { feu: 1, brulee: .6 });
    vue(p, t, [X + 1, 4.8, Z - 9], [X + 1, 4.8, Z], 45);
  },
  nuages(t, p) {
    S(t, 'nuageB', 'nuageA', 'nuageG'); ami(t, X, Z + 1, { face: 'love', armL: [-2.4, .4], armR: [-2.4, -.4] });
    pose(P.nuageB, X - 2.2, 7.4, Z + 1); Nuage.anime(P.nuageB, t, {});
    pose(P.nuageA, X, 9.8, Z + 2); Nuage.anime(P.nuageA, t, {});
    pose(P.nuageG, X + 2.2, 5.6, Z); Nuage.anime(P.nuageG, t, {});
    vue(p, t, [X, 5.5, Z - 15], [X, 5.6, Z]);
  },
  nuage_gros(t, p) { S(t, 'nuageA'); pose(P.nuageA, X, 2, Z); Nuage.anime(P.nuageA, t, {}); vue(p, t, [X, 3.3, Z - 7], [X, 3.1, Z], 40); },
  nuage_gros2(t, p) { S(t, 'nuageB'); pose(P.nuageB, X, 2, Z, PI + .4); Nuage.anime(P.nuageB, t, { expr: 'laugh', parle: true }); vue(p, t, [X, 3.3, Z - 7], [X, 3.1, Z], 40); },
  nuage_pluie(t, p) {
    S(t, 'nuageG', 'nuageN'); ami(t, X - .8, Z, { face: 'sad', armR: [-1.6, -.2] });
    pose(P.nuageG, X - .8, 7, Z); Nuage.anime(P.nuageG, t, { pluie: 1, hauteur: 7, expr: 'cry' });
    pose(P.nuageN, X + 1.6, 4.8, Z - 1); A.ami.root.updateMatrixWorld(true); const main = V(0, 0, 0); A.ami.armR.children[1].getWorldPosition(main);
    Nuage.anime(P.nuageN, t, { laisse: main });
    vue(p, t, [X, 4.6, Z - 14], [X + .3, 4.6, Z]);
  },
  robot(t, p) {
    S(t, 'robot', 'robot2'); ami(t, X - 1.4, Z + 1.5, { face: 'smile' });
    pose(P.robot, X + .8, 0, Z - 1, PI - .3); Robot.anime(P.robot, t, { content: true });
    pose(P.robot2, X - 1.6, 0, Z - 2.5, PI + .3); Robot.anime(P.robot2, t, { roule: t * 2, expr: 'love' });
    vue(p, t, [X, 4, Z - 13], [X, 2.4, Z]);
  },
  robot_gros(t, p) { S(t, 'robot'); pose(P.robot, X, 0, Z); Robot.anime(P.robot, t, { parle: true }); vue(p, t, [X, 2.6, Z - 6.5], [X, 2.1, Z - 1.4], 40); },
  robot_scotch(t, p) { S(t, 'robot2'); pose(P.robot2, X, 0, Z, PI - .2); Robot.anime(P.robot2, t, { expr: 'grin' }); vue(p, t, [X, 2.6, Z - 6.5], [X, 2.1, Z - 1.4], 40); },
  robot_panne(t, p) { S(t, 'robot'); pose(P.robot, X, 0, Z, PI - .4); Robot.anime(P.robot, t, { panne: 1.2 }); vue(p, t, [X, 4, Z - 11], [X, 3.4, Z], 45); },
  armure(t, p) {
    S(t); WD.place(A.chevalier, X, Z, PI); WD.pose(A.chevalier, t, { face: 'determined', armL: [0, .35], armR: [0, -.35] }); Armure.anime(arm, t, { scintille: 1 });
    vue(p, t, [X, 3.2, Z - 9], [X, 2.7, Z]);
  },
  armure_cote(t, p) {
    S(t); WD.place(A.chevalier, X, Z, PI); WD.pose(A.chevalier, t, { face: 'smug', armL: [-1.2, .2], armR: [.3, -.1] }); Armure.anime(arm, t);
    vue(p, t, [X + 6, 3.2, Z - 6], [X, 2.7, Z], 45, .3);
  },
  armure_fondu(t, p) {
    S(t); WD.place(A.chevalier, X, Z, PI); WD.pose(A.chevalier, t, { face: 'shock', armL: [-.5, .35], armR: [-.5, -.35] }); Armure.anime(arm, t, { fondu: .5 });
    vue(p, t, [X, 3.2, Z - 9], [X, 2.8, Z]);
  },
  chaise(t, p) {
    S(t, 'chaise'); pose(P.chaise, X, 0, Z); Chaise.anime(P.chaise, t);
    WD.place(A.nageur, X, Z, PI, P.chaise.userData.assise); WD.pose(A.nageur, t, { sit: true, face: 'smile', armR: [-.9, -.2] });
    vue(p, t, [X - 6, 6, Z - 13], [X, 4.8, Z]);
  },
  chaise_cote(t, p) {
    S(t, 'chaise'); pose(P.chaise, X, 0, Z); Chaise.anime(P.chaise, t);
    WD.place(A.nageur, X, Z, PI, P.chaise.userData.assise); WD.pose(A.nageur, t, { sit: true, face: 'smile', armR: [-1.5, 0] });
    vue(p, t, [X + 14, 5, Z - .5], [X, 5, Z - .5], 45, .2);
  },
  pupitre(t, p) {
    S(t, 'pupitre'); pose(P.pupitre, X, 0, Z); WD.place(A.eleve, X, Z, PI); WD.pose(A.eleve, t, { sit: true, face: 'determined', armL: [-1.1, .1], armR: [-1.1, -.1] });
    vue(p, t, [X - 6, 5, Z - 9], [X, 2.8, Z - 1]);
  },
  pupitre_cote(t, p) {
    S(t, 'pupitre'); pose(P.pupitre, X, 0, Z); WD.place(A.eleve, X, Z, PI); WD.pose(A.eleve, t, { sit: true, face: 'smile', armL: [-1.1, .1], armR: [-1.1, -.1] });
    vue(p, t, [X + 12, 2.8, Z - 1.2], [X, 2.6, Z - 1.2], 45, .2);
  },
  transat(t, p) {
    S(t, 'transat'); pose(P.transat, X, 0, Z - 2, PI); WD.pose(A.plage, t, { face: 'sleepy', armL: [0, 1.1], armR: [0, -1.1] }); Transat.allonger(WD, A.plage, P.transat);
    vue(p, t, [X - 7, 5.5, Z - 11], [X, 1.8, Z]);
  },
  transat_cote(t, p) {
    S(t, 'transat'); pose(P.transat, X, 0, Z - 2, PI); WD.pose(A.plage, t, { face: 'smile' }); Transat.allonger(WD, A.plage, P.transat);
    vue(p, t, [X + 10, 3.4, Z - 4], [X, 1.8, Z], 45, .2);
  },
  chapeau(t, p) { S(t); WD.place(A.cowboy, X, Z, PI); WD.pose(A.cowboy, t, { face: 'grin' }); vue(p, t, [X, WD.VISAGE_Y + 1.2, Z - 7], [X, WD.VISAGE_Y + .9, Z], 40); },
  chapeau_cote(t, p) { S(t); WD.place(A.cowboy, X, Z, PI); WD.pose(A.cowboy, t, { face: 'smug', armR: [-2.6, -.2] }); vue(p, t, [X + 6, 4.6, Z - 7], [X, 3.4, Z], 45, .3); },
  chapeau_profil(t, p) { S(t); WD.place(A.cowboy, X, Z, PI); WD.pose(A.cowboy, t, { face: 'smile' }); vue(p, t, [X + 6, 4.6, Z - 3], [X, 4.4, Z], 40, .1); },
  glaciere(t, p) {
    S(t, 'glaciere'); pose(P.glaciere, X + .5, 0, Z, PI - .4); Glaciere.anime(P.glaciere, t, { cahot: .3 });
    WD.place(A.passager, X + .5, Z, PI - .4, P.glaciere.userData.dessus - 1.61 * .8 + P.glaciere.userData.caisse.position.y); A.passager.root.scale.setScalar(.8); WD.pose(A.passager, t, { sit: true, face: 'laugh', armL: [-2.4, .3], armR: [-2.4, -.3] });
    vue(p, t, [X - 3, 4.4, Z - 13], [X, 2.6, Z - 1]);
  },
  glaciere_cote(t, p) {
    S(t, 'glaciere'); pose(P.glaciere, X, 0, Z, PI); Glaciere.anime(P.glaciere, t, {});
    A.passager.root.scale.setScalar(1); WD.place(A.passager, X, Z, PI, P.glaciere.userData.siege); WD.pose(A.passager, t, { sit: true, face: 'grin', armR: [-1.5, 0] });
    vue(p, t, [X + 12, 2.6, Z - .6], [X, 2.6, Z - .6], 45, .2);
  },
};
export const shots = Object.fromEntries(Object.entries(PLANS).map(([k, f]) => [k, (t, p) => { f(t, p); return etiquette(k); }]));
