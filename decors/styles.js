/* ═════════════ DES STYLES ═════════════
   La même ville, les mêmes formes ; seule change la façon de poser les couleurs. ton(c, brume, nuit) : ce que devient une couleur, selon la distance (brume, de 0 à 1) et sa place tout près de nous (nuit). */
import { melange, rvb, teinte } from '../film/dessin.js';
import { BRUME } from './volume.js';

const NOIR = '#0b0a20';
const clarte = c => {
  const [r, v, b] = rvb(c);
  return (0.3 * r + 0.55 * v + 0.15 * b) / 255;
};
/* une échelle de tons : de 0 à 1, d'une couleur à l'autre */
const echelle = (L, k) => {
  const u = Math.min(0.999, Math.max(0, k)) * (L.length - 1),
    i = Math.floor(u);
  return melange(L[i], L[i + 1], u - i);
};
export const STYLES = [
  {
    nom: 'En couleurs',
    mot: 'Un quai effondré, une ruelle, une rue derrière.',
    ton: (c, b, n) => melange(melange(melange(melange(c, '#1c1230', 0.4), '#8f8ac0', 0.07), BRUME, 0.84 * b), NOIR, n),
  },

  {
    nom: 'Estampe bleue',
    mot: 'Une seule encre. Il n’y a de couleur qu’autour d’elle.',
    ton: (c, b, n) => {
      const k = Math.round((clarte(c) - 0.12) * 1.25 * 9) / 9;
      return melange(melange(echelle(['#0b1734', '#1c3560', '#3d6390', '#8fb2c8'], k), '#6f9ab4', 0.7 * b), '#0a1230', n);
    },
  },
].map(q => ({ ...q, ton: (...a) => teinte(q.ton(...a)) }));
