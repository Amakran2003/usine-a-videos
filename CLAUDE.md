# Consignes pour Claude Code : installer « Dans cette ville » sur le serveur d'Abder

Abder parle français : réponds-lui en français, simplement. Il veut installer ce dossier sur son serveur maison (Ubuntu) par SSH.
Le serveur fait tourner d'autres choses : ne touche à rien d'autre que ce projet, ne redémarre pas la machine, n'installe que ce que `install.sh` installe.

## Étapes
1. Demande-lui l'adresse du serveur et l'utilisateur SSH si tu ne les as pas, puis vérifie : `ssh user@serveur 'lsb_release -ds; nproc; free -g; df -h ~'`
   (il faut Ubuntu 22.04/24.04, 2 cœurs, 4 Go de RAM, 5 Go libres).
2. Copie ce dossier : `scp -r . user@serveur:~/ville` (ou rsync), puis `ssh -t user@serveur 'cd ~/ville && bash install.sh'` (demande le mot de passe sudo à Abder si besoin ; `-t` pour qu'il puisse le taper).
3. Connexion à l'abonnement Claude : `ssh -t user@serveur 'claude setup-token'`. Abder ouvre le lien et se connecte ; il te donne le jeton ou le colle lui-même. Mets-le dans `~/ville/pipeline/ville/.env` (`CLAUDE_CODE_OAUTH_TOKEN=`). N'affiche jamais ce jeton ni les autres clés dans la conversation.
4. Demande-lui : le token du bot Telegram (créé avec @BotFather), la clé et l'ID de voix ElevenLabs, l'heure de l'envoi des sujets. Écris-les dans `.env` (`chmod 600`).
5. Qu'il écrive « salut » à son bot, puis `cd ~/ville/pipeline/ville && .venv/bin/python ville.py chat-id` ; mets le nombre dans `TELEGRAM_CHAT_ID`.
6. Démarre : `sudo systemctl enable --now ville-bot ville-video.timer`, vérifie `systemctl status ville-bot` et `journalctl -u ville-bot -n 30`.
7. Test complet : qu'il tape `/sujets` dans Telegram, choisisse un sujet ; vérifie que le script et la voix arrivent, puis que la vidéo se lance (`journalctl -u ville-video -f`, `tail -f ~/ville/pipeline/ville/data/log.txt`).
   La première vidéo prend 2 à 3 h (Claude Code écrit les plans, puis rendu image par image sur 1 cœur).

## Si quelque chose casse
- Lis `README.md` (section « En cas de souci ») et les journaux avant de modifier du code.
- Le moteur 3D est dans `pipeline/roblox/` ; la méthode pour les plans est `pipeline/roblox/AGENT_VIDEO.md` ; la vidéo modèle validée par Abder est `videos/02-roblox-test-ballons/`.
- Décors : `pipeline/roblox/themes.json` (un par histoire, choisi avec le sujet). Aperçu d'un décor : `node pipeline/roblox/render3d.js videos/00-decors --preview shots --theme <nom>`.
- Test rapide du rendu : `cd ~/ville && node pipeline/roblox/render3d.js videos/02-roblox-test-ballons --preview 3,30` doit créer 2 images dans `videos/02-roblox-test-ballons/build/preview/` (il faut d'abord `build/timings.json` : il est fourni dans l'exemple).
