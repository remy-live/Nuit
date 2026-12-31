/* ═════════════ LA LUNE ET LA VOILE, OÙ SONT LES CHOSES ═════════════
   Le second navire. Il a encore une voile, et elle cache la lune. En mètres : u depuis la plaine où elle arrive, v vers le haut, depuis le sable.
   La lune éclaire tout, partout pareil, et l'eau ne bouge pas. Mais la voile fait de l'ombre, et l'eau quitte l'ombre pour la clarté (moteur/clair.js).
     deux bassins, qui communiquent par le bas. En bas, la voile est dans la lumière du premier : l'eau est toute dans le second.
     hissée, elle découvre le premier et cache le second : l'eau y monte, le radeau avec, et de là on passe la cloison.
     lâchée, elle redescend toute seule. L'ombre revient sur le premier ; l'eau repasse dans le second, et l'y soulève jusqu'à la sortie.
   À la poupe, une planche au-dessus du vide. Elle casse. C'est là aussi qu'elle se réveillera (miroir/). */
import { borne, doux, entre } from '../film/dessin.js';
import { souple } from '../epaves/plan.js';

export const X = 690, // sur la carte du monde
  Y = -76.5,
  LARGE = [-14, 74],
  HAUT = 28,
  FOND = -9;
export const PROUE = 5.6,
  POUPE = 40.2,
  /* trois hauteurs de pont : le gaillard, le pont, et l'arrière */
  gaillard = souple([
    [5.4, 8.6],
    [9, 8.15],
    [13.2, 7.9],
  ]),
  pont = souple([
    [12.8, 5.14],
    [18, 5],
    [22.6, 5],
  ]),
  arriere = souple([
    [34.4, 6.6],
    [37, 6.64],
    [40.4, 6.86],
  ]),
  quille = souple([
    [5.2, 10],
    [5.9, 7.6],
    [6.9, 5.2],
    [8.3, 3],
    [10.1, 1.5],
    [13, 0.62],
    [17, 0.32],
    [34, 0.3],
    [36.4, 0.5],
    [38, 1.2],
    [39, 2.7],
    [39.7, 4.7],
    [40.1, 6.9],
    [40.4, 9],
  ]),
  fond = souple([
    [8.4, 3.3],
    [10.4, 1.95],
    [13, 1.14],
    [17, 0.92],
    [34.6, 0.9],
    [37, 1.2],
    [38.6, 2.6],
  ]);
export const RUPTURE = 13, // où finit le gaillard
  BASSIN = { de: 22.4, a: 28.4 },
  CLOISON = { de: 28.4, a: 29, haut: 6.4, bas: 1.5 },
  PUITS = { de: 29, a: 34.6 },
  EAU = 3,
  RADEAUX = [25.6, 33.35],
  /* une lampe que quelqu'un a laissée sur le pont arrière : l'eau peut souffler la sienne */
  LAISSEE = [36.3, 7.12];
/* la voile : où elle pend, d'où à où va sa toile quand elle est en bas, de combien elle monte ; et le mât */
export const VOILE = { u: 22.2, haut: 9.95, bas: 5.1, course: 4.8, treuil: 17.7 },
  MAT = { u: 21.9, haut: 19.4 };
/* ce qu'on voit quand on est aux bassins ; et la lune, à sa place dans cette image-là : c'est d'elle que partent les rayons.
   De combien de pixels elle appelle l'eau ; et les rayons qu'on voit, à l'endroit de la voile */
export const CADRE = { de: 13.4, a: 37, v: 8.1, haut: 380 },
  LUNE = { ou: [16.5, 14.6], force: 70, montre: [12.3, 5.25] };
/* la plaine d'où elle vient ; et, passé la poupe, le sable */
export const PLAINE = [
    [LARGE[0], 0.95],
    [-4, 1.1],
    [2, 0.95],
    [6, 1.05],
    [10.5, 1.34],
  ],
  GREVE = [
    [37.9, 1.24],
    [41, 1.5],
    [49.4, 1.48],
    [54, 1.14],
    [59, 0.94],
    [LARGE[1], 0.9],
  ],
  /* le dehors de la poupe : elle surplombe */
  ETAMBOT = [
    [40.16, 6.86],
    [40, 5.6],
    [39.6, 4],
    [38.9, 2.6],
  ],
  /* une planche, et une corde au bout pour descendre. Elle est fendue, à tant de la poupe */
  PLANCHE = { de: 40, a: 44.6, v: [6.78, 6.55], fente: 1.9, corde: 2.3 },
  FIN = 62;
/* sa coque (epaves/coque.js) */
const lisse = u =>
  entre(entre(entre(gaillard(u) + 0.8, 6.05, doux(u, 12.3, 13.5)), 7.5, doux(u, 30, 35)), 8.5, doux(u, 35.6, 38.4));
const large = u => {
  const [loin, forme] = u < 22 ? [16.6, 2.6] : [18.5, 5];
  return 4.4 * Math.pow(borne(1 - Math.pow(Math.abs(u - 22) / loin, forme), 0, 1), 0.7);
};
export const NEF = {
  debut: 6.1,
  fin: 39.8,
  quille,
  lisse,
  large,
  trous: [
    [10, 20.6, 34.2],
    [9, 23.2, 28.4],
    [9, 30.2, 33.4],
    [8, 24.8, 26.6],
    [10, 36, 37.3],
    [9, 15.2, 17],
  ],
  nue: [22.9, 34.2],
  cloisons: [
    [RUPTURE, gaillard(RUPTURE) - 0.12],
    [BASSIN.de, pont(BASSIN.de) - 0.1],
    [PUITS.a, arriere(PUITS.a) - 0.1],
  ],
  ponts: [
    [gaillard, 6.8, RUPTURE],
    [pont, RUPTURE, BASSIN.de],
    [arriere, PUITS.a, 39.6],
  ],
  poupe: [40.25, 38.4, 39.7, arriere],
};
