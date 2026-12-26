# La nuit sans mer

La mer suit la lumière. Le soir où la lampe du phare s'éteint, elle s'en va. Oriane, la gardienne, descend sur le fond mis à nu chercher l'huile qui manque.

Un jeu d'aventure cinématique original de Rémy DEVODDERE, sans un mot, dessiné en polygones pleins, 16 couleurs par lieu, dans l'esprit des jeux vectoriels du début des années 90. Le scénario complet, 8 niveaux et 24 tableaux, est dans [SCENARIO.md](SCENARIO.md).

**En reconstruction.** Les niveaux 1 à 5 (15 tableaux) sont jouables. Les niveaux 6 à 8 arrivent.

## Jouer

Ouvrir `index.html` dans un navigateur. Il n'y a rien à installer ni à compiler.

| Action | Clavier | Tactile |
|---|---|---|
| Marcher, courir | ← → (ou Q D) | ‹ › |
| Sauter, grimper | ↑ (ou Z) | ↑ |
| S'accroupir, lâcher prise | ↓ (ou S) | ⌄ |
| Agir : le décor d'abord, sinon l'objet en main | Espace (ou F, E, Entrée) | bouton jaune |
| Ouvrir la sacoche, puis choisir avec ← → et relâcher | Espace tenu | bouton jaune tenu |
| Pause | Échap, P | ⏸ |

Une manette standard est aussi prise en charge.

Le jeu ne contient aucun texte. Ce qui peut s'utiliser scintille de loin ; à portée, l'objet s'éclaire et une main apparaît au-dessus. Après deux échecs, ou une longue hésitation, Oriane pense à une ou plusieurs images : c'est l'indice.

Il n'y a qu'une touche d'action. Un appui court fait ce que le lieu permet (prendre, tirer, tourner, accrocher). Sans rien à portée, il sert l'objet en main : ouvrir ou fermer la lanterne, lancer une fusée ou le harpon. Tenue, la touche ouvre la sacoche et ralentit le temps. Prendre la lanterne l'ouvre ; prendre autre chose la ferme.

La pause permet de choisir l'image : 320 × 200, ou les mêmes polygones lissés en 1280 × 800. La progression est gardée dans le navigateur, tableau par tableau.

## Les règles du monde

- **Les guetteurs** ne voient que la lumière. Lanterne fermée et accroupie, Oriane leur échappe.
- **Les puces de mer** grouillent au sol. Elles fuient la lumière et ne montent sur Oriane que dans le noir.
- **Les méduses** sont échouées sur le fond ; elles flottent de nouveau quand l'eau revient.
- **Les allumettes** sont illimitées, mais mouillées elles ne prennent pas. L'eau éteint la lanterne ; une fois au sec, un appui craque une allumette et la rallume.
- **Le harpon**, trouvé sur le bateau en équilibre, hale les caisses, tire les chaînes de loin et décroche ce qui pend.
- **Une lanterne accrochée** éclaire toute seule. Le petit crabe la rapporte si on l'oublie.
- **L'eau** monte quand on tourne une roue, et permet de nager jusqu'aux passages trop hauts. Elle éteint la lanterne d'Oriane.
- **L'eau garde la lumière** : dès qu'une lumière la touche, tout le bassin s'illumine.

## Zone de debug

Pause, puis **Debug**, ou directement `index.html#debug`. La sauvegarde du joueur n'est jamais modifiée.

- **Tableaux** et **Cinématiques** : une vignette par écran, un appui pour y aller ou la lire.
- **Remarques** : le crayon, en haut de l'écran, note une remarque avec l'image et la position du moment. La liste est dans la page Debug, avec « Copier le bilan ». Elles sont gardées dans le navigateur, et dans la base de l'artifact quand le jeu est ouvert sur claude.ai.
- **Essai** : prototypes jouables, hors du jeu. Aujourd'hui, la montée du phare : un escalier déroulé, enroulé sur un cylindre qui tourne, avec la mer qui monte, deux échelles et une grille dont le levier est plus bas ; et le char à voile : une course au vent, où l'on borde la voile, on se penche pour ne pas piquer du nez, et on prend les rafales pour sauter les crevasses.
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
| Tableaux | `SC`, la description des 22 tableaux |
| Son | musique et bruitages synthétisés avec Web Audio |
| La sacoche | objets possédés (`objets()`), objet en main (`P.obj`), choix au ralenti |
| Le harpon | cibles d'un tableau (`cibles()`), lancer, halage, corde |
| Oriane, Les guetteurs | déplacements, poses et dessin des personnages |
| Pièges, eau, lumière | bassins, geysers, fusées, halos |
| Cinématiques | un plan = une fonction du temps |
| Zone de debug | planche des écrans, saut direct, repères de collision |

**La lumière.** Les couleurs 0 à 7 sont les teintes dans l'ombre, 8 à 15 les mêmes éclairées. Une lumière est un polygone de couleur 16 : il fait passer chaque point de *n* à *n* + 8. Celui de la lanterne est découpé par le relief, d'où les ombres. La grande lampe du phare a deux feux opposés et tourne au même rythme partout. Dehors, `rayons()` la dessine en perspective : le feu qui s'éloigne file vers son point de fuite sur l'horizon, l'autre passe au-dessus de nous.

**L'eau.** Un bassin est un polygone de couleur 18, qui épouse le fond et remplace chaque teinte par une teinte d'eau.

### Ajouter un tableau

Insérer un objet dans `SC`, à la place voulue dans l'ordre du jeu :

```js
{nom:'exemple', pal:'fosse',
 T:[[0,120],[90,122],[91,172],[210,172],[211,80],[320,78]],   // relief [x, y], y vers le bas, écran de 320 × 200
 eaux:[{x0:91, x1:211, y0:212, y1:92, src:[150,0]}],          // bassin : vide au départ, plein une fois la roue tournée
 roue:[180,172], croc:[[104,88]],                             // roue et crochet à lanterne
 aide:['lampe','crochet','roue'],                              // l'indice, en images (voir ICONES)
 bg(){ rect(3,0,0,320,200); terrain(this.T,7); tufts(this.T,8,2) },   // décor, peint une fois
 fg(){}}                                                      // avant-plan, repeint à chaque image
```

Champs facultatifs : `sol`, `planks`, `anem`, `crabs`, `swarm`, `gey`, `stal`, `chain`, `ech`, `bal`, `fl`, `cibles()`, `vie(t)`, `go()`. Les tableaux existants servent d'exemples.
