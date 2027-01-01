/* ═════════════ LE QUARTIER SOUS LA PLUIE ═════════════
   Il pleut sur la ville. L'eau va à la lumière : la pluie penche vers la lanterne, et ne l'éteint pas, elle est sous son verre. Ce qui l'éteint, c'est une gouttière percée qui verse tout son toit.
     les deux caisses : l'une comble le trou, on glisse l'autre dessus, elle fait la marche pour l'échafaudage
     le rideau d'eau : il barre l'échafaudage ; on le contourne par la rue de derrière
     la cour : on s'y laisse tomber, on n'en remonte pas ; trois escaliers, dont un fermé d'une herse, celui qui descend au bout du quai
     la rue haute : le levier qui la lève est de l'autre côté d'un second rideau
     la citerne : elle fuit, la pluie n'y reste pas. Un fanal au-dessus appelle la pluie de toute la rue : l'eau monte, la caisse aussi, et Doriane dessus
     le filet d'eau : le dernier fanal allumé, de l'eau sort du mur et se perd entre deux pavés. Elle se penche avec sa lanterne ; dessous il y a de l'eau, qui vient à la flamme, et la dalle cède */
import { borne } from '../film/dessin.js';
import { lieu } from '../monde/niveau.js';
import { K, enX, enY } from '../monde/plan.js';
import { Plans } from '../monde/plans.js';
import { fanal } from '../descente/decor.js';
import { Grotte } from '../grotte/niveau.js';
import { PAR_DESSOUS } from '../grotte/tableaux.js';
import { Decor, fanalSurLEau } from './decor.js';
import { BAS, CITERNE, DEPARTS, ETAGE, FENTE, GUEULE, HAUT, PASSAGES, PLANCHE, QUAI, RUES, SOURCE, X, Y } from './plan.js';

const LARGE = [-3, 54], // ce qu'il y a de monde de part et d'autre de chaque rue
  ECART = (LARGE[1] - LARGE[0] + 8) * K, // elles sont posées l'une à côté de l'autre
  dx = i => 80 + i * ECART - enX(X + LARGE[0]),
  AVERSE = 0.5;
/* un point de la rue i, là où le moteur le connaît */
const px = (i, u) => enX(X + u) + dx(i),
  py = v => enY(-(Y + v)),
  points = (i, p) => p.map((v, k) => (k % 2 ? py(v) : px(i, v)));

export function Quartier(depart = 'quai', { feu = 1 } = {}) {
  const [u0, v0, rue0] = DEPARTS[depart],
    planche = ([a, b, h]) => [a, h - PLANCHE, b, h - PLANCHE, b, h, a, h],
    /* le fond d'un trou est un rien plus étroit que sa bouche ; une fente entre deux pavés est un trou de plus */
    sols = ({ sol, fente: f }) => [
      ...sol.flatMap(([a, b, h, trou, h1 = h]) => {
        const e = trou ? 0.02 : 0,
          u = f && f.x > a && f.x < b ? [f.x - f.l / 2, h, f.x - f.l / 2, f.y, f.x + f.l / 2, f.y, f.x + f.l / 2, h] : [];
        return [Math.max(a, LARGE[0]) + e, h, ...u, Math.min(b, LARGE[1]) - e, h1];
      }),
      ...[LARGE[1], BAS, LARGE[0], BAS],
    ],
    feux = RUES.flatMap(({ feux }, i) => feux.map(([x, sol, feu, role]) => ({ x: px(i, x), y: py(sol) - 30, feu, role }))),
    herse = RUES[1].herse,
    sc = {
      nom: 'Le quartier',
      L: px(RUES.length - 1, LARGE[1]) + 40,
      haut: py(HAUT + 1),
      bas: py(BAS),
      allure: 1,
      gardeLampe: 1,
      attirance: 1,
      nu: 1,
      /* la citerne ramasse l'eau des toits ; plus loin, le quai a ses caniveaux, et rien n'y reste */
      recoltes: [
        [px(0, CITERNE.x0), px(0, CITERNE.x1), CITERNE.recolte],
        [px(0, CITERNE.x1), px(0, LARGE[1]), 0],
      ],
      fuites: [
        {
          x0: px(0, CITERNE.bonde[0]),
          x1: px(0, CITERNE.bonde[1]),
          y0: py(0),
          y1: py(CITERNE.fond),
          debit: CITERNE.fuite,
          grille: 1,
        },
        {
          x0: px(0, FENTE.x - FENTE.l / 2),
          x1: px(0, FENTE.x + FENTE.l / 2),
          y0: py(QUAI),
          y1: py(FENTE.y),
          debit: FENTE.debit,
        },
      ],
      lampe: [px(rue0, u0), py(v0) - 6],
      rocs: RUES.flatMap((q, i) =>
        [sols(q), ...q.murs, ...(q.margelle || []), ...q.toits, ...q.planchers.map(planche)].map(p => points(i, p)),
      ),
      objets: RUES.flatMap(({ caisses }, i) =>
        caisses.map(([x, sol, l, h, d = 0.34]) => ({
          k: 'caisse',
          x: px(i, x),
          y: py(sol + h / 2),
          w: l * K,
          h: h * K,
          d,
          mu: 0.3,
        })),
      ),
      torches: feux.map(({ x, y }) => [x, y]),
      leviers: [{ x: px(2, RUES[2].levier), y: py(RUES[2].y) }],
    },
    N = lieu(sc, px(rue0, u0), py(v0) - 0.3),
    { m, P } = N,
    e = (N.e = { fin: 0, carte: 0, penchee: 0, fissure: 0, levier: 0, tire: 0, herse: 0, maillon: 0, filet: 0 });
  P.cire = 1;
  m.vent0 = 0;
  m.torches.forEach((t, i) => {
    const { feu, role } = feux[i];
    Object.assign(t, {
      feu,
      role,
      pied: 30,
      dessin: role === 'potence' ? fanalSurLEau(t, px(0, CITERNE.bord + 0.4), py(CITERNE.y)) : fanal(t),
    });
  });
  const dernier = m.torches.find(t => t.role === 'fin');
  N.lanterne(feu);
  P.prendreLampe();
  const plans = Plans(N, {
    rues: RUES.map(({ z }, i) => ({ z, dx: dx(i) })),
    passages: PASSAGES.map(q => ({
      ...q,
      de: X + q.de,
      a: X + q.a,
      sols: q.sols.map(v => Y + v),
      ferme: q.herse && (() => e.herse < 0.9),
    })),
  });
  plans.poser(X + u0, rue0, Y + v0);
  /* ce qu'on peint d'une rue : où elle est sur la carte du moteur */
  const cadre = RUES.map((_, i) => [px(i, LARGE[0]), py(HAUT), px(i, LARGE[1]), py(BAS) + 60]);
  sc.decor = Decor(N, plans, { dx, cadre, px, py });
  /* une gouttière percée verse là, sur toute la largeur de sa gueule : on ne la traverse pas sans y tremper la lanterne */
  const verser = i => {
    const { rideau } = RUES[i];
    if (!rideau) return;
    const [x, , haut] = rideau;
    /* les filets se succèdent sans laisser de trou : chacun tombe là où il en est tombé le moins (le nombre d'or) */
    for (let k = 0; k < 3; k++) m.verse(px(i, x + (((e.filet += 0.618034) % 1) * 2 - 1) * GUEULE), py(haut), 0, 130, 2.9);
    m.vider(px(i, x) - 60, px(i, x) + 60, 0.4);
  };
  /* ── le bout du quai ── une fois le dernier fanal allumé, l'eau sort du mur. Elle se penche sur la fente : on s'approche, l'eau de dessous monte vers sa flamme, la dalle se fend. */
  const PENCHEE = 3.4;
  if (depart === 'filet') {
    dernier.feu = 1;
    e.fin = 9;
  }
  m.usages.push({
    nom: 'regarder dans la fente',
    signe: 'oeil',
    x: px(0, FENTE.x),
    y: py(QUAI),
    r: 20,
    duree: 0.5,
    geste: 'ramasse',
    quand: () => e.fin > 4 && !e.penchee && P.lampe && m.lampe.feu,
    fais: () => (e.penchee = 0.001),
  });
  const ceder = dt => {
    const avant = e.penchee,
      t = (e.penchee += dt),
      a = q => avant < q && t >= q;
    e.fissure = borne((t - 1.1) / (PENCHEE - 1.3), 0, 1);
    if (t > 0.9)
      m.verse(px(0, FENTE.x) + (Math.random() - 0.5) * 2, py(QUAI) + 4, 0, -26 - 30 * e.fissure, 0.9 + 1.4 * e.fissure);
    for (const [q, force] of [
      [1.1, 0.25],
      [1.9, 0.4],
      [2.6, 0.55],
      [3.1, 0.8],
    ])
      if (a(q)) {
        m.secousse = force * 0.8;
        m.sons.push(['choc', force, 'pierre']);
      }
    if (a(PENCHEE)) N.montrer(PAR_DESSOUS, () => (N.passe = () => Grotte({ x: plans.ou().x - X, sens: P.f })));
  };
  /* ── le levier de la rue haute ── il tire une chaîne, qui lève la herse dans la rue d'en dessous. On va voir : la vue y descend, la herse monte, la vue revient. */
  const [levier] = m.leviers,
    milieu = (herse.de + herse.a) / 2,
    ALLER = 1.1, // le temps que la vue y soit
    MONTER = 1.5,
    VOIR = 3.5;
  const lever = dt => {
    if (levier.but !== e.levier) {
      e.levier = levier.but;
      e.tire = ALLER;
      plans.regarder(X + milieu - 1.2, Y + ETAGE, 1, VOIR);
      m.sons.push(['choc', 0.3, 'fer']);
    }
    if (e.tire > 0) e.tire -= dt;
    if (e.tire > 0 || e.herse === e.levier) return;
    e.herse = e.levier ? Math.min(1, e.herse + dt / MONTER) : Math.max(0, e.herse - dt / MONTER);
    /* maillon après maillon ; puis elle bute */
    const avant = Math.floor(e.maillon);
    e.maillon += dt / 0.14;
    if (Math.floor(e.maillon) !== avant) m.sons.push(['choc', 0.14, 'fer']);
    if (e.herse === e.levier) m.sons.push(['choc', 0.5, 'fer']);
  };
  N.vivre = dt => {
    const i = plans.rue;
    lever(dt);
    /* il pleut là où l'on regarde ; les caniveaux emportent l'eau */
    m.pluie = AVERSE;
    const [ax, ay] = plans.regard ? [px(1, milieu), py(ETAGE)] : [P.x, P.y];
    m.averse = e.carte ? [cadre[i][0], cadre[i][2], py(HAUT)] : [ax - 420, ax + 420, ay - 330];
    RUES.forEach((_, k) => m.vider(cadre[k][0], k ? cadre[k][2] : px(0, CITERNE.x0) - 2, 0.06));
    m.vider(px(0, 8.4), px(0, 10.8), 0.2);
    plans.vives.forEach(verser);
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    /* le dernier fanal : on recule, et on voit tout le quartier, avec les feux qu'elle y a laissés. Dès qu'elle marche, on revient : l'eau coule. */
    if (dernier.feu) {
      e.fin += dt;
      if (e.fin > 2.4 && Math.abs(P.vx) > 20) e.fin = Math.max(e.fin, 8);
      e.carte = e.fin > 1.2 && e.fin < 7 ? 1 : 0;
      if (e.fin > 4) m.verse(px(0, SOURCE.x) - 1.5, py(SOURCE.y), -9, 10, SOURCE.debit);
    }
    if (e.penchee) ceder(dt);
  };
  N.occupe = (
    avant => () =>
      avant() || (e.fin > 0 && e.fin < 2.4) || (e.penchee > 0 && { d: 1 })
  )(N.occupe);
  N.essai = 1;
  N.plans = plans;
  /* où elle est, en mètres depuis l'origine du quartier (pour les essais) */
  N.ou = () => {
    const o = plans.ou();
    return { x: o.x - X, y: o.y - Y, rue: plans.rue, enRoute: plans.enRoute };
  };
  N.poser();
  return N;
}
