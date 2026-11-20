"""Musique de fond + bruitages (pops de ballons, vent, clic « s'abonner ») pour les vidéos "ville en blocs".
Usage: sfx_music.py timings.json events.json out.wav
events.json = {"pops": [t, ...], "wind": [[t0, t1], ...]}
Musique : la sienne si musique/fond.mp3 existe (choisie par Abder le 19/11 ; MUSIQUE_FOND pour un autre fichier), en boucle sur toute la
vidéo ; sinon la petite musique fabriquée ici. mux.sh la baisse sous la voix."""
import os, sys, json, wave, zlib, pathlib, subprocess, numpy as np
tm = json.load(open(sys.argv[1])); ev = json.load(open(sys.argv[2])); sr = 44100; D = tm["duration"]; n = int(D * sr); t = np.arange(n) / sr
out = np.zeros(n); f = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, t0, dur=0.5, amp=0.06, bright=1.0):
    a = int(t0 * sr); b = min(n, a + int(dur * sr));
    if a >= n: return
    tt = np.arange(b - a) / sr; env = np.exp(-tt * 6) * np.minimum(1, tt / 0.004)
    out[a:b] += amp * env * (np.sin(2 * np.pi * f(m) * tt) + 0.35 * bright * np.sin(4 * np.pi * f(m) * tt) + 0.12 * np.sin(6 * np.pi * f(m) * tt))
MUSIQUE = pathlib.Path(os.environ.get("MUSIQUE_FOND") or pathlib.Path(__file__).resolve().parent / "musique" / "fond.mp3")
NIVEAU = 0.11                                          # niveau moyen de la musique (celui de la musique fabriquée), avant mux.sh
PASSAGE_VARIE = False                                  # 19/11 : Abder veut sa playlist Dreamcore depuis le début (le passage à 3 min 59 « c'est pas la bonne »)
def debut():
    """Où commencer dans sa musique : le début ; avec PASSAGE_VARIE, un passage différent de la playlist pour chaque vidéo,
    toujours le même pour une même vidéo (d'après le nom de son dossier). 0 si la musique est plus courte que la vidéo."""
    if not PASSAGE_VARIE: return 0.0
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(MUSIQUE)], capture_output=True, text=True)
    try: total = float(r.stdout.strip())
    except ValueError: return 0.0
    libre = total - D - 2
    return 0.0 if libre <= 0 else zlib.crc32(pathlib.Path(sys.argv[1]).resolve().parent.parent.name.encode()) % int(libre)
def sa_musique():
    """La musique d'Abder décodée (mono 44,1 kHz) : le passage de la vidéo, ou en boucle si elle est trop courte ; None sans musique."""
    if not MUSIQUE.exists(): return None
    a = debut()                                          # on ne décode que le passage utile (pas les 27 minutes)
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{a:.2f}", "-t", f"{D + 1:.2f}", "-i", str(MUSIQUE), "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"], capture_output=True)
    m = np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)
    if r.returncode or len(m) < sr: print("musique illisible, je fabrique la mienne :", r.stderr.decode()[-200:], file=sys.stderr); return None
    f = int(0.4 * sr); fade = np.linspace(0, 1, f); boucle = m.copy(); boucle[:f] *= fade; boucle[-f:] *= fade[::-1]
    piste = np.tile(boucle, n // len(boucle) + 1)[:n] if len(m) < n else m[:n].copy()
    piste[:int(.3 * sr)] *= np.linspace(0, 1, int(.3 * sr))[:len(piste[:int(.3 * sr)])]                 # entrée douce
    q = min(n, int(1.5 * sr)); piste[-q:] *= np.linspace(1, 0, q)                                       # sortie en fondu
    rms = np.sqrt(np.mean(piste ** 2)) or 1; return piste * NIVEAU / rms

chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]  # C G Am F
beat = 60 / 104; bar = 4 * beat; wind = ev.get("wind", [])
in_wind = lambda x: any(a <= x <= b for a, b in wind)
fond = sa_musique()
if fond is not None: out += fond; print("musique :", MUSIQUE.name, f"à partir de {debut():.0f} s")
k = 0; x = 0.0
while fond is None and x < D - 0.5:
    ch = chords[k % 4]
    if not in_wind(x):
        pluck(ch[0] - 24, x, 1.6, 0.07, 0.3)
        for i, m in enumerate([ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0] + 12, ch[2]]):
            pluck(m + 12, x + i * beat / 2, 0.35, 0.03 if i % 2 else 0.045)
    else:  # tension : basse grave tenue
        pluck(45, x, 2.2, 0.08, 0.1); pluck(52, x + bar / 2, 1.5, 0.04, 0.1)
    x += bar; k += 1
# vent
rng = np.random.default_rng(3); noise = rng.standard_normal(n); spec = np.fft.rfft(noise); fr = np.fft.rfftfreq(n, 1 / sr)
wn = np.fft.irfft(spec / (1 + (fr / 350) ** 2), n); wn /= np.abs(wn).max()
for a, b in wind:
    i0, i1 = int(a * sr), min(n, int(b * sr)); r = np.arange(i1 - i0); ramp = np.minimum(1, np.minimum(r, r[::-1]) / (0.4 * sr))
    out[i0:i1] += 0.35 * ramp * wn[i0:i1] * (0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * t[i0:i1]))
# pops : petit "bloup" qui monte
for p in ev.get("pops", []):
    a = int(p * sr); b = min(n, a + int(0.18 * sr)); tt = np.arange(b - a) / sr
    fq = 380 + 900 * tt / 0.18; out[a:b] += 0.22 * np.exp(-tt * 22) * np.sin(2 * np.pi * np.cumsum(fq) / sr)
# « abonne-toi » (19/11) : le clic de la souris puis un petit « ding », aux moments où main.js les dessine (world.js : ABONNE_CLIC)
if tm.get("abonne") is not None:
    c = tm["abonne"] + 1.0; a = int(c * sr); b = min(n, a + int(0.03 * sr)); tt = np.arange(b - a) / sr
    out[a:b] += 0.35 * np.exp(-tt * 260) * (np.sin(2 * np.pi * 2600 * tt) + 0.6 * np.random.default_rng(7).standard_normal(b - a))
    pluck(88, c + 0.12, 0.6, 0.09, 0.6); pluck(95, c + 0.2, 0.6, 0.07, 0.6)
out = out / max(1e-6, np.abs(out).max()) * 0.8
with wave.open(sys.argv[3], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out * 32767).astype(np.int16).tobytes())
print("ok", D)
