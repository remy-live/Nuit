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
   De loin, sa ligne de droite est le profil d'une femme qui regarde le large. Personne ne le dit : on le voit, ou pas. Doriane descend le long du front, entre par l'œil (la grotte), glisse dans la tête, ressort par la bouche, et passe du menton à l'épaule.
   MASSIF : la montagne elle-même ; elle est creusée d'une grotte, puis d'un toboggan que l'eau a poli.
   ECUEIL : le bloc qui reste entre la grotte, le toboggan et le vide ; c'est la joue, le nez, la lèvre du haut. */
export const PARVIS = { y: 104, x0: 62, x1: 290 };
export const BORD = [440, 224, 476, 233, 520, 262, 560, 279, 588, 285, 618, 290]; // le bas de l'escalier, puis le dessus de la roche
const FRONT = [625, 298, 629, 330, 631, 370, 631, 420, 629, 470, 625, 508, 617, 538, 607, 556, 592, 561, 574, 557, 560, 562];
const VOUTE = [536, 566, 500, 552, 462, 544, 424, 538, 388, 540, 352, 556, 326, 590];
export const GLISSIERE = [
  322, 640, 334, 668, 362, 706, 400, 768, 436, 814, 468, 866, 504, 926, 538, 986, 566, 1032, 584, 1058, 600, 1078, 614, 1091,
];
/* de l'œil à la bouche */
const NEZ = [
  626, 626, 627, 634, 621, 646, 618, 664, 620, 690, 631, 718, 657, 766, 690, 806, 716, 833, 742, 853, 760, 866, 765, 878, 760,
  893, 738, 908, 708, 921, 682, 933,
];
const LEVRE = [679, 950, 690, 972, 710, 992, 728, 1008, 733, 1019, 724, 1031, 700, 1040, 672, 1045];
/* le dedans du bloc : le plafond du toboggan, puis le bord du bassin */
const PALAIS = [644, 1024, 618, 992, 590, 942, 564, 886, 546, 836, 520, 806, 470, 764, 430, 730, 404, 690, 386, 650, 379, 621];
const BASSIN = [384, 613, 438, 612, 444, 714, 458, 726, 532, 722, 547, 708, 551, 635, 556, 629, 588, 627];
/* la bouche, où une flaque s'est attardée ; la lèvre du bas ; le menton */
const BOUCHE = [
  628, 1098, 642, 1103, 688, 1103, 692, 1091, 706, 1089, 720, 1090, 726, 1093, 729, 1101, 727, 1114, 714, 1126, 692, 1137, 668,
  1146,
];
const MENTON = [657, 1156, 655, 1167, 657, 1179, 665, 1192, 677, 1206, 684, 1222, 683, 1240, 672, 1255, 650, 1265];
const COU = [
  606, 1274, 562, 1284, 490, 1300, 433, 1316, 388, 1338, 355, 1364, 333, 1396, 325, 1430, 333, 1466, 356, 1490, 394, 1504,
];
export const EPAULE = [
  460, 1506, 560, 1504, 640, 1504, 700, 1508, 760, 1515, 820, 1524, 880, 1534, 940, 1544, 1000, 1556, 1060, 1566, 1120, 1573,
  1138, 1580,
];
const RACINE = [1141, 1590, 1112, 1632, 1070, 1690, 1046, 1780, 1040, 1880, 1028, 1980, 1022, 2060];
export const ECUEIL = [...NEZ, ...LEVRE, ...PALAIS, ...BASSIN];
const DESSOUS = [...BOUCHE, ...MENTON, ...COU, ...EPAULE, ...RACINE];
/* le sol qu'on suit, dans l'ordre */
const PENTE = [...BORD, ...FRONT, ...VOUTE, ...GLISSIERE, ...DESSOUS];
/* ce qu'on en voit de loin : sans la grotte ni le toboggan */
export const PROFIL = [...BORD, ...FRONT, ...NEZ, ...LEVRE, ...DESSOUS];

/* ── LE FOND ── de longues collines, un sillon plein d'eau qui va vers le large, des éboulis au pied de la montagne. En mètres. */
export const FOND = -78;
/* le fond de la mer, sans la côte d'en face */
export const fondNu = (x, z) => {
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
  h += 0.52 * bosse(x, z, 206, 11); // au bord du jardin de corail, un gué
  h += 5 * bosse(x, z, 101, 12) - 0.8 * bosse(x, z, 80, 8);
  h += 9 * Math.exp(-((d / 44) ** 2));
  return h;
};
/* et avec elle : la mer ne montait pas plus haut que le port, et n'en découvrait que la vase */
export const relief = (x, z) => {
  const h = fondNu(x, z),
    c = cote(x, z);
  return c
    ? h +
        (VASE + QUAI * lisse(borne01((z - PLAN - 9.5) / 0.8)) + 0.2 * Math.sin(x * 0.7 + z * 0.5) + 0.1 * Math.sin(x * 1.9) - h) *
          c
    : h;
};
/* une hauteur que le sol ne dépasse jamais, jusqu'à ce x : au fond, puis sur la côte */
export const cime = x => (x > 240 ? VASE + QUAI + 1 : -40);
const VASE = 1.4, // le fond du bassin, en mètres : quatre mètres sous l'ancienne mer
  QUAI = 4.5, // et la ville au-dessus, derrière son quai
  VIDE = 523, // et puis plus rien : la falaise, au bout de la ville
  lisse = k => k * k * (3 - 2 * k),
  borne01 = k => Math.min(1, Math.max(0, k)),
  /* d'un rang à l'autre, elle recule un peu, comme une côte */
  cote = (x, z) =>
    lisse(borne01((x - 258 - 6 * lisse(borne01((z - PLAN - 5) / 4)) - 0.13 * (z - PLAN) - 1.5 * Math.sin(z * 0.53)) / 9)) *
    lisse(borne01((76 - Math.abs(z - PLAN)) / 26)) *
    lisse(borne01((VIDE - 0.3 * Math.max(0, z - PLAN) + 1.2 * Math.sin(z * 0.41) - x) / 5));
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
export const LARGEUR = 7600,
  BAS = 2420,
  HAUT = -640;

/* ── LE CHEMIN DU FOND ── sous les pas de Doriane, le sable n'est pas partout lisse : la mer y a creusé une mare et un chenal, et laissé des rochers. Chaque morceau remplace le sable, de son premier point à son dernier. En pixels. */
/* un rocher à demi enfoui, plus haut que h des deux côtés */
const rocher = (x, l, h) => {
  const [a, b] = [x - l / 2, x + l / 2],
    y = Math.min(sable(a), sable(b)) - h;
  return [a, sable(a), a + 1, y + 7, a + 6, y + 1, x, y, b - 7, y + 1, b - 1, y + 6, b, sable(b)];
};
export const ROCHERS = [2480, 2962, 3486]; // des rochers, et sur chacun un fanal que l'eau n'atteint pas
export const MARE = { x0: 2606, x1: 2670, y: 2085, fond: 2146 };
export const MARE_AUX_ALGUES = { x0: 3072, x1: 3136, y: 2101, fond: 2152 };
export const RECIF = { x: 3330, haut: 1990 }; // un mur de roche en travers du chemin : trop haut pour elle, trop haut pour les vagues
export const CHENAL = { x0: 3692, x1: 3846, rive: 2214, y: 2258, fond: 2346 }; // l'eau y est trop basse pour qu'on s'en hisse
const TAILLES = [
  rocher(ROCHERS[0], 46, 24),
  [2596, sable(2596), 2606, 2079, 2609, 2102, 2613, 2138, 2640, 2146, 2664, 2137, 2668, 2098, 2670, 2078, 2682, sable(2682)],
  rocher(ROCHERS[1], 48, 24),
  [
    3060,
    sable(3060),
    3072,
    2080,
    3075,
    2100,
    3073,
    2142,
    3104,
    2152,
    3130,
    2144,
    3134,
    2104,
    3136,
    2082,
    3148,
    2083,
    3166,
    sable(3166),
  ],
  [
    ...[
      3300,
      sable(3300),
      3328,
      2140,
      3331,
      2110,
      3329,
      2060,
      3333,
      2012,
      3331,
      1993,
      3340,
      1990,
      3362,
      1991,
      3372,
      1996,
      3377,
      2040,
    ],
    ...[3384, 2047, 3402, 2050, 3408, 2060, 3410, 2100, 3420, 2106, 3434, 2108, 3439, 2120, 3441, 2160, 3450, sable(3450)],
  ],
  rocher(ROCHERS[2], 48, 24),
  /* dans le jardin de corail, une petite place, à plat */
  [5122, sable(5122), 5136, 2231, 5210, 2229, 5222, sable(5222)],
  [
    ...[3640, sable(3640), 3692, 2214, 3695, 2235, 3692, 2283, 3699, 2334, 3724, 2346, 3790, 2347, 3834, 2342, 3845, 2326],
    ...[3848, 2272, 3845, 2235, 3846, 2214, 3900, sable(3900)],
  ],
];
/* ── LA CÔTE D'EN FACE ── une falaise aussi haute que l'autre ; trois terrasses en haut, puis la vase du port. En pixels. */
export const TERRASSES = { a: 692, b: 540, c: 390, port: 240 };
export const COTE = [
  ...[
    5630,
    sable(5630),
    5652,
    2070,
    5666,
    2020,
    5672,
    1950,
    5694,
    1880,
    5690,
    1800,
    5712,
    1712,
    5740,
    1640,
    5734,
    1548,
    5756,
    1452,
  ],
  ...[
    5790, 1384, 5782, 1290, 5806, 1204, 5832, 1122, 5824, 1030, 5850, 944, 5880, 884, 5872, 792, 5888, 730, 5893, 704, 5900, 696,
  ],
  ...[
    5980, 694, 6058, 690, 6062, 660, 6059, 610, 6064, 566, 6061, 548, 6066, 543, 6082, 542, 6096, 547, 6160, 548, 6230, 545, 6236,
    500, 6234, 440, 6238, 402,
  ],
  ...[
    6236, 393, 6246, 390, 6330, 391, 6398, 390, 6402, 360, 6401, 341, 6408, 338, 6446, 338, 6450, 310, 6449, 291, 6456, 288, 6494,
    288,
  ],
  ...[6498, 262, 6497, 243, 6506, 240, 6530, sable(6530)],
];
TAILLES.push(COTE);
export const FIN_DU_MONDE = 7700;
/* le sol, du pied de la montagne jusqu'au port */
export const CHEMIN = (() => {
  const s = [];
  for (let x = 1040; x <= FIN_DU_MONDE; x += 20) {
    const t = TAILLES.find(p => x >= p[0] && x <= p.at(-2));
    if (!t) s.push(x, sable(x));
    else if (s.at(-2) < t[0]) s.push(...t);
  }
  return s;
})();
/* la hauteur de ce sol, à cet endroit */
export const solDuFond = x => {
  let i = 0;
  while (CHEMIN[i + 2] <= x) i += 2;
  const [a, b, c, d] = CHEMIN.slice(i, i + 4);
  return b + ((d - b) * (x - a)) / (c - a);
};
/* ce sol, d'ici à là, et la terre dessous : ce que le moteur en connaît */
export const terre = (a, b) => {
  const i = CHEMIN.findIndex((v, i) => i % 2 === 0 && v >= a),
    p = CHEMIN.slice(
      i,
      CHEMIN.findIndex((v, i) => i % 2 === 0 && v > b),
    );
  return [...p, p.at(-2), BAS + 40, p[0], BAS + 40];
};
/* la montagne et le fond, tels que le moteur les connaît */
export const MASSIF = [
  -60,
  HAUT,
  PARVIS.x0,
  HAUT,
  PARVIS.x0,
  PARVIS.y,
  PARVIS.x1,
  PARVIS.y,
  ...PENTE,
  ...CHEMIN.slice(
    0,
    CHEMIN.findIndex((v, i) => i % 2 === 0 && v > LARGEUR + 40),
  ),
  LARGEUR + 40,
  BAS + 40,
  -60,
  BAS + 40,
];
