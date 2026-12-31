/* ═════════════ LE BOUT DE LA VILLE ═════════════
   Quelqu'un vient d'ouvrir la trappe du grand puits. Le temps qu'elle se hisse dehors, il court déjà vers le bout de la rue. Au bord du vide, il se retourne ; quand sa lumière approche, il saute à la corde de la potence, et la nuit le prend.
   Il n'y a pas d'autre chemin : elle descend par où il est parti. */
import { borne, entre } from '../film/dessin.js';
import { Greve } from '../greve/niveau.js';
import { K, enX, enY } from '../monde/plan.js';
import { lieu } from '../monde/niveau.js';
import { X, Y } from '../quartier/plan.js';
import { GRAND, PLATEAU_HAUT, lampeDeNiche } from '../grotte/plan.js';
import { Decor } from './decor.js';
import { BOUT, CHAMBRE, CORDE, FOND, LARGE, PAROI, PUITS, SOL } from './plan.js';

const DX = 80 - enX(X + LARGE[0]), // le moteur compte depuis le bord du monde
  px = u => enX(X + u) + DX,
  py = v => enY(-(Y + v)),
  points = p => p.map((v, k) => (k % 2 ? py(v) : px(v)));
const LAMPE = lampeDeNiche(GRAND.niches[2]);
/* le marin : où il est quand elle sort, où il attend, ses vitesses en mètres par seconde */
const DEPART = 103.6,
  GUET = 122.9,
  COURSE = 6.4,
  PEUR = [4, 7.5]; // à cette distance d'elle, il saute : de plus loin, si sa lanterne est allumée

/* depart : 'corde', au bord du vide, quand on commence plus loin */
export function Rempart({ depart = null } = {}) {
  const debut = depart ? [118, SOL] : [(PUITS.de + PUITS.a) / 2, PUITS.y],
    N = lieu(
      {
        nom: 'Le bout de la ville',
        L: px(LARGE[1]),
        haut: py(SOL + 12),
        bas: py(FOND),
        allure: 1,
        gardeLampe: 1,
        lampe: [px(debut[0]), py(debut[1]) - 6],
        rocs: [
          points([
            ...[LARGE[0], SOL, ...CHAMBRE],
            ...PAROI.filter((_, i, p) => p[i | 1] > FOND),
            ...[PAROI[PAROI.length - 4], FOND, LARGE[0], FOND],
          ]),
        ],
        eaux: [[px(GRAND.de), py(PUITS.eau), px(GRAND.a + GRAND.creuse + 0.2), py(0.3), 1]],
        /* la pluie part dans les caniveaux */
        recoltes: [[0, px(LARGE[1]), 0]],
        torches: [LAMPE.map((v, k) => (k ? py(v) : px(v)))],
        objets: [
          {
            ...{ k: 'caisse', x: px(PLATEAU_HAUT.x), y: py(PUITS.y - PLATEAU_HAUT.h / 2), fixe: 1 },
            ...{ w: PLATEAU_HAUT.l * K, h: PLATEAU_HAUT.h * K },
          },
        ],
        cordes: [
          {
            pts: [
              [px(CORDE.x), py(CORDE.haut)],
              [px(CORDE.x), py(CORDE.bas)],
            ],
            de: [px(CORDE.x), py(CORDE.haut)],
          },
        ],
      },
      px(debut[0]),
      py(debut[1]) - 0.3,
    ),
    { m, P } = N,
    corde = m.cordes[0],
    /* lui : x, y en mètres ; quoi : ce qu'il fait ; depuis quand ; pas : où il en est de sa foulée */
    il = { x: DEPART, y: SOL, quoi: depart ? 'parti' : 'court', t: 0, pas: 0, v: 0, sens: 1, debout: 0 },
    e = (N.e = { t: 0, fin: 0, carte: 0, il });
  m.torches[0].feu = 1;
  P.cire = 1;
  P.f = 1;
  m.vent0 = 0;
  m.sc.decor = Decor(N, { px, py, DX });
  N.lanterne(1);
  P.prendreLampe();

  const changer = quoi => Object.assign(il, { quoi, t: 0 });
  const faire = {
    /* il court, et ralentit au bord */
    court(dt) {
      const reste = GUET - il.x;
      il.v += (borne(reste * 2.4, 0.4, 1) * COURSE - il.v) * Math.min(1, dt * 7);
      il.x += il.v * dt;
      const avant = il.pas;
      il.pas += (il.v * dt) / 2.5;
      if (Math.floor(avant * 2) !== Math.floor(il.pas * 2))
        m.sons.push(['choc', 0.12 + 0.1 * borne((14 - (il.x - N.ou().x)) / 14, 0, 1), 'pierre']);
      il.debout = borne((1.2 - reste) / 1.1, 0, 1);
      if (reste < 0.08) changer('guette');
    },
    /* il se retourne vers la lumière, jusqu'à ce qu'elle soit trop près */
    guette() {
      il.debout = 1;
      if (il.t > 0.35) il.sens = -1;
      if (il.t > 0.9 && il.x - N.ou().x < PEUR[m.lampe.feu ? 1 : 0]) changer('saute');
    },
    /* un pas d'élan, puis le vide, les mains devant */
    saute(dt) {
      il.sens = 1;
      il.debout = borne(1 - il.t / 0.2, 0, 1);
      if (il.t < 0.3) {
        il.x += 3.4 * dt;
        il.pas += dt * 1.6;
        return;
      }
      const k = borne((il.t - 0.3) / 0.42, 0, 1);
      il.x0 ??= il.x;
      il.x = entre(il.x0, CORDE.x, k);
      il.y = SOL + 1.5 * k - 1.2 * k * k;
      if (k < 1) return;
      changer('file');
      il.v = 0.6;
      m.sons.push('tissu');
      /* la corde prend son élan */
      for (let i = 8; i < 70; i++) corde.vx[i] += 95 * Math.sin((Math.PI * i) / 78);
      corde.dort = 0;
    },
    /* il se laisse filer dans le noir */
    file(dt) {
      il.v = Math.min(9, il.v + 7 * dt);
      il.y -= il.v * dt;
      const i = borne(
        Math.round(((py(il.y + 1.2) - corde.y[0]) / (corde.y.at(-1) - corde.y[0])) * (corde.x.length - 1)),
        0,
        corde.x.length - 1,
      );
      il.x = (corde.x[i] - px(0)) / K;
      if (il.y < CORDE.bas + 2) changer('parti');
    },
    parti() {},
  };
  N.vivre = dt => {
    e.t += dt;
    il.t += dt;
    faire[il.quoi](dt);
    m.pluie = 0.5;
    m.averse = e.carte ? [px(LARGE[0]), px(LARGE[1]), py(SOL + 11)] : [P.x - 400, P.x + 400, Math.min(P.y - 330, py(SOL + 3))];
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    /* sur la corde, assez bas : on recule, et on voit d'où elle vient, et combien il reste */
    if (e.fin || (P.mode === 'corde' && P.y > py(BOUT))) {
      e.fin += dt;
      e.carte = e.fin > 0.8 ? 1 : 0;
      if (e.fin > 9.5) N.passe = () => Greve();
    }
  };
  /* elle se hisse hors du puits d'elle-même ; à la fin, elle se laisse descendre */
  const sort = () => (e.t < 0.25 ? 1 : e.t < 1.1 && P.y > py(SOL) + 4 ? { r: 1, u: 1, up: e.t < 0.3 ? 1 : 0 } : 0);
  N.occupe = () => (e.fin ? { d: e.fin % 1.4 < 0.9 ? 1 : 0 } : depart ? 0 : sort());
  N.essai = 1;
  /* où elle est, dans les mesures de la ville (pour les essais) */
  N.ou = () => ({ x: (P.x - px(0)) / K, y: (py(0) - P.y) / K });
  e.t = -40 / 60;
  N.poser(40);
  Object.assign(il, { x: DEPART, quoi: depart ? 'parti' : 'court', t: 0, pas: 0, v: 3 });
  e.t = 0;
  return N;
}
