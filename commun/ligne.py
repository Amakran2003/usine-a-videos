"""La ligne éditoriale actuelle : comment on raconte (les étapes, un exemple de début, la durée).

Elle vit dans la mémoire (data/lecons.json, clé « ligne ») et le bilan du soir la fait évoluer chaque jour avec tes stats et ta collection
d'inspiration (stats.analyser). Seuls les INVARIANTS ne bougent jamais ; une proposition qui les enfreint est refusée ici.
Chaque changement est archivé dans data/memoire/lignes.jsonl (avant, après, raison).
"""
import os, json, datetime
from ville import DATA, log

LECONS = DATA / "lecons.json"
HISTORIQUE = DATA / "memoire" / "lignes.jsonl"
DUREE_MIN_ABS, DUREE_MAX_ABS = 61, 180                 # plus d'une minute : monétisation ; au-delà de 3 min, trop long pour ce format
ECART_MIN = 5
ETAPES_MIN, ETAPES_MAX, ETAPE_MAX_CAR = 3, 8, 700
INVARIANTS = ("La première phrase commence toujours par « Dans cette ville, » (c'est le nom du compte).",
              "Une vraie histoire racontée par une voix, dans une ville en blocs 3D. Publiable sur TikTok : pas de gore, rien de sexuel, "
              "pas de haine, pas de marque ni de personnage existant ; la peur reste légère, on suggère plus qu'on ne montre.",
              f"Plus d'une minute ({DUREE_MIN_ABS} s au moins : monétisation).",
              # 19/11 : réécrit d'après les 13 vidéos à plus d'un million de vues de sa collection, lues en entier.
              "Le fil ne change pas : la règle de la ville dans la première phrase, le narrateur (« je ») qui en est l'exception avant 10 s, "
              "trois habitants qui montrent la règle en faisant rire, une montée, un grand moment, un retournement qui vient d'un détail du début, "
              "et une dernière phrase qui est une chute drôle. Les étapes peuvent s'affiner, pas ce fil.",
              "Pas de gag récurrent inventé par nous pour faire un mème (comme la pantoufle de Gilles) ; un mot, un son ou un refrain qui revient "
              "seulement s'il vient d'une vraie tendance (huss, six seven…) ou d'une idée d'Abder.",
              # 17/11 : « Coincé au niveau 1 », trop chargé, ne se suivait pas ; la clarté passe avant les étapes et les leçons.
              "Clarté d'abord : on comprend toute l'histoire en l'entendant une seule fois (une règle de jeu, un seul compteur, aucun calcul "
              "pour le spectateur, peu de personnages, des phrases courtes et claires). Une étape ou une leçon qui alourdit l'histoire se simplifie.",
              "On s'inspire des vidéos à succès (leur fil, leurs principes), on ne recopie jamais leurs histoires.")

# La recette des 13 vidéos à plus d'un million de vues de sa collection (lues en entier le 19/11, comparées à nos 11 vidéos).
DEFAUT = {
    "etapes": [
        "Le monde, dès la première seconde : « Dans cette ville, » + une règle tirée d'un jeu vidéo, d'un mème ou d'une tendance que les ados "
        "connaissent (coffres et skins, œufs qui rapportent par seconde, niveaux, pouvoirs en pourcentage, huss, six seven, « locked in ») "
        "ou d'une peur absurde, avec un chiffre exagéré. Moins de 12 mots. À l'image : le héros en gros plan, la ville qui joue derrière.",
        "Trois habitants, trois blagues, avant 10 s : la règle appliquée par trois personnages variés (pas toujours mamie, la maîtresse "
        "ou le facteur), une phrase chacun, et le troisième est le plus drôle, dit sérieusement.",
        "L'exception, avant 10 s : « Et moi ? », « sauf moi ». Ce qu'il veut, en une phrase. À côté de lui, un pote ou un objet ridicule "
        "qui servira ; un rival avec un prénom s'il y a une course ou un classement.",
        "Ça monte en rafale : trois ou quatre phrases très courtes qui accélèrent (entraînement, galères, tentatives), avec une blague "
        "toutes les deux ou trois phrases (« Le yéti m'a lancé une montagne. Une petite. »).",
        "Le grand moment : un événement que toute la ville voit (championnat, finale, discours du maire, « une nuit, le ciel est devenu "
        "doré »), le rival ou la menace passe devant, un coup dur en une phrase.",
        "Le retournement : un détail dit au début (la règle elle-même, le pote ridicule, l'objet moqué) règle tout, en une phrase évidente "
        "(« Les robots ne transpirent pas. Pas de sueur, pas de huss. »).",
        "La chute : la dernière phrase est une blague qui reprend un élément du début (« Le seul encore en ligne, c'est ma grand-mère. "
        "Elle est niveau 900. »). Pas de morale expliquée : au plus quatre mots, dans une réplique.",
    ],
    "exemple": "« Dans cette ville, si tu perds à un jeu vidéo, tu rapetisses. Mon voisin a perdu au foot en ligne : il tient dans une "
               "boîte à chaussures. Mon oncle a perdu au Monopoly : il dort dans une tasse. Ma prof de maths a perdu contre un enfant de six "
               "ans. On s'en sert comme gomme. Et moi ? Je n'ai jamais perdu. Parce que je n'ai jamais joué. »",
    "duree": [65, 90],
    "depuis": "2026-11-19T18:00",
    "raison": "Le 19/11, Abder : « nos histoires n'ont rien à voir avec celles de ma collection ». Lues en entier, ses 13 vidéos à plus "
              "d'un million de vues ont le même squelette que notre ancien fil (grand moment, rival, retournement), mais un monde de jeu "
              "vidéo ou de mème que les ados connaissent, trois habitants qui font rire, une blague toutes les deux ou trois phrases, souvent "
              "un mot de tendance qui revient, une chute drôle à la fin et des phrases de 7 mots (10 chez nous).",
}

def defauts(l):
    """Ce qui rend une ligne inutilisable (liste vide = bonne)."""
    d = []
    if not isinstance(l, dict): return ["pas une ligne"]
    e = l.get("etapes")
    if not isinstance(e, list) or not ETAPES_MIN <= len(e) <= ETAPES_MAX or not all(isinstance(x, str) and 15 <= len(x) <= ETAPE_MAX_CAR for x in e):
        d.append(f"{ETAPES_MIN} à {ETAPES_MAX} étapes, chacune une phrase ou deux")
    try: a, b = (int(x) for x in l.get("duree", []))
    except (TypeError, ValueError): a, b = 0, 0
    if not (DUREE_MIN_ABS <= a and b <= DUREE_MAX_ABS and b - a >= ECART_MIN): d.append(f"durée entre {DUREE_MIN_ABS} et {DUREE_MAX_ABS} s, au moins {ECART_MIN} s d'écart")
    if "dans cette ville" not in (l.get("exemple") or "").lower(): d.append("l'exemple commence par « Dans cette ville, »")
    return d

def actuelle():
    try: l = json.loads(LECONS.read_text()).get("ligne")
    except (OSError, ValueError): l = None
    return l if l and not defauts(l) else DEFAUT

def duree():
    a, b = actuelle()["duree"]; return int(a), int(b)

def texte():
    """La section « ligne éditoriale » des consignes de Claude (sujets, scripts, plans, bilans)."""
    l = actuelle(); a, b = duree()
    depuis = datetime.datetime.fromisoformat(l.get("depuis", DEFAUT["depuis"]))
    return ("LIGNE ÉDITORIALE ACTUELLE (obligatoire ; elle évolue avec nos stats et la collection d'inspiration, celle-ci depuis le "
            f"{depuis:%d/%m}) :\n" + "\n".join(f"{i}. {x}" for i, x in enumerate(l["etapes"], 1))
            + f"\nDurée : {a} à {b} secondes de voix.\nToujours : " + " ".join(INVARIANTS)
            + "\nQuand le sujet vient d'une idée d'Abder (/idee), son idée passe avant cette ligne (le fil et les étapes) : elle ne sert "
              "qu'à compléter ce qu'il n'a pas dit. Restent obligatoires : « Dans cette ville, », la durée, publiable, clair à la première écoute."
            + f"\nExemple de début (ne le reprends pas) : {l['exemple']}\n")

def appliquer(prop, avant=None):
    """La ligne proposée par le bilan, si elle change vraiment quelque chose et respecte les invariants (sinon None). Archive le changement."""
    if not isinstance(prop, dict) or not prop.get("changer"): return None
    avant = avant or actuelle()
    nouvelle = {"etapes": [str(x).strip() for x in prop.get("etapes") or []], "exemple": str(prop.get("exemple") or "").strip(),
                "duree": [prop.get("duree_min"), prop.get("duree_max")], "raison": str(prop.get("raison") or "").strip()[:600],
                "depuis": datetime.datetime.now().isoformat(timespec="minutes")}
    pb = defauts(nouvelle)
    if pb: log.warning("ligne éditoriale proposée refusée : %s", " ; ".join(pb)); return None
    nouvelle["duree"] = [int(x) for x in nouvelle["duree"]]
    if nouvelle["etapes"] == avant.get("etapes") and nouvelle["duree"] == list(avant.get("duree", [])): return None
    HISTORIQUE.parent.mkdir(exist_ok=True)
    with open(HISTORIQUE, "a") as f: f.write(json.dumps({"quand": nouvelle["depuis"], "avant": avant, "apres": nouvelle}, ensure_ascii=False) + "\n")
    log.info("ligne éditoriale modifiée : %s", nouvelle["raison"][:200])
    return nouvelle

def resume():
    """/ligne : la ligne actuelle, depuis quand et pourquoi, et le nombre de changements."""
    l = actuelle(); a, b = duree()
    try: n = sum(1 for _ in open(HISTORIQUE))
    except OSError: n = 0
    return (f"📝 La ligne éditoriale actuelle (depuis le {datetime.datetime.fromisoformat(l['depuis']):%d/%m à %H:%M}) :\n\n"
            + "\n".join(f"{i}. {x}" for i, x in enumerate(l["etapes"], 1)) + f"\n\n⏱️ {a} à {b} secondes"
            + f"\n💡 Pourquoi : {l.get('raison', '')}\n\nElle évolue chaque soir avec tes stats et ta collection d'inspiration"
            + (f" ({n} changement{'s' if n > 1 else ''} jusqu'ici)." if n else " (pas encore changée).")
            + "\nCe qui ne bouge jamais : « Dans cette ville, » au début, le fil (la règle dans la 1re phrase, le narrateur qui en est l'exception, "
              "trois habitants qui font rire, un grand moment, un retournement qui vient d'un détail du début, une chute drôle à la fin), "
              "une histoire qu'on comprend à la première écoute, plus d'une minute, publiable, on s'inspire sans recopier.")
