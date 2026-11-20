# Fabriquer les plans 3D d'une vidéo « Dans cette ville… »

Tu travailles depuis la racine (dossier qui contient `commun/`, `formats/` et `videos/`) et tu y restes : pas de `cd` (tes commandes et tes droits d'écriture sont prévus depuis la racine). La vidéo à faire est dans `videos/<nom>/` :
- `script.json` : `segments[]` avec `text` (voix + sous-titres), `visuel` (idée de ce qu'on voit) et `shots` (vide, à remplir) ;
- `build/timings.json` : début et fin de chaque segment (ne pas modifier) ;
- `theme` et `decor` : le décor de la ville (voir « Le décor » plus bas) ;
- tu écris `shots.js` et `build/events.json`, et dans `script.json` seulement `shots` et `theme` : ne modifie jamais `text` (la voix est déjà enregistrée, les sous-titres suivent `text`) ;
- tu peux aussi créer ou compléter des assets dans `formats/dans_cette_ville/moteur/assets/` et ajouter un décor à `formats/dans_cette_ville/moteur/themes.json` (voir plus bas). Le reste (le moteur, le code du bot, la vidéo modèle) t'est fermé en écriture.

Modèle à lire en premier : `videos/02-roblox-test-ballons/` (script.json + shots.js). C'est la référence de mise en scène validée par Abder (lieux, figurants, mouvements de caméra). Ses cadrages datent des anciens personnages : suis « Le cadrage » plus bas.
Les personnages et leurs visages : `videos/03-personnages/` (toutes les coiffures et expressions ; `--preview shots` pour les voir).
Le moteur est `formats/dans_cette_ville/moteur/world.js` (lis-le : tout ce que tu peux appeler y est exporté).

## Le format (vidéos TikTok verticales 1080x1920)
- Un plan toutes les 1,5 à 3 secondes (les leçons des stats, ajoutées à ta consigne, peuvent demander plus serré au début : elles priment) : donne 1 à 3 noms de plans par segment dans `shots` (les plans d'un segment se partagent son temps, coupés sur des mots).
- Varier : gros plans visage, plans moyens, plans larges de la ville, contre-plongées, en respectant « Le cadrage » ci-dessous. La caméra bouge toujours un peu (`WD.cam(from, to, look0, look1, p, fov)` interpole sur le plan).
- Les sous-titres (un mot à la fois) sont dessinés automatiquement à y=1180. Étiquettes de nom (`WD.nameTag(acteur, 'Nom', compteur?)`), bulles (`WD.bubble(acteur, 'texte', progression)`) et « ! » jaune (`WD.bang(acteur, progression)`) : à retourner dans la fonction d'incrustation du plan.
- Le personnage important et son visage doivent être entre y=250 et y=1360 et entre x=120 et x=880 (zones cachées par TikTok sinon), et pas derrière le sous-titre (y 1100 à 1260). La vidéo modèle 02 ne le respecte pas toujours : ne copie pas ses visages sous le sous-titre.

## shots.js
```js
let WD, A, props = {};
export function setup(wd) { WD = wd; A = { heros: WD.makeChar('heros', {...}) , ... }; /* accessoires : WD.mesh(WD.rbox(w,h,d,r), WD.mat('#couleur'), x,y,z, WD.scene) */ }
export const shots = {
  nom_du_plan(t, p, lt, dur) {           // t = temps global, p = 0..1 dans le plan, lt = secondes depuis le début du plan
    S('day', [x, 0, z], 0, t);           // ambiance + soleil centré sur la scène + vent (copie la fonction S de l'exemple)
    show(A.heros, x, z, angle);          // WD.place ; angle = WD.facing(x, z, xCible, zCible) pour regarder un point
    WD.pose(A.heros, t, { walk: t * 6.5, face: 'grin', armR: [-2.7, -.3], pitch: -.4 });
    WD.balloons(A.heros, t, 0);          // nombre de ballons au-dessus de la tête (0 si l'histoire n'en a pas)
    WD.cam([cx, cy, cz], [cx2, cy2, cz2], [lx, ly, lz], [lx2, ly2, lz2], p, 52, 0, t);
    return () => WD.nameTag(A.heros, 'Lili', 3);
  },
};
```
- Les personnages (19/11) : mignons et brillants, grosse tête ronde, grands yeux qui brillent, joues roses. ~5,3 de haut ; poitrine à y≈2,5, visage à `WD.VISAGE_Y` (≈4,3).
- `makeChar(nom, {skin: 'a'..'e', hair: 'short|messy|bun|long|cap|spiky|pigtails|afro|tophat|toque|tuft|grey', hairColor, capColor, shirt, sleeve, pants, shoes, tie, apron, hood, zip, scarf, scale, lead, face: {eyes (couleur des iris), lashes, glasses, blush (false = sans), freckles, mustache, brow}, maxBalloons})`.
  Couleurs franches et différentes pour chaque personnage qui compte ; le héros garde la même tenue, avec une couleur à lui, du début à la fin.
- Visages : `smile, grin, laugh, sad, cry (larmes), shock, scared, worried, determined, angry, love (yeux en cœur), stars (yeux en étoiles), smug, wink, sleepy, yawn, neutral, look` (clignement automatique). L'émotion fait bouger le corps toute seule (le rire secoue, la peur fait trembler, la tristesse baisse la tête) ; `calme: true` l'empêche.
  Change d'expression à chaque phrase qui change d'émotion : c'est ce qui rend les personnages vivants (gros plan + expression forte = ce qui retient dans les vidéos à succès).
- Pose : `walk` (phase), `run`, `hop` (phase : sauts de joie), `sit`, `talk: true` (la bouche parle : quand le personnage dit une réplique), `regard: [x, y]` (les yeux regardent de -1 à 1), `armL/armR: [rx, rz]` (rx -1.6 = bras devant, -2.9 = bras levé ; rz écarte), `legL/legR`, `yaw/pitch/roll` de la tête (pitch négatif = regarde en haut), `lean`, `tilt`, `lift` (petit saut).
- Animaux, monstres, objets vivants : `WD.yeux(parent, {x, y, z, ecart, taille})` pose deux grands yeux brillants en volume (`.cligne(k)`, `.regarde(x, y)`) ; `WD.visageObjet(parent, {x, y, z, taille, expr})` colle un visage dessiné sur une face plate (soleil, nuage, robot), à changer avec `WD.visageExpr(plan, expr, t, {talk})`. Tout ce qui vit dans l'histoire a des yeux.
- Ambiances `WD.setMood` : `day, morning, dawn, evening, wind`. Vent : 3e argument de S (feuilles qui volent, arbres qui bougent).
- Ce qui est propre à l'histoire (monstre, objet géant, nuage, porte…) vient de la bibliothèque d'assets (voir plus bas) ou s'y crée, se met en place dans `setup`, se cache au début de chaque plan (`props` remis invisibles dans S) et s'anime dans les plans. Style : formes rondes et mignonnes, couleurs vives, plastique brillant (`WD.mat(couleur, {vernis: .7})`), des yeux sur tout ce qui vit.
- Déterministe : pas de `Math.random()` (utilise `WD.rng(seed)`), tout dépend de `t`.

## Le cadrage : des visages qu'on lit, une action qu'on comprend
Les vidéos à succès de la collection d'Abder (2 à 8 millions de vues) alternent sans arrêt : un gros plan sur un visage qui réagit, puis un
plan qui montre l'action et le lieu. Avec nos personnages à grosse tête, un gros plan se lit tout de suite.
- Environ la moitié des plans : gros plan visage. La tête et les épaules, de face ou de trois quarts (à moins de 35° de l'axe du visage),
  caméra à hauteur des yeux (y ≈ `WD.VISAGE_Y`), à 5-7 unités, visée sur le visage (`[x, WD.VISAGE_Y - .1, z]`), fov 40-45, une expression forte.
  Jamais vu de dessus (on ne voit plus que les cheveux ou le chapeau), jamais de dos. C'est le plan des réactions, des émotions, de « moi ».
- L'autre moitié : plans moyens (le personnage en entier : caméra à 10-14 unités, hauteur 3-5, visée sur la poitrine y≈2,5, fov 45-55) et
  plans larges (caméra à 20-40 unités, hauteur 8-15) pour la ville qui suit la règle, la foule, le grand moment. Un plan large au moins toutes les 10 secondes.
- Le moteur recule tout seul la caméra si le cadre fait moins de `WD.CHAMP_MIN` (3,4) unités de haut à l'endroit visé : pas d'œil ni de morceau d'objet qui remplit l'écran.
- Un objet géant ou un monstre se montre en entier, avec un personnage à côté pour l'échelle : jamais un morceau qui remplit l'écran.
- Une seule idée par image : en plus des sous-titres, au plus UN texte à l'écran (une étiquette, une bulle ou un compteur), et seulement s'il aide
  à comprendre la phrase. Pas de « +1 » ni de badges partout.
- Lumière : plein jour (`day`, `morning`) et couleurs vives par défaut ; le soir ou la nuit seulement quand l'histoire l'exige.
- Des figurants : dans les plans larges, plusieurs habitants font la même chose (la règle de la ville), comme dans les vidéos à succès.
- L'image montre exactement ce que dit la phrase : on doit comprendre sans le son. Un habitant nommé est montré au moment où on le nomme, en train de faire ce qu'on dit de lui.
- La caméra vise le sujet : le point visé (`look` de `WD.cam`) est sur le personnage ou l'objet du plan (son visage ou sa poitrine), pas dans le vide devant ou derrière lui. Le moteur et le contrôle s'en servent pour savoir ce que tu filmes.
- Rien entre la caméra et le sujet : les figurants marchent, courent et se tiennent sur des trajets qui ne passent ni par la caméra ni devant le sujet (à 6 unités au moins de la caméra). Un passant qui traverse l'objectif, c'est une tache qui remplit l'écran.
- Personne ne traverse rien : pas de personnage dans un mur, un arbre, un objet ou un autre personnage (sortir d'une maison : pars du seuil de la porte, pas de l'intérieur).

## La ligne éditoriale (à montrer à l'image)
La ligne éditoriale ACTUELLE est dans ta consigne : c'est elle qui compte. À l'image, toujours :
- 1re image (0 à 1 s) : le héros en gros plan, de face, avec une expression forte et sa tenue reconnaissable, et derrière lui la ville
  qui suit la règle (des habitants en action). Entre 20 et 45 % des gens partent dès la 1re seconde : c'est cette image qui les retient.
  2e plan, avant 1,5 s : un habitant qui applique la règle, en action, différent du premier plan.
- Celui qui raconte est le fil de la vidéo : dès qu'il parle de lui, filme-le (gros plan qui réagit ou plan moyen qui agit), et chaque personnage quand il est nommé.
  `WD.nameTag` peut nommer un personnage quand le texte le nomme. (La vidéo modèle 02 est racontée à la 3e personne : garde sa qualité de mise en scène, pas sa narration.)
- Les émotions se lisent sur le corps autant que sur le visage (bras levés, chute, course, saut) ; `face` : `sad`, `worried`, `shock`, `determined`, `grin`, `laugh`…
- Les paliers de l'histoire changent de lieu : un lieu différent et lisible à chaque palier.
- Le retournement est spectaculaire, en plan large (toute la ville regarde), suivi d'un gros plan sur la réaction du héros.
- Le dernier plan montre clairement l'image qui fait sourire, et la tient environ 1,5 s après le dernier mot.

## La bibliothèque d'assets (carte blanche)
`formats/dans_cette_ville/moteur/assets/` garde ce que les vidéos ont créé : personnages spéciaux, monstres, animaux, véhicules, objets, bâtiments, éléments de décor. Le catalogue (nom et description) est dans ta consigne ; lis le fichier d'un asset avant de t'en servir.
- Réutilise dès qu'un asset convient, avec ses options (couleurs, taille…).
- S'il manque quelque chose, crée-le DANS la bibliothèque (pas seulement dans shots.js), pour que les prochaines vidéos puissent le reprendre. Inspire-toi librement de ce que montrent les vidéos à succès (fiches et leçons), sans copier un personnage existant ou une marque. Un fichier par asset, `formats/dans_cette_ville/moteur/assets/<nom-en-kebab>.js` :
```js
// Monstre gluant : une grosse goutte verte avec deux yeux et une bouche, qui rebondit. Options : couleur, taille, yeux.
export const meta = { nom: 'monstre-gluant', options: { couleur: '#6ad46a', taille: 1, yeux: 2 } };
export function build(WD, o = {}) {            // renvoie un groupe THREE, posé à l'origine, pied à y=0, face vers +z
  const g = new WD.THREE.Group(); const c = o.couleur || meta.options.couleur;
  WD.mesh(WD.rbox(3, 2.6, 3, 1.1), WD.mat(c), 0, 1.3, 0, g);
  return g;
}
export function anime(g, t, o = {}) { g.scale.y = 1 + 0.08 * Math.sin(t * 6); }   // facultatif, déterministe (ne dépend que de t)
```
  Dans shots.js : `import * as Gluant from '/formats/dans_cette_ville/moteur/assets/monstre-gluant.js';` puis, dans `setup`, `A.gluant = Gluant.build(WD, {taille: 1.4}); WD.scene.add(A.gluant);` (ou `WD.addDecor(...)` pour un élément de décor fixe).
- La 1re ligne du fichier est un commentaire « Nom : ce que c'est. Options : … » : c'est elle qui apparaît dans le catalogue.
- Un asset tient debout seul (il ne dépend que de `WD`), il est paramétrable et déterministe (`WD.rng(seed)`, jamais `Math.random()`), dans le style de la maison (`WD.rbox`, `WD.mat`, visages simples).
- Personnage récurrent (un souffre-douleur, un rival qui revient d'une vidéo à l'autre) : un asset qui renvoie `WD.makeChar(nom, {...})` avec son apparence fixe.
- Ne casse pas un asset existant : tu peux lui ajouter des options, jamais changer ce qu'il fait par défaut (d'anciennes vidéos s'en servent).

## Nouveaux décors
Si `theme` vaut `"nouveau"` (le sujet demande un type de ville qui n'existe pas encore, décrit dans `decor`), crée-le : ajoute une entrée à `formats/dans_cette_ville/moteur/themes.json` (clé en minuscules sans accents ; `label`, `emoji` et `description` obligatoires, puis les champs qui changent par rapport à « classique », avec les formes et éléments au loin listés ci-dessous), mets sa clé dans `"theme"` de script.json, et fais en assets ce que le moteur n'a pas (cheminées d'usine, rails, bâtiments spéciaux…), posés avec `WD.addDecor`. Tu peux aussi créer un nouveau décor quand l'histoire le demande vraiment, même si un autre était proposé. N'ajoute que des entrées : les décors existants ne changent pas (c'est vérifié et réparé après ton passage).

## Le décor : chaque histoire a sa ville
`script.json` contient `theme` (le décor, choisi avec le sujet) et `decor` (ce qui rend cette ville unique pour l'histoire). Le plan des rues ne change jamais (voir plus bas), mais l'aspect change complètement : sol, maisons et toits, arbres, enseignes, ciel, paysage au loin, particules.
- Décors : la liste est dans `formats/dans_cette_ville/moteur/themes.json` (elle s'agrandit : de nouveaux décors y sont créés) ; lis la fiche du décor choisi.
- Voir un décor avant d'écrire les plans : `node formats/dans_cette_ville/moteur/render3d.js videos/00-decors --preview shots --theme <nom>` (8 vues : rue, façades, arbre, place, école, visage, ciel vers le nord, ciel vers le sud ; images dans `videos/00-decors/build/preview/`).
- Adapter le décor à l'histoire : dans `script.json`, remplace `"theme": "nom"` par un objet de surcharges. Tout champ de `themes.json` se surcharge, le reste vient du décor de base. Exemple :
  `"theme": {"base": "bonbons", "hall": {"sign": ["CHÂTEAU DE GUIMAUVE", "#7a3f22", "#ffe066"]}, "shop": {"sign": ["CHEZ MAMIE SUCRE", "#7a3f22", "#ffd93d"]}, "particles": {"kind": "petals", "color": "#ffb3d9", "count": 200}}`
  - enseignes : `hall` (mairie, sur la place), `shop` (boutique, place), `school` (école) sont des objets : `{"sign": [texte, fond, couleur_texte]}` (jamais une simple chaîne) ;
  - formes : `roof` = `pointed|steep|flat|dome|cone|thatch|cake`, `tree` = `leafy|pine|palm|cactus|lollipop|mushroom|coral|dead|crystal`, `floorsAdd` (étages en plus) ;
  - couleurs : `walls`, `roofs`, `ground`, `road`, `sidewalk`, `leaves`, `glow` (fenêtres allumées)… ;
  - au loin : `far` = liste parmi `towers|hills|skyline|mountains|dunes|rocks|pyramids|planets|craters|sea|volcano|lava|castle|bigtrees|cloudsea` ;
  - ambiance : `particles` = `{kind: snow|rain|bubbles|embers|fireflies|sparkles|petals, color, count}` ou `null`, `stars`, `moon` (couleur ou null), `clouds` (couleur ou null).
- Ce qui est propre à l'histoire (gâteau géant, statue, vaisseau, tour, bonhomme de neige…) : prends-le ou crée-le dans la bibliothèque d'assets, place-le dans `setup`, puis `WD.addDecor(objet)`. Il reste dans tous les plans et le moteur le cache s'il bouche la vue (sa boîte est calculée une fois : ne le déplace plus ensuite ; un objet qui bouge est un accessoire, voir `props`). Ne le pose pas sur la route ni sur les trottoirs : derrière les maisons (|z| > 18), sur la place (x 73 à 143) ou au loin.
- Les couleurs du décor sont dans `WD.theme` (ex. `WD.theme.leaves[0]`, `WD.theme.glow[0]`) : accorde-y les accessoires.
- Habille les personnages pour le décor (combinaisons et casques pour l'espace, bonnets et écharpes pour la neige, chapeaux pour le désert…).
- Ambiances : en `espace, sousmarin, hante, neon, lave`, le ciel garde la couleur du décor quelle que soit l'ambiance passée à `S` ; une lumière d'appoint éclaire les visages proches. Ailleurs, `evening` et `dawn` donnent un vrai soir, et `wind` un ciel gris de tempête (le même dans tous les décors clairs).
- Vérifie sur la planche que le décor se voit bien dans les plans larges (au moins un plan d'ouverture qui montre la ville) et que les visages restent lisibles.

## Plan de la ville (identique dans tous les décors ; unités : un personnage fait ~5,3 de haut, visage à y≈4,3)
- Rue principale le long de x (de -70 à 70) : route z de -4 à 4, trottoirs à z=-6 et z=6 (personnages à z=±5.5).
- Maisons côté nord (façade à z=-9) centrées en x=-56,-42,…,56 (portes à x = centre-2.6) ; côté sud (façade à z=9) en x=-49,-35,…,49.
- Arbres à z=±7.2 (feuillage au-dessus des têtes : on passe dessous), lampadaires au bord du trottoir à z=±4.35, bancs en (-33.5, 6.6) et (21, -6.6).
- Place : x de 73 à 143, z de -32 à 32. Fontaine (108, -4), grand lampadaire (98, 9) haut de 13, mairie au fond (110, -36), boulangerie (84, -26), bancs (118, 14) et (96, 18).
- École : cour x de -126 à -82, z de -13 à 21 ; bâtiment au fond (-104, -20).
- Triche de tournage (automatique, décidée pour tout le plan, rien n'apparaît ni ne disparaît en plein plan) : le moteur retire le décor qui coupe la ligne entre la caméra et ce qu'elle vise, et les personnages qui passent dans l'objectif ou juste devant le sujet, tout près de la caméra. Ce que la caméra vise n'est jamais retiré (la tour qu'on filme, le panneau qu'on lit). Pour garder un objet du décor (ex. le lampadaire qu'on escalade) : `WD.keep.add(objet)`. Le contrôle te dit qui a été retiré : mieux vaut placer la caméra et les figurants pour que ce ne soit pas nécessaire.
- Donne un nom à tes éléments de décor et accessoires (`objet.name = 'tour du record'`) : le contrôle les cite par ce nom.
- Règle de caméra qui marche : pour filmer quelqu'un sur un trottoir en plan moyen, mets la caméra en diagonale le long de la rue (décalée de 7 à 11 en x, sur la route ou le trottoir d'en face), à 10-14 unités, hauteur 3-5, et vise la poitrine (y≈2,5). Gros plan visage : face à lui, à 5-7 unités, caméra et visée à `WD.VISAGE_Y`.

## Méthode (obligatoire)
1. Lis le script et le décor (`theme`, `decor`), regarde le décor avec `videos/00-decors`, puis décide les lieux, les personnages, les accessoires et les surcharges du décor. Remplis `shots` (et `theme` si tu le surcharges) dans `script.json` (noms de plans en snake_case, uniques).
2. Écris `shots.js` (un plan par nom).
3. Contrôle automatique (obligatoire) : `node formats/dans_cette_ville/moteur/render3d.js videos/<nom> --controle` relit TOUTE la vidéo (5 instants par seconde, pas une image par plan) et liste chaque problème avec son plan et son moment :
   `bouché` (un personnage ou un objet tout près de la caméra couvre l'image), `caché` (ce que la caméra vise est masqué), `vide` (la caméra vise le ciel),
   `traverse` (un personnage dans un mur, un arbre, un objet ou un autre personnage), `coupé` (tête hors de l'image), `visage` (visage du sujet caché par
   quelqu'un devant), `zone` (visage sous le sous-titre ou dans une zone recouverte par TikTok), et qui le moteur a retiré. Corrige chaque problème
   (déplace la caméra, le trajet des figurants, l'objet), relance jusqu'à « Aucun problème ». Après toi, le bot relance ce contrôle : s'il reste des problèmes, il te les renvoie.
4. Aperçu d'une image par plan : `node formats/dans_cette_ville/moteur/render3d.js videos/<nom> --preview shots` (≈1 s par image), puis une planche :
   `montage videos/<nom>/build/preview/*.jpg -tile 6x -geometry 300x533+4+4 -background '#222' videos/<nom>/build/planche.jpg`
   et regarde-la avec Read. Pour voir un moment précis signalé par le contrôle : `--preview 12.4,13.0`.
   Corrige ce qui ne va pas, puis refais contrôle et aperçu (1 ou 2 tours au plus : la vidéo est attendue, vise 20 minutes en tout, 30 si tu crées des assets ou un décor ; l'aperçu efface tout seul les anciennes images). À vérifier sur chaque image :
   - on voit clairement le sujet du plan (pas un mur, pas un tronc, pas le dedans d'une tête, pas le ciel vide) ;
   - le cadrage suit « Le cadrage » : environ la moitié de gros plans visage (de face, à hauteur des yeux, expression qui se lit) et l'autre moitié de plans moyens et larges, un plan large toutes les 10 s, au plus un texte en plus des sous-titres ;
   - le visage n'est pas coupé et pas caché par le sous-titre (y≈1180) ;
   - les étiquettes et bulles sont lisibles et dans les zones sûres ;
   - l'image raconte bien la phrase dite à ce moment.
5. Écris `build/events.json` : `{"pops": [secondes où un « bloup » joue], "wind": [[début, fin], …]}` (temps globaux, voir les temps des plans affichés à la fin de l'aperçu).
6. Termine. Ne lance pas le rendu complet : il est lancé ensuite automatiquement.
