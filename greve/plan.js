/* ═════════════ LE BANC DE SABLE, OÙ SONT LES CHOSES ═════════════
   Au pied de la falaise, là où était la mer. En mètres : u depuis le pied de la falaise, v vers le haut, depuis le sable.
   De gauche à droite : la corde ; un trou d'eau, et un baleineau dedans ; une dune, un mât, et le sable qui monte jusqu'à un vieux quai ; à son pied le grand bassin, où est la mère ; et l'autre falaise.
   Une seule règle : deux lampes qui se voient se partagent l'eau. Tout le relief est là pour elle.
     une dune basse suffit à cacher deux lampes basses ; que l'une monte, elles se voient
     le quai cache la lampe du grand bassin à toutes les autres, tant qu'elle est en bas */
export const X = 526, // le pied de la falaise, sur la carte du monde : la corde de rempart/ y descend
  Y = -80,
  LARGE = [-12, 103],
  HAUT = 34,
  FOND = -11,
  CORDE = { x: 5, haut: 34, bas: 2.3 },
  /* le trou d'eau : de quoi remplir une lampe, et un reste. En deux lampes, il n'y en a pas assez pour lui. */
  TROU = { de: 11.2, a: 19, y: -0.35, fond: -3 },
  /* le quai : le sable s'est entassé derrière ; devant, un mur de bois, et une échelle */
  QUAI = { de: 31.3, a: 33.4, haut: 4.4, pied: 0.3 },
  /* le grand bassin : 46 mètres */
  BASSIN = { de: 34.5, a: 80.9, y: -1.2, fond: -9.6 },
  /* là où on l'attend : à sec, au bord de l'eau */
  GREVE = { de: 33.6, a: 35.6 },
  /* la falaise d'en face : elle penche au-dessus de l'eau */
  CIME = { x: 79.2, y: 13 };
/* le sable, de la falaise à l'autre */
export const SABLE = [
  ...[-0.6, 1.5, 0.4, 0.5, 1.4, 0.14, 3, 0.02, 8, 0, 10, 0.12, 11, 0.1, 11.6, -0.3, 12.5, -1.5, 13.4, -2.7, 14.6, -2.95],
  ...[
    16, -2.9, 17, -2.3, 18.2, -0.9, 19, -0.1, 19.9, 1, 20.8, 2.1, 21.3, 2.4, 21.8, 2.2, 22.8, 0.9, 23.5, 0.46, 24.3, 0.4, 25.9,
    0.5,
  ],
  ...[
    26.8,
    1,
    28.2,
    2.3,
    29.6,
    3.6,
    30.4,
    4.2,
    QUAI.de,
    QUAI.haut,
    QUAI.a - 0.12,
    QUAI.haut,
    QUAI.a,
    QUAI.haut - 0.1,
    QUAI.a,
    QUAI.pied,
  ],
  /* la rive du grand bassin descend en pente jusqu'à l'eau, puis tombe : on en sort à pied, et le petit peut venir tout près */
  ...[34.3, 0.04, 35.1, -0.5, 36.3, -1.5, 36.8, -1.8, 37.2, -3.6, 37.9, -5.4, 39.5, -7.2, 43, -8.4, 51, -9.1, 61, -9.4, 71, -9.2],
  ...[77, -8.7, 80.7, -7.8],
];
export const PAROI = [-0.4, 40, -0.1, 30, -0.7, 22, 0.2, 15, -0.5, 9.4, 0.3, 5, -0.6, 1.5];
/* l'autre falaise, du fond à son sommet */
export const EN_FACE = [
  ...[80.7, -7.8, 81.2, -4, 80.6, -1, 81, 2.4, 80.3, 5.6, 80.4, 8.2, 79.7, 10.4, CIME.x, 12.5, CIME.x + 0.35, CIME.y],
  ...[85, CIME.y + 0.1, 93, CIME.y - 0.1, LARGE[1], CIME.y],
];
/* une lampe basse boit ce qui est sous elle ; haute, elle ne touche plus l'eau, mais elle voit les autres. x : le mât ; bras : où pend la lanterne ; sol : à son pied ; bas, haut : où elle va, depuis le sable */
export const HAUTE = 8,
  MATS = [
    { x: 11, bras: 3.2, sol: 0.1, bas: 1.65 },
    { x: 25.6, bras: -2.2, sol: 0.48, bas: 2 },
    { x: 32.2, bras: 5, sol: QUAI.haut, bas: 1.6 },
  ],
  /* la potence de l'autre falaise : sa lanterne pend au ras de l'eau */
  POTENCE = { x: 82.5, lampe: 75.5, sommet: 17.4, bas: 0.7, haut: 15 };
/* ce que porte une lanterne de mât, de si loin elle appelle l'eau, et ce qu'elle en cède à une autre par seconde. Entre elles, seul compte ce qui se voit : lien n'a pas de bout. */
export const LANTERNE = { porte: 6000, portee: 190, grain: 90, cede: 0.16, lien: 1e9 };
/* celle que quelqu'un a laissée au pied de la corde */
export const LAISSEE = [3.4, 0.36];
/* ce qu'il faut d'eau au petit pour y tenir : le trou n'en a pas assez pour deux lampes ; celle de sa mère, amenée une fois, suffit pour trois */
export const PLACE = 3800;
