"""La voix des histoires (ElevenLabs) : synthèse au même débit quelle que soit la voix, et la liste de voix choisie depuis Telegram (/voix).

Le débit (mots par seconde dans la vidéo) est fixe : chaque voix est accélérée ou ralentie après ElevenLabs (ffmpeg atempo, qui garde
la hauteur de la voix) pour l'atteindre. Abder a validé ≈ 3,3 mots/s ; les vidéos du genre qui marchent parlent à 3 à 4,5 mots/s.
"""
import os, re, json, base64, shutil, hashlib, pathlib, tempfile, subprocess
import requests
from ville import env, reglage, ecrire_env, say, tg, chat, DATA, EL_API, log

DEBIT_DEFAUT = 3.5                                     # mots par seconde dans la vidéo (réglable : boutons 🐢/🐇 de /voix, ou VOICE_DEBIT)
DEBIT_MIN, DEBIT_MAX, DEBIT_PAS = 2.5, 5.0, 0.25
TEMPO_MIN, TEMPO_MAX = 0.8, 2.0                        # accélération possible après ElevenLabs
VOIX_MIN_S = 60.0                                      # une histoire ne finit pas avant (la vidéo dure ensuite 61,5 s au moins : monétisation)
RALENTI_MAX = 0.85                                     # pour tenir VOIX_MIN_S, on ralentit au plus de 15 % sous le débit voulu
BIB = DATA / "voix.json"                               # [{"id": …, "nom": …}]
EXTRAITS = DATA / "voix"                               # extraits à écouter, gardés pour ne pas repayer ElevenLabs
VOIX_ID = re.compile(r"[A-Za-z0-9]{15,40}")            # ID ElevenLabs (20 caractères en général)
EXTRAIT = ("Dans cette ville, ton ombre dit tous tes mensonges. Mon petit frère, lui, n'a plus d'ombre depuis trois jours. "
           "Et ce matin, j'ai enfin compris pourquoi : elle est partie le dénoncer.")
EXTRAIT_V = hashlib.md5(EXTRAIT.encode()).hexdigest()[:6]
# 18/11, Abder : « il dit housse housse alors que ça devrait être heuss, mais écrit huss, et il doit le dire très rapidement,
# ×2 même ×2,5, juste ça, et ensuite ça reprend au rythme régulier ». La voix lit PRONONCER, les sous-titres gardent le mot écrit.
PRONONCER = {"huss": "heuss"}
RAPIDE = re.compile(r"\W*(huss\W*)+", re.I)            # un mot du refrain, dit RAPIDE_X fois plus vite que le reste
RAPIDE_X = 2.5
# 19/11 : la vidéo « Huss huss huss » est partie avec une voix enregistrée AVANT cette règle (« housse », au rythme normal) : chaque voix
# note maintenant les règles avec lesquelles elle a été faite (voix_regles.json), et la fabrique refait une voix qui n'est plus à jour.
REGLES_F = "voix_regles.json"
def regles(): return {"prononcer": PRONONCER, "rapide": RAPIDE.pattern, "rapide_x": RAPIDE_X}
def a_jour(sc, dossier):
    """La voix de l'histoire suit-elle les règles de prononciation actuelles ? (toujours oui si le texte n'a aucun mot concerné)"""
    mots = " ".join(x["texte"] for x in sc.get("segments", [])).split()
    if not any(RAPIDE.fullmatch(w) or any(re.search(rf"(?i)\b{e}\b", w) for e in PRONONCER) for w in mots): return True
    try: return json.loads((pathlib.Path(dossier) / REGLES_F).read_text()) == regles()
    except (OSError, ValueError): return False

# ---------------- synthèse ----------------
def reglages_eleven():
    return {"stability": float(env("VOICE_STABILITY", 0.4)), "similarity_boost": 0.8, "style": float(env("VOICE_STYLE", 0.35)),
            "use_speaker_boost": True, "speed": float(env("VOICE_SPEED", 1.05))}

def debit_reglage():
    """Mots par seconde visés dans la vidéo, pour toutes les voix."""
    try: return min(DEBIT_MAX, max(DEBIT_MIN, float(reglage("VOICE_DEBIT", DEBIT_DEFAUT))))
    except ValueError: return DEBIT_DEFAUT

def tempo_pour(mots, brute_s, min_s=VOIX_MIN_S, equiv_s=None):
    """Accélération qui amène cette voix au débit voulu ; un peu moins si l'histoire finirait sinon avant min_s.
    equiv_s : la durée brute qui compte pour min_s, quand une partie (le refrain rapide) passe plus vite (brute_s par défaut)."""
    if mots <= 0 or brute_s <= 0: return 1.0
    t = min(TEMPO_MAX, max(TEMPO_MIN, debit_reglage() * brute_s / mots))
    e = brute_s if equiv_s is None else equiv_s
    if min_s and e / t < min_s: t = max(e / min_s, t * RALENTI_MAX, TEMPO_MIN)
    return round(t, 3)

def pour_la_voix(texte):
    """Le texte envoyé à ElevenLabs : les mots à prononcer autrement, et pas de virgule dans le refrain (pas de pause).
    Même nombre de mots que texte, dans le même ordre : les temps de la voix se recollent mot à mot sur le texte écrit."""
    for ecrit in PRONONCER: texte = re.sub(rf"(?i)\b({ecrit})[,;]\s+(?={ecrit}\b)", r"\1 ", texte)
    for ecrit, dit in PRONONCER.items():
        texte = re.sub(rf"(?i)\b{ecrit}\b", lambda m: dit.capitalize() if m.group()[0].isupper() else dit, texte)
    return texte

def morceaux_rapides(mots_dits, st, en):
    """[(début, fin)] en secondes brutes des suites de mots du refrain, coupées au milieu des silences autour."""
    zones, i = [], 0
    while i < len(mots_dits):
        if not RAPIDE.fullmatch(mots_dits[i][0]): i += 1; continue
        j = i
        while j + 1 < len(mots_dits) and RAPIDE.fullmatch(mots_dits[j + 1][0]): j += 1
        a, b = st[mots_dits[i][1]], en[mots_dits[j][2]]
        avant = en[mots_dits[i - 1][2]] if i > 0 else 0.0
        apres = st[mots_dits[j + 1][1]] if j + 1 < len(mots_dits) else b
        zones.append((round((avant + a) / 2, 3), round((b + apres) / 2, 3))); i = j + 1
    return zones

def morceaux(zones, total, t):
    """Toute la voix en morceaux (début, fin, accélération) : le refrain à t × RAPIDE_X, le reste à t."""
    out, pos = [], 0.0
    for a, b in zones:
        if a > pos: out.append((pos, a, t))
        out.append((a, b, round(t * RAPIDE_X, 3))); pos = b
    if pos < total: out.append((pos, total, t))
    return [m for m in out if m[1] - m[0] > 0.005]

def temps_final(x, pieces):
    """Où tombe l'instant brut x dans la voix accélérée par morceaux."""
    fin = 0.0
    for a, b, tp in pieces:
        if x <= b: return fin + max(0.0, x - a) / tp
        fin += (b - a) / tp
    return fin

def accelerer_morceaux(src: pathlib.Path, dst: pathlib.Path, pieces):
    """Chaque morceau à sa propre vitesse (atempo garde la hauteur de la voix), recollés bout à bout."""
    f = ";".join(f"[0:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,atempo={tp}[p{i}]" for i, (a, b, tp) in enumerate(pieces))
    f += ";" + "".join(f"[p{i}]" for i in range(len(pieces))) + f"concat=n={len(pieces)}:v=0:a=1[out]"
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(src), "-filter_complex", f, "-map", "[out]", "-b:a", "128k", str(dst)],
                       capture_output=True, text=True)
    if r.returncode != 0: raise RuntimeError(f"accélération de la voix par morceaux : {r.stderr[-300:]}")

def _detail(r):
    try: d = r.json().get("detail", {}); return d.get("message", d) if isinstance(d, dict) else d
    except ValueError: return r.text[:200]

def synthese(texte, vid):
    """(audio mp3, débuts, fins) : ElevenLabs avec les temps de chaque caractère."""
    key = env("ELEVENLABS_API_KEY")
    if not key: raise RuntimeError("pas de clé ElevenLabs dans .env")
    r = requests.post(f"{EL_API}/v1/text-to-speech/{vid}/with-timestamps", params={"output_format": "mp3_44100_128"},
                      headers={"xi-api-key": key}, timeout=300,
                      json={"text": texte, "model_id": env("ELEVENLABS_MODEL", "eleven_multilingual_v2"), "voice_settings": reglages_eleven()})
    if r.status_code >= 400: raise RuntimeError(f"ElevenLabs refuse ({r.status_code}) : {_detail(r)}"[:500])
    d = r.json(); al = d.get("alignment") or d.get("normalized_alignment") or {}
    return base64.b64decode(d["audio_base64"]), al.get("character_start_times_seconds", []), al.get("character_end_times_seconds", [])

def accelerer(src: pathlib.Path, dst: pathlib.Path, t):
    if abs(t - 1.0) < 0.01: return shutil.move(src, dst)
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(src), "-af", f"atempo={t}", "-b:a", "128k", str(dst)],
                       capture_output=True, text=True)
    if r.returncode != 0: raise RuntimeError(f"accélération de la voix : {r.stderr[-300:]}")

def au_debit(audio, texte, fins, dst: pathlib.Path, min_s=VOIX_MIN_S):
    """Écrit dst au débit voulu ; renvoie l'accélération appliquée."""
    t = tempo_pour(len(texte.split()), fins[-1] if fins else 0, min_s)
    with tempfile.TemporaryDirectory() as tmp:
        src = pathlib.Path(tmp) / "brute.mp3"; src.write_bytes(audio); accelerer(src, dst, t)
    return t

def histoire(sc, dossier: pathlib.Path):
    """voix.mp3 et timing_mots.json de l'histoire (None s'il n'y a pas de clé ou de voix ElevenLabs)."""
    vid = reglage("ELEVENLABS_VOICE_ID")
    if not env("ELEVENLABS_API_KEY") or not vid: return None
    texte = " ".join(x["texte"].strip() for x in sc["segments"])
    dit = pour_la_voix(texte)
    audio, st, en = synthese(dit, vid)
    ecrits = texte.split()
    mots_dits = [(e, m.start(), m.end() - 1) for e, m in zip(ecrits, re.finditer(r"\S+", dit)) if m.end() - 1 < len(en)]
    zones = morceaux_rapides(mots_dits, st, en) if en else []
    mp3 = dossier / "voix.mp3"; brute = en[-1] if en else 0
    if not zones:
        t = au_debit(audio, dit, en, mp3); pieces = [(0.0, brute, t)]
    else:                                                # le refrain rapide, le reste au débit voulu
        rapide_s = sum(b - a for a, b in zones); n_rapides = sum(1 for e, *_ in mots_dits if RAPIDE.fullmatch(e))
        t = tempo_pour(len(ecrits) - n_rapides, brute - rapide_s, equiv_s=brute - rapide_s + rapide_s / RAPIDE_X)
        pieces = morceaux(zones, brute, t)
        with tempfile.TemporaryDirectory() as tmp:
            src = pathlib.Path(tmp) / "brute.mp3"; src.write_bytes(audio); accelerer_morceaux(src, mp3, pieces)
        log.info("voix : %d mot(s) du refrain en %d passage(s), dits ×%s", n_rapides, len(zones), round(t * RAPIDE_X, 3))
    final = temps_final(brute, pieces)
    log.info("voix : %d mots en %.1f s → ×%s → %.1f s (%.2f mots/s)", len(ecrits), brute, t, final, len(ecrits) / max(final, 0.1))
    mots = [{"mot": e, "debut": round(temps_final(st[a], pieces), 3), "fin": round(temps_final(en[b], pieces), 3)}   # temps de la voix finale
            for e, a, b in mots_dits]
    (dossier / "timing_mots.json").write_text(json.dumps(mots, ensure_ascii=False, indent=0))
    (dossier / REGLES_F).write_text(json.dumps(regles(), ensure_ascii=False))
    return mp3

# ---------------- la liste des voix ----------------
def nom_elevenlabs(vid):
    """Le nom de la voix sur ElevenLabs (None si la clé n'a pas le droit de le lire)."""
    try:
        r = requests.get(f"{EL_API}/v1/voices/{vid}", headers={"xi-api-key": env("ELEVENLABS_API_KEY") or ""}, timeout=15)
        if r.status_code >= 400: return None
        return (r.json().get("name") or "")[:30] or None
    except (requests.RequestException, ValueError): return None

def _premiere_liste():
    """La 1re fois : la voix actuelle et celles déjà utilisées (retrouvées dans le journal)."""
    ids = []
    for f in (DATA / "log.1.txt", DATA / "log.txt"):
        try: ids += [x for m in re.finditer(r"voix changée : (\w*) → (\w+)", f.read_text(errors="ignore")) for x in m.groups()]
        except OSError: pass
    ids.append(reglage("ELEVENLABS_VOICE_ID") or "")
    vus = list(dict.fromkeys(i for i in ids if VOIX_ID.fullmatch(i)))
    return [{"id": i, "nom": nom_elevenlabs(i) or f"Voix {k}"} for k, i in enumerate(vus, 1)]

def liste():
    try: return json.loads(BIB.read_text())
    except (OSError, ValueError):
        b = _premiere_liste(); _sauver(b); return b

def _sauver(b):
    tmp = BIB.with_suffix(".tmp"); tmp.write_text(json.dumps(b, ensure_ascii=False, indent=1)); os.replace(tmp, BIB)

def _trouver(vid): return next((v for v in liste() if v["id"] == vid), None)

def nom_actuel():
    vid = reglage("ELEVENLABS_VOICE_ID")
    return ((_trouver(vid) or {}).get("nom") or vid) if vid else "aucune"

def extrait(vid):
    """Un extrait de cette voix au débit des vidéos (gardé sur le disque : ElevenLabs n'est payé qu'une fois par voix et par débit)."""
    f = EXTRAITS / f"{vid}_{debit_reglage():g}_{EXTRAIT_V}.mp3"
    if not f.exists():
        EXTRAITS.mkdir(exist_ok=True)
        audio, _, en = synthese(EXTRAIT, vid); tmp = f.with_suffix(".tmp.mp3"); au_debit(audio, EXTRAIT, en, tmp, min_s=0); os.replace(tmp, f)
    return f

def _envoyer_extrait(vid, nom, **kw):
    f = extrait(vid)
    tg("sendAudio", chat_id=chat(), title=nom, performer=f"{debit_reglage():g} mots/s", files={"audio": (f"{nom}.mp3", f.read_bytes())}, **kw)

# ---------------- Telegram ----------------
def menu(message_id=None):
    """La liste des voix avec ses boutons (message_id : met à jour ce message au lieu d'en envoyer un nouveau)."""
    b, cur, d = liste(), reglage("ELEVENLABS_VOICE_ID"), debit_reglage()
    lignes = [f"🎙️ Tes voix. Toutes parlent au même débit : {d:g} mots par seconde.", ""]
    lignes += [("✅ " if v["id"] == cur else "• ") + v["nom"] + (" (celle des vidéos)" if v["id"] == cur else "") for v in b] or ["(aucune pour l'instant)"]
    lignes += ["", "▶️ écouter un extrait, à la vitesse des vidéos · ✅ la choisir · 🗑️ la retirer de la liste",
               "🐢 / 🐇 : le débit de toutes les voix (je te fais écouter le résultat)",
               "➕ Ajouter une voix : /voix <ID> <nom>, par ex. /voix 3Tp5mYhT9wrfnry9pzvV Léa",
               "(l'ID est sur elevenlabs.io → Voices → ⋯ à côté de la voix → Copy voice ID)"]
    clavier = [[{"text": f"▶️ {v['nom'][:28]}", "callback_data": f"vx:play:{v['id']}"}]
               + ([] if v["id"] == cur else [{"text": "✅ Choisir", "callback_data": f"vx:use:{v['id']}"}, {"text": "🗑️", "callback_data": f"vx:del:{v['id']}"}])
               for v in b]
    clavier.append([{"text": "🐢 Plus lent", "callback_data": "vx:deb:-"}, {"text": "🐇 Plus vite", "callback_data": "vx:deb:+"}])
    texte, boutons = "\n".join(lignes), {"inline_keyboard": clavier}
    if message_id:
        try: return tg("editMessageText", chat_id=chat(), message_id=message_id, text=texte, reply_markup=boutons)
        except RuntimeError as e:
            if "not modified" in str(e): return None
            log.warning("menu des voix : %s", e)
    say(texte, reply_markup=boutons)

def ajouter(vid, nom=""):
    """/voix <ID> [nom] : essaie la voix, l'ajoute à la liste et la fait écouter (avec un bouton pour la choisir)."""
    if not VOIX_ID.fullmatch(vid): return say("Ça ne ressemble pas à un ID de voix ElevenLabs (lettres et chiffres, par ex. 3Tp5mYhT9wrfnry9pzvV).")
    say("🎙️ J'essaie cette voix…")
    try: extrait(vid)
    except RuntimeError as e: return say(f"❌ {e}")
    b = liste(); deja = next((v for v in b if v["id"] == vid), None)
    nom = nom.strip()[:30] or (deja or {}).get("nom") or nom_elevenlabs(vid) or f"Voix {len(b) + 1}"
    _sauver([{**v, "nom": nom} if v["id"] == vid else v for v in b] if deja else b + [{"id": vid, "nom": nom}])
    _envoyer_extrait(vid, nom, reply_markup={"inline_keyboard": [[{"text": "✅ La choisir pour les vidéos", "callback_data": f"vx:use:{vid}"}]]})
    say(f"➕ « {nom} » est dans ta liste. /voix pour toutes les voir.")

def choisir(vid, message_id=None):
    v = _trouver(vid)
    if not v: return say("Cette voix n'est plus dans ta liste : /voix")
    ancienne = reglage("ELEVENLABS_VOICE_ID", "")
    ecrire_env("ELEVENLABS_VOICE_ID", vid); log.info("voix changée : %s → %s", ancienne, vid)
    say(f"✅ « {v['nom']} » est ta voix pour les prochaines histoires.")
    if message_id: menu(message_id)

def retirer(vid, message_id=None):
    if vid == reglage("ELEVENLABS_VOICE_ID"): return say("C'est la voix des vidéos : choisis-en une autre avant de la retirer.")
    _sauver([v for v in liste() if v["id"] != vid])
    for f in EXTRAITS.glob(f"{vid}_*.mp3"): f.unlink(missing_ok=True)
    menu(message_id)

def changer_debit(sens, message_id=None):
    d = round(min(DEBIT_MAX, max(DEBIT_MIN, debit_reglage() + (DEBIT_PAS if sens == "+" else -DEBIT_PAS))), 2)
    ecrire_env("VOICE_DEBIT", f"{d:g}"); log.info("débit de la voix : %s mots/s", d)
    menu(message_id)
    vid = reglage("ELEVENLABS_VOICE_ID")
    if vid: _envoyer_extrait(vid, f"{nom_actuel()} à {d:g} mots/s")

def bouton(action, vid, message_id):
    """Boutons du menu des voix (callback « vx:<action>:<id> »). message_id : le message du menu, None si c'est un extrait."""
    from ville import en_fond
    if action == "play":
        v = _trouver(vid)
        en_fond(_envoyer_extrait, vid, (v or {}).get("nom", vid), cle="voix")
    elif action == "use": en_fond(choisir, vid, message_id)
    elif action == "del": en_fond(retirer, vid, message_id)
    elif action == "deb": en_fond(changer_debit, vid, message_id, cle="voix")
