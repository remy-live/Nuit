/* ═════════════ LE PHARE, VU DU LARGE ═════════════
   Il se tient en (x, z), sa roche au ras de l'eau. Tout est en mètres ; la perspective fait le reste. */
import { BORD, MER, PARVIS, PHARE, demiPhare, versLePhare } from '../monde/plan.js';
import { T, TAU, borne, eclat, entre, halo, hasard, lumiere, melange, placer, poly, rond, rvb, trait } from './dessin.js';
const FEU = -(PHARE.verre[1] + PHARE.tour[2]) / 2; // la hauteur de la lampe

/* la lampe tourne : un tour en neuf secondes, deux faisceaux opposés */
export const TOUR_LAMPE = 9;
export const azimut = t => (t / TOUR_LAMPE) * TAU + 1.1;

/* un faisceau : un cône de lumière dans l'espace. Il s'élargit en venant vers nous, il s'efface en s'éloignant. */
export function faisceau(oe, x, y, z, a, force, o = {}) {
  const L = o.long || 520,
    ouvre = o.ouvre || 0.045,
    dx = Math.cos(a),
    dz = Math.sin(a);
  let l = L;
  if (dz < 0) l = Math.min(L, (z - oe.z - 4) / -dz);
  if (l < 2) return;
  const X0 = oe.X(x, z),
    Y0 = oe.Y(y, z),
    zf = z + dz * l,
    X1 = oe.X(x + dx * l, zf),
    Y1 = oe.Y(y, zf),
    w = Math.max(l * ouvre * oe.S(zf), 1.2),
    ex = X1 - X0,
    ey = Y1 - Y0,
    d = Math.hypot(ex, ey) || 1,
    nx = -ey / d,
    ny = ex / d,
    w0 = 1.1 * oe.S(z),
    /* on voit mieux la lumière qui vient vers soi */
    f = force * (0.34 + 0.66 * Math.max(0, -dz) ** 2);
  /* il se perd dans l'air, peu à peu */
  const c = rvb(o.couleur || '#ffcf86').join(),
    air = T.g.createLinearGradient(X0, Y0, X1, Y1);
  for (let i = 0; i <= 5; i++) air.addColorStop(i / 5, `rgba(${c},${(1 - ((i / 5) * l) / L) ** 1.6})`);
  for (const [k, v] of [
    [1, 0.2],
    [0.62, 0.22],
    [0.28, 0.26],
  ])
    poly(
      air,
      [
        X0 + nx * w0 * k,
        Y0 + ny * w0 * k,
        X1 + nx * w * k,
        Y1 + ny * w * k,
        X1 - nx * w * k,
        Y1 - ny * w * k,
        X0 - nx * w0 * k,
        Y0 - ny * w0 * k,
      ],
      v * f,
    );
}

/* de grands pans, et la frange noire que la marée découvre. B : jusqu'où elle descend */
export const rocheDuPhare = (P, B = 3) => {
  P('#2a1438', [-19, B, -17, 0.4, -13.5, -2.2, -9, -3.6, -4, -4.6, 5, -4.8, 9, -3.4, 13, -1.8, 17, 0.2, 20, B]);
  P('#48264e', [-13.5, -2.2, -9, -3.6, -4, -4.6, -6, -1.4, -10, 0.6, -17, 0.4]);
  P('#5c3358', [-4, -4.6, 5, -4.8, 3, -1.6, -6, -1.4]);
  P('#1b0c2a', [5, -4.8, 9, -3.4, 13, -1.8, 17, 0.2, 20, B, 6, B, 3, -1.6]);
};
/* le palier devant la porte, puis l'escalier : là où elle marchera */
const PALIER = versLePhare([PARVIS.x0, PARVIS.y, PARVIS.x1, PARVIS.y, PARVIS.x1, PARVIS.y + 12, PARVIS.x0 + 8, PARVIS.y + 12]),
  ESCALIER = versLePhare([PARVIS.x1, PARVIS.y, BORD[0], BORD[1], 438, 233, 334, 196, 262, 178, 250, 178, 250, PARVIS.y + 12]);
export const MARCHES = 16;
const marche = i => [entre(ESCALIER[0], ESCALIER[2], i / MARCHES), entre(ESCALIER[1], ESCALIER[3], i / MARCHES)];
/* tant que la mer est là, son pied est dessous : l'eau vient au milieu du hublot */
export const DANS_LA_MER = -MER;
/* o : { pied : à quelle hauteur est le zéro du phare, t, allume 0..1, h (l'heure), nuit 0..1, hublot 0..1, bas : jusqu'où la roche descend sous l'eau } */
export function phare(oe, x, z, o) {
  const s = oe.S(z),
    X = oe.X(x, z),
    Y = oe.Y(o.pied || 0, z),
    n = o.nuit || 0,
    voile = borne((z - oe.z) / 900, 0, 0.55),
    ton = (c, k = 1) => melange(melange(c, '#0a1128', n * 0.62 * k), o.h.ciel[5], voile),
    P = (c, p, a) => poly(ton(c), p, a);
  placer(X, Y, s, 0, () => {
    /* la roche où il est bâti */
    if (!o.sansRoche) rocheDuPhare((c, p) => P(o.roche ? o.roche(c) : c, p), o.bas);
    /* le soubassement de granit, où est sa chambre ; dessus, l'entrée. Cinq assises, des blocs de deux mètres : de loin comme de près, ce sont les mêmes. */
    const [B, C, D] = PHARE.socle,
      N = PHARE.pied,
      [hx, hy] = PHARE.hublot,
      feu = o.hublot ?? 1;
    P('#3c2745', [-B, N, -C, D, C, D, B, N]);
    const assise = (N - D) / 5,
      e = 0.035;
    for (let i = 0; i < 5; i++) {
      const y0 = D + i * assise,
        y1 = y0 + assise,
        d1 = demiPhare(y1);
      for (let u = -7 + (i % 2) * 1; u < d1; u += 2) {
        const a = Math.max(u, -d1),
          b = Math.min(u + 2, d1);
        if (b - a < 0.15) continue;
        const g = (x, y) => Math.max(-demiPhare(y), Math.min(demiPhare(y), x)),
          /* le mur est rond : clair à gauche, où reste le jour, sombre à droite */
          l = Math.max(0, Math.cos(Math.asin(borne((a + b) / 2 / d1, -1, 1)) + 0.75)),
          c = melange('#4a3150', '#93687f', l * (0.86 + 0.2 * hasard(Math.round(u * 3), i + 40)));
        P(c, [g(a + e, y0 + e), y0 + e, g(b - e, y0 + e), y0 + e, g(b - e, y1 - e), y1 - e, g(a + e, y1 - e), y1 - e]);
        /* l'arête du haut prend la lumière */
        if (s > 4 && b - a > 0.6)
          P(melange(c, '#ffd9b0', 0.15), [
            g(a + e, y0 + e),
            y0 + e,
            g(b - e, y0 + e),
            y0 + e,
            g(b - 0.16, y0 + 0.12),
            y0 + 0.12,
            g(a + 0.13, y0 + 0.12),
            y0 + 0.12,
          ]);
      }
    }
    P('#a07a92', [-C - 0.15, D + 0.24, -C, D, C, D, C + 0.15, D + 0.24]);
    /* le hublot, dans son arc de pierre. L'ancienne mer lui venait à mi-hauteur. */
    rond(ton('#3a2436'), hx, hy, 1.66);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        b = ((i + 1) / 16) * TAU - 0.035,
        p = [];
      for (let k = 0; k <= 2; k++) p.push(hx + Math.cos(entre(a, b, k / 2)) * 1.2, hy + Math.sin(entre(a, b, k / 2)) * 1.2);
      for (let k = 2; k >= 0; k--) p.push(hx + Math.cos(entre(a, b, k / 2)) * 1.6, hy + Math.sin(entre(a, b, k / 2)) * 1.6);
      P(melange('#54385a', '#ab7e94', (0.5 - 0.5 * Math.sin((a + b) / 2 + 0.9)) * 0.85 + hasard(i, 12) * 0.12), p);
    }
    rond(ton('#241430'), hx, hy, 1.1);
    rond(melange(ton('#8a5a34'), '#ffb765', feu * 0.5), hx, hy, 1.02);
    rond(melange('#1b2a3c', '#ff9d55', feu), hx, hy, 0.8);
    rond(melange('#1b2a3c', '#ffc97e', feu), hx - 0.15, hy + 0.15, 0.45, 0.45, 0.8);
    trait(ton('#4a2e30'), hx, hy - 0.8, 0.08, hx, hy + 0.8, 0.08);
    trait(ton('#4a2e30'), hx - 0.8, hy, 0.08, hx + 0.8, hy, 0.08);
    /* la porte de fer, le palier, et l'escalier qui rejoint la roche */
    const [px, seuil, r] = PHARE.porte,
      arc = (q, k) => {
        const p = [px - q, seuil];
        for (let i = 0; i <= 10; i++) p.push(px - Math.cos((i / 10) * Math.PI) * q, seuil - k - Math.sin((i / 10) * Math.PI) * q);
        return [...p, px + q, seuil];
      };
    P('#93708a', arc(r + 0.3, 1.1));
    P(o.ouverte ? '#120c1e' : '#96493a', arc(r, 1.1));
    /* de tout près : ses pentures, ses rivets, son petit hublot et sa roue, les mêmes que dedans ; et les écrous de la vitre */
    if (s > 12 && !o.ouverte) {
      for (const v of [seuil - 0.5, seuil - 1.24]) {
        P('#5a2a22', [px - r, v, px + r, v, px + r, v + 0.13, px - r, v + 0.13]);
        for (let i = 0; i < 6; i++) rond(ton('#c98a6c'), px - r + 0.12 + i * 0.19, v + 0.065, 0.025, 0.025, 1, 6);
      }
      rond(ton('#c9954a'), px, seuil - 1.38, 0.19);
      rond(ton('#ffb765'), px, seuil - 1.38, 0.14);
      rond(ton('#d9a04a'), px, seuil - 0.8, 0.19);
      rond(ton('#7d3a2c'), px, seuil - 0.8, 0.14);
      for (let i = 0; i < 2; i++)
        trait(
          ton('#d9a04a'),
          px - Math.cos(i * 1.57) * 0.16,
          seuil - 0.8 - Math.sin(i * 1.57) * 0.16,
          0.022,
          px + Math.cos(i * 1.57) * 0.16,
          seuil - 0.8 + Math.sin(i * 1.57) * 0.16,
          0.022,
        );
    }
    if (s > 12)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + 0.26;
        rond(ton('#ffd27a'), hx + Math.cos(a) * 0.91, hy + Math.sin(a) * 0.91, 0.05, 0.05, 1, 6, a);
      }
    P('#4d3450', PALIER);
    P('#a98299', [PALIER[0], PALIER[1], PALIER[2], PALIER[3], PALIER[2], PALIER[3] + 0.16, PALIER[0], PALIER[1] + 0.16]);
    P('#3a2747', ESCALIER);
    if (s > 1.4)
      for (let i = 0; i < MARCHES; i++) {
        const [x, y] = marche(i),
          [u, v] = marche(i + 1),
          h = (y + v) / 2;
        P('#3a2747', [x, v, x, h, u, h, u, v]);
        P('#a98299', [x, h, u + 0.03, h, u + 0.03, h + 0.09, x, h + 0.09]);
      }
    /* la tour : des anneaux orange et crème, le jour d'un côté, l'ombre de l'autre */
    const g = y => -demiPhare(y),
      A = ['#ff7a4c', '#ffe2c2', '#ff7a4c', '#ffe2c2', '#ff7a4c'],
      O = ['#a84636', '#b98a88', '#a84636', '#b98a88', '#a84636'];
    for (let i = 0; i < 5; i++) {
      const y0 = -9 - i * 4.2,
        y1 = y0 - 4.2;
      P(A[i], [g(y0), y0, g(y1), y1, 0.9, y1, 1.1, y0]);
      P(melange(A[i], O[i], 0.5), [0.4, y0, 0.3, y1, 1.3, y1, 1.5, y0]);
      P(O[i], [1.5, y0, 1.3, y1, -g(y1), y1, -g(y0), y0]);
    }
    /* de près, on devine les pierres sous la peinture, et les coulures de sel */
    if (s > 9) {
      const [bas, haut] = [PHARE.socle[2], PHARE.tour[2]];
      for (let j = 1; bas - j * 0.42 > haut; j++) {
        const y = bas - j * 0.42,
          d = demiPhare(y);
        P('#3a1c18', [-d, y, d, y, d, y + 0.028, -d, y + 0.028], 0.16);
        for (let u = -d + 0.4 + (j % 2) * 0.45; u < d; u += 0.92)
          P('#3a1c18', [u, y, u + 0.028, y, u + 0.028, y + 0.42, u, y + 0.42], 0.13);
      }
      for (let i = 0; i < 16; i++) {
        const y = bas - 0.3 - hasard(i, 90) * 19,
          u = (hasard(i, 91) - 0.5) * 2 * demiPhare(y) * 0.9,
          l = 0.8 + hasard(i, 92) * 2.4;
        P(i % 3 ? '#fff0e0' : '#5a2a22', [u, y - l, u + 0.13, y - l, u + 0.09, y, u + 0.03, y + 0.2], i % 3 ? 0.1 : 0.14);
      }
    }
    for (const [u, y] of PHARE.fenetres) {
      P('#2a1438', [u - 0.6, y + 1, u - 0.6, y - 1, u + 0.6, y - 1, u + 0.6, y + 1]);
      P(melange('#33203f', '#ff9d55', 0.25), [u - 0.38, y + 0.8, u - 0.38, y - 0.76, u + 0.38, y - 0.76, u + 0.38, y + 0.8]);
    }
    /* la galerie et sa balustrade */
    const G = PHARE.galerie,
      [V, haut] = PHARE.verre,
      bas = PHARE.tour[2],
      top = PHARE.coupole;
    P('#1f1030', [-G, bas, G, bas, G - 0.7, bas + 0.9, 0.7 - G, bas + 0.9]);
    P('#3a2246', [-G, bas, 0.6, bas, 0.6, bas + 0.9, 0.7 - G, bas + 0.9]);
    /* la lanterne : le verre, la lumière dedans, les montants */
    P('#4a2c56', [-V, bas, V, bas, V, haut, -V, haut]);
    const l = o.allume ?? 1;
    if (l > 0) {
      poly('#ffb454', [0.1 - V, bas - 0.1, V - 0.1, bas - 0.1, V - 0.1, haut + 0.1, 0.1 - V, haut + 0.1], 0.55 * l);
      rond('#ffe6a6', 0, -FEU, 1.5, 1.5, l);
      rond('#fffbe8', 0, -FEU, 0.8, 0.85, l);
    }
    for (const u of [-1, -0.67, -0.33, 0.33, 0.67, 1]) trait(ton('#1a0c28'), u * V, bas, 0.09, u * V, haut, 0.09);
    for (let i = 0; i <= 8; i++)
      trait(ton('#1f1030'), -G + 0.2 + (i * (G - 0.2)) / 4, bas, 0.07, -G + 0.2 + (i * (G - 0.2)) / 4, bas - 0.8, 0.07);
    trait(ton('#1f1030'), -G, bas - 0.8, 0.1, G, bas - 0.8, 0.1);
    P('#e8623f', [-V - 0.4, haut, -V * 0.7, haut - 1.9, -0.6, top, 0.6, top, V * 0.7, haut - 1.9, V + 0.4, haut]);
    P('#8e382f', [0.8, haut, 0.6, top, V * 0.7, haut - 1.9, V + 0.4, haut]);
    trait(ton('#1a0c28'), 0, top, 0.12, 0, top - 2.4, 0.05);
    P('#1a0c28', [-V - 0.4, haut - 0.2, V + 0.4, haut - 0.2, V + 0.4, haut + 0.2, -V - 0.4, haut + 0.2]);
  });
}
/* ce qu'il fait à l'air : les deux faisceaux, le halo, et l'éblouissement quand il nous regarde */
export function lueurDuPhare(oe, x, z, o) {
  const l = o.allume ?? 1;
  if (l <= 0) return;
  const y = FEU + (o.pied || 0),
    a = azimut(o.t),
    X = oe.X(x, z),
    Y = oe.Y(y, z),
    s = oe.S(z);
  lumiere(() => {
    for (const k of [0, Math.PI]) faisceau(oe, x, y, z, a + k, l * (o.force ?? 1));
    halo('#ffb454', X, Y, 10 * s + 5, 0.5 * l, 6);
    const face = Math.max(0, -Math.sin(a), Math.sin(a)) ** 60;
    halo('#ffd99a', X, Y, (16 * s + 26) * face, 0.55 * l * face, 6);
    eclat('#fff1cf', X, Y, (16 * s + 22) * face, (0.4 * s + 0.5) * face, 0.6 * l * face);
  });
}
/* un voilier au loin ; couche : de combien il penche quand l'eau l'a posé */
export function voilier(oe, x, y, z, o) {
  const s = oe.S(z),
    ton = c => melange(melange(c, '#0a1128', (o.nuit || 0) * 0.6), o.h.ciel[5], borne((z - oe.z) / 900, 0, 0.6));
  placer(oe.X(x, z), oe.Y(y, z), s * (o.taille || 1) * (o.sens || 1 > 0 ? 1 : 1), o.couche || 0, () => {
    poly(ton('#1c0d2c'), [-9, -2.6, 9.4, -3.4, 7, 1.2, 4, 2.6, -5, 2.6, -7.6, 0.8]);
    poly(ton('#3b2146'), [-8.6, -1.6, 8.8, -2.2, 7.8, -0.2, -7.9, 0.1]);
    trait(ton('#1c0d2c'), 0, -2.6, 0.24, 0.3, -17, 0.12);
    trait(ton('#1c0d2c'), 7.4, -3, 0.2, 12, -6, 0.08);
    poly(ton('#6a3d62'), [0.9, -16.2, 7.4, -6, 0.9, -4.6]);
    poly(ton('#4f2c54'), [-0.5, -15.4, -6, -5.4, -0.5, -4.6]);
    if (o.feu) {
      rond('#ffd88a', -5.6, -3.6, 0.42, 0.42, o.feu);
      lumiere(() => halo('#ffb454', -5.6, -3.6, 3, 0.35 * o.feu, 4));
    }
  });
}
