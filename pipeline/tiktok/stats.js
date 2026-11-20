// Relève les statistiques de tes dernières vidéos dans TikTok Studio (lecture seule : rien n'est modifié, la session n'est pas réécrite).
//   node pipeline/tiktok/stats.js <session.json> <sortie.json> [nombre de vidéos, 8 par défaut] [depuis : horodatage unix]
// « depuis » : seules les vidéos publiées après ce moment sont ouvertes (la date est lue dans l'identifiant de la vidéo).
// Lit les données que TikTok Studio charge pour ses propres graphiques (aweme/v2/data/insight, getPenaltyDetails) :
// courbe de rétention seconde par seconde, % jusqu'au bout, temps moyen, sources du trafic, vues, likes, commentaires, partages,
// enregistrements, nouveaux abonnés, pénalité éventuelle ; et les commentaires reçus (tiktokstudio/api/web/commentsV2, sans les pseudos).
// Sortie : {"ok": true, "videos": [ … ], "commentaires": [ … ]}.
const { chromium } = require('playwright'); const fs = require('fs');

const [SESSION, SORTIE, MAX = '8', DEPUIS = '0'] = process.argv.slice(2);
const publieeLe = id => Number(BigInt(id) >> 32n);      // les identifiants TikTok commencent par l'horodatage de publication
const ATTENTE_MS = 10000;
const fin = (o, code = 0) => { fs.writeFileSync(SORTIE, JSON.stringify(o)); console.log(JSON.stringify({ ok: o.ok, n: (o.videos || []).length, error: o.error })); process.exit(code); };
const val = o => (o && o.value && typeof o.value === 'object' && 'value' in o.value) ? o.value.value : undefined;

async function fermer(p) {                               // fenêtres d'information de TikTok
  for (const n of [/^(J['’]ai compris|Compris|OK|D['’]accord|Got it)$/i, /^(Pas maintenant|Not now|Plus tard|Ignorer|Skip)$/i, /Refuser les cookies optionnels|Decline optional cookies/i]) {
    const b = p.getByRole('button', { name: n }); if (await b.first().isVisible().catch(() => false)) await b.first().click().catch(() => {});
  }
}

// ne garde que l'utile des réponses de TikTok Studio pour une vidéo
function extraire(id, reponses) {
  const d = {}; for (const r of reponses.insight) for (const [k, v] of Object.entries(r)) if (v !== null && d[k] === undefined) d[k] = v;
  const vi = d.video_info || {}, st = vi.statistics || {};
  const ret = (((d.video_retention_rate_realtime || {}).value || {}).list || []).map(x => [Math.round(+x.timestamp / 1000), +x.value]);
  const src = {}; for (const x of (val(d.video_traffic_source_percent_realtime) || [])) src[x.key] = x.value;
  const pen = (reponses.penalite || {}).top_penalty_details || {};
  return {
    id, desc: vi.desc || '', cree: vi.create_time || null, duree: vi.video && vi.video.duration ? vi.video.duration / 1000 : null,
    vues: st.play_count ?? val(d.realtime_total_video_views) ?? null, likes: st.digg_count ?? null, commentaires: st.comment_count ?? null,
    partages: st.share_count ?? null, enregistrements: st.collect_count ?? null, abonnes: val(d.realtime_new_followers) ?? null,
    bout: val(d.video_finish_rate_realtime) ?? null, moyenne: val(d.video_per_duration_realtime) ?? null, retention: ret, sources: src,
    penalite: { type: pen.penalty_type ?? null, source: pen.penalty_source ?? null, declencheur: pen.penalty_trigger ?? null },
  };
}

(async () => {
  if (!SESSION || !SORTIE || !fs.existsSync(SESSION)) fin({ ok: false, error: 'pas de session TikTok' }, 2);
  const b = await chromium.launch({ headless: !process.env.DISPLAY, args: ['--disable-blink-features=AutomationControlled'], ignoreDefaultArgs: ['--enable-automation'] });
  const ctx = await b.newContext({ storageState: SESSION, locale: 'fr-FR', timezoneId: 'Europe/Paris', viewport: { width: 1366, height: 1000 } });
  const p = await ctx.newPage();
  let cible = null;                                      // réponses de la vidéo en cours de lecture
  const commentaires = [];
  p.on('response', async r => {
    const u = r.url();
    if (/tiktokstudio\/api\/web\/commentsV2/.test(u)) {   // commentaires reçus : le texte, pas qui les a écrits
      try { for (const c of ((await r.json()).comments || [])) commentaires.push({ id: c.commentId, video: c.item && c.item.itemId, texte: c.text, quand: c.createTime, likes: c.likeCount, reponses: c.replyCount }); } catch {}
      return;
    }
    if (!cible) return;
    if (!/aweme\/v2\/data\/insight|getPenaltyDetails/.test(u)) return;
    try { const j = await r.json(); if (/getPenaltyDetails/.test(u)) cible.penalite = j; else cible.insight.push(j); } catch {}
  });
  try {
    await p.goto('https://www.tiktok.com/tiktokstudio/comment', { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(ATTENTE_MS); await fermer(p);
    if (/\/login/.test(p.url())) { await b.close(); fin({ ok: false, error: 'session TikTok expirée : relance pipeline/tiktok/connexion.js sur ton ordinateur' }, 1); }
    await p.goto('https://www.tiktok.com/tiktokstudio/content', { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(ATTENTE_MS); await fermer(p);
    if (/\/login/.test(p.url())) { await b.close(); fin({ ok: false, error: 'session TikTok expirée : relance pipeline/tiktok/connexion.js sur ton ordinateur' }, 1); }
    const liens = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.href));
    const ids = [...new Set(liens.filter(h => /video\/\d|analytics\/\d|\/\d{17,}/.test(h)).map(u => (u.match(/(\d{17,20})/) || [])[1]).filter(Boolean))].filter(id => publieeLe(id) >= +DEPUIS).slice(0, +MAX);
    const videos = [];
    for (const id of ids) {
      cible = { insight: [], penalite: null };
      await p.goto(`https://www.tiktok.com/tiktokstudio/analytics/${id}`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(ATTENTE_MS); await fermer(p);
      videos.push(extraire(id, cible)); cible = null;
    }
    await b.close(); fin({ ok: true, videos, commentaires });
  } catch (e) { await b.close().catch(() => {}); fin({ ok: false, error: String(e.message || e).split('\n')[0].slice(0, 300) }, 1); }
})();
