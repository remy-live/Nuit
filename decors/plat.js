/* ═════════════ À PLAT ═════════════
   Ce qui vit, ce qui est rond ou souple, se dessine comme dans le film : une silhouette, un côté un peu plus clair, rien de plus. La chose est posée à sa place dans l'espace, et le sable lui couvre le pied.
   La nuit rend toutes les couleurs sourdes ; près de la lanterne, elles reviennent. */
import { T, TAU, borne, entre, halo, hasard, lumiere, melange, placer, poly } from '../film/dessin.js';
import { lueur } from '../monde/clarte.js';
import { NUIT, sableA } from '../monde/paysage.js';
import { AXE, K, PLAN, X0, Y0, relief } from '../monde/plan.js';
import { BRUME } from './volume.js';

export const chemin = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/* faire(d, t) dessine en mètres, le pied en (0, 0), y vers le haut. d.p(couleur, points, alpha) ; d.k : ce qu'elle reçoit de la lanterne ; pied : la largeur du sable qui la recouvre */
export const plat = (x, z, haut, faire, { y = relief(x, z), pied = 0 } = {}) => ({
  z,
  dessin(oe, l, t) {
    const s = oe.S(z),
      X = oe.X(x, z),
      dist = z - oe.z;
    if (dist < 1 || X < -haut * s - 40 || X > T.W + haut * s + 40) return;
    const brume = 1 - Math.exp(-Math.max(0, dist - 9) / 60),
      k = Math.min(0.85, 1.5 * lueur(l, X0 + (x - AXE) * K, Y0 - (y + haut * 0.35) * K, (z - PLAN) * K)),
      ton = c => {
        const nuit = melange(melange(c, '#2a2148', 0.42), BRUME, brume);
        return k > 0.01 ? melange(nuit, melange(c, '#ffd894', 0.16), k) : nuit;
      },
      retourne = P => P.map((v, i) => (i % 2 ? -v : v));
    placer(X, oe.Y(y, z), s, 0, () => {
      faire({ p: (c, P, a) => poly(ton(c), retourne(P), a), k, l, oe, ton }, t);
      if (!pied) return;
      /* le sable, ramené contre son pied */
      const c = melange(sableA(dist), NUIT.relief, 0.3);
      poly(c, [
        -pied,
        0.03,
        -pied * 0.62,
        -0.05,
        -pied * 0.2,
        -0.1,
        pied * 0.3,
        -0.085,
        pied * 0.7,
        -0.035,
        pied,
        0.03,
        pied * 0.5,
        0.09,
        -pied * 0.5,
        0.09,
      ]);
      poly(
        NUIT.rive,
        [-pied * 0.7, -0.04, -pied * 0.2, -0.1, pied * 0.3, -0.085, pied * 0.66, -0.04, pied * 0.2, -0.06, -pied * 0.25, -0.07],
        0.2,
      );
    });
  },
});
export const clair = (c, k = 0.14) => melange(c, '#f0e6d0', k);
export const sombre = (c, k = 0.2) => melange(c, '#1c1434', k);
/* un ruban le long d'un chemin : large(u) sa demi-largeur. Rend tout le contour, et la moitié qui prend la lumière */
export const ruban = (P, large) => {
  const n = P.length - 1,
    [G, D] = [[], []];
  P.forEach((p, i) => {
    const [a, b] = [P[Math.max(0, i - 1)], P[Math.min(n, i + 1)]],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      w = large(i / n, i),
      [u, v] = [((b[1] - a[1]) / d) * w, ((a[0] - b[0]) / d) * w];
    G.push([p[0] - u, p[1] - v]);
    D.push([p[0] + u, p[1] + v]);
  });
  const envers = L => L.slice().reverse();
  return { tout: [...G, ...envers(D)].flat(), moitie: [...G, ...envers(P)].flat() };
};
const lampeEn = l => [(l.x - X0) / K + AXE, -(l.y - Y0) / K];
/* de combien la lanterne agit à cet endroit : 0 loin, 1 tout près */
const pres = (l, x, y, z, r) => {
  const [a, b] = lampeEn(l);
  return l.lum * borne(1 - Math.hypot(a - x, (b - y) * 0.5, PLAN - 0.3 - z) / r, 0, 1);
};

/* ── LES ALGUES ── de longs rubans qui partent d'un même pied. Dans le noir, elles sont couchées ; que la lanterne approche, et l'eau qu'elles ont gardée les redresse. o.debout : ce qu'elles font toutes seules */
export const ALGUES = ['#3f6a5e', '#37605c', '#4a6b56', '#566a50', '#41587a'];
export const algue = (x, z, h, o = {}) => {
  const y = relief(x, z),
    cle = Math.round(x * 13 + z * 7),
    loin = z - PLAN > 9,
    brins = o.brins || (loin ? 5 : 7),
    n = loin ? 9 : 14,
    c0 = ALGUES[Math.floor(hasard(cle, 2) * ALGUES.length)];
  return plat(
    x,
    z,
    h,
    ({ p, l }, t) => {
      const k = Math.max(o.debout || 0, Math.min(1, 1.5 * pres(l, x, y + 1.4, z, 6.5)));
      for (let j = 0; j < brins; j++) {
        const H = h * (0.6 + 0.45 * hasard(cle, j + 11)),
          l0 = (0.055 + 0.012 * H) * (0.8 + 0.5 * hasard(cle, j + 21)),
          e = j - (brins - 1) / 2,
          sens = e ? Math.sign(e) : hasard(cle) < 0.5 ? -1 : 1,
          sol = 0.05 + 0.02 * j,
          P = [[e * 0.05, 0]];
        let a = e * 0.1;
        for (let i = 1; i <= n; i++) {
          const u = i / n,
            q = P[i - 1];
          a +=
            ((sens * (1 - k) * (0.08 + 0.5 * u) * 12) / n) * 0.95 +
            ((0.2 * 12) / n) * (0.25 + u) * Math.sin(t * 0.8 - (i * 0.8 * 12) / n + cle + j * 1.3);
          let [X, Y] = [q[0] + (Math.sin(a) * H) / n, q[1] + (Math.cos(a) * H) / n];
          /* elle touche le sable, et s'y allonge */
          if (Y < sol) {
            const s = Math.sign(Math.sin(a)) || 1;
            [X, Y] = [q[0] + (s * H) / n, sol];
            a = s * 1.5;
          }
          P.push([X, Y]);
        }
        const R = ruban(
            P,
            (u, i) => l0 * Math.sin(Math.PI * (0.12 + 0.86 * u)) ** 0.7 * (1 + 0.16 * Math.sin(i * 1.9 + j + t * 0.5)),
          ),
          c = melange(c0, j % 2 ? '#1c2c40' : '#8a9a78', 0.05 + 0.1 * hasard(cle, j + 41));
        p(c, R.tout);
        p(clair(c, 0.09), R.moitie);
      }
    },
    { pied: 0.34 + h * 0.035 },
  );
};

/* ── LES PIERRES ── un dos dans le sable : trois pans, pas plus */
export const pierre = (x, z, l, h, cle = 1, c = '#6a5672') =>
  plat(
    x,
    z,
    h,
    ({ p }) => {
      const e = q => 0.9 + 0.2 * hasard(q, cle),
        P = [
          -l,
          0,
          -l * 0.86 * e(1),
          h * 0.44 * e(2),
          -l * 0.4 * e(3),
          h * 0.92 * e(4),
          l * 0.16 * e(5),
          h * e(6),
          l * 0.62 * e(7),
          h * 0.66 * e(8),
          l * 0.96,
          0,
        ],
        m = [l * 0.05, h * 0.4];
      p(c, P);
      p(clair(c, 0.13), [P[2], P[3], P[4], P[5], P[6], P[7], ...m, -l * 0.5, h * 0.3]);
      p(sombre(c, 0.22), [P[6], P[7], P[8], P[9], P[10], 0, l * 0.24, 0, ...m]);
    },
    { pied: l * 1.12 },
  );

/* ── LES CORAUX ── */
/* une gorgone : un éventail de branches fines, et le voile qu'elles tendent */
export const gorgone = (x, z, h, c, cle = 1) =>
  plat(
    x,
    z,
    h,
    ({ p }, t) => {
      const T0 = [],
        bouts = [],
        pousse = (P, a, L, r, n) => {
          const b = a + Math.sin(t * 0.5 + P[1] * 1.5 + cle) * 0.02,
            Q = [P[0] + Math.sin(b) * L, P[1] + Math.cos(b) * L];
          T0.push([P, Q, r, n]);
          if (!n) return bouts.push(Q);
          const s = Math.round(a * 97 + n * 31);
          for (const e of n > 3 ? [-0.5, 0.06, 0.54] : [-0.3, 0.32])
            pousse(Q, a + e * (0.75 + 0.5 * hasard(s, cle + e * 9)), L * (0.74 + 0.1 * hasard(s, cle + 5)), r * 0.7, n - 1);
        };
      pousse([0, 0], (hasard(cle, 3) - 0.5) * 0.2, h * 0.27, h * 0.024, 4);
      const tri = bouts.sort((a, b) => Math.atan2(a[0], a[1]) - Math.atan2(b[0], b[1]));
      p(c, [0, h * 0.2, ...tri.flat()], 0.26);
      for (const [A, B, r, n] of T0) p(n > 2 ? sombre(c, 0.12) : c, ruban([A, B], u => r * (1 - 0.25 * u)).tout);
    },
    { pied: 0.3 },
  );
/* des plateaux, l'un au-dessus de l'autre */
export const plateaux = (x, z, r, c, cle = 1) =>
  plat(
    x,
    z,
    r * 1.6,
    ({ p }) => {
      p(sombre(c, 0.34), [-r * 0.16, 0, -r * 0.1, r * 1.1, r * 0.12, r * 1.1, r * 0.2, 0]);
      for (let k = 0; k < 3; k++) {
        const R = r * (1.2 - 0.3 * k) * (0.9 + 0.2 * hasard(k, cle)),
          h = r * (0.42 + 0.4 * k),
          d = r * 0.35 * (hasard(k, cle + 4) - 0.5);
        p(sombre(c, 0.22), [d - R, h, d - R * 0.4, h - r * 0.2, d + R * 0.4, h - r * 0.2, d + R, h]);
        p(
          clair(c, 0.05 + 0.07 * k),
          chemin(15, u => [d + Math.cos(u * TAU * 0.94) * R, h + Math.sin(u * TAU * 0.94) * r * 0.1]).flat(),
        );
      }
    },
    { pied: r * 0.5 },
  );
/* des éponges en tuyaux */
export const eponges = (x, z, s, c, cle = 1) =>
  plat(
    x,
    z,
    s * 1.8,
    ({ p }) => {
      for (let i = 0; i < 5; i++) {
        const a = (i - 2) * 0.34 * s + 0.1 * s * hasard(i, cle),
          h = s * (0.7 + 1.1 * hasard(i, cle + 2)),
          r = s * (0.15 + 0.06 * hasard(i, cle + 3)),
          d = a * 0.35,
          q = melange(c, '#1c1434', 0.1 * (i % 2));
        p(q, [a - r * 0.8, 0, a + d - r, h, a + d + r, h, a + r * 0.8, 0]);
        p(clair(q, 0.12), [a - r * 0.8, 0, a + d - r, h, a + d - r * 0.3, h, a - r * 0.25, 0]);
        const bouche = (f, e) =>
          chemin(13, u => [a + d + Math.cos(u * TAU * 0.93) * r * f, h + Math.sin(u * TAU * 0.93) * r * e]).flat();
        p(clair(q, 0.2), bouche(1.12, 0.42));
        p(sombre(q, 0.6), bouche(0.74, 0.24));
      }
    },
    { pied: s * 0.95 },
  );
/* une anémone : fermée comme un poing dans le noir, ouverte dans la lumière */
export const anemone = (x, z, s, c, cle = 1) =>
  plat(
    x,
    z,
    s * 1.4,
    ({ p, l }, t) => {
      const k = pres(l, x, relief(x, z), z, 5),
        doigt = (i, n, ton, L) => {
          const u = i / (n - 1) - 0.5,
            a = u * entre(0.5, 2.5, k) + 0.06 * Math.sin(t * 1.2 + i),
            P = chemin(5, q => [
              u * 0.62 * s + Math.sin(a * (0.6 + 0.6 * q)) * L * q,
              0.5 * s + Math.cos(a * (0.6 + 0.6 * q)) * L * q,
            ]);
          p(ton, ruban(P, q => 0.055 * s * (1 - 0.45 * q)).tout);
        };
      for (let i = 0; i < 8; i++) doigt(i, 8, sombre(c, 0.16), s * 0.72);
      p(sombre(c, 0.3), [
        -0.42 * s,
        0,
        -0.34 * s,
        0.4 * s,
        -0.36 * s,
        0.6 * s,
        0.36 * s,
        0.6 * s,
        0.34 * s,
        0.4 * s,
        0.42 * s,
        0,
      ]);
      p(sombre(c, 0.14), [-0.42 * s, 0, -0.34 * s, 0.4 * s, -0.36 * s, 0.6 * s, -0.08 * s, 0.6 * s, -0.1 * s, 0]);
      for (let i = 0; i < 7; i++) doigt(i, 7, clair(c, 0.08), s * 0.58);
      void cle;
    },
    { pied: s * 0.6 },
  );
export const oursin = (x, z, r) =>
  plat(
    x,
    z,
    r * 2,
    ({ p }) => {
      for (let i = 0; i < 17; i++) {
        const a = (i / 16 - 0.5) * 3.5,
          L = r * (1.6 + 0.35 * hasard(i, 3));
        p('#6a4a78', [-0.03 * r, r * 0.6, Math.sin(a) * L, r * 0.6 + Math.cos(a) * L, 0.03 * r, r * 0.6 + 0.06 * r]);
      }
      p('#4a3260', chemin(13, u => [Math.cos(u * 6) * r * 0.75, r * 0.6 + Math.sin(u * 6) * r * 0.6]).flat());
      p('#6a4a78', [-r * 0.6, r * 0.75, -r * 0.2, r * 1.14, r * 0.2, r * 1.1, -r * 0.1, r * 0.8]);
    },
    { pied: r },
  );
export const etoile = (x, z, r, c = '#b8574f', y = relief(x, z) + 0.03) =>
  plat(
    x,
    z,
    r,
    ({ p }) => {
      const bras = (f, e) =>
        chemin(9, u => {
          const i = Math.round(u * 9),
            a = i * (TAU / 10) + x,
            q = i % 2 ? 0.4 : 1;
          return [Math.cos(a) * r * q * f, Math.sin(a) * r * q * 0.42 * f + e];
        }).flat();
      p(sombre(c, 0.2), bras(1, 0));
      p(c, bras(0.94, 0.02));
      p(clair(c, 0.2), bras(0.5, 0.03));
    },
    { y },
  );

/* ── LES COQUILLAGES ── */
/* la grande conque : plus haute qu'elle. On pourrait y entrer */
export const conque = (x, z, s) =>
  plat(
    x,
    z,
    s * 2,
    ({ p, k }) => {
      const A = [-1.95 * s, 1.95 * s],
        B = [0.86 * s, 0.7 * s],
        d = Math.hypot(B[0] - A[0], B[1] - A[1]),
        [ax, ay] = [(B[0] - A[0]) / d, (B[1] - A[1]) / d],
        [nx, ny] = [-ay, ax], // vers le haut
        tours = 5,
        phase = q => q ** 0.75 * tours,
        R = q => s * 0.98 * q ** 1.3 * (0.86 + 0.15 * Math.abs(Math.sin(phase(q) * Math.PI))) + 0.01,
        M = (q, f, g = 0) => [A[0] + ax * (d * q + R(q) * g) + nx * R(q) * f, A[1] + ay * (d * q + R(q) * g) + ny * R(q) * f],
        bande = (c, f, g) => p(c, [...chemin(40, q => M(q, f)), ...chemin(40, q => M(1 - q, g))].flat()),
        c = '#b98a86';
      bande(c, 1, -1);
      bande(clair(c, 0.2), 1, 0.36);
      bande(sombre(c, 0.26), -0.4, -1);
      /* les tours : un trait creux qui suit la rondeur */
      for (let i = 1; i < tours; i++) {
        const q = (i / tours) ** (1 / 0.75);
        p(
          '#6a4460',
          ruban(
            chemin(8, u => M(q, 1 - 2 * u, 0.34 * Math.sqrt(1 - (1 - 2 * u) ** 2))),
            u => s * 0.018 * (0.6 + Math.sin(u * Math.PI)),
          ).tout,
          0.75,
        );
        p(
          '#8f5a6c',
          ruban(
            chemin(8, u => M(q * 1.06, 1 - 2 * u, 0.34 * Math.sqrt(1 - (1 - 2 * u) ** 2))),
            () => s * 0.03,
          ).tout,
          0.4,
        );
      }
      /* la bouche, sa lèvre, et le noir dedans */
      const bouche = (f, e) =>
        chemin(23, u => {
          const a = u * TAU * 0.96;
          return [
            B[0] + s * (0.16 + e) + Math.cos(a) * s * 0.56 * f,
            B[1] - 0.02 * s + Math.sin(a) * s * 0.86 * f * (Math.sin(a) < 0 ? 0.8 : 1),
          ];
        }).flat();
      p('#d8b0a0', bouche(1.1, 0));
      p('#a8687c', bouche(0.92, 0.04));
      p('#6a3c5c', bouche(0.72, 0.09));
      p('#2a1638', bouche(0.5, 0.13));
      if (k > 0.2) p('#ffcf9a', bouche(0.2, 0.18), 0.12 * k);
    },
    { pied: s * 1.3 },
  );
/* un bénitier, entrouvert : quelque chose brille dedans */
export const benitier = (x, z, s) => ({
  z,
  dessin(oe, l, t) {
    plat(
      x,
      z,
      s,
      ({ p }) => {
        const n = 7,
          feston = (w, h, f) =>
            chemin(n * 4, u => {
              const a = Math.PI * (1 - u),
                q = 1 + 0.06 * Math.cos(u * n * TAU);
              return [Math.cos(a) * w * q, f + Math.sin(a) * h * q];
            }).flat();
        p('#7a5a86', feston(s, s * 1.02, s * 0.3));
        for (let i = 1; i < n; i++) {
          const a = Math.PI * (i / n);
          p(
            '#94729a',
            [
              0,
              s * 0.3,
              Math.cos(a - 0.12) * s * 0.92,
              s * 0.3 + Math.sin(a - 0.12) * s * 0.94,
              Math.cos(a + 0.02) * s * 0.92,
              s * 0.3 + Math.sin(a + 0.02) * s * 0.94,
            ],
            0.7,
          );
        }
        p('#3a2850', [-s * 0.94, s * 0.36, 0, s * 0.22, s * 0.94, s * 0.36, s * 0.7, s * 0.56, 0, s * 0.62, -s * 0.7, s * 0.56]);
        p('#f4e6d0', chemin(13, u => [Math.cos(u * 6) * s * 0.15, s * 0.44 + Math.sin(u * 6) * s * 0.15]).flat());
        p('#b496a8', [
          -s * 1.06,
          s * 0.4,
          -s * 0.7,
          s * 0.28,
          -s * 0.36,
          s * 0.36,
          0,
          s * 0.24,
          s * 0.36,
          s * 0.36,
          s * 0.7,
          s * 0.28,
          s * 1.06,
          s * 0.4,
          s * 0.74,
          0,
          -s * 0.74,
          0,
        ]);
        p('#9a7c94', [0, s * 0.24, s * 0.36, s * 0.36, s * 0.7, s * 0.28, s * 1.06, s * 0.4, s * 0.74, 0, s * 0.1, 0]);
      },
      { pied: s },
    ).dessin(oe, l, t);
    const q = oe.S(z);
    lumiere(() => halo('#ffe0b0', oe.X(x, z), oe.Y(relief(x, z) + s * 0.44, z), q * s * 0.8, 0.3 + 0.08 * Math.sin(t * 1.3), 4));
  },
});
