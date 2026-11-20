"""État du serveur (ta CI tourne-t-elle ?) et file d'attente des vidéos, partagés par le bot (ville.py) et la fabrique (video.py).

File : data/file_attente/<histoire>.json = {"dossier": …, "priorite": "vite"|"doux", "auto": bool}
  vite : à fond, passe avant tout le reste ; doux : seulement le processeur libre (nice 19), laisse la place à ta CI.
"""
import os, json, time, signal, pathlib, subprocess
from ville import DATA, env

ROOT = pathlib.Path(env("VILLE_ROOT", pathlib.Path(__file__).resolve().parent.parent.parent))

FILE = DATA / "file_attente"; FILE.mkdir(exist_ok=True)
EN_COURS = DATA / "en_cours.json"
VITE, DOUX = "vite", "doux"

def executer(cmd, timeout, **kw):
    """Comme subprocess.run (texte capturé), mais un dépassement de temps arrête tout ce que la commande a lancé, pas seulement elle."""
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, stdin=subprocess.DEVNULL, text=True, start_new_session=True, **kw)
    try: out, err = p.communicate(timeout=timeout)
    except subprocess.TimeoutExpired:
        os.killpg(p.pid, signal.SIGTERM)
        try: p.communicate(timeout=30)
        except subprocess.TimeoutExpired: os.killpg(p.pid, signal.SIGKILL); p.communicate()
        raise
    return subprocess.CompletedProcess(cmd, p.returncode, out, err)

# ---------------- ta CI ----------------
def ci_pids() -> list:
    """Jobs de ta CI en cours : processus Runner.Worker de GitHub Actions (visibles depuis l'hôte, même dans un conteneur LXD)."""
    noms = {n.strip() for n in env("CI_PROCESSUS", "Runner.Worker").split(",") if n.strip()}
    proc, pids = pathlib.Path("/proc"), []
    if not proc.is_dir(): return pids
    for d in proc.iterdir():
        if not d.name.isdigit(): continue
        try:
            if (d / "comm").read_text().strip() in noms: pids.append(int(d.name))
        except OSError: continue                     # processus terminé entre-temps
    return pids

def ci_occupee() -> bool:
    return bool(ci_pids())

def age_processus_s(pid: int):
    """Depuis combien de secondes le processus tourne (None si inconnu)."""
    try:
        debut = int(pathlib.Path(f"/proc/{pid}/stat").read_text().rsplit(")", 1)[1].split()[19])   # champ 22 : starttime
        return max(0.0, float(pathlib.Path("/proc/uptime").read_text().split()[0]) - debut / os.sysconf("SC_CLK_TCK"))
    except (OSError, ValueError, IndexError): return None

def charge() -> float:
    try: return float(pathlib.Path("/proc/loadavg").read_text().split()[0])
    except (OSError, ValueError, IndexError): return 0.0

# ---------------- file d'attente ----------------
def lire(chemin) -> dict:
    try: return json.loads(pathlib.Path(chemin).read_text())
    except (OSError, ValueError, TypeError): return {}

def ecrire(chemin: pathlib.Path, donnees: dict) -> None:
    """Écriture atomique : le fichier n'apparaît dans la file qu'une fois complet (systemd lance la fabrique dès qu'il arrive)."""
    tmp = DATA / f".{chemin.name}.tmp"
    tmp.write_text(json.dumps(donnees, ensure_ascii=False)); os.replace(tmp, chemin)

def mettre_en_file(d: pathlib.Path, priorite: str = DOUX, auto: bool = False, publier: bool = True) -> None:
    """auto : vidéo du mode auto/semi ; publier : la publier sur TikTok (auto) ou l'envoyer en fichier (semi)."""
    ecrire(FILE / f"{d.name}.json", {"dossier": str(d), "priorite": priorite, "auto": auto, "publier": publier})

def priorite(job) -> str:
    return lire(job).get("priorite") or DOUX

def jobs() -> list:
    """Vidéos en attente (ou en cours), les prioritaires d'abord."""
    return sorted(FILE.glob("*.json"), key=lambda j: (priorite(j) != VITE, j.name))

def tout_en_vite() -> int:
    """/vite : passe toutes les vidéos en attente ou en cours en priorité. Renvoie leur nombre."""
    n = 0
    for j in FILE.glob("*.json"):
        x = lire(j)
        if x and x.get("priorite") != VITE: x["priorite"] = VITE; ecrire(j, x); n += 1
    return n

# ---------------- ce que fait la fabrique ----------------
def statut(nom: str | None, etape: str = "", prio: str = "") -> None:
    """Étape en cours de la fabrique (lue par /statut) ; garde l'heure de début de la vidéo."""
    if not nom: EN_COURS.unlink(missing_ok=True); return
    ancien, maintenant = lire(EN_COURS), time.time()
    debut = ancien.get("debut", maintenant) if ancien.get("nom") == nom else maintenant
    ecrire(EN_COURS, {"nom": nom, "etape": etape, "priorite": prio, "debut": debut, "depuis": maintenant})

def progression_rendu(nom: str):
    """Pourcentage du rendu 3D (fichiers .progress écrits par render3d.js), None si pas de rendu."""
    b = ROOT / "videos" / nom / "build"; faits = total = 0
    for f in [*b.glob("parts/*.progress"), *b.glob("*.progress")]:
        try: x, n = map(int, f.read_text().split()); faits += x; total += n
        except (OSError, ValueError): continue
    return round(100 * faits / total) if total else None

def resume() -> str:
    """Résumé court (le détail complet est dans statut.py)."""
    lignes = [("🔧 Ta CI tourne en ce moment" if ci_occupee() else "✅ Pas de CI en cours") + f" · charge {charge():.1f} ({os.cpu_count()} cœurs)"]
    ec = lire(EN_COURS)
    if ec: lignes.append(f"🎬 En cours : {ec['nom']} : {ec.get('etape', '')} ({'⚡ prioritaire' if ec.get('priorite') == VITE else '🌙 en douceur'})")
    attente = [j for j in jobs() if j.stem != ec.get("nom")]
    if attente: lignes.append("⏳ En attente : " + ", ".join(f"{j.stem} ({'⚡' if priorite(j) == VITE else '🌙'})" for j in attente))
    if not ec and not attente: lignes.append("Aucune vidéo en cours.")
    return "\n".join(lignes)
