/* ═════════════ À PLAT ═════════════
   Ce qui vit, ce qui est rond ou souple, se dessine comme dans le film : une silhouette, un côté un peu plus clair, rien de plus. La chose est posée à sa place dans l'espace, et le sable lui couvre le pied.
   La nuit rend toutes les couleurs sourdes ; près de la lanterne, elles reviennent. */
import { T, TAU, borne, doux, entre, halo, hasard, lumiere, melange, placer, poly } from '../film/dessin.js';
import { lueur } from '../monde/clarte.js';
import { NUIT, sableA } from '../monde/paysage.js';
import { AXE, K, PLAN, X0, Y0, relief } from '../monde/plan.js';
import { cadreDe, deLoin, estLoin } from '../monde/loin.js';
import { BRUME } from './volume.js';

export const chemin = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/* faire(d, t) dessine en mètres, le pied en (0, 0), y vers le haut. d.p(couleur, points, alpha) ; d.nu(…) la même, sans que la nuit touche à la couleur ; d.k : ce qu'elle reçoit de la lanterne ; d.dist : sa distance ; pied : la largeur du sable qui la recouvre */
export const plat = (x, z, haut, faire, { y = relief(x, z), pied = 0 } = {}) => {
  let large = haut; // de combien elle s'étend, à gauche ou à droite
  const moi = {
    x,
    z,
    dessin(oe, l, t) {
      const s = oe.S(z),
        X = oe.X(x, z),
        Y = oe.Y(y, z),
        dist = z - oe.z;
      if (dist < 1 || X < -large * s - 40 || X > T.W + large * s + 40) return;
      peindre(oe, l, t, s, X, Y, dist);
    },
  };
  function peindre(oe, l, t, s, X, Y, dist) {
    const brume = 1 - Math.exp(-Math.max(0, dist - 9) / 60),
      /* l.partout : une lumière qui vient de lui-même, et l'éclaire tout entier */
      k = Math.min(
        0.85,
        Math.max(l?.partout || 0, 1.5 * lueur(l, X0 + (x - AXE) * K, Y0 - (y + haut * 0.35) * K, (z - PLAN) * K)),
      ),
      ton = c => {
        const nuit = melange(melange(c, '#2a2148', 0.42), BRUME, brume);
        return k > 0.01 ? melange(nuit, melange(c, '#ffd894', 0.16), k) : nuit;
      },
      retourne = P => P.map((v, i) => (i % 2 ? -v : v));
    /* la place qu'elle prend : on passe partout, sans rien peindre */
    const mesurer = () => {
      const C = [-pied, -0.1, pied, 0.1],
        noter = (c, P) => C.push(...cadreDe(P));
      faire({ p: noter, nu: noter, dist, k, l, oe, ton }, t);
      const [g, b, d, h] = cadreDe(C, 0.05);
      large = Math.max(haut, -g, d);
      return [g, -h, d, -b];
    };
    const dessiner = () =>
      placer(X, Y, s, 0, () => {
        faire({ p: (c, P, a) => poly(ton(c), retourne(P), a), nu: (c, P, a) => poly(c, retourne(P), a), dist, k, l, oe, ton }, t);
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
    /* de loin, son image : elle ne change qu'avec la lumière, la brume et la hauteur d'où on la voit */
    if (estLoin(s)) {
      const etat = [k * 12, brume * 20, ((oe.y - y) / dist) * 40].map(Math.round).join();
      if (deLoin(moi, X, Y, s, etat, () => [mesurer(), dessiner])) return;
    }
    dessiner();
  }
  return moi;
};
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

/* une chose souple ne répond pas d'un coup : son pied d'abord, qui prend son élan et revient, puis de proche en proche jusqu'à la pointe. vers(k, t) la fait avancer ; en(u) dit où elle en est, à la hauteur u */
export const souplesse = (etages = 7, raideur = 2.1, suite = 5.5) => {
  const q = new Float32Array(etages);
  let v = 0,
    avant = null;
  return {
    vers(k, t) {
      let dt = avant == null ? 9 : t - avant;
      avant = t;
      if (dt < 0 || dt > 1) return (q.fill(k), (v = 0));
      for (; dt > 0; dt -= 0.02) {
        const d = Math.min(dt, 0.02);
        v += ((k - q[0]) * raideur * raideur - 1.35 * raideur * v) * d;
        q[0] += v * d;
        for (let i = 1; i < etages; i++) q[i] += (q[i - 1] - q[i]) * (1 - Math.exp(-suite * d));
      }
    },
    en(u) {
      const x = borne(u, 0, 1) * (etages - 1),
        i = Math.min(etages - 2, Math.floor(x));
      return entre(q[i], q[i + 1], x - i);
    },
  };
};

/* ── LES ALGUES ── de longs rubans qui partent d'un même pied. Dans le noir, elles sont couchées ; que la lanterne approche, et l'eau qu'elles ont gardée les redresse. o.debout : ce qu'elles font toutes seules */
export const ALGUES = ['#3f6a5e', '#37605c', '#4a6b56', '#566a50', '#41587a'];
export const algue = (x, z, h, o = {}) => {
  const y = relief(x, z),
    cle = Math.round(x * 13 + z * 7),
    loin = z - PLAN > 9,
    brins = o.brins || (loin ? 5 : 7),
    n = loin ? 9 : 14,
    c0 = ALGUES[Math.floor(hasard(cle, 2) * ALGUES.length)],
    corps = souplesse();
  return plat(
    x,
    z,
    h,
    ({ p, l }, t) => {
      corps.vers(Math.max(o.debout || 0, doux(1.5 * pres(l, x, y + 1.4, z, 7.5), 0, 1)), t);
      for (let j = 0; j < brins; j++) {
        const H = h * (0.6 + 0.45 * hasard(cle, j + 11)),
          l0 = (0.055 + 0.012 * H) * (0.8 + 0.5 * hasard(cle, j + 21)),
          e = j - (brins - 1) / 2,
          sens = e ? Math.sign(e) : hasard(cle) < 0.5 ? -1 : 1,
          sol = 0.05 + 0.02 * j,
          pas = H / n,
          retard = 0.3 * hasard(cle, j + 31),
          P = [[e * 0.05, 0.02]];
        let a = e * 0.1;
        for (let i = 1; i <= n; i++) {
          const u = i / n,
            q = P[i - 1];
          /* couchée, elle se recourbe jusqu'au sable ; debout, il ne reste que l'ondulation */
          a +=
            ((sens * (1 - corps.en(u * 0.7 + retard)) * (0.08 + 0.5 * u) * 12) / n) * 0.95 +
            ((0.2 * 12) / n) * (0.25 + u) * Math.sin(t * 0.8 - (i * 0.8 * 12) / n + cle + j * 1.3);
          const pente = borne(a, -2.8, 2.8);
          let [dx, dy] = [Math.sin(pente) * pas, Math.cos(pente) * pas];
          /* plus elle approche du sable, plus elle s'y allonge : elle s'y pose, elle ne le traverse pas */
          if (dy < 0) {
            dy *= borne((q[1] - sol) / (2.4 * pas), 0, 1);
            dx = Math.sign(dx || sens) * Math.sqrt(pas * pas - dy * dy);
          }
          const [X, Y] = [q[0] + dx, q[1] + dy];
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

/* ── CE QUI RESTE SUR LE SABLE ── */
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
