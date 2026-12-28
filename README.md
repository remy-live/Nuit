# La nuit sans mer

La mer suit la lumière. Le soir où la lampe du phare s'éteint, elle s'en va. Oriane, la gardienne, descend sur le fond mis à nu chercher l'ampoule neuve.

Un jeu d'aventure original de Rémy DEVODDERE, sans un mot, en aplats géométriques. Le scénario est dans [SCENARIO.md](SCENARIO.md).

## Où on en est

Le jeu est refait depuis le début, sur un moteur neuf : vraie physique des objets, eau attirée par la lumière, une Oriane unique du film au jeu.

- **Le film d'ouverture**, huit tableaux, environ deux minutes.
- **Niveau 1, le phare**, à jouer juste après, sans coupure.

La première version (28 tableaux) est mise de côté dans [`ancien/`](ancien/). Elle reste jouable, mais elle ne bouge plus.

## Jouer

La page charge ses fichiers un par un : il faut la servir, pas l'ouvrir depuis le disque. Par exemple `python3 -m http.server` dans ce dossier, puis `http://localhost:8000`.

| Action | Clavier | Tactile |
|---|---|---|
| Marcher (tenue, elle finit par courir quand quelque chose presse) | ← → | croix |
| Grimper | ↑ | croix |
| Se baisser, descendre | ↓ | croix |
| Agir | Espace | losange |
| Passer le film, un gros plan | Entrée, Espace | losange |
| Pause · son · plein écran · tableau 1 à 9 | P · M · F · chiffres | |

Le jeu n'a pas de texte. Un losange : la touche action fait quelque chose ici. Une pointe vers le bas : il faut d'abord se baisser.

## Le code

- `film/` : le film. Un tableau est une fonction du temps, il ne retient rien.
- `phare/` : le niveau 1. `niveau.js` les données et ce qui s'y passe, `decor.js` les trois étages et la lumière, `tableaux.js` ce qu'elle voit de près ou de loin.
- `moteur/` : la physique, l'eau, Oriane et ses mouvements. Il ne connaît aucun niveau.
- `jeu.js` l'horloge, les touches, l'image ; `son.js` tout le son, fabriqué sur place.
- `page.html` et `moteur.txt` donnent `index.html` par `./construire.sh`.
- `essais/` : des parties jouées toutes seules (Python, Playwright), le dossier étant servi sur le port 8123.
