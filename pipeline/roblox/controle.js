// Contrôle automatique des plans (render3d.js --controle) : rejoue la vidéo sans la dessiner en couleurs et repère ce qui gâche l'image.
// À chaque instant contrôlé, une petite image « d'identifiants » (90x160) dit quel objet occupe chaque pixel, ce qui donne :
// - bouché   : un objet ou un personnage tout près de la caméra couvre une grande part de l'image (un dos, un mur, un tronc) ;
// - caché    : le centre de l'image (ce que la caméra vise) est masqué par quelque chose de plus proche ;
// - vide     : la caméra vise le ciel ;
// - traverse : deux personnages l'un dans l'autre, ou un personnage dans un mur, un arbre, un accessoire ;
// - coupé    : le personnage filmé (ou un grand corps au premier plan) a la tête hors de l'image ;
// - visage   : le visage du personnage filmé est caché par quelqu'un ou quelque chose devant lui ;
// - zone     : son visage est sous le sous-titre ou dans une zone que l'interface de TikTok recouvre.
// Les personnages et le décor retirés par la triche de tournage (world.js) sont signalés aussi : mieux vaut placer la caméra autrement.
const LW = 90, LH = 160;                              // taille de l'image d'identifiants
const SEUIL_BOUCHE = 0.15, SEUIL_CACHE = 0.5, SEUIL_VIDE_CENTRE = 0.8, SEUIL_VIDE = 0.6;
const PLAT = 0.6;                                    // plus bas que ça (routes, pistes, tapis), ou sous le sol (île) : ni obstacle ni mur

export function creer(WD) {
  const T = WD.THREE, _inv = new T.Matrix4(), cible = new T.WebGLRenderTarget(LW, LH), px = new Uint8Array(LW * LH * 4);
  const idMats = new Map(), _b = new T.Box3(), _c = new T.Box3();

  // « propriétaire » d'un objet : personnage, élément du décor (enfant de town) ou accessoire (enfant de la scène)
  const nomActeur = new Map(Object.entries(WD.actors).map(([k, c]) => [c.root, k]));
  function proprio(o) {
    let x = o; while (x.parent && x.parent !== WD.scene && x.parent !== WD.town && !nomActeur.has(x)) x = x.parent;
    return x;
  }
  const pos = o => { o.getWorldPosition(_v); return `(${Math.round(_v.x)}, ${Math.round(_v.z)})`; };
  const _v = new T.Vector3();
  function nom(o) {
    if (nomActeur.has(o)) return `« ${nomActeur.get(o)} »`;
    const genre = o.parent === WD.town ? (o.name || 'élément du décor') : (o.name || 'accessoire');
    return `${genre} en ${pos(o)}`;
  }

  // image d'identifiants : chaque propriétaire visible reçoit une couleur unique ; 0 = ciel
  function identifiants() {
    const ids = [], caches = [], instColors = [];
    WD.scene.traverseVisible(o => {
      if (!o.isMesh && !o.isLine && !o.isPoints && !o.isSprite) return;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!o.isMesh || (m && (m.transparent || m.isShaderMaterial)) || (o.isInstancedMesh && !nomActeur.has(proprio(o)))) { caches.push(o); return; }   // ciel, textes, particules
      const p = proprio(o); let k = ids.indexOf(p); if (k < 0) { ids.push(p); k = ids.length - 1; }
      if (!idMats.has(k + 1)) { const n = k + 1, c = new T.Color().setRGB((n & 255) / 255, ((n >> 8) & 255) / 255, 0, T.LinearSRGBColorSpace); idMats.set(n, new T.MeshBasicMaterial({ color: c, fog: false, toneMapped: false })); }
      o.userData._mat = o.material; o.material = idMats.get(k + 1);
      if (o.isInstancedMesh && o.instanceColor) { instColors.push([o, o.instanceColor]); o.instanceColor = null; }
    });
    for (const o of caches) o.visible = false;
    const r = WD.renderer, fond = r.getClearColor(new T.Color()), a = r.getClearAlpha(), auto = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false; r.setClearColor(0x000000, 1); r.setRenderTarget(cible); r.clear(); r.render(WD.scene, WD.camera);
    r.readRenderTargetPixels(cible, 0, 0, LW, LH, px); r.setRenderTarget(null); r.setClearColor(fond, a); r.shadowMap.autoUpdate = auto;
    for (const o of caches) o.visible = true;
    WD.scene.traverse(o => { if (o.userData._mat) { o.material = o.userData._mat; delete o.userData._mat; } });
    for (const [o, ic] of instColors) o.instanceColor = ic;
    return ids;
  }

  // ce que contient l'image : part de chaque propriétaire, part du ciel, et la même chose au centre (ce qu'on vise)
  function lire(ids) {
    const part = new Map(), centre = new Map(); let ciel = 0, cielC = 0, nC = 0;
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const i = (y * LW + x) * 4, n = px[i] + (px[i + 1] << 8), o = n ? ids[n - 1] : null;
      const auCentre = Math.abs(x - LW / 2) < LW * .12 && Math.abs(y - LH / 2) < LH * .07; if (auCentre) nC++;
      if (!o) { ciel++; if (auCentre) cielC++; continue; }
      part.set(o, (part.get(o) || 0) + 1); if (auCentre) centre.set(o, (centre.get(o) || 0) + 1);
    }
    const N = LW * LH; for (const [o, v] of part) part.set(o, v / N); for (const [o, v] of centre) centre.set(o, v / nC);
    return { part, centre, ciel: ciel / N, cielC: cielC / nC };
  }

  // boîtes du décor fixe (enfants de town) calculées une fois ; accessoires et personnages à chaque instant
  const fixes = new Map();
  const boite = (o, b) => o.parent === WD.town ? b.copy(fixes.get(o) || fixes.set(o, new T.Box3().setFromObject(o)).get(o)) : b.setFromObject(o);
  const distance = o => nomActeur.has(o) ? WD.distanceCorps(WD.actors[nomActeur.get(o)]) : boite(o, _b).distanceToPoint(WD.camera.position);
  const plat = o => { boite(o, _b); return _b.isEmpty() || _b.max.y - _b.min.y < PLAT || _b.max.y < PLAT; };
  const sujet = o => nomActeur.has(o) ? WD.estSujet(WD.actors[nomActeur.get(o)]) : boite(o, _b).distanceToPoint(WD.lastLook) < 1.5;

  // personnages qui traversent : l'un dans l'autre, ou le buste dans un objet (au-dessus des hanches : s'asseoir sur un banc, marcher sur une piste, c'est normal)
  function traversees(vus) {
    const res = [], acteurs = [...vus].filter(o => nomActeur.has(o));
    // l'un dans l'autre : la tête, le buste ou le bassin de l'un dans le buste, la tête ou les jambes de l'autre (penché ou à genoux compris)
    const corps = r => { const c = WD.actors[nomActeur.get(r)]; return [c.torso, c.head.children[0], c.legL.children[0], c.legR.children[0]].filter(Boolean); };
    const points = r => { const c = WD.actors[nomActeur.get(r)]; r.updateMatrixWorld(true); return [c.head.localToWorld(new T.Vector3(0, .68, 0)), c.torso.localToWorld(new T.Vector3(0, .5, 0)), c.torso.localToWorld(new T.Vector3(0, -.7, 0))]; };
    const dedans = (pt, m) => { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const lb = m.geometry.boundingBox; _v.copy(pt).applyMatrix4(_inv.copy(m.matrixWorld).invert());
      return _v.x > lb.min.x + .1 && _v.x < lb.max.x - .1 && _v.y > lb.min.y + .1 && _v.y < lb.max.y - .1 && _v.z > lb.min.z + .1 && _v.z < lb.max.z - .1; };
    for (let i = 0; i < acteurs.length; i++) for (let j = i + 1; j < acteurs.length; j++) {
      const a = acteurs[i], b = acteurs[j]; if (a.position.distanceTo(b.position) > 7 * Math.max(a.scale.x, b.scale.x)) continue;
      if (points(a).some(pt => corps(b).some(m => dedans(pt, m))) || points(b).some(pt => corps(a).some(m => dedans(pt, m)))) res.push([a, b]);
    }
    for (const r of acteurs) {
      const p = r.position, s = r.scale.x, R = .55 * s, y0 = p.y + 2.3 * s, y1 = p.y + 5.2 * s;
      _c.set(new T.Vector3(p.x - R, y0, p.z - R), new T.Vector3(p.x + R, y1, p.z + R));
      const vus2 = new Set();
      for (const o of [...WD.town.children, ...WD.scene.children]) {
        if (o === WD.town || o.isLight || o.isCamera || !o.visible || nomActeur.has(o) || vus2.has(o) || o.name === 'banc' || !boite(o, _b).intersectsBox(_c)) continue;
        let touche = false;
        o.traverseVisible(m => {
          if (touche || !m.isMesh || m.isInstancedMesh) return; const mt = Array.isArray(m.material) ? m.material[0] : m.material; if (mt?.transparent || mt?.isShaderMaterial) return;
          _b.setFromObject(m); if (_b.max.y - _b.min.y < PLAT || !_b.intersectsBox(_c)) return;
          // dans le repère du morceau (un mur tourné ne déborde pas) : l'axe du personnage entre-t-il dans sa forme ?
          if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); _inv.copy(m.matrixWorld).invert(); const lb = m.geometry.boundingBox;
          for (let k = 0; k <= 4 && !touche; k++) {
            _v.set(p.x, y0 + (y1 - y0) * k / 4, p.z).applyMatrix4(_inv);
            if (_v.x > lb.min.x + .05 && _v.x < lb.max.x - .05 && _v.y > lb.min.y && _v.y < lb.max.y && _v.z > lb.min.z + .05 && _v.z < lb.max.z - .05) touche = true;
          }
        });
        if (touche) { vus2.add(o); res.push([r, o]); }
      }
    }
    return res;
  }

  // un corps dans l'image dont la tête dépasse en haut (ou sur le côté) : on voit un personnage sans tête
  function sansTete(c) {
    c.root.updateMatrixWorld(true); const b = c.torso.localToWorld(new T.Vector3()).project(WD.camera), h = c.head.localToWorld(new T.Vector3(0, .68, 0)).project(WD.camera);
    const dansImage = v => v.z < 1 && Math.abs(v.x) < .92 && Math.abs(v.y) < .95;
    return dansImage(b) && !(h.z < 1 && Math.abs(h.x) < 1 && h.y < 1);
  }
  // la tête des personnages filmés : dans l'image, visible, hors du sous-titre et des zones de TikTok
  const _t = new T.Vector3(), W = WD.W, H = WD.H;
  function visage(o, f, ids, pb) {
    if (!nomActeur.has(o)) return; const c = WD.actors[nomActeur.get(o)], s = o.scale.x, suj = WD.estSujet(c);
    if (f >= .04 && sansTete(c)) { pb.push(['coupé', nom(o), `${nom(o)} a la tête hors de l'image alors que son corps est dedans`]); return; }
    if (!(suj ? f >= .05 : f >= .12)) return;                                     // figurant au loin, visage dans une foule : pas concerné
    o.updateMatrixWorld(true); c.head.localToWorld(_t.set(0, .66, .66)).project(WD.camera);   // le visage, même penché ou tourné
    const X = (_t.x + 1) / 2 * W, Y = (1 - _t.y) / 2 * H;
    if (_t.z > 1 || X < .03 * W || X > .97 * W || Y < .02 * H || Y > H) { pb.push(['coupé', nom(o), `${nom(o)} a la tête hors de l'image (coupé par le bord)`]); return; }
    if (!suj) return;
    const gx = Math.min(LW - 1, Math.floor(X / W * LW)), gy = LH - 1 - Math.min(LH - 1, Math.floor(Y / H * LH)), i = (gy * LW + gx) * 4, n = px[i] + (px[i + 1] << 8), devant = n ? ids[n - 1] : null;
    if (devant && devant !== o && !plat(devant) && distance(devant) < WD.distanceCorps(c) - 1) pb.push(['visage', nom(o), `le visage de ${nom(o)} est caché par ${nom(devant)}`]);
    else if (X < 120 || X > 880 || Y < 250 || Y > 1360) pb.push(['zone', nom(o), `le visage de ${nom(o)} est dans une zone recouverte par TikTok (garde-le entre x 120-880 et y 250-1360)`]);
    else if (Math.abs(Y - 1180) < 80 && Math.abs(X - W / 2) < 300) pb.push(['zone', nom(o) + 'st', `le sous-titre (y≈1180) cache le visage de ${nom(o)}`]);
  }

  // contrôle d'un instant : liste de problèmes [type, clé, texte]
  function instant(t) {
    const plan = window.poser(t); WD.camera.updateMatrixWorld();
    const ids = identifiants(), { part, centre, ciel, cielC } = lire(ids), d0 = WD.camera.position.distanceTo(WD.lastLook), pb = [];
    for (const [o, f] of part) {                                                  // décor : seulement collé à l'objectif (une maison au bord d'un plan large, c'est normal)
      const acteur = nomActeur.has(o); if (f < (acteur ? SEUIL_BOUCHE : .25) || plat(o) || sujet(o)) continue; const d = distance(o);
      if (d < (acteur ? Math.min(.5 * d0, d0 - 3) : Math.min(6, .5 * d0))) pb.push(['bouché', nom(o), `${nom(o)} bouche l'image (${Math.round(f * 100)} % de l'image, à ${d.toFixed(1)} de la caméra)`]);
    }
    let devant = 0, qui = null;
    // ce qui est nettement devant ce qu'on vise (une foule vue de haut n'est pas « devant »)
    for (const [o, f] of centre) if (!plat(o) && !sujet(o) && distance(o) < Math.min(.6 * d0, d0 - 3)) { devant += f; if (!qui || f > centre.get(qui)) qui = o; }
    if (devant >= SEUIL_CACHE) pb.push(['caché', nom(qui), `ce que la caméra vise est caché par ${nom(qui)}`]);
    if (cielC >= SEUIL_VIDE_CENTRE && ciel >= SEUIL_VIDE) pb.push(['vide', '', `la caméra vise le ciel (${Math.round(ciel * 100)} % de ciel) : on ne voit pas le sujet`]);
    for (const [a, b] of traversees(new Set(part.keys()))) {                      // écart entre les deux : constant = l'un porte ou transporte l'autre
      b.getWorldPosition(_v); pb.push(['traverse', nom(a) + nom(b), `${nom(a)} est dans ${nom(b)}`, { dx: _v.x - a.position.x, dz: _v.z - a.position.z, ax: a.position.x, az: a.position.z, decor: b.parent === WD.town }]);
    }
    for (const [o, f] of part) visage(o, f, ids, pb);
    return { plan, pb };
  }

  // contrôle d'un plan entier, ips instants par seconde (au moins 3) ; les problèmes qui se suivent sont regroupés
  function controlePlan(nomPlan, s, e, ips = 5) {
    const n = Math.max(3, Math.round((e - s) * ips)), groupes = new Map();
    for (let k = 0; k < n; k++) {
      const t = s + (e - s) * (k + .5) / n, { pb } = instant(t);
      for (const [type, cle, texte, x] of pb) { const g = groupes.get(type + cle) || { type, texte, de: t, a: t, n: 0, x: [] }; g.a = t; g.n++; if (x) g.x.push(x); groupes.set(type + cle, g); }
    }
    // un personnage dans sa poussette, un sac porté : ils se déplacent ensemble, ce n'est pas une traversée
    // (immobiles l'un dans l'autre, ou dans le décor fixe, si)
    const ensemble = g => g.x.length >= 2 && !g.x[0].decor && Math.max(...g.x.map(x => Math.hypot(x.dx - g.x[0].dx, x.dz - g.x[0].dz))) < .3
      && Math.max(...g.x.map(x => Math.hypot(x.ax - g.x[0].ax, x.az - g.x[0].az))) > .5;
    for (const [k, g] of groupes) { if (ensemble(g)) groupes.delete(k); else delete g.x; }
    const r = window.retraits[nomPlan] || { decor: [], acteurs: [] };
    return { plan: nomPlan, s, e, problemes: [...groupes.values()], retires: r.acteurs };
  }
  // pour vérifier le contrôle lui-même : l'image d'identifiants d'un instant (une couleur par objet, noir = ciel)
  controlePlan.image = t => {
    window.poser(t); WD.camera.updateMatrixWorld(); identifiants();
    const c = document.createElement('canvas'); c.width = LW; c.height = LH; const g = c.getContext('2d'), im = g.createImageData(LW, LH);
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const i = ((LH - 1 - y) * LW + x) * 4, n = px[i] + (px[i + 1] << 8), o = (y * LW + x) * 4;
      im.data[o] = n ? (n * 97) % 256 : 0; im.data[o + 1] = n ? (n * 57 + 80) % 256 : 0; im.data[o + 2] = n ? (n * 151 + 40) % 256 : 0; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c.toDataURL('image/png');
  };
  return controlePlan;
}
