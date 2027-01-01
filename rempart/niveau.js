/* ═════════════ LE BOUT DE LA VILLE ═════════════
   On arrive dans le noir : plus une flamme sous la rue, l'eau du puits redescend, et elle avec. Là-haut, une ombre dans le brouillard pose sa lampe, soulève la trappe et la tire de côté. Il allume la lampe, regarde en bas un instant, et s'enfuit. L'eau monte vers cette flamme, et porte Doriane jusqu'à la rue.
   Il court vers le bout de la ville. Au bord du vide, il se retourne ; quand sa lumière approche, il saute à la corde de la potence, et la nuit le prend.
   Il n'y a pas d'autre chemin : elle descend par où il est parti. */
import { borne, doux, entre } from '../film/dessin.js';
import { Greve } from '../greve/niveau.js';
import { K, enX, enY } from '../monde/plan.js';
import { lieu } from '../monde/niveau.js';
import { X, Y } from '../quartier/plan.js';
import { Montee } from '../grotte/montee.js';
import { GRAND, PLATEAU_HAUT } from '../grotte/plan.js';
import { bordDeLaTrappe, deLui, lampePortee } from '../grotte/trappe.js';
import { Decor } from './decor.js';
import { BOUT, CHAMBRE, CORDE, FOND, LAMPE, LARGE, PAROI, PUITS, SOL } from './plan.js';

const DX = 80 - enX(X + LARGE[0]), // le moteur compte depuis le bord du monde
  px = u => enX(X + u) + DX,
  py = v => enY(-(Y + v)),
  points = p => p.map((v, k) => (k % 2 ? py(v) : px(v)));
/* le marin : où il est quand il s'enfuit, où il attend, ses vitesses en mètres par seconde */
const GUET = 122.9,
  COURSE = 6.4,
  PEUR = [4, 7.5]; // à cette distance d'elle, il saute : de plus loin, si sa lanterne est allumée
/* ce qu'il fait là-haut, en secondes : il descend des planches, pose sa lampe, prend le bord, lève, tire ; il allume, il regarde en bas, il s'en va */
const DESCEND = [0.15, 0.9],
  DEPOSE = [0.8, 1.2],
  PREND = [1.25, 1.55],
  LEVE = [1.65, 2.45],
  TIRE = [2.5, 3.2],
  LACHE = [2.62, 2.85],
  ALLUME = [3.1, 3.45],
  REGARDE = [3.55, 3.9],
  FUIT = 4.5,
  ANGLE = 0.34,
  GLISSE = 1.8,
  POSTE = PUITS.a + 0.65, // d'où il l'ouvre
  ANSE = [LAMPE[0], LAMPE[1] + 0.47];
/* où en est la trappe */
const levee = t => ANGLE * doux(t, ...LEVE) * (1 - doux(t, ...TIRE)),
  tiree = t => GLISSE * doux(t, ...TIRE);
/* lui, au temps t */
const ouvre = t => {
  const marche = doux(t, ...DESCEND),
    /* il pousse, et avance d'un pas ; puis il recule */
    x = entre((PUITS.de + PUITS.a) / 2, POSTE, marche) - 0.28 * doux(t, 2.5, 2.85) * (1 - doux(t, 2.9, 3.2)),
    sens = t < 0.15 || (t > PREND[0] && t < ALLUME[0]) || (t > REGARDE[0] && t < FUIT) ? -1 : 1,
    il = { x, y: SOL, sens, phase: 1.3 * marche + 0.5, debout: 1 - 0.5 * doux(t, 0.15, 0.3) * (1 - doux(t, 0.75, 0.95)) },
    la = p => deLui(il, p);
  il.bas = entre(doux(t, ...DEPOSE), 0.3, doux(t, ...LEVE));
  if (t > TIRE[0]) il.bas = entre(entre(0.3, 0.62, doux(t, ...TIRE)), 1, doux(t, ...ALLUME)) * (1 - doux(t, ...REGARDE));
  il.baisse = 0.3 + 0.2 * doux(t, ...REGARDE);
  /* la lampe : dans sa main, puis par terre, éteinte, jusqu'à ce qu'il l'allume */
  const pose = doux(t, ...DEPOSE),
    tenue = lampePortee(il);
  il.lampe = [entre(tenue[0], LAMPE[0], pose), entre(tenue[1], LAMPE[1], pose)];
  const anse = la([il.lampe[0], il.lampe[1] + 0.47]);
  if (t < PREND[0]) Object.assign(il, { mains: [anse, null], tient: 1 - 0.6 * doux(t, DEPOSE[1] - 0.05, PREND[0]) });
  else if (t < ALLUME[0]) {
    const bord = la(bordDeLaTrappe(levee(t), Math.min(tiree(t), tiree(LACHE[0]))));
    Object.assign(il, { mains: [bord, [bord[0] - 1.6, bord[1] - 0.6]], tient: doux(t, ...PREND) * (1 - doux(t, ...LACHE)) });
  } else Object.assign(il, { mains: [la(ANSE), null], tient: doux(t, ...ALLUME) * (1 - doux(t, ...REGARDE)) });
  return il;
};

/* depart : 'corde', au bord du vide, quand on commence plus loin ; suite : ce qu'on reprend de la grotte, l'heure et sa place à elle */
export function Rempart({ depart = null, suite = {} } = {}) {
  const debut = depart ? [118, SOL] : [suite.x ?? (PUITS.de + PUITS.a) / 2, PUITS.y],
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
        eaux: [
          [px(GRAND.de - 0.1), py((depart ? PUITS.haut : PUITS.y) - PUITS.tirant), px(GRAND.a + 0.1), py(PUITS.fond - 0.1), 1],
        ],
        /* la pluie part dans les caniveaux */
        recoltes: [[0, px(LARGE[1]), 0]],
        torches: [[px(LAMPE[0]), py(LAMPE[1])]],
        objets: [
          {
            ...{ k: 'caisse', x: px(PLATEAU_HAUT.x), y: py((depart ? PUITS.haut : PUITS.y) - PLATEAU_HAUT.h / 2) },
            ...{ w: PLATEAU_HAUT.l * K, h: PLATEAU_HAUT.h * K, d: 0.26, mu: 0.6, rails: 1 },
          },
          ...(depart
            ? []
            : [
                {
                  ...{ k: 'planche', x: px((PUITS.de + PUITS.a) / 2), y: py(SOL - PUITS.e / 2), w: (PUITS.a - PUITS.de) * K },
                  ...{ h: PUITS.e * K, mat: 'bois', fixe: 1, trappe: 1 },
                },
              ]),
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
    [lampe] = m.torches,
    plateau = m.corps.find(b => b.rails),
    trappe = m.corps.find(b => b.trappe),
    monter = Montee(m, {
      ...{ g: px(GRAND.de), d: px(GRAND.a), haut: py(SOL), fond: py(PUITS.fond + 0.3) },
      ...{ prendre: q => q, rendre: () => {} },
    }),
    /* lui : x, y en mètres ; quoi : ce qu'il fait ; depuis quand ; pas : où il en est de sa foulée */
    il = { x: 0, y: SOL, quoi: depart ? 'parti' : 'ouvre', t: 0, pas: 0, v: 0, sens: 1, debout: 0 },
    /* t : depuis qu'on est là ; leve, tire : la trappe ; dehors : depuis qu'elle est sortie du trou */
    e = (N.e = {
      t: 0,
      fin: 0,
      carte: 0,
      il,
      leve: 0,
      tire: depart ? GLISSE : 0,
      eau: 0,
      sort: 0,
      dehors: depart ? 9 : 0,
    });
  lampe.feu = depart ? 1 : 0;
  P.cire = 1;
  P.f = 1;
  m.vent0 = 0;
  m.sc.decor = Decor(N, { px, py, DX });
  N.lanterne(depart ? 1 : 0);
  P.prendreLampe();
  if (suite.t) m.t = suite.t;

  const changer = quoi => Object.assign(il, { quoi, t: 0 });
  const faire = {
    ouvre() {},
    /* il court, et ralentit au bord */
    court(dt) {
      const reste = GUET - il.x;
      il.v += (borne(reste * 2.4, 0.4, 1) * COURSE - il.v) * Math.min(1, dt * 1.7);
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
  /* là-haut : la trappe, la lampe qu'il laisse ; puis il court */
  const ouvrir = () => {
    const { t } = e;
    e.leve = levee(t);
    e.tire = tiree(t);
    if (il.quoi === 'ouvre') Object.assign(il, ouvre(t));
    for (const q of [0.5, 0.88]) if (passe(q)) m.sons.push(['choc', 0.25, q < 0.6 ? 'bois' : 'pierre']);
    if (passe(DEPOSE[1])) m.sons.push(['choc', 0.2, 'fer']);
    if (passe(LEVE[0])) m.sons.push(['choc', 0.4, 'bois']);
    if (passe(TIRE[0])) (m.sons.push(['choc', 0.55, 'pierre']), m.retire(trappe));
    if (passe(TIRE[1])) m.sons.push(['choc', 0.3, 'bois']);
    /* elle éclaire le trou, et l'eau la voit */
    if (passe(ALLUME[1])) {
      lampe.feu = 1;
      m.sons.push('feu');
    }
    if (passe(FUIT)) {
      Object.assign(il, { sens: 1, bas: 0, mains: null, tient: 0, baisse: 0, lampe: null });
      changer('court');
    }
  };
  const passe = quand => e.t >= quand && e.t - 1 / 60 < quand;
  N.vivre = dt => {
    e.t += dt;
    il.t += dt;
    if (!depart && e.t < 8) ouvrir();
    monter(lampe.feu ? Math.max(lampe.y + GRAND.sous * K, py(PUITS.haut - PUITS.tirant)) : py(PUITS.repos));
    e.eau = (py(0) - plateau.y + plateau.h / 2) / K - PUITS.tirant;
    P.voit = e.sort || depart ? null : [px(PUITS.a), py(SOL)]; // le bord, par où elle va sortir
    if (!e.dehors && P.y < py(SOL) + 2) e.dehors = dt;
    else if (e.dehors) e.dehors += dt;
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
  /* quand l'eau l'a portée assez haut, elle se hisse dehors d'elle-même ; à la fin, elle se laisse descendre */
  const sortir = () => {
    if (e.dehors || e.t > 30) return 0;
    if (!e.sort && plateau.y - plateau.h / 2 > py(PUITS.haut - 0.3)) return 1;
    e.sort += 1 / 60;
    return e.sort % 1.6 < 0.9 ? { r: 1, u: 1, up: e.sort % 1.6 < 0.1 ? 1 : 0 } : { r: 1 };
  };
  N.occupe = () => (e.fin ? { d: e.fin % 1.4 < 0.9 ? 1 : 0 } : depart ? 0 : sortir());
  N.essai = 1;
  /* où elle est, dans les mesures de la ville (pour les essais) */
  N.ou = () => ({ x: (P.x - px(0)) / K, y: (py(0) - P.y) / K });
  e.t = -40 / 60;
  N.poser(40);
  e.t = 0;
  return N;
}
