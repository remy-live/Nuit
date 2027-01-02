/* ═════════════ LE MIROIR, CE QUI BOUGE ═════════════
   Une barque, un tonneau, une grande lanterne. Trois façons de se servir de l'eau :
   · là-bas le temps avance, ici il revient : la barque va et vient, la lanterne monte et redescend, selon le côté où elle est ;
   · le tonneau est un seul objet, pris dans l'eau : ce qui s'enfonce d'un côté sort de l'autre.
   Chacun a son corps dans le monde, qu'on mène à la vitesse qu'il faut : elle y monte, et il la porte (dessin : flottants.js). */
import { borne, doux, entre } from '../film/dessin.js';
import { K } from '../monde/plan.js';
import { BARQUE, BATEAU, COTE, EPAVES, LANTERNE, LARGE, NAVIRES, OBSTACLES, TONNEAU, coupeDeBarque, px } from './plan.js';

const { abs, min, max } = Math,
  ELLE = 0.24, // la place qu'elle prend, de chaque côté, en mètres
  SEUIL = 3, // à moins de tant de pixels, c'est posé sur l'eau
  FOND = 0.14; // l'épaisseur de la nacelle
export const auRas = b => b.y + b.h / 2 > -SEUIL;

/* une pièce qu'on mène : où elle est, c'est nous qui le disons ; le moteur, lui, sait à quelle vitesse elle y va, et porte ce qui est dessus */
const piece = (m, points, cote) => {
  const [X, Y] = [0, 1].map(i => points.map(p => p[i])),
    [x, y] = [X, Y].map(L => (min(...L) + max(...L)) / 2),
    b = m.ajoute({
      ...{ k: 'mobile', bete: 1, monture: 1, mat: 'bois', mu: 0.9, d: 1, cote, dessin: () => {} },
      contour: points.map(p => [(p[0] - x) * K, (y - p[1]) * K]),
    });
  b.B.setType('kinematic');
  let la = 1;
  return {
    b,
    /* de ce côté-ci, ou non */
    montrer(oui) {
      la = oui;
      b.fantome = oui ? 0 : 1;
      b.B.setActive(!!oui);
    },
    /* la mettre en (u, v), en mètres. net : d'un coup */
    mener(u, v, dt, net) {
      const [a, c] = [px(u + x) * S, -(v + y) * K * S],
        p = b.B.getPosition();
      if (!la || net) {
        b.B.setTransform(planck.Vec2(a, c), 0);
        b.B.setLinearVelocity(planck.Vec2(0, 0));
        m.lire(b);
      } else b.B.setLinearVelocity(planck.Vec2((a - p.x) / dt, (c - p.y) / dt));
    },
  };
};
const boite = (l, haut, bas) => [
  [-l, haut],
  [l, haut],
  [l, bas],
  [-l, bas],
];

/* cote : le côté où elle commence. Là-bas, tout est déjà au bout de sa course ; ici, tout est revenu */
export function Mobiles(N, cote) {
  const { m, P } = N,
    dessus = L => L.some(q => P.sol?.b === q.b),
    enM = x => x / K + LARGE[0];

  /* ── la barque ── */
  const coque = coupeDeBarque().map(L => piece(m, L)),
    barque = (N.barque = { u: cote === NAVIRES ? BATEAU.a : BATEAU.de, v: 0 });
  /* elle va jusqu'à ce que quelque chose l'arrête : une caisse, ou elle, debout dans l'eau. Ce qui est déjà contre elle ne l'empêche pas de s'éloigner */
  const voguer = (du, dt) => {
    const { demi } = BARQUE,
      sens = Math.sign(du),
      obstacles = [
        ...N.caisses.filter(c => !c.fantome && auRas(c)).map(c => [enM(c.x), COTE / 2]),
        ...(P.sol && !P.sol.b && P.y > -SEUIL ? [[enM(P.x), ELLE]] : []),
      ];
    let but = borne(barque.u + du, BATEAU.de, BATEAU.a);
    for (const [x, l] of obstacles)
      if ((x - barque.u) * sens > 0) {
        const bord = x - sens * (demi + l + 0.01);
        but = sens > 0 ? max(barque.u, min(but, bord)) : min(barque.u, max(but, bord));
      }
    const v = (but - barque.u) / dt;
    /* elle arrive contre quelque chose */
    if (abs(barque.v) > 0.3 && abs(v) < 0.05 && abs(P.x - px(barque.u)) < 420) m.sons.push(['choc', 0.3, 'bois']);
    barque.v = v;
    barque.u = but;
    for (const q of coque) q.mener(but, -BATEAU.tire, dt);
  };

  /* ── le tonneau ── h : ce qui en sort de ce côté-ci, en mètres ; le reste sort de l'autre */
  const { long, rayon } = TONNEAU,
    bouts = [EPAVES, NAVIRES].map(q => piece(m, boite(rayon, 0, -long), q)),
    tonneau = (N.tonneau = { h: long / 2, v: 0, caisse: null }),
    sort = q => (q === EPAVES ? tonneau.h : long - tonneau.h),
    quai = OBSTACLES.findLast(q => q.quoi === 'jetee').a; // le bout de la jetée, juste avant lui
  /* une caisse pèse sur lui dès qu'elle ne pèse plus sur la jetée */
  const surLui = c =>
    abs(enM(c.x) - TONNEAU.u) < rayon + 0.2 && enM(c.x) - COTE / 2 > quai - 0.03 && abs(-(c.y + c.h / 2) / K - tonneau.h) < 0.4;
  const peser = dt => {
    if (N.e.cote === EPAVES) tonneau.caisse = N.caisses.find(c => c.cote === EPAVES && surLui(c)) ?? null;
    /* il flotte : même chargé, il en sort toujours un peu */
    const but = borne(
        long / 2 - (tonneau.caisse ? TONNEAU.caisse : 0) + TONNEAU.elle * (dessus([bouts[1]]) - dessus([bouts[0]])),
        TONNEAU.reste,
        long - TONNEAU.reste,
      ),
      avant = tonneau.v;
    tonneau.v += ((but - tonneau.h) * 9 - tonneau.v * 4.2) * dt;
    tonneau.h += tonneau.v * dt;
    if (abs(avant) < 0.35 && abs(tonneau.v) >= 0.35) m.sons.push(['plouf', 0.5]);
    bouts.forEach((q, i) => q.mener(TONNEAU.u, sort(i), dt));
    /* de l'autre côté, la caisse est toujours dessus : on la voit dans l'eau, qui monte et descend avec lui */
    const c = tonneau.caisse;
    if (c && N.e.cote !== EPAVES) m.pose(c, c.x, -tonneau.h * K - c.h / 2, true);
  };

  /* ── la grande lanterne ── t : depuis quand elle monte ; libre : plus rien ne la retient ; vol : depuis quand elle s'en va ; feu : sa flamme */
  const nacelle = piece(m, boite(LANTERNE.sol, 0, -FOND), NAVIRES),
    { monte, vol, bas, haut, cime, flamme } = LANTERNE,
    lanterne = (N.grande = { ...{ u: LANTERNE.u, h: bas, t: cote === NAVIRES ? monte : 0, libre: 0, vol: 0, feu: 0 }, place: 0 });
  const placer = () => {
    const s = lanterne.vol / vol,
      h = entre(bas, haut, doux(lanterne.t, 0, monte));
    lanterne.u = entre(LANTERNE.u, LANTERNE.a, doux(s, 0.1, 0.96));
    lanterne.h = s ? entre(entre(h, cime, doux(s, 0, 0.42)), bas, doux(s, 0.62, 1)) : h;
  };
  const voler = (dair, dt) => {
    const L = lanterne;
    L.aBord = dessus([nacelle]);
    L.feu += ((L.libre && L.vol < vol ? 1 : 0) - L.feu) * min(1, 2 * dt);
    /* libre, elle part ; et quand le temps revient, elle revient d'où elle est partie, et son amarre l'attend */
    if (L.vol || (L.libre && dair > 0)) L.vol = borne(L.vol + dair, 0, vol);
    else L.t = borne(L.t + dair, 0, monte);
    if (!L.vol && dair < 0) L.libre = 0;
    placer();
    nacelle.mener(L.u, L.h, dt);
  };
  /* au-dessus de sa tête, une barre, d'un bord à l'autre : on la tire, la flamme gronde, et l'amarre ne tient plus */
  m.usages.push({
    ...{ nom: 'tirer la flamme', signe: 'levier', r: 12, geste: 'leve', duree: 1, a: 0.5 },
    get x() {
      return borne(P.x + 4 * P.f, px(lanterne.u - LANTERNE.sol), px(lanterne.u + LANTERNE.sol));
    },
    get y() {
      return -(lanterne.h + flamme) * K;
    },
    quand: () => lanterne.aBord && !lanterne.libre && !lanterne.vol,
    fais() {
      lanterne.libre = 1;
      m.sons.push('feu');
    },
  });

  nacelle.b.seul = 1; // elle n'est que là-bas
  const tous = [...coque, ...bouts, nacelle];
  const presenter = c => {
    for (const q of tous) q.montrer(q.b.cote === undefined || q.b.cote === c);
  };
  const MOBILES = {
    presenter,
    /* le temps passe : dt, le nôtre ; dair, celui de là-bas */
    pas(dt, dair) {
      if (dair) voguer(dair * BATEAU.v, dt);
      else for (const q of coque) q.mener(barque.u, -BATEAU.tire, dt);
      peser(dt);
      voler(dair, dt);
    },
    /* la nacelle est-elle là, si bas que l'eau ne la reflète plus, elle ? La barque et le tonneau, eux, sont des deux côtés : ils ne gênent rien */
    gene: (de, a) => lanterne.h < 2.2 && px(lanterne.u - LANTERNE.demi) < a && px(lanterne.u + LANTERNE.demi) > de,
    /* pendant qu'elle vole, elle regarde : on ne descend pas en route */
    tient: () => lanterne.aBord && lanterne.libre && lanterne.vol < vol,
  };
  presenter(cote);
  placer();
  for (const q of coque) q.mener(barque.u, -BATEAU.tire, 1, 1);
  bouts.forEach((q, i) => q.mener(TONNEAU.u, sort(i), 1, 1));
  nacelle.mener(lanterne.u, lanterne.h, 1, 1);
  return MOBILES;
}
