/* ═════════════ LE MIROIR, OÙ SONT LES CHOSES ═════════════
   Une épaisseur de doigt d'eau, à perte de vue. Tout se dit en mètres, depuis l'endroit où elle y entre ; zéro est la surface.
   Il y a deux côtés. Ici, les épaves. Dans le reflet, la mer est encore là, et chaque épave est un beau navire, à la même place, au même aplomb.
   Une seule règle : là où sa lanterne a un reflet, la poser sur lui retourne le monde, et elle passe de son côté. Sur du sable, ou quand il y a quelque chose de l'autre côté, il n'y a pas de reflet.
   Une caisse a un reflet, elle aussi : elle est donc des deux côtés. Mais si on la pousse sur le sable, il n'y en a plus qu'une.
   Là-bas le temps avance ; vu d'ici, il revient, lentement. Ce qui flotte au fil du temps va et vient donc, selon le côté où elle est (mobiles.js).
   Ce qui barre la route ici ne la barre pas là-bas. Et tout au bout, son reflet, c'est elle, tombée au pied du navire (voile/) : elle la réveille. */
import { doux } from '../film/dessin.js';
import { K } from '../monde/plan.js';

export const LARGE = [-240, 480]; // rien ne l'arrête, ni d'un côté ni de l'autre
export const OEIL = 3.3; // à quelle hauteur est l'œil qui la regarde
/* la vue : la hauteur du cadre ; de combien elle regarde devant, en parts de sa largeur ; et sa hauteur, tout au bout */
export const VUE = { haut: 300, devant: 0.12, serre: 222 };
/* quand elle la réveille, on est tout près d'elles : la hauteur du cadre, et celle de l'œil, dans la même proportion */
export const AUPRES = { vh: 0.72 * VUE.serre, oeil: 0.72 * OEIL };
export const px = u => (u - LARGE[0]) * K;
export const EPAVES = 0,
  NAVIRES = 1; // les deux côtés de l'eau

/* ── ce qui barre la route ── de, a : d'où à où ; cote : de quel côté de l'eau ; coupe : ses morceaux, si elle peut monter dessus ; sinon, c'est un mur */
/* un grand mât tombé en travers, avec sa voile. Dans le reflet, il est encore debout sur son navire, juste derrière */
const mat = (u, cle) => ({ quoi: 'mat', u, cle, de: u - 2, a: u + 2.1, cote: EPAVES });
/* un navire en travers de la route, vu de la poupe. Ici, il n'en reste que les membrures, et on passe entre elles ; sauf si on dit autre chose (arriere) */
const poupe = (u, cle, o) => ({ ...{ quoi: 'poupe', u, cle, de: u - 3.3, a: u + 3.3, cote: NAVIRES }, ...o });
/* ce qu'il en reste ici, quand il barre aussi la route. rompu : à cette hauteur ; sinon il est entier, éteint, et rien ne s'y grimpe */
const arriere = (u, cle, rompu) => ({
  ...{ quoi: 'arriere', u, cle, rompu, de: u - 3.3, a: u + 3.3, cote: EPAVES },
  coupe: rompu && [
    [
      [-3.25, rompu],
      [3.1, rompu],
      [3.1, 0],
      [-3.25, 0],
    ],
  ],
});
/* le pont de la poupe, et les deux passerelles d'où pendent ses échelles de corde. Au bout, deux montants (garde) : on ne passe que par l'échelle */
export const PONT = 6.4;
export const PASSERELLE = { de: 2.5, a: 3.66, echelle: 3.6, garde: 0.95 };
const coupeDePoupe = [
  [
    [-3.3, 0],
    [-3.3, 3.3],
    [-2.6, PONT],
    [2.6, PONT],
    [3.3, 3.3],
    [3.3, 0],
  ],
  ...[-1, 1].map(s =>
    [
      [PASSERELLE.de, PONT],
      [PASSERELLE.a, PONT],
      [PASSERELLE.a, PONT - 0.16],
      [PASSERELLE.de, PONT - 0.16],
    ].map(([u, v]) => [s * u, v]),
  ),
  ...[-1, 1].map(s =>
    [
      [PASSERELLE.a - 0.08, PONT + PASSERELLE.garde],
      [PASSERELLE.a, PONT + PASSERELLE.garde],
      [PASSERELLE.a, PONT],
      [PASSERELLE.a - 0.08, PONT],
    ].map(([u, v]) => [s * u, v]),
  ),
];
/* de vieilles planches sur des pieux, de ce côté-ci seulement : à bout de bras, une jetée ; au ras de l'eau, un plancher. À son début, une bitte : une caisse ne passe pas par-dessus, elle si */
const BITTE = { large: 0.3, bord: 0.55, haut: 0.42 };
const jetee = (u, long, haut) => ({
  ...{ quoi: 'jetee', u, long, haut, bitte: BITTE, de: u - long, a: u, cote: EPAVES },
  coupe: [
    [-long, 0, haut, 0],
    [BITTE.bord - long, BITTE.bord + BITTE.large - long, haut + BITTE.haut, haut],
  ].map(([a, b, h, bas]) => [
    [a, h],
    [b, h],
    [b, bas],
    [a, bas],
  ]),
});
const PLANCHER = jetee(134, 4.2, 0.42), // au pied du rocher
  JETEE = jetee(190, 6, 1.5); // avant le tonneau
/* une barque tirée au sec : elle monte dedans, marche sur le plancher, et ressort. Une caisse, non. Ici, il n'en reste rien qui dépasse.
   Sa forme n'est dite qu'ici : elle sert au dessin comme à ses pieds. demi : sa demi-longueur ; u, de -1 (la poupe) à 1 : livet(u), la hauteur de son bord ; fond(u), celle de sa quille ; pont : là où commence, à chaque bout, le petit pont ; plancher : sa hauteur, entre les deux ; banc : sa hauteur et sa largeur, contre chaque petit pont. Du plancher au banc, du banc au pont, ce sont des marches : elle les monte en marchant */
export const BARQUE = {
  ...{ demi: 2.05, pont: 0.66, plancher: 0.54, banc: [0.86, 0.44] },
  livet: u => 0.98 + 0.3 * u * u + Math.max(0, 0.1 * u),
  fond: u => 0.04 + 0.2 * u * u,
};
/* sa coupe, là où elle marche : chaque bout, avec son pont et son étrave ; son banc ; puis le plancher */
export const coupeDeBarque = ({ demi, pont, plancher, banc: [haut, large], livet, fond } = BARQUE) => [
  ...[-1, 1].map(s => [
    [s * demi, livet(s)],
    [s * demi * pont, livet(s * pont)],
    [s * demi * pont, 0],
    [s * demi * 0.8, fond(s)],
  ]),
  ...[-1, 1].map(s => [
    [s * demi * pont, haut],
    [s * (demi * pont - large), haut],
    [s * (demi * pont - large), 0],
    [s * demi * pont, 0],
  ]),
  [
    [-demi * pont, plancher],
    [demi * pont, plancher],
    [demi * pont, 0],
    [-demi * pont, 0],
  ],
];
const barque = u => ({ quoi: 'barque', u, de: u - BARQUE.demi, a: u + BARQUE.demi, cote: NAVIRES, coupe: coupeDeBarque() });
/* les trois navires qu'on ne passe ni d'un côté ni de l'autre : il faut monter */
const [MUR, HAUT, VOL] = [160, 196, 226];
export const OBSTACLES = [
  mat(48, 1),
  poupe(78, 2),
  barque(102.3),
  mat(114.6, 3),
  PLANCHER,
  poupe(MUR, 6, { mort: 1 }),
  arriere(MUR, 6, 3.85),
  poupe(HAUT, 7, { mort: 1, coupe: coupeDePoupe, echelles: 1 }),
  arriere(HAUT, 7),
  JETEE,
  poupe(VOL, 8, { mort: 1 }),
  arriere(VOL, 8),
  poupe(272, 5),
];
/* les échelles de corde : de haut en bas. Celle par où elle monte s'arrête trop haut pour qui saute du tonneau au repos */
export const ECHELLES = [
  { u: HAUT - PASSERELLE.echelle, haut: PONT, bas: 4.7, s: 1 },
  { u: HAUT + PASSERELLE.echelle, haut: PONT, bas: 0.35, s: -1 },
];

/* ── ce qui bouge ── (mobiles.js) */
/* une barque qui flotte : elle a un reflet, elle est des deux côtés. Là-bas elle vient, de `de`, jusqu'au navire ; ici elle s'en retourne. v : son allure, en mètres par seconde ; tire : de combien elle est dans l'eau.
   Une caisse derrière elle la retient. Elle est toujours entre la caisse et le navire : ni l'une ni l'autre ne peut passer */
export const BATEAU = { de: 142, a: MUR - 3.3 - BARQUE.demi, v: 1.7, tire: 0.1 };
/* un tonneau, debout dans l'eau : une moitié de chaque côté. Ce qui s'enfonce ici sort là-bas. caisse, elle : ce dont chacune l'enfonce, en mètres ; reste : ce qui en sort toujours */
export const TONNEAU = { u: HAUT - 4.65, rayon: 1.25, long: 3, caisse: 1.15, elle: 0.35, reste: 0.28 };
/* la grande lanterne, de l'autre côté. Sa nacelle monte de bas à haut, et son amarre la retient ; ici, on la voit redescendre dans l'eau. Libre, elle s'en va jusqu'en a, et passe par-dessus la fête. monte, vol : combien de secondes ; demi : sa demi-largeur ; sol : celle de son plancher ; flamme : à quelle hauteur pend la barre qui commande le feu */
export const LANTERNE = {
  ...{ u: 214, a: 264, demi: 1.25, sol: 0.87, bas: 0.3, haut: 5.2, cime: 13.5 },
  ...{ monte: 8, vol: 27, flamme: 1.9 },
};
/* un rocher ne change pas : il est des deux côtés. Trop haut pour elle ; elle redescend par l'autre versant. [u, hauteur]… */
export const ROCHER = [
  [113.5, 0],
  [113.8, 3.56],
  [115.4, 3.7],
  [118.2, 3.62],
  [119.8, 2.7],
  [121.8, 1.5],
  [124, 0],
];
/* du sable sec : rien ne s'y reflète. Sauf dans la mare qui est restée là : juste assez grande pour une caisse. Après elle, encore un peu de sable : qui pousse la caisse droit devant la traverse, et voit son reflet venir, puis s'en aller */
export const SABLE = [99.8, 115];
export const MARE = [107.5, 109.8];
/* les caisses. Ce qui a un reflet est des deux côtés de l'eau ; au sec, ou perchée, une caisse n'est que du côté où on l'a poussée.
   La première : là-bas, la barque l'arrête ; ici, le rocher est derrière le mât : il faut donc la laisser dans la mare, et faire le tour. La deuxième cale la barque : elle attend ici, sur un plancher ; poussée à l'eau, elle est des deux côtés. La troisième est sur la jetée, et va sur le tonneau. h : sur quoi elle est posée */
export const COTE = 1.28;
export const CAISSES = [{ u: 92 }, { u: 132.2, h: PLANCHER.haut, cote: EPAVES }, { u: 187.4, h: JETEE.haut, cote: EPAVES }];

/* ── au bout ── */
export const FIN = 300; // là, dans l'eau, elle dort
export const COQUE = FIN + 6.4; // le navire d'où elle est tombée barre la route
export const SANS = FIN - 26; // passé là, elle n'a plus de reflet
export const VEILLE = 24; // à tant de mètres d'elle, l'eau commence à montrer ce qui est vrai
/* de l'autre côté, le temps avance. Vu d'ici, il recule, et bien plus lentement : c'est l'allure de la fête dans le reflet, et celle de la musique */
export const RECUL = 0.45;
/* le demi-tour, en secondes depuis que la lanterne touche l'eau ; passe : quand elle est de l'autre côté */
export const TOUR = { debut: 0.25, passe: 1.7, fin: 3.1 };
/* le dernier : sa flamme touche celle de l'autre, et elle lui donne toute sa lumière (don.js) ; la nuit tombe sur le rêve ; l'image se retourne comme un sablier, et il s'efface */
export const EVEIL = { don: [0.7, 6], nuit: [0.7, 3.4], tourne: [2, 7.6], efface: [7.3, 9.3], yeux: 9.9, fin: 11.2 };
/* celui du reflet. Il la rejoint, passe où elle est arrêtée, l'attend un peu plus loin ; puis il court au navire, et on ne le voit plus */
export const COMPAGNON = { vient: 31, devance: 39, attend: 57, fuit: 52, disparait: 78 };

/* dans le reflet, une épave redevient navire : la plus lointaine d'abord. Au bout, la plus lointaine s'éteint la dernière. i : son rang, 0 au plus loin, 1 au plus près */
export const vivant = (u, i) => doux(u, 8 + 18 * i, 20 + 18 * i) * (1 - doux(u, FIN - 7 - 12 * i, FIN + 1 - 12 * i));
/* les épaves, au loin : de côté, à quelle distance, et comment. chute : le mât qui lui manque */
export const FLOTTE = [
  [-128, 92, { gite: 0.12, cap: 0.3, cle: 2 }],
  [-34, 90, { gite: 0.11, tangage: 0.02, cap: 0.22 }],
  [22, 74, { gite: -0.09, tangage: -0.03, cap: -0.12 }],
  [92, 96, { gite: 0.1, tangage: -0.02, cap: 0.26, cle: 6 }],
  [142, 74, { gite: -0.11, tangage: 0.02, cap: -0.18, cle: 7 }],
  [212, 92, { gite: 0.12, cap: 0.16, cle: 8 }],
  [268, 78, { gite: -0.09, tangage: 0.02, cap: 0.3, cle: 9 }],
  [-86, 200, { gite: -0.12, cap: -0.3, cle: 4 }],
  [2, 156, { gite: 0.14, cap: 0.4, cle: 3 }],
  [64, 168, { gite: -0.13, tangage: 0.02, cap: 0.05, cle: 10 }],
  [120, 150, { gite: 0.11, cap: -0.26, cle: 11 }],
  [180, 176, { gite: -0.12, tangage: -0.02, cap: 0.34, cle: 12 }],
  [250, 160, { gite: 0.11, cap: -0.1, cle: 13 }],
  [322, 86, { gite: -0.1, tangage: -0.02, cap: -0.22, cle: 16 }],
  [318, 168, { gite: 0.12, cap: 0.28, cle: 17 }],
  [372, 150, { gite: -0.1, cap: -0.1, cle: 18 }],
  [-30, 270, { gite: 0.09, tangage: 0.03, cap: 0.15, cle: 5 }],
  [100, 280, { gite: -0.1, cap: 0.3, cle: 14 }],
  [220, 290, { gite: 0.12, cap: -0.2, cle: 15 }],
  [330, 280, { gite: -0.1, cap: 0.2, cle: 19 }],
  /* et tout près, le long de la route */
  ...[152, 181, 211, 241].map((u, i) => [
    u,
    26 + (i % 2),
    { gite: i % 2 ? 0.07 : -0.06, cap: 0, cle: 30 + i, chute: i % 2 ? 2 : 1 },
  ]),
  ...OBSTACLES.filter(q => q.quoi === 'mat').map(({ u, cle }) => [u + 9, 26, { gite: -0.06, cap: 0, cle: 20 + cle, chute: 1 }]),
];
/* les baleines du reflet : de côté, en hauteur, au loin ; leur taille ; à quelle allure elles vont. Elles font le tour de ce qu'on voit */
export const BALEINES = [
  { x: 58, y: 46, z: 104, taille: 0.6, v: 1.6, a: -0.06, robe: '#456a92' },
  { x: 78, y: 38, z: 116, taille: 0.25, v: 1.6, a: -0.04, robe: '#4f77a0', petit: 1 },
  { x: 176, y: 66, z: 180, taille: 0.34, v: 1.2, a: -0.05, robe: '#3f6289' },
  { x: 214, y: 42, z: 108, taille: 0.52, v: 1.5, a: -0.06, robe: '#426790' },
  { x: 232, y: 34, z: 112, taille: 0.22, v: 1.5, a: -0.04, robe: '#5580a8', petit: 1 },
  { x: 330, y: 52, z: 130, taille: 0.44, v: 1.5, a: -0.05, robe: '#456a92' },
];
