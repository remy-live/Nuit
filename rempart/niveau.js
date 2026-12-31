/* ═════════════ LE BOUT DE LA VILLE ═════════════
   On arrive dans le noir : plus une flamme sous la rue, l'eau du puits redescend, et elle avec. Là-haut, deux bras sortent du brouillard et tirent la trappe. Quelqu'un pose sa lampe au bord du trou, et s'enfuit. L'eau monte vers cette lampe, et porte Doriane jusqu'à la rue.
   Il court vers le bout de la ville. Au bord du vide, il se retourne ; quand sa lumière approche, il saute à la corde de la potence, et la nuit le prend.
   Il n'y a pas d'autre chemin : elle descend par où il est parti. */
import { borne, doux, entre } from '../film/dessin.js';
import { Greve } from '../greve/niveau.js';
import { K, enX, enY } from '../monde/plan.js';
import { lieu } from '../monde/niveau.js';
import { X, Y } from '../quartier/plan.js';
import { Montee } from '../grotte/montee.js';
import { GRAND, PLATEAU_HAUT } from '../grotte/plan.js';
import { bordDeLaTrappe } from '../grotte/trappe.js';
import { Decor } from './decor.js';
import { BOUT, CHAMBRE, CORDE, FOND, LAMPE, LARGE, PAROI, PUITS, SOL } from './plan.js';

const DX = 80 - enX(X + LARGE[0]), // le moteur compte depuis le bord du monde
  px = u => enX(X + u) + DX,
  py = v => enY(-(Y + v)),
  points = p => p.map((v, k) => (k % 2 ? py(v) : px(v)));
/* le marin : où il est quand il s'enfuit, où il attend, ses vitesses en mètres par seconde */
const DEPART = PUITS.a + 1,
  GUET = 122.9,
  COURSE = 6.4,
  PEUR = [4, 7.5]; // à cette distance d'elle, il saute : de plus loin, si sa lanterne est allumée
/* ce qu'il fait là-haut, en secondes : ses mains prennent le bord, lèvent, tirent ; elles reviennent poser une lampe ; il s'en va */
const PREND = [0.5, 1.1],
  LEVE = [1.3, 2.3],
  TIRE = [2.35, 3.2],
  LACHE = [2.6, 3.1],
  POSE = [3.4, 4.3],
  REPART = [4.5, 4.9],
  FUIT = 4.8,
  ANGLE = 0.34,
  GLISSE = 1.8;
const vers = ([a, b], [c, d], k) => [entre(a, c, k), entre(b, d, k)];
/* ses mains au temps t : où elles sont, et l'épaule d'où elles viennent ; rien quand la brume les cache. lampe : ce qu'il tient */
const gestes = t => {
  const brume = [PUITS.a + 1.5, SOL + 0.9];
  if (t < LACHE[1]) {
    const k = doux(t, ...PREND) * (1 - doux(t, ...LACHE)),
      leve = doux(t, ...LEVE),
      bord = bordDeLaTrappe(ANGLE * leve * (1 - doux(t, ...TIRE)), GLISSE * 0.3 * doux(t, TIRE[0], LACHE[0] + 0.2)),
      epaule = [bord[0] + entre(0.34, 0.52, leve), bord[1] + entre(0.54, 0.34, leve)];
    return k > 0.02
      ? { mains: [vers(brume, bord, k)], epaule: vers([brume[0] + 0.5, brume[1] + 0.3], epaule, k), deux: 1, k }
      : null;
  }
  const k = doux(t, ...POSE) * (1 - doux(t, ...REPART)),
    haut = [LAMPE[0], LAMPE[1] + 0.27];
  return k > 0.02
    ? { mains: [vers(brume, haut, k)], epaule: vers([brume[0] + 0.5, brume[1] + 0.3], [haut[0] + 0.42, haut[1] + 0.46], k), k }
    : null;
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
    il = { x: DEPART, y: SOL, quoi: depart ? 'parti' : 'cache', t: 0, pas: 0, v: 0, sens: 1, debout: 0 },
    /* t : depuis qu'on est là ; leve, tire : la trappe ; gestes : ses mains ; dehors : depuis qu'elle est sortie du trou */
    e = (N.e = {
      t: 0,
      fin: 0,
      carte: 0,
      il,
      leve: 0,
      tire: depart ? GLISSE : 0,
      gestes: null,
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
    cache() {},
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
  /* là-haut : la trappe, ses mains, la lampe qu'il laisse ; puis il court */
  const ouvrir = () => {
    const { t } = e;
    e.leve = ANGLE * doux(t, ...LEVE) * (1 - doux(t, ...TIRE));
    e.tire = GLISSE * doux(t, ...TIRE);
    e.gestes = gestes(t);
    if (passe(LEVE[0])) m.sons.push(['choc', 0.4, 'bois']);
    if (passe(TIRE[0])) (m.sons.push(['choc', 0.55, 'pierre']), m.retire(trappe));
    if (passe(TIRE[1])) m.sons.push(['choc', 0.3, 'bois']);
    /* sa lampe brûle déjà quand elle sort de la brume ; elle éclaire le trou, et l'eau la voit */
    if (t > POSE[0] && t < REPART[1] && e.gestes) {
      const [[x, y]] = e.gestes.mains,
        k = doux(t, POSE[1] - 0.1, POSE[1]);
      lampe.x = px(entre(x, LAMPE[0], k));
      lampe.y = py(entre(y - 0.27, LAMPE[1], k));
      if (!lampe.feu) m.sons.push('feu');
      lampe.feu = 1;
    }
    if (passe(POSE[1])) m.sons.push(['choc', 0.2, 'fer']);
    if (passe(FUIT)) changer('court');
  };
  const passe = quand => e.t >= quand && e.t - 1 / 60 < quand;
  N.vivre = dt => {
    e.t += dt;
    il.t += dt;
    if (!depart && e.t < 8) ouvrir();
    monter(lampe.feu ? Math.max(lampe.y + GRAND.sous * K, py(PUITS.haut - PUITS.tirant)) : py(PUITS.repos));
    e.eau = (py(0) - plateau.y + plateau.h / 2) / K - PUITS.tirant;
    P.leve += ((e.sort || depart ? 0 : 1) - P.leve) * 0.06;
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
