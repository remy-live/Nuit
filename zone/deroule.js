/* ═════════════ LE DÉROULÉ ═════════════ tout le jeu, chapitre après chapitre, comme on le joue. On entre où l'on veut ; de là, tout s'enchaîne jusqu'à la fin. */
import { TABLEAUX } from '../film/film.js';
import { Epaves } from '../epaves/niveau.js';
import { Greve } from '../greve/niveau.js';
import { Grotte } from '../grotte/niveau.js';
import { Miroir } from '../miroir/niveau.js';
import { Quartier } from '../quartier/niveau.js';
import { Rempart } from '../rempart/niveau.js';
import { Reveil, Voile } from '../voile/niveau.js';
import { AU_PHARE, FALAISE, FOND_DE_LA_MER, VERS_LE_PORT } from './etapes.js';

export const VILLE = [
  { nom: 'Le quai', mot: 'Le port, sous la pluie.', monter: () => Quartier('quai') },
  { nom: 'La cour', mot: 'Derrière les façades.', monter: () => Quartier('cour') },
  { nom: 'La rue haute', mot: 'Tout en haut, sous les toits.', monter: () => Quartier('haute') },
  { nom: 'La citerne', mot: 'Au bout du quai.', monter: () => Quartier('citerne') },
  { nom: 'Le filet d’eau', mot: 'Il sort du mur.', monter: () => Quartier('filet') },
];
export const SOUS_LA_VILLE = [
  { nom: 'La chute', mot: 'La dalle cède.', monter: () => Grotte() },
  { nom: 'Le lac', mot: 'Dans le noir.', monter: () => Grotte({ depart: 'eau' }) },
  { nom: 'La corniche', mot: 'Sous le fanal.', monter: () => Grotte({ depart: 'corniche' }) },
  { nom: 'La grande galerie', mot: 'Avec la flamme.', monter: () => Grotte({ depart: 'galerie' }) },
  { nom: 'Le puits', mot: 'Tout au fond.', monter: () => Grotte({ depart: 'puits' }) },
  { nom: 'La corde', mot: 'Au bout de la galerie.', monter: () => Grotte({ depart: 'corde' }) },
  { nom: 'Le grand puits', mot: 'Jusque sous la ville.', monter: () => Grotte({ depart: 'grand' }) },
];
const BOUT_DE_LA_VILLE = [
    { nom: 'Le bout de la ville', mot: 'Quelqu’un s’enfuit.', monter: () => Rempart() },
    { nom: 'Le bord du vide', mot: 'Une corde.', monter: () => Rempart({ depart: 'corde' }) },
  ],
  BALEINES = [
    { nom: 'Le banc de sable', mot: 'Le petit, et sa mère.', monter: () => Greve() },
    { nom: 'Les mâts', mot: 'Trois lanternes.', monter: () => Greve({ depart: 'sable' }) },
    { nom: 'Le grand bassin', mot: 'Sur son dos.', monter: () => Greve({ depart: 'libre' }) },
  ],
  BATEAUX = [
    { nom: 'Le cimetière des bateaux', mot: 'De l’autre côté.', monter: () => Epaves() },
    { nom: 'La cale', mot: 'Une manivelle.', monter: () => Epaves({ depart: 'pont' }) },
    { nom: 'Les deux puits', mot: 'Au bout du fil.', monter: () => Epaves({ depart: 'puits' }) },
  ],
  LUNE = [
    { nom: 'La lune et la voile', mot: 'Une ombre.', monter: () => Voile() },
    { nom: 'Les deux bassins', mot: 'Le vent est tombé.', monter: () => Voile({ depart: 'bord' }) },
    { nom: 'La planche', mot: 'Tout au bout.', monter: () => Voile({ depart: 'poupe' }) },
  ],
  MIROIR = [
    { nom: 'Le miroir', mot: 'Un doigt d’eau.', monter: () => Miroir() },
    { nom: 'De l’autre côté', mot: 'La mer est là.', monter: () => Miroir({ depart: 'envers' }) },
    { nom: 'La caisse et la mare', mot: 'Un reflet.', monter: () => Miroir({ depart: 'caisse' }) },
    { nom: 'La barque', mot: 'Elle repart.', monter: () => Miroir({ depart: 'barque' }) },
    { nom: 'Le tonneau', mot: 'À moitié dans l’eau.', monter: () => Miroir({ depart: 'tonneau' }) },
    { nom: 'La grande lanterne', mot: 'Au-dessus de la fête.', monter: () => Miroir({ depart: 'lanterne' }) },
    { nom: 'Le reflet', mot: 'Quelqu’un dort.', monter: () => Miroir({ depart: 'reflet' }) },
    { nom: 'Le réveil', mot: 'Des pas dans le sable.', monter: () => Reveil() },
  ];
export const LE_MIROIR = MIROIR[0];

/* [le chapitre, ses scènes, celle qu'on en montre] */
export const deroule = () => [
  ['Le film', TABLEAUX.map((q, i) => ({ nom: `${i + 1}. ${q.nom}`, tableau: i })), 7],
  ['Le phare', AU_PHARE, 2],
  ['La falaise', FALAISE, 0],
  ['Le fond de la mer', FOND_DE_LA_MER, 2],
  ['Jusqu’au port', VERS_LE_PORT, 2],
  ['La ville', VILLE, 0],
  ['Sous la ville', SOUS_LA_VILLE, 3],
  ['Le bout de la ville', BOUT_DE_LA_VILLE, 1],
  ['Les baleines', BALEINES, 2],
  ['Le cimetière des bateaux', BATEAUX, 0],
  ['La lune et la voile', LUNE, 1],
  ['Le miroir', MIROIR, 1],
];
