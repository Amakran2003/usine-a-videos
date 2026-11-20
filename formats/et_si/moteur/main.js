// Moteur du format « Et si… » : papier découpé marocain, animé image par image (12 poses par seconde, comme à la main).
// Une scène dessinée par phrase de l'épisode, les sous-titres en français, et sous chaque chiffre le tampon de sa source.
// ?ep=<episode.json>&tm=<timings.json> ; render : window.renderAt(t) -> JPEG.
const W = 1080, H = 1920;
const C = { papier: '#EFE4CF', papier2: '#E6D7BC', encre: '#1E1B16', rouge: '#C1272D', vert: '#0F6B4C', safran: '#E8A33D',
            terre: '#C2623A', phos: '#D9C9A0', bleu: '#2C4A8A', blanc: '#FBF7EE', ombre: 'rgba(30,27,22,.28)' };
const POLICE_CHIFFRE = '"Archivo Black"', POLICE = '"Bricolage Grotesque"';
const q = new URLSearchParams(location.search);
const EP = await (await fetch(q.get('ep'))).json(), TM = await (await fetch(q.get('tm'))).json();
const CARTES = await (await fetch('/formats/et_si/moteur/cartes.json')).json();
await document.fonts.load(`80px ${POLICE_CHIFFRE}`); await document.fonts.load(`800 40px ${POLICE}`);
const out = document.getElementById('out'), g = out.getContext('2d');

// ---------- outils ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const backOut = t => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function rng(s) { s = (s >>> 0) || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917), (s ^= s >>> 16) >>> 0) / 4294967296); }
let POSE = 0;                                               // la pose en cours (12 par seconde) : tout « tremble » un peu, comme dessiné à la main
const tremble = (k, a = 2.2) => { const r = rng(POSE * 7919 + k * 104729); return (r() - .5) * 2 * a; };
// une forme en papier découpé : ombre décalée, papier, petit tremblement
function papier(k, dessin, couleur, { ombre = [9, 11], trait = null } = {}) {
  g.save(); g.translate(tremble(k), tremble(k + 1)); g.rotate(tremble(k + 2, .004));
  g.save(); g.translate(...ombre); g.fillStyle = C.ombre; dessin(); g.fill(); g.restore();
  g.fillStyle = couleur; dessin(); g.fill(); if (trait) { g.strokeStyle = trait; g.lineWidth = 3; g.stroke(); }
  g.restore();
}
function rect(x, y, w, h, r = 10) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function texte(s, x, y, taille, { police = POLICE, poids = 800, couleur = C.encre, align = 'center', max = 920, rot = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = couleur;
  let t = taille; g.font = `${poids} ${t}px ${police}`; while (g.measureText(s).width > max && t > 14) { t -= 2; g.font = `${poids} ${t}px ${police}`; }
  g.fillText(s, 0, 0); g.restore(); return t;
}
function lignes(s, max, taille, poids = 800) {                // coupe un texte en lignes qui tiennent dans max
  g.font = `${poids} ${taille}px ${POLICE}`; const L = []; let cur = '';
  for (const m of s.split(' ')) { const t = cur ? cur + ' ' + m : m; if (g.measureText(t).width > max && cur) { L.push(cur); cur = m; } else cur = t; }
  if (cur) L.push(cur); return L;
}
// le grain du papier : trois feuilles qui alternent avec les poses
const GRAINS = [0, 1, 2].map(i => {
  const c = document.createElement('canvas'); c.width = W / 2; c.height = H / 2; const x = c.getContext('2d'), d = x.createImageData(W / 2, H / 2), r = rng(91 + i);
  for (let k = 0; k < d.data.length; k += 4) { const v = 128 + (r() - .5) * 70; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 34; }
  x.putImageData(d, 0, 0); return c;
});
function fond() {
  g.fillStyle = C.papier; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = .55; const r = rng(5);                       // fibres
  for (let i = 0; i < 70; i++) { g.strokeStyle = r() > .5 ? C.papier2 : '#F6EEDD'; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * W, y = r() * H; g.moveTo(x, y); g.lineTo(x + (r() - .5) * 90, y + (r() - .5) * 30); g.stroke(); }
  g.restore();
  zellige(80, 1700, .1); zellige(1000, 300, .08);
}
function zellige(cx, cy, a) {                                              // étoile à huit branches, en filigrane
  g.save(); g.globalAlpha = a; g.translate(cx, cy); g.strokeStyle = C.vert; g.lineWidth = 6;
  for (let k = 0; k < 2; k++) { g.save(); g.rotate(k * Math.PI / 4); g.strokeRect(-90, -90, 180, 180); g.restore(); }
  g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke(); g.restore();
}
function grain() { g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(GRAINS[POSE % 3], 0, 0, W, H); g.restore(); }

// ---------- formes ----------
function carte(nom, cx, cy, taille, couleur, k = 3) {                    // taille = le plus grand côté de la carte, en pixels
  const c = CARTES[nom], bw = c.ratio >= 1 ? 1 : c.ratio, bh = c.ratio >= 1 ? 1 / c.ratio : 1;
  const dessin = () => { g.beginPath(); for (const a of c.anneaux) { a.forEach(([x, y], i) => { const X = cx + (x - bw / 2) * taille, Y = cy + (y - bh / 2) * taille; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); } };
  papier(k, dessin, couleur);
}
function tas(cx, cy, n, r0, couleurs, k = 9, p = 1) {                     // un tas de cailloux (phosphate) qui se remplit avec p
  const r = rng(k * 31); const m = Math.round(n * clamp(p));
  for (let i = 0; i < m; i++) {
    const rang = Math.floor(Math.sqrt(i * 2)), x = cx + (r() - .5) * (r0 * 2 - rang * 34), y = cy - rang * 22 - r() * 10, rr = 16 + r() * 14;
    papier(k + i, () => { g.beginPath(); g.ellipse(x, y, rr * 1.3, rr, r() * 3, 0, 7); }, couleurs[i % couleurs.length], { ombre: [4, 5] });
  }
}
function billet(x, y, rot, k) {
  g.save(); g.translate(x, y); g.rotate(rot);
  papier(k, () => rect(-130, -62, 260, 124, 8), '#7FA88A');
  g.strokeStyle = C.vert; g.lineWidth = 4; g.strokeRect(-115, -48, 230, 96); texte('DH', 0, 2, 54, { police: POLICE_CHIFFRE, couleur: C.vert });
  g.restore();
}
function personne(x, y, s, couleur, k) {
  papier(k, () => { g.beginPath(); g.arc(x, y - s * .62, s * .26, 0, 7); g.roundRect(x - s * .3, y - s * .32, s * .6, s * .62, s * .14); }, couleur, { ombre: [3, 4] });
}
function tampon(s, x, y, rot, couleur = C.rouge, taille = 64) {            // tampon encreur
  g.save(); g.translate(x + tremble(77), y + tremble(78)); g.rotate(rot); g.font = `${taille}px ${POLICE_CHIFFRE}`;
  const w = g.measureText(s).width + 50; g.strokeStyle = couleur; g.lineWidth = 7; g.globalAlpha = .9; g.strokeRect(-w / 2, -taille * .75, w, taille * 1.5);
  g.fillStyle = couleur; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 4); g.restore();
}
// un nombre qui monte (garde les espaces et le format) ; les textes non numériques arrivent d'un coup de tampon
function nombreAnime(v, p) {
  const chiffres = String(v).replace(/[^\d]/g, ''); if (!chiffres || /[A-Z]/.test(v)) return v;
  const n = Math.round(Number(chiffres) * ease(clamp(p / .8))), s = String(n).padStart(1, '0');
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + String(v).replace(/^[\d\s]+/, '').replace(/^/, '');
}

// ---------- scènes (p = 0..1 dans la phrase, d = secondes depuis son début) ----------
const Y0 = 720;                                                            // centre de la zone d'image
const SCENES = {
  carte_maroc(ph, p, d) { carte('maroc', 540, Y0 - 30, 700, C.rouge); tas(600, Y0 - 40, 26, 110, [C.phos, '#CDBB8C', '#E3D5AE'], 40, d / 2.5); texte('MAROC', 540, Y0 + 390, 64, { police: POLICE_CHIFFRE, couleur: C.encre }); },
  nombre(ph, p, d) {
    papier(5, () => rect(80, Y0 - 230, 920, 420, 18), C.blanc);
    const v = nombreAnime(ph.valeur, d); const s = String(v);
    texte(s, 540, Y0 - 50, s.length > 12 ? 92 : 140, { police: POLICE_CHIFFRE, couleur: C.rouge, max: 860, rot: tremble(3, .004) });
    texte(ph.unite || '', 540, Y0 + 100, 52, { couleur: C.encre, max: 840 });
  },
  pourcentage(ph, p, d) {
    const n = ph.valeur, cote = 62, x0 = 540 - 5 * cote - 4, y0 = Y0 - 350;
    for (let i = 0; i < 100; i++) { const on = i < n * clamp(d / 1.6); const x = x0 + (i % 10) * (cote + 1), y = y0 + Math.floor(i / 10) * (cote + 1);
      papier(200 + i, () => rect(x, y, cote - 8, cote - 8, 6), on ? C.rouge : C.phos, { ombre: [3, 4] }); }
    texte(`${Math.round(n * clamp(d / 1.6))} %`, 540, Y0 + 350, 140, { police: POLICE_CHIFFRE, couleur: C.rouge });
    texte('des réserves mondiales', 540, Y0 + 450, 46);
  },
  engrais(ph, p, d) {
    papier(11, () => { g.beginPath(); g.moveTo(330, Y0 - 250); g.lineTo(750, Y0 - 250); g.lineTo(790, Y0 + 260); g.lineTo(290, Y0 + 260); g.closePath(); }, C.safran);
    texte('ENGRAIS', 540, Y0 - 40, 96, { police: POLICE_CHIFFRE, couleur: C.encre, rot: -.03 });
    texte('fait avec du phosphate marocain', 540, Y0 + 60, 36, { couleur: C.encre, max: 420 });
    for (let i = 0; i < 6; i++) { const h = 90 + 60 * clamp(d / 2 - i * .15), x = 160 + i * 150 + (i > 2 ? 60 : 0);
      if (i === 2 || i === 3) continue;
      papier(300 + i, () => { g.beginPath(); g.ellipse(x, Y0 + 380 - h, 26, 58, -.4, 0, 7); g.ellipse(x + 30, Y0 + 360 - h, 22, 50, .5, 0, 7); g.rect(x - 4, Y0 + 380 - h, 8, h); }, C.vert, { ombre: [4, 5] }); }
  },
  billets(ph, p, d) {
    const n = Math.round(22 * clamp(d / 3)); for (let i = 0; i < n; i++) billet(380 + (i % 3) * 160, Y0 + 260 - Math.floor(i / 3) * 52, (i % 5 - 2) * .05, 400 + i);
    papier(6, () => rect(90, Y0 - 330, 900, 170, 16), C.blanc);
    texte(nombreAnime(ph.valeur, d) + ' DH', 540, Y0 - 245, 84, { police: POLICE_CHIFFRE, couleur: C.vert, max: 860 });
  },
  bascule(ph, p, d) {
    const a = ease(d / 1.2);
    for (let i = 0; i < 12; i++) billet(260 + (i % 2) * 90, Y0 + 120 - Math.floor(i / 2) * 50, 0, 500 + i);
    papier(7, () => rect(660, Y0 + 60, 230, 150, 10), C.blanc); texte('ta paie', 775, Y0 + 135, 44, { max: 200 });
    g.save(); g.translate(540, Y0 - 160); g.rotate(-.12 + a * .24); papier(8, () => rect(-380, -14, 760, 28, 8), C.encre); g.restore();
    papier(9, () => { g.beginPath(); g.moveTo(540, Y0 - 150); g.lineTo(500, Y0 - 60); g.lineTo(580, Y0 - 60); g.closePath(); }, C.terre);
  },
  fiche_paie(ph, p, d) {
    papier(12, () => rect(170, Y0 - 330, 740, 640, 14), C.blanc);
    texte('BULLETIN DE PAIE', 540, Y0 - 260, 44, { police: POLICE_CHIFFRE }); g.fillStyle = C.papier2;
    for (let i = 0; i < 5; i++) g.fillRect(230, Y0 - 190 + i * 52, 620 - (i % 2) * 140, 14);
    texte('SALAIRE NET / MOIS', 540, Y0 + 110, 38);
    const k = backOut(clamp((d - .3) / .45)); if (k > 0) { g.save(); g.translate(540, Y0 + 210); g.scale(k, k); tampon(`${ph.valeur} DH`, 0, 0, -.06, C.rouge, 96); g.restore(); }
  },
  barres(ph, p, d) {
    const max = Math.max(ph.moyenne, ph.mediane), hmax = 560, base = Y0 + 300;
    [['moyenne', ph.moyenne, C.vert, 330], ['médiane', ph.mediane, C.rouge, 750]].forEach(([nom, v, c, x], i) => {
      const h = hmax * v / max * ease(clamp(d / 1.4 - i * .25));
      papier(600 + i, () => rect(x - 110, base - h, 220, h, 8), c);
      texte(`${v.toLocaleString('fr-FR').replace(/ /g, ' ')} DH`, x, base - h - 50, 56, { police: POLICE_CHIFFRE, couleur: c, max: 300 });
      texte(nom, x, base + 50, 46);
    });
  },
  foule(ph, p, d) {
    const n = ph.valeur, s = 58;
    for (let i = 0; i < 100; i++) { const on = i < n * clamp(d / 1.5); personne(162 + (i % 10) * 84, Y0 - 270 + Math.floor(i / 10) * 60, s, on ? C.rouge : C.phos, 700 + i); }
    texte(`${Math.round(n * clamp(d / 1.5))} %`, 540, Y0 + 390, 120, { police: POLICE_CHIFFRE, couleur: C.rouge });
    texte('gagnent moins de 4 000 DH par mois', 540, Y0 + 480, 44);
  },
  calcul_titre(ph, p, d) {
    papier(13, () => rect(120, Y0 - 300, 840, 600, 14), C.blanc); g.strokeStyle = 'rgba(44,74,138,.25)'; g.lineWidth = 3;
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(140, Y0 - 230 + i * 64); g.lineTo(940, Y0 - 230 + i * 64); g.stroke(); }
    (ph.operation || []).forEach((l, i) => { if (d > .35 * i) texte(l, 540, Y0 - 150 + i * 150, i === 2 ? 120 : 64, { police: POLICE_CHIFFRE, couleur: i === 2 ? C.rouge : C.bleu, rot: tremble(20 + i, .01) }); });
  },
  partage(ph, p, d) {
    const a = ease(d / 4);
    tas(540, Y0 - 200, Math.round(30 * (1 - .7 * a)), 170, [C.vert, '#7FA88A'], 50, 1);
    for (let i = 0; i < 40; i++) { const x = 140 + (i % 10) * 89, y = Y0 + 40 + Math.floor(i / 10) * 80; personne(x, y, 70, C.terre, 800 + i);
      if (a > i / 40) papier(850 + i, () => rect(x - 18, y - 120, 36, 22, 4), '#7FA88A', { ombre: [2, 3] }); }
    texte('4 220 000 salariés', 540, Y0 + 390, 52, { police: POLICE_CHIFFRE, couleur: C.terre });
  },
  nuance(ph, p, d) {
    g.save(); g.translate(540, Y0); g.rotate(-.05);
    papier(14, () => rect(-360, -300, 720, 600, 6), '#F5D76E'); g.restore();
    texte("Chiffre d'affaires", 540, Y0 - 150, 64, { police: POLICE_CHIFFRE, rot: -.05 });
    texte('≠', 540, Y0 - 30, 120, { police: POLICE_CHIFFRE, couleur: C.rouge, rot: -.05 });
    texte('bénéfice', 540, Y0 + 90, 64, { police: POLICE_CHIFFRE, rot: -.05 });
  },
  carte_norvege(ph, p, d) { carte('norvege', 540, Y0 - 40, 760, C.bleu, 21); texte('NORVÈGE', 540, Y0 + 390, 64, { police: POLICE_CHIFFRE }); },
  coffre(ph, p, d) {
    papier(15, () => rect(250, Y0 - 120, 580, 470, 24), '#5B6B7A'); papier(16, () => { g.beginPath(); g.arc(540, Y0 + 115, 110, 0, 7); }, '#3F4B57');
    g.strokeStyle = C.safran; g.lineWidth = 10; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 7 + d; g.moveTo(540, Y0 + 115); g.lineTo(540 + Math.cos(a) * 90, Y0 + 115 + Math.sin(a) * 90); } g.stroke();
    papier(17, () => rect(90, Y0 - 380, 900, 200, 16), C.blanc);
    texte(String(ph.valeur), 540, Y0 - 310, 78, { police: POLICE_CHIFFRE, couleur: C.bleu, max: 860 }); texte(ph.unite || '', 540, Y0 - 225, 44);
    texte('fonds souverain de la Norvège', 540, Y0 + 400, 44);
  },
  question(ph, p, d) {
    carte('maroc', 400, Y0 - 60, 520, C.rouge, 30);
    papier(18, () => rect(620, Y0 + 40, 300, 240, 12), C.blanc); texte('ta paie', 770, Y0 + 100, 44, { max: 260 });
    texte('?', 770, Y0 + 200, 130, { police: POLICE_CHIFFRE, couleur: C.rouge, rot: tremble(31, .05) });
  },
  fin(ph, p, d) {
    tampon('ET SI…', 540, Y0 - 250, -.05, C.rouge, 120);
    lignes('Épisode 2 : comment des pays sont devenus riches grâce à leurs ressources', 820, 52).forEach((l, i) => texte(l, 540, Y0 - 40 + i * 70, 52));
  },
};

// ---------- l'épisode dans le temps ----------
const PH = EP.phrases.map((ph, i) => ({ ...ph, debut: TM.phrases[i].debut, fin: TM.phrases[i].fin }));
const phraseA = t => { let k = 0; for (let i = 0; i < PH.length; i++) if (t >= PH[i].debut - .05) k = i; return k; };
const ABONNE = PH.find(x => x.debut >= TM.duree * .45)?.debut ?? null;   // « s'abonner » vers le milieu (comme « Dans cette ville »)
function sousTitre(ph, t) {                                               // la traduction française, par morceaux de quelques mots
  const mots = ph.fr.replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').split(' ');   // un nombre (23 000) ne se coupe pas
  const n = Math.max(1, Math.ceil(mots.length / 6)), dur = Math.max(.3, ph.fin - ph.debut);
  const i = clamp(Math.floor((t - ph.debut) / dur * n), 0, n - 1), morceau = mots.slice(Math.round(i * mots.length / n), Math.round((i + 1) * mots.length / n)).join(' ');
  const L = lignes(morceau, 900, 56); const y0 = 1270 - (L.length - 1) * 34;
  L.forEach((l, k) => { g.font = `800 56px ${POLICE}`; const w = g.measureText(l).width + 44;
    papier(950 + k, () => rect(540 - w / 2, y0 + k * 70 - 34, w, 68, 6), C.encre, { ombre: [5, 6] }); texte(l, 540, y0 + k * 70 + 2, 56, { couleur: C.blanc, max: 900 }); });
}
function source(ph) {                                                      // le tampon de la source, sous l'image
  const s = ph.source && EP.sources[ph.source]; if (!s) return;
  const L = lignes('SOURCE · ' + s.court, 820, 30, 700);
  g.save(); g.translate(540, 1425); g.rotate(-.012); const h = L.length * 38 + 22;
  g.strokeStyle = C.rouge; g.lineWidth = 4; g.globalAlpha = .85; g.strokeRect(-450, -24, 900, h);
  L.forEach((l, k) => texte(l, 0, k * 38 + 6, 30, { poids: 700, couleur: C.rouge, max: 860 })); g.restore();
}
function entete() { tampon('ET SI…', 190, 285, -.04, C.rouge, 50); texte(EP.pays === 'maroc' ? 'MAROC' : '', 900, 285, 38, { poids: 800, couleur: C.vert }); }
function abonne(t) {                                                       // bouton papier + main qui clique, 2,2 s
  if (ABONNE == null) return; const l = t - ABONNE; if (l < 0 || l > 2.2) return;
  const k = backOut(clamp(l / .3)) * (1 - ease(clamp((l - 1.9) / .3))), fait = l > 1.12; if (k <= 0) return;
  g.save(); g.translate(540, 470); g.scale(k, k); papier(990, () => rect(-230, -60, 460, 120, 60), fait ? C.encre : C.rouge);
  texte(fait ? '✓ Abonné' : "+ S'abonner", 0, 2, 52, { couleur: C.blanc, max: 400 }); g.restore();
  const v = ease(clamp(l / 1)), x = 540 + 360 * (1 - v) + 40, y = 470 + 400 * (1 - v) + 20;
  g.save(); g.translate(x, y); g.rotate(-.5); papier(991, () => { g.beginPath(); g.roundRect(-22, -10, 44, 90, 20); g.roundRect(-22, -60, 22, 70, 11); }, C.safran); g.restore();
}
window.info = { duree: TM.duree, phrases: PH.length };
window.renderAt = (t) => {
  POSE = Math.floor(t * 12); const i = phraseA(t), ph = PH[i], d = t - ph.debut, p = clamp(d / Math.max(.3, ph.fin - ph.debut));
  fond(); entete();
  const e = ease(clamp(d / .28));                                          // la scène arrive comme une feuille posée
  g.save(); g.translate(540, Y0); g.scale(1.05 - .05 * e, 1.05 - .05 * e); g.translate(-540, -Y0 + 40 * (1 - e)); g.globalAlpha = .4 + .6 * e;
  (SCENES[ph.scene] || SCENES.nombre)(ph, p, d); g.restore();
  sousTitre(ph, t); source(ph); abonne(t); grain();
  return out.toDataURL('image/jpeg', .9);
};
window.ready = true;
