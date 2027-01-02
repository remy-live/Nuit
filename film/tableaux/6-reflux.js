/* 6. LA MER S'EN VA. Sans lumière, elle n'a plus de raison de rester. Elle est déjà sous le hublot. Elle descend, et nous descendons avec elle :
      ce qu'on prenait pour un écueil est une montagne, avec un phare au sommet. */
import { Oeil, ciel, etoiles, houle, nuages, scintiller } from '../ciel.js';
import { T, borne, dans, doux, entre, halo, hasard, lumiere, melange, placer, poly, rond, rvb, trait } from '../dessin.js';
import { blanchir, facetteEclairee } from '../../monde/clarte.js';
import { falaise } from '../../monde/falaise.js';
import { AXE, EPAVE, K, MER, PLAN, PROFIL, X0, Y0, duPhare, relief, versLePhare } from '../../monde/plan.js';
import { plaine } from '../../monde/paysage.js';
import { TABLEAUX, heureDuFilm } from '../film.js';
import { phare, voilier } from '../phare.js';
export const ROCHE = { x: AXE, z: PLAN };
/* le bord de la montagne : à gauche, on n'ira jamais ; à droite, c'est le chemin qu'elle descendra */
const GAUCHE = [-19.5, 0.8, -16, 9, -19, 17, -16, 26, -24, 35, -22, 47, -33, 58, -38, 76, -52, 92];
const DROITE = versLePhare(PROFIL);
export const CONTOUR = [...GAUCHE, 58, 92, ...DROITE.map((_, i) => DROITE[DROITE.length - 2 - (i - (i % 2)) + (i % 2)])];
/* ses grands pans, du plus sombre au plus clair. On les coupe au bord de la montagne. */
export const PANS = [
  [
    '#4b3358',
    [
      -19.5, 0.8, -16, 9, -19, 17, -16, 26, -24, 35, -22, 47, -33, 58, -38, 76, -52, 92, -20, 92, -14, 70, -8, 52, -11, 38, -4,
      24, -8, 11, -6, 0,
    ],
  ],
  ['#654868', [-15, 9, -8, 11, -4, 24, -16, 26, -19, 17]],
  ['#5a3f61', [-24, 35, -16, 26, -4, 24, -11, 38, -22, 47]],
  ['#3f2a50', [-4, 24, 6, 20, 10, 34, 2, 44, -11, 38]],
  ['#38244a', [2, 44, 10, 34, 40, 34, 60, 50, 14, 60, 0, 56]],
  ['#1f1332', [16, 8, 24, 0, 40, 8, 40, 34, 10, 34, 6, 20, 9, 8]],
  ['#543a5e', [-33, 58, -22, 47, -8, 52, -14, 70, -38, 76]],
  ['#1b102c', [60, 50, 62, 92, 20, 92, 14, 60]],
];
/* ses contreforts, les mêmes que de près : elles prennent la couleur du pan où elles sont */
const CADRE = (() => {
  const p = duPhare(CONTOUR),
    [x, y] = [0, 1].map(k => p.filter((_, i) => i % 2 === k));
  return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
})();
const panDe = (x, y) => {
  const [u, v] = [(x - X0) / K, (y - Y0) / K];
  return PANS.findLastIndex(([, p]) => {
    let n = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
      if (p[i + 1] > v !== p[j + 1] > v && u < ((p[j] - p[i]) * (v - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) n = !n;
    return n;
  });
};
function contreforts(ton) {
  const { g } = T,
    couleurs = [...PANS.map(q => q[0]), '#2a1a40'].map(c => rvb(ton(c)));
  placer(-X0 / K, -Y0 / K, 1 / K, 0, () => {
    g.globalAlpha *= 0.62;
    const peindre = f => {
      const c = couleurs.at((f.pan ??= panDe(f.x, f.y)));
      return facetteEclairee(f.haut ? blanchir(c, 0.3) : c, f.n, f.x, f.y);
    };
    falaise(CADRE, 1, 0.5, peindre, 1);
  });
}
/* la montagne sous le phare. Le même dessin quel que soit le niveau de l'eau : c'est elle qui la cache ou la montre. (Autour de l'axe du phare, en mètres.) */
export function roche(ton) {
  const P = (c, p) => poly(ton(c), p);
  P('#2a1a40', CONTOUR);
  dans(CONTOUR, () => {
    for (const [c, p] of PANS) P(c, p);
    contreforts(ton);
    /* les corniches, où l'eau s'attarde et coule */
    for (const [u, v, w] of [
      [-16, 26, 11],
      [-23, 46, 14],
      [-6, 41, 9],
      [-34, 58, 17],
      [6, 57, 12],
    ])
      P('#7a5c7a', [u, v, u + w, v - 1.6, u + w * 0.92, v - 0.4, u + 0.6, v + 1]);
  });
}
export function algues(ton, t) {
  /* les algues pendent : l'eau ne les porte plus */
  for (let i = 0; i < 26; i++) {
    const u = -34 + hasard(i, 1) * 62,
      v = 3 + hasard(i, 2) * 66,
      l = 3 + hasard(i, 3) * 5,
      b = Math.sin(t * 0.7 + i) * 0.35;
    if (u < -13 - v * 0.24 || u > 13 + v * 0.18) continue;
    poly(ton(hasard(i, 4) < 0.5 ? '#234a45' : '#1b3b42'), [
      u - 0.7,
      v,
      u + 0.7,
      v,
      u + 0.5 + b,
      v + l,
      u + b,
      v + l * 1.15,
      u - 0.4 + b,
      v + l * 0.9,
    ]);
  }
}
/* la couleur que l'air de cette heure donne à la roche ; n : de combien il fait nuit */
export const tonDeLaRoche = (h, n) => c => melange(c, h.relief, 0.2 + n * 0.35);
export function montagne(oe, h, n, t, niveau) {
  const { x, z } = ROCHE,
    ton = tonDeLaRoche(h, n);
  placer(oe.X(x, z), oe.Y(0, z), oe.S(z), 0, () => {
    roche(ton);
    algues(ton, t);
    /* des filets d'eau tombent des corniches, tant qu'il en reste */
    for (let i = 0; i < 16; i++) {
      const u = -26 + hasard(i, 11) * 50,
        v = 4 + hasard(i, 12) * 52;
      if (u < -12 - v * 0.2 || u > 12 + v * 0.16 || -v < niveau + 1) continue;
      const depuis = (-v - niveau) / 50,
        a = (1 - borne(depuis, 0, 1)) ** 1.5,
        l = Math.min(26, -niveau - v),
        q = (t * 1.6 + hasard(i, 13)) % 1;
      poly('#cfe3e8', [u - 0.28, v, u + 0.28, v, u + 0.55, v + l, u - 0.5, v + l], 0.42 * a);
      poly(
        '#f2fbfb',
        [
          u - 0.14,
          v + q * l * 0.8,
          u + 0.16,
          v + q * l * 0.8,
          u + 0.2,
          v + q * l * 0.8 + l * 0.18,
          u - 0.2,
          v + q * l * 0.8 + l * 0.18,
        ],
        0.6 * a,
      );
    }
  });
}
/* une baleine morte depuis longtemps : des arches blanches plantées dans le sable */
export function cotes(oe, h, n, x, z) {
  const s = oe.S(z),
    ton = c => melange(melange(c, '#0a1128', 0.3 + n * 0.12), h.ciel[5], 0.1);
  placer(oe.X(x, z), oe.Y(relief(x, z) - 0.6, z), s, 0, () => {
    for (let i = 0; i < 9; i++) {
      const u = -12 + i * 3.1,
        H = 8.6 * Math.sin(((i + 1.6) / 11) * Math.PI) + 1.4,
        p = [],
        q = [];
      for (let k = 0; k <= 8; k++) {
        const a = k / 8,
          X = u + Math.sin(a * 2.2) * 2.6,
          Y = -H * Math.sin(a * 1.75),
          e = 0.5 * (1 - a * 0.8);
        p.push(X - e, Y);
        q.unshift(X + e, Y);
      }
      const r = [];
      for (let k = 0; k < q.length; k += 2) r.push(q[k], q[k + 1]);
      poly(ton(i % 2 ? '#d9d2cc' : '#b9b4bb'), [...p, ...r]);
    }
    poly(ton('#c9c3c2'), [-19, 0.6, -17.5, -2.6, -12.6, -3.6, -9.6, -1.4, -10, 0.8]);
    rond(ton('#3a3448'), -14, -1.5, 0.9, 0.7);
  });
}
/* un village dessous, et son clocher. Il est là depuis toujours ; on ne pouvait pas le voir. */
export function clocher(oe, h, n, x, z) {
  const s = oe.S(z),
    c = melange(melange(h.relief, h.pres, 0.45), h.ciel[5], 0.12),
    c2 = melange(c, h.rive, 0.22);
  placer(oe.X(x, z), oe.Y(relief(x, z) - 1, z), s, 0, () => {
    for (const [u, w, H] of [
      [-34, 13, 9],
      [-22, 11, 12],
      [16, 14, 10],
      [30, 12, 8],
      [44, 10, 11],
      [-50, 14, 8],
    ]) {
      poly(c, [u, 2, u, -H, u + w / 2, -H - 6, u + w, -H, u + w, 2]);
      poly(c2, [u, -H, u + w / 2, -H - 6, u + w * 0.4, -H, u, -H]);
    }
    poly(c, [-6, 2, -6, -24, 7, -24, 7, 2]);
    poly(c, [-7, -23, 0.5, -43, 8, -23]);
    poly(c2, [-6, 2, -6, -24, -2.4, -24, -2.4, 2]);
    poly(c2, [-7, -23, 0.5, -43, -2, -23]);
    trait(c, 0.5, -42, 0.4, 0.5, -48, 0.3);
    poly(melange(c, '#000000', 0.5), [-1.4, -14, -1.4, -18, 0.6, -20, 2.6, -18, 2.6, -14]);
  });
}
TABLEAUX.push({
  cle: 'reflux',
  nom: 'La mer s’en va',
  duree: 24,
  fondu: 2.6, // le temps que met le suivant à le remplacer
  heure: [1.6, 2],
  dessine(t) {
    const { W } = T,
      k = doux(t, 1.6, 22.5),
      /* quand on ressort, elle a déjà quitté le hublot. Le long de la montagne, elle descend vite ; en bas, elle s'attarde dans les creux. */
      niveau = entre(MER - 1.2, -60, doux(t, 0.3, 12.5)) - 31 * doux(t, 10, 22),
      h = heureDuFilm(this, t),
      n = 0.55 + 0.45 * doux(t, 0, 12),
      oe = Oeil({
        x: entre(-8, 13, k),
        y: Math.max(entre(9, -58, k), niveau + 2.4),
        z: entre(-34, 2, k),
        hz: entre(132, 158, k),
        zoom: entre(1, 0.9, k),
      });
    ciel(h, oe.hz, t);
    etoiles(oe.hz, t, 0.3 + 0.7 * n, -k * 14, k * 10);
    /* la lune se montre quand la lampe n'est plus là */
    const lx = W * 0.2,
      ly = oe.hz - entre(74, 96, doux(t, 0, 24)),
      la = doux(t, 3, 12);
    lumiere(() => halo('#9fc6dc', lx, ly, 44, 0.42 * la, 7));
    rond('#e6eef0', lx, ly, 9.5, 9.5, la);
    for (const [u, v, r] of [
      [-3, -2, 2],
      [2.6, 2.4, 1.5],
      [1.6, -4, 1],
      [-2, 4, 1.2],
    ])
      rond('#c3d2da', lx + u, ly + v, r, r * 0.9, la * 0.8);
    nuages(h, oe.hz, t, 0.7);
    const bateaux = [
      [EPAVE.x, EPAVE.z - 0.1, EPAVE.taille, EPAVE.couche],
      [-62, 190, 1.5, 0.5],
      [-150, 330, 1.6, 0.46],
      [150, 380, 1.5, -0.5],
      [-20, 520, 1.7, 0.4],
      [-34, 74, 1.05, 0.44],
    ];
    const choses = [
      {
        z: ROCHE.z,
        dessin: e => {
          montagne(e, h, n, t, niveau);
          phare(e, ROCHE.x, ROCHE.z, {
            t,
            h,
            nuit: 0.42 + 0.4 * n,
            allume: 0,
            hublot: 0.8,
            bas: 1.2,
            roche: c => melange(c, h.relief, 0.2 + n * 0.35),
          });
        },
      },
      { z: 62, dessin: e => cotes(e, h, n, -34, 62) },
      { z: 470, dessin: e => clocher(e, h, n, 128, 470) },
      ...bateaux.map(([x, z, q, c], i) => ({
        z,
        dessin: e => {
          const sol = relief(x, z) + 2.4 * q,
            w = niveau + houle(x, z, t, 3) * 0.6,
            pose = borne((sol - w) / 3.4 + 0.5, 0, 1);
          voilier(e, x, Math.max(sol, w), z, {
            h,
            nuit: 0.42 + 0.4 * n,
            taille: q,
            couche: c * pose * pose + Math.sin(t * 0.7 + i * 2) * 0.05 * (1 - pose),
            feu: (0.8 + 0.2 * Math.sin(t * 3 + i)) * (1 - pose * 0.5),
          });
        },
      })),
    ];
    plaine(oe, t, choses, {
      h,
      eau: niveau,
      surEau: z =>
        scintiller(oe, h, t, Math.round(z), z - oe.z, () => niveau, { relief, chemins: [[lx, 0.9 * la, '#dcecf0', 9]] }),
    });
    /* la brume qui monte du fond mouillé */
    for (let i = 0; i < 5; i++) {
      const y = oe.hz + 4 + i * 9,
        x = ((((i * 97 + t * (2 + i)) % (W + 160)) + W + 160) % (W + 160)) - 80;
      poly(
        melange(h.ciel[6], '#ffffff', 0.15),
        [x - 90, y, x - 30, y - 2.6, x + 40, y - 1.6, x + 100, y + 0.6, x + 30, y + 2.4, x - 40, y + 2],
        0.13 * doux(t, 9, 20),
      );
    }
  },
});
