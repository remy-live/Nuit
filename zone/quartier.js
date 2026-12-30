/* ═════════════ LA MAQUETTE DE LA VILLE ═════════════ le même quartier, qu'on peut prendre en route */
import { Quartier } from '../quartier/niveau.js';
export const QUARTIER = [
  { nom: 'Le quai', mot: 'Le port, sous la pluie.', monter: () => Quartier('quai') },
  { nom: 'La cour', mot: 'Derrière les façades.', monter: () => Quartier('cour') },
  { nom: 'La rue haute', mot: 'Tout en haut, sous les toits.', monter: () => Quartier('haute') },
  { nom: 'La citerne', mot: 'Au bout du quai.', monter: () => Quartier('citerne') },
];
