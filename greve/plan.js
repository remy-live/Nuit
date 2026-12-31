/* ═════════════ LE BANC DE SABLE, OÙ SONT LES CHOSES ═════════════
   Au pied de la falaise, là où était la mer. En mètres : u depuis le pied de la falaise, v vers le haut, depuis le sable.
   De gauche à droite : la corde, un mât allumé, une mare et son mât, une dune et le sien, et le chenal, où il reste assez d'eau pour vivre. */
export const X = 526, // le pied de la falaise, sur la carte du monde : la corde de rempart/ y descend
  Y = -80,
  LARGE = [-12, 52],
  HAUT = 34,
  FOND = -9,
  CORDE = { x: 5, haut: 34, bas: 2.3 },
  MARE = { de: 12.9, a: 19.1, y: -0.12, fond: -1.7 },
  CHENAL = { de: 28.8, y: -2.6, fond: -6.4 },
  CRETE = 20.3;
/* le sable, de la falaise au large. Les bords de la mare et le flanc de la dune sont trop raides pour qu'un poisson les remonte. */
export const SABLE = [
  ...[-0.6, 1.5, 0.4, 0.5, 1.4, 0.14, 3, 0.02, 8, 0, 11.6, 0.1, 12.5, 0.08, MARE.de, -0.05],
  ...[14.2, -0.85, 15.4, MARE.fond, 16.6, MARE.fond, 17.8, -0.85, MARE.a, -0.05, 19.5, 0.32, CRETE, 0.95, 21, 0.84],
  ...[23, 0, 26, -1.55, CHENAL.de, CHENAL.y - 0.1, 30, -4.3, 32.4, -5.9, 37, CHENAL.fond, 60, CHENAL.fond],
];
export const PAROI = [-0.4, 40, -0.1, 30, -0.7, 22, 0.2, 15, -0.5, 9.4, 0.3, 5, -0.6, 1.5];
/* des mâts plantés dans le sable. x : le mât ; bras : jusqu'où va sa vergue ; la lanterne se hisse du bas en haut, au-dessus de sol */
const mat = (x, bras, sol, plus) => ({ x, bras, sol, bas: 1.45, haut: 4.3, ...plus });
export const MATS = [mat(3.1, -1.6, 0.02, { hisse: 1 }), mat(12.4, 1.1, 0.08), mat(CRETE - 0.05, 1.55, 0.94)];
/* une lanterne de mât : l'eau qu'elle porte, et de si loin elle l'appelle. La mare en tient juste assez pour un cercle. */
export const LANTERNE = { porte: 3100, portee: 240 };
/* ce qu'il faut d'eau à un poisson */
export const PLACE = 430;
/* les poissons : où ils sont tombés. Le petit orange, tout près de la corde. */
export const POISSONS = [{ x: 7.4, petit: 1 }, { x: 1.7 }, { x: 2.7 }, { x: 10.1 }, { x: 15.5, v: -0.9 }, { x: 16.7, v: -0.7 }];
export const hauteur = u => {
  let i = 0;
  while (i + 4 < SABLE.length && SABLE[i + 2] < u) i += 2;
  const [a, b, c, d] = SABLE.slice(i, i + 4);
  return b + ((d - b) * (u - a)) / (c - a);
};
