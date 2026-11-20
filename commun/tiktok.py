"""Vidéos américaines « In this town » qui ont marché, via l'API officielle TikTok (Research API).
Renvoie [] si les clés ne sont pas dans .env : la mini app invente alors tous les sujets.
Si tu utilises une autre API TikTok, remplace seulement la fonction tendances() : elle doit renvoyer
une liste de {"texte": description ou transcription, "vues": nombre, "url": lien}."""
import os, json, datetime, requests

API = os.environ.get("TIKTOK_API", "https://open.tiktokapis.com")

def _token():
    r = requests.post(f"{API}/v2/oauth/token/", timeout=30, headers={"Content-Type": "application/x-www-form-urlencoded"},
                      data={"client_key": os.environ["TIKTOK_CLIENT_KEY"], "client_secret": os.environ["TIKTOK_CLIENT_SECRET"],
                            "grant_type": "client_credentials"})
    j = r.json()
    if "access_token" not in j: raise RuntimeError(f"TikTok token : {j}")
    return j["access_token"]

def tendances(jours=None, min_vues=None):
    if not os.environ.get("TIKTOK_CLIENT_KEY") or not os.environ.get("TIKTOK_CLIENT_SECRET"):
        return []
    jours = int(jours or os.environ.get("TIKTOK_JOURS", 14)); min_vues = int(min_vues or os.environ.get("TIKTOK_MIN_VUES", 200000))
    mots = [m.strip() for m in os.environ.get("TIKTOK_MOTS", "in this town").split(",") if m.strip()]
    fin = datetime.date.today(); debut = fin - datetime.timedelta(days=min(jours, 30))
    h = {"Authorization": f"Bearer {_token()}", "Content-Type": "application/json"}
    vus, out = set(), []
    for mot in mots:
        body = {"query": {"and": [{"operation": "IN", "field_name": "region_code", "field_values": ["US"]},
                                  {"operation": "EQ", "field_name": "keyword", "field_values": [mot]}]},
                "start_date": debut.strftime("%Y%m%d"), "end_date": fin.strftime("%Y%m%d"), "max_count": 100}
        r = requests.post(f"{API}/v2/research/video/query/", params={"fields": "id,video_description,view_count,username"},
                          headers=h, data=json.dumps(body), timeout=60)
        j = r.json()
        if j.get("error", {}).get("code") not in (None, "ok"): raise RuntimeError(f"TikTok query : {j['error']}")
        for v in j.get("data", {}).get("videos", []):
            if v["id"] in vus or v.get("view_count", 0) < min_vues: continue
            vus.add(v["id"])
            out.append({"texte": v.get("video_description", ""), "vues": v.get("view_count", 0),
                        "url": f"https://www.tiktok.com/@{v.get('username', '')}/video/{v['id']}"})
    return sorted(out, key=lambda x: -x["vues"])
