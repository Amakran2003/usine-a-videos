# Anciens chemins (raccourcis)

Depuis le 20/11, le code est rangé dans `commun/` (bot, voix, TikTok, GPU, file d'attente) et `formats/` (un dossier par format de vidéo).
Ces raccourcis gardent les anciens chemins valables pendant la transition :
- le service du bot sur le serveur lance encore `pipeline/ville/ville.py` (corrigé au prochain `install.sh`) ;
- les vidéos faites avant importent `/pipeline/roblox/assets/…`.
À supprimer quand plus rien ne s'en sert.
