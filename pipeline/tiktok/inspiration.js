// Lit ta collection TikTok d'inspiration (lecture seule : rien n'est modifié, la session n'est pas réécrite)
// et télécharge les nouvelles vidéos des autres créateurs, avec leurs chiffres et leurs commentaires (sans les pseudos).
//   node pipeline/tiktok/inspiration.js <session.json> <url de la collection> <dossier> <connues.json> [max, 5 par défaut]
// connues.json : ["id", …] déjà analysées ou ignorées. Pour chaque nouvelle vidéo : <dossier>/<id>/video.mp4 et meta.json.
// Tes propres vidéos (même compte que la collection) sont ignorées : leurs stats sont lues ailleurs (stats.js).
// Sortie (une ligne JSON) : {"ok": true, "nouvelles": [id…], "miennes": [id…], "echecs": [{id, erreur}]}
// 19/11 : on garde aussi les sous-titres automatiques de TikTok (<dossier>/<id>/sous_titres.vtt, langue d'origine, et
// sous_titres_fr.vtt s'il y a une version française) : la transcription n'a plus besoin d'ElevenLabs.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');

const [SESSION, COLLECTION, DOSSIER, CONNUES, MAX = '5'] = process.argv.slice(2);
const ATTENTE_MS = 8000;
const TAILLE_MIN = 50 * 1024, TAILLE_MAX = 300 * 1024 * 1024;
const COMMENTAIRES_MAX = 60;
const moi = ((COLLECTION || '').match(/@([\w.-]+)\//) || [])[1] || '';
const fin = (o, code = 0) => { console.log(JSON.stringify(o)); process.exit(code); };
const nombre = (...v) => { for (const x of v) if (x !== undefined && x !== null && x !== '') return +x; return null; };

async function fermer(p) {                               // fenêtres d'information de TikTok
  for (const n of [/^(J['’]ai compris|Compris|OK|D['’]accord|Got it)$/i, /^(Pas maintenant|Not now|Plus tard|Ignorer|Skip)$/i, /Refuser les cookies optionnels|Decline optional cookies/i]) {
    const b = p.getByRole('button', { name: n }); if (await b.first().isVisible().catch(() => false)) await b.first().click().catch(() => {});
  }
}

const itemDeLaPage = p => p.evaluate(() => {
  try { return JSON.parse(document.getElementById('__UNIVERSAL_DATA_FOR_REHYDRATION__').textContent).__DEFAULT_SCOPE__['webapp.video-detail'].itemInfo.itemStruct; }
  catch { return null; }
});

function lienVideo(v) {
  const br = ((v.bitrateInfo || [])[0] || {}).PlayAddr || {};
  return v.playAddr || v.downloadAddr || (br.UrlList || [])[0] || null;
}

async function telecharger(ctx, it, id) {
  const url = lienVideo(it.video || {});
  if (!url) throw new Error('pas de lien vers le fichier vidéo');
  const r = await ctx.request.get(url, { headers: { Referer: 'https://www.tiktok.com/' }, timeout: 180000 });
  if (!r.ok()) throw new Error(`téléchargement refusé (${r.status()})`);
  const corps = await r.body();
  if (corps.length < TAILLE_MIN || corps.length > TAILLE_MAX) throw new Error(`fichier vidéo inattendu (${corps.length} octets)`);
  const d = path.join(DOSSIER, id); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'video.mp4'), corps);
  return d;
}

// sous-titres automatiques : ceux de la langue d'origine (reconnaissance vocale) et la version française si TikTok en a une
async function sousTitres(ctx, it, d) {
  const v = it.video || {}, infos = v.subtitleInfos || [], orig = (((v.claInfo || {}).originalLanguageInfo) || {}).languageCode || '';
  const choix = [['sous_titres.vtt', infos.find(x => x.Source === 'ASR') || infos.find(x => orig && (x.LanguageCodeName || '').startsWith(orig))],
                 ['sous_titres_fr.vtt', infos.find(x => /^fra/i.test(x.LanguageCodeName || ''))]];
  const faits = [];
  for (const [nom, x] of choix) {
    if (!x || !x.Url) continue;
    try { const r = await ctx.request.get(x.Url, { headers: { Referer: 'https://www.tiktok.com/' }, timeout: 60000 });
          if (r.ok()) { const t = await r.text(); if (/WEBVTT/.test(t)) { fs.writeFileSync(path.join(d, nom), t); faits.push(`${nom}:${x.LanguageCodeName}:${x.Source}`); } } } catch {}
  }
  return faits;
}

function meta(id, it, commentaires) {
  const st = it.stats || {}, s2 = it.statsV2 || {}, auteur = (it.author || {}).uniqueId || '';
  return {
    id, auteur, lien: `https://www.tiktok.com/@${auteur}/video/${id}`, desc: it.desc || '', cree: it.createTime || null,
    duree: (it.video || {}).duration || null, musique: (it.music || {}).title || '',
    vues: nombre(s2.playCount, st.playCount), likes: nombre(s2.diggCount, st.diggCount), commentaires: nombre(s2.commentCount, st.commentCount),
    partages: nombre(s2.shareCount, st.shareCount), enregistrements: nombre(s2.collectCount, st.collectCount),
    commentaires_lus: [...commentaires.values()].sort((a, b) => (b.likes || 0) - (a.likes || 0)).slice(0, COMMENTAIRES_MAX),
    releve: new Date().toISOString(),
  };
}

(async () => {
  if (!SESSION || !fs.existsSync(SESSION) || !COLLECTION || !DOSSIER) fin({ ok: false, error: 'session TikTok ou collection manquante' }, 2);
  const connues = new Set(CONNUES && fs.existsSync(CONNUES) ? JSON.parse(fs.readFileSync(CONNUES, 'utf8')) : []);
  const b = await chromium.launch({ headless: !process.env.DISPLAY, args: ['--disable-blink-features=AutomationControlled'], ignoreDefaultArgs: ['--enable-automation'] });
  const ctx = await b.newContext({ storageState: SESSION, locale: 'fr-FR', timezoneId: 'Europe/Paris', viewport: { width: 1366, height: 1000 } });
  const p = await ctx.newPage();
  let cible = null;                                      // la vidéo ouverte : ses données et ses commentaires
  p.on('response', async r => {
    if (!cible) return;
    const u = r.url();
    try {
      if (/\/api\/comment\/list\//.test(u)) {            // le texte des commentaires, pas qui les a écrits
        for (const c of ((await r.json()).comments || []))
          if (!c.aweme_id || c.aweme_id === cible.id) cible.commentaires.set(c.cid, { texte: c.text, likes: c.digg_count, reponses: c.reply_comment_total, quand: c.create_time });
      } else if (/\/api\/item\/detail\//.test(u)) {
        const j = await r.json(); if (j.itemInfo && j.itemInfo.itemStruct && !cible.item) cible.item = j.itemInfo.itemStruct;
      }
    } catch {}
  });
  const sortie = { ok: true, nouvelles: [], miennes: [], echecs: [] };
  try {
    await p.goto(COLLECTION, { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(ATTENTE_MS); await fermer(p);
    if (/\/login/.test(p.url())) { await b.close(); fin({ ok: false, error: 'session TikTok expirée : relance pipeline/tiktok/connexion.js sur ton ordinateur' }, 1); }
    for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, 4000); await p.waitForTimeout(1200); }   // toute la collection
    const liens = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href*="/video/"]')].map(a => a.href.split('?')[0]))]);
    const aFaire = liens.map(u => ({ u, id: (u.match(/\/video\/(\d+)/) || [])[1] })).filter(x => x.id && !connues.has(x.id));
    for (const { u, id } of aFaire) {
      if (sortie.nouvelles.length >= +MAX) break;
      cible = { id, item: null, commentaires: new Map() };
      try {
        await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(ATTENTE_MS); await fermer(p);
        const it = cible.item || await itemDeLaPage(p);
        if (!it || !it.video) throw new Error('vidéo introuvable (supprimée ou privée ?)');
        if (moi && ((it.author || {}).uniqueId || '').toLowerCase() === moi.toLowerCase()) { sortie.miennes.push(id); continue; }
        const bouton = p.locator('[data-e2e="comment-icon"], [data-e2e="browse-comment-icon"]').first();   // les commentaires ne se chargent qu'à l'ouverture
        if (await bouton.isVisible().catch(() => false)) { await bouton.click().catch(() => {}); await p.waitForTimeout(4000); }
        for (let i = 0; i < 4; i++) { await p.mouse.move(1170, 600); await p.mouse.wheel(0, 2500); await p.waitForTimeout(1500); }   // la colonne de droite : plus de commentaires
        const d = await telecharger(ctx, it, id);
        const st = await sousTitres(ctx, it, d);
        fs.writeFileSync(path.join(d, 'meta.json'), JSON.stringify({ ...meta(id, it, cible.commentaires), sous_titres: st }));
        sortie.nouvelles.push(id);
      } catch (e) { sortie.echecs.push({ id, erreur: String(e.message || e).split('\n')[0].slice(0, 200) }); }
      cible = null;
    }
    await b.close(); fin(sortie);
  } catch (e) { await b.close().catch(() => {}); fin({ ok: false, error: String(e.message || e).split('\n')[0].slice(0, 300) }, 1); }
})();
