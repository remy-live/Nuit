/* ═════════════ LA GLACE, LA VAPEUR ET LA GRANDE LAMPE ═════════════ (des idées de Rémy)
   L'eau gelée se marche, se pousse et se porte ; en vapeur, elle passe par les tuyaux ; et une lumière assez forte l'arrache à son lit.
   Aucune eau ne se perd : celle qu'on emporte d'ici arrive là-bas. */
import { salle } from './enigmes.js';

export const ETATS = [
  salle({
    nom: 'Le pont de glace',
    mot: 'La lumière bleue n’attire pas l’eau : elle la fige.',
    L: 440,
    depart: [36, 150],
    but: [404, 121],
    feux: [[14, 121]],
    rocs: [
      [-60, 150, 120, 150, 121, 214, 280, 214, 281, 150, 500, 150, 500, 320, -60, 320],
      [130, -160, 270, -160, 270, 40, 262, 52, 138, 52, 130, 40],
    ],
    eaux: [[121, 156, 280, 214]],
    froids: [{ x: 200, y: 104, R: 82, pas: 16, ep: 13, tige: 54 }],
    leviers: [{ x: 90, y: 150, agit: [['froids', 0]], cable: [90, 147, 112, 147, 112, 46, 200, 46] }],
  }),
  salle({
    nom: 'Le marchepied',
    mot: 'Gelée, l’eau tient dans les bras. Près d’une flamme, pas longtemps.',
    L: 420,
    depart: [170, 150],
    but: [380, 35],
    feux: [[206, 121]],
    rocs: [
      [-60, 100, 81, 100, 82, 194, 118, 194, 119, 150, 290, 150, 290, 64, 480, 64, 480, 320, -60, 320],
      [-60, -160, 130, -160, 130, 60, -60, 60],
    ],
    eaux: [[82, 151, 118, 194]],
    froids: [{ x: 100, y: 110, R: 52, pas: 18, ep: 17, tige: 52 }],
    leviers: [{ x: 156, y: 150, agit: [['froids', 0]], cable: [156, 153, 140, 153, 140, 66, 100, 66] }],
  }),
  salle({
    nom: 'La vapeur',
    mot: 'L’eau ne monte pas dans un tuyau. La vapeur, si.',
    L: 420,
    depart: [130, 150],
    but: [380, 43],
    feux: [[196, 121]],
    rocs: [
      [-60, 150, 28, 150, 28, 184, 90, 184, 91, 150, 254, 150, 254, 178, 288, 178, 288, 72, 480, 72, 480, 320, -60, 320],
      [-60, -160, 106, -160, 106, 126, 96, 126, 84, 92, -60, 92],
      [214, 92, 256, 92, 258, 110, 214, 110],
    ],
    eaux: [[28, 160, 90, 184]],
    objets: [{ k: 'caisse', x: 271, y: 171, w: 26, h: 13, d: 0.3 }],
    chauds: [{ x0: 34, x1: 84, y: 184 }],
    tuyaux: [[48, 104, 48, 24, 271, 24, 271, 40]],
    froids: [{ x: 300, y: 40, R: 40, tige: 60, but: 1, k: 1 }],
    leviers: [{ x: 176, y: 150, agit: [['chauds', 0]], cable: [176, 153, 100, 153, 100, 190, 84, 190] }],
  }),
  salle({
    nom: 'La grande lampe',
    mot: 'Allume-la, et nage.',
    L: 440,
    depart: [36, 150],
    but: [404, 35],
    feux: [
      [14, 121],
      [340, 35],
    ],
    rocs: [[-60, 150, 110, 150, 111, 236, 300, 236, 300, 64, 500, 64, 500, 320, -60, 320]],
    eaux: [[111, 158, 300, 236]],
    grandes: [{ x: 256, y: 88, max: 5200, portee: 160, mat: [[302, 88]] }],
    leviers: [{ x: 80, y: 150, agit: [['grandes', 0]], cable: [80, 153, 104, 153, 104, 242, 306, 242, 306, 88] }],
  }),
  salle({
    nom: 'La rampe',
    mot: 'La lumière lève l’eau. Le froid garde sa forme.',
    L: 400,
    depart: [40, 150],
    but: [350, 36],
    feux: [[14, 121]],
    rocs: [
      [-60, 150, 100, 150, 100, 214, 146, 214, 146, 150, 160, 150, 160, 214, 204, 214, 204, 65, 460, 65, 460, 320, -60, 320],
      [120, -160, 240, -160, 240, 6, 120, 6],
    ],
    crocs: [[170, 111]],
    eaux: [
      [100, 156, 146, 214],
      [160, 156, 204, 214],
    ],
    froids: [{ x: 182, y: 44, R: 112, pas: 9, ep: 11, tige: 38 }],
    leviers: [{ x: 74, y: 150, agit: [['froids', 0]], cable: [74, 147, 92, 147, 92, 0, 182, 0] }],
  }),
];
