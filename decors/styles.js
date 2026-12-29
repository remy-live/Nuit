/* ═════════════ DES STYLES ═════════════
   La même ville, les mêmes formes ; seule change la façon de poser les couleurs. ton(c, brume, nuit) : ce que devient une couleur, selon la distance (brume, de 0 à 1) et sa place tout près de nous (nuit).
   avant, apres : ce qu'on fait autour de chaque toile. */
import { melange, rvb, teinte } from '../film/dessin.js';
import { sousLaLune } from '../monde/clarte.js';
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
/* une nappe posée au pied d'une toile, qui monte jusqu'à h mètres */
const nappe = (g, c, a, bas, h, large) => {
  const f = g.createLinearGradient(0, -h, 0, -bas);
  const [r, v, b] = rvb(c);
  f.addColorStop(0, `rgba(${r},${v},${b},0)`);
  f.addColorStop(1, `rgba(${r},${v},${b},${a})`);
  g.fillStyle = f;
  g.fillRect(-large * 2 - 60, -h, large * 4 + 120, h - bas + 14);
};

export const STYLES = [
  {
    nom: 'En couleurs',
    mot: 'Les tons d’avant, sur des formes à plat.',
    ton: (c, b, n) => melange(melange(melange(melange(c, '#1c1230', 0.4), '#8f8ac0', 0.07), BRUME, 0.84 * b), NOIR, n),
  },
  {
    nom: 'Sobre',
    mot: 'Presque éteinte. La lanterne fait tout.',
    ton: (c, b, n) => melange(melange(sousLaLune(c, 0.2), BRUME, 0.86 * b), NOIR, n),
  },
  {
    nom: 'Contre-jour',
    mot: 'Des ombres sur une clarté de brume.',
    ton: (c, b, n) => melange(melange(melange('#110d26', c, 0.13), '#7fa3b8', 0.86 * b ** 0.8), '#070614', n),
  },
  {
    nom: 'Papier découpé',
    mot: 'Des feuilles collées, chacune avec son ombre.',
    ton: (c, b, n) => melange(melange(melange(c, '#2a2150', 0.3), '#5b78a0', 0.8 * b), '#241c40', n),
    /* chaque feuille porte une ombre sur celle d'en dessous. s : un mètre, en points d'écran */
    avant: (g, s) => {
      g.shadowColor = '#07041466';
      g.shadowBlur = 0.12 * s;
      g.shadowOffsetX = 0.05 * s;
      g.shadowOffsetY = 0.09 * s;
    },
  },
  {
    nom: 'Estampe bleue',
    mot: 'Une seule encre. Il n’y a de couleur qu’autour d’elle.',
    ton: (c, b, n) => {
      const k = Math.round((clarte(c) - 0.12) * 1.25 * 9) / 9;
      return melange(melange(echelle(['#0b1734', '#1c3560', '#3d6390', '#8fb2c8'], k), '#6f9ab4', 0.7 * b), '#0a1230', n);
    },
  },
  {
    nom: 'Dans la brume',
    mot: 'Le brouillard monte des pavés, et mange les murs.',
    ton: (c, b, n) => melange(melange(melange(melange(c, '#1c1230', 0.4), '#8f8ac0', 0.07), '#8ea6b8', 0.8 * b), NOIR, n),
    apres: (g, b, large) => nappe(g, '#8ea6b8', b > 0.02 ? 0.85 : 0.5, -0.2, b > 0.02 ? 9 : 3.4, large),
  },
].map(q => ({ ...q, ton: (...a) => teinte(q.ton(...a)) }));
