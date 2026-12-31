/* ═════════════ LE BANC DE SABLE, OÙ SONT LES CHOSES ═════════════
   Au pied de la falaise, là où était la mer. En mètres : u depuis le pied de la falaise, v vers le haut, depuis le sable.
   De gauche à droite : la corde ; un trou d'eau, et un baleineau dedans ; deux dunes, un mât entre elles ; le grand bassin, où est sa mère ; et l'autre falaise. */
export const X = 526, // le pied de la falaise, sur la carte du monde : la corde de rempart/ y descend
  Y = -80,
  LARGE = [-12, 100],
  HAUT = 34,
  FOND = -11,
  CORDE = { x: 5, haut: 34, bas: 2.3 },
  /* le trou d'eau : de quoi remplir une lampe, et un reste. En deux lampes, il n'y en a pas assez pour lui. */
  TROU = { de: 11.2, a: 19, y: -0.35, fond: -3 },
  /* le grand bassin : 46 mètres */
  BASSIN = { de: 31.6, a: 78, y: -1.2, fond: -9.6 },
  /* la falaise d'en face : elle penche au-dessus de l'eau */
  CIME = { x: 76.3, y: 13 };
/* le sable, de la falaise à l'autre. Les dunes montent assez pour que deux lampes basses ne se voient pas. */
export const SABLE = [
  ...[-0.6, 1.5, 0.4, 0.5, 1.4, 0.14, 3, 0.02, 8, 0, 10, 0.12, 11, 0.1, 11.6, -0.3, 12.5, -1.5, 13.4, -2.7, 14.6, -2.95],
  ...[16, -2.9, 17, -2.3, 18.2, -0.9, 19, -0.1, 20.4, 1.2, 21.6, 2.2, 22.2, 2.4, 22.8, 2.1, 23.9, 0.6, 24.5, 0.42, 26.3, 0.46],
  /* la rive du grand bassin descend en pente jusqu'à l'eau, puis tombe : on en sort à pied, et le petit peut venir tout près */
  ...[27.2, 1.5, 27.9, 2.25, 28.4, 2.4, 28.9, 2.1, 29.8, 0.8, 30.4, 0.36, 31.4, 0.04, 32.2, -0.5, 33.4, -1.5, 33.9, -1.8],
  ...[34.3, -3.6, 35, -5.4, 36.6, -7.2, 40, -8.4, 48, -9.1, 58, -9.4, 68, -9.2, 74, -8.7, 77.8, -7.8],
];
export const PAROI = [-0.4, 40, -0.1, 30, -0.7, 22, 0.2, 15, -0.5, 9.4, 0.3, 5, -0.6, 1.5];
/* l'autre falaise, du fond à son sommet */
export const EN_FACE = [
  ...[77.8, -7.8, 78.3, -4, 77.7, -1, 78.1, 2.4, 77.4, 5.6, 77.5, 8.2, 76.8, 10.4, CIME.x, 12.5, CIME.x + 0.35, CIME.y],
  ...[82, CIME.y + 0.1, 90, CIME.y - 0.1, LARGE[1], CIME.y],
];
/* une lampe basse boit ce qui est sous elle ; haute, elle ne touche plus l'eau, mais elle voit les autres. x : le mât ; bras : où pend la lanterne ; sol : à son pied ; bas, haut : où elle va, depuis le sable */
export const HAUTE = 8,
  MATS = [
    { x: 11, bras: 3.2, sol: 0.1, bas: 1.65 },
    { x: 26.3, bras: -2.7, sol: 0.46, bas: 1.9 },
    { x: 29.9, bras: 3.2, sol: 0.72, bas: 1.75 },
  ],
  /* la potence de l'autre falaise : sa lanterne pend au ras de l'eau */
  POTENCE = { x: 79.6, lampe: 72.6, sommet: 17.4, bas: 0.7, haut: 15 };
/* ce que porte une lanterne de mât, de si loin elle appelle l'eau, et ce qu'elle en cède à une autre par seconde */
export const LANTERNE = { porte: 6000, portee: 190, grain: 90, cede: 0.16 };
/* celle que quelqu'un a laissée au pied de la corde */
export const LAISSEE = [3.4, 0.36];
/* ce qu'il faut d'eau au petit pour y tenir */
export const PLACE = 4200;
export const hauteur = u => {
  let i = 0;
  while (i + 4 < SABLE.length && SABLE[i + 2] < u) i += 2;
  const [a, b, c, d] = SABLE.slice(i, i + 4);
  return b + ((d - b) * (u - a)) / (c - a);
};
