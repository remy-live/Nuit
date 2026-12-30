/* ═════════════ LE CORAIL ═════════════
   Un récif resté debout quand la mer s'en est allée. Quatre façons de pousser, pas plus : en parasol, en ramure, en boule, en éventail. Chacune est une silhouette d'une seule couleur, un peu plus claire du côté de la lune ; les pointes sont pâles, parce que c'est là que ça pousse. */
import { borne, entre, hasard, melange } from '../film/dessin.js';
import { NUIT, sableA } from '../monde/paysage.js';
import { relief } from '../monde/plan.js';
import { chemin, clair, plat, ruban, sombre } from './plat.js';

export const [BRAISE, ROSE, PRUNE, MIEL] = ['#c4685c', '#b8607c', '#8b5590', '#c98f58'];

/* ce qui vit garde ses couleurs, une fois éveillé (remontee/) ; la pierre, non */
const vivant = q => ({ ...q, vivant: 1 });

/* une branche : de P à la pointe, elle se courbe vers le ciel et finit ronde. Rend son contour, la moitié claire, et sa pointe */
const branche = (P, a, b, L, r0, r1) => {
  const n = 6,
    A = [P];
  for (let i = 1; i <= n; i++) {
    const q = A[i - 1],
      c = entre(a, b, i / n);
    A.push([q[0] + (Math.sin(c) * L) / n, q[1] + (Math.cos(c) * L) / n]);
  }
  const bout = A[n],
    R = ruban(A, u => entre(r0, r1, u)),
    rond = chemin(5, u => {
      const w = b - Math.PI / 2 + u * Math.PI;
      return [bout[0] + Math.sin(w) * r1, bout[1] + Math.cos(w) * r1];
    });
  return { A, bout, tout: R.tout, moitie: R.moitie, rond: rond.flat() };
};
/* la ramure : un bois de cerf. h : sa hauteur ; etages : combien de fois elle se partage */
export const ramure = (x, z, h, c, cle = 1, etages = 3) => {
  /* elle ne bouge pas : on la fait pousser une fois */
  const B = [],
    pousse = (P, a, L, r, n, k) => {
      const redresse = a * (n === etages ? 0.8 : 0.5),
        b = branche(P, a, redresse, L, r, r * 0.8);
      B.push({ ...b, n });
      if (!n) return;
      const fils = n === etages ? [-0.62, -0.08, 0.56] : hasard(k, cle) < 0.3 ? [-0.52, 0.02, 0.5] : [-0.44, 0.42];
      fils.forEach((e, i) => {
        const s = k * 5 + i + 1,
          d = b.A[Math.max(3, 6 - (i % 2) - (n === etages ? 1 : 0))];
        pousse(d, redresse + e * (0.75 + 0.55 * hasard(s, cle + 1)), L * (0.62 + 0.24 * hasard(s, cle + 2)), r * 0.76, n - 1, s);
      });
    };
  pousse([0, -0.05], (hasard(cle, 3) - 0.5) * 0.24, h * 0.36, h * 0.062, etages, 1);
  return vivant(
    plat(
      x,
      z,
      h,
      ({ p, k }) => {
        for (const { tout, rond } of B) {
          p(c, tout);
          p(c, rond);
        }
        for (const { moitie } of B) p(clair(c, 0.09), moitie);
        /* les pointes, qui s'éclairent quand la lanterne approche */
        for (const { n, A, bout, rond } of B)
          if (!n)
            p(clair(c, 0.3 + 0.35 * k), [
              ...ruban([A[4], bout], () => Math.hypot(rond[0] - bout[0], rond[1] - bout[1])).tout.slice(2, 6),
              ...rond,
            ]);
      },
      { pied: h * 0.16 },
    ),
  );
};
/* le parasol : un pied qui s'évase, et un plateau. D'en dessous on voit son ventre, d'au-dessus sa table : tout dépend de la hauteur de l'œil. o.etages : [hauteur, rayon, décalage] de chaque plateau */
export const parasol = (x, z, h, r, c, cle = 1, o = {}) => {
  const sol = relief(x, z),
    L = o.etages || [[1, 1, 0]];
  return vivant(
    plat(
      x,
      z,
      h,
      ({ p, oe }) => {
        const dist = Math.max(3, z - oe.z);
        /* le ventre et le pied sont du même ton : c'est une seule chair, qui s'ouvre en montant */
        const chair = sombre(c, 0.24),
          doux = sombre(c, 0.13);
        [...L]
          .sort((a, b) => a[0] - b[0])
          .forEach(([kh, kr, dx], i) => {
            const H = h * kh,
              R = r * kr,
              X = dx * r,
              /* l'œil est plus haut que la table, ou plus bas */
              vue = borne((oe.y - sol - H) / dist, -0.3, 0.3),
              e = R * Math.max(0.035, Math.abs(vue)),
              bosse = a => 1 + 0.035 * Math.sin(a * 5 + cle + i) + 0.025 * Math.sin(a * 11 + cle * 2),
              bord = (f, a, b, n) =>
                chemin(n, u => {
                  const w = entre(a, b, u) * Math.PI,
                    q = f * bosse(w);
                  return [X + Math.cos(w) * R * q, H + Math.sin(w) * e * q];
                }),
              table = bord(1, 0, 27 / 14, 27).flat(),
              /* le pied part du sable, monte en se courbant, et s'évase */
              pied = [
                [X * 0.12, -0.05],
                [X * 0.34, H * 0.3],
                [X * 0.86, H * 0.68],
                [X, H - R * 0.2],
              ],
              w = h * 0.05 * (0.55 + 0.45 * kr),
              T = ruban(pied, u => w * (1.35 - 0.5 * Math.sin(u * Math.PI))),
              coupe = f => [
                X + f * w * 1.3,
                H - R * 0.22,
                X + f * R * 0.2,
                H - R * 0.12,
                X + f * R * 0.52,
                H - R * 0.035,
                X + f * R * 0.94,
                H,
              ];
            const porter = () => {
              p(chair, T.tout);
              p(doux, T.moitie);
              const [g, d] = [coupe(-1), coupe(1)],
                envers = [];
              for (let j = 6; j >= 0; j -= 2) envers.push(d[j], d[j + 1]);
              p(chair, [...g, ...envers]);
              p(doux, [...g, X - R * 0.3, H - R * 0.02, X - w * 0.1, H - R * 0.22]);
            };
            if (vue > 0) {
              porter();
              p(c, table);
              p(clair(c, 0.07), bord(0.8, 0, 27 / 14, 27).flat());
              p(clair(c, 0.24), ruban(bord(1, 1, 2, 14), u => 0.01 * R + 0.02 * R * Math.sin(u * Math.PI)).tout);
            } else {
              p(chair, table);
              porter();
              p(clair(c, 0.2), ruban(bord(1, 0, 1, 14), u => 0.008 * R + 0.014 * R * Math.sin(u * Math.PI)).tout);
            }
          });
      },
      { pied: h * 0.12 + 0.25 },
    ),
  );
};
/* la boule : un gros galet vivant, avec ses sillons qui tournent */
export const boule = (x, z, r, c, cle = 1, haut = 0.8) =>
  vivant(
    plat(
      x,
      z,
      r,
      ({ p }) => {
        const D = (f, X, Y) =>
          chemin(20, u => {
            const a = Math.PI * (1.04 - 1.08 * u),
              q = f * (1 + 0.035 * Math.sin(a * 3 + cle) + 0.02 * Math.sin(a * 7 + cle * 3));
            return [X + Math.cos(a) * r * q, Y + Math.sin(a) * r * haut * q];
          }).flat();
        p(c, D(1, 0, 0));
        p(clair(c, 0.09), [...D(0.8, -r * 0.13, r * 0.09 * haut), 0, r * 0.05]);
        if (r < 0.24) return;
        /* les sillons : des méridiens, qui ondulent */
        const n = Math.round(4 + r * 2);
        for (let i = 1; i < n; i++) {
          const m = Math.cos((i / n) * Math.PI),
            P = chemin(14, u => {
              const e = u * 0.86 * (Math.PI / 2) + 0.12,
                w = 0.045 * Math.sin(u * 13 + i * 2.1 + cle);
              return [(m * Math.cos(e) * 0.97 + w) * r, Math.sin(e) * r * haut * 0.97];
            });
          p(sombre(c, 0.2), ruban(P, u => r * 0.017 * (1 - 0.5 * u)).tout);
        }
      },
      { pied: r * 1.06 },
    ),
  );
/* l'éventail : quelques nervures, et la dentelle qu'elles tendent. Il plie un peu au vent. */
export const eventail = (x, z, h, c, cle = 1) =>
  vivant(
    plat(
      x,
      z,
      h,
      ({ p, k }, t) => {
        const n = 9,
          vent = 0.03 * Math.sin(t * 0.55 + cle),
          nervure = i => {
            const u = i / (n - 1) - 0.5,
              a = u * 1.5 + (hasard(cle, 3) - 0.5) * 0.2,
              L = h * (0.98 - 0.9 * u * u) * (0.93 + 0.12 * hasard(i, cle));
            return chemin(7, q => {
              const b = a * (0.45 + 0.75 * q) + vent * q * 2;
              return [Math.sin(b) * L * q, L * q * Math.cos(b * 0.8)];
            });
          },
          N = Array.from({ length: n }, (_, i) => nervure(i)),
          /* le bord : il s'arrondit au bout de chaque nervure */
          tour = N.flatMap((P, i) => {
            const b = P[7],
              s = N[i + 1]?.[7];
            return s ? [b, [((b[0] + s[0]) / 2) * 0.965, ((b[1] + s[1]) / 2) * 0.965]] : [b];
          });
        p(c, [0, 0, ...N[0].slice(1, 7).flat(), ...tour.flat(), ...N[n - 1].slice(1, 7).reverse().flat()], 0.5 + 0.2 * k);
        for (const P of N) p(sombre(c, 0.16), ruban(P, u => h * entre(0.011, 0.004, u)).tout);
        p(
          sombre(c, 0.16),
          ruban(
            [
              [0, -0.05],
              [0, h * 0.14],
            ],
            u => h * entre(0.026, 0.014, u),
          ).tout,
        );
        p(clair(c, 0.26), ruban(tour, () => h * 0.007).tout, 0.8);
      },
      { pied: h * 0.12 },
    ),
  );
/* le récif : la masse ronde sur laquelle tout cela pousse, déjà à moitié ensablée. bosses : [x, hauteur, largeur] */
export const recif = (x, z, bosses) => {
  const g = Math.min(...bosses.map(b => b[0] - b[2])),
    d = Math.max(...bosses.map(b => b[0] + b[2])),
    en = u => bosses.reduce((s, [a, h, l]) => Math.max(s, h * Math.max(0, 1 - ((u - a) / l) ** 2) ** 0.6), 0),
    P = chemin(44, u => [entre(g, d, u), en(entre(g, d, u))]),
    haut = Math.max(...bosses.map(b => b[1]));
  return plat(
    x,
    z,
    haut,
    ({ nu, dist }) => {
      const c = melange(sableA(dist), NUIT.creux, 0.32);
      nu(c, [g, -0.2, ...P.flat(), d, -0.2]);
      /* l'arête que la lune prend */
      const creux = P.map(([u, v]) => [u + 0.05 * haut, Math.max(-0.2, v - haut * 0.07 - v * 0.05)]).reverse();
      nu(melange(c, NUIT.rive, 0.2), [...P.flat(), ...creux.flat()]);
    },
    { y: Math.min(relief(x + g, z), relief(x, z), relief(x + d, z)) },
  );
};
export const lointain = (c, k = 0.45) => melange(c, '#4a4070', k);
