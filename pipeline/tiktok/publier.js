// Publie une vidéo sur TikTok via TikTok Studio, avec la session enregistrée par connexion.js.
//   node pipeline/tiktok/publier.js <video.mp4> <legende.txt> [--essai] [--prive] [--voir] [--session f.json] [--captures dossier]
// --essai : fait tout (upload, légende) SAUF appuyer sur « Publier » ; --voir : fenêtre visible (sinon invisible).
// Une capture d'écran par étape dans --captures (par défaut <dossier de la vidéo>/build/tiktok/).
// Dernière ligne de sortie : {"ok": true|false, ...} en JSON (lue par publication.py).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');

const a = process.argv.slice(2); const arg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const [VIDEO, LEGENDE] = a.filter((x, i) => !x.startsWith('--') && !(i > 0 && ['--session', '--captures'].includes(a[i - 1])));
const SESSION = path.resolve(arg('--session', path.join(__dirname, '../ville/data/tiktok_session.json')));
const CAP = path.resolve(arg('--captures', path.join(path.dirname(path.resolve(VIDEO || '.')), 'build/tiktok')));
const ESSAI = a.includes('--essai'), VOIR = a.includes('--voir'), PRIVE = a.includes('--prive');   // --prive : visible par toi seul
const UPLOAD_URLS = ['https://www.tiktok.com/tiktokstudio/upload?lang=fr', 'https://www.tiktok.com/creator-center/upload?lang=fr'];
const UPLOAD_MAX_MS = 15 * 60 * 1000, PUBLI_MAX_MS = 3 * 60 * 1000;
const MOD = process.platform === 'darwin' ? 'Meta' : 'Control';

let n = 0;
const fin = (o, code = 0) => { console.log(JSON.stringify({ ...o, captures: CAP })); process.exit(code); };
const capture = async (page, nom) => { await page.screenshot({ path: path.join(CAP, `${String(++n).padStart(2, '0')}-${nom}.png`) }).catch(() => {}); };
const visible = async (loc, ms = 0) => { try { await loc.first().waitFor({ state: 'visible', timeout: ms || 1 }); return true; } catch { return false; } };

// TikTok met parfois la page d'upload dans une iframe (ancien Creator Center)
async function zone(page) {
  for (const f of [page.mainFrame(), ...page.frames()]) if (await f.locator('input[type="file"]').count().catch(() => 0)) return f;
  return null;
}
async function fermerBandeaux(page) {
  // fenêtres d'information de TikTok (« Nouvelles fonctionnalités… J'ai compris », cookies, « Pas maintenant »…)
  for (const nom of [/Refuser les cookies optionnels|Decline optional cookies|Tout refuser|Refuser/i, /^(Pas maintenant|Not now|Plus tard|Ignorer|Skip)$/i, /^(J['’]ai compris|Compris|OK|D['’]accord|Got it)$/i]) {
    const b = page.getByRole('button', { name: nom }); if (await visible(b, 800)) await b.first().click().catch(() => {});
  }
}
async function boutonPublier(f) {
  const b = f.locator('button[data-e2e="post_video_button"]');
  return (await b.count()) ? b.first() : f.getByRole('button', { name: /^(Publier|Post)$/i }).first();
}
async function pret(btn) {                         // le bouton reste grisé tant que la vidéo n'est pas envoyée
  if (!(await btn.isVisible().catch(() => false))) return false;
  const dis = await btn.evaluate(e => e.disabled || e.getAttribute('aria-disabled') === 'true' || e.getAttribute('data-disabled') === 'true').catch(() => true);
  return !dis;
}
async function ecrireLegende(page, f, texte) {
  const ed = f.locator('div[contenteditable="true"]').first(); await ed.waitFor({ state: 'visible', timeout: 60e3 });
  await ed.click(); await page.keyboard.press(`${MOD}+A`); await page.keyboard.press('Backspace');
  const lignes = texte.trim().split('\n');
  for (const [i, ligne] of lignes.entries()) {
    for (const mot of ligne.split(/\s+/).filter(Boolean)) {
      await page.keyboard.type(mot, { delay: 25 });
      if (mot.startsWith('#') || mot.startsWith('@')) await page.waitForTimeout(1200);   // laisse la liste de suggestions s'ouvrir…
      await page.keyboard.type(' ', { delay: 25 });                                       // …l'espace la ferme et garde le mot tel quel
    }
    if (i < lignes.length - 1) await page.keyboard.press('Enter');
  }
  await page.waitForTimeout(800);
}
async function rendrePrive(page, f) {               // « Qui peut voir cette publication » → « Toi uniquement »
  await f.getByText(/^(Tout le monde|Everyone)$/).first().click(); await page.waitForTimeout(800);
  await f.getByText(/^(Toi uniquement|Moi uniquement|Only me|Privé|Private)$/).last().click(); await page.waitForTimeout(800);
  if (!(await visible(f.getByText(/^(Toi uniquement|Moi uniquement|Only me|Privé|Private)$/), 2000))) throw new Error('impossible de passer la vidéo en privé');
}

(async () => {
  if (!VIDEO || !LEGENDE) fin({ ok: false, error: 'usage : publier.js <video.mp4> <legende.txt> [--essai]' }, 2);
  for (const [f, quoi] of [[VIDEO, 'vidéo'], [LEGENDE, 'légende']]) if (!fs.existsSync(f)) fin({ ok: false, error: `${quoi} introuvable : ${f}` }, 2);
  if (!fs.existsSync(SESSION)) fin({ ok: false, error: 'pas de session TikTok : lance pipeline/tiktok/connexion.js sur ton ordinateur' }, 2);
  fs.mkdirSync(CAP, { recursive: true }); for (const x of fs.readdirSync(CAP)) if (x.endsWith('.png')) fs.rmSync(path.join(CAP, x));
  const texte = fs.readFileSync(LEGENDE, 'utf8').slice(0, 2000);

  const browser = await chromium.launch({ headless: !VOIR && !process.env.DISPLAY, args: ['--disable-blink-features=AutomationControlled'], ignoreDefaultArgs: ['--enable-automation'] });
  const ctx = await browser.newContext({ storageState: SESSION, locale: 'fr-FR', timezoneId: 'Europe/Paris', viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  try {
    let f = null;
    for (const url of UPLOAD_URLS) {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90e3 }); await page.waitForTimeout(7000);
      if (/\/login/.test(page.url())) { await capture(page, 'connexion'); throw new Error('session TikTok expirée : relance pipeline/tiktok/connexion.js sur ton ordinateur'); }
      await fermerBandeaux(page); f = await zone(page); if (f) break;
    }
    await capture(page, 'page-upload');
    if (!f) throw new Error("page d'upload TikTok introuvable (voir les captures)");

    await f.locator('input[type="file"]').first().setInputFiles(path.resolve(VIDEO));
    const t0 = Date.now(); let btn = await boutonPublier(f);
    while (!(await pret(btn))) {
      if (Date.now() - t0 > UPLOAD_MAX_MS) { await capture(page, 'upload-trop-long'); throw new Error("l'envoi de la vidéo à TikTok n'a pas fini en 15 min"); }
      await fermerBandeaux(page); await page.waitForTimeout(3000); btn = await boutonPublier(f);
    }
    await capture(page, 'video-envoyee');

    await fermerBandeaux(page); await ecrireLegende(page, f, texte); await capture(page, 'legende');
    if (PRIVE) { await rendrePrive(page, f); await capture(page, 'prive'); }
    if (ESSAI) { await capture(page, 'essai-fin'); await browser.close(); fin({ ok: true, essai: true }); }

    const RE_OK = /(vidéo|video).{0,40}(publiée|téléversée|published|uploaded)|Gérer vos publications|Manage your posts/i;
    const dejaAffiche = await visible(f.getByText(RE_OK), 500);   // déjà à l'écran avant le clic : ne prouve rien
    await btn.scrollIntoViewIfNeeded(); await btn.click(); await page.waitForTimeout(2500); await capture(page, 'clic-publier');
    const t1 = Date.now(); let ok = false;
    while (Date.now() - t1 < PUBLI_MAX_MS) {
      const maintenant = f.getByRole('button', { name: /Publier maintenant|Post now/i });   // « le contenu est en cours de vérification »
      if (await visible(maintenant, 500)) { await maintenant.first().click().catch(() => {}); await page.waitForTimeout(2000); }
      if (/tiktokstudio\/content|\/manage/.test(page.url())) { ok = true; break; }
      if (!dejaAffiche && await visible(f.getByText(RE_OK), 500)) { ok = true; break; }
      await page.waitForTimeout(2000);
    }
    await capture(page, ok ? 'publiee' : 'publication-incertaine');
    await ctx.storageState({ path: SESSION + '.tmp' }); fs.chmodSync(SESSION + '.tmp', 0o600); fs.renameSync(SESSION + '.tmp', SESSION);   // cookies à jour, écrits d'un bloc
    await browser.close();
    if (!ok) fin({ ok: false, error: 'pas de confirmation de TikTok après le clic sur Publier (voir les captures)' }, 1);
    fin({ ok: true });
  } catch (e) {
    await capture(page, 'erreur'); await browser.close().catch(() => {});
    fin({ ok: false, error: String(e.message || e).split('\n')[0].slice(0, 300) }, 1);
  }
})();
