/* ═════════════ DES VOLUMES ═════════════
   Un décor est fait de facettes posées dans l'espace : en mètres, x vers la droite, y vers le haut, z vers le large. La caméra est celle de tout le monde (monde/paysage.js) :
   de près ou de loin, un mur reste à sa place. Chaque facette prend la lune selon sa pente, la lanterne selon sa distance, et la brume selon son éloignement. */
import { T, borne, dans, entre, gonfler, hasard, horsDeVue, melange, rvb, teinte, tracer } from '../film/dessin.js';
import { facette, lueur } from '../monde/clarte.js';
import { cadreDe, deLoin, estLoin } from '../monde/loin.js';
import { AXE, K, PLAN, X0, Y0 } from '../monde/plan.js';

const PRES = 0.7; // rien n'est peint plus près de l'œil
export const BRUME = '#33486a';
const P0 = f => (f === Math.min ? Infinity : -Infinity);
const moyenne = (P, k) => P.reduce((s, p) => s + p[k], 0) / P.length;
/* ce qui passe derrière l'œil est coupé net */
const couper = (P, z) => {
  if (P.every(p => p[2] >= z)) return P;
  const L = [];
  P.forEach((p, i) => {
    const q = P[(i + 1) % P.length];
    if (p[2] >= z) L.push(p);
    if (p[2] >= z !== q[2] >= z) {
      const k = (z - p[2]) / (q[2] - p[2]);
      L.push([entre(p[0], q[0], k), entre(p[1], q[1], k), z]);
    }
  });
  return L;
};
const normale = P => {
  const [a, b, c] = P,
    [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
    n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx],
    d = Math.hypot(...n) || 1;
  return n.map(v => v / d);
};
export const milieu = (p, q, k) => [entre(p[0], q[0], k), entre(p[1], q[1], k), entre(p[2], q[2], k)];

/* un fil, de a à b, vu de face : de l'épaisseur w */
export const leFil = (a, b, w) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    [x, y] = [((b[1] - a[1]) / d) * w, ((a[0] - b[0]) / d) * w];
  return [
    [a[0] - x, a[1] - y, a[2]],
    [a[0] + x, a[1] + y, a[2]],
    [b[0] + x, b[1] + y, b[2]],
    [b[0] - x, b[1] - y, b[2]],
  ];
};
/* un objet : ses facettes, puis elles sont peintes de la plus lointaine à la plus proche. z : son rang parmi les autres ; ligne : posé sur l'eau, on ne voit rien de lui plus bas que cela ; pres : assez près pour qu'on le voie tourner quand on marche : on le peint toujours, jamais son image */
export const objet = (z, faire, { ligne, pres } = {}) => {
  let boite = null; // la place qu'il prend, en mètres : [x, y, z] le plus petit, [x, y, z] le plus grand
  const dresser = (oe, l, t) => {
    const v = Volume(oe, l, ligne);
    faire(v, t);
    boite = v.boiteDe();
    if (ligne !== undefined) {
      const tout = v.peindre,
        [y, L] = [oe.Y(ligne, z), 1e4];
      v.peindre = () => dans([-L, -L, L, -L, L, y, -L, y], tout);
    }
    return v;
  };
  const moi = {
    z,
    dessin(oe, l, t) {
      if (!pres && boite && estLoin(oe.S((boite[0][2] + boite[1][2]) / 2)) && image(oe, l, t)) return;
      dresser(oe, l, t).peindre();
    },
  };
  /* de loin, son image : elle change quand on le voit d'un autre côté */
  function image(oe, l, t) {
    const [[x0, y0, z0], [x1, y1, z1]] = boite,
      [x, y, zm] = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2],
      d = zm - oe.z;
    if (z0 - oe.z < 4 || eclairee(l, boite)) return false;
    const [X, Y, s] = [oe.X(x, zm), oe.Y(y, zm), oe.S(zm)];
    return deLoin(moi, X, Y, s, [((oe.x - x) / d) * 30, ((oe.y - y) / d) * 30, Math.log2(d) * 5].map(Math.round).join(), () => {
      const v = dresser(oe, l, t),
        coins = v.points().flatMap(p => [(oe.X(p[0], p[2]) - X) / s, (oe.Y(p[1], p[2]) - Y) / s]);
      return [cadreDe(coins, 0.1), v.peindre];
    });
  }
  return moi;
};
/* la lanterne l'atteint-elle ? */
const eclairee = (l, [[x0, y0, z0], [x1, y1]]) => {
  if (!l) return false;
  const x = borne((l.x - X0) / K + AXE, x0, x1),
    y = borne((Y0 - l.y) / K, y0, y1);
  return lueur(l, X0 + (x - AXE) * K, Y0 - y * K, Math.max(0, z0 - PLAN) * K) > 0.004;
};
/* ligne : ce qui est tout entier plus bas ne se voit pas */
function Volume(oe, l, ligne = -Infinity) {
  const F = [],
    moi = {
      oe,
      l,
      /* o.nu : sa couleur, sans lumière · o.a : transparence · o.avant : de combien elle passe devant (une porte sur un mur) · o.brume : moins ou plus de brume */
      face(c, P, o = {}) {
        F.push({ c, P, L: [P], o, z: moyenne(P, 2) - (o.avant || 0) });
      },
      /* beaucoup de petites, d'une même couleur, côte à côte : une seule lumière, un seul geste */
      faces(c, L, o = {}) {
        if (!L.length) return;
        const P = L.flat();
        F.push({ c, P, L, o, z: moyenne(P, 2) - (o.avant || 0) });
      },
      /* un pan fait de pièces : planches, pierres, ardoises. a, b, c, d : ses quatre coins ; n, m : combien de pièces en long, en haut.
         o.grain : de combien les pièces diffèrent · o.travers : de combien les joints bougent · o.droit : ils montent d'aplomb · o.joint : la couleur du jour entre elles · o.decale : une rangée sur deux glisse */
      pan(c, A, B, C, D, n = 1, m = 1, o = {}) {
        const { grain = 0.12, travers = 0.22, joint, decale = 0, droit = 0, cle = 0, ...reste } = o,
          P = (i, j) => {
            const bi = i <= 0 || i >= n,
              bj = j <= 0 || j >= m,
              u = Math.min(1, Math.max(0, (i + (bi ? 0 : (hasard(i + cle, droit ? 7 : j * 3 + 7) - 0.5) * travers)) / n)),
              v = (j + (bj ? 0 : (hasard(i * 5 + cle, j) - 0.5) * travers * (decale ? 0.3 : 1))) / m;
            return milieu(milieu(A, B, u), milieu(D, C, u), v);
          };
        if (joint) {
          const z = [A, B, C, D].map(p => p[2]);
          moi.face(joint, [A, B, C, D], { ...reste, avant: (o.avant || 0) - 0.02 - (Math.max(...z) - Math.min(...z)) / 2 });
        }
        for (let j = 0; j < m; j++) {
          const f = decale && j % 2 ? 0.5 : 0;
          for (let i = f ? -1 : 0; i < n; i++) {
            let Q = [P(i + f, j), P(i + 1 + f, j), P(i + 1 + f, j + 1), P(i + f, j + 1)];
            if (joint) {
              const g = [0, 1, 2].map(k => moyenne(Q, k));
              Q = Q.map(p => milieu(p, g, 0.05));
            }
            const h = hasard(i * 3 + cle, j * 7 + 1) - 0.5;
            moi.face(melange(c, h > 0 ? '#ffffff' : '#0b0718', Math.abs(h) * 2 * grain), Q, reste);
          }
        }
      },
      /* une boîte ; on ne peint que les côtés qu'on voit. o.n : pièces par face [en long, en haut, en profondeur] */
      boite(c, x0, y0, z0, x1, y1, z1, o = {}) {
        const { n: [n, m, q] = [1, 1, 1], dessus = c, ...r } = o;
        if (oe.y > y1) moi.pan(dessus, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], n, q, r);
        if (oe.y < y0) moi.pan(c, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], n, q, r);
        if (oe.x < x0) moi.pan(c, [x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], q, m, r);
        if (oe.x > x1) moi.pan(c, [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], q, m, r);
        moi.pan(c, [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], n, m, r);
      },
      /* la même, posée dans le repère d'une autre chose (un rouf sur un pont couché) : on peint les côtés qui nous font face */
      caisson(c, x0, y0, z0, x1, y1, z1, pose, o = {}) {
        const S = (x, y, z) => pose([x, y, z]),
          coeur = S((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2),
          { dessus = c, ...r } = o;
        for (const [q, ...P] of [
          [c, S(x0, y0, z0), S(x1, y0, z0), S(x1, y1, z0), S(x0, y1, z0)],
          [c, S(x0, y0, z1), S(x1, y0, z1), S(x1, y1, z1), S(x0, y1, z1)],
          [c, S(x0, y0, z0), S(x0, y0, z1), S(x0, y1, z1), S(x0, y1, z0)],
          [c, S(x1, y0, z0), S(x1, y0, z1), S(x1, y1, z1), S(x1, y1, z0)],
          [dessus, S(x0, y1, z0), S(x1, y1, z0), S(x1, y1, z1), S(x0, y1, z1)],
        ])
          moi.face(q, P, { convexe: coeur, ...r });
      },
      /* un fil : de l'épaisseur w, vu de face */
      fil: (c, a, b, w = 0.02, o = {}) => moi.face(c, leFil(a, b, w), o),
      /* une pierre, un dos rond : des anneaux de points un peu de travers. rx, ry, rz : ses demi-mesures, posée sur y */
      pierre(c, x, y, z, rx, ry, rz, o = {}) {
        const { cotes = 7, etages = 3, cle = 1, bosse = 0.3, clair = 0.1, ...r } = o,
          A = Array.from({ length: etages + 1 }, (_, j) => {
            const f = j / etages,
              e = Math.cos(f * 1.35);
            return Array.from({ length: cotes }, (_, i) => {
              const a = ((i + (j % 2) * 0.5) / cotes) * Math.PI * 2,
                q = 1 + bosse * (hasard(i + cle * 3, j + cle) - 0.5);
              return [
                x + Math.cos(a) * rx * e * q,
                y + ry * Math.sin(f * 1.45) * (1 + bosse * 0.4 * (hasard(i, j + cle * 5) - 0.5)),
                z + Math.sin(a) * rz * e * q,
              ];
            });
          }),
          coeur = [x, y + ry * 0.3, z];
        for (let j = 0; j < etages; j++)
          for (let i = 0; i < cotes; i++) {
            const k = (i + 1) % cotes,
              [p, q, s, u] =
                j % 2
                  ? [A[j][i], A[j][k], A[j + 1][k], A[j + 1][i]]
                  : [A[j][i], A[j][k], A[j + 1][i], A[j + 1][(i + cotes - 1) % cotes]],
              ton = h => melange(c, h > 0.5 ? '#ffffff' : '#0b0718', Math.abs(h - 0.5) * 2 * clair);
            if (j % 2) {
              moi.face(ton(hasard(i + cle, j)), [p, q, s], { convexe: coeur, ...r });
              moi.face(ton(hasard(i + cle, j + 9)), [p, s, u], { convexe: coeur, ...r });
            } else {
              moi.face(ton(hasard(i + cle, j)), [p, q, s], { convexe: coeur, ...r });
              moi.face(ton(hasard(i + cle, j + 9)), [p, s, u], { convexe: coeur, ...r });
            }
          }
        moi.face(c, A[etages], { convexe: coeur, ...r });
      },
      /* un tuyau, un mât, une tige : un chemin, et son rayon en chaque point */
      tube(c, L, r, o = {}) {
        const { cotes = 5, ...reste } = o,
          R = k => (typeof r === 'function' ? r(k / (L.length - 1)) : r),
          /* deux directions en travers : elles suivent le chemin sans jamais se retourner */
          anneaux = [];
        let u = [1, 0, 0];
        L.forEach((p, k) => {
          const a = L[Math.max(0, k - 1)],
            b = L[Math.min(L.length - 1, k + 1)],
            d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
            e = Math.hypot(...d) || 1,
            [dx, dy, dz] = d.map(v => v / e);
          if (!k && Math.abs(dx) > 0.8) u = [0, 1, 0];
          const f = u[0] * dx + u[1] * dy + u[2] * dz;
          u = [u[0] - f * dx, u[1] - f * dy, u[2] - f * dz];
          const g = Math.hypot(...u) || 1;
          u = u.map(v => v / g);
          const w = [dy * u[2] - dz * u[1], dz * u[0] - dx * u[2], dx * u[1] - dy * u[0]];
          anneaux.push(
            Array.from({ length: cotes }, (_, i) => {
              const s = (i / cotes) * Math.PI * 2 + 0.4,
                [C, S] = [Math.cos(s) * R(k), Math.sin(s) * R(k)];
              return [0, 1, 2].map(q => p[q] + u[q] * C + w[q] * S);
            }),
          );
        });
        for (let k = 1; k < L.length; k++)
          for (let i = 0; i < cotes; i++) {
            const j = (i + 1) % cotes;
            moi.face(c, [anneaux[k - 1][i], anneaux[k - 1][j], anneaux[k][j], anneaux[k][i]], { convexe: L[k], ...reste });
          }
      },
      points: () => F.flatMap(f => f.P),
      boiteDe: () =>
        [Math.min, Math.max].map(f => [0, 1, 2].map(k => F.reduce((v, { P }) => P.reduce((w, p) => f(w, p[k]), v), P0(f)))),
      peindre() {
        const { g } = T;
        F.sort((a, b) => b.z - a.z);
        for (const { c, P, L, o } of F) {
          if (P.every(p => p[1] < ligne)) continue;
          let n = normale(L[0]);
          const M = [0, 1, 2].map(k => moyenne(P, k)),
            vue = n[0] * (oe.x - M[0]) + n[1] * (oe.y - M[1]) + n[2] * (oe.z - M[2]);
          /* sur un tuyau, le dos ne se voit pas */
          if (o.convexe) {
            const e = o.convexe,
              dehors = n[0] * (M[0] - e[0]) + n[1] * (M[1] - e[1]) + n[2] * (M[2] - e[2]);
            if (dehors * vue < 0) continue;
          }
          if (vue < 0) n = n.map(v => -v);
          const E = L.map(P => couper(P, oe.z + PRES).flatMap(p => [oe.X(p[0], p[2]), oe.Y(p[1], p[2])])).filter(
            e => e.length > 5 && !horsDeVue(e),
          );
          if (!E.length) continue;
          const d = M[2] - oe.z,
            q = o.nu
              ? rvb(c)
              : facette(rvb(c), [n[0], -n[1], -n[2]], X0 + (M[0] - AXE) * K, Y0 - M[1] * K, {
                  l,
                  loin: Math.max(-20, (M[2] - PLAN) * K),
                  ombre: 0.4,
                  part: 0.74,
                }),
            w = o.nu ? 0 : (1 - Math.exp(-Math.max(0, d - 9) / 70)) * (o.brume ?? 1);
          const a = g.globalAlpha;
          g.globalAlpha = a * (o.a ?? 1);
          g.fillStyle = teinte(w > 0.01 ? melange(q, BRUME, w) : q);
          g.beginPath();
          for (const e of E) tracer(o.a ? e : gonfler(e, 0.09));
          g.fill();
          g.globalAlpha = a;
        }
      },
    };
  return moi;
}
