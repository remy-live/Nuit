/* ═════════════ SOUS LA VILLE ═════════════ de l'eau qui coule on ne sait d'où, la dalle qui cède, et la grotte */
import { Epaves } from '../epaves/niveau.js';
import { Greve } from '../greve/niveau.js';
import { Grotte } from '../grotte/niveau.js';
import { Miroir } from '../miroir/niveau.js';
import { Rempart } from '../rempart/niveau.js';
import { Quartier } from '../quartier/niveau.js';
import { Reveil, Voile } from '../voile/niveau.js';
export const SOUS_LA_VILLE = [
  { nom: 'Le filet d’eau', mot: 'Au bout du quai.', monter: () => Quartier('filet') },
  { nom: 'La chute', mot: 'La dalle cède.', monter: () => Grotte() },
  { nom: 'Le lac', mot: 'Dans le noir.', monter: () => Grotte({ depart: 'eau' }) },
  { nom: 'La corniche', mot: 'Sous le fanal.', monter: () => Grotte({ depart: 'corniche' }) },
  { nom: 'La galerie', mot: 'Avec la flamme.', monter: () => Grotte({ depart: 'galerie' }) },
  { nom: 'Le puits', mot: 'Tout au fond.', monter: () => Grotte({ depart: 'puits' }) },
  { nom: 'La corde', mot: 'Au bout de la galerie.', monter: () => Grotte({ depart: 'corde' }) },
  { nom: 'Le grand puits', mot: 'Jusque sous la ville.', monter: () => Grotte({ depart: 'grand' }) },
  { nom: 'Le bout de la ville', mot: 'Quelqu’un s’enfuit.', monter: () => Rempart() },
  { nom: 'Le bord du vide', mot: 'Une corde.', monter: () => Rempart({ depart: 'corde' }) },
  { nom: 'Le banc de sable', mot: 'Le petit, et sa mère.', monter: () => Greve() },
  { nom: 'Les mâts', mot: 'Trois lanternes.', monter: () => Greve({ depart: 'sable' }) },
  { nom: 'Le grand bassin', mot: 'Sur son dos.', monter: () => Greve({ depart: 'libre' }) },
  { nom: 'Le cimetière des bateaux', mot: 'De l’autre côté.', monter: () => Epaves() },
  { nom: 'La cale', mot: 'Une manivelle.', monter: () => Epaves({ depart: 'pont' }) },
  { nom: 'Les deux puits', mot: 'Au bout du fil.', monter: () => Epaves({ depart: 'puits' }) },
  { nom: 'La lune et la voile', mot: 'Une ombre.', monter: () => Voile() },
  { nom: 'Les deux bassins', mot: 'Le vent est tombé.', monter: () => Voile({ depart: 'bord' }) },
  { nom: 'La planche', mot: 'Tout au bout.', monter: () => Voile({ depart: 'poupe' }) },
  { nom: 'Le miroir', mot: 'Un doigt d’eau.', monter: () => Miroir() },
  { nom: 'De l’autre côté', mot: 'La mer est là.', monter: () => Miroir({ depart: 'envers' }) },
  { nom: 'Le reflet', mot: 'Quelqu’un dort.', monter: () => Miroir({ depart: 'reflet' }) },
  { nom: 'Le réveil', mot: 'Des pas dans le sable.', monter: () => Reveil() },
];
