# Bibliothèque d'assets

Personnages spéciaux, monstres, animaux, véhicules, objets et bâtiments créés par le réalisateur (Claude) pour les vidéos, et réutilisés ensuite.
Un fichier `.js` par asset. Sa 1re ligne est un commentaire « Nom : ce que c'est. Options : … », qui sert de catalogue.
Il exporte `meta`, `build(WD, options)` (un groupe THREE) et, s'il bouge, `anime(objet, t, options)`. Le format complet est dans `../AGENT_VIDEO.md`, section « La bibliothèque d'assets ».
