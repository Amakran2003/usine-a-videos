"""Publication des vidéos sur TikTok, avec un vrai navigateur piloté (pipeline/tiktok/publier.js).

Réglage TIKTOK_PUBLICATION dans .env :
  bouton (défaut) : la vidéo arrive sur Telegram avec un bouton « 📤 Publier sur TikTok »
  auto            : publiée sur TikTok dès qu'elle est prête
  non             : jamais
La session TikTok vient de pipeline/tiktok/connexion.js (lancé une fois sur ton ordinateur), copiée dans data/tiktok_session.json.

  python publication.py <dossier_histoire> [--essai]   publie à la main (--essai : tout sauf le clic sur « Publier »)
"""
import os, sys, json, html, random, shutil, pathlib, subprocess, datetime, fcntl
from ville import env, log, DATA, say, tg, chat, histoire, en_pause, apres_pause, quand_txt

ROOT = pathlib.Path(env("VILLE_ROOT", pathlib.Path(__file__).resolve().parent.parent.parent))
SCRIPT = ROOT / "pipeline" / "tiktok" / "publier.js"
SESSION = pathlib.Path(env("TIKTOK_SESSION", DATA / "tiktok_session.json"))
DUREE_MAX_S = 25 * 60
A_PUBLIER = DATA / "a_publier"; A_PUBLIER.mkdir(exist_ok=True)   # vidéos auto prêtes pendant la pause de nuit
ECART_MATIN = (45, 90)                                          # minutes entre deux publications qui attendaient le matin

def mode():
    m = (env("TIKTOK_PUBLICATION", "bouton") or "").strip().lower()
    return m if m in ("bouton", "auto", "non") else "bouton"

def publier(d: pathlib.Path, essai=False):
    """Envoie la vidéo de l'histoire d sur TikTok. Renvoie le résultat de publier.js ({"ok": …, "error": …, "captures": …})."""
    video, legende, marque = ROOT / "videos" / d.name / "video.mp4", d / "legende.txt", d / "tiktok_publie.txt"
    if not video.exists(): raise FileNotFoundError(f"pas de vidéo pour {d.name}")
    if not legende.exists(): raise FileNotFoundError(f"pas de légende pour {d.name}")
    if marque.exists() and not essai: return {"ok": True, "deja": marque.read_text().strip()}
    cmd = ["node", str(SCRIPT), str(video), str(legende), "--session", str(SESSION)] + (["--essai"] if essai else [])
    if not os.environ.get("DISPLAY") and shutil.which("xvfb-run"): cmd = ["xvfb-run", "-a", "-s", "-screen 0 1366x1000x24", *cmd]   # vrai navigateur, écran virtuel
    with open(DATA / "tiktok.lock", "w") as lock:                 # une publication à la fois
        fcntl.flock(lock, fcntl.LOCK_EX)
        import serveur
        try: r = serveur.executer(cmd, DUREE_MAX_S, cwd=ROOT)
        except subprocess.TimeoutExpired: return {"ok": False, "error": f"publication trop longue (plus de {DUREE_MAX_S // 60} min), arrêtée"}
    lignes = [l for l in (r.stdout or "").splitlines() if l.startswith("{")]
    try: res = json.loads(lignes[-1])
    except (IndexError, json.JSONDecodeError): res = {"ok": False, "error": (r.stderr or r.stdout or "pas de réponse de publier.js")[-300:]}
    if res.get("ok") and not essai: marquer_publiee(d)
    log.info("tiktok %s%s : %s", d.name, " (essai)" if essai else "", res)
    return res

def marquer_publiee(d: pathlib.Path):
    """Note la date de publication (compte dans /statut ; évite de publier deux fois)."""
    marque = d / "tiktok_publie.txt"
    if not marque.exists(): marque.write_text(datetime.datetime.now().strftime("%d/%m/%Y à %H:%M"))

def publier_et_dire(d: pathlib.Path):
    """Publie et raconte le résultat sur Telegram (avec la dernière capture d'écran si ça rate)."""
    say(f"📤 J'envoie « {d.name} » sur TikTok…")
    try: res = publier(d)
    except Exception as e: log.exception("publication TikTok"); res = {"ok": False, "error": str(e)}
    if res.get("deja"): return say(f"Déjà publiée sur TikTok le {res['deja']}.")
    if res.get("ok"): return say("✅ Publiée sur TikTok.")
    say(f"❌ TikTok : {res.get('error')}"[:1000])
    caps = sorted(pathlib.Path(res["captures"]).glob("*.png")) if res.get("captures") else []
    if caps:
        with open(caps[-1], "rb") as f: tg("sendPhoto", chat_id=chat(), caption="Dernière capture de TikTok", files={"photo": f})

def publier_ou_differer(d: pathlib.Path):
    """Publication automatique : tout de suite, ou après la pause de nuit (AUTO_PAUSE), espacée des autres qui attendent."""
    maintenant = datetime.datetime.now()
    if not en_pause(maintenant): return publier_et_dire(d)
    quand = apres_pause(maintenant)
    attente = [datetime.datetime.fromisoformat(json.loads(f.read_text())["quand"]) for f in A_PUBLIER.glob("*.json")]
    if attente: quand = max(quand, max(attente) + datetime.timedelta(minutes=random.randint(*ECART_MATIN)))
    tmp = A_PUBLIER / f".{d.name}.tmp"; tmp.write_text(json.dumps({"dossier": str(d), "quand": quand.isoformat(timespec="minutes")}))
    os.replace(tmp, A_PUBLIER / f"{d.name}.json")
    say(f"🌙 Vidéo prête, mais pas de publication la nuit : elle partira sur TikTok {quand_txt(quand, maintenant)}.")

TG_MAX_OCTETS = 49 * 1024 * 1024                         # limite des bots Telegram : 50 Mo par fichier
def envoyer_fichier(d: pathlib.Path):
    """Semi-auto : le fichier d'origine (pas recompressé) à publier soi-même, la légende à copier et le bouton « ✅ C'est publié »."""
    vdir = ROOT / "videos" / d.name; final, petit = vdir / "video.mp4", vdir / "video_tg.mp4"
    fichier = final if final.stat().st_size <= TG_MAX_OCTETS or not petit.exists() else petit
    with open(fichier, "rb") as f:
        tg("sendDocument", chat_id=chat(), caption="📥 Le fichier à publier" + ("" if fichier == final else " (réduit à moins de 50 Mo pour Telegram)"),
           files={"document": (f"{d.name}.mp4", f)})
    say(f"<code>{html.escape((d / 'legende.txt').read_text().strip())}</code>", parse_mode="HTML")   # un tap pour copier
    say("Quand elle est en ligne, dis-le-moi :", reply_markup={"inline_keyboard": [[{"text": "✅ C'est publié", "callback_data": f"pub:{d.name}"}]]})

def proposer(d: pathlib.Path):
    """Appelé quand la vidéo est arrivée sur Telegram : publie, ou propose le bouton, selon TIKTOK_PUBLICATION."""
    m = mode()
    if m == "auto": publier_ou_differer(d)
    elif m == "bouton":
        say("Publier cette vidéo sur TikTok ?", reply_markup={"inline_keyboard": [[{"text": "📤 Publier sur TikTok", "callback_data": f"tt:{d.name}"}]]})

if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    res = publier(pathlib.Path(sys.argv[1]).resolve(), essai="--essai" in sys.argv)
    print(json.dumps(res, ensure_ascii=False, indent=1)); sys.exit(0 if res.get("ok") else 1)
