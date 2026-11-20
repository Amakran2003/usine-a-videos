"""/stop : arrêter la vidéo en cours de fabrication et la supprimer (la suivante de la file démarre), ou tout arrêter et vider la file.

Une vidéo supprimée l'est entièrement : data/histoires/<histoire>/ (script, voix) et videos/<histoire>/ (plans, rendu).
Seules les histoires (« AAAA-MM-JJ_titre ») peuvent être supprimées : jamais les vidéos modèles de videos/.
"""
import os, re, time, signal, shutil, hashlib, pathlib
import serveur
from ville import DATA, say, log, EN_COURS_BOT, etat_auto, quand_txt

NOM_HISTOIRE = re.compile(r"\d{4}-\d{2}-\d{2}_[a-z0-9-]+")
ATTENTE_S = 10                                         # temps laissé aux processus pour s'arrêter avant d'être tués

# ---------------- les processus de la fabrique ----------------
def _parents():
    """{pid: pid du parent} de tous les processus."""
    out = {}
    for d in pathlib.Path("/proc").iterdir():
        if not d.name.isdigit(): continue
        try: out[int(d.name)] = int((d / "stat").read_text().rsplit(")", 1)[1].split()[1])
        except (OSError, ValueError, IndexError): continue
    return out

def _descendants(racine, parents):
    tous = {racine}
    while nouveaux := {p for p, pp in parents.items() if pp in tous and p not in tous}: tous |= nouveaux
    return tous - {racine}

def fabriques():
    """PID des fabriques (python … video.py) lancées sous notre utilisateur."""
    pids = []
    for d in pathlib.Path("/proc").iterdir():
        if not d.name.isdigit() or int(d.name) == os.getpid(): continue
        try:
            if d.stat().st_uid != os.getuid(): continue
            cmd = [c for c in (d / "cmdline").read_bytes().split(b"\0") if c]
        except OSError: continue
        if cmd and os.path.basename(cmd[0]).startswith(b"python") and any(os.path.basename(c) == b"video.py" for c in cmd[1:]): pids.append(int(d.name))
    return pids

def _vivant(pid):
    try: os.kill(pid, 0); return True
    except ProcessLookupError: return False
    except PermissionError: return True

def _signal(pids, sig):
    for p in pids:
        try: os.kill(p, sig)
        except (ProcessLookupError, PermissionError): pass

def _attendre(pids, s):
    fin = time.time() + s
    while time.time() < fin and any(_vivant(p) for p in pids): time.sleep(0.5)

def arreter_fabrique():
    """Arrête la fabrique et tout ce qu'elle a lancé (Claude, rendu, Chromium, ffmpeg, publication). True si quelque chose tournait.
    La fabrique d'abord : sinon elle verrait Claude ou le rendu échouer et annoncerait une vidéo ratée."""
    racines = set(fabriques())
    if not racines: return False
    parents = _parents(); enfants = set().union(*(_descendants(r, parents) for r in racines))
    _signal(racines, signal.SIGTERM); _attendre(racines, 5)
    _signal(enfants, signal.SIGTERM); _attendre(enfants, ATTENTE_S)
    _signal([p for p in racines | enfants if _vivant(p)], signal.SIGKILL)
    serveur.statut(None)
    log.info("fabrique arrêtée (%d processus)", len(racines | enfants))
    return True

# ---------------- la file ----------------
def supprimer(nom):
    """Retire l'histoire de la file et efface ses dossiers. False si ce n'est pas un nom d'histoire."""
    if not NOM_HISTOIRE.fullmatch(nom or ""):
        log.warning("suppression refusée : %r n'est pas une histoire", nom); return False
    for f in (serveur.FILE / f"{nom}.json", serveur.FILE / "echecs" / f"{nom}.json"): f.unlink(missing_ok=True)
    for d in (serveur.ROOT / "videos" / nom, DATA / "histoires" / nom):
        if d.is_dir() and not d.is_symlink(): shutil.rmtree(d)
    log.info("histoire supprimée : %s", nom)
    return True

def relancer(sauf=None):
    """La file restante (sans la vidéo sauf, encore en cours d'envoi). Si la fabrique est arrêtée, la réveille :
    réécrire un fichier de la file déclenche ville-video.path. Si elle tourne encore, elle relira la file d'elle-même."""
    reste = [j for j in serveur.jobs() if j.stem != sauf]
    if reste and not fabriques(): serveur.ecrire(reste[0], serveur.lire(reste[0]))
    return reste

def _etat():
    """(vidéo en cours de fabrication ou None, son étape, noms en attente)."""
    ec = serveur.lire(serveur.EN_COURS)
    actif = ec.get("nom") if ec.get("nom") and fabriques() else None
    return actif, ec.get("etape", "") if actif else "", [j.stem for j in serveur.jobs() if j.stem != actif]

def _cle(noms): return hashlib.md5(",".join(sorted(noms)).encode()).hexdigest()[:10]

def _bot_occupe():
    taches = [v for k, v in EN_COURS_BOT.items() if k in ("script", "auto")]
    return f"\n✍️ En ce moment, le bot fait autre chose : {taches[0]}. Cette vidéo-là arrivera dans la file ensuite (/stop à nouveau si besoin)." if taches else ""

# ---------------- Telegram ----------------
def menu():
    actif, etape, attente = _etat()
    if not actif and not attente: return say("Rien à arrêter : aucune vidéo en cours ni en attente." + _bot_occupe())
    L, clavier = [], []
    if actif:
        L.append(f"🎬 En cours : {actif} ({etape})")
        if etape.startswith("envoi"): L.append("   Elle est déjà en train d'être envoyée ou publiée : trop tard pour l'arrêter proprement.")
        else: clavier.append([{"text": "⛔ Arrêter et supprimer celle-ci" + (" (la suivante démarre)" if attente else ""), "callback_data": f"stop:un:{_cle([actif])}"}])
    if attente: L.append("⏳ En attente : " + ", ".join(attente))
    tout = ([actif] if actif and not etape.startswith("envoi") else []) + attente
    if tout and (attente or not clavier):
        clavier.append([{"text": f"🧹 Tout arrêter et vider la file ({len(tout)} vidéo{'s' if len(tout) > 1 else ''})", "callback_data": f"stop:tout:{_cle(tout)}"}])
    clavier.append([{"text": "Annuler", "callback_data": "stop:non:"}])
    L.append("\nUne vidéo arrêtée est supprimée (script, voix, plans) : on ne peut pas revenir en arrière." + _bot_occupe())
    say("\n".join(L), reply_markup={"inline_keyboard": clavier})

def bouton(action, cle):
    """Boutons de /stop (callback « stop:un|tout|non:<clé> ») ; la clé vérifie que la file n'a pas changé depuis le menu."""
    if action == "non": return say("OK, je ne touche à rien.")
    actif, etape, attente = _etat()
    if action == "un":
        if not actif or _cle([actif]) != cle: return say("Cette vidéo n'est plus en cours (finie ou déjà arrêtée). /stop pour voir où on en est.")
        if etape.startswith("envoi"): return say("Elle est déjà en train d'être envoyée ou publiée : je la laisse finir.")
        cibles = [actif]
    elif action == "tout":
        cibles = ([actif] if actif and not etape.startswith("envoi") else []) + attente
        if _cle(cibles) != cle: say("La file a changé entre-temps, voici où on en est :"); return menu()
    else: return
    for nom in cibles: (serveur.FILE / f"{nom}.json").unlink(missing_ok=True)   # d'abord hors de la file : la fabrique ne la reprendra pas
    if actif in cibles: arreter_fabrique()
    faits = [n for n in cibles if supprimer(n)]
    reste = relancer(sauf=None if actif in cibles else actif)
    L = [(f"⛔ « {faits[0]} » arrêtée et supprimée." if len(faits) == 1 else f"🧹 {len(faits)} vidéos arrêtées et supprimées : " + ", ".join(faits)) if faits else "Rien n'a été supprimé."]
    L.append((f"▶️ La suivante démarre : {reste[0].stem}" if actif in cibles or not actif else f"▶️ Ensuite : {reste[0].stem}") if reste else "La file est vide.")
    ea = etat_auto()
    if ea: L.append(f"🤖 Le mode auto continue : prochaine vidéo {quand_txt(ea[1][0])}. /manuel pour l'arrêter.")
    say("\n".join(L) + _bot_occupe())
