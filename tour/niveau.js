/* ═════════════ AUTOUR DU PHARE ═════════════
   La mer est revenue, plus haut qu'avant. La porte est prise : il reste le dehors, ce que les ouvriers ont laissé, et trois tours à faire dans le vent.
     le vent ne tourne pas, c'est elle : un côté du phare la repousse, l'autre la porte, et face à lui l'air monte le long du mur · les planches cèdent · la mer suit */
import { lieu } from '../monde/niveau.js';
import { doux } from '../film/dessin.js';
import { cadrer, derriere, devant, pas as peindrePas, corde, planche, teinte } from './decor.js';
import { AU_VENT, CORDE, ECHELLES, GALERIE, LONGUEUR, PAS, PLANCHES, cap, marches, ou } from './plan.js';
import { MER, PARVIS, enY } from '../monde/plan.js';

const EPAIS = { roche: 60, granit: 14, pierre: 9, bois: 5, fer: 5, galerie: 12 };
const RAD = Math.PI / 180,
  ANCIENNE = enY(-MER); // elle repart de là où elle était
/* les rafales : l'air se retient, puis pousse. De 0 à 1. */
export const PERIODE = 5.4;
export const rafale = t => doux(t % PERIODE, 0.3, 1.1) * (1 - doux(t % PERIODE, 3.6, 4.4));

/* un pas, et le même un tour plus haut : si elle tombe, c'est sur lui qu'elle tombe */
const encore = q => [0, 360, 720].filter(t => !t || q[1] + t < 1330);
const solide = ([a, b, y0, y1, quoi], tour) => {
  const p = [],
    n = Math.max(1, Math.ceil((b - a) / 8));
  for (let i = 0; i <= n; i++) p.push(ou(a + tour + ((b - a) * i) / n), y0 + ((y1 - y0) * i) / n);
  const e = EPAIS[quoi];
  return [...p, p.at(-2), p.at(-1) + e, p[0], p[1] + e];
};

export function Tour({ feu = 1 } = {}) {
  const sc = {
    nom: 'Autour du phare',
    L: LONGUEUR,
    haut: GALERIE - 220,
    bas: 340,
    lampe: [ou(10), PARVIS.y - 6],
    allure: 1,
    gardeLampe: 1,
    rocs: PAS.flatMap(q => encore(q).map(t => solide(q, t))),
    escaliers: PAS.flatMap(q => encore(q).flatMap(t => marches(q).map(([a, y0, b, y1]) => [ou(a + t), y0, ou(b + t), y1, 1]))),
    echelles: ECHELLES.map(([d, y0, y1]) => ({ x: ou(d) - 9, y0, y1, s: 1, face: 1 })),
    objets: PLANCHES.map(([a, b, y]) => ({
      k: 'planche',
      x: ou((a + b) / 2),
      y: y + 2,
      w: ou(b) - ou(a) - 0.6,
      h: 4,
      mat: 'bois',
      fixe: 1,
      fragile: 1,
    })),
    cordes: [
      {
        pts: [
          [ou(CORDE[0]), CORDE[1]],
          [ou(CORDE[0]), CORDE[2]],
        ],
        de: [ou(CORDE[0]), CORDE[1]],
      },
    ],
  };
  const e = { mer: ANCIENNE, vent: 0, fin: 0, carte: 0 };
  sc.decor = {
    derriere: (g, r, m, P) => derriere(g, e, r, m, P),
    roches: (g, r, m) => peindrePas(g, e, r, m),
    devant: (g, r, m) => devant(g, e, r, m),
    corde,
    cadrer: (r, P, m, k) => cadrer(e, r, P, k),
  };
  const N = lieu(sc, ou(6), PARVIS.y),
    { m, P } = N;
  N.e = e;
  sc.decor.teinte = teinte(m);
  Object.assign(P, { cire: 1, voile: 1 }); // ici, le vent la porte
  N.lanterne(feu);
  P.prendreLampe();
  m.corps.filter(b => b.fragile).forEach((b, i) => (b.dessin = planche(PLANCHES[i])));
  /* le vent, là où on le demande : le long du mur sur les côtés, vers le haut quand on lui fait face */
  m.ventEn = x => {
    const a = (cap(x) - AU_VENT) * RAD,
      v = 3 + 13 * e.vent,
      face = Math.max(0, Math.cos(a));
    return [v * Math.sin(a), -18 * e.vent * face ** 4];
  };
  let haut = PARVIS.y;
  N.occupe = () => e.fin > 0;
  N.vivre = dt => {
    e.vent = rafale(m.t);
    m.vent0 = m.ventEn(P.x)[0] * 0.8;
    /* la mer monte derrière elle, et ne la rattrape jamais tout à fait */
    haut = Math.min(haut, P.sauf[1]);
    e.mer += (Math.max(-250, Math.min(ANCIENNE, haut + 150)) - e.mer) * dt * 0.12;
    /* tombée à la mer : la vague la rend au dernier endroit où elle tenait */
    if (P.y > e.mer + 8 && P.mode === 'libre') {
      m.sons.push('plouf');
      P.revenir();
    }
    /* tombée un tour plus bas : c'est le même endroit, mais plus tôt sur le chemin */
    const d = cap(P.x);
    if (P.sol && !P.sol.b && P.mode === 'libre') {
      const u = cap(P.sol.x),
        ici = PAS.some(
          ([a, b, y0, y1]) => u >= a - 1 && u <= b + 1 && Math.abs(P.y - (y0 + ((y1 - y0) * (u - a)) / (b - a))) < 12,
        );
      if (!ici && d > 300) P.poser(ou(d - 360), P.y, 0, 0);
    }
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    if (e.fin) {
      e.fin += dt;
      e.carte = e.fin > 1.2 ? 1 : 0;
      if (e.fin > 8) N.fini = 1;
    } else if (d > 1118 && P.sol && P.y < GALERIE + 4 && P.mode === 'libre') e.fin = dt;
  };
  /* commencer plus haut : la mer est déjà derrière elle */
  N.poserA = (x, y) => {
    P.poser(x, y - 0.3, 0, 0);
    P.sauf = [x, y];
    haut = y;
    e.mer = Math.max(-250, Math.min(ANCIENNE, y + 150));
  };
  N.poser();
  return N;
}
