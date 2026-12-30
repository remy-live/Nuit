/* ═════════════ LA MAQUETTE DE LA VILLE ═════════════ le même quartier, qu'on peut prendre en route */
import { Quartier } from '../quartier/niveau.js';
export const QUARTIER = [
  { nom: 'Le quai', mot: 'Une caisse pour le trou, l’autre dessus. Puis l’échafaudage.', monter: () => Quartier('quai') },
  { nom: 'La cour', mot: 'On y tombe, on n’en remonte pas. Deux escaliers.', monter: () => Quartier('cour') },
  { nom: 'La rue haute', mot: 'Le levier est derrière un rideau d’eau.', monter: () => Quartier('haute') },
  { nom: 'La citerne', mot: 'Elle fuit. Mais la pluie va à la lumière.', monter: () => Quartier('citerne') },
];
