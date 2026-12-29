/* ═════════════ DES ÉNIGMES POUR VOIR ═════════════
   Des salles d'un seul écran, hors de l'histoire. Partout le même but : porter la flamme jusqu'au fanal éteint. L'eau l'éteint ; un fanal allumé la rend.
   Une salle, c'est des données ; ce que les choses font, le moteur le sait déjà. */
import { lieu } from '../monde/niveau.js';

const terre = (...p) => [-60, p[1], ...p, p.at(-2) + 60, p.at(-1), p.at(-2) + 60, 320, -60, 320];
const salle = q => ({
  nom: q.nom,
  mot: q.mot,
  monter() {
    const { but, depart, feux = [], ...sc } = q,
      N = lieu(
        { L: 380, haut: -160, bas: 260, allure: 1, lampe: [depart[0], depart[1] - 6], torches: [...feux, but], ...sc },
        ...depart,
      ),
      { m, P } = N,
      fanal = m.torches.at(-1),
      e = (N.e = { fin: 0 });
    P.cire = 1;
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
    q.regler?.(N);
    N.essai = 1;
    N.vivre = dt => {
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
    depart: [40, 150],
    but: [352, 31],
    rocs: [terre(0, 150, 214, 150, 215, 190, 258, 190, 259, 60, 380, 60)],
    ventilateurs: [{ x: 236.5, y: 187, dir: [0, -1], r: 21, V: 30, P: 200 }],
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
    mot: 'Ce qui tombe d’un côté monte de l’autre.',
    depart: [30, 100],
    but: [352, 41],
    rocs: [terre(0, 100, 130, 100, 131, 160, 284, 160, 285, 70, 380, 70)],
    objets: [{ k: 'caisse', x: 92, y: 88, w: 24, h: 24 }],
    bascules: [[206, 136, 132]],
    poteaux: [[206, 160, 206, 137]],
  }),
];
