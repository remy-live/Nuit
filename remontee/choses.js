/* ═════════════ LA REMONTÉE, OÙ SONT LES CHOSES ═════════════ sur la carte (monde/plan.js). Le jardin et le port sont en mètres, comme leurs décors. */
import { COTE, LAGUNE, TERRASSES as H, enX, solDuFond } from '../monde/plan.js';

export const JARDIN = 208; // le corail, au pied de la côte
export const PORT = 280; // le bassin à sec
/* le bénitier, au milieu du jardin, sur son rocher. perle : à quelle hauteur du sable */
export const BENITIER = { x: enX(JARDIN + 13), perle: 25 };
BENITIER.y = solDuFond(BENITIER.x);
/* un creux, au bord du jardin, a gardé un peu de mer : elle y a de l'eau aux chevilles */
export const EAU = [[4540, LAGUNE, 5110, 2300, 1]];
/* la première terrasse : un fanal brûle à son bord ; un autre, mort, est au pied de l'algue. Le dernier brûle sur la troisième. */
export const FANAL_MORT = [6004, H.a - 30];
export const FEUX = [[5936, H.a - 28], FANAL_MORT, [6328, H.c - 30]];
export const GEANTE = { x: 6048, bas: H.a, haut: 546, s: 1 };
/* une source sort de la roche, coule sur la deuxième terrasse, tombe devant l'algue, puis dans le vide */
export const SOURCE = { x: 6226, y: 505, debit: 2.3 };
/* une échelle de corde pend du bord de la troisième */
export const ECHELLE = { x: 6229, y0: 391, y1: H.b - 22, s: 1 };
export const FIN = enX(PORT + 20.4); // le pied de l'escalier du quai
export const REPERES = [
  ['Le jardin de corail', 4760, solDuFond(4760)],
  ['La falaise', 5960, solDuFond(5960)],
  ['Le port à sec', 6590, solDuFond(6590)],
];
/* où est la falaise, à cette hauteur */
export const falaiseA = y => {
  for (let i = 0; i + 3 < COTE.length; i += 2)
    if (y <= COTE[i + 1] && y >= COTE[i + 3])
      return COTE[i] + ((COTE[i + 2] - COTE[i]) * (COTE[i + 1] - y)) / (COTE[i + 1] - COTE[i + 3] || 1);
  return COTE[0];
};
