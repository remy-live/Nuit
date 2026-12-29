/* ═════════════ LE PLAN ═════════════
   Un seul monde, une seule carte. Le film compte en mètres, depuis le pied du phare ; le jeu compte en pixels, les pieds de Doriane sur le sol de sa chambre à 200.
   Une seule règle passe de l'un à l'autre. Le phare, la montagne et le fond de la mer ne sont donc posés qu'une fois : de près ou de loin, c'est la même chose qu'on voit. */
export const K = 23.5, // pixels par mètre
  AXE = 6, // le milieu du phare, dans le film
  X0 = 122.7, // et dans le jeu
  Y0 = 273; // le zéro du film
export const PLAN = 118; // à quelle distance du large est le plan où marche Doriane (le z du film)
export const enX = x => X0 + (x - AXE) * K;
export const enY = v => Y0 + v * K; // v descend
export const duPhare = p => p.map((v, i) => (i % 2 ? enY(v) : X0 + v * K)); // un dessin fait autour de l'axe du phare
export const versLePhare = p => p.map((v, i) => (i % 2 ? (v - Y0) / K : (v - X0) / K));

/* ── LE PHARE ── en mètres, du sol à la pointe ; l'intérieur (phare/decor.js) tient dans ces murs-là */
export const PHARE = {
  pied: -2.6, // le granit sort de la roche
  socle: [6.4, 5.8, -9], // demi-largeur en bas, en haut, et où il finit
  tour: [4.7, 3, -30],
  galerie: 4.3,
  verre: [3.2, -33.4], // la lanterne : demi-largeur, et le haut du verre
  coupole: -36.4,
  porte: [-0.2, -7.19, 0.6], // son milieu, son seuil, son rayon
  hublot: [-0.2, -5.2],
  fenetres: [
    // elles suivent l'escalier : à gauche, à droite, à gauche
    [-1.3, -15.6],
    [1.15, -21],
    [-1.15, -26.2],
  ],
};
/* L'ANCIENNE MER ── en mètres au-dessus du zéro du film : elle venait au milieu du hublot. Le palier était à deux mètres de l'eau, l'escalier y descendait, la roche était dessous. */
export const MER = -PHARE.hublot[1];
export const PORTE = { x: 118, y: 104, r: 14 }; // la même, sur la carte du jeu
/* la demi-largeur du phare à cette hauteur */
export const demiPhare = v => {
  const [b, h, y] = PHARE.socle,
    [B, H, Y] = PHARE.tour;
  if (v > y) return b + ((h - b) * (v - PHARE.pied)) / (y - PHARE.pied);
  return v < Y ? PHARE.galerie : B + ((H - B) * (v - y)) / (Y - y);
};

/* ── LA MONTAGNE ── ce qu'on a sous les pieds, en pixels, du seuil de la porte jusqu'au sable.
   MASSIF : la montagne elle-même ; elle est creusée d'une grotte, puis d'un toboggan que l'eau a poli.
   ECUEIL : le bloc qui reste entre la grotte, le toboggan et le vide. */
export const PARVIS = { y: 104, x0: 62, x1: 290 };
export const BORD = [440, 224, 476, 233, 520, 262, 560, 279, 588, 285]; // le bas de l'escalier, puis le dessus de la roche
const SURPLOMB = [593, 296, 574, 330, 546, 382, 516, 432, 503, 470, 520, 508, 546, 538, 560, 562];
const VOUTE = [536, 566, 500, 552, 462, 544, 424, 538, 388, 540, 352, 556, 326, 590];
export const GLISSIERE = [
  322, 640, 334, 668, 362, 706, 400, 768, 436, 814, 478, 866, 534, 928, 590, 990, 640, 1046, 678, 1086, 706, 1110,
];
export const CORNICHES = [
  [718, 1120, 726, 1129, 782, 1130, 790, 1121, 806, 1119], // celle de la flaque
  [752, 1284, 800, 1287, 858, 1286], // celle du mât
];
const FALAISES = [
  [812, 1127, 798, 1164, 772, 1202, 754, 1242],
  [867, 1294, 856, 1326, 822, 1372, 806, 1420],
];
export const GRADINS = [
  808, 1444, 862, 1447, 870, 1453, 874, 1484, 926, 1488, 934, 1494, 938, 1524, 988, 1528, 996, 1534, 1000, 1560, 1060, 1566, 1120,
  1572, 1138, 1580,
];
const RACINE = [1141, 1590, 1112, 1632, 1070, 1690, 1046, 1780, 1040, 1880, 1028, 1980, 1022, 2060];
export const ECUEIL = [
  616, 625, 588, 627, 556, 629, 551, 635, 547, 708, 532, 722, 458, 726, 444, 714, 438, 612, 384, 613, 379, 621, 386, 650, 404,
  690, 430, 730, 470, 764, 520, 806, 546, 836, 556, 862, 572, 846, 588, 790, 596, 726, 612, 672, 622, 636,
];
/* le sol qu'on suit, dans l'ordre */
const PENTE = [
  ...BORD,
  ...SURPLOMB,
  ...VOUTE,
  ...GLISSIERE,
  ...CORNICHES[0],
  ...FALAISES[0],
  ...CORNICHES[1],
  ...FALAISES[1],
  ...GRADINS,
  ...RACINE,
];
/* ce qu'on en voit de loin : sans la grotte ni le toboggan */
export const PROFIL = [
  ...BORD,
  ...SURPLOMB,
  ...ECUEIL.slice(-10).reduceRight((L, _, i, a) => (i % 2 ? L : [...L, a[i], a[i + 1]]), [616, 625]),
  ...GLISSIERE.slice(-10),
  ...CORNICHES[0],
  ...FALAISES[0],
  ...CORNICHES[1],
  ...FALAISES[1],
  ...GRADINS,
  ...RACINE,
];

/* ── LE FOND ── de longues collines, un sillon plein d'eau qui va vers le large, des éboulis au pied de la montagne. En mètres. */
export const FOND = -78;
export const relief = (x, z) => {
  const d = Math.hypot(x - AXE, (z - PLAN) * 0.9),
    loin = Math.min(1, Math.max(0, (z - 150) / 900)),
    creux = Math.exp(-(((x - 64 - z * 0.12) / (24 + z * 0.06)) ** 2));
  let h =
    FOND +
    (4 + 6 * loin) * Math.sin(x * 0.019 + 1.3) * Math.sin(z * 0.011 + 0.4) +
    3 * Math.sin(x * 0.043 + z * 0.021) +
    1.6 * Math.sin(x * 0.11 - z * 0.05);
  h += loin * (16 + 22 * Math.max(0, Math.sin(x * 0.0062 + z * 0.0021 + 0.6)) + 9 * Math.max(0, Math.sin(x * 0.021 + 2)));
  h -= creux * 22 * (0.4 + loin);
  /* au pied de l'épave, un creux où la mer s'est attardée ; une dune le ferme */
  h += 5 * bosse(x, z, 101, 12) - 0.8 * bosse(x, z, 80, 8);
  return h + 9 * Math.exp(-((d / 44) ** 2));
};
const bosse = (x, z, u, l) => Math.exp(-(((x - u) / l) ** 2) - ((z - PLAN) / 60) ** 2);
export const sable = x => enY(-relief((x - X0) / K + AXE, PLAN)); // le sol de sable, là où elle marche

/* ── L'ÉPAVE ── le voilier que la mer a posé contre la montagne. Son mât touche la dernière corniche, sa voile descend jusqu'au pont. */
export const EPAVE = { x: 57.4, z: PLAN, taille: 1.4, couche: -0.42 };
EPAVE.y = relief(EPAVE.x, EPAVE.z) + 2.4 * EPAVE.taille;
/* un point du voilier (ses mesures à lui), sur la carte */
export const surLEpave = p => {
  const c = Math.cos(EPAVE.couche),
    s = Math.sin(EPAVE.couche),
    q = [];
  for (let i = 0; i < p.length; i += 2)
    q.push(enX(EPAVE.x + EPAVE.taille * (p[i] * c - p[i + 1] * s)), enY(-EPAVE.y + EPAVE.taille * (p[i] * s + p[i + 1] * c)));
  return q;
};
export const LAGUNE = 2262; // la hauteur de l'eau qui reste
export const LARGEUR = 2140,
  BAS = 2420,
  HAUT = -640;
/* la montagne, telle que le moteur la connaît */
export const MASSIF = (() => {
  const s = [];
  for (let x = 1040; x <= LARGEUR + 40; x += 24) s.push(x, sable(x));
  return [
    -60,
    HAUT,
    PARVIS.x0,
    HAUT,
    PARVIS.x0,
    PARVIS.y,
    PARVIS.x1,
    PARVIS.y,
    ...PENTE,
    ...s,
    LARGEUR + 40,
    BAS + 40,
    -60,
    BAS + 40,
  ];
})();
