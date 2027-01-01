/* ═════════════ SOUS LA VILLE, CE QU'ON VOIT ═════════════
   En haut, le bout du quai, celui des vieilles rues. Dessous, la roche en coupe, et le vide : des pans de pierre l'un derrière l'autre, de plus en plus bleus au loin. Peu de tons, de grandes formes : ici, c'est la lumière qui dessine. */
import { T, borne, dans, doux, entre, halo, hasard, lumiere, melange, placer, poly, trait } from '../film/dessin.js';
import { fanal, fanalPendu, teinte } from '../descente/decor.js';
import { carteDeLaLanterne, dansLeCadre, horizon } from '../monde/paysage.js';
import { K, PLAN } from '../monde/plan.js';
import { viser } from '../monde/vue.js';
import { QUAI } from '../quartier/plan.js';
import { LOINTAINS, rue } from '../quartier/decor.js';
import { PANS, couches, flammes, murDuGrandPuits } from './coupe.js';
import { FENTES, Trappe, cadrerLaTrappe, venir } from './trappe.js';
import {
  BALANCE,
  BLOC,
  CORDE,
  CORNICHES,
  EAU,
  EPAIS,
  FOND,
  GAUCHE,
  GRAND,
  LARGE,
  MASSES,
  NOYE,
  PONTON,
  PUITS,
  TROU,
  VEILLEUSE,
  VIDE,
  VOUTE,
  paires,
} from './plan.js';

const LOIN = '#22325a', // le fond de la grotte, là où l'air est bleu
  PAVE = '#6a5a74',
  DESSUS = '#9a8398';
/* une suite de points, coupée entre deux abscisses, et sa hauteur en un point */
const hauteur = L => {
  const P = [];
  for (let i = 0; i < L.length; i += 2) P.push([L[i], L[i + 1]]);
  return x => {
    for (let i = 1; i < P.length; i++)
      if (x <= P[i][0]) return entre(P[i - 1][1], P[i][1], borne((x - P[i - 1][0]) / (P[i][0] - P[i - 1][0] || 1), 0, 1));
    return P.at(-1)[1];
  };
};
/* le plafond et le sol, pour y suspendre et y poser les pans du fond. À gauche du trou, la voûte est le début de GAUCHE, à l'envers. */
const BASSE = paires(GAUCHE).findIndex(([, y]) => y < -5),
  avant = p => p.filter(([x]) => x < GRAND.de - 0.1), // jusqu'au grand puits ; lui, il n'a ni plafond ni sol proches
  plafond = hauteur(
    [
      ...paires(GAUCHE).slice(1, BASSE).reverse(),
      ...avant(paires(VOUTE).slice(1)),
      ...[
        [GRAND.de, 3],
        [GRAND.a, 3],
        [GRAND.a + 0.2, -4.6],
        [LARGE[1], -4.6],
      ],
    ].flat(),
  ),
  sol = hauteur([...avant(paires(GAUCHE).slice(BASSE)), [GRAND.de, GRAND.fond], [LARGE[1], GRAND.fond]].flat());

export function Decor(N, { px, py, DX }) {
  const { m, P, e } = N,
    points = p => p.map((v, k) => (k % 2 ? py(v) : px(v))),
    /* tant que la dalle tient, le vide s'arrête dessous */
    vide = points(VIDE),
    ferme = points(VIDE.slice(2, -2)),
    masses = MASSES.map(points);

  /* ── la ville, au-dessus ── la même qu'en haut, vue par la même caméra ; à ce bout de la rue, le brouillard est tombé */
  const trappe = Trappe(m, { px, py }),
    pres = () => borne((P.x - px(GRAND.de - 2)) / (2 * K), 0, 1);
  const ville = [...LOINTAINS, ...rue(0, { fissure: () => 1 })];
  const enHaut = r => {
    if (r.cy > py(-1.2)) return;
    placer(DX, 0, 1, 0, () =>
      horizon(
        { ...r, cx: r.cx - DX },
        m.t,
        ville.map(q => ({ z: q.z, dessin: oe => q.dessin(oe, m.lampe, m.t, r) })),
        PLAN + 40,
        { lampe: m.lampe },
      ),
    );
    trappe.ville(r, pres());
    if (r.cx + r.vw > px(GRAND.trappe.de)) trappe.couvercle();
    /* quelqu'un vient : il sort du brouillard */
    if (e.vient) {
      const il = venir(e.vient);
      trappe.homme(il, 0.35 - 0.25 * doux(il.x, 105, 101.6), r, doux(il.x, 105.7, 103.4));
    }
    eclairer(0.8, true);
  };
  /* ce que les flammes ravivent : le fanal, et sa lanterne */
  const [feu, basse, haute, ...suite] = m.torches,
    lampe = suite.at(-1),
    eclairer = flammes(m, py(QUAI), () => (e.casse ? 0.25 : 0));

  /* ── le vide ── */
  const suspendre = (r, i) => {
    /* un pan : ce qui pend du plafond, ce qui monte du sol. Plus il est loin, plus il avance dans le vide, et plus il glisse quand on marche. */
    const loin = 4 - i,
      glisse = (r.cx + r.vw / 2 - px(50)) * 0.075 * loin,
      u0 = Math.floor((r.cx - px(0)) / K) - 4,
      u1 = u0 + Math.ceil(r.vw / K) + 8,
      haut = [],
      bas = [];
    for (let u = u0; u <= u1; u++) {
      const x = u - glisse / K,
        dent = 0.5 * Math.sin(u * 0.9 + i * 2.1) + 0.7 * hasard(u, i + 5) * (u % 3 ? 0.4 : 1.6);
      haut.push(px(u), py(plafond(x) - 0.2 - loin * 0.95 - dent * (0.5 + 0.25 * loin)));
      bas.push(
        px(u),
        py(Math.max(sol(x), EAU - 0.6) + loin * 0.62 + 0.35 * Math.sin(u * 0.55 + i * 1.3) + 0.3 * hasard(u, i + 9)),
      );
    }
    const [a, b] = [px(u0), px(u1)];
    poly(PANS[i], [...haut, b, py(QUAI), a, py(QUAI)]);
    poly(PANS[i], [...bas, b, py(FOND), a, py(FOND)]);
    /* et ce qui ferme la grotte, à gauche */
    const x = px(39.4 + 1.5 * loin) + glisse;
    poly(PANS[i], [
      a - 400,
      py(QUAI),
      x - 30,
      py(QUAI),
      x - 8,
      py(-1),
      x + 6 * Math.sin(i),
      py(-4),
      x - 14,
      py(-6.5),
      x + 4,
      py(FOND),
      a - 400,
      py(FOND),
    ]);
  };
  /* le peu de nuit qui tombe par le trou : un pinceau bleu, qui s'use en descendant, et la pluie dedans */
  const jour = () => {
    if (!e.casse) return;
    const [g, d, y0, y1] = [px(TROU[0]) + 3, px(TROU[1]) - 3, py(QUAI - EPAIS), py(EAU) + 8];
    lumiere(() => {
      for (let i = 0; i < 5; i++) {
        const y = entre(y1, y0, i * 0.17),
          k = (y - y0) / (y1 - y0);
        poly('#7fa8d0', [g, y0, d, y0, d + 26 * k, y, g - 34 * k, y], 0.075);
      }
    });
  };
  /* un pilier de roche monte de la rive et se penche vers le trou ; les corniches sont ses marches */
  const PILIER = [
    [
      '#1c264c',
      [
        50.6, -8.6, 51.6, -6.6, 51.2, -5.2, 52.1, -3.6, 51.5, -2.5, 49.6, -1.7, 48.5, -0.5, 54.2, -0.5, 56.2, -1.2, 58, -2.2,
        58.4, -4, 59.3, -5.4, 59, -6.4, 60.6, -7.6,
      ],
    ],
    [
      '#232e5a',
      [
        50.6, -8.6, 51.6, -6.6, 51.2, -5.2, 52.1, -3.6, 51.5, -2.5, 49.6, -1.7, 48.5, -0.5, 52.4, -0.5, 53.2, -2.2, 54.4, -3.4,
        53.7, -4.9, 54.6, -6.3, 54.2, -8.6,
      ],
    ],
  ];
  const dresser = ([a, b, y, ep], i) => {
    const l = b - a,
      p = (...L) => points(L.map((v, k) => (k % 2 ? y - v * ep : a + v * l)));
    /* sa racine : la pierre s'épaissit sous elle, et se perd dans le pilier */
    poly('#29346a', p(0.04, 0.3, 0.96, 0.3, 0.9, 0.95, 0.74, 1.5, 0.62, 2.5, 0.5, 1.9, 0.34, 1.6, 0.14, 1));
    poly('#1c2550', p(0.5, 0.4, 0.96, 0.3, 0.9, 0.95, 0.74, 1.5, 0.62, 2.5, 0.56, 1.3));
    poly('#333d6b', p(0, 0, 1, 0, 0.97, 0.5, 0.8, 0.42, 0.68, 0.66, 0.46, 0.48, 0.3, 0.7, 0.12, 0.42, 0.03, 0.5));
    poly('#5a6694', p(0, 0, 1, 0, 0.995, 0.11, 0.7, 0.14, 0.4, 0.09, 0.005, 0.13));
    for (let k = 0; k < 2 + l / 3; k++) {
      const u = 0.1 + 0.8 * hasard(i, k + 3);
      poly('#262f58', p(u, 0.16, u + 0.5 / l, 0.16, u + 0.36 / l, 0.4, u + 0.12 / l, 0.36));
    }
  };
  /* ce que d'autres ont laissé là : les pieux du ponton, le crochet de la corde, la grille au fond de la fosse */
  const pieux = ({ de, a, y }, ou) => {
    for (const u of ou) {
      const x = entre(de, a, u);
      poly('#4a3440', points([x - 0.08, -8.6, x - 0.06, y, x + 0.06, y, x + 0.08, -8.6]));
    }
  };
  /* une échelle de fer, scellée dans la paroi */
  const echelle = (x, bas, haut) => {
    for (let y = bas + 0.2; y < haut; y += 0.34) poly('#4a5578', points([x, y, x + 0.27, y, x + 0.27, y + 0.07, x, y + 0.07]));
    poly('#5b6890', points([x + 0.19, bas, x + 0.27, bas, x + 0.27, haut + 0.02, x + 0.19, haut + 0.02]));
  };
  const laisses = () => {
    pieux(PONTON, [0.35, 0.62, 0.93]);
    echelle(NOYE.creux.de, NOYE.creux.sol, NOYE.creux.bord);
    echelle(PUITS.de, PUITS.fond + 1, PUITS.bord);
    /* en face de l'échelle du puits, le rail où glisse le plateau */
    const [x0, x1, y0, y1] = [PUITS.a - 0.13, PUITS.a - 0.03, PUITS.fond + 0.6, PUITS.haut - 0.5];
    poly('#4a5578', points([x0, y0, x1, y0, x1, y1, x0, y1]));
    for (const [x, y] of [[CORDE.x, CORDE.haut]])
      poly('#3a2c44', points([x - 0.22, y + 0.5, x + 0.22, y + 0.5, x + 0.1, y, x - 0.1, y]));
    const { fosse } = BALANCE;
    for (let x = fosse.de + 0.3; x < fosse.a - 0.2; x += 0.26)
      poly(
        '#0b0d1e',
        points([x, fosse.fond + 0.02, x + 0.13, fosse.fond + 0.02, x + 0.13, fosse.fond - 0.16, x, fosse.fond - 0.16]),
      );
  };
  const caverne = r =>
    dans(e.casse ? vide : ferme, () => {
      poly(LOIN, [r.cx - 5, r.cy - 5, r.cx + r.vw + 5, r.cy - 5, r.cx + r.vw + 5, r.cy + r.vh + 5, r.cx - 5, r.cy + r.vh + 5]);
      for (let i = 0; i < 5; i++) suspendre(r, i);
      eclairer(0.75, false);
      for (const [c, p] of PILIER) poly(c, points(p));
      CORNICHES.forEach(dresser);
      laisses();
      murDuGrandPuits(r, points);
      eclairer(0.9, false);
      jour();
    });

  /* le bord de la roche : là où l'on marche, un filet de lumière ; ailleurs, rien */
  const bords = [paires(GAUCHE).slice(BASSE + 7), paires(BLOC)];
  const roche = r => {
    for (const p of masses) dans(p, () => couches(r, { px, py }, FOND));
    for (const bord of bords)
      for (let i = 1; i < bord.length; i++) {
        const [[a, b], [c, d]] = [bord[i - 1], bord[i]];
        if (c > a) poly('#4a5680', points([a, b, c, d, c, d - 0.1, a, b - 0.1]), Math.min(b, d) < -9.1 ? 0.35 : 0.9);
      }
    if (e.casse) trou();
    conduit(r);
    eclairer(0.8, false);
  };
  /* du lac au grand puits : un conduit plein d'eau, une grille à chaque bout */
  const conduit = r => {
    const {
      a,
      lac,
      conduit: [y0, y1],
    } = GRAND;
    if (px(lac.de) < r.cx || px(a) > r.cx + r.vw) return;
    poly('#0f3f5a', points([a - 0.02, y0, lac.de + 0.02, y0, lac.de + 0.02, y1, a - 0.02, y1]));
    poly('#5b5272', points([a, y1, lac.de, y1, lac.de, y1 + 0.12, a, y1 + 0.12]), 0.7);
    for (const x of [a - 0.06, lac.de - 0.06])
      for (let y = y0; y < y1; y += 0.16) poly('#39436a', points([x, y, x + 0.12, y, x + 0.12, y + 0.06, x, y + 0.06]));
  };
  /* le trou, dans l'épaisseur du quai : les pavés cassés de part et d'autre, et le noir entre les deux */
  const [G, D] = TROU;
  const trou = () => {
    const y = QUAI;
    poly(
      '#0e1024',
      points([
        G - 0.12,
        y + 0.14,
        D + 0.1,
        y + 0.14,
        D + 0.02,
        y - 0.3,
        D + 0.12,
        y - 0.7,
        D,
        y - EPAIS,
        G,
        y - EPAIS,
        G - 0.1,
        y - 0.6,
        G + 0.04,
        y - 0.3,
      ]),
    );
    poly(
      PAVE,
      points([
        G - 0.5,
        y - 0.1,
        G - 0.06,
        y - 0.1,
        G + 0.08,
        y - 0.36,
        G - 0.1,
        y - 0.62,
        G + 0.1,
        y - EPAIS,
        G - 0.4,
        y - EPAIS - 0.12,
      ]),
    );
    poly(
      PAVE,
      points([
        D + 0.5,
        y - 0.1,
        D + 0.04,
        y - 0.1,
        D - 0.1,
        y - 0.4,
        D + 0.1,
        y - 0.74,
        D - 0.06,
        y - EPAIS,
        D + 0.4,
        y - EPAIS - 0.1,
      ]),
    );
    poly(DESSUS, points([G - 0.5, y, G - 0.04, y, G - 0.06, y - 0.1, G - 0.5, y - 0.1]));
    poly(DESSUS, points([D + 0.5, y, D + 0.02, y, D + 0.04, y - 0.1, D + 0.5, y - 0.1]));
  };
  /* un pavé qui n'est plus dans le quai : du même gris que ceux qui y sont restés */
  const pave = (g, b) => {
    const avant = T.g,
      [c, s] = [Math.cos(b.a), Math.sin(b.a)],
      q = b.contour.map(([x, y]) => [b.x + x * c - y * s, b.y + x * s + y * c]),
      mouille = b.y > py(EAU) - 2 ? 0.35 : 0;
    T.g = g;
    poly(melange(PAVE, '#141a36', mouille), q.flat());
    /* la face qui regarde le ciel est la plus claire */
    const i = q.map((_, k) => k).sort((k, l) => q[k][1] + q[(k + 1) % q.length][1] - q[l][1] - q[(l + 1) % q.length][1])[0],
      [u, v] = [q[i], q[(i + 1) % q.length]];
    poly(melange(DESSUS, '#141a36', mouille), [...u, ...v, v[0], v[1] + 1.3, u[0], u[1] + 1.3]);
    T.g = avant;
  };
  /* le fanal : droit sur le quai, puis pendu à son mât tordu */
  const lampadaire = t => g => {
    const avant = T.g,
      [x, y] = e.pied,
      [c, s] = [Math.cos(e.penche), Math.sin(e.penche)],
      p = (u, v) => [x + u * c + v * s, y - u * s + v * c];
    T.g = g;
    trait('#54303a', ...p(0, 2), 0.9, ...p(1.2, -41), 0.8);
    trait('#54303a', ...p(0.8, -40.6), 0.7, ...p(9.6, -41), 0.6);
    T.g = avant;
    fanal({ ...t, pied: null })(g);
  };
  feu.dessin = lampadaire(feu);
  /* trois lampes pendent au plafond : celle de la vasque, celle du puits, et la veilleuse */
  const pendre = (q, haut) => g => {
    const avant = T.g;
    T.g = g;
    trait('#54303a', q.x, py(haut) - 1, 0.6, q.x, q.y - 9, 0.5);
    T.g = avant;
    fanal({ ...q, pied: null })(g);
  };
  basse.dessin = pendre(basse, plafond(NOYE.lampe[0]));
  haute.dessin = pendre(haute, PUITS.plafond);
  suite.at(-2).dessin = pendre(suite.at(-2), plafond(VEILLEUSE[0]));
  /* celles des niches : sur le mur du fond, chacune dans son creux */
  for (const q of suite.slice(0, GRAND.niches.length)) q.dessin = g => fanal({ ...q, pied: null })(g);
  /* la porte du grand puits : fermée, on la voit par la tranche ; ouverte, sa face fuit vers le fond */
  m.vantaux[1].dessin = (g, v) => {
    const dehors = T.g;
    T.g = g;
    const l = 26 * Math.sin(1.35 * doux(v.k, 0, 1)),
      [x, y0, y1] = [v.x, v.y0 - 2, v.y1],
      hautA = u => y0 + 3.4 * u * (l / 26),
      basA = u => y1 - 2.2 * u * (l / 26),
      P = (u, w) => [x + 2 + l * u, entre(hautA(u), basA(u), w)],
      planche = (u0, u1, c) => poly(c, [...P(u0, 0), ...P(u1, 0), ...P(u1, 1), ...P(u0, 1)]);
    for (let i = 0; i < 4 && l > 1; i++) planche(i / 4, (i + 0.94) / 4, melange('#5a4048', '#7a5a56', i / 3));
    if (l > 1)
      for (const w of [0.16, 0.78]) poly('#39436a', [...P(0, w), ...P(0.94, w), ...P(0.94, w + 0.07), ...P(0, w + 0.07)]);
    poly('#6b4a4c', [x - 2.6, y0, x + 2.6, y0, x + 2.6, y1, x - 2.6, y1]);
    poly('#8f6a60', [x - 2.6, y0, x - 1.4, y0, x - 1.4, y1, x - 2.6, y1]);
    for (const w of [0.16, 0.78])
      poly('#39436a', [
        x - 3.2,
        entre(y0, y1, w),
        x + 3.2,
        entre(y0, y1, w),
        x + 3.2,
        entre(y0, y1, w + 0.07),
        x - 3.2,
        entre(y0, y1, w + 0.07),
      ]);
    T.g = dehors;
  };
  lampe.dessin = fanalPendu(lampe);
  lampe.b.dessin = () => {};
  m.corps.find(b => b.trappe).dessin = () => {};
  /* dans l'épaisseur du quai, tant qu'il tient, on ne voit que la rue */
  for (const b of m.corps) if (b.mur) b.dessin = (g, q) => q.mur || pave(g, q);

  const ici = f => (g, r) => dansLeCadre(g, r, () => f(r)),
    clarte = (x, y) => (e.casse && Math.abs(x - px(47.15)) < 34 ? 0.35 * borne((py(EAU) - y) / 200 + 0.6, 0, 1) : 0);
  return {
    derriere: ici(r => {
      T.nuit = 0;
      enHaut(r);
      caverne(r);
    }),
    roches: ici(roche),
    devant: ici(r => {
      /* elle s'accroche à la corde : la lanterne pend devant elle */
      if (P.mode === 'corde') lampe.dessin(T.g);
      if (m.lampe.lum > 0.02) lumiere(() => halo('#ffb454', m.lampe.x, m.lampe.y, 44, 0.26 * m.lampe.lum, 5));
      for (const q of m.torches) if (q.feu) lumiere(() => halo('#ffb454', q.x, q.y, 70, 0.3, 6));
      /* quand les flammes meurent, il ne reste que les fentes */
      if (e.vient) {
        const reste = Math.max(m.lampe.lum, e.lueur);
        trappe.noir(r, FENTES, borne(1.1 - 1.1 * reste, 0, 1), { bas: GRAND.niches.at(-1)[1] });
        if (!m.lampe.feu) trappe.fumee(m.lampe, e.noir);
      }
      trappe.brume(r, pres());
      if (r.vh > 500) carteDeLaLanterne(r, m.lampe);
    }),
    /* un morceau de pavé cassé en deux est encore un pavé */
    paver() {
      for (const b of m.corps) if (b.k === 'moellon') b.dessin ??= pave;
    },
    teinte: teinte(m, clarte),
    cadrer(r, P, m, k) {
      if (e.vient) return cadrerLaTrappe(r, k, { px, py }, (py(0) - P.y) / K);
      const vite = borne((Math.abs(P.vy) - 120) / 260, 0, 1),
        dessous = borne((py(QUAI) + 60 - P.y) / -160, 0, 1), // sous le quai, on voit plus large
        eau = borne((P.y - py(-5)) / 60, 0, 1) * borne((px(56) - P.x) / 60, 0, 1),
        /* au bord du puits, on voit jusqu'au fond, et le réservoir à côté */
        puits = borne(2.4 - Math.abs(P.x - px(PUITS.de)) / (2.6 * K), 0, 1) * borne((P.y - py(-7.5)) / 20, 0, 1),
        /* de la vasque au creux, on voit les deux eaux à la fois */
        deux = borne((6.6 - Math.abs(P.x - px(65.2)) / K) / 1.6, 0, 1) * dessous,
        /* le grand puits : on le tient au milieu, avec le lac qui baisse à côté */
        grand = borne((P.x - px(95.6)) / (2 * K), 0, 1) * borne((px(106) - P.x) / K, 0, 1),
        vh = entre(entre(240, 250, dessous), 320, Math.max(eau, puits, deux * 0.75, grand)),
        w = (vh * r.vw0) / r.vh0;
      viser(r, k, {
        x: entre(entre(P.x + P.f * w * 0.06, px(64.6), deux * 0.7), px(102.4), grand),
        y: entre(P.y - vh * entre(entre(0.2, 0.4, eau), 0, puits) - 14, py(-6.1), deux * 0.8) + 40 * vite + 24 * grand,
        vh,
        vif: entre(0.06, 0.2, vite),
        tout: { x: px(66), y: py(-2.5), vh: borne((66 * K * r.vh0) / r.vw0, 420, 950) },
      });
    },
  };
}
