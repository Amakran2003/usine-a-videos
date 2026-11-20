// Moteur 3D "ville en blocs" : décor low-poly, personnages en blocs, ballons, caméra, sous-titres.
// Générique : chaque vidéo fournit un fichier shots.js qui décrit les plans (voir videos/02-*/shots.js).
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

export const W = 1080, H = 1920;
export { THREE };

// ---------- utilitaires ----------
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export const backOut = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917), (s ^= s >>> 16) >>> 0) / 4294967296); }
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- rendu ----------
const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
export const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;   // Neutral : garde les couleurs franches (ACES les délavait)
renderer.outputColorSpace = THREE.SRGBColorSpace;
export const out = document.getElementById('out'); out.width = W; out.height = H;
const ctx = out.getContext('2d');

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 1500);
scene.fog = new THREE.Fog(0xcfe6ff, 120, 520);

// ciel en dégradé
const skyU = { top: { value: new THREE.Color('#4f9cf0') }, mid: { value: new THREE.Color('#9fd0ff') }, bot: { value: new THREE.Color('#e9f5ff') } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top,mid,bot; varying vec3 p; void main(){ float h=p.y; vec3 c = h>0.15 ? mix(mid,top,smoothstep(.15,.7,h)) : mix(bot,mid,smoothstep(-.05,.15,h)); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'
}));
scene.add(sky);

const hemi = new THREE.HemisphereLight(0xdcefff, 0x8a7a60, 1.25); scene.add(hemi);
export const sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3;
scene.add(sun, sun.target);
export function aimSun(focus) { sun.target.position.copy(focus); sun.position.copy(focus).add(sunDir); sun.target.updateMatrixWorld(); }
let sunDir = V(60, 95, 55);

// ---------- matériaux ----------
// Style « brillant » (19/11) : les couleurs sont ravivées (plus saturées, les pastels moins délavés, réglage theme.vif) et un peu
// lustrées ; o.vernis (0..1) ajoute un vernis de jouet en plastique (personnages, objets qui brillent) ; o.brut garde la couleur telle quelle.
const matCache = {}, _hsl = {};
export function vif(color) {
  const c = new THREE.Color(color), v = theme?.vif; if (!v) return c;
  c.getHSL(_hsl, THREE.SRGBColorSpace); if (_hsl.s < .12) return c;
  const l = _hsl.l > v.clair ? v.clair + (_hsl.l - v.clair) * .5 : _hsl.l;
  return c.setHSL(_hsl.h, Math.min(1, _hsl.s * v.sat), l, THREE.SRGBColorSpace);
}
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o); if (matCache[k]) return matCache[k];
  const p = { color: o.brut ? color : vif(color), roughness: o.r ?? 0.5, metalness: o.m ?? 0, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.o ?? 1 };
  return (matCache[k] = o.vernis ? new THREE.MeshPhysicalMaterial({ ...p, clearcoat: o.vernis, clearcoatRoughness: .2 }) : new THREE.MeshStandardMaterial(p));
}
const geoCache = {};
export function rbox(w, h, d, r = 0.12, seg = 2) { const k = [w, h, d, r, seg].join(); return geoCache[k] || (geoCache[k] = new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001))); }
export function mesh(geo, material, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m;
}
const box = (w, h, d, c, x, y, z, p, o) => mesh(rbox(w, h, d, o?.round ?? 0.06, 1), typeof c === 'string' ? mat(c, o) : c, x, y, z, p);

function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function sign(text, w, h, bg, fg, font = 'Archivo Black') {
  const t = canvasTex(512, Math.round(512 * h / w), (g, cw, ch) => {
    g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 10; g.strokeRect(5, 5, cw - 10, ch - 10);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = ch * 0.62; g.font = `${s}px "${font}"`;
    while (g.measureText(text).width > cw * 0.86) { s -= 2; g.font = `${s}px "${font}"`; }
    g.fillText(text, cw / 2, ch / 2 + s * 0.04);
  });
  return mesh(new THREE.BoxGeometry(w, h, 0.25), [mat('#ddd'), mat('#ddd'), mat('#ddd'), mat('#ddd'), new THREE.MeshStandardMaterial({ map: t, roughness: .6 }), mat('#ddd')]);
}

// ---------- décor : un thème par vidéo (formats/dans_cette_ville/moteur/themes.json), même plan de rue pour tous ----------
export const town = new THREE.Group(); scene.add(town);
export let theme = null;                        // thème résolu : couleurs et formes, lisible dans shots.js (WD.theme)
let glassMats = [], lampMat = null;
export const trees = []; export const lamps = []; export const occluders = [];
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => {
  const o = { ...a };
  for (const k in b) {
    if (Array.isArray(b[k]) && !b[k].length && Array.isArray(o[k])) { console.error(`liste vide ignorée pour « ${k} »`); continue; }
    o[k] = isObj(o[k]) && isObj(b[k]) ? merge(o[k], b[k]) : b[k];
  }
  return o;
};
// input : nom d'un thème ("neige") ou { base: "neige", ...surcharges } ; tout thème complète "classique"
export function resolveTheme(presets, input) {
  const spec = typeof input === 'string' ? { base: input } : (input || {}); const { base = 'classique', ...over } = spec;
  if (!presets[base]) console.error(`décor inconnu « ${base} » : je prends « classique »`);
  const t = merge(merge(presets.classique, presets[base] || {}), over);
  // les particules se remplacent en bloc (changer kind ne garde pas la couleur ni le nombre de l'ancien décor)
  if ('particles' in over) t.particles = isObj(over.particles) ? { color: '#ffffff', count: 220, ...over.particles } : null;
  return t;
}
const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];
// ajoute un élément de décor propre à l'histoire (à appeler dans setup) ; solid = il peut boucher la vue, le moteur le cachera
export function addDecor(obj, solid = true) { town.add(obj); if (solid) occluders.push(obj); return obj; }

function ground() {
  const T = theme;
  if (T.island) box(330, 8, 120, T.ground, 8, -4, 0, town, { r: .95, round: 3 });      // ville posée sur une île (nuages…)
  else { const g = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), mat(T.ground, { r: .95 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; town.add(g); }
  // rue principale + trottoirs
  box(150, 0.1, 8, T.road, 0, 0.05, 0, town, { r: .9, round: .02 });
  if (T.roadLine) for (let x = -72; x < 72; x += 6) box(2.6, 0.02, 0.3, T.roadLine, x, 0.11, 0, town, T.roadGlow ? { round: .01, e: T.roadLine, ei: T.roadGlow } : { round: .01 });
  for (const z of [-6, 6]) box(150, 0.3, 4, T.sidewalk, 0, 0.15, z, town, { r: .9, round: .03 });
  // place (pavés)
  const tiles = canvasTex(512, 512, (g) => { g.fillStyle = T.plaza[0]; g.fillRect(0, 0, 512, 512); g.strokeStyle = T.plaza[1]; g.lineWidth = 4; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(10, 10);
  const pm = mat(T.plaza[1]); const pl = new THREE.Mesh(new THREE.BoxGeometry(70, 0.3, 64), [pm, pm, new THREE.MeshStandardMaterial({ map: tiles, roughness: .85 }), pm, pm, pm]);
  pl.position.set(108, 0.15, 0); pl.receiveShadow = true; town.add(pl);
  // cour d'école
  box(44, 0.25, 34, T.yard, -104, 0.12, 4, town, { r: .9, round: .02 });
}

// toits : un par style ; h = haut des murs, c = couleur du toit
const DOME_GEO = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
function gable(g, h, c, half, rise, depth = 9) {
  const sh = new THREE.Shape(); sh.moveTo(-half, 0); sh.lineTo(half, 0); sh.lineTo(0, rise); sh.lineTo(-half, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); rg.translate(0, 0, -depth / 2); return mesh(rg, mat(c, { r: .7 }), 0, h, 0, g);
}
const ROOF = {
  pointed(g, h, c) { gable(g, h, c, 5.8, 3.6); box(1.2, 2.6, 1.2, theme.chimney, 2.8, h + 2.2, -1.5, g); },
  steep(g, h, c) { gable(g, h, c, 5.7, 6.4); box(1.2, 3.4, 1.2, theme.chimney, 2.6, h + 3.4, -1.5, g); },
  thatch(g, h, c) { gable(g, h - .2, c, 6.6, 4.6, 10); },
  flat(g, h, c) { box(10.5, .6, 8.5, c, 0, h + .3, 0, g); box(2.4, 1.6, 2, theme.chimney, 2.6, h + 1.4, -1.6, g); },
  dome(g, h, c) {
    box(10.4, .4, 8.4, theme.trim, 0, h + .2, 0, g); mesh(DOME_GEO, mat(c, { r: .35 }), 0, h + .3, 0, g).scale.set(5.3, 3.4, 4.3);
    if (theme.antenna) { mesh(new THREE.CylinderGeometry(.08, .08, 2.4, 6), mat(theme.pole), 0, h + 4.6, 0, g); mesh(new THREE.SphereGeometry(.3, 10, 8), lampMat, 0, h + 5.9, 0, g); }
  },
  cone(g, h, c) { mesh(new THREE.CylinderGeometry(.3, 7.4, 5, 8), mat(c, { r: .85 }), 0, h + 2.5, 0, g); },
  cake(g, h, c) {                                  // glaçage + coulures + cerise
    box(10.9, 1.8, 8.9, c, 0, h + .9, 0, g, { round: .8 }); const r = rng(Math.round(Math.abs(g.position.x) * 7 + g.position.z * 3 + 11));
    for (let k = 0; k < 7; k++) box(.9, .8 + r() * 1, .5, theme.trim, -4.2 + k * 1.4, h + .1, 4.35, g, { round: .25 });
    mesh(new THREE.SphereGeometry(.85, 16, 12), mat(theme.chimney, { r: .25 }), 0, h + 2.5, 0, g);
  },
};

export function house(x, z, facing, color, roof, floors = 2, gi = 0) {
  const T = theme; const g = new THREE.Group(); g.name = 'maison'; g.position.set(x, 0, z); g.rotation.y = facing; town.add(g); occluders.push(g);
  const h = floors * 4.2 + .6; const glass = pick(glassMats, gi);
  box(10, h, 8, color, 0, h / 2, 0, g, { round: .1 });
  box(10.4, .5, 8.4, T.trim, 0, .25, 0, g);
  (ROOF[T.roof] || ROOF.pointed)(g, h, roof);
  if (T.beams) {                                   // colombages
    for (let f = 1; f < floors; f++) box(10.1, .4, .3, T.trim, 0, f * 4.2 + .6, 4.08, g);
    box(10.1, .4, .3, T.trim, 0, h - .25, 4.08, g); for (const sx of [-4.85, 4.85]) box(.4, h, .3, T.trim, sx, h / 2, 4.08, g);
  }
  // porte + fenêtres
  box(1.9, 3.2, .3, T.door, -2.6, 1.9, 4.05, g); box(.18, .18, .2, '#e8c35a', -2, 1.9, 4.25, g, { m: .6, r: .3 });
  box(2.6, .25, 1.2, T.trim, -2.6, 3.65, 4.4, g);
  const win = (wx, wy) => { box(2.3, 2.2, .3, T.frame, wx, wy, 4.05, g); mesh(new THREE.BoxGeometry(1.8, 1.7, .1), glass, wx, wy, 4.22, g); box(1.8, .1, .12, T.frame, wx, wy, 4.3, g, { round: .02 }); box(.1, 1.7, .12, T.frame, wx, wy, 4.3, g, { round: .02 }); box(2.6, .25, .6, T.frame, wx, wy - 1.2, 4.25, g); };
  win(2.3, 2.4); for (let f = 1; f < floors; f++) { win(-2.6, 2.4 + f * 4.2); win(2.3, 2.4 + f * 4.2); }
  return g;
}

// arbres : g = arbre entier, can = partie haute qui bouge au vent, r = hasard déterministe
const TREE = {
  leafy(g, can, r) { box(.9, 4.4, .9, theme.trunk, 0, 2.2, 0, g); can.position.y = 4.2; const L = theme.leaves; for (let i = 0; i < 4; i++) box(3.4 + r() * 1.4, 2.6 + r(), 3.4 + r() * 1.4, L[i % L.length], (r() - .5) * 2.2, 1.2 + i * .75 + r() * .4, (r() - .5) * 2.2, can, { round: .55 }); },
  pine(g, can, r) {
    box(.8, 2.6, .8, theme.trunk, 0, 1.3, 0, g); can.position.y = 2;
    for (let i = 0; i < 3; i++) { const rad = 3 - i * .75, y = 1.4 + i * 1.9; mesh(new THREE.ConeGeometry(rad, 3.4, 8), mat(pick(theme.leaves, i + Math.floor(r() * 3))), 0, y, 0, can); if (theme.snowCaps) mesh(new THREE.ConeGeometry(rad * .56, 1.6, 8), mat('#ffffff'), 0, y + 1.02, 0, can); }
  },
  palm(g, can, r) {
    const lean = (r() - .5) * .5; for (let i = 0; i < 6; i++) box(.75 - i * .04, 1.5, .75 - i * .04, theme.trunk, lean * i * .9, .75 + i * 1.4, 0, g, { round: .2 });
    can.position.set(lean * 5.4, 8.6, 0);
    for (let k = 0; k < 7; k++) { const leaf = new THREE.Group(); leaf.rotation.y = k / 7 * Math.PI * 2 + r() * .3; can.add(leaf); box(4.4, .22, 1.2, pick(theme.leaves, k), 2.1, -.3, 0, leaf, { round: .1 }).rotation.z = -.38; }
    for (let k = 0; k < 3; k++) mesh(new THREE.SphereGeometry(.38, 10, 8), mat('#6a4a2a'), Math.cos(k * 2.1) * .6, -.6, Math.sin(k * 2.1) * .6, can);
  },
  cactus(g, can, r) {
    const c = pick(theme.leaves, Math.floor(r() * 9)), s = r() > .5 ? 1 : -1;
    box(1.5, 6.4, 1.5, c, 0, 3.2, 0, can, { round: .6 }); box(1.6, 1, 1, c, s * 1.3, 2.8, 0, can, { round: .45 }); box(1, 2.6, 1, c, s * 1.9, 3.9, 0, can, { round: .45 });
    box(1.4, .9, .9, c, -s * 1.2, 3.9, 0, can, { round: .4 }); box(.9, 1.8, .9, c, -s * 1.7, 4.6, 0, can, { round: .4 }); mesh(new THREE.SphereGeometry(.38, 10, 8), mat('#ff7ab8'), 0, 6.5, 0, can);
  },
  lollipop(g, can, r) {
    mesh(new THREE.CylinderGeometry(.2, .2, 6.4, 10), mat(theme.trunk), 0, 3.2, 0, g); can.position.y = 6.6;
    mesh(new THREE.CylinderGeometry(2.3, 2.3, .7, 28), mat(pick(theme.leaves, Math.floor(r() * 9)), { r: .25 }), 0, 0, 0, can).rotation.x = Math.PI / 2;
    for (const rad of [1.5, .75]) for (const zz of [.38, -.38]) mesh(new THREE.TorusGeometry(rad, .16, 8, 28), mat('#ffffff', { r: .3 }), 0, 0, zz, can);
  },
  mushroom(g, can, r) {
    mesh(new THREE.CylinderGeometry(.75, 1, 3.8, 14), mat('#f4efe6'), 0, 1.9, 0, g); can.position.y = 3.7;
    mesh(DOME_GEO, mat(pick(theme.leaves, Math.floor(r() * 9)), { r: .45 }), 0, 0, 0, can).scale.set(3, 2, 3);
    for (let k = 0; k < 7; k++) { const a = k * 2.4 + r(), e = .35 + r() * .5; mesh(new THREE.SphereGeometry(.32, 8, 6), mat('#ffffff'), Math.cos(a) * Math.cos(e) * 3, Math.sin(e) * 2, Math.sin(a) * Math.cos(e) * 3, can); }
  },
  coral(g, can, r) {
    for (let k = 0; k < 5; k++) {
      const c = pick(theme.leaves, Math.floor(r() * 9)), hh = 2.5 + r() * 3.5, a = k * 1.3 + r(), tilt = .25 + r() * .35;
      const b = new THREE.Group(); b.rotation.set(Math.sin(a) * tilt, 0, Math.cos(a) * tilt); can.add(b);
      box(.7, hh, .7, c, 0, hh / 2, 0, b, { round: .32 }); mesh(new THREE.SphereGeometry(.55, 10, 8), mat(c), 0, hh, 0, b);
    }
  },
  dead(g, can, r) {
    box(.8, 5.2, .8, theme.trunk, 0, 2.6, 0, g); can.position.y = 4.4;
    for (let k = 0; k < 4; k++) {
      const b = new THREE.Group(); b.rotation.y = k * 1.6 + r(); can.add(b); const L = 2.4 + r() * 1.4, th = .6 + r() * .4;
      const m = box(.32, L, .32, theme.trunk, Math.sin(th) * L / 2, Math.cos(th) * L / 2, 0, b); m.rotation.z = -th;
      const tw = box(.2, 1.2, .2, theme.trunk, Math.sin(th) * L * .8 + .3, Math.cos(th) * L * .8 + .5, 0, b); tw.rotation.z = .5;
    }
  },
  crystal(g, can, r) {
    box(1.6, .6, 1.6, theme.trunk, 0, .3, 0, g, { round: .25 }); can.position.y = .6;
    for (let k = 0; k < 3; k++) { const c = pick(theme.leaves, Math.floor(r() * 9)); const m = mesh(new THREE.OctahedronGeometry(1, 0), mat(c, { e: c, ei: .55, r: .15, m: .1 }), (k - 1) * .7, 1.6 + (k === 1) * 1.2, (r() - .5) * .6, can); m.scale.set(.75, 2.2 + (k === 1) * .8, .75); m.rotation.z = (k - 1) * .3; }
  },
};
// degage : arbre de rue ou de place, le feuillage commence au-dessus des têtes (un personnage fait 5,5) : on passe dessous sans le traverser
const DEGAGE = 6.4, TRONC_ALLONGE = ['leafy', 'pine', 'dead', 'mushroom'];
export function tree(x, z, s = 1, seed = 1, kind = theme.tree, degage = false) {
  const r = rng(seed * 77); const g = new THREE.Group(); g.name = 'arbre'; g.position.set(x, 0, z); g.scale.setScalar(s * (theme.treeScale ?? 1)); town.add(g); occluders.push(g);
  const can = new THREE.Group(); g.add(can);
  (TREE[kind] || TREE.leafy)(g, can, r);
  if (degage && TRONC_ALLONGE.includes(kind)) {
    g.updateMatrixWorld(true); const manque = (DEGAGE - new THREE.Box3().setFromObject(can).min.y) / g.scale.y;
    const tronc = g.children.find(m => m.isMesh);            // le tronc (ou le pied du champignon) s'allonge jusqu'au feuillage
    if (manque > 0 && tronc) {
      can.position.y += manque; tronc.geometry.computeBoundingBox(); const bb = tronc.geometry.boundingBox, haut = can.position.y + .4;
      tronc.scale.y = haut / (bb.max.y - bb.min.y); tronc.position.y = haut / 2;
    }
  }
  trees.push({ can, seed: r() * 10 }); return g;
}
export function lamp(x, z, h = 7) {
  const g = new THREE.Group(); g.name = 'lampadaire'; g.position.set(x, 0, z); town.add(g); occluders.push(g);
  mesh(new THREE.CylinderGeometry(.18, .26, h, 10), mat(theme.pole, { m: .5, r: .4 }), 0, h / 2, 0, g);
  box(.9, .3, .9, theme.pole, 0, h + .1, 0, g, { m: .5 });
  mesh(new THREE.BoxGeometry(.7, .8, .7), lampMat, 0, h - .35, 0, g);
  lamps.push(g); return g;
}
export function bench(x, z, ry = 0) {
  const g = new THREE.Group(); g.name = 'banc'; g.position.set(x, 0, z); g.rotation.y = ry; town.add(g); occluders.push(g);
  box(5, .35, 1.6, theme.wood, 0, 1.85, 0, g); box(5, 1.2, .3, theme.wood, 0, 2.8, -.75, g);
  for (const sx of [-2.1, 2.1]) box(.3, 1.8, 1.4, theme.benchLegs, sx, .9, 0, g);
  return g;
}
function cloud(x, y, z, s, seed, color) { const r = rng(seed); const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); for (let i = 0; i < 5; i++) mesh(rbox(6 + r() * 6, 3 + r() * 2, 5 + r() * 3, 1.4), mat(color, { r: 1 }), (i - 2) * 4 + r() * 2, r() * 2, r() * 3, g).castShadow = false; scene.add(g); return g; }

// ---------- paysage au loin (theme.far) ----------
const noShadow = o => { o.traverse(m => { m.castShadow = false; }); return o; };
// hors de la rue, de la place et de l'école
const away = (x, z) => !(Math.abs(z) < 24 && x > -80 && x < 80) && !(x > 64 && x < 152 && z > -50 && z < 42) && !(x > -136 && x < -72 && z > -34 && z < 30);
function scatter(r, n, R0, R1, fn) { let k = 0, tries = 0; while (k < n && tries++ < n * 40) { const a = r() * Math.PI * 2, d = R0 + r() * (R1 - R0), x = 4 + Math.cos(a) * d * 1.3, z = Math.sin(a) * d; if (away(x, z)) fn(x, z, k++); } }
const FAR = {
  towers(r) { for (let k = 0; k < 22; k++) { const a = -1.3 + k * 0.12, d = 230 + r() * 60; const h = 30 + r() * 70; box(14 + r() * 10, h, 14 + r() * 10, pick(theme.farColors, k), Math.sin(a) * d * 1.4, h / 2, -Math.cos(a) * d, town, { r: .3 }); } },
  hills(r) { if (!theme.hills) return; for (let k = 0; k < 8; k++) { const a = k * .8; mesh(new THREE.SphereGeometry(60 + r() * 30, 16, 10), mat(theme.hills, { r: 1 }), Math.cos(a) * 340, -30, Math.sin(a) * 340, town); } },
  skyline(r) {                                     // gratte-ciel tout autour, bandes de néon
    for (let k = 0; k < 34; k++) {
      const a = k / 34 * Math.PI * 2 + r() * .08, d = 210 + r() * 80, h = 50 + r() * 110, w = 14 + r() * 12, x = Math.sin(a) * d * 1.3, z = -Math.cos(a) * d;
      box(w, h, w, pick(theme.farColors, k), x, h / 2, z, town, { r: .4 }).castShadow = false; const c = pick(theme.glow, k);
      for (let y = 9; y < h - 4; y += 10 + (k % 3) * 4) box(w + .5, .7, w + .5, c, x, y, z, town, { e: c, ei: 1.6, round: .05 }).castShadow = false;
    }
  },
  mountains(r) {
    for (let k = 0; k < 13; k++) {
      const a = k / 13 * Math.PI * 2 + r() * .2, d = 300 + r() * 60, rad = 70 + r() * 50, h = 100 + r() * 90, x = Math.cos(a) * d * 1.2, z = Math.sin(a) * d;
      mesh(new THREE.ConeGeometry(rad, h, 7), mat(pick(theme.farColors, k), { r: .9 }), x, h / 2 - 8, z, town).castShadow = false;
      mesh(new THREE.ConeGeometry(rad * .37, h * .36, 7), mat('#ffffff', { r: .8 }), x, h - 8 - h * .18 + .4, z, town).castShadow = false;
    }
  },
  dunes(r) { for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 + r() * .3, d = 240 + r() * 90; const s = mesh(new THREE.SphereGeometry(60 + r() * 40, 18, 10), mat(theme.ground, { r: 1 }), Math.cos(a) * d * 1.2, -18, Math.sin(a) * d, town); s.scale.y = .35; s.castShadow = false; } },
  rocks(r) { for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2 + r() * .25, d = 190 + r() * 110, w = 26 + r() * 34, h = 22 + r() * 50; box(w, h, w * (.7 + r() * .6), pick(theme.farColors, k), Math.cos(a) * d * 1.25, h / 2 - 2, Math.sin(a) * d, town, { round: 3, r: .95 }).castShadow = false; } },
  pyramids(r) { for (let k = 0; k < 4; k++) { const a = -.9 + k * .6 + r() * .2, d = 260 + r() * 60, s = 40 + r() * 25; const p = mesh(new THREE.ConeGeometry(s, s * 1.2, 4), mat(pick(theme.farColors, k), { r: .9 }), Math.sin(a) * d * 1.3, s * .6, -Math.cos(a) * d, town); p.rotation.y = Math.PI / 4; p.castShadow = false; } },
  planets() {
    [[-260, 150, -560, 80, '#e0a070'], [420, 110, -380, 38, '#7ab8ff'], [120, 160, 620, 55, '#c48aff']].forEach(([x, y, z, s, c], k) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(s, 32, 20), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .35, roughness: .8, fog: false })); p.position.set(x, y, z); scene.add(p);
      if (k === 0) { const ring = new THREE.Mesh(new THREE.RingGeometry(s * 1.35, s * 2, 64), new THREE.MeshStandardMaterial({ color: '#f0d8b0', emissive: '#f0d8b0', emissiveIntensity: .3, side: THREE.DoubleSide, fog: false })); ring.rotation.set(-1.2, .3, 0); p.add(ring); }
    });
  },
  craters(r) { scatter(r, 26, 40, 200, (x, z) => { const R = 4 + r() * 9; const m = mesh(new THREE.TorusGeometry(R, R * .22, 6, 24), mat(pick(theme.farColors, 0), { r: 1 }), x, .1, z, town); m.rotation.x = -Math.PI / 2; m.scale.z = .5; m.castShadow = false; }); },
  sea() {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2000, 1000), mat(theme.farColors[0], { r: .15, m: .1 })); s.rotation.x = -Math.PI / 2; s.position.set(0, .12, 540); s.receiveShadow = true; town.add(s);
    [[-120, 260, 18], [60, 330, 24], [220, 240, 30]].forEach(([x, z, R], k) => { const isl = mesh(new THREE.SphereGeometry(R, 16, 8), mat(theme.ground, { r: 1 }), x, -6, z, town); isl.scale.y = .35; tree(x, z, 2.2, k + 7, 'palm').position.y = -6 + R * .35 - .3; });
  },
  volcano(r) {
    [[-200, -330, 1], [260, -300, .75], [40, 360, .85]].forEach(([x, z, s], k) => {
      const h = 150 * s, rad = 120 * s;
      mesh(new THREE.CylinderGeometry(rad * .18, rad, h, 12), mat(pick(theme.farColors, k), { r: 1 }), x, h / 2 - 5, z, town).castShadow = false;
      mesh(new THREE.SphereGeometry(rad * .2, 14, 10), mat('#ff5a1a', { e: '#ff5a1a', ei: 2.2 }), x, h - 5, z, town).castShadow = false;
      for (let j = 0; j < 5; j++) mesh(new THREE.SphereGeometry((14 + j * 4) * s, 12, 8), mat('#3a3030', { r: 1 }), x + (r() - .5) * 20 + j * 6, h + 10 + j * 18 * s, z, town).castShadow = false;
    });
  },
  lava(r) {
    const hot = mat('#ff5a1a', { e: '#ff6a1a', ei: 1.6, r: .4 });
    for (const z of [-28, 28]) mesh(new THREE.BoxGeometry(140, .2, 5), hot, 0, .08, z, town).castShadow = false;   // rivières derrière les maisons
    scatter(r, 30, 34, 170, (x, z) => { const R = 3 + r() * 8; const m = mesh(new THREE.CylinderGeometry(R, R * 1.1, .2, 16), hot, x, .08, z, town); m.scale.z = .5 + r(); m.castShadow = false; });
  },
  castle() {
    const c = new THREE.Group(); c.position.set(-30, 0, -200); c.rotation.y = .15; town.add(c);
    const W = pick(theme.farColors, 0), R = pick(theme.roofs, 0), win = glassMats[0];
    box(80, 22, 10, W, 0, 11, 0, c, { r: .9, round: .3 }); for (let k = -4; k <= 4; k++) box(4, 3, 10.4, W, k * 9, 23.5, 0, c, { round: .2 });
    for (const x of [-40, 40]) { mesh(new THREE.CylinderGeometry(8, 8.5, 36, 14), mat(W, { r: .9 }), x, 18, 0, c); mesh(new THREE.ConeGeometry(10, 14, 14), mat(R), x, 43, 0, c); }
    box(28, 44, 20, W, 0, 22, -14, c, { round: .3 }); mesh(new THREE.ConeGeometry(18, 20, 4), mat(R), 0, 54, -14, c).rotation.y = Math.PI / 4;
    for (const x of [-10, 10]) { mesh(new THREE.CylinderGeometry(4, 4, 52, 12), mat(W), x, 26, -4, c); mesh(new THREE.ConeGeometry(5.5, 12, 12), mat(R), x, 58, -4, c); }
    for (const [x, y] of [[-6, 30], [6, 30], [0, 38], [-30, 14], [30, 14]]) mesh(new THREE.BoxGeometry(2.4, 3.4, .3), win, x, y, y > 20 ? -3.8 : 5.2, c);
    noShadow(c);
  },
  bigtrees(r) { scatter(r, 24, 70, 170, (x, z, k) => tree(x, z, 3.2 + r() * 2.2, 500 + k)); },
  cloudsea(r) { for (let k = 0; k < 40; k++) { const a = r() * Math.PI * 2, d = 150 + r() * 260; const s = mesh(new THREE.SphereGeometry(25 + r() * 30, 14, 10), mat('#ffffff', { r: 1 }), Math.cos(a) * d * 1.3, -16 - r() * 10, Math.sin(a) * d, town); s.scale.y = .45; s.castShadow = false; } },
};
function stars() {
  const r = rng(77), n = 900, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const y = .04 + r() * .9, a = r() * Math.PI * 2, s = Math.sqrt(1 - y * y); p.set([Math.cos(a) * s * 950, y * 950, Math.sin(a) * s * 950], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2.5, sizeAttenuation: false, fog: false })));
}
function moon(c) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: c, fog: false })); m.position.set(-260, 150, -620); scene.add(m);
  m.add(new THREE.Mesh(new THREE.SphereGeometry(46, 32, 16), new THREE.MeshBasicMaterial({ color: c, fog: false, transparent: true, opacity: .14, depthWrite: false })));
}

function buildTown() {
  const T = theme; ground();
  let i = 0;
  for (let x = -56; x <= 56; x += 14) { house(x, -13, 0, pick(T.walls, i), pick(T.roofs, i), 2 + (i % 3 === 1) + T.floorsAdd, 2 * i); house(x + 7, 13, Math.PI, pick(T.walls, i + 5), pick(T.roofs, i + 3), 2 + (i % 2) + T.floorsAdd, 2 * i + 1); i++; }
  for (let x = -63; x <= 63; x += 14) { tree(x, -7.2, .9, x + 100, theme.tree, true); tree(x + 7, 7.2, .9, x + 300, theme.tree, true); lamp(x - 3, -4.35, 7); lamp(x + 10.5, 4.35, 7); }   // lampadaires au bord du trottoir, hors du passage
  bench(-33.5, 6.6, Math.PI); bench(21, -6.6, 0);
  // place : fontaine, lampadaire géant, mairie, boutique
  const f = new THREE.Group(); f.name = 'fontaine'; f.position.set(108, .3, -4); town.add(f); occluders.push(f);   // cachée si la caméra passe dedans
  mesh(new THREE.CylinderGeometry(6, 6.4, 1.4, 24), mat(T.stone), 0, .7, 0, f); mesh(new THREE.CylinderGeometry(5.3, 5.3, .2, 24), mat(T.water, { r: .1, m: .1 }), 0, 1.3, 0, f);
  mesh(new THREE.CylinderGeometry(.7, 1, 4, 12), mat(T.stone), 0, 2.5, 0, f); mesh(new THREE.CylinderGeometry(2.2, 1.6, .6, 16), mat(T.stone), 0, 4.4, 0, f);
  lamp(98, 9, 13); lamp(124, 12, 9); lamp(88, -16, 9);
  const Hl = T.hall; const mairie = new THREE.Group(); mairie.name = 'mairie'; mairie.position.set(110, 0, -36); town.add(mairie);
  box(34, 16, 12, Hl.wall, 0, 8, 0, mairie, { round: .2 }); box(36, 1.4, 13, Hl.top, 0, 16.6, 0, mairie);
  const pg = new THREE.Shape(); pg.moveTo(-9, 0); pg.lineTo(9, 0); pg.lineTo(0, 5); pg.lineTo(-9, 0); const pgg = new THREE.ExtrudeGeometry(pg, { depth: 2, bevelEnabled: false }); mesh(pgg, mat(Hl.wall), 0, 17.2, 5.2, mairie);
  for (let k = -3; k <= 3; k++) mesh(new THREE.CylinderGeometry(.6, .7, 12, 12), mat(Hl.column), k * 3.6, 6.3, 7.4, mairie);
  box(30, .6, 4, Hl.step, 0, .3, 8, mairie); box(30, 1, 4, Hl.column, 0, 12.7, 7.4, mairie);
  const sm = sign(Hl.sign[0], 11, 2, Hl.sign[1], Hl.sign[2]); sm.position.set(0, 14.6, 6.2); mairie.add(sm);
  const Sh = T.shop; const shop = new THREE.Group(); shop.name = 'boutique'; shop.position.set(84, 0, -26); shop.rotation.y = 0.35; town.add(shop);
  box(14, 9, 9, Sh.wall, 0, 4.5, 0, shop, { round: .1 }); box(14.6, 1, 9.6, Sh.roof, 0, 9.4, 0, shop);
  mesh(new THREE.BoxGeometry(10, 4.6, .2), glassMats[0], -1, 3.2, 4.55, shop); box(2.2, 4, .3, Sh.door, 5, 2.4, 4.55, shop);
  const aw = canvasTex(256, 64, g => { for (let k = 0; k < 8; k++) { g.fillStyle = Sh.stripes[k % 2]; g.fillRect(k * 32, 0, 32, 64); } });
  const awn = new THREE.Mesh(new THREE.BoxGeometry(14, .25, 3.4), new THREE.MeshStandardMaterial({ map: aw, roughness: .8 })); awn.position.set(0, 6.4, 6); awn.rotation.x = .38; awn.castShadow = true; shop.add(awn);
  const sb = sign(Sh.sign[0], 10, 1.6, Sh.sign[1], Sh.sign[2]); sb.position.set(0, 7.8, 4.65); shop.add(sb);
  for (const [x, z] of [[78, 14], [134, 16], [136, -14], [80, 2]]) tree(x, z, 1.15, x * 3 + z, theme.tree, true);
  bench(118, 14, Math.PI); bench(96, 18, Math.PI);
  // école
  const Sc = T.school; const sc = new THREE.Group(); sc.name = 'école'; sc.position.set(-104, 0, -20); town.add(sc);
  box(40, 13, 12, Sc.wall, 0, 6.5, 0, sc, { round: .15 }); box(41, 1, 13, Sc.roof, 0, 13.4, 0, sc);
  for (let k = -3; k <= 3; k++) for (const y of [3.4, 9]) { if (k === 0 && y < 5) continue; box(3.4, 3, .3, Sc.frame, k * 5.4, y, 6.05, sc); mesh(new THREE.BoxGeometry(2.8, 2.4, .1), glassMats[0], k * 5.4, y, 6.22, sc); }
  box(4, 5, .3, Sc.door, 0, 2.5, 6.05, sc); const se = sign(Sc.sign[0], 9, 1.8, Sc.sign[1], Sc.sign[2]); se.position.set(0, 6.6, 6.2); sc.add(se);
  for (let k = -21; k <= 21; k += 2.1) box(.25, 2.2, .25, T.fence, -104 + k, 1.1, 21, town);
  box(44, .25, .2, T.fence, -104, 2, 21, town); box(44, .25, .2, T.fence, -104, 1, 21, town);
  tree(-80, -8, 1.1, 9, theme.tree, true); tree(-126, -6, 1.2, 19, theme.tree, true); tree(-128, 14, 1, 29, theme.tree, true);
  // lointain : paysage du thème, nuages, étoiles, lune
  const r = rng(5);
  for (const k of T.far) { if (FAR[k]) FAR[k](r); else console.error(`paysage inconnu « ${k} »`); }
  if (T.clouds) for (let k = 0; k < 14; k++) { const a = r() * Math.PI * 2, d = 160 + r() * 200; cloud(Math.cos(a) * d, 70 + r() * 50, Math.sin(a) * d, 1.4 + r(), k + 1, T.clouds); }
  if (T.stars) stars();
  if (T.moon) moon(T.moon);
}

// ---------- personnages : voir personnage.js (grosse tête, grands yeux, expressions qui bougent) ----------
export const actors = {};
export { makeChar, pose, face, yeux, visageObjet, visageExpr, faceTex, VISAGE_Y, TETE, EXPRESSIONS, COIFFURES_NOMS } from './personnage.js';
export function place(c, x, z, ry = 0, y = 0) { c.root.position.set(x, y, z); c.root.rotation.set(0, ry, 0); c.root.visible = true; }
export const facing = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

// ---------- ballons ----------
const BALLOON_COLORS = ['#ff5a5f', '#ffb400', '#3db7ff', '#7bd65b', '#c86bff', '#ff8ac6', '#ff8c3a', '#35d0c0', '#ffe14d', '#5a7bff'];
const sphereGeo = new THREE.SphereGeometry(.62, 20, 14); sphereGeo.scale(1, 1.18, 1);
const balloonMat = new THREE.MeshStandardMaterial({ roughness: .22, metalness: 0.05 });
export function makeCluster(max, seed, palette) {
  const r = rng(seed); const pts = [];
  for (let i = 0; i < max; i++) { let p; do { p = V(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); } while (p.length() > 1); pts.push(p.multiplyScalar(Math.cbrt(max) * .62)); }
  pts.sort((a, b) => a.length() - b.length());
  const im = new THREE.InstancedMesh(sphereGeo, balloonMat, max); im.castShadow = true; im.frustumCulled = false;
  const pal = palette || BALLOON_COLORS; const col = new THREE.Color();
  for (let i = 0; i < max; i++) im.setColorAt(i, col.set(pal[Math.floor(r() * pal.length)]));
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(max * 6), 3));
  const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#f4f4f4', transparent: true, opacity: .8 })); lines.frustumCulled = false;
  const group = new THREE.Group(); group.position.y = 6.9; group.add(im, lines); group.visible = false; im.count = 0;   // rien tant que balloons() n'en demande pas
  return { group, im, lines, pts, max, phase: pts.map(() => r() * 6.28), n: 0, popAt: [] };
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
// n = nombre de ballons visibles (fractionnaire = le dernier gonfle) ; wind = inclinaison
export function balloons(c, t, n, o = {}) {
  const cl = c.cluster; const k = Math.min(cl.max, Math.ceil(n)); cl.im.count = k; cl.group.visible = k > 0;
  const rad = Math.cbrt(Math.max(k, 1)) * .62; const lift = 1.7 + rad; const pos = cl.lines.geometry.attributes.position.array;
  const wind = o.wind || 0;
  for (let i = 0; i < k; i++) {
    const p = cl.pts[i], ph = cl.phase[i];
    let sc = 1; if (i === k - 1 && n % 1 > 0) sc = backOut(n % 1);
    if (o.popFrom !== undefined && i >= o.popFrom) { /* déjà géré par n fractionnaire */ }
    const wx = wind * (p.y + lift) * .35 + Math.sin(t * 1.3 + ph) * (.08 + wind * .25);
    _p.set(p.x + wx, p.y + lift + Math.sin(t * 1.7 + ph) * .12, p.z + Math.cos(t * 1.1 + ph) * .08);
    _q.setFromAxisAngle(V(0, 0, 1), -wx * .15); _s.setScalar(sc);
    _m.compose(_p, _q, _s); cl.im.setMatrixAt(i, _m);
    pos.set([0, 0, 0, _p.x * .97, _p.y - .72 * sc, _p.z * .97], i * 6);
  }
  cl.im.instanceMatrix.needsUpdate = true; if (cl.im.instanceColor) cl.im.instanceColor.needsUpdate = true;
  cl.lines.geometry.attributes.position.needsUpdate = true; cl.lines.geometry.setDrawRange(0, k * 2);
  cl.n = n; cl.topY = lift + rad;
}

// ---------- ambiances ----------
const MOODS = {
  day: { top: '#2a84f2', mid: '#7cc3ff', bot: '#d9f0ff', fog: '#c4e4ff', sun: '#fff3e0', si: 2.7, hemi: 1.3, hs: '#dcefff', hg: '#93a874', dir: [60, 95, 55], exp: 1.05, glass: 0, lamp: 0 },
  dawn: { top: '#1d2b5e', mid: '#6f6fae', bot: '#f2a37a', fog: '#8d86b0', sun: '#ffb48a', si: 1.2, hemi: 1.05, hs: '#8a92d0', hg: '#5a4a50', dir: [-80, 30, 40], exp: 1.25, glass: 1.4, lamp: 2.2 },
  wind: { top: '#5d6b7d', mid: '#8e9aa8', bot: '#c3cad2', fog: '#9aa4ae', sun: '#e8eef5', si: 1.3, hemi: 1.1, hs: '#c7d2de', hg: '#5a5a55', dir: [40, 90, 30], exp: 1.0, glass: 0, lamp: 0 },
  evening: { top: '#2a2f6b', mid: '#b05d8a', bot: '#ffb070', fog: '#b9788a', sun: '#ff9f5a', si: 1.6, hemi: 1.05, hs: '#b9a0d0', hg: '#4a3a3a', dir: [-90, 22, 30], exp: 1.22, glass: 1.6, lamp: 2.5 },
  morning: { top: '#3d97f0', mid: '#a3d4ff', bot: '#ffe0c2', fog: '#e2e6f2', sun: '#ffe2b8', si: 2.5, hemi: 1.25, hs: '#e6f0ff', hg: '#93a874', dir: [-70, 60, 60], exp: 1.08, glass: 0, lamp: 0 },
};
export let mood = 'day';
// le thème peut teinter toutes les ambiances (moodAll : nuit permanente, sous l'eau…) ou une seule (moods.day…)
export function setMood(name) {
  if (!MOODS[name]) console.error(`ambiance inconnue « ${name} » : day, morning, dawn, evening, wind`);
  const m = { ...(MOODS[name] || MOODS.day), ...theme?.moodAll, ...theme?.moods?.[name] }; mood = name;
  skyU.top.value.set(m.top); skyU.mid.value.set(m.mid); skyU.bot.value.set(m.bot); scene.fog.color.set(m.fog);
  scene.fog.near = m.fogNear ?? 120; scene.fog.far = m.fogFar ?? 520;
  sun.color.set(m.sun); sun.intensity = m.si; hemi.intensity = m.hemi * hemiK; hemi.color.set(m.hs); hemi.groundColor.set(m.hg);
  sunDir = V(...m.dir); renderer.toneMappingExposure = m.exp; for (const g of glassMats) g.emissiveIntensity = m.glass; lampMat.emissiveIntensity = m.lamp;
}

// vent : feuilles qui volent + arbres qui bougent
const leafGeo = new THREE.BoxGeometry(.35, .08, .25);
const leaves = new THREE.InstancedMesh(leafGeo, new THREE.MeshStandardMaterial({ color: '#7fb04a', roughness: .8 }), 160); leaves.frustumCulled = false; scene.add(leaves);
const leafSeed = (() => { const r = rng(42); return Array.from({ length: 160 }, () => [r(), r(), r(), r()]); })();
export function updateEnv(t, focus, windAmt) {
  for (const tr of trees) { tr.can.rotation.z = Math.sin(t * (1 + windAmt * 2) + tr.seed) * (.015 + windAmt * .09); tr.can.rotation.x = Math.cos(t * 1.3 + tr.seed) * (.01 + windAmt * .04); }
  leaves.visible = windAmt > 0.05;
  if (leaves.visible) for (let i = 0; i < 160; i++) {
    const [a, b, c, d] = leafSeed[i]; const L = 90; const x = ((a * L + t * (18 + d * 14)) % L) - L / 2;
    _p.set(focus.x + x, 1 + b * 16 + Math.sin(t * 3 + i) * 1.2, focus.z + (c - .5) * 60);
    _q.setFromEuler(new THREE.Euler(t * 4 + i, t * 3 + d * 5, i)); _s.setScalar(1); _m.compose(_p, _q, _s); leaves.setMatrixAt(i, _m);
  }
  leaves.instanceMatrix.needsUpdate = true;
  ambAt = { t, focus: focus.clone() };             // les particules sont placées dans compose(), une fois la caméra posée
}

// particules d'ambiance du thème (neige, pluie, bulles, braises…), toujours autour de la scène filmée
const PARTS = {
  snow: { geo: () => new THREE.SphereGeometry(.13, 6, 4), vy: -2.4, sway: .9, glow: .2 },
  rain: { geo: () => new THREE.BoxGeometry(.035, 1.1, .035), vy: -26, sway: 0, glow: .4, o: .6 },
  bubbles: { geo: () => new THREE.SphereGeometry(.2, 10, 8), vy: 2.6, sway: .5, glow: .3, o: .5 },
  embers: { geo: () => new THREE.BoxGeometry(.16, .16, .16), vy: 2.2, sway: 1.4, glow: 2.2, spin: true, twinkle: true },
  fireflies: { geo: () => new THREE.SphereGeometry(.11, 6, 4), vy: .25, sway: 1.8, glow: 3, twinkle: true },
  sparkles: { geo: () => new THREE.OctahedronGeometry(.14), vy: .5, sway: 1.2, glow: 2.5, spin: true, twinkle: true },
  petals: { geo: () => new THREE.BoxGeometry(.32, .04, .22), vy: -1.3, sway: 1.6, glow: 0, spin: true },
};
let amb = null, ambAt = null; const _e = new THREE.Euler();
const NEAR_CAM2 = 16;                              // pas de particule à moins de 4 unités de l'objectif (grosses taches floues)
function makeParticles(P) {
  const K = PARTS[P.kind]; if (!K) { console.error(`particules inconnues « ${P.kind} » : ${Object.keys(PARTS).join(', ')}`); return; }
  const n = P.count || 220, r = rng(99);
  const m = new THREE.MeshStandardMaterial({ color: P.color, emissive: P.color, emissiveIntensity: K.glow, roughness: .5, transparent: !!K.o, opacity: K.o ?? 1 });
  const im = new THREE.InstancedMesh(K.geo(), m, n); im.frustumCulled = false; im.castShadow = false; scene.add(im);
  amb = { im, K, n, seed: Array.from({ length: n }, () => [r(), r(), r(), r()]) };
}
function updateParticles(t, focus) {
  const { im, K, n, seed } = amb; const H = 24;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = seed[i]; const y = (((b * H + K.vy * t * (.7 + d * .6)) % H) + H) % H;
    _p.set(focus.x + (a - .5) * 80 + Math.sin(t * (.8 + d) + i) * K.sway, y, focus.z + (c - .5) * 56 + Math.cos(t * (.7 + a) + i) * K.sway);
    if (K.spin) _q.setFromEuler(_e.set(t * 2 + i, t * 1.5 + d * 5, i)); else _q.identity();
    const near = _p.distanceToSquared(camera.position) < NEAR_CAM2;
    _s.setScalar(near ? 0 : (.7 + d * .6) * (K.twinkle ? .55 + .45 * Math.sin(t * 3 + i * 1.7) : 1)); _m.compose(_p, _q, _s); im.setMatrixAt(i, _m);
  }
  im.instanceMatrix.needsUpdate = true;
}

// ---------- caméra ----------
// Hauteur minimale du cadre (unités) à l'endroit visé : au plus serré, la grosse tête et les épaules (gros plan visage, comme dans les
// vidéos à succès). Plus serré (un œil ou un morceau d'objet qui remplit l'écran : illisible), la caméra recule toute seule sur le même axe.
export const CHAMP_MIN = 3.4;
export function cam(from, to, look0, look1, p, fov = 50, shake = 0, t = 0) {
  const e = ease(p);
  camera.position.set(lerp(from[0], to[0], e), lerp(from[1], to[1], e), lerp(from[2], to[2], e));
  const lk = V(lerp(look0[0], look1[0], e), lerp(look0[1], look1[1], e), lerp(look0[2], look1[2], e));
  const dist = camera.position.distanceTo(lk), need = CHAMP_MIN / (2 * Math.tan(THREE.MathUtils.degToRad(fov) / 2));
  if (dist > 1e-3 && dist < need) { camera.position.sub(lk).multiplyScalar(need / dist).add(lk); camera.position.y = Math.max(camera.position.y, 0.4); }
  if (shake) { camera.position.x += Math.sin(t * 13) * shake; camera.position.y += Math.cos(t * 17) * shake * .7; }
  camera.position.x += Math.sin(t * .9) * .05; camera.position.y += Math.sin(t * 1.3) * .04; // respiration "caméra à la main"
  camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(lk); lastLook.copy(lk); return lk;
}

// ---------- triche de tournage : ce qui gêne la caméra est retiré, pour le plan entier ----------
// 1. Le décor entre la caméra et ce qu'elle vise est retiré. Ce qu'on vise ne l'est jamais, même si c'est un élément du décor
//    (la tour qu'on filme, le panneau qu'on lit) : le point visé touche l'un de ses morceaux.
// 2. Un personnage qui passe dans l'objectif (si près qu'il remplirait l'image), ou qui se met juste devant ce qu'on vise dans la
//    première moitié du chemin, est retiré, sauf s'il fait partie de ce qu'on vise (près du point visé).
// main.js rejoue chaque plan à vide sur quelques instants avant de le dessiner (preparerPlan) : ce qui gêne à un moment est retiré
// du plan entier, pour que rien n'apparaisse ni ne disparaisse en plein plan. Pour garder un objet du décor : WD.keep.add(objet).
export const lastLook = new THREE.Vector3();
let occBoxes = null; export const keep = new Set();
let retraits = null;                               // ce qui est retiré du plan en cours : { decor: Set(indices de occluders), acteurs: Set(noms) }
function slab(o, d, b) {                           // [entrée, sortie] du rayon o + s·d (d unitaire) dans la boîte b, ou null
  let t0 = -Infinity, t1 = Infinity;
  for (const a of ['x', 'y', 'z']) {
    if (Math.abs(d[a]) < 1e-9) { if (o[a] < b.min[a] || o[a] > b.max[a]) return null; continue; }
    let u = (b.min[a] - o[a]) / d[a], v = (b.max[a] - o[a]) / d[a]; if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return null;
  }
  return t1 < 0 ? null : [t0, t1];
}
export function decorBoxes() { return occBoxes || (occBoxes = occluders.map(o => new THREE.Box3().setFromObject(o).expandByScalar(.3))); }
// Les boîtes englobantes ne suffisent pas (la boîte d'une tour sur un grand socle contient l'air autour d'elle) : on regarde les morceaux.
let occPieces = null;                              // boîtes de chaque morceau des éléments du décor, élargies de 0,3
const pieces = i => (occPieces ??= occluders.map(o => { const L = []; o.updateMatrixWorld(true); o.traverse(m => { if (m.isMesh) L.push(new THREE.Box3().setFromObject(m).expandByScalar(.3)); }); return L; }))[i];
function decorQuiGene(out) {
  const bx = decorBoxes(), cp = camera.position, right = V(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(1.4);
  const cibles = [lastLook, lastLook.clone().add(V(0, 3, 0)), lastLook.clone().add(V(0, -2.5, 0)), lastLook.clone().add(right), lastLook.clone().sub(right),
    lastLook.clone().addScaledVector(right, 2), lastLook.clone().addScaledVector(right, -2)];   // ±2,8 : tout le groupe filmé (deux personnages côte à côte)
  const rayons = cibles.map(c => { const d = c.clone().sub(cp), L = d.length(); return { d: d.divideScalar(L), L }; });
  occluders.forEach((o, i) => {
    const b = bx[i]; if (keep.has(o)) return;
    const dedans = b.containsPoint(cp);
    if (dedans && pieces(i).some(p => p.containsPoint(cp))) { out.add(i); return; }                    // la caméra est dans un de ses morceaux
    if (b.distanceToPoint(lastLook) < 1 && pieces(i).some(p => p.distanceToPoint(lastLook) < .3)) return;   // c'est ce qu'on filme (la tour, le panneau)
    if (dedans) { out.add(i); return; }                                                                 // la caméra est dans son volume (au-dessus de la fontaine…)
    for (const { d, L } of rayons) {                                                                    // un morceau coupe la ligne de visée
      const s = slab(cp, d, b); if (!s || s[0] >= L - 1.2) continue;
      if (pieces(i).some(p => { const q = slab(cp, d, p); return q && q[0] < L - 1.2; })) { out.add(i); return; }
    }
  });
}
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sph = new THREE.Sphere();
export function estSujet(c) { const p = c.root.position, s = c.root.scale.x; return Math.hypot(p.x - lastLook.x, p.z - lastLook.z) < 2.2 * s + 1; }
// distance entre la caméra et le corps d'un personnage (colonne de la hauteur du personnage, épaules comprises)
export function distanceCorps(c) {
  const cp = camera.position, p = c.root.position, s = c.root.scale.x, y = clamp(cp.y, p.y + .3 * s, p.y + 5.3 * s);
  return Math.hypot(cp.x - p.x, cp.y - y, cp.z - p.z) - 1.3 * s;
}
function acteursQuiGenent(trop, sujets) {
  camera.updateMatrixWorld(); _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
  const cp = camera.position, dir = lastLook.clone().sub(cp), d0 = dir.length(); dir.divideScalar(d0 || 1);
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2), hz = dir.x * dir.x + dir.z * dir.z;
  for (const k in actors) {
    const c = actors[k], r = c.root; if (!r.visible) continue;
    if (estSujet(c)) { sujets.add(k); continue; }
    const s = r.scale.x, p = r.position;
    _sph.center.set(p.x, p.y + 2.75 * s, p.z); _sph.radius = 3 * s; if (!_fr.intersectsSphere(_sph)) continue;   // hors champ
    if (distanceCorps(c) < 0.7 * 5.5 * s / (2 * tanH)) { trop.add(k); continue; }                               // dans l'objectif
    if (hz < 1e-4) continue;                                                                                       // caméra à la verticale
    // juste devant ce qu'on vise, et nettement plus près (dans la première moitié) : il cache tout ; plus loin, il fait partie de la scène
    const u = ((p.x - cp.x) * dir.x + (p.z - cp.z) * dir.z) / hz;
    if (u < .5 || u > Math.min(d0 - 2.5, .5 * d0)) continue;
    const y = cp.y + u * dir.y, h = Math.hypot(cp.x + u * dir.x - p.x, cp.z + u * dir.z - p.z);
    if (h < .9 * s && y > p.y + .3 * s && y < p.y + 5.3 * s) trop.add(k);
  }
}
// rejouer(u) pose la scène du plan à l'instant u (0..1) sans la dessiner ; renvoie ce qui est retiré (noms), pour le contrôle
export function preparerPlan(rejouer, n = 24) {
  const decor = new Set(), trop = new Set(), sujets = new Set();
  for (let k = 0; k <= n; k++) { rejouer(k / n); decorQuiGene(decor); acteursQuiGenent(trop, sujets); }
  retraits = { decor, acteurs: new Set([...trop].filter(x => !sujets.has(x))) };
  return { decor: [...decor].map(i => occluders[i].name || 'décor'), acteurs: [...retraits.acteurs] };
}
// juste avant de dessiner : applique les retraits du plan (ou, sans préparation, ceux de l'instant)
export function poserRetraits() {
  let d = retraits?.decor; if (!d) { d = new Set(); decorQuiGene(d); }
  occluders.forEach((o, i) => { o.visible = keep.has(o) || !d.has(i); });
  if (retraits) for (const k of retraits.acteurs) if (actors[k]) actors[k].root.visible = false;
  if (amb && ambAt) updateParticles(ambAt.t, ambAt.focus);
}

// ---------- incrustations 2D ----------
export function screenOf(obj, dy = 0) { const p = new THREE.Vector3(); obj.getWorldPosition(p); p.y += dy; p.project(camera); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, vis: p.z < 1 }; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function balloonIcon(g, x, y, s) { g.fillStyle = '#ff5a5f'; g.beginPath(); g.ellipse(x, y, s * .42, s * .5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + s * .5); g.quadraticCurveTo(x - s * .15, y + s * .75, x + s * .05, y + s * .95); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x - s * .14, y - s * .18, s * .09, s * .14, -.4, 0, 7); g.fill(); }
export function nameTag(c, label, count) {
  if (c.root && !c.root.visible) return;            // personnage retiré du plan (ou pas posé)
  const s = screenOf(c.tagAnchor); if (!s.vis) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2; ctx.fillStyle = '#fff';
  ctx.font = '700 42px "Bricolage Grotesque"'; ctx.fillText(label, s.x, s.y - (count !== undefined ? 34 : 0));
  if (count !== undefined) {
    const txt = String(count); ctx.font = '800 34px "Bricolage Grotesque"'; const w = ctx.measureText(txt).width + 60;
    ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(20,20,28,.55)'; rr(ctx, s.x - w / 2, s.y + 2, w, 46, 23); ctx.fill();
    balloonIcon(ctx, s.x - w / 2 + 24, s.y + 20, 30); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(txt, s.x - w / 2 + 44, s.y + 26);
  }
  ctx.restore();
}
export function bubble(c, text, p = 1, side = 1) {
  if (c.root && !c.root.visible) return;
  const s = screenOf(c.tagAnchor, 0.2); if (!s.vis) return; const k = backOut(p); if (k <= 0) return;
  ctx.save(); ctx.font = '800 40px "Bricolage Grotesque"'; const w = ctx.measureText(text).width + 50, h = 70;
  let x = s.x + side * 40 - (side < 0 ? w : 0), y = s.y - 120; x = clamp(x, 130, W - 210 - w);
  ctx.translate(s.x, s.y - 50); ctx.scale(k, k); ctx.translate(-s.x, -(s.y - 50));
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4; ctx.fillStyle = '#fff'; rr(ctx, x, y, w, h, 30); ctx.fill();
  ctx.beginPath(); ctx.moveTo(clamp(s.x, x + 30, x + w - 30) - 14, y + h - 2); ctx.lineTo(s.x, s.y - 40); ctx.lineTo(clamp(s.x, x + 30, x + w - 30) + 14, y + h - 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = '#16161c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + w / 2, y + h / 2 + 2); ctx.restore();
}
export function bang(c, p, dy = 1.2) {
  if (c.root && !c.root.visible) return;
  const s = screenOf(c.tagAnchor, dy); if (!s.vis || p <= 0) return; const k = backOut(p * 2.5);
  ctx.save(); ctx.translate(s.x, s.y - 30); ctx.scale(k, k); ctx.font = '900 110px "Archivo Black"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 14; ctx.strokeStyle = '#1a1a1a'; ctx.strokeText('!', 0, 0); ctx.fillStyle = '#ffd21f'; ctx.fillText('!', 0, 0); ctx.restore();
}
export const SOUS_TITRE = '#ffe23d';
export function caption(word, p, couleur = SOUS_TITRE) {
  if (!word) return; const k = 0.82 + 0.18 * backOut(clamp(p * 4));
  ctx.save(); ctx.translate(W / 2, 1180); ctx.scale(k, k); let size = 92; ctx.font = `${size}px "Archivo Black"`;
  while (ctx.measureText(word).width > 660) { size -= 4; ctx.font = `${size}px "Archivo Black"`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.lineWidth = 20; ctx.strokeStyle = '#111'; ctx.strokeText(word, 0, 0);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.fillStyle = couleur; ctx.fillText(word, 0, 0); ctx.restore();
}

// ---------- « abonne-toi » (19/11, demandé par Abder pour toutes les vidéos) ----------
// Vers le milieu de la vidéo, 2,2 s : un bouton « + S'abonner » apparaît en haut, une flèche de souris vient cliquer dessus, il devient
// « ✓ Abonné », puis tout disparaît. lt = secondes depuis l'apparition. Le moment est choisi par video.py (timings.json « abonne »).
export const ABONNE_DUREE = 2.2, ABONNE_CLIC = 1.0;
function fleche(g, x, y, k) {                          // la flèche de souris, pointe en (x, y)
  g.save(); g.translate(x, y); g.scale(k, k); g.beginPath();
  g.moveTo(0, 0); g.lineTo(0, 62); g.lineTo(15, 48); g.lineTo(27, 74); g.lineTo(39, 69); g.lineTo(27, 43); g.lineTo(47, 43); g.closePath();
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 12; g.shadowOffsetY = 4; g.fillStyle = '#ffffff'; g.fill();
  g.shadowBlur = 0; g.shadowOffsetY = 0; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#111'; g.stroke(); g.restore();
}
export function abonnement(lt) {
  if (lt < 0 || lt > ABONNE_DUREE) return;
  const g = ctx, cx = W / 2, cy = 400, fait = lt >= ABONNE_CLIC + .12;
  const entree = backOut(clamp(lt / .3)), sortie = 1 - easeOut(clamp((lt - (ABONNE_DUREE - .3)) / .3));
  const appui = lt >= ABONNE_CLIC && lt < ABONNE_CLIC + .14 ? .9 : 1, k = entree * sortie * appui;
  if (k <= 0) return;
  g.save(); g.globalAlpha = clamp(sortie * 1.5); g.translate(cx, cy); g.scale(k * 1.25, k * 1.25);   // ×1,25 : bien lisible sur téléphone
  const w = fait ? 330 : 400, h = 112;
  g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 22; g.shadowOffsetY = 8;
  g.fillStyle = fait ? '#2b2d36' : '#ff2d55'; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-w / 2 + 58, 0, 34, 0, Math.PI * 2); g.fill();     // rond avec + ou ✓
  g.strokeStyle = fait ? '#2b2d36' : '#ff2d55'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
  if (fait) { g.moveTo(-w / 2 + 43, 1); g.lineTo(-w / 2 + 54, 13); g.lineTo(-w / 2 + 74, -11); }
  else { g.moveTo(-w / 2 + 58, -16); g.lineTo(-w / 2 + 58, 16); g.moveTo(-w / 2 + 42, 0); g.lineTo(-w / 2 + 74, 0); }
  g.stroke();
  g.fillStyle = '#ffffff'; g.font = '800 50px "Bricolage Grotesque"'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(fait ? 'Abonné' : "S'abonner", -w / 2 + 108, 3);
  if (lt >= ABONNE_CLIC && lt < ABONNE_CLIC + .5) {      // l'onde du clic
    const r = easeOut((lt - ABONNE_CLIC) / .5); g.globalAlpha = (1 - r) * .7; g.strokeStyle = '#ffffff'; g.lineWidth = 8;
    rr(g, -w / 2 - 30 * r, -h / 2 - 30 * r, w + 60 * r, h + 60 * r, h / 2 + 30 * r); g.stroke();
  }
  g.restore();
  // la souris arrive d'en bas à droite, clique au milieu du bouton, puis repart
  const va = easeOut(clamp((lt - .15) / (ABONNE_CLIC - .15))), part = ease(clamp((lt - ABONNE_CLIC - .45) / .5));
  const x = lerp(lerp(cx + 400, cx + 50, va), cx + 360, part), y = lerp(lerp(cy + 440, cy + 15, va), cy + 400, part);
  g.save(); g.globalAlpha = clamp(sortie * 1.5) * clamp(lt / .2); fleche(g, x, y, lt >= ABONNE_CLIC && lt < ABONNE_CLIC + .14 ? 1.4 : 1.6); g.restore();
}

// ---------- montage ----------
// themeIn : script.theme de la vidéo (nom ou {base, ...surcharges}) ; presets : contenu de themes.json
export function buildWorld(themeIn, presets) {
  if (!presets?.classique) throw new Error('themes.json introuvable ou sans thème « classique »');
  theme = resolveTheme(presets, themeIn);
  glassMats = theme.glow.map(c => new THREE.MeshStandardMaterial({ color: theme.glass, roughness: .15, metalness: .1, emissive: c, emissiveIntensity: 0 }));
  lampMat = new THREE.MeshStandardMaterial({ color: theme.light, emissive: theme.lightGlow, emissiveIntensity: 0 });
  leaves.material.color.set(theme.windBits);
  if (theme.particles) makeParticles(theme.particles);
  // lumière de face portée par la caméra (19/11) : les visages filmés ne sont jamais dans l'ombre, les couleurs restent franches
  const face = new THREE.DirectionalLight('#fff6ec', theme.faceLight ?? .75); face.position.set(8, 10, 2); face.target.position.set(0, 0, -20);
  camera.add(face, face.target); scene.add(camera);
  if (theme.fill) {                                // décors sombres : lumière d'appoint portée par la caméra, pour les visages proches
    const fill = new THREE.PointLight(theme.fillColor || '#ffffff', theme.fill, 45, 1.2); fill.position.set(0, 1, 0); camera.add(fill); scene.add(camera);
  }
  buildTown(); setMood('day');
  return theme;
}
export function hideAll() { keep.clear(); for (const k in actors) actors[k].root.visible = false; }
// ---------- qualité ----------
// Mode haute qualité (qualite.js, ?hq=1) : il remplace le rendu par sa chaîne d'effets, rend en plus grand (sur-échantillonnage, réduit ici)
// et peut ajuster les couleurs. Sans lui, le rendu reste exactement celui d'origine.
let renderFn = null, superSample = 1, colorGrade = '', hemiK = 1;
export function setQuality({ render, ss = 1, grade = '', hemi = 1 }) {
  renderFn = render; superSample = ss; colorGrade = grade; hemiK = hemi;
  renderer.setSize(W * ss, H * ss, false); ctx.imageSmoothingQuality = 'high';
}
export function compose(drawOverlay) {
  poserRetraits();
  if (renderFn) renderFn(); else renderer.render(scene, camera);
  ctx.clearRect(0, 0, W, H);
  if (superSample === 1 && !colorGrade) ctx.drawImage(glc, 0, 0);
  else { ctx.filter = colorGrade || 'none'; ctx.drawImage(glc, 0, 0, W, H); ctx.filter = 'none'; }
  // vignette légère
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawOverlay && drawOverlay(ctx);
}
export { ctx };
