/* ═════════════ CE QU'ELLE DONNE ═════════════
   Tout au bout, elle pose sa flamme sur celle qui dort, et lui donne toute sa lumière : elle passe par la flamme, grain à grain, comme le sable d'un sablier.
   Dans le rêve, cette lumière descend dans l'eau ; l'image se retourne, et la voilà qui monte, des pieds de celle qui dort jusqu'à son visage.
   Tout se lit à partir de t, le temps depuis que la flamme a touché l'eau. Rien n'est retenu d'une image à l'autre. */
import { borne, doux, entre, halo, hasard, lumiere, poly } from '../film/dessin.js';
import { EVEIL } from './plan.js';

const { sin, PI } = Math,
  VOL = 3.2, // ce que met un grain, d'elle à celle qui dort
  COL = [0.42, 0.5], // quand il passe d'une flamme à l'autre, en parts de ce temps
  RESTE = 1.5, // ce qu'il brille encore, une fois posé
  /* elle, penchée sur sa lanterne ; et celle qui dort, des pieds au visage : depuis là où elles sont, quand elles regardent vers la droite */
  PENCHEE = [
    [-1, -30],
    [2, -26],
    [-2, -21],
    [3, -15],
    [6, -9],
    [-5, -13],
    [-5, -7],
    [4, -6],
    [-2, -2],
  ],
  COUCHEE = [
    [-20, -2.5],
    [-8, -5.5],
    [4, -8.5],
    [14.5, -12],
  ];
const GRAINS = Array.from({ length: 72 }, (_, i) => {
  const k = i / 71,
    [x, y] = PENCHEE[Math.floor(hasard(i, 1) * PENCHEE.length)];
  return {
    k,
    part: entre(...EVEIL.don, k ** 0.9) + 0.25 * hasard(i, 2),
    de: [x + 4 * hasard(i, 3) - 2, y + 4 * hasard(i, 4) - 2],
    serre: 2.4 * hasard(i, 5) - 1.2, // de combien il passe à côté du milieu de la flamme
    arc: 9 + 15 * hasard(i, 6),
    vers: [5 * hasard(i, 7) - 2.5, 3.4 * hasard(i, 8) - 1.7],
    taille: 0.7 + 0.75 * hasard(i, 9) ** 2,
  };
});
/* où est, le long de celle qui dort, ce qui va de ses pieds (0) à son visage (1) */
const lelong = k => {
  const q = k * (COUCHEE.length - 1),
    i = Math.min(COUCHEE.length - 2, Math.floor(q));
  return COUCHEE[i].map((v, j) => entre(v, COUCHEE[i + 1][j], q - i));
};
/* la part de sa lumière qu'elle a donnée ; et celle que l'autre a reçue */
export const donne = t => doux(t, EVEIL.don[0] + 0.3, EVEIL.don[1] + 1.4);
export const recu = t => doux(t, EVEIL.don[0] + VOL * COL[1], EVEIL.don[1] + VOL);
/* à chaque pas de plus vers son visage, une note : celles qu'on a déjà entendues */
export const NOTES = 7;
export const notes = t => Math.floor(borne((t - EVEIL.don[0] - VOL) / (EVEIL.don[1] - EVEIL.don[0]), -1, 1) * (NOTES - 1) + 1);

/* elle : où elle est ; flammes : la sienne, et celle qui s'allume ; l'autre : d'un point de celle qui dort, où on le voit */
export const grains = (t, elle, [haute, basse], autre) => {
  const L = [];
  for (const q of GRAINS) {
    const s = (t - q.part) / VOL,
      pose = (t - q.part - VOL) / RESTE;
    if (s <= 0 || pose >= 1) continue;
    const [u, v] = lelong(q.k),
      fin = autre(u + q.vers[0], v + q.vers[1]);
    let x, y;
    if (s < COL[0]) {
      /* il se détache d'elle, et tombe de plus en plus vite vers le col */
      const k = (s / COL[0]) ** 2.1;
      x = entre(elle[0] + q.de[0], haute[0] + q.serre, k) + 2.2 * sin(PI * k) * q.serre;
      y = entre(elle[1] + q.de[1], haute[1], k);
    } else if (s < COL[1]) {
      const k = (s - COL[0]) / (COL[1] - COL[0]);
      x = haute[0] + q.serre * (1 - 0.6 * sin(PI * k));
      y = entre(haute[1], basse[1], k);
    } else {
      /* puis il s'étale, de plus en plus lent, passe au-dessus d'elle et s'y pose */
      const k = 1 - (1 - borne((s - COL[1]) / (1 - COL[1]), 0, 1)) ** 2.4,
        haut = (1 - k) * k * 4;
      x = entre(basse[0] + q.serre, fin[0], k);
      y = entre(basse[1], fin[1], k) + q.arc * haut * Math.sign(basse[1] - haute[1]);
    }
    L.push({ x, y, q, a: pose > 0 ? (1 - pose) ** 1.6 : doux(s, 0, 0.16), pose: borne(pose, 0, 1) });
  }
  lumiere(() => {
    for (const { x, y, q, a, pose } of L)
      halo('#ffb454', x, y, 4.5 * q.taille + 7 * doux(pose, 0, 0.25), 0.34 * a * (1 - 0.74 * doux(pose, 0, 0.3)), 3);
  });
  for (const { x, y, q, a, pose } of L) {
    const l = q.taille * (1 - 0.7 * doux(pose, 0, 0.5));
    poly('#ffe2a4', [x, y - 1.4 * l, x + 0.85 * l, y, x, y + 1.4 * l, x - 0.85 * l, y], a);
  }
};
