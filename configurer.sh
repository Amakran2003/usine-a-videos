#!/usr/bin/env bash
# Remplit pipeline/ville/.env (sans afficher les clés), vérifie chaque clé, puis démarre le bot.
# À lancer sur le serveur, après install.sh :  bash configurer.sh
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"; BOT="$D/pipeline/ville"; ENV="$BOT/.env"; PY="$BOT/.venv/bin/python"
[ -f "$ENV" ] || cp "$BOT/.env.example" "$ENV"; chmod 600 "$ENV"
CLAUDE_BIN="$(grep -E '^CLAUDE_BIN=' "$ENV" | cut -d= -f2- || true)"; CLAUDE_BIN="${CLAUDE_BIN:-$HOME/.local/bin/claude}"

# écrit KEY=valeur dans .env (la valeur passe par une variable d'environnement, jamais par l'écran)
setv() { K="$1" V="$2" python3 - "$ENV" <<'PY'
import os, sys, re
p, k, v = sys.argv[1], os.environ["K"], os.environ["V"]
lines = open(p, encoding="utf-8").read().splitlines()
for i, l in enumerate(lines):
    if re.match(rf"{re.escape(k)}=", l): lines[i] = f"{k}={v}"; break
else: lines.append(f"{k}={v}")
open(p, "w", encoding="utf-8").write("\n".join(lines) + "\n")
PY
}
getv() { grep -E "^$1=" "$ENV" | cut -d= -f2- || true; }
# demande une valeur ; secret = saisie invisible ; Entrée = garder la valeur déjà en place
ask() { local k="$1" q="$2" secret="${3:-}" cur v; cur="$(getv "$k")"
  if [ -n "$cur" ]; then q="$q (déjà rempli, Entrée pour garder)"; fi
  if [ -n "$secret" ]; then read -rs -p "$q : " v; echo; else read -r -p "$q : " v; fi
  v="$(printf %s "$v" | tr -d '[:space:]')"; [ -n "$v" ] && setv "$k" "$v"; return 0; }
ok() { echo "  ✅ $*"; }; ko() { echo "  ❌ $*"; }

echo "== 1. Claude (ton abonnement)"
if [ -z "$(getv CLAUDE_CODE_OAUTH_TOKEN)" ]; then
  echo "Je lance « claude setup-token » : ouvre le lien sur ton ordinateur, connecte-toi, puis recopie le code demandé."
  echo "À la fin, il affiche un jeton (sk-ant-oat…) : copie-le pour l'étape suivante."
  "$CLAUDE_BIN" setup-token || true
fi
ask CLAUDE_CODE_OAUTH_TOKEN "Colle le jeton Claude (invisible)" secret

echo "== 2. Telegram (bot créé avec @BotFather)"
ask TELEGRAM_BOT_TOKEN "Colle le token du bot Telegram (invisible)" secret

echo "== 3. ElevenLabs (elevenlabs.io > Developers > API Keys, et l'ID de la voix dans Voices)"
ask ELEVENLABS_API_KEY "Colle la clé API ElevenLabs (invisible)" secret
ask ELEVENLABS_VOICE_ID "ID de la voix française"

echo "== 4. Heure d'envoi des sujets (actuellement $(getv HEURE_SUJETS))"
read -r -p "Nouvelle heure HH:MM (Entrée pour garder) : " h; [[ "$h" =~ ^[0-2][0-9]:[0-5][0-9]$ ]] && setv HEURE_SUJETS "$h"

echo "== 5. Ta conversation Telegram"
if [ -z "$(getv TELEGRAM_CHAT_ID)" ]; then
  read -r -p "Écris « salut » à ton bot dans Telegram, puis appuie sur Entrée ici… " _
  id="$(cd "$BOT" && "$PY" -c 'import ville; ids = {u["message"]["chat"]["id"] for u in ville.tg("getUpdates") if "message" in u}; print(next(iter(ids)) if len(ids) == 1 else "")' 2>/dev/null || true)"
  if [ -n "$id" ]; then setv TELEGRAM_CHAT_ID "$id"; ok "conversation trouvée"; else echo "  ⏳ pas encore : le bot enregistrera ta conversation au premier message que tu lui écris"; fi
fi

echo "== Vérifications"
cd "$BOT"
"$PY" -c 'import ville; print(ville.tg("getMe")["username"])' >/dev/null 2>&1 && ok "Telegram" || ko "Telegram : token refusé"
"$PY" - <<'PY' && ok "ElevenLabs" || ko "ElevenLabs : clé ou ID de voix refusé"
import ville, requests, sys
# vraie petite synthèse : une voix de la bibliothèque marche même si sa fiche n'est pas lisible
r = requests.post(f"{ville.EL_API}/v1/text-to-speech/{ville.env('ELEVENLABS_VOICE_ID')}", headers={"xi-api-key": ville.env("ELEVENLABS_API_KEY") or ""},
                  json={"text": "Test.", "model_id": ville.env("ELEVENLABS_MODEL", "eleven_multilingual_v2")}, timeout=60)
sys.exit(0 if r.status_code == 200 else 1)
PY
CLAUDE_CODE_OAUTH_TOKEN="$(getv CLAUDE_CODE_OAUTH_TOKEN)" timeout 180 "$CLAUDE_BIN" -p "Réponds seulement : OK" --model haiku 2>/dev/null | grep -qi ok && ok "Claude" || ko "Claude : jeton refusé ou quota atteint"
[ -f "$BOT/data/tiktok_session.json" ] && ok "session TikTok présente" || echo "  ⏳ session TikTok absente (connexion.js sur ton ordinateur)"

echo "== Démarrage du bot et de la fabrique de vidéos (mot de passe sudo)"
sudo systemctl enable --now ville-bot ville-video.timer ville-video.path
sudo systemctl restart ville-bot
sleep 3; systemctl is-active --quiet ville-bot && ok "bot démarré : tape /sujets dans Telegram" || { ko "le bot ne démarre pas :"; journalctl -u ville-bot -n 20 --no-pager; }
