/* ═════════════ LA TRAPPE, CE QU'ON EN VOIT ═════════════
   Au-dessus, la ville dans le brouillard ; dessous, le noir. Entre les deux, des planches. La grotte et le bout de la ville dessinent la même : on passe de l'une à l'autre dans l'obscurité.
   Là-haut, un homme, dont on ne voit que l'ombre. Il vient, il ouvre, il laisse une lampe, il s'enfuit. */
import { T, aPart, borne, doux, entre, halo, lumiere, melange, poly, trait } from '../film/dessin.js';
import { marin } from '../marin/marin.js';
import { K } from '../monde/plan.js';
import { viser } from '../monde/vue.js';
import { GRAND } from './plan.js';

const { de, a, y: SOL } = GRAND.trappe,
  MILIEU = (de + a) / 2,
  BRUME = '#8fa9cc',
  FOND = '#4b678f',
  AVALE = '#7d92b6', // la couleur de ce que le brouillard a pris
  PLANCHES = 6,
  LONG = a - de + 0.3, // elles dépassent un peu de chaque côté
  TAILLE = 0.7; // il fait 62 de haut, debout : 1,85 m
/* la nuit passe entre les planches : [de, à] */
export const FENTES = Array.from({ length: PLANCHES - 1 }, (_, i) => {
  const u = de - 0.15 + ((i + 1) * LONG) / PLANCHES - 0.035;
  return [u, u + 0.035];
});
/* le bord droit de la trappe, soulevée d'un angle et tirée de côté : là où l'on met les mains */
export const bordDeLaTrappe = (leve, tire) => [de - 0.15 - tire + LONG * Math.cos(leve), SOL + 0.05 + LONG * Math.sin(leve)];
/* un point de la rue, [x, y], vu de lui : depuis ses pieds, dans ses mesures */
export const deLui = ({ x, sens }, [u, v]) => [((u - x) * sens * K) / TAILLE, (-(v - SOL) * K) / TAILLE];
/* où pend sa lampe, quand il la porte */
const PORTEE = [11, -30];
export const lampePortee = ({ x, sens }) => [x + (sens * PORTEE[0] * TAILLE) / K, SOL + (-PORTEE[1] * TAILLE - 11) / K];
/* il vient : ses pas, [quand, où]. De l'un à l'autre, une demi-foulée ; le dernier est sur les planches */
export const PAS_LOURDS = [
  [0.35, 104.4],
  [0.95, 103.1],
  [1.55, 101.9],
  [2.15, 101],
  [2.75, MILIEU],
];
export const venir = t => {
  const L = [[-0.25, 105.7], ...PAS_LOURDS, [3.2, MILIEU]],
    i = borne(L.findIndex(q => q[0] > t) - 1, 0, L.length - 2),
    k = t >= L.at(-1)[0] ? 1 : borne((t - L[i][0]) / (L[i + 1][0] - L[i][0]), 0, 1),
    il = {
      x: t >= L.at(-1)[0] ? MILIEU : entre(L[i][1], L[i + 1][1], k),
      y: SOL,
      sens: -1,
      phase: (i + k) / 2,
      debout: entre(0.35, 1, doux(t, 1.9, 3.1)),
    };
  return { ...il, mains: [PORTEE, null], tient: 1, baisse: 0.4 * doux(t, 2.6, 3.2), lampe: lampePortee(il) };
};
/* le cadre : toute la hauteur, d'un homme debout dans la rue jusqu'à ses pieds à elle. pres : on s'approche des planches. */
export function cadrerLaTrappe(r, k, { px, py }, pieds, pres = 0) {
  const haut = SOL + 2.15,
    vh = Math.max(128, (haut - pieds + 0.5) * K) * entre(1, 0.9, pres);
  viser(r, k, { x: px(MILIEU + 0.7), y: py(haut) + vh / 2, vh, vif: 0.05 });
}

export function Trappe(m, { px, py }) {
  const points = p => p.map((v, k) => (k % 2 ? py(v) : px(v))),
    aplat = (c, p, o = 1) => poly(c, points(p), o),
    duCiel = r => [r.cx - 9, r.cy - 9, r.cx + r.vw + 9, r.cy - 9, r.cx + r.vw + 9, py(SOL), r.cx - 9, py(SOL)];
  /* un banc de brouillard, de g à d, posé à la hauteur v ; il s'effile aux deux bouts, et il dérive */
  const banc = (g, d, v, h, cle, o, c = BRUME) => {
    const q = cle + m.t * 0.07;
    for (let k = 0; k < 3; k++) {
      const haut = [],
        bas = [],
        n = 26;
      for (let i = 0; i <= n; i++) {
        const u = entre(g, d, i / n),
          e = Math.sin((i / n) * Math.PI) ** 0.6 * h * (1 - k * 0.3);
        haut.push(u, v + e * (0.6 + 0.3 * Math.sin(u * 0.62 + q) + 0.12 * Math.sin(u * 1.5 + q * 2.1 + k)));
        bas.unshift([u, v - e * (0.42 + 0.22 * Math.sin(u * 0.55 + q * 1.7) + 0.1 * Math.sin(u * 1.7 + q + k))]);
      }
      aplat(c, [...haut, ...bas.flat()], o);
    }
  };
  /* un pinceau de jour, sous une ouverture : e, de combien il s'évase en bas */
  const pinceau = ([g, d], e, bas) => points([g + 0.01, SOL + 0.02, d - 0.01, SOL + 0.02, d + e, bas, g - e, bas]);
  return {
    /* la ville : elle pâlit derrière le brouillard */
    ville(r, k) {
      if (k < 0.01 || r.cy > py(SOL)) return;
      const { g } = T;
      g.save();
      g.globalCompositeOperation = 'multiply';
      poly('#6f86b8', duCiel(r), k);
      g.restore();
      poly(FOND, duCiel(r), 0.5 * k);
      for (let i = 0; i < 5; i++) banc(MILIEU - 15 + i * 1.3, MILIEU + 14 + i, SOL + 0.4 + i * 0.5, 1.2, i * 2.3, 0.1 * k);
      lumiere(() => halo('#a9c4ea', px(MILIEU), py(SOL + 1.6), 95, 0.34 * k, 6, 0.6));
    },
    /* le brouillard, devant : il traîne au ras des pavés */
    brume(r, k) {
      if (k < 0.01 || r.cy > py(SOL)) return;
      const { g } = T;
      g.save();
      g.beginPath();
      g.rect(r.cx - 9, r.cy - 9, r.vw + 18, py(SOL) - r.cy + 9);
      g.clip();
      for (let i = 0; i < 4; i++)
        banc(MILIEU - 13 + i * 2.1, MILIEU + 11 + i * 1.7, SOL + 0.12 + i * 0.2, 0.62, 5 + i * 1.9, 0.08 * k, '#a8bedb');
      g.restore();
    },
    /* les planches, par la tranche ; une traverse les tient par-dessous */
    couvercle(leve = 0, tire = 0) {
      const [c, s] = [Math.cos(leve), Math.sin(leve)],
        x = de - 0.15 - tire,
        G = (u, v) => [x + u * c - v * s, SOL + 0.01 + u * s + v * c],
        l = LONG / PLANCHES;
      for (let i = 0; i < PLANCHES; i++) {
        const [g, d] = [i * l, (i + 1) * l - 0.035];
        aplat('#3a2b3e', [...G(g, 0.05), ...G(d, 0.05), ...G(d, 0.15), ...G(g, 0.15)]);
        aplat('#6d6486', [...G(g, 0.12), ...G(d, 0.12), ...G(d, 0.15), ...G(g, 0.15)]);
      }
      aplat('#2c2134', [...G(0.12, 0), ...G(LONG - 0.12, 0), ...G(LONG - 0.12, 0.055), ...G(0.12, 0.055)]);
    },
    /* dessous, plus rien n'éclaire : le noir, sauf où la ville entre par jours. k : combien il fait noir ; chaud : la part d'une flamme dans ce qui tombe d'en haut */
    noir(r, jours, k, { bas, chaud = 0 }) {
      if (k < 0.01) return;
      const { g } = T,
        fond = bas - 0.5,
        large = q => Math.min(1, (q[1] - q[0]) * 0.8 + 0.1),
        cadre = [
          r.cx - 9,
          py(SOL - 0.05),
          r.cx + r.vw + 9,
          py(SOL - 0.05),
          r.cx + r.vw + 9,
          r.cy + r.vh + 9,
          r.cx - 9,
          r.cy + r.vh + 9,
        ],
        tracer = L => {
          for (let i = 0; i < L.length; i += 2) i ? g.lineTo(L[i], L[i + 1]) : g.moveTo(L[i], L[i + 1]);
          g.closePath();
        };
      for (const [e, o] of [
        [0.02, 0.42],
        [0.22, 0.42],
        [0.5, 0.44],
        [0.95, 0.52],
      ]) {
        g.save();
        g.globalAlpha = o * k;
        g.fillStyle = '#04050d';
        g.beginPath();
        tracer(cadre);
        for (const q of jours) tracer(pinceau(q, e * large(q), fond));
        g.fill('evenodd');
        g.restore();
      }
      /* plus on descend, moins il en reste */
      for (const v of [2.6, 1.6, 0.4]) aplat('#0a0f26', [90, v, 112, v, 112, -9, 90, -9], 0.16 * k);
      const ton = melange('#6f97d6', '#e0a468', chaud * 0.7),
        fort = jours === FENTES ? 1.6 : 1;
      lumiere(() => {
        for (const q of jours)
          for (const [e, o] of [
            [0.02, 0.2],
            [0.22, 0.12],
          ])
            poly(ton, pinceau(q, e * large(q), fond), o * fort * k);
      });
    },
    /* lui : une ombre dans le brouillard, qui l'a pris de k, de 0 à 1 ; a : on le devine à peine, à 0, il n'est pas là. Tant qu'elle est éteinte, sa lampe n'est qu'une ombre aussi. il : { x, y, lampe : [x, y], et ce que marin() demande } */
    homme({ x, y, lampe, ...il }, k, r, a = 1) {
      if (a < 1) return aPart(r.cx, r.cy, r.vw, r.vh, a, 'source-over', () => this.homme({ x, y, lampe, ...il }, k));
      const c = melange('#2e3f68', AVALE, k);
      marin(px(x), py(y), TAILLE, { ...il, t: m.t, c });
      if (!lampe) return;
      const [u, v] = [px(lampe[0]), py(lampe[1])];
      trait(c, u, v - 11, 0.5, u, v - 7, 0.5);
      poly(c, [
        u - 2.6,
        v - 5,
        u,
        v - 7.8,
        u + 2.6,
        v - 5,
        u + 2.3,
        v + 1.8,
        u + 2.9,
        v + 1.8,
        u + 2.9,
        v + 3.3,
        u - 2.9,
        v + 3.3,
        u - 2.9,
        v + 1.8,
        u - 2.3,
        v + 1.8,
      ]);
    },
    /* une flamme qui vient de mourir : un filet de fumée, qui monte et se défait. t : depuis quand */
    fumee({ x, y }, t) {
      const k = doux(t, 0.05, 0.4) * (1 - doux(t, 1.6, 3.2));
      if (k < 0.01) return;
      const L = Array.from({ length: 11 }, (_, i) => {
          const q = i / 10;
          return [
            x + 3.4 * q * Math.sin(q * 7 - t * 2.2),
            y - 8 - q * 13 * Math.min(2.2, t + 0.3),
            0.25 + 1.5 * q * (0.6 + 0.4 * t),
          ];
        }),
        bord = z => L.flatMap(([u, v, w]) => [u + z * w, v]),
        D = bord(-1),
        dos = [];
      for (let i = D.length - 2; i >= 0; i -= 2) dos.push(D[i], D[i + 1]);
      poly('#9fb0d0', [...bord(1), ...dos], 0.3 * k);
    },
  };
}
