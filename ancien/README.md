> Première version, mise de côté le 28 décembre 2026.

# La nuit sans mer

La mer suit la lumière. Le soir où la lampe du phare s'éteint, elle s'en va. Oriane, la gardienne, descend sur le fond mis à nu chercher l'ampoule neuve.

Un jeu d'aventure cinématique original de Rémy DEVODDERE, sans un mot, dessiné en polygones pleins, 16 couleurs par lieu, dans l'esprit des jeux vectoriels du début des années 90. Le scénario complet, 8 niveaux et 27 tableaux, est dans [SCENARIO.md](../SCENARIO.md).

Le jeu est jouable du début à la fin : 8 niveaux, 28 tableaux, une quarantaine de cinématiques.

## Jouer

Ouvrir `index.html` dans un navigateur. Il n'y a rien à installer ni à compiler.

| Action | Clavier | Tactile |
|---|---|---|
| Marcher, courir | ← → (ou Q D) | ‹ › |
| Sauter, grimper | ↑ (ou Z) | ↑ |
| S'accroupir, ramasser au sol, lâcher prise | ↓ (ou S) | ⌄ |
| Agir : le décor d'abord, sinon l'objet en main | Espace (ou F, E, Entrée) | bouton jaune |
| Ouvrir la sacoche, puis choisir avec ← → et relâcher | Espace tenu | bouton jaune tenu |
| Pause | Échap, P | ⏸ |

Une manette standard est aussi prise en charge.

Le jeu ne contient aucun texte. Ce qui peut s'utiliser scintille de loin ; à portée, l'objet s'éclaire et une main apparaît au-dessus. Après deux échecs, ou une longue hésitation, Oriane pense à une ou plusieurs images : c'est l'indice.

Il n'y a qu'une touche d'action. Un appui court fait ce que le lieu permet (prendre, tirer, tourner, accrocher). Sans rien à portée, il sert l'objet en main : ouvrir ou fermer la lanterne, lancer le harpon. Tenue, la touche ouvre la sacoche et le temps ralentit.

La pause permet de choisir la finesse de l'image, de 320 × 200 à 1280 × 800, puis avec brume et lueurs. Les détails du dessin sont les mêmes partout. Tant qu'on n'a pas touché au curseur, le jeu baisse d'un cran si l'appareil peine ; ensuite, il n'y touche plus. La progression est gardée dans le navigateur, tableau par tableau.

## Les règles du monde

Une seule loi impossible : **la mer suit la lumière**. Tout le reste en découle.

- **L'eau se dresse vers la flamme** et monte tant qu'elle brille. Lanterne fermée, elle hésite, puis s'en va. Même une flaque se soulève au passage.
- **Une lanterne accrochée** attire l'eau jusqu'à elle, puis se noie. Pour la reprendre : revenir sous le crochet. Si elle reste derrière, le petit crabe va la chercher (il ne devient son ami qu'au tableau 2.2).
- **La cire** (7.2) : une bougie se colle où l'on veut. Au mur, la mer monte jusqu'à elle et la noie ; sur ce qui flotte, elle monte avec la mer.
- **Ce qui flotte** (7.3) : le vent pousse ce qui dépasse, le courant emporte ce qui trempe et va vers la lumière. Debout sur une caisse, Oriane fait voile ; accroupie, elle freine. Une rafale dans le dos allonge un saut. Le crochet (le harpon sans sa pointe) rattrape une caisse qui dérive.
- **Sur une amarre** (7.5), ← et → redressent Oriane, ↑ avance, ↓ s'accroupit pour tenir dans la rafale. Les voiles et l'eau annoncent le vent. Lanterne ouverte, la mer se dresse et tire sur la rame ; fermée, Oriane avance plus lentement.
- **Les guetteurs** ne voient que la lumière. Ils ne chassent pas : ils ont soif. Lanterne fermée et accroupie, Oriane leur échappe.
- **Le marin** fuit la lumière. On ne voit jamais son visage.
- **Le harpon** est un outil : il décroche, hale et libère. Il ne blesse personne.
- **Les caisses** : marcher contre pousse, ↑ grimpe. Une caisse de bois flotte.
- **Les méduses** éclairent et piquent. Les coques retournées gardent de l'air.
- **La flamme est précieuse** : plus d'allumettes. L'eau éteint la lanterne ; un poêle ou une torche la rallume. Au retour, Oriane la tient au-dessus de l'eau.

## Zone de debug

Pause, puis **Debug**, ou directement `index.html#debug`. La sauvegarde du joueur n'est jamais modifiée.

- **Tableaux** et **Cinématiques** : une vignette par écran, un appui pour y aller ou la lire.
- **Remarques** : le crayon, en haut de l'écran, note une remarque avec l'image et la position du moment. La liste est dans la page Debug, avec « Copier le bilan ». Elles sont gardées dans le navigateur, et dans la base de l'artifact quand le jeu est ouvert sur claude.ai.
- **Barre de test** : une fois la page Debug ouverte, elle reste en haut de l'écran (tableau précédent, suivant, remarque), même après un rechargement. « Revenir à ma partie » la retire.
- **Repères** : relief, blocs, zones d'usage, crochets, zones de danger, niveaux d'eau, position et images par seconde.
- **Invincible** : rien ne tue Oriane.
- En jeu, `‹ ›` (ou Page précédente et Page suivante) changent de tableau, et R affiche ou masque les repères.

## Le code

Tout tient dans `index.html`, sans image ni fichier son. Seules les polices de l'interface viennent de Google Fonts, avec des polices de remplacement hors ligne. Le script est découpé en sections titrées :

| Section | Rôle |
|---|---|
| Moteur de polygones | `poly()` est la seule fonction qui écrit dans l'écran, un tableau d'octets (une couleur de 0 à 15 par point) |
| Fils d'exécution | pièges et scènes sont des générateurs qui avancent d'une image à la fois |
| Formes | bateaux, rochers, coraux, phare, relief |
| Tableaux | `SC`, la description des 28 écrans du jeu, dans l'ordre |
| Son | musique et bruitages synthétisés avec Web Audio |
| La sacoche | objets possédés (`objets()`), objet en main (`P.obj`), choix au ralenti |
| Modules | `PLAINE`, `MAREE`, `BALEINE` (vus de haut), `FOSSE` (puits qui défile), `ALGUES` (sous l'eau), `TOUR` (escalier enroulé), `FLOTTE` (vue de derrière, en vraie perspective : `pr()` projette, `face()` et `trait()` dessinent) : chacun a son `debut()`, son `tick()` et son `draw()` |
| Le harpon | cibles d'un tableau (`cibles()`), lancer, halage, corde |
| Oriane, Les guetteurs | déplacements, poses et dessin des personnages |
| Pièges, eau, lumière | bassins, surface de l'eau, fusées, halos |
| Cinématiques | un plan = une fonction du temps |
| Zone de debug | planche des écrans, saut direct, repères de collision |

**La lumière.** Les couleurs 0 à 7 sont les teintes dans l'ombre, 8 à 15 les mêmes éclairées. Une lumière est un polygone de couleur 16 : il fait passer chaque point de *n* à *n* + 8. Celui de la lanterne est découpé par le relief, d'où les ombres. La grande lampe du phare a deux feux opposés et tourne au même rythme partout. Dehors, `rayons()` la dessine en perspective : le feu qui s'éloigne file vers son point de fuite sur l'horizon, l'autre passe au-dessus de nous.

**L'eau.** Un bassin est un polygone de couleur 18 : chaque point qu'il couvre garde sa teinte, mêlée de turquoise (`teinteEau()`), donc on voit à travers. Sa surface est une vraie simulation (`surface()`) : une colonne d'eau tous les trois points, reliée à ses voisines. La lumière l'aimante en pointe, ce qui tombe dedans la fait onduler. `foyer()` donne la hauteur que la lumière la plus proche impose au bassin.

### Ajouter un tableau

Insérer un objet dans `SC`, à la place voulue dans l'ordre du jeu :

```js
{nom:'exemple', pal:'fosse',
 T:[[0,120],[90,122],[91,172],[210,172],[211,80],[320,78]],   // relief [x, y], y vers le bas, écran de 320 × 200
 eaux:[{x0:91, x1:211, y0:168, y1:84, suit:1}],               // bassin : niveau sans lumière, niveau le plus haut, suit la lumière
 croc:[[104,60,28]],                                          // crochet à lanterne et sa portée
 aide:['lampe','crochet','eau'],                               // l'indice, en images (voir ICONES)
 sortie:()=>seen.crabe?null:['crabe'],                         // ce qui la retient au bord, ou rien
 bg(){ rect(3,0,0,320,200); terrain(this.T,7); tufts(this.T,8,2) },   // décor, peint une fois
 fg(){}}                                                      // avant-plan, repeint à chaque image
```

Un tableau peut être plus large que l'écran : `W` donne sa largeur, `S.cam` le bord gauche du cadre (voir `rues`).

Champs facultatifs : `sol`, `planks`, `ech`, `bars`, `bals`, `fl` (flaques), `piq`, `sens:-1` (on entre à droite, on sort à gauche), `haute` (lanterne tenue hors de l'eau), `vent`, `jeu` (module), `vie(t)`, `go()`. Les tableaux existants servent d'exemples.
