# Reconstruction (26 déc.)
- Scénario : /home/claude/nuit-git/SCENARIO.md (et doc Claude 25640e95-b559-4f95-8dd9-78c6179f546e, noeud f13941c4-66fe)
- avant9.html = sauvegarde avant reconstruction. Patches : /home/claude/w/p30.py… (moteur), sc*.js (tableaux)
- Plan : niveaux 1-3 -> publier (main + artifact) ; 4-5 -> publier ; 6-8 -> publier. Doc de suivi : ce fichier.
- [fait] Niveaux 1-3 : poussés sur main, artifact version 1798284601-9345. Bot : /tmp/bot.py [noms] (plans : /tmp/plan2.js), planches : /tmp/v.py, morts : /tmp/mort.py, syntaxe : /home/claude/w/ok.sh
- Corrections de l'agent adoptées : échange ciré+bidon/fusée au début de 5.1 ; escalier arraché ; lune 1er quartier couchée en 5.1 ; bûche ; retour vers la gauche (S.sens=-1) ; barre rocheuse en 5.2 ; guetteur rend la lanterne en 6.3 ; harpon lâché en 6.3 ; dernière trappe 8.2 : sacrifier la lanterne ; 8.3 pousser l'optique pour que la mer s'étale ; charbon frais en 4.5 ; fleur de colza sur les bidons
- Maquettes « Oriane en marche » : artifact aa2ed7fe-614f-4e77-b2b4-8ef5d32ca2d9 v 1798285072-225c, source maq.py + oriane2.js (marcheuse(o), suspendue(o)). À intégrer dans le jeu : allures selon le contexte (B normale, D guetteurs/lanterne fermée, E vent, F bidon, G fin). Échelle horizontale S.bars au chantier (4.2), force limitée ~4 s.
- En cours : sc2.py/sc2.js (niveaux 4-5), guetteurs.js, films2.js écrits ; reste module FOSSE (descente 5.1 et retour 7.1), p38.py pour assembler
- Retour de Rémy : 3/4 bizarre, ancien (A) trop basique -> 4 profils (tete4.js, VISAGE 0-3), défaut 1 (mèche), 3 (au vent) quand seen.donne. Maquettes v3.
- Faits et testés : quai, coque, chapelle, bord, descente, soif. Restent : chantier (ancre -> autre bord), écluse (crate/potence), puis niveaux 6-8.
- N4-5 poussés (commit 29ecae7)
- 26/12 13h : commit dcf6e32 poussé (eau aimantée, réveil, ciré, phare, poissons, curseur), artifact 1798286837-10a4. Base des niveaux 6-8 : b3.py (part de dcf6e32) + b3x/b3f/b3t.py + mer.js maree.js films3.js sc3.js.
- Agents lancés à la demande de Rémy : joueur (en cours), regard (rendu : voir ci-dessous).
- À corriger d'après « regard » : plaine seuil crevasse +20 ; quai guetteur y / rechargement ; soif baisse:0 ; chapelle mur d'eau x=37 + masque guetteur ; phare 2 bateaux en l'air, disque fenêtre ; corde de barque cassée en 1.3 ; harpon tenu ; descente derrière corniche ; portes trop grandes ; pointe d'eau qui bondit sur la flamme ; eau se rallume (pendue.morte) ; teinte d'eau éclairée propre ; filets bleus et penchés ; flaques crête ; plaine filet vivant ; disques pleins -> halos ; noirs du bas 1,7,9,13,14 ; soif écarter guetteurs ; films : braises, main, faceAface axe, harpon lune, retrait 1 bateau
- 13h50 : niveaux 6-8 jouables de bout en bout au robot (b3.py). Eau : teinte propre (bit 16384). Rapport du joueur reçu -> corrections dans c5.py (crabe obligatoire en 2.1 ; quai remis à zéro ; soif reprise lanterne ; écluse caisse max, marin exige lanterne accrochée ; 2.2 rive droite 106 ; ruine 4.1 infranchissable ; aides des modules ; etc.)
- commit f373c4c poussé : jeu complet
- commit faa802d : passe de beauté (d6.py + d7.py, base f373c4c). Reste : SCENARIO.md + doc Claude, mémoire
- 26/12 14h : 7.3 « La flottille » (module FLOTTE, source w/flotte.js, assemblé par f1.py depuis 75ade7b puis f2.py = crabe apprivoisé + relais dans les algues). Commit 5442ca6, artifact 1798289766-64fe. Pilotes : /tmp/fl.js (PIL, PIL2, JOUEUR), plan3.js.
- 26/12 14h30 : 7.2 nef (w/nef.js), 7.3 rues (w/rues.js), f3.py (tableaux larges S.W/S.cam/LG(), bougie, crochet). Assemblage : w/tout.sh (f1+f2+f3 depuis 75ade7b). Robots : /tmp/plan3.js, photos : /tmp/film.py section "cond"...

## f4 (26/12) — corps d'Oriane dans les films
- `mains.js` : toutes les mains des films refaites (doigts, paume, pouce, ongles) ; `poing` / `pince` / `mainOuverte` / `poigne`.
- `visage` (réveil) : dos, épaules, col, bretelles et bras autour de la tête ; plus de tête posée seule sur la table.
- `marcheuse` en mode dort : tête relevée sur les bras, nuque raccordée aux épaules.
- `cire.js` : le ciré est enfilé de face (manche, main qui sort, pans refermés devant) ; CAPE supprimée.
- `rallume` : vraie main sur la fusée, lueur sans cercle.
- (26/12, 17 h) `reveil.js` : le réveil a un seul corps relié (dos, buste, épaules, coudes, poignets) ; le buste couvre le bord de la table puis repasse derrière.
- `mains.js` v2 : mains en grands plans ombre/lumière, sans cerne ni ride, comme le visage. RÈGLE : tout gros plan d'Oriane suit le style du visage.
- `craquerFilm` : lueur en voile, plus de cercles pleins. `/tmp/films.py` déroule tous les films et signale les erreurs.

## 26/12 soir — retour de partie de Rémy, tout repris
- La source est maintenant **index.html directement** (plus de reconstruction depuis f1..f4). Correctifs de ce soir : w/g/g1..g8.py (lib.py : r, bloc, oter). Robots sauvegardés dans w/robot (plan5.js = plans à jour).
- RÈGLES : polygones, jamais de cercles (disc plafonné à 11 côtés, voile/lueur/halo à facettes) ; phare électrique : ampoule grillée, l'ampoule neuve remplace le bidon partout ; plus d'allumettes, la flamme se prend à un poêle ou à S.torches=[[x,y]] ; caisses : marcher = pousser, haut = grimper.
- Nouveau tableau 'torche' (2.2) ; 28 tableaux. suivant('nom') et S.vers pour aller à un tableau par son nom ; P.de = d'où elle vient.
- Plaine : masse d'eau sur grille (plaine.js), VOL, PERTE, ELAN règlent volume, distance de perte, vitesse.

## 26/12 20 h 30 — Rémy : « on a mal programmé le jeu » ; il veut garder l'ambiance et refaire le fond
- Son avis demandé, rien changé dans le jeu (toujours 25b610e). J'ai fait un banc d'essai : w/banc/moteur.js + page.html (asm.py -> index.html), artifact « Banc d'essai de l'eau ».
- Moteur unique : eau = particules cachées (Clavet) + champ + marching squares -> polygone ; corps rigides XPBD ; Archimède d'après la surface ; lumière = force ; décor = polygones + distance signée ; lanterne = bulle d'air de ~7 s puis s'éteint.
- Constat dans le jeu : 28 tableaux, 8 modules avec leur propre eau (FIXE/bateau, PLAINE, FOSSE, ALGUES, BALEINE, FLOTTE, MAREE, TOUR) + S.eaux ; 5.2 : le blocage à x=206 existe TOUJOURS (P.x>206 -> 206), masqué par les guetteurs.
- Pistes proposées : rotoscopie d'après ses vidéos/photos (npm @mediapipe/pose et hands marchent dans chromium, /tmp/roto/t.py) ; reconstruire d'abord niveaux 1-2 ; enchaînements visibles entre tableaux ; 4.4 = lanterne posée sur la caisse flottante.
- Ses remarques à traiter : mains trop grandes / bizarres (ciré, boîte, bâton, lampe) ; elle ramasse le bâton par terre ; lever la lanterne jusqu'à la flamme de la torche ; manivelle : animation et bon côté ; 2.4 et 4.1 arrivent sans transition ; triangles moches en 2.4 ; caisse 3.1, Oriane devant la cale en descendant ; 4.4 ; 5.2 bloqué.

## 26/12 20 h 45 — Rémy : d'abord la technique, et d'abord DISCUTER de tous les cas (ne rien construire avant)
- Caisses qui rebondissent trop : corps rigides du banc remplacés par Planck 1.4.2 (Box2D JS, MIT, w/banc/planck.min.js, artifact 90ce2ea0-15f1-4689-bbf7-81d5d5c3205e). Échelle 10 px = 1 m, densité 1 = eau. Rebond < 1 px, posées à 0°. Test : /tmp/rebond2.js.
- Essais hors écran (/tmp/pl/t2.js) : corde de 20 maillons (densité 20, 4 sous-pas) avec 3 charges de densité 1,8 : 98,5 % de sa longueur, 0,11 ms/image ; treuil : la corde s'enroule et monte la charge. Avec maillons légers ou 1 sous-pas : explose.
- Il veut : vraie physique (caisses, cordes, plusieurs objets sur une corde, corde qui s'enroule), vrai personnage qui réagit aux terrains, voir les mains de cinématique.
- Liste des cas envoyée en réponse ; attendre ses choix (attacher où ?, chutes, objets perdus, contrôle ou poupée).

## 26/12 soir — BANC D'ESSAI DE NUIT (w/banc2, artifact 90ce2ea0-15f1-4689-bbf7-81d5d5c3205e, remplace le banc de l'eau)
- Choix de Rémy : 1 attacher aux anneaux/poutres/objets : oui ; 2 chutes (plie, roule, meurt ; caisse = assommée) : ok ; 3 le bois flotte donc jamais bloqué : oui ; 4 Oriane pilotée, corps qui réagit : « le mieux ». A aimé les 5 idées (ombre retient l'eau, mouette mange crabe, tout pèse, miroirs, ciré qui prend le vent). Le crabe entre dans le SAC À DOS. Mouette pas toujours là : appelée par la lanterne levée. IL ÉCRIRA LUI-MÊME le scénario et les tableaux ensuite.
- Fichiers : monde.js (moteur), oriane.js (contrôle + pose), corps.js (dessin d'elle), betes.js (crabe, mouette), salles.js (données), rendu.js, mains.js (mains 3D en aplats), jeu.js (touches, boutons, sons), page.html. `out/` = ce qui est en ligne.
- Moteur : objets Planck ; cordes maison = nœuds légers résolus d'un bloc (tridiagonal), contact = glissement tangent, tension exacte ; treuil/bobine = longueur variable (devider) ; eau qui dort (VEILLE), VOIT = ombre ; lanterne = bulle de 21 px dans la main.
- Tests : node /tmp/robot2.js (secoue chaque salle), python3 /tmp/jouer.py salle "[(n,'touches',js)]" pas sortie zoom ; copies dans w/robot2.
- Mesures (CPU ralenti x4) : terrains ~1+4 ms, cordes ~4+5, eau ~9+5 (pointes 18). Le jeu et le dépôt n'ont pas été touchés.
- À faire ensuite : ses retours ; porter le moteur dans le jeu ; idées non faites : corde qui s'enroule autour d'une caisse qu'on fait tourner, monter à deux sur la bascule, sons vérifiés à l'oreille.

## Banc, soir du 26/12 (retour de 21:29 et 21:33)
- Tunnel : accroupie tant qu'un plafond < 34 à x±5 (±9 si déjà accroupie). Montée : pas plus lent, jambe arrière tendue (P.hs, sondes de pied).
- Cordes : nœuds MN=.06, mou par travée entre attaches, impulsions seulement en traction ; dessin en ruban torsadé. Tests /tmp/r1.js, r3.js.
- Eau : `surveiller` réveille les grains isolés, films rampent à LOINT=175 ; `combler()` remplit derrière les objets immergés (plus de vide).
- Mains (mains.js) : squelette 3D caché, dessin À PLAT (aplat + un pan d'ombre, contour seulement là où un doigt passe sur la main), doigts −20 %. Plus de rotation au doigt.
- Lanterne à la ceinture (P.ceint, P.hanche) quand les deux mains sont prises : echelle, barre, corde.
- Échelles : modes 'echelle' (sc.echelles {x,y0,y1,s=côté du mur}) et 'barre' (sc.barres {x0,x1,y,liens}), barreau 6,5 px. Dessin de profil.
- Crabe : poteaux, poutres, échelles, barres, anneaux, poulies = chemins ; tap 26 px au doigt ; il sort du sac sur la corde ; losange = cible, bulle barrée = pas de chemin. /tmp/e2.js : les 9 cordes sont atteignables et coupées.
- ennemis.js : Puces (fuient la lumière, ombre des caisses, collent dans le noir, noyées, mangées par la mouette), Guetteur (vers la lumière, éteint la lanterne en 1,3 s, trébuche sur corde tendue, s'ouvre dans l'eau), GrosCrabe (charge, ébloui/repoussé par la lanterne, assommé par une masse, calmé 6 s par le petit crabe). Tests /tmp/e1.js, e3.js.
- Salles : 0 terrains, 1 caisses, 2 cordes, 3 échelles, 4 ennemis, 5 eau.
- Banc en ligne : version 1798318590-f1f1 (11 fichiers, ennemis.js en plus).

## Banc, 26/12 22:11 (crabe mené, eau vivante, miroirs, fleur)
- RÈGLE DE RÉMY : on ne tue rien, on transforme. Puces : flottent et rament ; la mouette les fait fuir. Guetteur → fleur haute praticable (ennemis.js `fleurir`, `pousser`, `corolle`) : plateau cinématique 50 px, monte vers toute lumière au-dessus d'elle (max 88 px au-dessus du niveau), redescend dans le noir.
- Crabe : `m.crabe.mener(1/0)`, `c.J` = touches ; suit la surface, `branche()` va seul au poteau/corde à moins de 38 px, haut sans rien = saut, action = couper / sac. Bouton « Crabe » du pavé, touche C. Oriane attend accroupie (P.attend). Caméra zoom .70.
- Lampe : s'éteint sous le niveau de repos (`m.lit(x)`) en .28 s, vapeur ; hors de son lit l'eau tourne autour du verre. À la nage : lanterne à la ceinture.
- Eau : `m.vague(x)` = houle + rides 1D (H/HV, `m.onde(x,v)`), appliquée à la peau (contours) et à `niveau` (les flotteurs bougent) ; l'attraction respire ; poches d'air fermées supprimées.
- Miroirs : `refleter`/`rayonner` ; toujours la lune (LUNE), + flamme à moins de 100 px ; une seule face ; ricochet sur 3 miroirs. Mode Oriane 'miroir' (←/→).
- Barre : accroche par croisement des mains, ressort q.ey, balancier q.bal/q.bv, jambes q.jb ; bras tendus avant (P.tends). Lâcher : `detacher(vx,vy,om)` garde inclinaison (P.tourne) et élan.
- Main « noue la corde » retirée ; ampoule : ordre explicite f.ord (doigts 0, verre 1, pouce 2). Le geste de nouer existe toujours dans la salle des cordes.
- Tests : /tmp/c1.js (crabe), f1.js (fleur), f2.js (deux miroirs).

## Banc, 26/12 22:30–23:30 (guetteur doux, eau lente)
- Guetteur : PAS MÉCHANT, suit la lumière bêtement, n'éteint plus la lanterne (se penche, tend un bras `g.tend`). Métamorphose continue `g.fleur` 0→1 en 3,6 s : `ruban()` + `mel()` fondent bras→pétales, jambes→racines, cou→tige, œil inchangé ; le plateau cinématique naît à .5 (`porter`).
- Mains : une ombre en croissant par doigt, rien sur les doigts repliés ; anse reliée par deux oreilles de laiton.
- Oriane : `plafond` ignore ce qui est derrière un mur ; `P.loin/P.mur` : arrêt à 8 px, main sur la paroi. Gué : hystérésis `P.gue/P.gk`. Nage : arrêt à 11 px de la paroi.
- Crabe : poteaux à deux faces (p:1, nx ±1), pas de nœud à moins de 5,5 px du sol, `proches()` (grille), angle `c.th`, pattes plantées `c.pattes`/`tenir`.
- Eau (agent, rapport complet : /home/claude/w/eau/RAPPORT.md, mesures : /home/claude/w/eau/outils/eau.js) : `eprendre`/`m.lueurs`, réglages PORTE=.65 (en main), VIF, EPRIS=1.1 s, OUBLI, MAREE. `rentrer` : l'eau transvasée retourne à son lit (à couper pour une énigme de transvasement).
- Ajout après l'agent : `portance(b)`, 5 sondes sous les coques larges (plus de radeau perché au-dessus du vide).
- Restes : crochet 700 ne monte l'eau que de 8 px ; radeau sous crochet +9 px (son ombre retient l'eau).

## Banc, 27/12 matin (« bloqué à l'entrée de l'eau », miroir lent, pas de mémoire)
- RÉMY : l'eau N'A PAS DE MÉMOIRE, elle ne revient pas d'où elle était. `rentrer`/`LIT` supprimés. `niveler()` calcule le niveau calme à partir de l'eau présente (NIVC, AIRE=13.3, `m.lit(x)` null si sec). Films minces : `couler()` les fait ruisseler vers le creux le plus proche (COUL).
- Entrée dans l'eau : enjambe un bord bas en tombant ; garde l'élan au changement de pente ; nage 76 px/s (48 avant) ; se hisse seule si elle nage droit sur un bord à portée ; radeau plus près de la berge (x 338).
- Miroir : `q.va` jusqu'à 1,9 rad/s, petit coup = visée fine ; eau éprise d'une tache de lune en .45 s.
- Oriane dans l'eau : `mouiller()` (rendu.js) teinte sa silhouette hors écran, plus de rectangle.
- Débit affiché sous les outils (#debit) ; finesse du dessin réduite seule si < 48 images/s et si ça aide.
- Elle n'essore plus son ciré tant qu'elle est dans l'eau (la lanterne plongeait et s'éteignait).

## Banc, 27/12 matin 2 (« n'es-tu pas capable d'écrire une vraie simulation d'eau », planche longue, paroi trop haute)
- **eau.js REMPLACE les grains** : Saint-Venant par colonnes de 3 px (cases sol/plafond, passages seuil/linteau), 4 sous-pas par image, couplés aux objets (`eau.avant/sous/apres` dans m.pas). Au repos : plat à 0,1 px en 8–10 s ; volume conservé ; vases communicants sous un plafond (test v1.js). Coût divisé par ~3.
- Objets : `placer()` note la tranche occupée par colonne, `surface(k)` résout le niveau (PLACE=.6 : le reste passe derrière). NE PAS lisser ni retarder ce couplage : toutes les versions avec retard entraient en oscillation.
- Lumière : `maree()` = PHI en pixels de levée (main 13, fixe 50, torche 20, tache 92 avec retour (1-z/80)) ; ATTIRE=2 centre les radeaux sur la bosse ; ce qui flotte ne fait plus d'ombre à l'eau.
- Gouttes : `goutte/gerbe/voler`, volume compté, dessin en aplats clairs sans contour (l.goutte).
- Oriane pesait près du DOUBLE sur les objets mobiles (colle=-6 par image) : corrigé (-.4). `m.aplomb` : sur ce qui flotte, 82 % de son poids passe au centre. `P.an` : à l'arrêt elle garde sa place sur la planche.
- Grimper (règle répondue à Rémy) : marche < 9 px toute seule ; sinon HAUT ; en l'air elle attrape si haut ou si elle a sauté (P.saute), jamais plus de 54 px au-dessus de son dernier sol (P.ysol) ; en nageant, seule si le bord est à < 12 px de l'eau.
- Énigmes vérifiées : miroirs → l'eau monte de ~30 px → elle nage et se hisse (salle 5, droite) ; lanterne posée sur le radeau contre le mur → +23 px → corniche 108 accessible.

## 27/12 09:36 — RÉMY : « Ne code rien ». On DISCUTE d'abord, atelier par atelier, dans le banc. Ne pas coder avant son feu vert.
- Travail en cours dans banc2/, NON mis en ligne : lumiere.js (brins, eau traversée), aimantation douce, dégradés lisses, treuil réparé, entrée lente. Mains WebGL : pas commencées. Dos qui disparaît au réveil (jeu) : pas fait.
- Ateliers proposés : 1 physique, 2 relief+mouvement, 3 objets, 4 eau+lumière, 5 vent, 6 vues+mains. Garder les polygones, alterner les vues.
- LANCER (validé 09:44) : garder action = elle arme, plus on attend plus c'est loin, relâcher = ça part, appui court = pose doucement. Quatre temps (arme derrière l'épaule, avance, lâche au-dessus de la tête, suit). Léger par-dessus l'épaule à une main ; moyen en balancier bras bas ; lourd à deux mains avec les jambes. L'objet part avec la vitesse réelle de la main. Règle générale : coude jamais bloqué, mouvement bassin → épaule → main.
- En attente : lumière en facettes nombreuses et peu contrastées (ma préférence) ou dégradé lisse.
- 09:56 VALIDÉ par Rémy : MONTER (genou : pied + main sur la cuisse, sans arrêt ; taille/poitrine : mains à plat, bras tendus, genou ; au-dessus de la tête : saute, attrape, RESTE SUSPENDUE, haut = se hisse, bas = lâche, suit le bord s'il bouge). POUSSER (léger une main ; moyen deux mains coudes pliés ; lourd épaule, départ retenu puis à-coups ; trop lourd pieds qui dérapent, souffle). TIRER (assise dans le vide, talons plantés). LANTERNE : accrochée à la ceinture d'un geste visible pour les gestes à deux mains, puis reprise ; la lumière descend à la hanche.
- Proposé ensuite : descendre/tomber/marcher en pente, une salle « Les gestes », puis demander le feu vert pour coder cet atelier seul.

## 27/12 ~10:20 — ATELIER « LES GESTES » (salle 6, affichée en premier) EN LIGNE
- gestes.js : poses clés + courbes (`suite`), LANCERS (leger/moyen/lourd), clesHisse(H,'pend'|'saut'|''), resistance(). oriane.js : modes pend, souffle ; P.arme/P.lance/P.porte ; saisir/coin/bord ; aPic (bas au bord) ; P.dur classe d'effort ; ressort des mains libres P.mm ; coude jamais bloqué.
- « menu » : petits objets (<=12,5 px) ne touchent pas Oriane (sinon elle volait dessus). Pas d'appui sur ce qui vole. Grimper annule tout geste en cours.
- jeu.js : Ralenti ×1/4, Pause, Image suivante.
- RÉMY (10:00) : enchaîner sur L'EAU + lumière dès que les gestes sont en ligne ; il teste les gestes pendant ce temps. Travail prêt dans /home/claude/w/cote_eau_lumiere (lumiere.js, eau.js, rendu.js, monde.js partie miroirs, salles : corniche 121 + torche 92 + miroir y70).

## 27/12 ~10:45 — EAU + LUMIÈRE en ligne
- lumiere.js : miroir = nappe de 7 brins, l'eau boit la lumière (Beer, 34 px), m.aimants (force le long du rai), m.posees (taches adoucies). eau.js `maree()` : main 9, fixe 38, torche 11, rai 46 (RX36 RY94), montée lente (.026), eau éclairée plus visqueuse.
- Lumière en FACETTES : 12 polygones emboîtés, pas égaux de clarté (`ANNEAUX`), halo avec ombres vues de 3 points ; nimbe = image en cache par couleur. (Choix par défaut, Rémy n'a pas encore tranché facettes / dégradé.)
- Salle 5 : corniche de droite abaissée (121).
- Reste : mains de près (WebGL/objets réels), dos qui disparaît au réveil (jeu), vent, vues.

## 27/12 — lot 10:18–10:21 (posture, demi-tour, pente glissante, lampe, banc d'eau)
- oriane.js : `penche` (angle de caisse modulo un quart de tour), `vide` (tombe avec ses caisses), montée automatique des bords fixes ≤ 20,5 px (les caisses se poussent), `P.demi` .30 s, pente glissante à quatre pattes, `P.ceint`.
- corps.js : `demiTour` (vrai tour vu de face).
- eau.js : `PRES`, RAIDE, HR=40, `m.vider`, `m.brasser` ; contours : lame qui tombe d'un rebord = nappe à part, pointe d'une colonne effacée, plafond de tunnel dessiné plein au-delà de 55 %.
- salles.js : salle 7 « Le banc d'eau » (`banc:1`), rive droite salle 5 à 128. jeu.js : boutons `#eau`.
- Tests : b4.js (banc d'eau), ch.js (caisses qui tombent), be.py (boutons, navigateur).
- Reste : mains en gros plan = vrais objets ; dos qui disparaît au réveil (jeu) ; vent ; vues ; portage dans le jeu.

## 27/12 — 10:36 (Rémy : « parfait pour l'eau »)
- L'eau est VALIDÉE. Ne plus toucher à eau.js sans demande.
- oriane.js : `faible(b)` (flotteur trop petit pour la porter) → mode `flotte` (elle s'y tient et le pousse) au lieu de boucler hisse/chute ; brasse ; `P.vir` demi-tour dans l'eau ; `P.devant` pousse un radeau sans le traverser ; hisse sur flottant : poids progressif vers le milieu.
- P.esc ne prend plus une pente pour une marche (d'où les à-coups) ; `P.hY` amortit le bassin ; filet anti-saut de pose.
- Emballement caisse/Oriane : vb plafonné, impulsion des pas limitée, caisse au contact ≤ ~95 px/s.
- Tests : fz.py (plantage dans l'eau, rendu réel), py2.js (pyramide), pe.js (à-coups), fl.js, gc.js.

## 27/12 — 10:59 : la lumière n'attire QUE l'eau
- eau.js : ATTIRE supprimé (ce qui flotte glisse au bas de la bosse, demande de Rémy). Attraction plus forte : lanterne tenue 9→18, fixe 38→56, torche 11→16, rai HR 40→62 et RX 40→74, RAIDE .72.
- `BASE` (niveau sans lumière) sert à régler la hauteur sous le verre : sinon ballottement sans fin. Plateau sous la lanterne, plus de creux.
- contours : la nappe suit la voisine ouverte (plus de trait vertical au tunnel). Tests : at2.js (caisse sur la bosse), st.js/st2.js (tremblement).

## 27/12 — 11:07–11:09
- Caisses folles dans l'eau : `b.mou` + `ecarter()` (oriane.js) : objets légers flottants sans contact dur avec elle (pre-solve), écartés en douceur ; debout dessus ils s'enfoncent à plat. Test ba.js : à-coups 227 → 9.
- Attraction encore renforcée : tenue 32, fixe 88, torche 24, rai 92 / RX 96, portée ×1,3, RAIDE .90.
- Lanterne : sonde du sol sous le plafond bas, recul devant un mur (`P.lx`). Test ac.js : 0 image dans la roche. Pas de demi-tour debout quand accroupie.

## 27/12 — 11:22 : coincée dans le 3e bassin
- Règle : une caisse (≥12 px, POIDS=1.9 sur l'eau) porte Oriane, presque à ras ; tonneau/planche/bouée = on s'y accroche. Haut près d'une caisse → flotte puis hisse automatique.
- Sauts : accroche possible en planant (`P.plane` l'interdisait), portée 44→54. Tests b3e.js (sortie du bassin), sa.js (distance de saut).

## 27/12 — 11:39 : RÉÉCRITURE eau + objets (Rémy refuse les rustines)
- Nouveau fichier `nage.js` (`Flots(m,P,o)`), chargé avant oriane.js. Remplace ecarter/faible/flotteur/mode `flotte` (supprimés).
- 4 règles : contact = disques du corps DESSINÉ (choc réciproque), mains posées qui poussent (BRAS 14.5), haut = monter d'un seul geste (caisse remise d'aplomb), caisse/radeau portent, tonneau/planche/bouée s'écartent.
- Caisses lestées (`lester`) : flottent à plat. `sousPied` ignore ce qui ne porte pas.
- Tests : gl.js (ce qui saute à l'écran, poussée à distance, réussite de montée), de.js (stabilité debout).

## 27/12 — 12:01
- rendu.js `eau` : contour UNIQUE (trait LISERE autour de toutes les nappes et gouttes, puis remplissage par-dessus) ; gouttes de la même couleur que l'eau. eau.js contours : lèvre arrondie au bord d'une chute, côtés et marches du fond cachés dans la roche.
- nage.js : « haut » ramène à la surface, pas au-dessus ; objets légers glissent de côté si elle remonte dessous ; `toit()` : sous caisse/radeau elle reste dessous et glisse vers le bord proche. rebord ignore les ronds (tonneau). Test tp.js.

## 27/12 — 12:03 : l'eau en réserve
- Nouveau `reserves.js` (`Reserves(m,sc)`, après eau.js) : `vantaux` (porte d'écluse, `LEVE`/`FERMES` dans eau.js), `robinets` (Torricelli : `eau.charge`/`eau.puiser`), ballons `k:'ballon'` (`m.crever`, attirés par la lumière). Volume total conservé (re.js).
- Salle 8 « Les réserves » ; bouton « + Ballon d'eau ». Cuves = polygones de `rocs` avec `.fer=1`. `eaux:[x0,y0,x1,y1,1]` = sans marge.
- `P.veut` : « haut » appuyé trop tôt compte encore .7 s. Tests cr.js, re.js, mo.js, la.js.

## 27/12 — 12:38 (« bcp mieux, tout ce que tu peux améliorer fais-le »)
- Mode `tonneau` (oriane.js) : debout sur un rond (r≥8, pas ballon, pas flottant) elle le fait rouler ; haut saute, bas descend, bute = tombe.
- Cuve : fond en pente de 5 px vers le tuyau, puisage jusqu'au film. Ballons : masse + embruns + lambeaux de peau (`e.peau`), `jaillir`, gouttelettes sans contour.
- Vue qui descend jusqu'aux pieds. Filet anti-saut étendu (corde, tonneau, pendant un fondu), fin de roulade, `pend` lâche si le support se dérobe. Tests gt.js (à-coups tous tableaux), tour.py (planches), to.js, vi.js.

## 28/12 — Le laboratoire d'eau (sans personnage)
- labo.js : 11 bassins `seul:1`, `Personne(m)` remplace Oriane (P.absent) ; `m.fanaux` = lanternes de banc (src = elles-mêmes) ; `sc.source/plein`.
- eau.js : RAT ne compte plus la pression (tunnels 5× trop lents) ; l'élan ne passe plus sous une chute ; lester ici (long → à plat) ; frottement au plafond des tunnels.
- maree() : chaque lampe plafonne sous son verre (`doux`), parts combinées 1-Π(1-h/112), plafond croisé ; visibilité INDÉPENDANTE du niveau du moment (sinon tremblement) ; film (<1 px) = sec, prend le BASE du voisin ; COUV : rien ne se transmet sous un plafond.
- rais : `m.aimants` porte sa source ; deux miroirs s'ajoutent. Dessin : nappe = polygones tendus entre les brins.
- monde.js : frein quadratique de l'eau (un bouchon ne jaillit plus).
- rendu.js : `feux` (toutes les lumières), `clair(x,y)`, `eclairer(b)` avec r.jour 0-4 ; liseré seulement au contact de l'air (l.haut, coupures l[i][2]).

## 28/12 10:45 — Mouvements
- oriane.js : `fondre()` = seule règle d'enchaînement (écart de pose mis de côté et amorti ; plus de fondu/avant) ; `P.appel` (genoux avant saut), SAUT par poids, `amortir(k)`/P.am (réceptions, plus de roulade), `P.tampon`, bond tardif <.10 s ; `P.tenue` : debout sur un objet posé = solidaire (contact coupé, poids par m.poids) ; ramper ; ramasser exige P.bas ; corde : d+haut = saut (P.lc/lcT évite de la reprendre) ; fil seulement au-dessus du vide.
- monde.js : `noue` : deux objets d'une même corde ne se cognent pas (sinon explosion).
- nage.js : ce qui pend (c.ten > 30 % du poids) est `mou` ; poussée de brasse limitée en force.
- robot3.js : PREMIER argument = nombre d'images (2600), second = salles.

## 28/12 11:30 — Contenants, pluie, vent, halos
- reserves.js `contenant(b)` pour tout corps `creux:1` (V, cap, pe ballottement ; m.contenu(b) = polygone d'eau) ; compté dans eau.volume().
- eau.js : COUV = état réel (YL) + passages pleins interpolés (`CH`), raide 1.30 sous plafond ; `pluie()` (m.pluie 0..1, m.gouttesPluie), vent en rafales.
- rendu.js : HALO[1..7], r.halo ; oriane.js : P.vers, P.trempe (seau).
- mains_neuves/aplat.js : moteur WebGL2 « volume montré à plat » (3 tons, ombre portée, traits d'identité) ; es.py = capture.

## 28/12 10:52 — Doriane en volume (version en ligne 1798451476-5cfb)
- Sources : mains_neuves/{aplat,mains,gestes3,doriane}.js ; banc2/mains.js = mains + gestes3 + doriane concaténés (toujours modifier dans mains_neuves puis recoller).
- DOR.corps(pose 2D du jeu) → formes ; dorianeVolume(P,angle,z,L) la dessine dans le jeu (R0.volume, R0.angle) ; `recul` = sous un tissu ; draper() pose le ciré sur les cuisses.
- Onglet « Doriane et ses mains » : 3 vues + 7 gestes, on tourne au doigt.
### Reste à faire
Banc en parcours (toutes les situations) ; digue / tas de pierres destructibles ; courant, roue à aubes, siphon, goutte à goutte, poche d'air ; cinématiques avec le modèle ; port dans le jeu.

## 28/12 11:20 — le passage sous les piliers (« ça glitche quand ça franchit »)
- eau.js couler() : `elan(i,e)` = à la bouche d'un tunnel plein c'est le débit qui se transmet, pas la vitesse ; `BOUCHE` = perte d'élan à l'entrée/sortie ; une eau qui avance sur du sec garde sa vitesse ; GA/DR = la voisine la plus basse.
- contours() : `linteau(i)` coupe net au mur ; sous un même plafond la surface s'en détache sans marche ; bulles < 9 colonnes ignorées ; `front` arrondit le nez, `nez(j)` fait glisser le bout.
- Reste : dans « Rupture de barrage », la caisse décolle encore d'environ 50 px au-dessus de l'eau (100 avant).
- Copie : /tmp/av41

## 28/12 11:30 — rebond adouci, halo « Paliers doux »
- eau.js : RAIDE .5 / ECROULE .22 : au-delà d'une pente, le haut s'écroule sur le bas (flux conservatif, en charge = Y+PHI, donc sans effet sur la bosse de lumière). La caisse de « Rupture de barrage » ne décolle plus que de 28 px.
- rendu.js HALO[8] + r.net (0 = fondu, 1 = trois paliers, .35 par défaut), glissière #net visible seulement avec ce halo.
- Copie : /tmp/av42

## 28/12 11:50 — Doriane : on garde celle de l'intro (demande de Rémy)
- Le modèle 3D calculé (doriane.js, « Doriane en volume », « Angle ») ne lui plaît pas : retiré du banc. Sources gardées dans mains_neuves/doriane.js, plus assemblées.
- portrait.js : PORTRAIT(g,{x,y,s,tete,corps,lever,pencher,yeux,reg,sourcils,tenue:'chemise'|'cire',chapeau}) = le dessin de `tete()`/`visage()` du jeu, chaque point a une profondeur. De face : identique. Beau jusqu'à ±.85 rad ; au-delà il faut un vrai profil.
- mains.js = mains.js + gestes3.js (sans doriane.js). GESTES : entrée `dessin(g,t,w,h,rot)` possible.
- Copie : /tmp/av43

## 28/12 12:10 — tout à l'écran, mains taillées, glissière taillé/rond
- page.html : grille plein écran (onglets, vue, barre, pad, tiroir), jamais de défilement de page. SUITE = toutes les situations à la file ; aller(k) ; ◀ ▶, N/P/R. −1/+1 : film des 90 dernières images (`film`, `recul`).
- TAILLE (-1..1, portrait.js) : arrondir() casse les angles, gardes() enlève des points (choix sur le dessin de face, symétrique). Dans les salles, RONDE=1 pendant dessineOriane (côté rond seulement).
- mains_neuves/mains.js refait : prismes par phalange (PANS_MAIN 4/6/8/12 selon TAILLE), PAUME, PLIS, ongles, plis des jointures. L'ancienne peau lisse : mains_lisses.js. Le pouce s'écarte vers ECART s'il touche d'emblée. pen.js mesure l'enfoncement (< .05 partout).
- portrait.js : nez en arête + côté + dessous ; ordre cheveux du dos, cou, corps, tête, col, natte.
- aplat.js : contour d'encre (o.bord).
- Copie : /tmp/av44

## 28/12 12:20 — liseré selon la profondeur
- eau.js : l[i][3] = profondeur lissée ; rendu.js : le trait est un ruban (Path2D `ruban`), largeur LISERE*cl(prof/9,.16,1). Pluie poussée dans la roche ou sur le haut des murs : perdue.
- Copie : /tmp/av45

## 28/12 12:40 — nez, cou, ombre des mains
- portrait.js : le nez change de côté vite (G0, entre -.04 et -.20) ; teinte 16 = ombre dans l'ombre (dessous du nez, menton sur le cou) ; mèches collées à la mâchoire (J1) ; natte entre T et B ; bas du cou redessiné dans l'encolure.
- mains.js : plus de `dur` sur la peau ni la manche (l'ombre glisse) ; ongles plus petits, teinte proche ; un seul pli de jointure ; plis de paume posés sur la surface.
- po3.py "[angles]" n : planche de portraits. Copie : /tmp/av46

## 28/12 13:00 — nez rigide, ombre claire, pouce
- portrait.js : le nez est une pyramide FIXE (N0, NP, AG, AD, NB) : ne jamais faire dépendre ses points de l'angle. Un flanc n'est peint que s'il nous fait face. Peau : 13 lumière, 16 #cb9077 côté sombre, 17 flanc du nez, 18 sous le nez/menton. Rémy trouvait l'ombre de l'intro (#aa6655) trop sombre.
- mains.js : POUCE l [3.7,2.45,1.85] ; voile de peau pouce-index (recule devant l'objet) ; ombre #c58a71.
- Copie : /tmp/av47

## 28/12 13:20 — plantage au demi-tour
- `hull` était défini dans l'ancien mains.js ; remis dans corps.js. boucle() demande l'image suivante d'abord, et toute erreur s'affiche en haut à droite.
- AVANT CHAQUE MISE EN LIGNE : eslint no-undef sur tout concaténé (/tmp/lint) et `python3 jd.py 900` (joue ET dessine). robot3 ne dessine pas.
- Copie : /tmp/av48

## 28/12 13:50 — débordement, caisse trempée, halo 9, front, main d'après photo
- eau.js contours() : au-dessus d'un fond qui se dérobe, parabole (vitesse du bord) au lieu d'une marche ; bouts `vz/va` qui plongent si épais ; contour des gouttes lissé ; paquets de chute alignés sur la surface.
- rendu.js : noyer(b,c,al) teinte ce qui trempe avec le contour de l'eau (plus de colonnes). Trait : cl((prof-.4)/3,.16,1). HALO[9] facettes douces, r.net partagé avec 8.
- portrait.js : CRANE entoure VISAGE (épaisseur constante) ; la racine s'écarte progressivement.
- mains.js : proportions relevées sur la photo de Rémy (25 px/unité) ; sup.py superpose la main et la photo.
- Copie : /tmp/av51
## 28/12 après-midi (message 171)
- nage.js règle 5 « Passer » : gene()/passer()/P.passe — haut fait passer derrière elle ce qui la sépare d'une caisse portante (74 px). Test ton.js 32/32, reel.js = sa capture.
- corps.js : COU=10.7, cou dessiné (mâchoire → foulard, ombre du menton) ; suroît du demi-tour à la même hauteur que de profil.
- mains : un doigt part toujours libre ; 5e valeur de doigts = angle vers lequel il se rapproche (petit doigt/ampoule) ; ongle projeté sur la peau (pose) ; anse élargie. Test pen2.js (deux sens, décor compris) <= .05.
- rendu.js : halo 9 / net .33 par défaut ; FLAMME = 4 points → pénombre ; DOUCE/QUEUE ; patron() même grain sur roche et eau ; clarté peinte au tiers ; ombres gardées d'une image à l'autre ; lune 22 côtés + croissant.
- jeu.js : réglages halo/net/jour/taille gardés (localStorage 'banc-nuit').
## 28/12 après-midi — RÉÉCRITURE DE DORIANE (demandée : « oui tu recodes »)
- oriane.js + nage.js → doriane/ (doriane, outils, corps_physique, appuis, contact_eau, objets, actions, mouvements + mouvements/*.js, postures, transition, poupee). P.mode + P.etat = un seul mouvement en cours. D = ce que les fichiers partagent.
- Méthode : or.js/orp.sh enregistrent chaque image (201 parties, 140 000 images) ; la réécriture était identique au bit près AVANT de passer aux forces. Garder ce filet : orp.sh <dossier de réf> ecrire, puis orp.sh /home/claude/w/banc2 compare.
- Ensuite : D.forcer(q,vx,vy,force,dt) remplace les vitesses imposées aux objets (pousser 260 N, brasse 24, traction 140, tonneau 45). freinerLesCaisses supprimé.
- Bug réel trouvé : planche usée qui cède = masse 0 → NaN → plantage. Réglé dans monde.js.
- Tout le code (sauf planck) passé à prettier (.prettierrc, largeur 130). mains_neuves aussi.
- Dessin : dessous du menton, flanc clair du nez (ton 19), peau entre les doigts (F.N = normales données), paume arrondie au bout.
- h.js = h2.js : harnais qui lit l'ordre des fichiers dans page.html.
## 28/12 15h — retours après la réécriture
- Portrait : ARETE (plan de côté tempe→mâchoire, tons 20/21), orbites 22/23, ombre des cheveux, mèches devant les tempes, pans de chevelure 24. « On dirait un masque » → réglé.
- Entrée dans l'eau : chute à l'allure de la marche, eau qui freine, bottes dans les disques de contact, P.plonge (ne reste dessous que si bas), nage ALLURE 46 (76 avant).
- « tombée dans le décor » : pend sur une caisse qui baisse ; hisse contre un mur. Règle : accroche + dist<1.5 → lâche (garder) ; D.degager ; D.tenirPrise (prise lâchée si l'objet part). Test r2.js.
- plafond ignore ce qui est mou ; retouche ecarter().
- Crabe : tient(n) filtre les places prises ; chemin() réécrit = au plus près atteignable, du même côté du mur, sol préféré ; subir() = poussé par les caisses. Tests cra.js, cr2.js, cr3.js.
## 28/12 15h45
- Accroupie sur l'algue : P.agrippe → c.prise (adhérence) ; epouserLaPente(z,k). Test alg.js.
- Plongée : P.pique (bascule progressive), P.libre (place sous elle), tête en bas à la verticale, se redresse près du fond.
- PORTEE = 66 px : bord le plus haut qu'elle attrape (avant 56). Test haut.js. À savoir pour dessiner les tableaux.
- Miroir : les rais partent du verre (lumiere.js) ; verres() repeints après rais().
- Portrait : plus de bande d'ombre sur le front, plus de mèches ; ARETE suit le contour (joues pleines : « lui creuse les joues ») ; le plan du côté qui s'éloigne disparaît. Cou = une seule enveloppe mâchoire→col, ombre du menton découpée dedans.
- Main ouverte : Rmanche, la manche ne tourne plus avec le poignet.

## 28/12 15:55 — vraie tête en 3D
- banc2/tete.js = tete/donnees.js (fait par tete/dessin.py) + tete/tete_src.js. TETE(g,o,partie). Points (x,y) = ceux de l'intro, z relevés sur MakeHuman hm08 (CC0) par essai.py → maille.py (/tmp/m.pkl) → dessin.py. Couleurs peintes par pan (A clair, B sombre), seule l'ombre portée (menton, chapeau) est calculée.
- Rémy adore le visage d'origine : DE FACE, IL DOIT RESTER INDISCERNABLE. Les essais éclairés (tons calculés) lui faisaient peur. tete/cmp.sh = planche ancien/nouveau.
- aplat.js : `ciel` (2e lumière : ce qu'il ne voit pas est à l'ombre), `decal`, `chair` (pas de trait sur la peau), `sansOmbre`.
- portrait.js ne garde que le corps ; l'ancien dans tete/portrait_2d.js.
- Version en ligne : voir get_artifact.

## 28/12 16:20 — ce qui casse, le vent, les roues
- maconnerie.js : sc.murs {x0,y0,x1,y1,rangs,cols,mat,joint}. Une règle : force (eau + chocs + poids) / tenue du joint. FATIGUE .55 (s'use, suinte), RUPTURE 1.7 (part d'un coup). desceller(b), gratter(b,k), blocEn(x,y), heurter(b,jx,jy). Ce qui n'est plus relié à la roche tombe. eau.barrer() change sol/plafond des colonnes : le trou le plus bas, sinon le dessus du mur.
- Pierres entassées : eau.js FILTRE (l'eau s'infiltre, un tas la retient ; pierre seule : rien).
- vent.js : sc.ventilateurs {x,y,dir,r,V,P,pied,prise,roue,gain,arret}. m.ventEn(x,y), m.ventSur (corps), m.brise (dessin). Jet en brins arrêtés par le premier obstacle. Le ciré : vy → 58 + vent*9, donc elle plane là où l'air monte à la même vitesse. P.vent, P.brise.
- rouages.js : sc.roues {x,y,r,n,porte}, sc.courants {de,a,q,v}. Pales dans le courant, gouttes qui tombent (élan puis poids).
- Salles : « Ce qui casse », « Le vent et les roues » (index 9, 10). Labo : La digue, Entre les pierres, Le ventilateur, La roue dans le courant, La roue sous la chute.
- Anciennes salles identiques image par image (orp.sh compare 260 contre /tmp/av60).
- Cheveux : devant les oreilles, couvrent l'arrière des joues (demande de Rémy).
- robot2/ : sc.py (planche de vues entières), di/di2 (digue), br/br2 (salle cassable), ve (vent), ro (roues), fi2 (éboulis), tv.py (toutes les vues de la page).
- Pas vérifié : le toucher, le son des nouveaux objets, la fluidité sur sa machine.

## 28/12 16:25 — tour de cou en volume, essais de coiffure
- portrait.js : le corps à plat d'abord, puis TETE(g,o) en une seule passe : tête, cheveux, natte, col ou tour de cou. Le buste y est une forme « vide » (aplat.js, option `vide`) : elle cache sans se voir.
- contourner() : cheveux et natte font le tour de ce qu'elle porte au cou.
- o.coiffure : rien (la sienne) · 'meches' · 'courts'. ESSAIS SEULEMENT (Rémy, 16:19) : la coiffure de Doriane ne change pas tant qu'il n'a pas choisi.
- robot2/vm.py sortie "vue" "vue"… : captures de la vraie page (WebGL).

## 28/12 16:50 — coiffures (message « C est assez moche les mèches fais plusieurs coiffures… sensible au vent »)
- Nouveau fichier `banc2/coiffures.js` (= `tete/coiffures_src.js`, toujours recopier après prettier), chargé avant tete.js. `Coiffures({relief}) → {formes(o,{H,suivre,contourner,Hi}), LISTE}`.
- Six : natte (la sienne, pixels identiques à avant sans vent), carre, garconne, libres, queue, chignon. Essai seulement : la natte reste par défaut.
- Une mèche = lame à arête décalée, pointue aux deux bouts, 2 facettes PEINTES (brinA/creuxA côté clair, brinB/creuxB côté sombre, `eclat`), sans contour (`nu` dans aplat.js : pas d'encre autour, ni sur la chair). `dessus` = ordre d'empilement.
- Mouvement : PBD 1/60 s (rappel, vent en rafales, longueur, courbure PLI, collision tête + relief du visage, SORTIE plafonnée). Sous le suroît, ce qui est au-dessus de y=14 est tenu (`pris`), les touffes disparaissent.
- `detourne` = vrai inverse de `tourne` (yaw ET lever).
- UI : Réglages → boutons `#coiffures` + curseur `#souffle` (−12..12, 4 par défaut), visibles seulement pour les vues `coiffe`.
- Tests : /tmp/cmpd.py (natte = ancienne), /tmp/stab.py et stab2.py (secousses, nan), /tmp/vc.py (captures).
- Reste : vent extrême → une mèche peut traverser le bord du chapeau ; la masse de cheveux derrière la nuque (Longs, natte) ne bouge pas.

## 28/12 17:35 — coincée contre une paroi penchée ; deux coiffures seulement
- Rémy 17:08 : « Les mèches c'est joli mais ça fait pieuvre… Doriane avec sa natte (derrière) et la possibilité d'avoir ses cheveux détachés. Ses mèches s'enfoncent en elle. » → DEUX coiffures : natte dans le dos (défaut), détachés. Les six essais : tete/coiffures_essais.js.
- coiffures.js réécrit : calotte + « étoffe » (colonnes de nœuds cousues entre elles, PBD 1/60). Détachés = calotte d'origine dont le bas est de l'étoffe (vole: 7) + deux PANS devant l'épaule, depuis la raie. `dehors` (tete.js, CORPS = BUSTE) : cote 1 devant l'épaule, -1 derrière, jamais dedans. COIFFURE (global) est dans coiffures.js.
- Dans le jeu aussi : corps.js cheveuxLibres(a,b,c). Boutons Natte / Détachés dans Réglages, partout.
- « Ce qui casse », lac vidé, rebord x 1000-1030 : mur de 62 px penché (recul 20). Elle attrapait le bord mais pendait à la verticale, donc dans la roche, et lâchait. appuis.js : fruit() → e.penche ; rebord() cherche plus loin si elle touche une paroi penchée ; rebord.js ecarterDeLaParoi() : corps, bottes, pose tournent autour des mains. a_pied.js viserUnBord : P.montee, la paroi ne la lance plus vers le haut.
- Tests : robot2/fa.js (hauteur × fruit : tout passe jusqu'à 66 px), coin.js (lac plein), coin2.js (lac vidé), cli.py (planche de la montée), stab3.py (secousses des cheveux). orp : 10 parcours aléatoires sur ~170 divergent (normal, prises de bord changées).

## 28/12 17:45 — « j'adore mais ses cheveux détachés font un peu plat »
- AMPLES (calotte plus large, ondulée), pans à 5 colonnes bombés et ondulés (CHUTE, vague en biais), deux pointes par pan (POINTES).
- Lumière peinte par rang (teinte/eclairer) : deux triangles qui partagent un rang ont la même teinte → la lumière coule en biais le long de la mèche, jamais en travers (sinon damier). JOUR + REBOND (côté sombre). Tons lueurA/B, brinA/B, creuxA/B.
- tasseAmples sous le suroît. corps.js cheveuxLibres : silhouette ondulée, deux rubans de lumière.

## 28/12 17:55 — « Doriane marche toute seule » contre la barricade ; « je ne vois que la tête » en remontant
- Tête seule : ma faute (17:35). monterSurCaisse (nage.js) donne une prise déjà faite (coin:1) → prise() la rendait sans `penche` → NaN dans toute la pose. prise() la complète.
- Marche seule : 1) resterSurLaRoche gardait sa place dès que le sol était à moins de 6 px, donc en l'air (jusqu'à 5 px) → D.portee() (contact réel du moteur, vers le haut). 2) les sondes de haut en bas partaient de l'intérieur du mur de moellons et prenaient le joint entre deux blocs pour une marche → D.dessusDe() refuse un départ dans une chose fixe ; utilisé par sousPied, monterUneMarche, poserLePied.
- Tests : robot2/sante.js (toutes les salles, au hasard : pose cassée / en l'air / marche seule), seule.js, tenu.js, fond.py. À RELANCER après chaque changement de mouvement : jd.py et tv.py ne voient pas les NaN de pose.
- Reste : au bout d'une planche à bascule posée au sol, elle peut trembler d'un pixel quelques secondes.

## 28/12 17:55 — « c est quoi ce truc ? » : le REFLET de l intro, cerné de noir sur les cheveux détachés, faisait barrette. Il ne reste que sur la natte.

## 28/12 18:00–20:00 — quatre agents ont testé le banc ; tout est corrigé à la source (en ligne)
- Outils : essais/BRIEF.md, essais/banc.js, essais/{gestes,decor,eau,page}/ ; `sync2.sh` copie banc2 → essais/v2 ; `SRC=/home/claude/w/essais/v2` pour les scripts.
- Règles nouvelles : `D.place` (ce qu'elle lâche n'est jamais dans la matière ni derrière un mur) · `P.bout.a` (le bout tenu suit la corde coupée, `D.tenirBout`) · `aSesPieds` avant le crabe · `b.porteur` (corde d'un objet porté) · `enButee` (treuil) · gorge de poulie : direction tangente + `tour(i)` (le maillon fait le tour, la tension passe entière) ; la corde PÈSE (2 N par nœud) : en tenir compte pour les contrepoids · `t.bout` (bobine en bout de fil) · couchée dans l'eau = fixture `couche` (`D.solide(1,0,1)`, `P.couchee`) : elle passe les tunnels · `P.portee` (l'élan fait la longueur du saut) · flotteur rond : poussée au centre · `vy` de l'eau bornée à 80 · bois 75 N/m.
- Page : dt en battements entiers ; `fige` (la vue ne bouge pas en pause) ; film = images où un pas a eu lieu ; un doigt à la fois ; blur après souris.
- Portraits : cou dans la chemise, `suroit.dedans`, `facettes` (taillé). Flamme `versNous`.
- À décider avec Rémy : ombre de Doriane ; assommée entre 11 et 14 m de chute.

## 28/12 — LA CHAMBRE DU RÉVEIL (planche Design 8bfb25be-7896-4c3f-b7e6-c6a95c86824c, sources w/chambres/)
- Six propositions ; Rémy a choisi le **4 bis, le hublot de marée haute** (« j'aime bcp »), en plus rond.

## 28/12 19 h — LE FILM D'INTRO (w/film/)
- Demande : refaire la cinématique d'intro et tout le phare jusqu'à la sortie, « beau, planant », ton actuel, aucun bricolage, des tests à chaque tableau.
- Règle : un tableau = fonction du temps (`TABLEAUX.push({nom,duree,dessine(t)})`), sans mémoire. Repère 200 de haut, W variable (`T.W`).
- dessin.js (poly, rond, lumiere=screen…) · ciel.js (HEURES, ciel, houle, mer(relief)) · phare.js · objets.js · profil.js (tête du jeu, générée depuis banc2/corps.js) · chambre.js (HUBLOT, hublot, murs, lit, chambre(o)).
- essais/voir.py k "t,…" sortie colonnes.

## 28/12 20 h — FILM EN LIGNE + OMBRE + CHUTE
- Film : artefact 48957678-b960-4f36-85da-5dab02941c70 (https://claude.ai/artifact/9xrQRFgeBWECH2RPVu6btK), sources w/film (page.html → index.html). 8 tableaux, 141,6 s. `film.js` = enchaînement (fondu par tableau), `lecteur.js` = lecteur (1–8, espace, flèches, Maj+flèche image par image, M, F), `son.js` = tout le son, calculé (niveaux(t), accords, notes).
- Essais : epreuve.py (nombres cassés, même instant = même image, sauts, temps), ecouter.py (bande-son hors ligne + niveaux dB(A) par son), page.py (la vraie page, 3 écrans), voir.py, zoom.py.
- `modele.js` et `visage.js` sont GÉNÉRÉS par construire.sh depuis banc2. Rémy veut que Doriane vienne toujours DU MODÈLE (« ta doriane couché est très bizarre, tu ne te sers pas du modèle ») : corps() accepte `cire: 0` (chemise, bretelles), `couche: 1`, `souffle`, `natte: [[x,y]…]`. tete() : `pend` (la mèche tombe vers le bas), sans chapeau les cheveux partent bas sur le front (« ça lui fait un grand front »). La natte = `tresse(chemin, e0, e1, n)`. Échelle : le corps fait 70 unités de haut, 1,24 px dans la chambre (LIT.ELLE).
- Par la vitre : `sort(ligne, haut, [a,b], dessine)` : ce que la mer cachait sort de l'eau quand elle descend ; le bateau flotte droit puis se couche.
- aplat.js : une facette vue par la tranche est réduite à un point (sinon un pixel parasite cerclé d'encre).
- Banc : `r.ombre` 0/1/2 (réglage « Ombre de Doriane »), `silhouette(P)`, `derriereElle(f,R,peindre)`. L'ombre est seulement dessinée : elle ne retient pas encore l'eau. `CHUTE` : assommée dès 11 m, morte dès 14 m.
- T8 : deDos() est encore dessinée à la main (le modèle n'a pas de vue de dos) ; à faire quand le phare en aura besoin.
- Film, version de 20 h 15 : le temps ne revient jamais en arrière. `heure: [a, b]` par tableau (0 soir, 1 brune, 2 nuit), `heureDuFilm`. Ordre : approche, hublot, chambre, lampe, **vide** (l'eau passe sous la vitre), **reflux** (part de -3,5), yeux, vitre (`sec: 1` : le fond à nu). son.js nomme les tableaux par `cle`.
- À FAIRE ENSUITE : le phare jusqu'à la sortie (scénario 1.1–1.2), avec cette chambre et le modèle en chemise ; il faudra demiTour() et une vue de dos en chemise.

## 28/12 20 h 40 — w/jeu/ : LE FILM + LE NIVEAU DU PHARE (page unique, à faire)
- Film v2 en modules ES dans w/jeu/film (dessin, ciel, phare, objets, chambre, doriane, film, tableaux/). `prendre.sh` copie le moteur de banc2 dans w/jeu/moteur (scripts classiques). Essais : `python3 -m http.server 8123` dans w/jeu, essais/voir.py, zoom.py.
- Demandes de Rémy : PAS D'OMBRE (retirée du banc) ; elle dort sur le côté (couchée sur le dos elle avait l'air morte), tête = TETE 3D des gros plans (`teteSeule`), couverture en facettes (`etoffe`, `ligne`) ; volet rond ; à la vitre : les deux mains de mains.js (`uneMain`, `mainAPlat`) SUR la vitre, pouces vers l'intérieur, reflet du visage bas et clair (0,26 normal + 0,5 screen) ; tresse courte = 0,8 tête (comme les maquettes) ; film ramené à ~1 min 50, passable.
- banc2 : `deDos` (à l'échelle de face, `e.face`), demiTour en chemise, `P.cire`, `P.sac`, `m.usages` (choses d'un niveau), `sc.decor` {derriere, devant, cadrer}, `b.dessin`, `TEINTE`.

## 28/12 21 h — LE PHARE EST JOUABLE, à la suite du film (artifact 48957678, version 1798487844-0636)
- w/jeu : `page.html` + `moteur.txt` → `./construire.sh` → index.html. `jeu.js` (horloge, scènes affiche/film/phare/fin, touches, manette tactile), `son.js` (module : partition FILM par tableau, MOMENTS du phare, BRUITS), `phare/decor.js` (3 étages, carte de lumière multipliée), `phare/niveau.js` (données + événements, `N.pas(I)`, `N.cine`), `phare/tableaux.js` (GALERIE, SORTIE).
- Règles du niveau : boîte vide ; bâton (▼ = se baisser d'abord) → poêle (brûle 18 s) → lanterne ; manette → l'ampoule claque ; galerie x>208 → fusée ; ciré prenable tout de suite ; porte : sans ciré le vent la reprend, ciré sans lumière elle referme, ciré + lanterne allumée elle part (si elle n'a pas vu la fusée, elle la voit du pas de la porte, `seuil`). La cuvette d'eau se dresse vers la flamme : premier signe de la loi.
- Essais (serveur 8123 dans w/jeu) : essais/partie.sh image (partie entière), jeu.py, hasard.py n s, page.py (clavier + téléphones), planche.py (film en vignettes, NaN, déterminisme), ecouter.py film.wav phare.wav, vitesse.py, tableau.py.
- 8-vitre : elle s'appuie, coudes au corps, épaules étroites (« haut les mains », « trop large d'épaules » corrigés). `deDos(x,y,s,{mains,natte,cire,ton})` dans film/doriane.js, servi aussi par la galerie.
- Banc (90ce2ea0) remis à jour : sans ombre, natte courte, vue de dos à l'échelle, `but.bas` (pointe vers le bas), `planche(…, {tenue, tons})`. tv, jd 60, sante 62 essais : 0 cassé.
- RESTE : 1.3 le pied du phare ; puis porter dans le dépôt Nuit (28 tableaux sur l'ancien moteur) ; Rémy doit donner son avis sur le phare. Avis sur le potentiel donné le 28/12 au soir.

## 28/12 21 h 20 — retours de Rémy sur le phare, faits et en ligne (48957678 v 1798488941-63d1, banc v 1798489019-2993, dépôt poussé)
- « les 28 anciens tableaux doivent être mis de côté » → dépôt : `ancien/`, le nouveau jeu à la racine (copie de w/jeu). À CHAQUE VERSION : recopier w/jeu dans nuit-git puis pousser.
- Profil sans chapeau : cou qui part loin derrière le menton (plus de double menton), front visible, cheveux plaqués, crâne moins haut (`tire` dans corps.js), reflets violets.
- Allure : elle part en marchant (0,7 s), puis court ; `sc.allure` 0 = elle marche seulement (le phare, jusqu'à la fusée ; ensuite 1).
- `o.manche` : tenu d'une main par un bout (PRISE), `o.leve` 0/1 = levé comme une torche ; pendant un geste, le bout vise la cible.
- Ampoule : elle ouvre un panneau de l'optique (usage « ouvrir l'optique » après la casse), AMPOULE dans tableaux.js, main qui serre (`mainAPlat {serre}`). Socle à rouages (`socle`).
- PROCHAIN : 1.3 le pied du phare avec la première vague qui se dresse vers la lanterne (il ne l'a pas encore confirmé).


## 29/12 (matin) — natte, visage, phare unique, zone d'essais, tour

- **Visage** : traits inchangés (FIGURE à 0, `tour` 1.3). Ce qui faisait bizarre de profil : pas d'oreille, cheveux en cagoule, front droit, bout du 2e œil au bord du nez. Corrigé dans `tete.js` (OREILLE, profondeurs z) et `coiffures.js` (NOUES : la racine passe sur l'oreille puis derrière elle). Réglages gardés sous `nuit.visage.2`, seulement ce qui diffère de la base.
- **Natte** : `NATTE` (corps.js) = la maille, commune au 2D (`tresse(..., {tour})`, 0 de dos, π/2 de côté) et au 3D (`tresser(N, yaw)` dans coiffures.js).
- **Échelle** : `deDos({main})` : le bras qui porte va où est la main (P.main), il ne grimpe pas.
- **Phare unique** : `film/phare.js` dessine le socle avec les mêmes assises de loin et de près ; `MER` (plan.js) = −hublot : la mer au milieu du hublot. Le tableau 2 pose ce même phare. Règle de Rémy : cohérence d'abord, pas de bricolage.
- **Zone d'essais** (T, dossier `zone/`) : `zone.js` (écran), `etapes.js` (entrer à une étape du jeu : fabrique de N), `enigmes.js` (`salle({...})`, but = allumer le fanal). R recommence. `MER.choix` gardé sous `nuit.mer`.
- Solutions vérifiées par `essais/lieu.py "@eN …"` (N : numéro de la salle) ; `@tN` : étape N ; `@tour`.
- **Autour du phare** (`tour/`) : parcours joué de bout en bout par un robot (~60 s). La même tour de près et de loin : `V.recul` grandit avec le cadre. À 893°, attendre la rafale et garder haut : l'air la monte.
- Reste : « Le port » (plusieurs plans), choix de la mer, visage à figer si Rémy règle, partition à affiner pour la tour.

## 29/12 (midi) — falaise, éclats, oreilles

- **Falaise** (`monde/falaise.js`, lumière dans `monde/clarte.js`) : trois tailles de dalles (contreforts, dalles, dalles rompues par groupes), quelques cailloux posés sur les tablettes. Rémy : « trop géométrique, un aplat », puis « très accidentées » → GRANDS PANS CALMES, peu de blocs. Le film (tableau 6) et la carte montrent les mêmes contreforts.
- `poly` (film/dessin.js) respecte la transparence en cours : les fondus près/loin marchent. `tracer` (roche.js) : contours tournés dans le même sens.
- **Éclats** = mer par défaut, ils suivent le faisceau (`balayage`). **Oreilles** : entre sourcil et narine, `tour` 1.45.
- `lieu.py … !400` : image avec un cadre haut de 400.

## 29/12 (14 h) — décors, feu, ennemis d'eau

- **STYLE (Rémy, 14 h 08)** : « j'ai l'impression que l'on a perdu notre style initial » (coraux et algues à facettes 3D), « les dalles c'est moche ». → SILHOUETTES À PLAT, deux tons proches, peu de contraste, le pied enfoui dans le sable ; surfaces simples (enduit lisse, planches longues), jamais de mosaïque.
- **Décors** (`decors/`, essais `@dN`, `essais/decor.py`) : `volume.js` (facettes en 3D, caméra du monde), `plat.js` (ce qui vit : à plat), `choses.js`, `ville.js` (maison, mur, pavé, arche), `promenade.js` (un lieu où marcher). Bancs de sable, cimetière des bateaux, forêt d'algues, jardin de corail, port à sec, vieilles rues. Pas encore faits : la place du clocher, la baleine.
- **Feu** (`banc2/feu.js`) : le feu court sur ce qui est sec. `cordes: { seche: 1 }` porte et brûle lentement ; `{ meche: 1 }` file jusqu'à `{ k: 'dynamite', souffle }`. `sc.pluie`, `leviers: { agit: [['pluie', 0.8]] }`. Mur `scelle` : pas descellable à la main.
- **Leviers** (`sc.leviers`, reserves.js) : `agit: [['vantaux'|'robinets'|'souffles', i, ±1]]`, `cable`.
- **Hélices** : en cage (`carter` dans vent.js, `grille` dans rendu.js) ; sans pied, on marche dessus.
- **Ennemis d'eau** (`banc2/ennemis-eau.js`) : l'ondée (suit la lumière, l'éteint, se dissout dans un bassin), les méduses (tournent autour de la lumière, engourdissent).
- Salles : `@aN` (attirance, leviers), `@fN` (feu), `@mN` (ennemis d'eau).

## 29/12 (15 h) — à plat, sobre

- **RÈGLE (Rémy, 14 h 39)** : « on est quand même dans une certaine sobriété, je trouve ça plus sympa l'image de gauche » (la tour sans pans éclairés un par un). → La 3D dit OÙ est une chose, l'aplat dit À QUOI elle ressemble : une clarté par surface (`sousLaLune(c, k)`, monde/clarte.js), et c'est la lanterne qui éclaire (`rayonner`).
- **Tour** (tour/decor.js) : une couleur par bande, `clarte(d)` = un peu plus de lune d'un côté, `flanc(y)` = le bord visible du mur.
- **Toiles** (decors/toile.js) : décor à plat en plans (`toile(x, y, z, peindre, {nuit, rang})`, `d.p`, `d.feu`, `d.voit`, `d.a(z, u, v)`) ; maison, toits, clocher, pendre, tonneau, barque, mat. `rues-plat.js` = @d6, à comparer avec `rues.js` = @d5 (3 fois plus rapide à peindre). S'il choisit le plat : supprimer rues.js, puis refaire port et épaves avec toile.js.
- **promenade** : `mur: 1` (la lanterne éclaire un mur), `assise`, `endroit` (deux versions du même endroit : on y reste en passant de l'une à l'autre).
- **Zone d'essais** : rubriques et sous-rubriques (`ranger()` dans zone.js), barre des voisins pendant un essai (#voisins), N / B.
- **Banc** : `sommaire.js` (SOMMAIRE → SUITE), barre du haut ; N / P ; la dernière situation est retenue. Essai : robot2/som.py.
