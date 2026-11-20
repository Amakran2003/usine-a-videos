"""Rendu 3D sur un GPU loué chez RunPod : quelques minutes au lieu d'une heure, et en haute qualité (formats/dans_cette_ville/moteur/qualite.js :
occlusion ambiante, ombres fines, sur-échantillonnage). Actif dès que RUNPOD_API_KEY est dans .env (sauf RENDU_GPU=off, ou /gpu off).

Pour chaque vidéo : on loue le GPU le moins cher disponible (sous RUNPOD_PRIX_MAX $/h, Community Cloud d'abord) avec l'image officielle
Playwright de Microsoft. On y envoie le moteur et les plans par l'API (ni SSH ni port ouvert : rien n'est exposé), le pod installe les
pilotes graphiques, vérifie que Chromium dessine bien sur la carte NVIDIA, rend la vidéo ; on rapatrie le fichier et on SUPPRIME le pod.
Garde-fous pour ton crédit :
- budget total RUNPOD_BUDGET (15 $ par défaut) : une fois dépensé, plus de GPU, les vidéos sont rendues sur le serveur ;
- 30 min au plus par vidéo, puis le pod est supprimé (au pire ~0,25 $) ;
- le pod s'arrête de lui-même au bout de 45 min, même si le serveur plante (son programme principal est un « sleep ») ;
- au début de chaque fabrication, les pods « ville-rendu-… » restés allumés sont supprimés.
Si le GPU échoue, la vidéo est rendue sur le serveur, comme avant (qualité normale).

  python gpu.py cle     enregistre ta clé API RunPod (tapée sans s'afficher), montre les GPU disponibles, propose le test
  python gpu.py test    loue un GPU quelques minutes : rend 10 s de la vidéo modèle en haute qualité, te l'envoie sur Telegram,
                        avec le temps et le coût
  python gpu.py etat    dépensé, budget, pods allumés
"""
import io, os, re, sys, json, math, time, base64, shlex, getpass, hashlib, tarfile, pathlib, datetime, threading
from concurrent.futures import ThreadPoolExecutor
import requests
from ville import env, reglage, ecrire_env, log, DATA, say, tg, chat

API = "https://api.runpod.io/v2"
IMAGE = "mcr.microsoft.com/playwright:v1.65.1-noble"   # même version de Playwright que sur le serveur
ROOT = pathlib.Path(env("VILLE_ROOT", pathlib.Path(__file__).resolve().parent.parent))
MOTEUR = ROOT / "formats" / "dans_cette_ville" / "moteur"
SUIVI = DATA / "gpu.json"                               # {"depense": $, "rendus": [...]}
PREFIXE, PREFIXE_TEST = "ville-rendu-", "ville-test-"
BUDGET_DEFAUT, PRIX_MAX_DEFAUT = 15.0, 0.5
DUREE_MAX_S = 30 * 60                                   # une vidéo, de la location au rapatriement
VIE_POD_S = 45 * 60                                     # le pod s'arrête de lui-même au-delà
DEMARRAGE_MAX_S = 10 * 60
PODS_MAX = 2                                            # pods essayés par vidéo (une 2e machine si la 1re n'a pas de GPU utilisable)
CANDIDATS_MAX = 6                                       # types de GPU essayés à la location (stock épuisé…)
EXTRAIT_S = 10                                          # durée rendue par le test
ENVOI_ARG, ENVOI_ARGS = 3000, 150                       # base64 par argument (4096 max), arguments par appel : ~450 Ko
MORCEAUX_MAX = 2                                        # morceaux en même temps sur la carte : à 6, la mémoire de la carte sature et des passages sortent noirs (19/11) ; RUNPOD_MORCEAUX pour forcer
RETOUR_OCTETS = 700_000                                 # par appel : la sortie est limitée à 1 Mio, en base64
RETOUR_PARALLELE = 4
# cartes qui savent dessiner (Vulkan) et pas trop chères ; pas les A100/H100, faites pour le calcul
GPU_GRAPHIQUE = re.compile(r"RTX|\bL4\b|L40|A40|\bA10\b|A16|\bT4\b", re.I)
_verrou = threading.Lock()

class ErreurGPU(RuntimeError): pass
class PasPret(Exception):
    def __init__(self, attente): super().__init__(attente); self.attente = attente

# ---------------- réglages et budget ----------------
def cle(): return reglage("RUNPOD_API_KEY", "") or ""
def budget(): return float(reglage("RUNPOD_BUDGET", BUDGET_DEFAUT))
def prix_max(): return float(reglage("RUNPOD_PRIX_MAX", PRIX_MAX_DEFAUT))
def actif(): return bool(cle()) and reglage("RENDU_GPU", "auto") != "off"

def suivi():
    try: return json.loads(SUIVI.read_text())
    except (OSError, ValueError): return {"depense": 0.0, "rendus": []}

def noter(entree):
    """Ajoute une location au suivi des dépenses (estimées : prix horaire du pod × durée de vie)."""
    with _verrou:
        s = suivi(); s["depense"] = round(s.get("depense", 0) + entree.get("cout", 0), 4)
        s["rendus"] = (s.get("rendus", []) + [entree])[-50:]
        tmp = SUIVI.with_name(".gpu.tmp"); tmp.write_text(json.dumps(s, ensure_ascii=False, indent=1)); os.replace(tmp, SUIVI)

def reste(): return budget() - suivi().get("depense", 0)

# ---------------- API RunPod (v2) ----------------
def _entetes(): return {"Authorization": f"Bearer {cle()}"}

def _detail(r):
    try: d = r.json(); return str(d.get("detail") or d.get("title") or d.get("error") or d)[:300]
    except ValueError: return (r.text or "")[:300]

def api(meth, chemin, corps=None, params=None, essais=4):
    for i in range(essais):
        try: r = requests.request(meth, API + chemin, headers=_entetes(), json=corps, params=params, timeout=60)
        except requests.RequestException as e:
            if i == essais - 1: raise ErreurGPU(f"RunPod injoignable : {type(e).__name__}")
            time.sleep(3 * (i + 1)); continue
        if r.status_code in (429, 502, 503, 504) and i < essais - 1:
            time.sleep(min(30, int(r.headers.get("Retry-After") or 3 * (i + 1)))); continue
        if r.status_code == 401: raise ErreurGPU("clé RunPod refusée (python gpu.py cle pour la changer)")
        if r.status_code >= 400: raise ErreurGPU(f"RunPod {meth} {chemin} : {r.status_code} {_detail(r)}")
        return r.json() if r.content else {}

def executer(pod, commande, attente=20, essais=30):
    """Lance une commande dans le pod (sans shell : ["sh", "-c", "…"] pour en avoir un). Renvoie {stdout, stderr, exitCode, timedOut}."""
    for _ in range(essais):
        try: r = requests.post(f"{API}/pods/{pod}/exec", headers=_entetes(), json={"command": commande, "timeoutSeconds": attente}, timeout=attente + 60)
        except requests.RequestException: time.sleep(5); continue
        if r.status_code in (409, 503): raise PasPret(int(r.headers.get("Retry-After") or 5))
        if r.status_code in (429, 502, 504): time.sleep(min(30, int(r.headers.get("Retry-After") or 5))); continue
        if r.status_code >= 400: raise ErreurGPU(f"commande refusée par RunPod : {r.status_code} {_detail(r)}")
        return r.json()
    raise ErreurGPU("RunPod ne répond plus aux commandes")

def sh(pod, script, *args, attente=20):
    """Script shell dans le pod ; erreur si son code de sortie n'est pas 0. Renvoie sa sortie."""
    for _ in range(20):
        try: d = executer(pod, ["sh", "-c", script, "ville", *args], attente); break
        except PasPret as p: time.sleep(min(30, p.attente))
    else: raise ErreurGPU("le pod ne répond pas")
    if d.get("timedOut"): raise ErreurGPU(f"commande trop longue dans le pod : {script[:80]}")
    if d.get("exitCode") != 0: raise ErreurGPU(f"commande ratée dans le pod ({d.get('exitCode')}) : {(d.get('stderr') or d.get('stdout') or '')[-300:]}")
    return d.get("stdout") or ""

def gpus_disponibles():
    """[(prix $/h, cloud, id, nom, vCPU)] des cartes graphiques en stock sous le prix maximum, de la moins chère à la plus chère."""
    d = api("GET", "/catalog/gpus", params={"include": "AVAILABILITY", "product": "POD"})
    out = []
    for g in d.get("gpus", []):
        if g.get("manufacturer") != "NVIDIA" or not GPU_GRAPHIQUE.search(f"{g.get('id', '')} {g.get('name', '')}"): continue
        if g.get("availability") in (None, "NONE"): continue
        for cloud in ("community", "secure"):
            p = (g.get("price") or {}).get(cloud)
            if g.get(cloud) and p and p <= prix_max(): out.append((p, cloud.upper(), g["id"], g.get("name") or g["id"], g.get("minVcpuCount")))
    return sorted(out, key=lambda x: (x[0], x[1] != "COMMUNITY"))

def pods(prefixe=PREFIXE):
    return [p for p in api("GET", "/pods").get("pods", []) if str(p.get("name", "")).startswith(prefixe)]

def _age_h(p):
    try: return max(0.0, (datetime.datetime.now(datetime.timezone.utc) - datetime.datetime.fromisoformat(p["createdAt"].replace("Z", "+00:00"))).total_seconds() / 3600)
    except (KeyError, ValueError, AttributeError): return 0.0

def supprimer(pod, raison=""):
    """Supprime le pod (plus aucune facturation) et note ce qu'il a coûté."""
    try: p = api("GET", f"/pods/{pod}")
    except ErreurGPU: p = {}
    api("DELETE", f"/pods/{pod}")
    cout = round(float(p.get("cost") or 0) * min(_age_h(p), VIE_POD_S / 3600), 4) if p else 0.0
    log.info("pod RunPod %s supprimé%s (≈ %.3f $)", pod, f" ({raison})" if raison else "", cout)
    return cout

def nettoyer_orphelins():
    """Supprime les pods de rendu restés allumés (serveur coupé pendant un rendu…). Appelé avant chaque fabrication."""
    if not cle(): return
    try:
        for p in pods(PREFIXE):
            noter({"quand": datetime.datetime.now().isoformat(timespec="minutes"), "video": p.get("name"), "orphelin": True,
                   "cout": supprimer(p["id"], "resté allumé")})
    except Exception as e: log.warning("nettoyage des pods RunPod : %s", e)

# ---------------- le rendu ----------------
def paquet(vdir: pathlib.Path) -> bytes:
    """Le moteur, les assets, les polices, et les plans de la vidéo (tar.gz)."""
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as t:
        # tous les .js du moteur (le 19/11, personnage.js manquait : le rendu GPU aurait planté), plus la page, les décors et le script du pod
        for f in sorted({*(p.name for p in MOTEUR.glob("*.js")), "index.html", "themes.json", "pod_rendu.sh"}):
            t.add(MOTEUR / f, arcname=f"formats/dans_cette_ville/moteur/{f}")
        for d in (MOTEUR / "vendor", MOTEUR / "assets", ROOT / "commun" / "polices"): t.add(d, arcname=str(d.relative_to(ROOT)))
        for f in [*vdir.glob("*.js"), *vdir.glob("*.json"), vdir / "build" / "timings.json"]: t.add(f, arcname=str(f.relative_to(ROOT)))
        # anciens chemins (avant la réorganisation du 20/11) : les vidéos d'avant importent encore /pipeline/roblox/assets/…
        for ancien, cible in (("pipeline/roblox", "../formats/dans_cette_ville/moteur"), ("pipeline/fonts", "../commun/polices")):
            lien = tarfile.TarInfo(ancien); lien.type = tarfile.SYMTYPE; lien.linkname = cible; t.addfile(lien)
    return buf.getvalue()

def envoyer(pod, donnees: bytes):
    b64 = base64.b64encode(donnees).decode(); bouts = [b64[i:i + ENVOI_ARG] for i in range(0, len(b64), ENVOI_ARG)]
    sh(pod, "rm -rf /work && mkdir -p /work")
    for i in range(0, len(bouts), ENVOI_ARGS): sh(pod, 'printf %s "$@" >> /work/paquet.b64', *bouts[i:i + ENVOI_ARGS])
    recu = sh(pod, "base64 -d /work/paquet.b64 > /work/paquet.tgz && sha256sum /work/paquet.tgz && mkdir -p /work/ville && tar xzf /work/paquet.tgz -C /work/ville")
    if hashlib.sha256(donnees).hexdigest() not in recu: raise ErreurGPU("envoi du moteur corrompu")

def rapatrier(pod, sortie: pathlib.Path):
    taille = int(sh(pod, "stat -c %s /work/sortie.mp4").strip()); n = math.ceil(taille / RETOUR_OCTETS)
    def bout(i):
        d = base64.b64decode(sh(pod, f"dd if=/work/sortie.mp4 bs={RETOUR_OCTETS} skip={i} count=1 2>/dev/null | base64 -w0", attente=25))
        if len(d) != min(RETOUR_OCTETS, taille - i * RETOUR_OCTETS): raise ErreurGPU(f"morceau {i} incomplet")
        return d
    with ThreadPoolExecutor(RETOUR_PARALLELE) as ex: donnees = b"".join(ex.map(bout, range(n)))
    if hashlib.sha256(donnees).hexdigest() != sh(pod, "cat /work/sortie.sha256").strip(): raise ErreurGPU("vidéo rapatriée corrompue")
    tmp = sortie.with_name(f".{sortie.name}.tmp"); tmp.write_bytes(donnees); os.replace(tmp, sortie)
    return taille

def _journal_pod(pod):
    try: return sh(pod, "cd /work && for f in etat sonde.log rendu.log apt.log npm.log diag.log; do [ -s $f ] && { echo \"== $f\"; tail -c 700 $f; }; done; true")[-2500:]
    except Exception as e: return f"(journal du pod illisible : {e})"

def _louer(nom, etape):
    """Loue le GPU disponible le moins cher. Renvoie (pod, prix, nom de la carte, vCPU)."""
    candidats = gpus_disponibles()
    if not candidats: raise ErreurGPU(f"aucun GPU disponible sous {prix_max():g} $/h en ce moment")
    erreurs = []
    for prix, cloud, gid, carte, _ in candidats[:CANDIDATS_MAX]:
        etape(f"rendu 3D sur GPU : location d'une {carte}")
        try:
            p = api("POST", "/pods", {"name": nom, "image": IMAGE, "cloud": cloud, "gpu": {"id": gid, "count": 1}, "disk": 20,
                                      "env": {"NVIDIA_DRIVER_CAPABILITIES": "all", "NVIDIA_VISIBLE_DEVICES": "all"}, "args": f"sleep {VIE_POD_S}"})
            return p["id"], float(p.get("cost") or prix), carte, float((p.get("gpu") or {}).get("vcpuCount") or 4)
        except ErreurGPU as e: erreurs.append(f"{carte} : {e}"); log.info("location %s impossible : %s", carte, e)
    raise ErreurGPU("location impossible : " + " ; ".join(erreurs)[:500])

def _attendre(pod, t0, etape):
    etape("rendu 3D sur GPU : démarrage du serveur loué")
    while time.time() - t0 < DEMARRAGE_MAX_S:
        p = api("GET", f"/pods/{pod}")
        if p.get("status") in ("ERROR", "TERMINATED", "EXITED"): raise ErreurGPU(f"le pod s'est arrêté au démarrage ({p.get('status')})")
        if p.get("status") == "RUNNING":
            try: executer(pod, ["true"], 10); return
            except PasPret as x: time.sleep(min(15, x.attente)); continue
        time.sleep(5)
    raise ErreurGPU("le pod n'a pas démarré en 10 min")

def _suivre(pod, rel, t0, etape, progression: pathlib.Path):
    """Suit le pod jusqu'à la fin du rendu. Renvoie {étape: secondes depuis la location} (pour mesurer chaque phase)."""
    noms = {"installation": "installation", "gpu": "vérification du GPU", "rendu": "rendu"}; vues = {}
    while True:
        if time.time() - t0 > DUREE_MAX_S: raise ErreurGPU(f"plus de {DUREE_MAX_S // 60} min sur le GPU")
        try: sortie = sh(pod, f"cat /work/etat 2>/dev/null; echo; cat {shlex.quote(rel)}/build/parts/*.progress 2>/dev/null; true", attente=15)
        except ErreurGPU as e: log.warning("suivi du pod : %s", e); time.sleep(10); continue
        lignes = sortie.splitlines(); e = (lignes[0] if lignes else "").strip()
        faits = total = 0
        for l in lignes[1:]:
            try: x, n = map(int, l.split()); faits += x; total += n
            except ValueError: pass
        if total: progression.write_text(f"{faits} {total}")
        vues.setdefault(e, round(time.time() - t0))
        if e == "fini": return vues
        if e.startswith("erreur"): raise ErreurGPU(f"dans le pod : {e}\n{_journal_pod(pod)}")
        etape(f"rendu 3D sur GPU : {noms.get(e, e or 'préparation')}")
        time.sleep(10)

def _reessayable(e):
    """Une autre machine peut-elle réussir ? (pilote graphique absent, pod qui ne démarre pas…) Pas si ce sont nos plans qui plantent."""
    m = str(e)
    return any(x in m for x in ("ne dessine pas sur le GPU", "au démarrage", "n'a pas démarré", "installation", "ne répond"))

def rendre(vdir: pathlib.Path, etape=lambda texte: None, sortie: pathlib.Path = None, de=None, a=None, prefixe=PREFIXE):
    """Rend la vidéo sur un GPU RunPod, en haute qualité, dans build/video_silent.mp4 (ou sortie). Renvoie le résumé de la location.
    ErreurGPU si ça n'a pas marché (le pod est toujours supprimé)."""
    if not cle(): raise ErreurGPU("pas de clé RunPod (python gpu.py cle)")
    if reste() <= 0: raise ErreurGPU(f"budget RunPod épuisé ({budget():g} $ ; RUNPOD_BUDGET dans .env pour l'augmenter)")
    rel = str(vdir.relative_to(ROOT)); sortie = sortie or vdir / "build" / "video_silent.mp4"
    progression = vdir / "build" / "video_silent.mp4.progress"; donnees = paquet(vdir); derniere = None
    for essai in range(PODS_MAX):
        if essai and reste() <= 0: break
        t0 = time.time(); pod = None; resume = {"quand": datetime.datetime.now().isoformat(timespec="minutes"), "video": vdir.name}
        try:
            pod, prix, carte, vcpu = _louer(f"{prefixe}{vdir.name[:40]}-{int(t0)}", etape)
            resume.update(carte=carte, prix_h=prix)
            _attendre(pod, t0, etape); resume["demarrage_s"] = round(time.time() - t0)
            etape("rendu 3D sur GPU : envoi des plans"); envoyer(pod, donnees)
            morceaux = int(reglage("RUNPOD_MORCEAUX", "0") or 0) or max(1, min(MORCEAUX_MAX, int(vcpu) // 2))
            sh(pod, f"cd /work/ville && setsid nohup bash formats/dans_cette_ville/moteur/pod_rendu.sh {shlex.quote(rel)} {morceaux} {de if de is not None else ''} "
                    f"{a if a is not None else ''} > /work/pod.log 2>&1 < /dev/null & echo lancé")
            resume["phases_s"] = _suivre(pod, rel, t0, etape, progression)
            etape("rendu 3D sur GPU : rapatriement de la vidéo")
            resume["taille_mo"] = round(rapatrier(pod, sortie) / 1e6, 1)
            try: resume["gpu"] = json.loads(sh(pod, "cat /work/gpu.json")).get("gpu")
            except (ErreurGPU, ValueError): pass
            resume["duree_s"] = round(time.time() - t0); resume["ok"] = True
            return resume
        except Exception as e:
            derniere = e; resume["erreur"] = str(e)[:300]; log.warning("rendu GPU, essai %d : %s", essai + 1, e)
            if not pod or not _reessayable(e): break        # rien loué, ou souci qui se reproduirait sur une autre machine
        finally:
            progression.unlink(missing_ok=True)
            if pod:
                try: resume["cout"] = supprimer(pod)
                except Exception as x:
                    resume["cout"] = round(resume.get("prix_h", PRIX_MAX_DEFAUT) * (time.time() - t0) / 3600, 4)
                    log.error("pod RunPod %s PAS supprimé (%s) : il le sera au prochain passage", pod, x)
                noter(resume)
    raise ErreurGPU(str(derniere)[:1500] if derniere else "rendu GPU impossible")

# ---------------- pour Telegram (/gpu) et la ligne de commande ----------------
def texte():
    s = suivi(); dernier = (s.get("rendus") or [None])[-1]
    if not cle(): return ("🖥️ Rendu GPU (RunPod) : pas encore de clé.\nPour l'ajouter, sur ton ordinateur :\n"
                          "ssh -t amakran@100.79.192.62 'cd ~/ville/commun && .venv/bin/python gpu.py cle'")
    L = [f"🖥️ Rendu GPU (RunPod) : {'✅ actif' if actif() else '⏸️ coupé (/gpu on pour le remettre)'}",
         f"• Dépensé : {s.get('depense', 0):.2f} $ sur un budget de {budget():g} $ (reste {max(0, reste()):.2f} $)",
         f"• Prix maximum : {prix_max():g} $/h par GPU, haute qualité"]
    if dernier:
        L.append(f"• Dernier : {dernier.get('video', '?')}, {dernier.get('carte', '?')}, "
                 + (f"{round(dernier.get('duree_s', 0) / 60, 1)} min, {dernier.get('cout', 0):.3f} $" if dernier.get("ok") else f"raté ({dernier.get('erreur', '')[:120]})"))
    L.append("/gpu off : rendre sur le serveur · /gpu on : sur GPU · /gpu test : essai de 10 s (quelques centimes)")
    return "\n".join(L)

def test(envoyer_telegram=True):
    """10 s de la vidéo modèle en haute qualité sur un GPU loué : vérifie tout, mesure le temps et le coût."""
    vdir = ROOT / "videos" / "02-roblox-test-ballons"; sortie = DATA / "gpu_test.mp4"
    debut = time.time(); etapes = []
    def etape(t):
        if not etapes or etapes[-1] != t: etapes.append(t); print(f"[{round(time.time() - debut):>4} s] {t}", flush=True)
    r = rendre(vdir, etape, sortie=sortie, de=0, a=EXTRAIT_S, prefixe=PREFIXE_TEST)
    cout = suivi()["rendus"][-1].get("cout", 0); ph = r.get("phases_s", {})
    rendu_s = max(1, ph.get("fini", r["duree_s"]) - ph.get("rendu", 0)); avant_s = ph.get("rendu", 0); apres_s = r["duree_s"] - ph.get("fini", r["duree_s"])
    entiere = (avant_s + rendu_s * 100 / EXTRAIT_S + apres_s * 100 / EXTRAIT_S) / 60
    msg = (f"🖥️ Test GPU réussi : {r.get('carte')} ({r.get('gpu', '?')}), {cout:.3f} $.\n"
           f"Location et installation {avant_s} s, rendu de {EXTRAIT_S} s de vidéo en {rendu_s} s, rapatriement {apres_s} s.\n"
           f"Une vidéo entière (~100 s) : environ {entiere:.0f} min et {cout * entiere * 60 / max(1, r['duree_s']):.2f} $.")
    print(msg)
    if envoyer_telegram:
        with open(sortie, "rb") as f: tg("sendVideo", chat_id=chat(), caption=msg[:1000], supports_streaming="true", files={"video": f})
    return msg

def test_telegram():
    """/gpu test : le test, avec le résultat sur Telegram."""
    try: test()
    except Exception as e: say(f"❌ Test GPU raté : {e}"[:1500])

def commande(arg):
    """/gpu [on|off|test]"""
    arg = (arg or "").strip().lower()
    if arg in ("off", "non", "stop"): ecrire_env("RENDU_GPU", "off"); return say("⏸️ Rendu GPU coupé : les vidéos sont rendues sur le serveur (qualité normale).")
    if arg in ("on", "oui", "auto"):
        ecrire_env("RENDU_GPU", "auto"); return say("✅ Rendu GPU actif." if cle() else texte())
    if arg == "test":
        if not cle(): return say(texte())
        say("🖥️ Je loue un GPU quelques minutes pour l'essai (10 s de la vidéo modèle, en haute qualité)…"); return test_telegram()
    say(texte())

def _cli_cle():
    print("Colle ta clé API RunPod (runpod.io → Settings → API Keys, droits « All » ou au moins pods en lecture/écriture).")
    print("Elle ne s'affiche pas pendant que tu la tapes ou la colles, c'est normal.")
    k = getpass.getpass("Clé : ").strip()
    if not re.fullmatch(r"[A-Za-z0-9_\-]{20,200}", k): sys.exit("Ça ne ressemble pas à une clé RunPod : rien n'est changé.")
    ancienne = cle(); ecrire_env("RUNPOD_API_KEY", k)
    try: dispo = gpus_disponibles()
    except ErreurGPU as e:
        if ancienne: ecrire_env("RUNPOD_API_KEY", ancienne)
        else: ecrire_env("RUNPOD_API_KEY", "")
        sys.exit(f"La clé ne marche pas ({e}) : rien n'est changé.")
    print(f"✅ Clé enregistrée dans .env. Budget : {budget():g} $, prix maximum {prix_max():g} $/h.")
    print("GPU disponibles en ce moment (les moins chers) :")
    for p, cloud, _, nom, vcpu in dispo[:6]: print(f"  {p:.2f} $/h  {nom}  ({cloud.lower()}{f', {vcpu} vCPU' if vcpu else ''})")
    if not dispo: print("  aucun sous le prix maximum pour l'instant (ça bouge souvent).")
    if input("Lancer le test maintenant (≈ 5 min, quelques centimes) ? [o/N] ").strip().lower().startswith("o"): test()

if __name__ == "__main__":
    action = sys.argv[1] if len(sys.argv) > 1 else "etat"
    if action == "cle": _cli_cle()
    elif action == "test": test()
    elif action == "etat":
        print(texte())
        if cle():
            for p in pods(PREFIXE) + pods(PREFIXE_TEST): print(f"  allumé : {p['name']} ({p.get('status')}, {p.get('cost')} $/h)")
    elif action == "orphelins": nettoyer_orphelins()
    else: sys.exit(__doc__)
