"""Fabrique les vidéos 3D en file d'attente : lancée par systemd dès qu'une vidéo est demandée (ville-video.path), et toutes les 15 min.
Les vidéos ⚡ prioritaires passent d'abord, à fond ; les 🌙 en douceur n'utilisent que le processeur libre (nice 19), sans gêner ta CI.

Pour chaque histoire choisie dans Telegram (data/file_attente/*.json) :
  1. prépare videos/<histoire>/ (script au format du moteur, temps de chaque mot, voix en wav)
  2. Claude Code (ton abonnement) écrit les plans 3D en suivant formats/dans_cette_ville/moteur/AGENT_VIDEO.md et vérifie des aperçus
  3. rendu image par image (Chromium sans écran), musique + bruitages, mixage, compression pour Telegram
  4. envoi de la vidéo sur Telegram

  python video.py            traite la file d'attente
  python video.py <dossier>  refait la vidéo d'une histoire (dossier dans data/histoires/)
"""
import os, sys, json, re, html, time, shutil, signal, pathlib, subprocess, datetime, fcntl
import ville, publication, serveur
from ville import env, log, DATA, say, tg, chat

ROOT = pathlib.Path(env("VILLE_ROOT", pathlib.Path(__file__).resolve().parent.parent))
MOTEUR = ROOT / "formats" / "dans_cette_ville" / "moteur"
FILE = serveur.FILE
LEAD = 0.35
DUREE_MIN = 61.5                                        # plus d'une minute (monétisation) : le dernier plan est tenu plus longtemps si besoin
ABONNE_PART = 0.45                                      # le bouton « s'abonner » arrive à la 1re phrase après 45 % de la vidéo
VIDEOS_GARDEES = 30                                     # vidéos finales gardées sur le serveur (les plus récentes)
COEURS = max(1, int(env("VIDEO_COEURS", 4)))           # morceaux rendus en parallèle (la moitié en douceur)
RENDU_MAX_S = 6 * 3600

def sh(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode != 0: raise RuntimeError(f"{os.path.basename(str(cmd[0]))} a échoué : {(r.stderr or r.stdout)[-800:]}")
    return r.stdout

def preparer(d: pathlib.Path):
    sc = json.loads((d / "script.json").read_text()); mots = json.loads((d / "timing_mots.json").read_text())
    vdir = ROOT / "videos" / d.name; (vdir / "build").mkdir(parents=True, exist_ok=True)
    segs, k = [], 0
    for x in sc["segments"]:
        n = len(x["texte"].split()); w = mots[k:k + n]; k += n
        if not w: continue
        segs.append({"start": round(w[0]["debut"] + LEAD, 3), "end": round(w[-1]["fin"] + LEAD, 3),
                     "words": [{"s": round(m["debut"] + LEAD, 3), "e": round(m["fin"] + LEAD, 3)} for m in w]})
    duree = round(max(segs[-1]["end"] + 1.6, DUREE_MIN), 3)
    # « abonne-toi » (19/11, toutes les vidéos) : au début de la première phrase qui commence après 45 % de la vidéo ; script « abonne »: false pour l'enlever
    abonne = next((x["start"] for x in segs if x["start"] >= duree * ABONNE_PART), None) if sc.get("abonne", True) else None
    sh(["ffmpeg", "-v", "error", "-y", "-i", str(d / "voix.mp3"), "-af", f"adelay={int(LEAD * 1000)}:all=1,apad=whole_dur={duree + 0.5}",
        "-ac", "1", "-ar", "44100", str(vdir / "build" / "voice.wav")])
    json.dump({"duration": duree, "segments": segs, **({"abonne": abonne} if abonne is not None else {})}, open(vdir / "build" / "timings.json", "w"), indent=1)
    suj = sc.get("sujet") or {}                          # décor choisi avec le sujet (voir themes.json)
    eng = {"title": sc["titre"], "theme": suj.get("decor") or "classique", "decor": suj.get("decor_details", ""),
           "segments": [{"text": x["texte"], "visuel": x["visuel"], "shots": []} for x in sc["segments"][:len(segs)]]}
    if not (vdir / "script.json").exists() or not json.loads((vdir / "script.json").read_text())["segments"][0]["shots"]:
        (vdir / "script.json").write_text(json.dumps(eng, ensure_ascii=False, indent=1))
    return vdir

ASSETS = MOTEUR / "assets"                              # bibliothèque d'assets réutilisables (personnages, monstres, objets, bâtiments…)
THEMES_F = MOTEUR / "themes.json"
# Le réalisateur lit tout (sauf tes clés et les données du bot) mais n'écrit que dans sa vidéo, la bibliothèque d'assets et themes.json :
# le moteur, le code du bot et la vidéo modèle sont hors de sa portée (testé : écritures refusées).
# Chemins ABSOLUS (« //chemin » pour Claude Code) : une règle « ./ » se lit depuis le dossier courant de l'agent, qui change dès qu'il fait
# un cd (vu le 17/11 : ses écritures de shots.js refusées, et l'interdiction de lire .env qui ne s'appliquait plus).
_R = "/" + str(ROOT)
OUTILS_AGENT = ["Read", "Glob", "Grep", f"Write({_R}/videos/**)", f"Edit({_R}/videos/**)", f"Write({_R}/formats/dans_cette_ville/moteur/assets/**)", f"Edit({_R}/formats/dans_cette_ville/moteur/assets/**)",
                f"Edit({_R}/formats/dans_cette_ville/moteur/themes.json)", "Bash(node formats/dans_cette_ville/moteur/render3d.js:*)", f"Bash(node {ROOT}/formats/dans_cette_ville/moteur/render3d.js:*)",
                "Bash(montage:*)", "Bash(ls:*)", "Bash(mkdir:*)"]
INTERDITS_AGENT = [f"Read({_R}/commun/.env)", f"Read({_R}/commun/data/**)", f"Write({_R}/videos/02-roblox-test-ballons/**)", f"Edit({_R}/videos/02-roblox-test-ballons/**)"]

def catalogue_assets():
    """« - nom : description » de chaque asset (la 1re ligne de commentaire du fichier)."""
    L = []
    for f in sorted(ASSETS.glob("*.js")):
        try: tete = f.read_text(errors="ignore").splitlines()[0]
        except (OSError, IndexError): continue
        L.append(f"- {f.stem} : {tete.lstrip('/ ').strip()[:200]}")
    return "\n".join(L) or "(vide pour l'instant : tu crées les premiers)"

def verifier_themes(avant: str):
    """Après le réalisateur : themes.json lisible, décors existants inchangés, nouveaux décors complets. Sinon on répare."""
    try: ancien = json.loads(avant)
    except ValueError: return
    try: nouveau = json.loads(THEMES_F.read_text())
    except (OSError, ValueError): THEMES_F.write_text(avant); log.warning("themes.json illisible après le réalisateur : remis comme avant"); return
    repare = {**nouveau, **{k: v for k, v in ancien.items()}}               # les décors existants ne changent pas
    repare = {k: v for k, v in repare.items() if k in ancien or (isinstance(v, dict) and all(isinstance(v.get(c), str) for c in ("label", "emoji", "description")))}
    if repare != nouveau:
        THEMES_F.write_text(json.dumps(repare, ensure_ascii=False, indent=1)); log.warning("themes.json corrigé après le réalisateur")
    for k in set(repare) - set(ancien): log.info("nouveau décor créé : %s", k)

def agent(vdir: pathlib.Path, reprise=None):
    """Le réalisateur écrit les plans, puis le contrôle les relit et lui renvoie les problèmes. reprise = (session, consigne) : reprend une session."""
    import ligne
    rel = vdir.relative_to(ROOT)
    prompt = (f"Fabrique les plans 3D de la vidéo {rel} en suivant exactement formats/dans_cette_ville/moteur/AGENT_VIDEO.md (lis-le d'abord, "
              f"puis l'exemple videos/02-roblox-test-ballons). Le script est {rel}/script.json, les temps sont dans {rel}/build/timings.json. "
              "La ville a son propre décor (theme et decor dans script.json) : suis la section « Le décor » de AGENT_VIDEO.md. "
              "Reste à la racine (ne fais pas de cd : les commandes sont prévues depuis la racine). Quand le contrôle (--controle) ne trouve plus de problème et que les aperçus sont bons, termine (ne lance pas le rendu complet).\n\n" + ligne.texte()
              + "\nBIBLIOTHÈQUE D'ASSETS (formats/dans_cette_ville/moteur/assets/, voir « La bibliothèque d'assets » dans AGENT_VIDEO.md) : réutilise ce qui convient, "
              "crée dans la bibliothèque ce qui manque (personnage, monstre, animal, véhicule, objet, bâtiment…), carte blanche.\n" + catalogue_assets()
              + ("\nCi-dessous, les leçons tirées des stats de notre public. Tu es le réalisateur : applique ce qui concerne l'image "
                 "(premier plan, cadrage, caméra, rythme des plans, lumière, décor, ce qu'on voit quand les gens décrochent). "
                 "Ne modifie jamais les textes de script.json : la voix est déjà enregistrée." + ville.lecons() if ville.lecons() else ""))
    modele = ville.reglage("CLAUDE_MODEL_VIDEO") or ville.reglage("CLAUDE_MODEL", ville.MODELE_DEFAUT)   # réglables depuis Telegram (/modele, /effort)
    effort = ville.reglage("CLAUDE_EFFORT_VIDEO") or ville.reglage("CLAUDE_EFFORT", ville.EFFORT_DEFAUT)
    log.info("plans 3D avec %s, effort %s", modele, effort or "par défaut")
    ASSETS.mkdir(exist_ok=True); themes_avant = THEMES_F.read_text()

    def lancer(texte, session=None):
        return serveur.executer([env("CLAUDE_BIN", "claude"), "-p", texte, "--output-format", "json", "--model", modele,
                                 *(["--effort", effort] if effort else []), *(["--resume", session] if session else []),
                                 "--permission-mode", "default", "--tools", "Read,Write,Edit,Glob,Grep,Bash",
                                 "--allowedTools", *OUTILS_AGENT, "--disallowedTools", *INTERDITS_AGENT], 3 * 3600, cwd=ROOT)
    journal = []
    try:
        r = lancer(reprise[1], reprise[0]) if reprise else lancer(prompt); journal.append(r.stdout or r.stderr)
        shots = vdir / "shots.js"
        if not shots.exists(): raise RuntimeError("Claude Code n'a pas écrit shots.js : " + (r.stdout or r.stderr)[-400:])
        # relecture automatique : le contrôle repère ce qui gâche l'image, l'agent corrige (dans la même session, il garde son contexte)
        for tour in range(1, CONTROLE_TOURS + 1):
            c = controler(vdir)
            if c is None or not c["problemes"]: break
            try: session = json.loads(r.stdout).get("session_id")
            except (ValueError, AttributeError): session = None
            if not session: log.warning("contrôle : pas de session à reprendre pour corriger"); break
            log.info("contrôle %s, tour %d : %d problème(s), l'agent corrige", vdir.name, tour, c["problemes"])
            r = lancer(f"Le contrôle automatique a relu toute ta vidéo : {c['problemes']} problème(s). Corrige chacun dans shots.js "
                       f"(caméra, figurants, objets), relance « node formats/dans_cette_ville/moteur/render3d.js {rel} --controle » jusqu'à ce qu'il n'y ait "
                       "plus de problème, regarde un aperçu des plans changés, puis termine (ne lance pas le rendu complet).\n\n" + c["rapport"], session)
            journal.append(r.stdout or r.stderr)
        else:
            c = controler(vdir)
        if c and c["problemes"]:
            log.warning("contrôle %s : %d problème(s) restant(s)", vdir.name, c["problemes"])
            try: say(f"⚠️ « {vdir.name} » : {c['problemes']} défaut(s) d'image restent après {CONTROLE_TOURS} corrections (détail : build/controle.json). Le rendu continue.")
            except Exception: pass
    finally:
        verifier_themes(themes_avant)
        (vdir / "build" / "agent_log.json").write_text("\n".join(journal))

CONTROLE_TOURS = 2                                       # corrections demandées à l'agent après le contrôle automatique, au plus

def controler(vdir: pathlib.Path):
    """Relit la vidéo (render3d.js --controle : sujet bouché, caché, ciel vide, traversées, têtes coupées, visages mal placés).
    Renvoie {"problemes": n, "rapport": texte}, ou None si le contrôle lui-même a échoué (on ne bloque pas la vidéo pour ça)."""
    rel = str(vdir.relative_to(ROOT))
    try:
        r = serveur.executer(["node", str(MOTEUR / "render3d.js"), rel, "--controle"], 30 * 60, cwd=ROOT)
        if r.returncode not in (0, 2): raise RuntimeError((r.stderr or r.stdout)[-400:])
        c = json.loads((vdir / "build" / "controle.json").read_text())
        return {"problemes": int(c["problemes"]), "rapport": c["rapport"]}
    except Exception:
        log.exception("contrôle des plans"); return None

def rendu_gpu(vdir: pathlib.Path, job) -> bool:
    """Rendu haute qualité sur un GPU loué (gpu.py), si RunPod est configuré. False : pas de GPU, ou échec (on rend alors sur le serveur)."""
    import gpu
    if not gpu.actif(): return False
    prio = serveur.priorite(job) if job else serveur.VITE
    try:
        r = gpu.rendre(vdir, lambda etape: serveur.statut(vdir.name, etape, prio))
        log.info("rendu GPU %s : %s, %s s, %.3f $", vdir.name, r.get("carte"), r.get("duree_s"), gpu.suivi()["rendus"][-1].get("cout", 0))
        return True
    except Exception as e:
        log.exception("rendu GPU")
        try: say(f"⚠️ Rendu sur GPU impossible pour « {vdir.name} » : {str(e)[:400]}\nJe le fais sur le serveur, en qualité normale (plus long).")
        except Exception: pass
        return False

# 19/11 : le premier vrai test GPU avait un flash noir toutes les 50 images (les 6 premières images de chaque morceau). render3d.js
# chauffe maintenant la carte avant chaque morceau ; par sécurité, chaque rendu GPU est relu et refait sur le serveur s'il reste du noir.
NOIR_Y = 24                                             # luminosité moyenne sous laquelle une image est « noire » (le noir vidéo vaut 16)
def images_noires(video: pathlib.Path) -> list:
    """Les numéros des images (presque) noires de la vidéo muette."""
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", str(video), "-vf", "scale=54:96,signalstats,metadata=print:key=lavfi.signalstats.YAVG",
                        "-f", "null", "-"], capture_output=True, text=True)
    return [i for i, y in enumerate(float(x) for x in re.findall(r"YAVG=([\d.]+)", r.stderr)) if y < NOIR_Y]

def reparer_noires(vdir: pathlib.Path, noires: list, fps=30, marge=4) -> bool:
    """Refait sur le serveur (qualité normale) seulement les passages noirs du rendu GPU et les recolle à leur place, comme pour
    « Ton regard rapporte » le 19/11 (15 s noires sur une RTX 3080, puis encore sur une RTX 3070). False si c'est trop ou si ça rate."""
    b = vdir / "build"; muet = b / "video_silent.mp4"
    total = int(sh(["ffprobe", "-v", "error", "-count_frames", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", str(muet)]).strip())
    if len(noires) > total / 2: return False
    plages = []                                          # [début, fin) en images, collées si moins d'une demi-seconde les sépare
    for i in noires:
        if plages and i - plages[-1][1] < fps // 2: plages[-1][1] = i + 1
        else: plages.append([i, i + 1])
    plages = [(max(0, a - marge), min(total, z + marge)) for a, z in plages]
    rel = str(vdir.relative_to(ROOT)); bouts, entrees = [], ["-i", str(muet)]; filtre, pos = [], 0
    for k, (a, z) in enumerate(plages):
        f = b / f"reparation_{k}.mp4"
        sh(["node", str(MOTEUR / "render3d.js"), rel, "--from", str(a / fps), "--to", str(z / fps), "--out", str(f), "--workers", str(COEURS)], cwd=ROOT)
        if images_noires(f): return False
        entrees += ["-i", str(f)]; bouts.append(f)
        if a > pos: filtre.append(f"[0:v]trim=start_frame={pos}:end_frame={a},setpts=PTS-STARTPTS[p{k}]")
        filtre.append(f"[{k + 1}:v]setpts=PTS-STARTPTS[r{k}]"); pos = z
    if pos < total: filtre.append(f"[0:v]trim=start_frame={pos},setpts=PTS-STARTPTS[fin]")
    noms = "".join(x[x.rindex("["):] for x in filtre)
    filtre.append(f"{noms}concat=n={len(filtre)}:v=1:a=0[v]")
    neuf = b / "video_silent_repare.mp4"
    sh(["ffmpeg", "-v", "error", "-y", *entrees, "-filter_complex", ";".join(filtre), "-map", "[v]", "-c:v", "libx264", "-preset", "medium",
        "-crf", "17", "-pix_fmt", "yuv420p", str(neuf)])
    if images_noires(neuf): return False
    os.replace(neuf, muet)
    for f in bouts: f.unlink(missing_ok=True)
    log.info("rendu GPU %s : %d passage(s) noir(s) refait(s) sur le serveur", vdir.name, len(plages))
    return True

def rendu_3d(vdir: pathlib.Path, job):
    """Rendu image par image : sur GPU (RunPod) si configuré, sinon sur le serveur, découpé en morceaux parallèles.
    Doux : nice 19 (seulement le processeur libre) ; /vite pendant le rendu → relance à fond."""
    if rendu_gpu(vdir, job):
        noires = images_noires(vdir / "build" / "video_silent.mp4")
        if not noires: return
        log.warning("rendu GPU %s : %d image(s) noire(s) %s… : passages refaits sur le serveur", vdir.name, len(noires), noires[:12])
        try:
            if reparer_noires(vdir, noires): return
        except Exception: log.exception("réparation des passages noirs")
        try: say(f"⚠️ Le rendu GPU de « {vdir.name} » avait {len(noires)} image(s) noire(s) : je le refais en entier sur le serveur (plus lent, mais propre).")
        except Exception: pass
    rel, journal, t0 = str(vdir.relative_to(ROOT)), vdir / "build" / "rendu.log", time.time()
    while True:
        prio = serveur.priorite(job) if job else serveur.VITE
        cmd = ["node", str(MOTEUR / "render3d.js"), rel, "--workers", str(COEURS if prio == serveur.VITE else max(1, COEURS // 2))]
        if prio != serveur.VITE: cmd = ["nice", "-n", "19", "ionice", "-c", "3", *cmd]
        serveur.statut(vdir.name, "rendu 3D", prio); log.info("rendu %s (%s)", vdir.name, prio)
        relance = False
        with open(journal, "w") as out:
            p = subprocess.Popen(cmd, cwd=ROOT, stdout=out, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, start_new_session=True)
            while p.poll() is None:
                time.sleep(5)
                if time.time() - t0 > RENDU_MAX_S:
                    os.killpg(p.pid, signal.SIGTERM); p.wait(); raise RuntimeError("rendu trop long (plus de 6 h)")
                if prio != serveur.VITE and job and serveur.priorite(job) == serveur.VITE:
                    os.killpg(p.pid, signal.SIGTERM); p.wait(); relance = True
                    log.info("passage en priorité : je relance le rendu à fond"); break
        if relance: continue
        if p.returncode != 0: raise RuntimeError("le rendu 3D a échoué : " + journal.read_text()[-600:])
        for f in (vdir / "build").glob("*.progress"): f.unlink(missing_ok=True)
        return

def rendre(vdir: pathlib.Path, job=None):
    b = vdir / "build"
    rendu_3d(vdir, job)
    serveur.statut(vdir.name, "musique et mixage", serveur.priorite(job) if job else serveur.VITE)
    ev = b / "events.json"
    if not ev.exists(): ev.write_text('{"pops": [], "wind": []}')
    sh([sys.executable, str(MOTEUR / "sfx_music.py"), str(b / "timings.json"), str(ev), str(b / "music.wav")])
    final = vdir / "video.mp4"
    sh(["bash", str(MOTEUR / "mux.sh"), str(b), str(final)])
    dur = float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(final)]))
    if final.stat().st_size > 48e6:                       # Telegram refuse les vidéos de plus de 50 Mo
        kbps = int(46e6 * 8 / dur / 1000) - 200
        tmp = vdir / "video_tg.mp4"
        sh(["ffmpeg", "-v", "error", "-y", "-i", str(final), "-c:v", "libx264", "-preset", "medium", "-b:v", f"{kbps}k",
            "-maxrate", f"{kbps * 2}k", "-bufsize", f"{kbps * 2}k", "-c:a", "copy", "-movflags", "+faststart", str(tmp)])
        return final, tmp
    return final, final

def envoyer(d, final, tgfile, auto=False, publier=True):
    sc = json.loads((d / "script.json").read_text())
    with open(tgfile, "rb") as f:
        tg("sendVideo", chat_id=chat(), caption=f"🎬 {sc['titre']}"[:1000], supports_streaming="true", width=1080, height=1920,
           files={"video": f})
    if auto and not publier: return publication.envoyer_fichier(d)   # semi-auto : le fichier, la légende, « ✅ C'est publié »
    say(f"<code>{html.escape((d / 'legende.txt').read_text().strip())}</code>", parse_mode="HTML")   # un tap pour copier
    say(f"Fichier en pleine qualité sur le serveur : {final}")
    try:                                                  # TikTok : mode auto → publiée tout de suite ; sinon selon TIKTOK_PUBLICATION
        if auto: publication.publier_ou_differer(d)          # pas de publication pendant la pause de nuit
        else: publication.proposer(d)
    except Exception as e:
        log.exception("TikTok")
        try: say(f"❌ TikTok : {e}"[:1000])
        except Exception: pass

def nettoyer(vdir: pathlib.Path):
    """Après l'envoi : supprime les fichiers de travail lourds (le script, les plans et les temps restent, pour les stats),
    et ne garde que les VIDEOS_GARDEES vidéos finales les plus récentes."""
    b = vdir / "build"
    for f in ("video_silent.mp4", "music.wav", "voice.wav"): (b / f).unlink(missing_ok=True)
    for f in b.glob("*.progress"): f.unlink(missing_ok=True)
    for dd in ("preview", "parts"): shutil.rmtree(b / dd, ignore_errors=True)
    finales = sorted((p for p in (ROOT / "videos").glob("????-??-??_*") if (p / "video.mp4").exists()), key=lambda p: (p / "video.mp4").stat().st_mtime)
    for p in finales[:-VIDEOS_GARDEES]:
        for f in ("video.mp4", "video_tg.mp4"): (p / f).unlink(missing_ok=True)

def faire(d: pathlib.Path, job=None):
    info = serveur.lire(job) if job else {}
    prio = info.get("priorite") or (serveur.DOUX if job else serveur.VITE)
    log.info("vidéo : %s (%s%s)", d.name, prio, ", auto" if info.get("auto") else ""); t0 = time.time()
    try:
        serveur.statut(d.name, "préparation", prio)
        import voix; sc = json.loads((d / "script.json").read_text())
        if not voix.a_jour(sc, d):                       # voix d'avant la règle « huss » (heuss, ×2,5) : refaite, sinon pas de vidéo
            serveur.statut(d.name, "voix refaite (règle huss)", prio)
            say(f"🎙️ « {d.name} » : sa voix date d'avant la règle « huss » (dit « heuss », 2,5 fois plus vite). Je la refais avant la vidéo.")
            if not voix.histoire(sc, d): raise RuntimeError("la voix ne suit pas la règle « huss » et je ne peux pas la refaire (clé ElevenLabs manquante)")
        vdir = preparer(d)
        if not (vdir / "shots.js").exists():
            serveur.statut(d.name, "plans 3D (Claude)", prio); agent(vdir)
        final, tgfile = rendre(vdir, job)
        serveur.statut(d.name, "envoi", prio)
        auto, publier = bool(info.get("auto")), info.get("publier", True)
        if auto:                                         # le mode a pu changer depuis la demande : on le relit maintenant (sans écrire l'état)
            s = ville.load(); publier = bool(s.get("auto")) and s.get("auto_mode", "auto") == "auto"
        envoyer(d, final, tgfile, auto=auto, publier=publier)
        (d / "video_envoyee.txt").write_text(datetime.datetime.now().isoformat(timespec="minutes"))
        try: nettoyer(vdir)
        except OSError: log.exception("ménage")
    finally:
        serveur.statut(None)
    log.info("vidéo envoyée : %s (%.0f min)", d.name, (time.time() - t0) / 60)

def dans_fenetre():
    f = env("VIDEO_FENETRE", "")                         # ex. 00:00-08:00 ; vide = à toute heure (ne concerne que les vidéos en douceur)
    if not f: return True
    a, b = f.split("-"); h = datetime.datetime.now().strftime("%H:%M")
    return a <= h < b if a < b else (h >= a or h < b)

def suivant(deja):
    for job in serveur.jobs():                           # les prioritaires d'abord
        if job.name in deja: continue
        if serveur.priorite(job) == serveur.VITE or dans_fenetre(): return job
    return None

if __name__ == "__main__":
    lock = open(DATA / "video.lock", "w"); fcntl.flock(lock, fcntl.LOCK_EX)   # attend son tour : une seule vidéo à la fois
    import gpu; gpu.nettoyer_orphelins()                # aucun rendu en cours ici : un pod de rendu encore allumé est oublié, on le supprime
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))   # /stop ou arrêt du service : on sort proprement (le pod GPU loué est supprimé)
    if len(sys.argv) > 1:
        faire(pathlib.Path(sys.argv[1]).resolve()); sys.exit(0)
    deja = set()                                         # la file est relue après chaque vidéo : celles demandées entre-temps passent aussi
    while (job := suivant(deja)) is not None:
        deja.add(job.name); d = pathlib.Path(serveur.lire(job).get("dossier", ""))
        if (d / "video_envoyee.txt").exists():           # déjà faite et envoyée (fichier de file réapparu) : on ne la refait pas
            job.unlink(missing_ok=True); continue
        try:
            faire(d, job); job.unlink(missing_ok=True)
        except Exception as e:
            log.exception("échec vidéo")
            try: (FILE / "echecs").mkdir(exist_ok=True); shutil.move(str(job), FILE / "echecs" / job.name)
            except OSError: log.exception("déplacement vers echecs")
            try: say(f"❌ Vidéo « {d.name} » ratée : {e}"[:1000] + "\nRelance : python video.py " + str(d))
            except Exception: pass
