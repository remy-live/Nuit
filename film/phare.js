/* ═════════════ LE PHARE, VU DU LARGE ═════════════
   Il se tient en (x, z), sa roche au ras de l'eau. Tout est en mètres ; la perspective fait le reste. */
import { T, TAU, borne, eclat, halo, lumiere, melange, placer, poly, rond, rvb, trait } from './dessin.js';
export const PHARE = { feu: 33, pied: 0 };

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

/* o : { t, allume 0..1, h (l'heure), nuit 0..1, hublot 0..1, bas : jusqu'où la roche descend sous l'eau } */
export function phare(oe, x, z, o) {
  const s = oe.S(z),
    X = oe.X(x, z),
    Y = oe.Y(0, z),
    n = o.nuit || 0,
    voile = borne((z - oe.z) / 900, 0, 0.55),
    ton = (c, k = 1) => melange(melange(c, '#0a1128', n * 0.62 * k), o.h.ciel[5], voile),
    P = (c, p, a) => poly(ton(c), p, a);
  placer(X, Y, s, 0, () => {
    /* la roche : de grands pans, et la frange noire que la marée découvre */
    const B = o.bas || 3,
      R1 = o.roche || (c => c);
    P(R1('#2a1438'), [-19, B, -17, 0.4, -13.5, 2.2 - 4.4, -9, -3.6, -4, -4.6, 5, -4.8, 9, -3.4, 13, -1.8, 17, 0.2, 20, B]);
    P(R1('#48264e'), [-13.5, -2.2, -9, -3.6, -4, -4.6, -6, -1.4, -10, 0.6, -17, 0.4]);
    P(R1('#5c3358'), [-4, -4.6, 5, -4.8, 3, -1.6, -6, -1.4]);
    P(R1('#1b0c2a'), [5, -4.8, 9, -3.4, 13, -1.8, 17, 0.2, 20, B, 6, B, 3, -1.6]);
    /* le soubassement de granit, où est sa chambre */
    P('#7c5a72', [-6.4, -2.6, -5.8, -9, 5.8, -9, 6.4, -2.6]);
    P('#5a3e5c', [1.6, -9, 5.8, -9, 6.4, -2.6, 1.9, -2.6]);
    P('#93708a', [-6, -7.6, -5.8, -9, 5.8, -9, 5.95, -7.6]);
    if (s > 1.4)
      for (let i = 0; i < 4; i++) {
        const y = -3.9 - i * 1.25;
        trait(ton('#4d3450'), -6.2, y, 0.05, 6.2, y, 0.05);
        for (let k = 0; k < 6; k++) {
          const u = -5.4 + k * 2 + (i % 2) * 0.9;
          if (Math.abs(u - 0.2) > 1.5 && u < 5.8) trait(ton('#4d3450'), u, y, 0.05, u, y + 1.2, 0.05);
        }
      }
    /* le hublot, au ras de la marée haute */
    rond(ton('#3a2436'), -0.2, -5.2, 1.25);
    rond(melange(ton('#8a5a34'), '#ffb765', (o.hublot ?? 1) * 0.5), -0.2, -5.2, 1.02);
    rond(melange('#1b2a3c', '#ff9d55', o.hublot ?? 1), -0.2, -5.2, 0.8);
    rond(melange('#1b2a3c', '#ffc97e', o.hublot ?? 1), -0.35, -5.05, 0.45, 0.45, 0.8);
    trait(ton('#4a2e30'), -0.2, -6, 0.08, -0.2, -4.4, 0.08);
    trait(ton('#4a2e30'), -1, -5.2, 0.08, 0.6, -5.2, 0.08);
    /* la tour : des anneaux orange et crème, le jour d'un côté, l'ombre de l'autre */
    const g = y => -(4.7 - ((-y - 9) / 21) * 1.7),
      A = ['#ff7a4c', '#ffe2c2', '#ff7a4c', '#ffe2c2', '#ff7a4c'],
      O = ['#a84636', '#b98a88', '#a84636', '#b98a88', '#a84636'];
    for (let i = 0; i < 5; i++) {
      const y0 = -9 - i * 4.2,
        y1 = y0 - 4.2;
      P(A[i], [g(y0), y0, g(y1), y1, 0.9, y1, 1.1, y0]);
      P(melange(A[i], O[i], 0.5), [0.4, y0, 0.3, y1, 1.3, y1, 1.5, y0]);
      P(O[i], [1.5, y0, 1.3, y1, -g(y1), y1, -g(y0), y0]);
    }
    for (const y of [-15, -22.5]) {
      P('#2a1438', [-1.9, y + 1.1, -1.9, y - 0.9, -0.7, y - 0.9, -0.7, y + 1.1]);
      P(melange('#33203f', '#ff9d55', 0.25), [-1.65, y + 0.9, -1.65, y - 0.65, -0.95, y - 0.65, -0.95, y + 0.9]);
    }
    /* la galerie et sa balustrade */
    P('#1f1030', [-4.3, -30, 4.3, -30, 3.6, -31, -3.6, -31]);
    P('#3a2246', [-4.3, -30, -3.6, -31, 0.6, -31, 0.6, -30]);
    for (let i = 0; i <= 8; i++) trait(ton('#1f1030'), -4 + i, -31, 0.07, -4 + i, -32.3, 0.07);
    trait(ton('#1f1030'), -4.1, -32.3, 0.1, 4.1, -32.3, 0.1);
    /* la lanterne : le verre, la lumière dedans, les montants */
    P('#4a2c56', [-2.3, -31, 2.3, -31, 2.3, -35.2, -2.3, -35.2]);
    const l = o.allume ?? 1;
    if (l > 0) {
      poly('#ffb454', [-2.2, -31.2, 2.2, -31.2, 2.2, -35, -2.2, -35], 0.55 * l);
      rond('#ffe6a6', 0, -33, 1.5, 1.7, l);
      rond('#fffbe8', 0, -33, 0.8, 0.95, l);
    }
    for (const u of [-2.3, -1.1, 1.1, 2.3]) trait(ton('#1a0c28'), u, -31, 0.11, u, -35.2, 0.11);
    P('#e8623f', [-2.9, -35.1, -1.8, -37.3, -0.5, -38.1, 0.5, -38.1, 1.8, -37.3, 2.9, -35.1]);
    P('#8e382f', [0.6, -35.1, 0.5, -38.1, 1.8, -37.3, 2.9, -35.1]);
    trait(ton('#1a0c28'), 0, -38, 0.12, 0, -40.4, 0.05);
    P('#1a0c28', [-3, -35.3, 3, -35.3, 3, -34.9, -3, -34.9]);
  });
}
/* ce qu'il fait à l'air : les deux faisceaux, le halo, et l'éblouissement quand il nous regarde */
export function lueurDuPhare(oe, x, z, o) {
  const l = o.allume ?? 1;
  if (l <= 0) return;
  const y = PHARE.feu,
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
