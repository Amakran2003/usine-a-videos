// Connexion à TikTok, à lancer UNE fois sur ton ordinateur (pas sur le serveur) :
//   node pipeline/tiktok/connexion.js [fichier_session.json]
// Une fenêtre Chrome s'ouvre : connecte-toi à TikTok comme d'habitude (mot de passe, code, captcha…).
// Dès que tu es connecté, la session est enregistrée dans le fichier (par défaut tiktok_session.json),
// puis copiée sur le serveur dans pipeline/ville/data/tiktok_session.json. Ton mot de passe n'est jamais lu ni stocké.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');

const OUT = path.resolve(process.argv[2] || 'tiktok_session.json');
const ATTENTE_MAX_MS = 10 * 60 * 1000;

async function connecte(ctx) {
  const cookies = await ctx.cookies('https://www.tiktok.com');
  return cookies.some(c => c.name === 'sessionid' && c.value);
}

(async () => {
  const browser = await chromium.launch({
    channel: fs.existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined, headless: false,
    args: ['--disable-blink-features=AutomationControlled'], ignoreDefaultArgs: ['--enable-automation'],
  });
  const ctx = await browser.newContext({ locale: 'fr-FR', viewport: null });
  const page = await ctx.newPage();
  await page.goto('https://www.tiktok.com/login', { waitUntil: 'domcontentloaded' });
  console.log('Connecte-toi à TikTok dans la fenêtre Chrome qui vient de s\'ouvrir (10 minutes maximum)…');
  const t0 = Date.now();
  while (!(await connecte(ctx))) {
    if (Date.now() - t0 > ATTENTE_MAX_MS || !browser.isConnected()) { console.error('Pas de connexion TikTok détectée.'); process.exit(1); }
    await page.waitForTimeout(2000);
  }
  // laisse TikTok finir de poser ses cookies, puis passe par le studio pour avoir aussi ceux de l'upload
  await page.waitForTimeout(4000);
  await page.goto('https://www.tiktok.com/tiktokstudio/upload', { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(6000);
  fs.writeFileSync(OUT, JSON.stringify(await ctx.storageState()), { mode: 0o600 });
  console.log(`Connecté. Session enregistrée dans ${OUT} (ne la partage jamais : elle donne accès à ton compte).`);
  await browser.close();
})().catch(e => { console.error('Erreur :', e.message); process.exit(1); });
