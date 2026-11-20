#!/usr/bin/env bash
# Installation sur Ubuntu Server 22.04/24.04. À lancer depuis ce dossier : bash install.sh
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"; BOT="$D/pipeline/ville"
echo "== Paquets système (ffmpeg, imagemagick, python)"
sudo apt-get update -qq
sudo apt-get install -y -qq ffmpeg imagemagick python3-venv curl ca-certificates xvfb xauth >/dev/null
if ! node -v 2>/dev/null | grep -qE '^v(2[0-9]|[3-9][0-9])'; then
  echo "== Node.js 22"; curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - >/dev/null; sudo apt-get install -y -qq nodejs >/dev/null
fi
echo "== Rendu 3D (Playwright + Chromium sans écran)"
cd "$D" && npm install --silent && npx playwright install --with-deps chromium
echo "== Claude Code (utilise ton abonnement Claude)"
command -v claude >/dev/null || curl -fsSL https://claude.ai/install.sh | bash
echo "== Python"
python3 -m venv "$BOT/.venv"; "$BOT/.venv/bin/pip" install -q -r "$BOT/requirements.txt"
[ -f "$BOT/.env" ] || cp "$BOT/.env.example" "$BOT/.env"; chmod 600 "$BOT/.env"
CLAUDE_BIN="$(command -v claude || echo "$HOME/.local/bin/claude")"
grep -q '^CLAUDE_BIN=' "$BOT/.env" || echo "CLAUDE_BIN=$CLAUDE_BIN" >> "$BOT/.env"
PATHS="PATH=$(dirname "$CLAUDE_BIN"):/usr/local/bin:/usr/bin:/bin"
echo "== Services"
# 1) le bot Telegram : minuscule, toujours allumé (le plafond mémoire laisse la place au navigateur qui publie sur TikTok)
sudo tee /etc/systemd/system/ville-bot.service >/dev/null <<UNIT
[Unit]
Description=Bot Telegram « Dans cette ville »
After=network-online.target
Wants=network-online.target
[Service]
User=$USER
WorkingDirectory=$BOT
Environment=$PATHS
ExecStart=$BOT/.venv/bin/python $BOT/ville.py bot
Restart=always
RestartSec=20
Nice=10
MemoryMax=3G
CPUQuota=100%
[Install]
WantedBy=multi-user.target
UNIT
# 2) la fabrique de vidéos : lancée dès qu'une vidéo est demandée (ville-video.path) et toutes les 15 min.
#    Les vidéos « en douceur » se mettent elles-mêmes en nice 19 (seulement le processeur libre) ;
#    les prioritaires vont à fond, en laissant toujours 2 cœurs au reste du serveur (ta CI).
mkdir -p "$BOT/data/file_attente"
CPU_MAX=$(( ($(nproc) > 2 ? $(nproc) - 2 : 1) * 100 ))
sudo tee /etc/systemd/system/ville-video.service >/dev/null <<UNIT
[Unit]
Description=Fabrique des vidéos « Dans cette ville »
StartLimitIntervalSec=0
[Service]
Type=oneshot
User=$USER
WorkingDirectory=$BOT
Environment=$PATHS
ExecStart=$BOT/.venv/bin/python $BOT/video.py
Nice=0
CPUQuota=${CPU_MAX}%
MemoryMax=50%
TimeoutStartSec=infinity
UNIT
sudo tee /etc/systemd/system/ville-video.timer >/dev/null <<UNIT
[Unit]
Description=Vérifie la file des vidéos toutes les 15 min
[Timer]
OnBootSec=5min
OnUnitActiveSec=15min
[Install]
WantedBy=timers.target
UNIT
sudo tee /etc/systemd/system/ville-video.path >/dev/null <<UNIT
[Unit]
Description=Lance la fabrique dès qu'une vidéo est demandée
[Path]
PathChanged=$BOT/data/file_attente
Unit=ville-video.service
[Install]
WantedBy=paths.target
UNIT
sudo systemctl daemon-reload
# déjà configuré (réinstallation) : active le démarrage immédiat et recharge le bot
if systemctl is-enabled --quiet ville-bot 2>/dev/null; then
  sudo systemctl enable --now ville-video.path ville-video.timer; sudo systemctl restart ville-video.path ville-video.timer ville-bot
  echo "Mis à jour : bot redémarré, fabrique lancée dès qu'une vidéo est demandée."
fi
echo
if systemctl is-enabled --quiet ville-bot 2>/dev/null; then echo "Installé et à jour (tout est déjà configuré)."; exit 0; fi
echo "Installé. Il reste :"
echo "  1. claude setup-token   (connexion à ton abonnement, copie le jeton dans CLAUDE_CODE_OAUTH_TOKEN)"
echo "  2. nano $BOT/.env       (Telegram, ElevenLabs, jeton Claude)"
echo "  3. cd $BOT && .venv/bin/python ville.py chat-id   (puis TELEGRAM_CHAT_ID dans .env)"
echo "  4. sudo systemctl enable --now ville-bot ville-video.timer ville-video.path"
echo "  (ou tout ça d'un coup : bash configurer.sh)"
