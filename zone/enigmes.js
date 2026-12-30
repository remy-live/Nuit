/* ═════════════ DES ÉNIGMES POUR VOIR ═════════════
   Des salles d'un seul écran, hors de l'histoire. Partout le même but : porter la flamme jusqu'au fanal éteint. L'eau l'éteint ; un fanal allumé la rend.
   Une salle, c'est des données ; ce que les choses font, le moteur le sait déjà. */
import { lieu } from '../monde/niveau.js';
import { barque, greer } from './barque.js';
import { ALLURES } from './ondees.js';

const terre = (...p) => [-60, p[1], ...p, p.at(-2) + 60, p.at(-1), p.at(-2) + 60, 320, -60, 320];
export const salle = q => ({
  nom: q.nom,
  mot: q.mot,
  monter() {
    const { but, depart, feux = [], voile = 0, ...sc } = q,
      N = lieu(
        { L: 380, haut: -160, bas: 260, allure: 1, lampe: [depart[0], depart[1] - 6], torches: [...feux, but], ...sc },
        ...depart,
      ),
      { m, P } = N,
      fanal = m.torches.at(-1),
      e = (N.e = { fin: 0 });
    Object.assign(P, { cire: 1, voile });
    fanal.feu = 0;
    m.vent0 = 0;
    N.lanterne(1);
    P.prendreLampe();
    m.usages.push({
      nom: 'allumer le fanal',
      x: fanal.x,
      y: fanal.y,
      r: 34,
      duree: 1,
      geste: 'leve',
      quand: () => !fanal.feu && P.lampe && m.lampe.feu > 0,
      fais() {
        fanal.feu = 1;
        e.fin = 0.001;
        m.sons.push('feu');
      },
    });
    /* des torches éteintes, qu'elle peut allumer en chemin */
    for (const [x, y] of q.eteintes || []) {
      const t = { x, y, feu: 0 };
      m.torches.unshift(t);
      m.usages.push({
        nom: 'allumer la torche',
        x,
        y,
        r: 20,
        duree: 1,
        geste: 'leve',
        quand: () => !t.feu && P.lampe && m.lampe.feu > 0,
        fais() {
          t.feu = 1;
          m.sons.push('feu');
        },
      });
    }
    m.ennemis = (q.ennemis || []).map(o => ({ ondee: Ondee, meduses: Meduses })[o.k](m, P, o));
    q.regler?.(N);
    N.essai = 1;
    N.vivre = dt => {
      for (const q of m.ennemis || []) q.pas();
      if (e.fin && (e.fin += dt) > 2.4) N.fini = 1;
    };
    N.poser();
    return N;
  },
});

export const ENIGMES = [
  salle({
    nom: 'Les deux caisses',
    mot: 'Une pour le trou, une pour la marche.',
    depart: [62, 150],
    but: [352, 53],
    rocs: [[-60, 60, 0, 60, 0, 152, -60, 152], terre(0, 150, 190, 150, 191, 167, 238, 167, 239, 150, 300, 150, 301, 82, 380, 82)],
    objets: [
      { k: 'caisse', x: 15, y: 138, w: 26, h: 25 },
      { k: 'caisse', x: 122, y: 141, w: 43, h: 17 },
    ],
  }),
  salle({
    nom: 'L’écluse',
    mot: 'Ce qui l’enferme peut la porter.',
    depart: [60, 190],
    but: [18, 66],
    feux: [[128, 106]],
    rocs: [[-60, 95, 40, 95, 41, 190, 146, 190, 146, 62, 164, 62, 165, 190, 256, 190, 257, 62, 440, 62, 440, 320, -60, 320]],
    eaux: [[165, 74, 257, 190, 1]],
    robinets: [{ src: [172, 186], x: 138, y: 146, l: 9, tuyau: [172, 178, 172, 140, 138, 140, 138, 144], prise: [128, 158] }],
    objets: [{ k: 'caisse', x: 92, y: 183, w: 48, h: 13, d: 0.26 }],
  }),
  salle({
    nom: 'La flamme au sec',
    mot: 'Elle sait nager. La lanterne, non.',
    depart: [40, 150],
    but: [352, 121],
    feux: [[14, 121]],
    rocs: [terre(0, 150, 110, 150, 111, 196, 300, 196, 301, 150, 380, 150), [160, -160, 270, -160, 270, 110, 160, 110]],
    eaux: [[112, 161, 300, 195]],
    objets: [{ k: 'caisse', x: 142, y: 157, w: 56, h: 12, d: 0.26 }],
    ventilateurs: [{ x: 70, y: 141, dir: [1, 0], r: 9, V: 22, P: 260, arret: 1, pied: 150, prise: [84, 128] }],
  }),
  salle({
    nom: 'Le puits de vent',
    mot: 'Son ciré est une voile.',
    voile: 1,
    depart: [40, 150],
    but: [352, -15],
    rocs: [terre(0, 150, 214, 150, 215, 190, 258, 190, 259, 14, 380, 14)],
    ventilateurs: [{ x: 236.5, y: 187, dir: [0, -1], r: 21, V: 34, P: 300 }],
    objets: [{ k: 'caisse', x: 233, y: 141, w: 51, h: 17, d: 0.8 }],
  }),
  salle({
    nom: 'Le tunnel noyé',
    mot: 'Un vieux mur retient toute cette eau.',
    depart: [150, 110],
    but: [352, 81],
    feux: [[172, 81]],
    rocs: [
      [-60, 110, 29, 110, 30, 242, 140, 242, 141, 192, 300, 192, 301, 110, 440, 110, 440, 320, -60, 320],
      [100, 110, 190, 110, 190, 150, 100, 150],
      [230, -160, 262, -160, 262, 158, 230, 158],
    ],
    echelles: [
      { x: 93, y0: 110, y1: 242, s: 1 },
      { x: 198, y0: 110, y1: 192, s: -1 },
      { x: 293, y0: 110, y1: 192, s: 1 },
    ],
    murs: [{ x0: 166, y0: 150, x1: 190, y1: 192, rangs: 2, cols: 2 }],
    eaux: [[190, 125, 300, 191]],
  }),
  salle({
    nom: 'La bascule',
    mot: 'Ce qui tombe d’un côté monte de l’autre. Il faudrait tirer la caisse de loin.',
    depart: [30, 50],
    but: [352, 27],
    rocs: [terre(0, 50, 130, 50, 131, 160, 284, 160, 285, 56, 380, 56)],
    objets: [{ k: 'caisse', x: 110, y: 37, w: 26, h: 26, d: 0.6 }],
    bascules: [[206, 136, 132]],
    poteaux: [[206, 160, 206, 137]],
    /* une corde, posée en plis : nouée à la caisse, elle va jusqu'à l'autre bout de la planche */
    cordes: [
      {
        pts: [
          [90, 48.8],
          [8, 48.8],
          [90, 48.8],
          [58, 48.8],
        ],
      },
    ],
  }),
];

/* ═════════════ LE FEU ET LA PLUIE ═════════════ ce qui brûle, ce qui saute, et ce qui l'en empêche */
export const FEU = [
  salle({
    nom: 'Les deux cordes',
    mot: 'La blonde porte, la rouge court. Le levier fait pleuvoir.',
    L: 560,
    depart: [40, 150],
    but: [520, 121],
    feux: [[16, 121]],
    rocs: [
      [-60, 150, 128, 150, 129, 186, 186, 186, 187, 150, 620, 150, 620, 320, -60, 320],
      [96, 4, 222, 4, 222, 14, 96, 14],
      [402, -160, 620, -160, 620, 84, 402, 84],
      [262, 84, 330, 84, 330, 92, 262, 92],
    ],
    leviers: [{ x: 76, y: 150, agit: [['pluie', 0.8]] }],
    objets: [
      { k: 'caisse', x: 160, y: 92, w: 40, h: 34, anneaux: [[0, -17]] },
      { k: 'dynamite', x: 388, y: 144, w: 17, h: 11, petit: 1, d: 0.9, anneaux: [[-8, -4]] },
    ],
    poulies: [[153, 24, 7]],
    cordes: [
      {
        pts: [
          [104, 140],
          [146, 24],
          [153, 17],
          [160, 24],
          [160, 75],
        ],
        de: [104, 140],
        a: { o: 0, u: 0, v: -17 },
        seche: 1,
      },
      {
        pts: [
          [232, 148.5],
          [368, 148.5],
          [380, 140],
        ],
        a: { o: 1, u: -8, v: -4 },
        meche: 1,
      },
    ],
    murs: [{ x0: 402, y0: 84, x1: 426, y1: 150, rangs: 4, cols: 2, scelle: 1, joint: 200 }],
  }),
  salle({
    nom: 'Sous l’averse',
    mot: 'Il pleut, et il pleuvra toujours. Il manque un bout de toit.',
    L: 500,
    pluie: 0.5,
    depart: [40, 150],
    but: [470, 121],
    rocs: [
      /* le sol penche, l'eau s'en va par une fente, tant que rien ne la bouche ; le toit s'arrête avant la falaise */
      [-60, 150, 141, 150, 141, 226, 151, 226, 151, 155, 272, 150, 560, 150, 560, 340, -60, 340],
      [128, 92, 254, 92, 254, 100, 128, 100],
      [281, -160, 560, -160, 560, 100, 281, 100],
      [-60, 88, 60, 88, 60, 96, -60, 96],
    ],
    fuites: [{ x0: 141, x1: 151, y0: 152, y1: 226, debit: 150 }],
    echelles: [{ x: 121, y0: 92, y1: 150, s: 1 }],
    objets: [
      { k: 'caisse', x: 200, y: 82, w: 74, h: 19, d: 0.3 },
      { k: 'dynamite', x: 344, y: 144, w: 17, h: 11, petit: 1, d: 0.9, souffle: 104, anneaux: [[-8, -4]] },
    ],
    cordes: [
      {
        pts: [
          [204, 150],
          [324, 148.5],
          [336, 140],
        ],
        a: { o: 1, u: -8, v: -4 },
        meche: 1,
      },
    ],
    murs: [
      { x0: 283, y0: 100, x1: 307, y1: 150, rangs: 3, cols: 2, scelle: 1, joint: 900, perce: 1 },
      { x0: 402, y0: 100, x1: 424, y1: 150, rangs: 3, cols: 2, scelle: 1, joint: 200 },
    ],
  }),
];

/* ═════════════ L'EAU, LA LUMIÈRE, LES LEVIERS ═════════════ la lanterne ne fait pas que voir : l'eau la suit */
export const ATTIRANCE = [
  salle({
    nom: 'La barque aux deux lanternes',
    mot: 'Derrière, la lumière pousse. Devant, elle retient. Des deux côtés, elle porte.',
    L: 560,
    depart: [40, 150],
    but: [500, 55],
    feux: [[14, 121]],
    rocs: [[-60, 150, 76, 150, 77, 230, 424, 230, 425, 84, 620, 84, 620, 320, -60, 320]],
    eaux: [[77, 161, 425, 230]],
    objets: [barque(132, 158)],
    regler: greer,
  }),
  salle({
    nom: 'Par-dessus le mur',
    mot: 'Un crochet, juste au-dessus. L’eau monte vers la lumière.',
    L: 420,
    depart: [40, 110],
    but: [360, 47],
    feux: [[14, 81]],
    rocs: [
      [
        -60, 110, 102, 110, 102, 118, 40, 118, 40, 196, 150, 196, 150, 118, 166, 118, 166, 160, 248, 160, 248, 76, 480, 76, 480,
        320, -60, 320,
      ],
      [110, -160, 156, -160, 156, 46, 110, 46],
    ],
    crocs: [[118, 71]],
    eaux: [[40, 126, 150, 196, 1]],
    objets: [{ k: 'caisse', x: 207, y: 153, w: 68, h: 12, d: 0.26 }],
  }),
  salle({
    nom: 'L’ascenseur',
    mot: 'Ouvre la vanne. Puis monte sur la caisse, et garde la lanterne.',
    depart: [30, 110],
    but: [338, 63],
    feux: [[14, 81]],
    rocs: [
      [-60, 110, 60, 110, 60, 206, 262, 206, 262, 92, 460, 92, 460, 320, -60, 320],
      [60, 110, 200, 110, 200, 116, 60, 116],
      [200, 110, 214, 110, 214, 184, 200, 184],
      [186, -160, 230, -160, 230, 76, 186, 76],
    ],
    vantaux: [{ x: 207, y0: 184, y1: 206 }],
    leviers: [{ x: 120, y: 110, agit: [['vantaux', 0]], cable: [120, 113, 207, 113, 207, 160] }],
    echelles: [{ x: 221, y0: 142, y1: 204, s: -1 }],
    eaux: [
      [60, 142, 200, 206, 1],
      [214, 196, 262, 206, 1],
    ],
    objets: [{ k: 'caisse', x: 244, y: 188, w: 30, h: 12, d: 0.26 }],
  }),
  salle({
    nom: 'La roue et la porte',
    mot: 'La porte ne tient que tant que la roue tourne.',
    L: 460,
    depart: [30, 150],
    but: [430, 121],
    feux: [[14, 121]],
    rocs: [
      [-60, 150, 212, 150, 212, 236, 258, 236, 258, 150, 520, 150, 520, 320, -60, 320],
      [98, 52, 106, 52, 106, 88, 196, 88, 196, 96, 98, 96],
      [352, -160, 364, -160, 364, 100, 352, 100],
    ],
    eaux: [[106, 58, 191, 88, 1]],
    vantaux: [
      { x: 194, y0: 52, y1: 88 },
      { x: 358, y0: 100, y1: 150 },
    ],
    roues: [{ x: 232, y: 132, r: 21, n: 10, porte: 1 }],
    leviers: [{ x: 66, y: 150, agit: [['vantaux', 0]], cable: [66, 147, 92, 147, 92, 46, 194, 46] }],
  }),
];

/* ═════════════ LE SABLIER ═════════════ (une idée de Rémy) la porte ne s'ouvre qu'autant qu'il reste d'eau en haut */
export const TEMPS = [
  salle({
    nom: 'Le sablier',
    mot: 'La porte s’ouvre tant qu’il reste de l’eau en haut.',
    L: 520,
    large: 1.4,
    depart: [36, 150],
    but: [486, 121],
    feux: [[14, 121]],
    rocs: [
      [-60, 150, 580, 150, 580, 320, -60, 320],
      [-60, -78, 70, -78, 70, -26, 132, -26, 132, -72, 142, -72, 142, -14, 60, -14, 36, -4, -60, -4],
      [404, -160, 416, -160, 416, 100, 404, 100],
    ],
    eaux: [[70, -68, 132, -26, 1]],
    robinets: [{ src: [124, -28], x: 216, y: -4, l: 1.2, tuyau: [124, -26, 124, -9, 216, -9, 216, -6], prise: [160, -9] }],
    leviers: [{ x: 84, y: 150, agit: [['robinets', 0]], cable: [84, 147, 160, 147, 160, -9] }],
    vantaux: [{ x: 410, y0: 100, y1: 150 }],
    sabliers: [
      { x: 216, y: 76, w: 34, h: 62, col: 1.6, sol: 150, porte: 0, prise: [196, 126], cable: [216, 76, 216, 153, 410, 153] },
    ],
  }),
];

/* ═════════════ LES ENNEMIS D'EAU ═════════════ on ne les tue pas : on leur donne une autre lumière, ou on rend l'eau à l'eau */
const chezLOndee = (nom, mot, allure, plafond = 108) =>
  salle({
    nom,
    mot,
    L: 520,
    depart: [40, 150],
    but: [480, 121],
    feux: [[14, 121]],
    rocs: [
      [-60, 150, 296, 150, 297, 206, 340, 206, 341, 150, 580, 150, 580, 320, -60, 320],
      [150, plafond, 226, plafond, 226, plafond + 6, 150, plafond + 6],
    ],
    eaux: [[297, 166, 341, 206, 1]],
    objets: [{ k: 'caisse', x: 116, y: 139, w: 24, h: 22 }],
    ennemis: [{ k: 'ondee', x: 236, y: 150, w: 28, allure }],
  });
export const ENNEMIS = [
  chezLOndee('L’ondée', 'Elle suit la flamme pour l’éteindre. Rends-la à l’eau.'),
  salle({
    nom: 'Les méduses',
    mot: 'Elles montent vers ce qui brille. Dessous, il n’y a plus personne.',
    L: 600,
    depart: [40, 150],
    but: [560, 121],
    feux: [
      [14, 121],
      [512, 121],
    ],
    eteintes: [[238, 54]],
    rocs: [
      [-60, 150, 110, 150, 111, 236, 400, 236, 401, 150, 620, 150, 620, 320, -60, 320],
      [107, 84, 252, 84, 252, 92, 107, 92],
    ],
    eaux: [[111, 160, 401, 236]],
    echelles: [
      { x: 100, y0: 84, y1: 150, s: 1 },
      { x: 394, y0: 150, y1: 200, s: 1 },
    ],
    ennemis: [
      {
        k: 'meduses',
        porte: 172,
        L: [
          [204, 180],
          [226, 214],
          [252, 186],
          [276, 216],
          [300, 184],
          [322, 210],
        ],
      },
    ],
  }),
];
/* huit façons de la peindre, à choisir */
export const ONDEES = ALLURES.map(q => chezLOndee(...q, 92));
