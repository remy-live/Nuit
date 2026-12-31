/* ═════════════ SOUS LA VILLE ═════════════ de l'eau qui coule on ne sait d'où, la dalle qui cède, et la grotte */
import { Greve } from '../greve/niveau.js';
import { Grotte } from '../grotte/niveau.js';
import { Rempart } from '../rempart/niveau.js';
import { Quartier } from '../quartier/niveau.js';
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
  { nom: 'Le banc de sable', mot: 'La mer est partie sans eux.', monter: () => Greve() },
  { nom: 'Les mâts', mot: 'Deux lanternes.', monter: () => Greve({ depart: 'sable' }) },
];
