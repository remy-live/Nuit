/* ═════════════ LE CIMETIÈRE DES BATEAUX, CE QU'ON VOIT ═════════════
   Le premier bateau est coupé en long : on voit dans sa cale. Derrière, les autres, debout ou couchés, jusqu'à l'horizon. */
import { chalutier, grand } from '../decors/epaves.js';
import { flaque } from '../decors/choses.js';
import { fanal, teinte } from '../descente/decor.js';
import { T, borne, dans, dansTous, doux, entre, halo, hasard, lumiere, melange, placer, poly, trait } from '../film/dessin.js';
import { flammes } from '../grotte/coupe.js';
import { carteDeLaLanterne, dansLeCadre, horizon } from '../monde/paysage.js';
import { K, PLAN, enX, enY } from '../monde/plan.js';
import { peau, strates } from '../monde/strates.js';
import { viser } from '../monde/vue.js';
import { BOUT, CALE, DUNE, ENTREPONT, FOND, GAILLARD, LARGE, PLAINE, PONT, POUPE, QUILLE, X, Y } from './plan.js';

const BOIS = { coupe: '#8a5550', arete: '#c08a68', ombre: '#2a1a34', fond: '#33213c' },
  VIRURES = ['#4c3048', '#452b45', '#3e2741', '#37233d', '#321f39'],
  MUR = 0.36; // l'épaisseur de la coque
export function Decor(N, { px, py }) {
  const { m, P, e } = N,
    [DX, DY] = [px(0) - enX(X), py(0) - enY(-Y)],
    points = p => p.map((v, k) => (k % 2 ? py(v) : px(v))),
    choses = [
      grand(X + 28, 136),
      grand(X + 74, 168, { cap: -0.5, gite: -0.3, tangage: -0.08 }),
      chalutier(X + 52, 126),
      grand(X - 4, 196, { cap: 0.7, gite: 0.4 }),
      flaque(X + 40, 123, 5, 1.4, 3),
      flaque(X + 16, 127, 4, 1.2, 8),
    ].sort((a, b) => b.z - a.z),
    eclairer = flammes(m, 1e9, () => 1);
  m.torches[0].dessin = g => fanal({ ...m.torches[0], pied: null })(g);
  /* le sable : la dune, ce que le bateau y a creusé, la plaine */
  const sable = points([
      ...[...DUNE, POUPE + 0.3, 5.6, POUPE + 1.3, 3, 17, 1.3, CALE.de, 0.7, 40, 0.6, ...PLAINE],
      ...[LARGE[1] + 60, 0.5, LARGE[1] + 60, FOND - 30, LARGE[0] - 60, FOND - 30, LARGE[0] - 60, 9.6],
    ]),
    lit = u => 8.4 * (1 - doux(u, -2, 17));
  /* ce qui est fermé : la poupe, l'avant ; et dedans, ce qu'on voit par la coupe */
  const H = GAILLARD.v,
    POUPES = [POUPE - 0.35, PONT + 0.05, CALE.de, PONT, CALE.de, QUILLE, 16.6, 1.3, POUPE + 0.7, 3],
    CREUX = [POUPE + 0.25, PONT - 0.28, CALE.de - MUR, PONT - 0.28, CALE.de - MUR, 1.5, 16.8, 1.72, POUPE + 1.12, 3.2],
    PROUE = [
      ENTREPONT.a,
      H,
      GAILLARD.a,
      H,
      GAILLARD.a + 0.7,
      H + 0.9,
      GAILLARD.a + 1.2,
      H + 0.9,
      GAILLARD.a + 0.5,
      5.6,
      48.4,
      3,
      47,
      1.6,
      45,
      QUILLE,
      ENTREPONT.a,
      QUILLE,
    ],
    AVANT = [
      ENTREPONT.a + MUR,
      H - 0.28,
      GAILLARD.a - 0.3,
      H - 0.28,
      GAILLARD.a,
      5.7,
      47.95,
      3.2,
      46.7,
      1.95,
      44.9,
      1.3,
      ENTREPONT.a + MUR,
      1.3,
    ],
    SOUTE = [CALE.a + 0.34, ENTREPONT.v - 0.28, ENTREPONT.a, ENTREPONT.v - 0.28, ENTREPONT.a, 1.3, CALE.a + 0.34, 1.3];
  const [creux, avant, soute] = [CREUX, AVANT, SOUTE].map(points),
    cale = points([CALE.de, PONT + 0.1, CALE.a, PONT + 0.1, CALE.a, CALE.fond, CALE.de, CALE.fond]),
    bateau = points([...POUPES.slice(0, 4), ENTREPONT.a, PONT, ...PROUE.slice(0, -2), 19, QUILLE, ...POUPES.slice(-4)]);
  /* le fond d'une pièce : ses virures, ses membrures */
  const boiserie = (g, d, haut, bas, k = 0) => {
    poly(melange(BOIS.fond, BOIS.ombre, k), points([g, haut, d, haut, d, bas, g, bas]));
    for (let i = 0, v = haut; v > bas; i++, v -= 0.92)
      poly(
        melange(VIRURES[Math.min(4, i)], BOIS.ombre, k),
        points([g, v, d, v, d, Math.max(bas, v - 0.86), g, Math.max(bas, v - 0.86)]),
      );
    for (let u = Math.ceil(g / 1.4) * 1.4; u < d - 0.1; u += 1.4) {
      poly(BOIS.ombre, points([u, haut, u + 0.24, haut, u + 0.24, bas, u, bas]));
      poly(melange('#5b3b50', BOIS.ombre, k), points([u, haut, u + 0.06, haut, u + 0.06, bas, u, bas]));
    }
  };
  /* une barrique couchée, dans le noir */
  const barrique = (u, v) => {
    const [x, y] = [px(u), py(v) - 12];
    poly(
      '#2a1a30',
      Array.from({ length: 12 }, (_, i) => [x + 12.6 * Math.cos(i * 0.5236), y + 12 * Math.sin(i * 0.5236)]).flat(),
    );
    poly(
      '#54343f',
      Array.from({ length: 12 }, (_, i) => [x + 10.6 * Math.cos(i * 0.5236), y + 10 * Math.sin(i * 0.5236)]).flat(),
    );
    for (const d of [-5, 0, 5]) trait('#3a2434', x + d, y - 8.6, 0.8, x + d, y + 8.6, 0.8);
  };
  /* ce que la lanterne éclaire à travers le caillebotis */
  const rais = () => {
    const l = m.lampe;
    if (l.lum < 0.05 || l.y > py(PONT) || l.x < px(CALE.de - 1) || l.x > px(BOUT + 1)) return;
    const h = py(PONT) - l.y + 4,
      bas = py(CALE.fond);
    lumiere(() =>
      dans(cale, () => {
        for (let i = -4; i <= 4; i++) {
          const x = Math.round(l.x / 9.4) * 9.4 + i * 9.4,
            k = (bas - l.y) / h,
            [a, b] = [x - 2.6, x + 2.6];
          poly(
            '#ffb060',
            [a, py(PONT), b, py(PONT), l.x + (b - l.x) * k, bas, l.x + (a - l.x) * k, bas],
            0.05 * l.lum * (1 - Math.abs(i) * 0.12),
          );
        }
      }),
    );
  };
  /* le grand mât, cassé ; ses haubans vont au gaillard et à la poupe */
  const mat = () => {
    const [u, h] = [24.2, 15.2];
    trait('#241c34', px(u - 0.3), py(CALE.fond), 6, px(u), py(h), 4.2);
    trait('#5b4660', px(u - 0.3) - 3.4, py(CALE.fond), 1.5, px(u) - 2.4, py(h), 1);
    poly('#241c34', [
      px(u) - 4.2,
      py(h),
      px(u) - 2,
      py(h) - 12,
      px(u) - 0.6,
      py(h) - 4,
      px(u) + 1.6,
      py(h) - 17,
      px(u) + 4.2,
      py(h),
    ]);
    trait('#241c34', px(u - 3.4), py(12.3), 2.6, px(u + 3.8), py(12.9), 2);
    trait('#5b4660', px(u - 3.4), py(12.3) - 1.4, 0.7, px(u + 3.8), py(12.9) - 1.2, 0.5);
    /* un reste de voile */
    poly('#6f5f86', points([u - 3.2, 12.2, u + 0.4, 12.5, u + 0.2, 10.4, u - 1, 9.4, u - 2, 10.2, u - 2.9, 9.7]));
    poly('#83719a', points([u - 3.2, 12.2, u - 1.2, 12.4, u - 1.5, 10, u - 2, 10.2, u - 2.9, 9.7]));
    for (const [a, v] of [
      [POUPE + 0.4, PONT + 1.2],
      [CALE.de + 1, PONT],
      [GAILLARD.a - 1, GAILLARD.v],
    ])
      trait('#6b5866', px(u), py(h - 1), 0.55, px(a), py(v), 0.55);
    trait('#5b4660', px(39.2), py(ENTREPONT.v), 4.4, px(39.4), py(ENTREPONT.v + 2.2), 4);
  };
  /* le garde-corps, là où il en reste */
  const garde = (a, b, v, pas = 1.5) => {
    for (let u = a; u <= b + 0.01; u += pas) trait('#3a2438', px(u), py(v), 1.5, px(u), py(v + 0.95), 1.2);
    trait('#6b4456', px(a), py(v + 0.95), 1.3, px(b), py(v + 0.95), 1.3);
    trait('#5a3a4c', px(a), py(v + 0.5), 0.8, px(b), py(v + 0.5), 0.8);
  };
  /* le bois qu'on a coupé : le fond, la poupe, la marche, le gaillard, l'étrave */
  const coupe = () => {
    const c = (...p) => poly(BOIS.coupe, points(p)),
      a = (...p) => poly(BOIS.arete, points(p));
    /* le fond et l'étrave */
    c(CALE.de - MUR, CALE.fond, CALE.a + 0.1, CALE.fond, CALE.a + 0.1, QUILLE, CALE.de - MUR, QUILLE);
    /* la cloison de l'entrepont, son plancher */
    c(CALE.a, ENTREPONT.v, CALE.a + 0.34, ENTREPONT.v, CALE.a + 0.34, QUILLE, CALE.a, QUILLE);
    c(CALE.a, ENTREPONT.v, ENTREPONT.a + 0.1, ENTREPONT.v, ENTREPONT.a + 0.1, ENTREPONT.v - 0.28, CALE.a, ENTREPONT.v - 0.28);
    a(CALE.a - 0.06, ENTREPONT.v, ENTREPONT.a, ENTREPONT.v, ENTREPONT.a, ENTREPONT.v - 0.1, CALE.a - 0.06, ENTREPONT.v - 0.1);
    a(POUPE, PONT, CALE.de, PONT, CALE.de, PONT - 0.09, POUPE, PONT - 0.09);
    a(CALE.de, CALE.fond, CALE.a, CALE.fond, CALE.a, CALE.fond - 0.09, CALE.de, CALE.fond - 0.09);
    /* le gaillard */
    for (let v = ENTREPONT.v + 0.5; v < GAILLARD.v - 0.3; v += 0.52)
      trait('#6a3f44', px(ENTREPONT.a), py(v), 0.7, px(ENTREPONT.a + MUR), py(v), 0.7);
    c(
      ENTREPONT.a - 0.12,
      GAILLARD.v,
      GAILLARD.a,
      GAILLARD.v,
      GAILLARD.a,
      GAILLARD.v - 0.28,
      ENTREPONT.a - 0.12,
      GAILLARD.v - 0.28,
    );
    a(
      ENTREPONT.a - 0.12,
      GAILLARD.v,
      GAILLARD.a,
      GAILLARD.v,
      GAILLARD.a,
      GAILLARD.v - 0.09,
      ENTREPONT.a - 0.12,
      GAILLARD.v - 0.09,
    );
    /* le beaupré */
    trait('#241c34', px(GAILLARD.a - 1.6), py(GAILLARD.v + 0.2), 4.4, px(GAILLARD.a + 6), py(GAILLARD.v + 2.5), 2.2);
    trait('#6b4c5c', px(GAILLARD.a - 1.6), py(GAILLARD.v + 0.32), 1.1, px(GAILLARD.a + 6), py(GAILLARD.v + 2.56), 0.6);
  };
  /* le caillebotis : un cadre, des lattes, et du jour entre elles */
  const caillebotis = r => {
    const [g, d] = [Math.max(CALE.de, LARGE[0] + r.cx / K - 1), Math.min(BOUT, LARGE[0] + (r.cx + r.vw) / K + 1)],
      LATTE = 0.4;
    for (let i = Math.floor((g - CALE.de) / LATTE); CALE.de + i * LATTE < d; i++) {
      const u = CALE.de + i * LATTE;
      if (u < CALE.de) continue;
      poly('#7d5058', points([u, PONT - 0.02, u + 0.17, PONT - 0.02, u + 0.17, PONT - 0.25, u, PONT - 0.25]));
      if (i % 4 === 0) poly('#5a3646', points([u - 0.03, PONT, u + 0.24, PONT, u + 0.24, PONT - 0.36, u - 0.03, PONT - 0.36]));
    }
    poly(BOIS.arete, points([Math.max(CALE.de, g), PONT, d, PONT, d, PONT - 0.07, Math.max(CALE.de, g), PONT - 0.07]));
    poly('#6a4350', points([Math.max(CALE.de, g), PONT - 0.24, d, PONT - 0.24, d, PONT - 0.3, Math.max(CALE.de, g), PONT - 0.3]));
    /* au bout, il a cassé */
    if (d >= BOUT)
      poly(
        '#7d5058',
        points([
          BOUT - 0.1,
          PONT,
          BOUT + 0.5,
          PONT - 0.12,
          BOUT + 0.2,
          PONT - 0.2,
          BOUT + 0.7,
          PONT - 0.34,
          BOUT - 0.1,
          PONT - 0.3,
        ]),
      );
    for (const u of [21.6, 25.6, 29.6, 33.6]) {
      poly('#4a2d40', points([u, PONT - 0.3, u + 0.2, PONT - 0.3, u + 0.2, PONT - 0.62, u, PONT - 0.62]));
    }
    poly(
      '#4a2d40',
      points([
        Math.max(CALE.de, g),
        PONT - 0.46,
        Math.min(d, BOUT - 0.4),
        PONT - 0.46,
        Math.min(d, BOUT - 0.4),
        PONT - 0.6,
        Math.max(CALE.de, g),
        PONT - 0.6,
      ]),
    );
  };
  const ici = f => (g, r) => dansLeCadre(g, r, () => f(r));
  return {
    derriere: ici(r => {
      T.nuit = 0;
      placer(DX, DY, 1, 0, () => horizon({ ...r, cx: r.cx - DX, cy: r.cy - DY }, m.t, choses, PLAN + 0.5, { lampe: null }));
      mat();
      garde(POUPE + 0.5, CALE.de + 4.6, PONT);
      garde(ENTREPONT.a + 0.6, GAILLARD.a - 0.4, GAILLARD.v);
      dans(cale, () => {
        boiserie(CALE.de, CALE.a, PONT, CALE.fond);
        eclairer(0.8);
      });
      /* l'entrepont : le bord du bateau, dont le haut a cassé */
      const bris = [CALE.a, PONT - 0.2];
      for (let i = 0; i <= 12; i++)
        bris.push(entre(CALE.a, ENTREPONT.a, i / 12), PONT - 0.5 - 1.1 * hasard(i, 4) - (i % 2 ? 0.5 : 0));
      dans(points([...bris, ENTREPONT.a, ENTREPONT.v, CALE.a, ENTREPONT.v]), () => {
        boiserie(CALE.a, ENTREPONT.a, PONT, ENTREPONT.v);
        eclairer(0.8);
      });
      rais();
    }),
    roches: ici(r => {
      dans(sable, () => strates(r, { g: LARGE[0], py, lit }));
      peau(DUNE, points);
      peau([CALE.de, QUILLE - 0.1, 45, QUILLE - 0.05, ...PLAINE, LARGE[1] + 60, 0.5], points);
      for (const p of [POUPES, PROUE]) poly(BOIS.coupe, points(p));
      dans(creux, () => boiserie(POUPE, CALE.de, PONT, 1.2, 0.45));
      dans(soute, () => {
        boiserie(CALE.a, ENTREPONT.a, ENTREPONT.v, 1.2, 0.6);
        for (const [u, v] of [
          [36.4, 1.3],
          [37.7, 1.3],
          [40.6, 1.3],
          [37.05, 2.35],
        ])
          barrique(u, v);
      });
      dans(avant, () => boiserie(ENTREPONT.a, GAILLARD.a + 1, GAILLARD.v, 1.2, 0.35));
      coupe();
      dansTous([sable, bateau], () => eclairer(0.75));
      caillebotis(r);
    }),
    devant: ici(r => {
      if (m.lampe.lum > 0.02) lumiere(() => halo('#ffb454', m.lampe.x, m.lampe.y, 44, 0.26 * m.lampe.lum, 5));
      if (r.vh > 500) carteDeLaLanterne(r, m.lampe);
    }),
    teinte: teinte(m),
    cadrer(r, P, m, k) {
      const u = N.ou().x,
        aspect = r.vw0 / r.vh0,
        aller = (a, b, k) => ({ x: entre(a.x, b.x, k), y: entre(a.y, b.y, k), vh: entre(a.vh, b.vh, k) }),
        marche = { x: P.x + 0.1 * 270 * aspect * P.f, y: P.y - 60, vh: 270 },
        /* sur le bateau, on voit la vague et tout ce qu'elle porte, du fond de la cale au gaillard */
        abord = {
          x: borne(
            P.x + 0.1 * 300 * aspect * P.f,
            px(POUPE - 2) + (300 * aspect) / 2,
            Math.max(px(GAILLARD.a + 3) - (300 * aspect) / 2, px(30)),
          ),
          y: py(5.6),
          vh: 300,
        };
      let c = aller(marche, abord, doux(u, 9, 16));
      if (e.scene === 'loin') c = { x: px(26), y: py(8.5), vh: borne((78 * K) / aspect, 760, 1500), vif: 0.03 };
      if (e.scene === 'adieu') c = { x: P.x + 90, y: py(8.6), vh: 380, vif: 0.02 };
      viser(r, k, { vif: 0.045, ...c, tout: { x: px(29), y: py(9), vh: borne((86 * K) / aspect, 800, 1700) } });
    },
  };
}
