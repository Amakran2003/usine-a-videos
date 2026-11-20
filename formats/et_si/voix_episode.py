"""Voix d'un épisode « Et si… » : tout le texte en une fois (ElevenLabs, avec le minutage de chaque caractère), un peu accélérée.
Usage (depuis commun/) : .venv/bin/python ../formats/et_si/voix_episode.py <episode.json> <dossier de sortie>
Écrit voix.mp3 (accélérée) et timings.json : {"duree", "phrases": [{"debut", "fin"}…]} dans le même ordre que l'épisode.
"""
import sys, json, base64, pathlib, subprocess
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "commun"))
import requests
from ville import env, EL_API, log

VOIX = {"darija": "pNCAEmZFNur1TpjR9TC0", "fr": None}   # Badr (choisi par Abder le 20/11) ; la voix française reste celle du .env
MODELE = "eleven_v3"
ACCELERE = 1.15                                          # « faut accélérer un petit peu » (Abder, 20/11)
PAUSE = 0.18                                             # silence ajouté entre deux phrases (secondes, avant accélération)

def voix(ep: dict, sortie: pathlib.Path):
    sortie.mkdir(parents=True, exist_ok=True)
    vid = VOIX.get(ep["langue_voix"]) or env("ELEVENLABS_VOICE_ID")
    cle = "darija" if ep["langue_voix"] == "darija" else "fr"
    textes = [p[cle].strip() for p in ep["phrases"]]
    texte, bornes, pos = "", [], 0
    for t in textes:                                       # bornes de chaque phrase dans le texte envoyé (en caractères)
        if texte: texte += " "
        a = len(texte); texte += t; bornes.append((a, len(texte)))
    r = requests.post(f"{EL_API}/v1/text-to-speech/{vid}/with-timestamps", headers={"xi-api-key": env("ELEVENLABS_API_KEY")},
                      json={"text": texte, "model_id": MODELE}, timeout=300)
    if r.status_code >= 400: raise RuntimeError(f"ElevenLabs {r.status_code} : {r.text[:300]}")
    j = r.json(); al = j.get("alignment") or j.get("normalized_alignment")
    debut, fin = al["character_start_times_seconds"], al["character_end_times_seconds"]
    brut = sortie / "voix_brute.mp3"; brut.write_bytes(base64.b64decode(j["audio_base64"]))
    if len(debut) != len(texte): log.warning("minutage : %d caractères pour %d envoyés", len(debut), len(texte))
    n = len(debut) - 1
    phrases = [{"debut": debut[min(a, n)], "fin": fin[min(b - 1, n)]} for a, b in bornes]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(brut), "-af", f"atempo={ACCELERE}", "-ar", "44100", str(sortie / "voix.mp3")], check=True)
    duree = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(sortie / "voix.mp3")],
                                 capture_output=True, text=True).stdout)
    tm = {"duree": round(duree, 3), "accelere": ACCELERE, "modele": MODELE,
          "phrases": [{"debut": round(p["debut"] / ACCELERE, 3), "fin": round(p["fin"] / ACCELERE, 3)} for p in phrases]}
    (sortie / "timings.json").write_text(json.dumps(tm, indent=1))
    log.info("voix « Et si » : %d phrases, %.1f s (×%s)", len(phrases), duree, ACCELERE)
    return tm

if __name__ == "__main__":
    ep = json.loads(pathlib.Path(sys.argv[1]).read_text()); tm = voix(ep, pathlib.Path(sys.argv[2]))
    print(json.dumps({"duree": tm["duree"], "phrases": len(tm["phrases"])}))
