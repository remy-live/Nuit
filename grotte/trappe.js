/* ═════════════ LA TRAPPE, CE QU'ON EN VOIT ═════════════
   Au-dessus, la ville dans le brouillard ; dessous, le noir. Entre les deux, des planches. La grotte et le bout de la ville dessinent la même : on passe de l'une à l'autre dans l'obscurité.
   Tout est à l'échelle : le trou fait 1,60 m, un bras 0,68 m du creux de la main à l'épaule. */
import { T, borne, doux, entre, halo, lumiere, melange, placer, poly, rond } from '../film/dessin.js';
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
  BRAS = 0.32,
  AVANT = 0.36; // du coude au creux de la main
/* la nuit passe entre les planches : [de, à] */
export const FENTES = Array.from({ length: PLANCHES - 1 }, (_, i) => {
  const u = de - 0.15 + ((i + 1) * LONG) / PLANCHES - 0.035;
  return [u, u + 0.035];
});
/* le bord droit de la trappe, soulevée d'un angle et tirée de côté : là où l'on met les mains */
export const bordDeLaTrappe = (leve, tire) => [de - 0.15 - tire + LONG * Math.cos(leve), SOL + 0.05 + LONG * Math.sin(leve)];
/* le cadre : toute la hauteur, d'un homme debout dans la rue jusqu'à ses pieds à elle. pres : on s'approche des planches. */
export function cadrerLaTrappe(r, k, { px, py }, pieds, pres = 0) {
  const haut = SOL + entre(1.95, 1.5, pres),
    vh = Math.max(128, (haut - pieds + 0.5) * K) * entre(1, 0.74, pres);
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
    /* un bras d'homme : la main est au point main, l'épaule se perd dans la brume. L'avant-bras et les doigts sont ceux du modèle. clair : de combien le brouillard l'a déjà pris. */
    bras(main, epaule, { clair = 0, doigts = [40, 62, 40] } = {}) {
      const [dx, dy] = [main[0] - epaule[0], main[1] - epaule[1]],
        l = borne(Math.hypot(dx, dy), 0.1, BRAS + AVANT - 0.005),
        vise = Math.atan2(dy, dx),
        plie = Math.acos(borne((BRAS * BRAS + l * l - AVANT * AVANT) / (2 * BRAS * l), -1, 1)),
        /* le coude tombe */
        coude = [epaule[0] + BRAS * Math.cos(vise + plie), epaule[1] + BRAS * Math.sin(vise + plie)],
        sens = Math.atan2(epaule[1] + l * Math.sin(vise) - coude[1], epaule[0] + l * Math.cos(vise) - coude[0]),
        paume = [coude[0] + AVANT * Math.cos(sens), coude[1] + AVANT * Math.sin(sens)],
        TON = { '#4488aa': '#2b3b63', '#2f6688': '#1b2748', '#9cc7d3': '#40537f', '#6f9aaa': '#26355c' },
        hexa = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''),
        ton = c => hexa(melange(TON[c] || melange(c, '#2c3d6a', 0.46), AVALE, clair)),
        [u, v] = [(epaule[1] - coude[1]) / BRAS, (coude[0] - epaule[0]) / BRAS],
        n = 7;
      /* le haut du bras s'efface, pan par pan */
      for (let i = 0; i < n; i++) {
        const P = (q, z) => {
          const w = z * entre(0.07, 0.09, q);
          return [entre(coude[0], epaule[0], q) + w * u, entre(coude[1], epaule[1], q) + w * v];
        };
        aplat(
          melange(ton('#2f6688'), AVALE, (i / (n - 1)) ** 1.2),
          [...P(i / n, 1), ...P((i + 1) / n, 1), ...P((i + 1) / n, -1), ...P(i / n, -1)],
          borne((n - i) / 2, 0, 1),
        );
      }
      rond(ton('#2f6688'), px(coude[0]), py(coude[1]), 0.07 * K, 0.07 * K, 1, 10);
      /* une main fait 0,19 m, du poignet au bout des doigts */
      placer(px(paume[0]), py(paume[1]), (0.19 * K) / 15.5, Math.PI / 2 - sens, () => {
        T.g.scale(-1, 1);
        uneMain(T.g, {
          ...{ cle: `trappe ${doigts} ${clair}`, x: 0, y: 0, s: 1, R: M3.ry(Math.PI / 2), tenue: 'chemise', teinte: ton },
          soleil: [-0.2, 0.8, 0.5],
          pose: {
            s: 0,
            doigts: [7, 2.4, -2.4, -7].map((e, i) => {
              const p = [doigts[0] + i * 3, doigts[1] + i * 2, doigts[2]];
              return [p, p, e];
            }),
            pouce: { d: [0.62, 0.78, 0.12], n: [-0.72, 0.42, 0.55], ouvert: [0, 6, 3], serre: [6, 20, 16] },
          },
        });
      });
    },
    /* une ombre qui court : le brouillard la prend, k, de 0 à 1 */
    ombre: k => melange('#2e3f68', AVALE, k),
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
