"""/statut : est-ce le bon moment pour lancer une vidéo ? Et tout ce qui se passe sur le serveur (CI, vidéo en cours, journée, réglages)."""
import os, json, time, shutil, datetime, pathlib, subprocess
import serveur
from ville import env, DATA, HEURE, load, reglage, etat_auto, quand_txt, AUTO_PAUSE, mode_auto
import voix

CPU_OCCUPE_PCT = 70          # au-delà (sans vidéo à nous en cours), le serveur fait autre chose : mieux vaut 🌙
RAM_MIN_GO = 2.0             # mémoire libre minimale pour une vidéo ⚡ (plusieurs Chromium en parallèle)
GIB = 1024 ** 3

def cpu_pct(pause=0.5):
    """Processeur réellement utilisé (deux relevés de /proc/stat), en %."""
    def releve():
        v = list(map(int, pathlib.Path("/proc/stat").read_text().split("\n", 1)[0].split()[1:]))
        return sum(v), v[3] + v[4]                       # total, inactif (idle + iowait)
    try:
        t1, i1 = releve(); time.sleep(pause); t2, i2 = releve()
        return max(0, min(100, round(100 * (1 - (i2 - i1) / max(1, t2 - t1)))))
    except (OSError, ValueError, IndexError): return None

def memoire_go():
    try:
        m = {l.split(":")[0]: int(l.split()[1]) * 1024 for l in pathlib.Path("/proc/meminfo").read_text().splitlines()}
        return m["MemTotal"] / GIB, m["MemAvailable"] / GIB
    except (OSError, ValueError, KeyError): return None, None

def duree(s):
    if s is None: return "?"
    m = int(s // 60)
    return f"{m} min" if m < 60 else f"{m // 60} h {m % 60:02d}"

def fabrique_active():
    """La fabrique (ville-video) travaille-t-elle, même si elle n'a pas encore dit sur quelle vidéo ?"""
    try: return subprocess.run(["systemctl", "is-active", "ville-video.service"], capture_output=True, text=True, timeout=10).stdout.strip() in ("active", "activating")
    except (OSError, subprocess.SubprocessError): return False

def titre(nom):
    """Titre lisible d'une histoire à partir du nom de son dossier."""
    try: return json.loads((DATA / "histoires" / nom / "script.json").read_text())["titre"]
    except (OSError, ValueError, KeyError): return nom

def du_jour(chemin: pathlib.Path, jour: datetime.date) -> bool:
    try: return datetime.date.fromtimestamp(chemin.stat().st_mtime) == jour
    except OSError: return False

def journee():
    jour = datetime.date.today()
    faites = sum(du_jour(d / "video.mp4", jour) for d in (serveur.ROOT / "videos").glob("????-??-??_*"))
    publiees = 0
    for f in (DATA / "histoires").glob("*/tiktok_publie.txt"):
        try: publiees += f.read_text().startswith(jour.strftime("%d/%m/%Y"))
        except OSError: pass
    ratees = sum(du_jour(f, jour) for f in (serveur.FILE / "echecs").glob("*.json"))
    return faites, publiees, ratees

def verdict(nb_ci, age_ci, cpu, ram_dispo, video_en_cours):
    if nb_ci:
        return (f"🔧 Ta CI tourne (depuis {duree(age_ci)}) : pas le moment pour une vidéo ⚡.\n"
                "Choisis 🌙 (elle ne prendra que le processeur libre) ou attends mon message « ✅ Ta CI a fini ».")
    if ram_dispo is not None and ram_dispo < RAM_MIN_GO:
        return f"🟠 Peu de mémoire libre ({ram_dispo:.1f} Go) : attends un peu avant de lancer une vidéo."
    if video_en_cours:
        return "🎬 Une vidéo est déjà en cours : une nouvelle se mettra dans la file (les ⚡ passent devant les 🌙)."
    if cpu is not None and cpu > CPU_OCCUPE_PCT:
        return f"🟠 Le serveur est occupé par autre chose (processeur à {cpu} %) : préfère 🌙."
    return "✅ Bon moment : tu peux lancer une vidéo ⚡ maintenant."

def rendu_txt():
    import gpu
    if gpu.actif(): return f"sur GPU loué (RunPod), haute qualité ; dépensé {gpu.suivi().get('depense', 0):.2f} $ sur {gpu.budget():g} $"
    return "sur le serveur" + (" (rendu GPU coupé : /gpu on)" if gpu.cle() else "")

def texte(travaux=()) -> str:
    pids = serveur.ci_pids(); ages = [a for a in map(serveur.age_processus_s, pids) if a is not None]
    age_ci = max(ages) if ages else None
    cpu = cpu_pct(); ram_tot, ram_dispo = memoire_go(); disque = shutil.disk_usage(serveur.ROOT).free / GIB
    ec = serveur.lire(serveur.EN_COURS); active = fabrique_active()
    attente = [j for j in serveur.jobs() if j.stem != ec.get("nom")]
    if active and not ec and attente: ec_inconnue, attente = attente[0], attente[1:]   # vidéo lancée sans étape connue
    else: ec_inconnue = None
    maintenant = time.time()
    L = [f"📊 Statut, {datetime.datetime.now():%H:%M}", "", verdict(len(pids), age_ci, cpu, ram_dispo, bool(ec) or active),
         "💬 Sujets, idées, scripts : toujours OK, c'est léger (Claude travaille sur ses serveurs ; ici à peine 300 Mo de mémoire)."]
    if ram_dispo is not None and ram_dispo < 1: L[-1] = f"💬 Sujets : attention, presque plus de mémoire libre ({ram_dispo:.1f} Go)."

    L += ["", "🖥️ Serveur",
          "• CI : " + (f"🔧 {len(pids)} job{'s' if len(pids) > 1 else ''} en cours depuis {duree(age_ci)}" if pids else "✅ aucun job"),
          f"• Processeur : {cpu if cpu is not None else '?'} % ({os.cpu_count()} cœurs)",
          f"• Mémoire : {ram_tot - ram_dispo:.1f} / {ram_tot:.1f} Go utilisés ({ram_dispo:.1f} Go libres)" if ram_tot else "• Mémoire : ?",
          f"• Disque : {disque:.0f} Go libres"]

    L += ["", "🎬 Vidéos"]
    if ec:
        etape, pct = ec.get("etape", ""), serveur.progression_rendu(ec["nom"]) if ec.get("etape") == "rendu 3D" else None
        prio = "⚡ prioritaire" if ec.get("priorite") == serveur.VITE else "🌙 en douceur"
        L.append(f"• En cours : « {titre(ec['nom'])} » : {etape}{f' {pct} %' if pct is not None else ''} ({prio})")
        L.append(f"  depuis {duree(maintenant - ec.get('debut', maintenant))}, cette étape depuis {duree(maintenant - ec.get('depuis', maintenant))}")
    elif ec_inconnue: L.append(f"• En cours : « {titre(ec_inconnue.stem)} » (étape non communiquée)")
    elif active: L.append("• La fabrique travaille (vidéo non communiquée)")
    else: L.append("• Aucune vidéo en cours")
    L.append("• En attente : " + (", ".join(f"« {titre(j.stem)} » ({'⚡' if serveur.priorite(j) == serveur.VITE else '🌙'})" for j in attente) if attente else "rien"))
    import publication
    for f in sorted(publication.A_PUBLIER.glob("*.json")):
        x = serveur.lire(f)
        try: L.append(f"• Publication en attente (pause de nuit) : « {titre(pathlib.Path(x['dossier']).name)} » {quand_txt(datetime.datetime.fromisoformat(x['quand']))}")
        except (KeyError, ValueError): pass
    L.append("• Le bot : " + (", ".join(travaux) if travaux else "rien en cours"))

    faites, publiees, ratees = journee()
    L += ["", "📅 Aujourd'hui", f"• Vidéos terminées : {faites}", f"• Publiées sur TikTok : {publiees}", f"• Ratées : {ratees}"]

    import publication
    ea = etat_auto(); session = DATA / "tiktok_session.json"
    mode_tt = {"bouton": "bouton sous chaque vidéo", "auto": "publication automatique", "non": "désactivée"}[publication.mode()]
    L += ["", "⚙️ Réglages",
          (f"• Mode : {'auto (je publie tout seul)' if mode_auto() == 'auto' else 'semi-auto (je t’envoie le fichier, tu publies)'}, environ {ea[0]} par jour, irrégulier, pause {AUTO_PAUSE} ; prochaine {quand_txt(ea[1][0])}" if ea else f"• Mode : manuel (sujets chaque jour à {HEURE})"),
          f"• Claude pour les vidéos : {reglage('CLAUDE_MODEL_VIDEO') or reglage('CLAUDE_MODEL', 'claude-opus-5-5')}, effort {reglage('CLAUDE_EFFORT_VIDEO') or reglage('CLAUDE_EFFORT', 'high')}",
          f"• Claude pour sujets et scripts : {reglage('CLAUDE_MODEL', 'claude-opus-5-5')}, effort {reglage('CLAUDE_EFFORT', 'high')}",
          f"• Voix : {voix.nom_actuel()}, {voix.debit_reglage():g} mots par seconde",
          f"• Rendu 3D : {rendu_txt()}",
          f"• TikTok : {mode_tt}" + (f", session du {datetime.date.fromtimestamp(session.stat().st_mtime):%d/%m/%Y}" if session.exists() else ", ⚠️ pas de session")]
    return "\n".join(L)
