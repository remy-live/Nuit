/* ═════════════ LE QUARTIER, CE QU'ON VOIT ═════════════ (maquette)
   Rue par rue, de la plus lointaine à la plus proche : ses façades et leurs passages, son sol, ce qui la barre, ce qui y vit. Les maisons sont celles des vieilles rues (decors/toile.js). */
import { fanal, teinte } from '../descente/decor.js';
import { LARGE, passage, terrasse } from '../decors/passages.js';
import { STYLES } from '../decors/styles.js';
import { barre, boite, clocher, maison, sombre, toile, toits, tonneau } from '../decors/toile.js';
import { T, borne, entre, halo, hasard, lumiere, placer, polys, trait } from '../film/dessin.js';
import { rayonner } from '../monde/clarte.js';
import { camera, carteDeLaLanterne, dansLImage, dansLeCadre, horizon } from '../monde/paysage.js';
import { K, PLAN, enX, enY } from '../monde/plan.js';
import { viser } from '../monde/vue.js';
import { CITERNE, ETAGE, PASSAGES, PLANCHE, RUES, X, Y } from './plan.js';

const ROSE = '#cf8c80',
  BLEU = '#7f92bc',
  CREME = '#e2c6a4',
  MAUVE = '#a88cb4',
  BRIQUE = '#b9695a',
  VOLET = ['#4f6f98', '#8a4a55', '#587a68'],
  PORTES = ['#5a4460', '#7a4450', '#4c6a8c', '#587a68', '#4f3a4c'],
  MUR = '#6d5a74', // une maison qu'on voit en coupe
  BOIS = '#9a6a4c';
/* des maisons côte à côte : [de, à, haut du mur, toit, couleur, pignon, allumée, de combien elle est plus haute que la rue] ; leurs portes et leurs fenêtres se rangent toutes seules */
const rangee = (y, L, cle0) =>
  L.map(([x0, x1, h, t, c, pignon = 0, feu = 0, plus = 0], i) => {
    const l = x1 - x0,
      cle = cle0 + i * 7,
      volets = hasard(cle, 1) < 0.6 ? VOLET[i % 3] : 0,
      etages = [];
    for (let v = 3.5; v < h - 1.6; v += 2.7)
      for (const u of l > 4.6 ? [0.24, 0.5, 0.76] : l > 3 ? [0.28, 0.72] : [0.5])
        etages.push([u, v, 0.84, 1.3, volets, feu && v < 4 && u < 0.4 ? 1 : 0]);
    return {
      ...{ x0, x1, y: y + plus, h, t, c, cle },
      ...(pignon ? { pignon: 1, poutres: hasard(cle, 4) < 0.6 ? 1 : 0 } : { cheminee: 0.2 + 0.6 * hasard(cle, 2), penche: 0 }),
      ...(l > 3.2 ? { porte: [0.3, 1.2, 2.3, PORTES[i % 5]] } : {}),
      fen: [...(l > 4.4 ? [[0.72, 1.3, 1, 1.1, volets]] : []), ...etages],
    };
  });
const FACADES = [
  rangee(
    0,
    [
      [-14, -8, 6.6, 2.4, MAUVE],
      [-8, -2.2, 5.8, 3.4, BLEU, 1],
      [-2.2, 3.4, 6.4, 2.4, CREME],
      [3.4, 8.6, 5.6, 3.6, ROSE, 1],
      [8.6, 13.6, 8.7, 2.4, MAUVE],
      [16.2, 20.3, 8.7, 2.6, CREME],
      [22.9, 26.4, 8.4, 2.2, BLEU],
      [29, 31.4, 7.2, 2, BRIQUE],
      [34, 37.4, 7.6, 2.4, CREME],
      [40, 45.2, 7.4, 3.4, MAUVE, 1],
      [45.2, 50.6, 5.6, 2.4, ROSE, 0, 0, 3.75],
      [50.6, 56.2, 5.4, 3.4, BLEU, 1, 0, 3.75],
      [56.2, 62, 5.8, 2.4, CREME, 0, 0, 3.75],
    ],
    3,
  ),
  rangee(
    ETAGE,
    [
      [-2, 4, 6, 2.4, BRIQUE],
      [4, 9.6, 5.6, 3.4, CREME, 1],
      [9.6, 15, 6.4, 2.4, BLEU],
      [15, 20.4, 5.6, 3.6, ROSE, 1, 1],
      [20.4, 24, 7.6, 2.2, MAUVE],
      [24, 27.5, 8.4, 2.4, CREME],
      [29.9, 34.6, 8.4, 2.4, BRIQUE],
      [34.6, 40, 6, 3.6, BLEU, 1],
      [40, 45.6, 6.4, 2.4, MAUVE],
      [45.6, 51, 5.6, 3.4, CREME, 1],
    ],
    41,
  ),
  rangee(
    2 * ETAGE,
    [
      [4, 10, 5.8, 2.4, MAUVE],
      [10, 15.8, 5.4, 3.6, CREME, 1],
      [15.8, 21.6, 6.2, 2.4, ROSE],
      [21.6, 26.8, 5.4, 3.4, BLEU, 1],
      [26.8, 32.4, 6.2, 2.4, BRIQUE, 0, 1],
      [32.4, 38, 5.6, 3.6, CREME, 1],
      [38, 43.4, 6.4, 2.4, MAUVE],
      [43.4, 49, 5.4, 3.4, ROSE, 1],
      [49, 55, 6, 2.4, BLEU],
    ],
    77,
  ),
];

/* un mur en coupe : sa masse, deux ou trois pierres, l'arête que la lune prend */
function coupe(d, [x0, y0, x1, , , y1]) {
  if (!d.voit(x0 - 1, x1 + 1)) return;
  d.p(MUR, boite(x0, y0, x1, y1));
  for (let v = y0 + 0.3, i = 0; v < y1 - 0.5; v += 0.62, i++) {
    const a = entre(x0, x1, 0.12 + 0.3 * hasard(i, x0 * 3)),
      b = Math.min(x1 - 0.08, a + (x1 - x0) * (0.35 + 0.3 * hasard(i, x0 * 5)));
    d.p(sombre(MUR, 0.14), boite(a, v, b, v + 0.42));
  }
  d.p('#a994ac', boite(x0, y0, x0 + 0.05, y1), 0.7);
  d.p(sombre(MUR, 0.4), boite(x1 - 0.06, y0, x1, y1));
  /* son chaperon : une pierre plate qui déborde un peu */
  d.p(sombre(MUR, 0.3), boite(x0 - 0.12, y1 - 0.3, x1 + 0.12, y1 - 0.2));
  d.p('#9a86a0', boite(x0 - 0.12, y1 - 0.2, x1 + 0.12, y1));
  d.p('#c4b0b8', boite(x0 - 0.12, y1 - 0.07, x1 + 0.12, y1));
}
/* un auvent : trois planches et leurs équerres */
function auvent(d, [x0, y0, x1, , , y1]) {
  d.p(sombre(BOIS, 0.2), boite(x0, y0, x1, y1));
  d.p(BOIS, boite(x0, y1 - 0.1, x1, y1));
  for (let u = x0 + 0.5; u < x1; u += 1.1) d.p(sombre(BOIS, 0.45), boite(u, y0, u + 0.04, y1 - 0.1));
}
/* un échafaudage : ses perches, ses croix, et le plancher où elle marche */
function echafaudage(d, [a, b, h], sol, haut) {
  const perche = sombre(BOIS, 0.34),
    n = Math.max(1, Math.round((b - a) / 2.8));
  for (let i = 0; i <= n; i++) {
    const u = entre(a + 0.16, b - 0.16, i / n);
    d.p(perche, barre(u, sol, u + 0.06 * (hasard(i, 3) - 0.5), haut, 0.13));
    if (i < n) {
      const w = entre(a + 0.16, b - 0.16, (i + 1) / n);
      d.p(sombre(BOIS, 0.48), i % 2 ? barre(u, h, w, sol + 0.4, 0.08) : barre(u, sol + 0.4, w, h, 0.08));
      if (haut > h + 1) d.p(sombre(BOIS, 0.42), barre(u, h + 1, w, h + 1.02, 0.07));
    }
  }
  d.p(sombre(BOIS, 0.3), boite(a, h - PLANCHE, b, h));
  d.p(BOIS, boite(a, h - 0.1, b, h));
  for (let u = a + 0.9, i = 0; u < b; u += 1.3 + 0.5 * hasard(i++, 9)) d.p(sombre(BOIS, 0.5), boite(u, h - PLANCHE, u + 0.05, h));
}
/* la citerne : son mur du fond, plus sombre vers le bas, et la pierre qui en fait le tour */
function citerne(d) {
  const { bord, x0, x1, y, trop } = CITERNE;
  if (!d.voit(x0 - 2, x1 + 2)) return;
  d.p('#57475f', boite(x0, 0, x1, y));
  d.p('#4a3c54', boite(x0, 0, x1, y * 0.45));
  for (let v = 0.12, i = 0; v < y - 0.4; v += 0.46, i++)
    for (let u = x0 + 0.1 - 0.4 * (i % 2); u < x1; u += 0.95)
      d.p('#64536c', boite(Math.max(x0, u), v, Math.min(x1, u + 0.86), v + 0.37), 0.55);
  d.p('#9a86a0', boite(x0, y - 0.12, x1, y + 0.06));
  d.p('#c4b0b8', boite(x0, y, x1, y + 0.06));
  /* la margelle, percée de son trop-plein ; une coulée verte dessous */
  coupe(d, [bord, 0, x0, 0, x0, y]);
  d.p('#3a2c44', boite(bord, trop[0], x0, trop[1]));
  d.p('#34504e', [bord - 0.03, trop[0], bord + 0.1, trop[0], bord + 0.05, 0, bord - 0.03, 0], 0.7);
}
/* un fanal au bout d'un long bras, au-dessus de l'eau. x, y : son pied, sur la margelle */
export const fanalSurLEau = (t, x, y) => g => {
  const avant = T.g,
    haut = t.y - 11;
  T.g = g;
  trait('#54303a', x, y, 1.1, x + 0.6, haut - 3, 0.9);
  trait('#54303a', x - 3, haut, 0.9, t.x + 2, haut, 0.6);
  trait('#54303a', x + 0.4, haut + 15, 0.6, x + 15, haut + 0.6, 0.5);
  T.g = avant;
  fanal({ ...t, pied: null })(g);
};
/* la gouttière percée : le chéneau qui ramasse l'eau du toit, et sa gueule de pierre. Elle passe devant l'eau : c'est d'elle que l'eau sort. */
const gargouille = (d, [x, , haut]) => {
  d.p('#4c4e78', boite(x - 2, haut - 0.02, x + 2, haut + 0.34));
  d.p('#6a6c9c', boite(x - 2, haut + 0.24, x + 2, haut + 0.34));
  d.p('#7d6a80', [x - 1, haut + 0.3, x - 0.86, haut - 0.22, x + 0.86, haut - 0.22, x + 1, haut + 0.3]);
  d.p('#9a86a0', boite(x - 1, haut + 0.2, x + 1, haut + 0.32));
  d.p('#3a2c44', boite(x - 0.7, haut - 0.22, x + 0.7, haut - 0.1));
};
/* la pluie, à cette distance : des traits fins, tous d'un seul geste */
const averse = (z, n, cle, a) => ({
  z,
  dessin(oe, l, t) {
    const s = oe.S(z),
      L = [],
      h = 200 + 60;
    for (let i = 0; i < n; i++) {
      const v = 5.2 + 1.6 * hasard(i, cle),
        x = (((hasard(i, cle + 1) * T.W * 1.2 - oe.x * s * 0.9) % (T.W * 1.2)) + T.W * 1.2) % (T.W * 1.2),
        y = ((hasard(i, cle + 2) * h + t * v * s * 1.5) % h) - 30,
        q = s * 0.34;
      L.push([x - 0.1, y, x + 0.12, y, x + 0.05, y + q, x - 0.05, y + q]);
    }
    const { g } = T,
      avant = g.globalAlpha;
    g.globalAlpha = a;
    polys('#a9c4dc', L);
    g.globalAlpha = avant;
  },
});

export function Decor(N, plans, { dx, cadre }) {
  const { m, P } = N,
    style = STYLES[0],
    la = (z, peindre, o) => toile(style, X, Y, z, peindre, o);
  /* ce qui vit dans une rue : le moteur le peint, dans son repère, posé à sa distance */
  const vie = (i, coulisse) => ({
    z: RUES[i].z + 0.05,
    dessin(large, l, t, r) {
      const oe = coulisse ? coulisse(large, r) : large,
        { z } = RUES[i];
      if (z < oe.z + (oe.pres ?? 1)) return;
      const la = plans.rue === i && !plans.enRoute;
      placer(oe.X(X, z), oe.Y(Y, z), oe.S(z) / K, 0, () =>
        placer(-(enX(X) + dx(i)), -enY(-Y), 1, 0, () => {
          /* les feux de cette rue, sur ses murs */
          const [g, , d] = cadre[i];
          for (const q of m.torches) if (q.feu && q.x > g && q.x < d) rayonner({ x: q.x, y: q.y, lum: 0.8 }, t, 0.8);
          if (la) rayonner(m.lampe, t, 0.8);
          r.morceau(T.g, cadre[i], { teinte: m.sc.decor.teinte, ailleurs: () => !la }, r.scene.o);
          /* de loin, un feu n'est plus qu'un point : on le garde visible */
          if (r.vh > 400) {
            const e = r.vh / 200;
            for (const q of m.torches)
              if (q.feu && q.x > g && q.x < d)
                lumiere(() => halo('#ffb454', q.x, q.y, 11 * e, 0.6 * borne((r.vh - 400) / 100, 0, 1), 5));
          }
          if (la) {
            lumiere(() => halo('#ffb454', m.lampe.x, m.lampe.y, 44, 0.24 * m.lampe.lum, 5));
            plans.signe();
          }
        }),
      );
    },
  });
  const deLaRue = i => {
    const q = RUES[i],
      coulisse = i < RUES.length - 1 ? plans.coulisse(i) : null,
      mur = q.z + LARGE[1],
      bord = q.z - LARGE[0],
      voisine = (k, x) => FACADES[i].find(h => h[k] === x);
    return [
      ...PASSAGES.filter(p => p.rue === i).flatMap(p =>
        passage(
          la,
          {
            a: p.de,
            b: p.a,
            bas: p.sols[0],
            haut: p.sols[1],
            pied: q.y,
            z: q.z,
            murs: [voisine('x1', p.de), voisine('x0', p.a)],
          },
          coulisse,
        ),
      ),
      ...FACADES[i].map(h => la(mur, (d, t) => maison(d, h, t), { coulisse, fixe: 1 })),
      la(
        mur - 0.1,
        d => {
          if (!i)
            [2.6, 30.3, 33.6, 42].forEach((x, k) => tonneau(d, x, q.y, 0.32 + 0.05 * (k % 2), k % 2 ? '#94664f' : undefined));
        },
        { coulisse },
      ),
      /* le câble du levier : il court au bord de la rue haute, descend le long de la suivante, et tient la herse */
      ...(q.levier
        ? [
            la(
              bord,
              d => {
                d.p('#3a2c44', barre(q.levier, q.y + 0.08, RUES[1].herse.x, q.y + 0.08, 0.06));
                d.p('#3a2c44', barre(RUES[1].herse.x, q.y + 0.08, RUES[1].herse.x, q.y - 4, 0.06));
              },
              { rang: q.z + 0.11 },
            ),
          ]
        : []),
      ...(q.herse
        ? [la(q.z, d => d.p('#3a2c44', barre(q.herse.x, q.y + 5.3, q.herse.x, q.y + 12, 0.06)), { coulisse, rang: q.z + 0.11 })]
        : []),
      /* le sol, puis ce qui le barre */
      la(
        bord,
        d => {
          /* là où le sol monte d'un coup, on voit le côté de la marche, qui file vers les façades */
          q.sol.forEach(([a, , h, trou], k) => {
            const [, , bas, creux] = q.sol[k - 1] || [0, 0, h];
            if (trou || creux || h < bas + 0.5) return;
            const loin = d.a(mur, a, h);
            if (loin[0] < a) d.p('#5f4d66', [a, bas, a, h, ...loin, ...d.a(mur, a, bas)]);
          });
          for (const [a, b, h, trou] of q.sol) {
            if (!trou)
              terrasse(
                d,
                [[a, b]],
                () => h,
                mur,
                3 + i * 10 + a,
                (u, v) => u > a && v < b,
              );
            else {
              d.p('#3a2c44', boite(a, h, b, q.y));
              d.p('#7d6a80', boite(a - 0.02, -14, b + 0.02, h));
              d.p('#8b7790', boite(a, h - 0.1, b, h));
            }
          }
        },
        { coulisse, rang: q.z + 0.12 },
      ),
      la(
        q.z,
        d => {
          q.planchers.forEach(p => echafaudage(d, p, q.y, p[2] + (i ? 1.4 : 4.6)));
          if (!i) citerne(d);
          q.murs.forEach(p => coupe(d, p));
          q.toits.forEach(p => auvent(d, p));
        },
        { coulisse, rang: q.z + 0.1 },
      ),
      vie(i, coulisse),
      ...(q.rideau ? [la(q.z, d => gargouille(d, q.rideau), { coulisse, rang: q.z + 0.04 })] : []),
    ];
  };
  const fond = [
    la(RUES[2].z + 26, d => {
      toits(d, -30, 84, u => 9 + 13 * Math.exp(-(((u - 26) / 28) ** 2)), 5, { l: 6, h: 5 });
      clocher(d, 31, 20, 12);
    }),
    la(RUES[2].z + 12, d => toits(d, -22, 74, u => 8 + 4 * Math.exp(-(((u - 24) / 24) ** 2)), 23, { l: 5.4, h: 5 })),
    averse(RUES[2].z + 9, 60, 11, 0.16),
    averse(RUES[1].z + 3, 60, 21, 0.2),
    averse(PLAN + 4, 60, 31, 0.22),
  ];
  const choses = [...fond, ...RUES.flatMap((_, i) => deLaRue(i))],
    pres = averse(PLAN - 4, 26, 41, 0.3),
    ici = f => (g, r) => dansLeCadre(g, r, () => f(r)),
    peinte = r => q => ({ z: q.z, dessin: oe => q.dessin(oe, m.lampe, m.t, r) });
  return {
    parMorceaux: 1,
    derriere: ici(r => {
      T.nuit = 0;
      horizon(r, m.t, [...choses, plans.figure(r, () => plans.enRoute)].map(peinte(r)), PLAN + 40, { lampe: m.lampe });
    }),
    devant: ici(r => {
      dansLImage(r, () => pres.dessin(camera(r), m.lampe, m.t));
      if (r.vh > 700) carteDeLaLanterne(r, m.lampe);
    }),
    teinte: teinte(m),
    cadrer(r, P, m, k) {
      const { x, y, z, avance } = plans.vu(),
        h = 240,
        w = (h * r.vw0) / r.vh0;
      viser(r, k, {
        x: x + avance * w * 0.1,
        y: y - h * 0.2 - 14,
        vh: h,
        plan: z,
        tout: { x: enX(X + 25.5), y: enY(-(Y + 9.5)), vh: borne((55 * K * r.vh0) / r.vw0, 420, 900) },
      });
    },
  };
}
