// Plans de la vidéo "Dans cette ville, chaque pensée devient un ballon".
// Chaque plan : fn(t global, p = progression 0..1, lt = secondes depuis le début du plan, dur) -> fonction d'incrustation (ou rien).
let WD, A, props = {};
const PI = Math.PI;

export function setup(wd) {
  WD = wd; const mk = WD.makeChar;
  A = {
    nino: mk('nino', { skin: 'a', hair: 'messy', hairColor: '#5a3a22', shirt: '#ff8a3d', hood: true, zip: '#e0702a', pants: '#2f4a7a', shoes: '#f2f2f2', face: { freckles: true }, maxBalloons: 420 }),
    josette: mk('josette', { skin: 'e', hair: 'bun', hairColor: '#ececf2', shirt: '#e58fb5', pants: '#7d5ba6', shoes: '#5b3b2b', face: { glasses: true, blush: true }, maxBalloons: 300 }),
    mayor: mk('mayor', { skin: 'b', hair: 'tophat', shirt: '#25324d', tie: '#c0303a', pants: '#25324d', lead: true, face: { mustache: '#3a2a20', brows: true }, maxBalloons: 420 }),
    baby: mk('baby', { scale: .55, skin: 'a', hair: 'tuft', hairColor: '#c79a5a', shirt: '#9ad0f5', pants: '#9ad0f5', shoes: '#9ad0f5', face: { blush: true }, maxBalloons: 40 }),
    mom: mk('mom', { skin: 'c', hair: 'long', hairColor: '#2a1c14', shirt: '#4fb286', pants: '#3b3b4f', maxBalloons: 12 }),
    baker: mk('baker', { skin: 'b', hair: 'toque', shirt: '#f4f4f4', apron: '#e2d3bb', pants: '#3a3a44', face: { mustache: '#2a2a2a' }, maxBalloons: 10 }),
    neighbor: mk('neighbor', { skin: 'e', hair: 'grey', hairColor: '#b8b8c0', shirt: '#5c7cc4', pants: '#55505a', shoes: '#3a2a20', face: { brows: true }, maxBalloons: 4 }),
    bully1: mk('bully1', { skin: 'b', hair: 'cap', capColor: '#d33', shirt: '#d33b3b', pants: '#2b2b33', maxBalloons: 10 }),
    bully2: mk('bully2', { skin: 'd', hair: 'short', hairColor: '#151010', shirt: '#7a4fd0', pants: '#3a3f55', maxBalloons: 10 }),
    kidA: mk('kidA', { skin: 'c', hair: 'short', hairColor: '#2a1810', shirt: '#35a2e8', pants: '#3a4050', maxBalloons: 16 }),
    kidB: mk('kidB', { skin: 'a', hair: 'long', hairColor: '#c8782e', shirt: '#f2c230', pants: '#5a5a70', scarf: '#d94848', maxBalloons: 16 }),
    man: mk('man', { skin: 'b', hair: 'short', hairColor: '#4a3020', shirt: '#5bbf6a', pants: '#33405a', maxBalloons: 10 }),
  };
  const r = WD.rng(11); const shirts = ['#e85d75', '#4aa3df', '#f5a623', '#7ed321', '#9b59b6', '#50e3c2', '#ff7f50', '#2ecc71', '#f8e71c', '#6c5ce7', '#ff6b9d', '#1abc9c'];
  const hairs = ['short', 'long', 'cap', 'messy', 'grey', 'bun', 'short', 'long']; const hcs = ['#2a1810', '#6b4226', '#c8782e', '#151010', '#d9b26f', '#8a8a92'];
  A.ex = [];
  for (let i = 0; i < 14; i++) A.ex.push(mk('ex' + i, { skin: 'abcde'[Math.floor(r() * 5)], hair: hairs[i % 8], hairColor: hcs[Math.floor(r() * 6)], capColor: shirts[(i + 4) % 12], shirt: shirts[i % 12], pants: ['#2f3b52', '#3b3b4f', '#5a4a3a', '#24304a'][i % 4], maxBalloons: 12 }));
  A.exN = A.ex.map((_, i) => 2 + Math.floor(r() * 9));
  // poussette
  const T = WD.THREE; const st = new T.Group(); WD.scene.add(st);
  WD.mesh(WD.rbox(2.6, 1.6, 1.8, .3), WD.mat('#3b5bdb'), 0, 1.7, 0, st); WD.mesh(WD.rbox(1.8, 1.4, 1.9, .5), WD.mat('#2b44a8'), -.7, 2.7, 0, st);
  for (const [x, z] of [[-1, .9], [1, .9], [-1, -.9], [1, -.9]]) { const w = WD.mesh(new T.CylinderGeometry(.45, .45, .25, 16), WD.mat('#222'), x, .45, z, st); w.rotation.x = PI / 2; }
  WD.mesh(new T.CylinderGeometry(.06, .06, 2.2, 6), WD.mat('#333'), 1.6, 2.6, 0, st).rotation.z = .5;
  props.stroller = st;
  props.scarf = WD.mesh(WD.rbox(2.2, .5, .5, .2), WD.mat('#d94848'), 0, 0, 0); WD.scene.add(props.scarf);
  props.brush = WD.mesh(WD.rbox(.18, 1.1, .18, .06), WD.mat('#35c6ff'), 0, 0, 0); WD.scene.add(props.brush);
}

// ---------- aides ----------
function S(mood, focus, wind = 0, t = 0) { WD.setMood(mood); const f = new WD.THREE.Vector3(...focus); WD.aimSun(f); WD.updateEnv(t, f, wind); for (const k in props) props[k].visible = false; }
const P = WD_ => WD_;
function show(c, x, z, ry, y = 0) { WD.place(c, x, z, ry, y); }
function walkers(t, idx, o) { // figurants qui marchent sur les trottoirs
  idx.forEach((i, k) => {
    const c = A.ex[i]; const dir = k % 2 ? -1 : 1; const lane = o.lanes[k % o.lanes.length]; const sp = 1.7 + (k % 3) * .3;
    const span = o.x1 - o.x0; const x = o.x0 + ((((k * 37.3) % span) + dir * sp * t) % span + span) % span;
    show(c, x, lane + ((k * 13) % 5) * .2 - .4, dir > 0 ? PI / 2 : -PI / 2);
    WD.pose(c, t, { walk: t * 6.5 + k, face: o.face || (k % 3 ? 'smile' : 'neutral'), pitch: o.pitch || 0 }); WD.balloons(c, t, A.exN[i], { wind: o.wind || 0 });
  });
}
function standers(t, list, o = {}) { // [i, x, z, ry, extra pose]
  list.forEach(([i, x, z, ry, po], k) => { const c = A.ex[i]; show(c, x, z, ry); WD.pose(c, t, Object.assign({ face: 'smile' }, po || {})); WD.balloons(c, t, A.exN[i], { wind: o.wind || 0 }); });
}
const bigLamp = () => WD.lamps.find(l => l.position.x === 98 && l.position.z === 9);
const pop = (lt, at, from) => from + WD.clamp((lt - at) / .35); // ballon qui apparaît (fractionnaire = gonfle)
const popP = (lt, at) => WD.clamp((lt - at) / .6) * (lt < at + 1.2 ? 1 : 0);

export const shots = {
  town_wide(t, p, lt) {
    S('day', [0, 0, 0], 0, t);
    walkers(t, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], { x0: -30, x1: 30, lanes: [5.5, -5.5] });
    show(A.man, -2 + lt * 2, 5.5, PI / 2); WD.pose(A.man, t, { walk: t * 6.5 }); WD.balloons(A.man, t, 3);
    WD.cam([-46, 26, 2], [-27, 8, 1.5], [0, 6, 0], [0, 4.5, 0], p, 55, 0, t);
  },
  pop_close(t, p, lt) {
    S('day', [6, 0, 5], 0, t);
    const x = 3 + lt * 1.4; show(A.man, x, 5.5, PI / 2); const n = pop(lt, .6, 3);
    const up = lt > .9; WD.pose(A.man, t, { walk: lt < .9 ? t * 6.5 : undefined, pitch: up ? -.55 : 0, face: up ? 'grin' : 'smile' }); WD.balloons(A.man, t, n);
    walkers(t, [3, 6], { x0: -10, x1: 30, lanes: [-5.5] });
    WD.cam([x + 6, 5.2, -.8], [x + 5, 5.6, -.2], [x, 5.8, 5.5], [x, 7.6, 5.5], p, 56, 0, t);
    return () => { WD.bang(A.man, popP(lt, .6), 2.5); };
  },
  baby(t, p, lt) {
    S('day', [-10, 0, 5], 0, t);
    const x = -21 + lt * 1.3; show(A.mom, x - 3.4, 5.5, PI / 2); WD.pose(A.mom, t, { walk: t * 5, armL: [-1.2], armR: [-1.2], face: 'smile' }); WD.balloons(A.mom, t, 5);
    props.stroller.visible = true; props.stroller.position.set(x, .3, 5.5); props.stroller.rotation.y = 0;
    show(A.baby, x - .2, 5.5, PI / 2, 1.4); WD.pose(A.baby, t, { sit: true, armL: [-2.6 + Math.sin(t * 6) * .4, .4], armR: [-2.6 + Math.cos(t * 6) * .4, -.4], face: 'laugh' }); WD.balloons(A.baby, t, 36);
    WD.cam([x + 5.5, 3.3, .3], [x + 4.3, 3.7, 1.1], [x, 4.6, 5.5], [x, 5.6, 5.5], p, 54, 0, t);
    return () => WD.nameTag(A.baby, 'Bébé Lou', 36);
  },
  mayor(t, p, lt) {
    S('day', [110, 0, -20], 0, t);
    show(A.mayor, 110, -20, 0); WD.pose(A.mayor, t, { face: 'grin', armL: [0, .5], armR: [0, -.5], lift: Math.max(0, Math.sin(t * 2)) * .25 }); WD.balloons(A.mayor, t, 420);
    standers(t, [[2, 102, -12, .6], [5, 117, -10, -.5]]);
    WD.cam([110, 4, -3], [110, 6, -1], [110, 6, -20], [110, 14, -20], p, 56, 0, t);
    return () => { if (p < .5) WD.nameTag(A.mayor, 'Monsieur le Maire', '2 413'); };
  },
  mayor_feet(t, p, lt) {
    S('day', [110, 0, -16], 0, t);
    const z = -20 + lt * 1.3; show(A.mayor, 110, z, 0); const ph = t * 4.2; WD.pose(A.mayor, t, { walk: ph, face: 'grin' }); WD.balloons(A.mayor, t, 420);
    const thud = Math.max(0, Math.cos(ph * 2)) ** 8 * .12;
    WD.cam([113, 1.1, z + 6.5], [112.2, 1.2, z + 5.2], [110, 1.2, z], [110, 1.5, z], p, 46, thud, t);
  },
  josette(t, p, lt) {
    S('day', [-6, 0, 5], 0, t);
    show(A.josette, -6, 5.5, WD.facing(-6, 5.5, -5, 0)); WD.pose(A.josette, t, { face: 'grin', armR: [-2.7 + Math.sin(t * 7) * .25, -.5] }); WD.balloons(A.josette, t, 300);
    walkers(t, [1, 4, 8], { x0: -30, x1: 10, lanes: [-5.5] });
    WD.cam([-13, 5.4, -2.4], [-1, 6, -3], [-6, 7.4, 5.5], [-6, 8.2, 5.5], p, 62, 0, t);
    return () => WD.nameTag(A.josette, 'Mamie Josette', 300);
  },
  josette_scarf(t, p, lt) {
    S('day', [-34, 0, 6], 0, t);
    show(A.josette, -34.3, 6.6, PI); WD.pose(A.josette, t, { sit: true, armL: [-1.25], armR: [-1.25], face: 'smile', pitch: .1 }); WD.balloons(A.josette, t, 300);
    const give = WD.easeOut((p - .2) / .4);
    props.scarf.visible = p < .75; props.scarf.position.set(-34.3, 3.4, 6.6 - 2.1 - give * .8); props.scarf.rotation.set(0, 0, Math.sin(t * 3) * .05);
    show(A.kidB, -34.1, 3.4, 0); WD.pose(A.kidB, t, { armL: [-1.1 * give], armR: [-1.1 * give], face: p > .55 ? 'laugh' : 'smile', pitch: -.15 }); WD.balloons(A.kidB, t, 6);
    WD.cam([-25.5, 5.6, .4], [-26.5, 5.4, 1.2], [-34, 4.6, 5], [-34, 4.6, 5], p, 52, 0, t);
    return () => { if (p > .55) WD.bubble(A.kidB, 'Merci Mamie !', (p - .55) * 4, -1); };
  },
  kids_compare(t, p, lt) {
    S('day', [-.7, 0, -6], 0, t);
    show(A.kidA, -2.4, -6, .25); WD.pose(A.kidA, t, { face: 'grin', armL: [0, .8], armR: [0, -.8], pitch: -.1 }); WD.balloons(A.kidA, t, 12);
    show(A.kidB, 1, -6, -.25); WD.pose(A.kidB, t, { face: p > .3 ? 'worried' : 'neutral', yaw: .55, pitch: -.45 }); WD.balloons(A.kidB, t, 6);
    WD.cam([-.7, 5.3, 3.6], [-.7, 5.9, 2.6], [-.7, 7.4, -6], [-.7, 8.3, -6], p, 56, 0, t);
    return () => { WD.nameTag(A.kidA, 'Sami', 12); WD.nameTag(A.kidB, 'Inès', 6); };
  },
  look_up(t, p, lt) {
    S('morning', [-14.6, 0, -7], 0, t);
    show(A.kidA, -14.6, -7, 0); WD.pose(A.kidA, t, { face: 'look', pitch: -.5, armR: [-2.55, .35] }); WD.balloons(A.kidA, t, 12);
    const T = WD.THREE; const v = new T.Vector3(); A.kidA.armR.children[1].getWorldPosition(v); props.brush.visible = true; props.brush.position.copy(v).add(new T.Vector3(0, .5, .1));
    WD.cam([-13.5, 3.7, -2.3], [-13.7, 3.8, -2.9], [-14.6, 6, -7], [-14.6, 7.2, -7], p, 58, 0, t);
  },
  nino_intro(t, p, lt) {
    S('day', [16, 0, 5], 0, t);
    const x = 20 - lt * 2; show(A.nino, x, 5.5, -PI / 2); WD.pose(A.nino, t, { walk: t * 6.5, face: 'neutral' }); WD.balloons(A.nino, t, 0);
    walkers(t, [0, 2, 5, 7], { x0: 0, x1: 40, lanes: [-5.5, -5] });
    WD.cam([x - 8, 5.2, 1.4], [x - 6.4, 5.1, 2], [x, 4.6, 5.5], [x, 4.8, 5.5], p, 48, 0, t);
    return () => WD.nameTag(A.nino, 'Nino, 11 ans', 0);
  },
  nino_close(t, p, lt) {
    S('day', [0, 0, 5], 0, t);
    show(A.nino, 2.5, 5.5, PI); WD.pose(A.nino, t, { face: p > .4 ? 'sad' : 'neutral', pitch: -.12 * WD.ease(p) }); WD.balloons(A.nino, t, 0);
    walkers(t, [1, 3, 9], { x0: -20, x1: 20, lanes: [7.2] });
    WD.cam([2.8, 4.9, .4], [2.7, 4.85, 1.4], [2.5, 4.75, 5.5], [2.5, 4.8, 5.5], p, 38, 0, t);
  },
  nino_sky(t, p, lt) {
    S('day', [0, 0, 4], 0, t);
    show(A.nino, 2.5, 1, .3); WD.pose(A.nino, t, { face: 'sad', pitch: -.85 }); WD.balloons(A.nino, t, 0);
    walkers(t, [0, 1, 2, 4, 5, 6, 8], { x0: -12, x1: 16, lanes: [5.5, -5.5, 4.2, -3.6] });
    WD.cam([3.5, 19, 7.5], [3, 15.5, 6.2], [2.5, 0, 1], [2.5, 1, 1.5], p, 50, 0, t);
  },
  school_mock(t, p, lt) {
    S('day', [-103, 0, 4], 0, t);
    show(A.nino, -105, 2.5, WD.facing(-105, 2.5, -100.3, 5.3)); WD.pose(A.nino, t, { face: 'sad', pitch: .3 }); WD.balloons(A.nino, t, 0);
    const sh = Math.abs(Math.sin(t * 9)) * .15;
    show(A.bully1, -101, 4.2, WD.facing(-101, 4.2, -105, 2.5)); WD.pose(A.bully1, t, { face: 'laugh', armR: [-1.55, -.1], armL: [-.6], lift: sh, lean: -.12 }); WD.balloons(A.bully1, t, 6);
    show(A.bully2, -99.6, 6.4, WD.facing(-99.6, 6.4, -105, 2.5)); WD.pose(A.bully2, t, { face: 'laugh', armL: [-.9, -.3], armR: [-.9, .3], lift: Math.abs(Math.sin(t * 9 + 1)) * .15, lean: .25 }); WD.balloons(A.bully2, t, 4);
    standers(t, [[10, -112, 10, 2.2, { face: 'neutral' }], [11, -95, -4, -.6]]);
    WD.cam([-103.6, 5.6, 17], [-103.2, 5.5, 15.5], [-102.4, 4.4, 4], [-102.3, 4.6, 4.2], p, 54, 0, t);
    return () => WD.bubble(A.bully1, 'Tête Vide !', p * 3, 1);
  },
  nino_window(t, p, lt) { // Nino sur le banc, pensif
    S('day', [-34, 0, 6], 0, t);
    show(A.nino, -34.3, 6.6, PI); WD.pose(A.nino, t, { sit: true, face: 'smile', yaw: Math.sin(t * .8) * .35, pitch: -.05, armL: [-.5], armR: [-.5] }); WD.balloons(A.nino, t, 0);
    walkers(t, [2, 6], { x0: -50, x1: -20, lanes: [-5.5] });
    WD.cam([-27, 5, -2.5], [-29, 4.9, -1.2], [-34.3, 4.3, 6.6], [-34.3, 4.4, 6.6], p, 52, 0, t);
  },
  baker(t, p, lt) {
    S('dawn', [88, 0, -20], 0, t);
    show(A.baker, 88.3, -20.1, .35); const up = lt > 1.2; const st = WD.clamp(lt / 1);
    WD.pose(A.baker, t, { face: up ? 'grin' : 'yawn', armL: up ? [0] : [-2.9 * st, .3], armR: up ? [0] : [-2.9 * st, -.3], pitch: up ? -.5 : -.1 }); WD.balloons(A.baker, t, pop(lt, .95, 3));
    WD.cam([91.4, 6.8, -12.4], [91.1, 6.9, -13.3], [88.3, 6.2, -20.1], [88.3, 7.3, -20.1], p, 58, 0, t);
    return () => { WD.bang(A.baker, popP(lt, .95), 2.6); };
  },
  neighbor(t, p, lt) {
    S('day', [118, 0, 14], 0, t);
    show(A.neighbor, 118.6, 14, PI); const up = lt > 1.0;
    WD.pose(A.neighbor, t, { sit: true, face: up ? (lt > 1.5 ? 'laugh' : 'shock') : 'neutral', pitch: up ? -.55 : .15, armL: [-.6], armR: [-.6] }); WD.balloons(A.neighbor, t, pop(lt, .8, 1));
    WD.cam([116, 4.6, 4.2], [116.6, 5, 5.6], [118, 6, 14], [118, 6.8, 14], p, 56, 0, t);
    return () => { WD.nameTag(A.neighbor, 'Madame Rossi', lt > .9 ? 2 : 1); WD.bang(A.neighbor, popP(lt, .8), 2.6); };
  },
  bully_pop(t, p, lt) {
    S('day', [-100, 0, 4], 0, t);
    show(A.bully1, -100, 4.2, -.2); const up = lt > .8;
    WD.pose(A.bully1, t, { face: up ? 'shock' : 'neutral', pitch: up ? -.55 : 0, armR: up ? [-2.75, -.2] : undefined }); WD.balloons(A.bully1, t, pop(lt, .6, 6));
    WD.cam([-98.5, 5.2, 13], [-99, 5.5, 11.8], [-100, 6.5, 4.2], [-100, 7.4, 4.2], p, 52, 0, t);
    return () => WD.bang(A.bully1, popP(lt, .6), 2.8);
  },
  nino_walk(t, p, lt) {
    S('day', [0, 0, -5], 0, t);
    const x = -6 + lt * 2; show(A.nino, x, -5.5, PI / 2); WD.pose(A.nino, t, { walk: t * 6.5, face: 'neutral', pitch: .15 }); WD.balloons(A.nino, t, 0);
    walkers(t, [0, 3, 4, 7, 9, 10], { x0: -20, x1: 25, lanes: [-6.8, 5.5] });
    WD.cam([x + 1, 4.6, 5], [x + 2, 4.6, 4.5], [x, 4.8, -5.5], [x + 1, 5, -5.5], p, 50, 0, t);
  },
  nino_alone(t, p, lt) {
    S('day', [104, 0, 4], 0, t);
    show(A.nino, 104, 4, .1); WD.pose(A.nino, t, { face: 'sad', pitch: .2 }); WD.balloons(A.nino, t, 0);
    walkers(t, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], { x0: 82, x1: 130, lanes: [-10, 14, -2, 10] });
    WD.cam([104, 6, 16], [104, 20, 34], [104, 4.5, 4], [104, 4, 2], p, 52, 0, t);
  },
  storm_square(t, p, lt) {
    S('wind', [104, 0, 6], 1, t);
    const x = 94 + lt * 2.2; show(A.josette, x, 8, PI / 2); WD.pose(A.josette, t, { walk: t * 5, face: 'neutral', tilt: .08 }); WD.balloons(A.josette, t, 300, { wind: 1 });
    WD.cam([97, 9, 36], [100, 10, 34], [102, 9, 7], [104, 10, 7], p, 54, 0, t);
  },
  gust(t, p, lt) {
    S('wind', [106, 0, 6], 2, t);
    show(A.josette, 106, 8, PI / 2); WD.pose(A.josette, t, { face: 'shock', tilt: .18, armL: [-1.4, .5], armR: [-1.4, -.5] }); WD.balloons(A.josette, t, 300, { wind: 2.2 });
    WD.cam([112.5, 6.2, 13.5], [111.8, 6.3, 12.8], [106, 6.3, 8], [106, 6.6, 8], p, 46, .08, t);
  },
  josette_lift(t, p, lt) {
    S('wind', [106, 0, 6], 1.6, t);
    const y = WD.easeOut(p) * 6; show(A.josette, 106 + p * 1.5, 8, PI / 2, y);
    WD.pose(A.josette, t, { face: 'shock', armL: [-2.6 + Math.sin(t * 9) * .5, .4], armR: [-2.9 + Math.cos(t * 9) * .5, -.4], legL: Math.sin(t * 7) * .5, legR: -Math.sin(t * 7) * .5 }); WD.balloons(A.josette, t, 300, { wind: 1.4 });
    WD.cam([99, 1.6, 18], [99.5, 2, 17], [106, 6 + y, 8], [107, 8 + y, 8], p, 56, .04, t);
  },
  josette_feet(t, p, lt) {
    S('wind', [106, 0, 6], 1.6, t);
    const y = .3 + p * 2.6; show(A.josette, 106, 8, PI / 2, y);
    WD.pose(A.josette, t, { face: 'shock', legL: Math.sin(t * 8) * .6, legR: -Math.sin(t * 8) * .6, armL: [-2.6], armR: [-2.8] }); WD.balloons(A.josette, t, 300, { wind: 1.4 });
    WD.cam([109.5, .9, 13.5], [109, 1, 12.8], [106, 1.4 + y * .6, 8], [106, 1.6 + y * .7, 8], p, 44, .05, t);
  },
  crowd_run(t, p, lt) {
    const cx = 66 + lt * 6; S('wind', [cx, 0, 0], 1, t);
    [0, 1, 2, 3, 4, 5, 6, 7, 8].forEach((i, k) => { const c = A.ex[i]; show(c, cx - (k % 3) * 3 - Math.floor(k / 3) * 3.5, -4 + (k % 3) * 3.4 + Math.floor(k / 3) * .8, PI / 2); WD.pose(c, t, { walk: t * 11 + k, run: true, face: 'worried' }); WD.balloons(c, t, A.exN[i], { wind: 1 }); });
    WD.cam([cx + 13, 5, 3], [cx + 12, 5.5, 2], [cx - 3, 5, 0], [cx - 3, 5.5, 0], p, 54, .06, t);
  },
  crowd_hesitate(t, p, lt) {
    S('wind', [100, 0, 6], 1.3, t);
    [[0, 95, 0], [1, 94, 3.5], [2, 96, 6.5], [3, 93.5, 10], [4, 91, 1.5], [5, 91.5, 7.5], [6, 89, 4]].forEach(([i, x, z], k) => { const c = A.ex[i]; show(c, x - WD.easeOut(p) * .8, z, PI / 2 - .2 + k * .05); WD.pose(c, t, { face: 'worried', pitch: -.55, armL: [-1.2, .2], armR: [-1.2, -.2], lean: -.1 }); WD.balloons(c, t, A.exN[i], { wind: 1.2 }); });
    show(A.josette, 107.5, 8, PI / 2, 7 + p * 1.5); WD.pose(A.josette, t, { face: 'shock', armL: [-2.7], armR: [-2.9], legL: Math.sin(t * 7) * .5, legR: -Math.sin(t * 7) * .5 }); WD.balloons(A.josette, t, 300, { wind: 1.3 });
    WD.cam([81, 8.5, 15], [82, 9, 14], [100, 9, 5], [102, 11, 6], p, 56, 0, t);
    return () => WD.bubble(A.ex[1], 'On va s\'envoler !', (p - .15) * 3, 1);
  },
  nino_decide(t, p, lt) {
    S('wind', [94, 0, 10], 1.3, t);
    const run = p > .62; show(A.nino, 94 + (run ? (p - .62) * 9 : 0), 10.5, run ? PI / 2 : .35);
    WD.pose(A.nino, t, { face: 'determined', walk: run ? t * 11 : undefined, run, pitch: run ? 0 : -.1 }); WD.balloons(A.nino, t, 0);
    WD.cam([95.6, 4.8, 15.2], [95.4, 4.8, 14.6], [94, 4.8, 10.5], [94.2, 4.8, 10.5], p, 40, .03, t);
  },
  nino_climb(t, p, lt) {
    S('wind', [98, 0, 9], 1.3, t);
    WD.keep.add(bigLamp()); const y = WD.easeOut(p) * 5.5; show(A.nino, 97.05, 9, PI / 2, y); const s = Math.sin(t * 8);
    WD.pose(A.nino, t, { face: 'determined', armL: [-2.75 + s * .3, .25], armR: [-2.75 - s * .3, -.25], legL: -.4 - s * .4, legR: -.4 + s * .4, pitch: -.3 }); WD.balloons(A.nino, t, 0);
    WD.cam([99.5, 3.2, .5], [99.3, 4.2, 1.5], [97.8, 6 + y * .7, 9], [97.8, 7 + y * .8, 9], p, 58, .03, t);
  },
  nino_grab(t, p, lt) {
    S('wind', [97, 10, 9], 1.2, t);
    WD.keep.add(bigLamp()); show(A.nino, 98, 9.95, PI, 6); const g = p > .5;
    WD.pose(A.nino, t, { face: g ? 'grin' : 'determined', armR: [-2.75], armL: [-3.05 - (g ? 0 : Math.sin(t * 10) * .1), .6], legL: -.5, legR: -.2, pitch: -.3, yaw: -.5 });
    WD.balloons(A.nino, t, 0);
    const k = WD.easeOut(p * 1.6), jx = WD.lerp(92, 95.8, k), jy = WD.lerp(12, 9.4, k);
    show(A.josette, jx, 9.6, PI / 2 + .35, jy); WD.pose(A.josette, t, { face: g ? 'smile' : 'shock', armL: [-1.2, .2], armR: [-.6, -.1], legL: Math.sin(t * 6) * .3, legR: -Math.sin(t * 6) * .3, pitch: .25 }); WD.balloons(A.josette, t, 300, { wind: 1.1 });
    WD.cam([90.5, 11, 21], [91.2, 11, 19.6], [96.8, 11, 9.5], [97, 11.2, 9.5], p, 54, .03, t);
    return () => WD.bang(A.nino, WD.clamp((p - .5) * 3) * (p < .85 ? 1 : 0), 1.5);
  },
  evening_town(t, p, lt) {
    S('evening', [0, 0, 0], 0, t);
    standers(t, [[0, -4, 5.4, -1.2], [1, -6.2, 5, 1.3, { face: 'grin' }], [2, 3, -5.6, .9], [3, 5.2, -5.2, -1.1, { face: 'grin' }], [4, 4.2, -7, PI], [5, -12, -5.6, 1], [6, -9.8, -5.5, -1.3], [7, 10, 5.5, PI / 2], [8, 13, 5.4, -PI / 2, { face: 'laugh' }]]);
    WD.cam([26, 11, 2], [16, 8.5, 1.5], [0, 4, 0], [-3, 4, 0], p, 54, 0, t);
    return () => { WD.bubble(A.ex[1], 'T\'as vu Nino ?', p * 3, -1); WD.bubble(A.ex[3], 'Quel courage !', (p - .35) * 3, 1); };
  },
  nino_morning(t, p, lt) {
    S('morning', [-2.6, 0, -7], 0, t);
    const z = -9.3 + WD.easeOut(p * 1.4) * 2.6; show(A.nino, -2.6, z, 0); const st = WD.clamp((p - .35) * 3);
    WD.pose(A.nino, t, { walk: p < .6 ? t * 6 : undefined, face: p > .45 ? 'yawn' : 'sleepy', armL: st > 0 ? [-2.9 * st, .3] : undefined, armR: st > 0 ? [-2.9 * st, -.3] : undefined, pitch: -.45 * st }); WD.balloons(A.nino, t, 0);
    WD.cam([-1.4, 2.8, 1.5], [-1.6, 2.9, .6], [-2.6, 5.6, -8], [-2.6, 6.5, -8], p, 52, 0, t);
  },
  balloon_one(t, p, lt) {
    S('morning', [-2.6, 0, -7], 0, t);
    show(A.nino, -2.6, -6.7, 0); const n = pop(lt, .45, 0); const up = lt > .7;
    WD.pose(A.nino, t, { face: up ? 'shock' : 'look', pitch: -.55 }); WD.balloons(A.nino, t, n);
    WD.cam([-2.1, 3.9, -.6], [-2.2, 4, -1.2], [-2.6, 5.7, -6.7], [-2.6, 6.7, -6.7], p, 60, 0, t);
    return () => { WD.nameTag(A.nino, 'Nino', lt > .5 ? 1 : 0); WD.bang(A.nino, popP(lt, .45), 2.6); };
  },
  balloons_many(t, p, lt, dur) {
    S('morning', [-2.6, 0, -7], 0, t);
    show(A.nino, -2.6, -6.7, 0); const k = WD.clamp((lt - .2) / (dur - .5)); const n = 1 + Math.pow(k, 2.2) * 419;
    WD.pose(A.nino, t, { face: k > .25 ? 'laugh' : 'shock', pitch: -.5, armL: [-2.8 * WD.easeOut(k * 3), .4], armR: [-2.8 * WD.easeOut(k * 3), -.4], lift: k * .5 }); WD.balloons(A.nino, t, n);
    standers(t, [[2, -9, -3, .9, { face: 'grin', pitch: -.4 }], [5, 4, -3.5, -.9, { face: 'laugh', pitch: -.4 }]]);
    WD.cam([-2.2, 4.2, -.6], [-2.4, 9, 9], [-2.6, 6.5, -6.7], [-2.6, 9, -6.7], p, 62, 0, t);
    const shown = [1, 2, 3, 5, 8, 13, 24, 47, 98, 180, 317, 512, 744, 1000][Math.min(13, Math.floor(k * 13.99))];
    return () => WD.nameTag(A.nino, 'Nino', shown);
  },
  final_wide(t, p, lt) {
    S('morning', [-2, 0, 0], 0, t); const cf = (x, z) => WD.facing(x, z, 30, 2);
    show(A.nino, -2.6, 1, cf(-2.6, 1)); WD.pose(A.nino, t, { face: 'laugh', armR: [-2.7 + Math.sin(t * 6) * .3, -.4], lift: .3 + Math.sin(t * 2) * .1 }); WD.balloons(A.nino, t, 420);
    show(A.josette, -6, -4, cf(-6, -4)); WD.pose(A.josette, t, { face: 'grin' }); WD.balloons(A.josette, t, 300);
    show(A.kidB, 3, 3.5, cf(3, 3.5)); WD.pose(A.kidB, t, { face: 'laugh' }); WD.balloons(A.kidB, t, 10);
    show(A.baker, 5, -2.5, cf(5, -2.5)); WD.pose(A.baker, t, { face: 'grin' }); WD.balloons(A.baker, t, 4);
    show(A.bully1, -4, 5.5, cf(-4, 5.5)); WD.pose(A.bully1, t, { face: 'smile' }); WD.balloons(A.bully1, t, 7);
    standers(t, [[0, -10, 5.4, 1.2], [1, 9, 5, 1.6], [2, -12, -5.6, 1.4], [3, 11, -5.2, 1.7], [4, 14, 2, 1.8], [6, -14, 1, 1.3], [7, 18, 5, 1.6], [9, -20, -4.5, 1.4]]);
    WD.cam([16, 6.5, 3], [36, 22, 4], [-2, 8, 0], [-4, 10, 0], p, 54, 0, t);
  },
};
