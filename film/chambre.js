/* ═════════════ SA CHAMBRE ═════════════
   Une ancienne citerne, dans le pied du phare. Une vitre ronde au fond de deux mètres de granit, au ras de la marée haute.
   Repère : 320 de large, 200 de haut ; le sol est à 170. Le tableau décide où l'on regarde. */
import { HEURES } from './ciel.js';
import {
  T,
  TAU,
  borne,
  dans,
  dansLOmbre,
  eclat,
  entre,
  halo,
  hasard,
  lumiere,
  melange,
  poly,
  rect,
  rond,
  trait,
} from './dessin.js';
import { MODELE, teteSeule } from './doriane.js';
import { anneau, bottes, cire, echelle, etoffe, lanterne, ligne, poele, poisson, poser } from './objets.js';
export const HUBLOT = { x: 178, y: 70, r: 25, tunnel: 46 };
export const DEHORS = { soir: HEURES.soir, brune: HEURES.brune, nuit: HEURES.nuit };

/* ce qu'on voit par la vitre. eau : à quelle hauteur est la mer dans le verre (de -25, tout en bas, à 25, tout en haut) */
export function parLaVitre(o) {
  const { x, y, r } = HUBLOT,
    { t, h, eau } = o,
    hz = y - 1.5,
    E = y - eau;
  /* le ciel, l'horizon */
  for (let i = 0; i < 8; i++) {
    const a = hz - 30 * Math.pow(1 - i / 8, 1.3);
    poly(h.ciel[i], [
      x - 32,
      a + Math.sin(i * 2) * 0.8,
      x,
      a - 0.6,
      x + 32,
      a + Math.sin(i * 3) * 0.8,
      x + 32,
      hz + 1,
      x - 32,
      hz + 1,
    ]);
  }
  if (o.etoiles)
    for (let i = 0; i < 26; i++) {
      const u = x - 26 + hasard(i, 31) * 52,
        v = y - 26 + hasard(i, 32) * 20;
      rond(
        '#fff2dc',
        u,
        v,
        0.16 + hasard(i, 33) * 0.2,
        undefined,
        o.etoiles * (0.5 + 0.5 * Math.sin(t * (1 + hasard(i, 34)) + i)),
        6,
      );
    }
  /* plus loin que la vitre : la mer jusqu'à l'horizon ; ou bien, quand elle est partie, ce qu'elle cachait */
  const bande = (c, y0, H) => {
      const p = [x - 32, y + 32];
      for (let i = 0; i <= 12; i++) p.push(x - 32 + (i / 12) * 64, y0 + H(i / 12));
      poly(c, [...p, x + 32, y + 32]);
    },
    bateau = (u, v, a) =>
      poser(x + u, y + v, 0.23, a, () => {
        poly(h.creux, [-26, -8, 27, -11, 20, 4, 12, 8, -15, 8, -22, 2]);
        poly(melange(h.creux, h.relief, 0.5), [-24, -4, 25, -6, 22, 0, -22, 1]);
        trait(h.creux, 0, -6, 0.9, 0, -44, 0.6);
        poly(melange(h.creux, h.relief, 0.7), [2, -42, 20, -18, 2, -14]);
        poly(melange(h.creux, h.relief, 0.55), [-2, -38, -15, -16, -2, -13]);
      });
  if (o.sec) {
    const F = k => melange(h.relief, h.loin, k),
      sol = (c, L) =>
        poly(c, [x - 32, y + 32, ...L.flatMap((v, k) => [x - 32 + (k / (L.length - 1)) * 64, y + v]), x + 32, y + 32]);
    sol(F(0.5), [0, -2.1, -0.7, -3.1, -0.9, -1.9, -2.4]);
    bateau(11.5, 4.6, -0.4);
    sol(F(0.16), [5, 2.4, 6, 3.6, 6.4, 5.2, 3]);
    sol(melange(h.relief, h.creux, 0.3), [12, 9.2, 11, 13, 9.6, 10.6, 12]);
    /* les flaques qu'elle a laissées */
    for (const [u, v, l] of [
      [-9, 8, 5],
      [-3, 15, 7],
      [16, 17.4, 4],
      [-19, 13.4, 3],
    ]) {
      eclat(h.loin, x + u, y + v, l, 0.55, 0.9);
      eclat(h.eclat, x + u - 0.6, y + v - 0.1, l * 0.45, 0.13, 0.5 + 0.2 * Math.sin(t * 0.8 + u));
    }
  } else {
    /* plus la mer est basse, plus on la voit de haut : les rangs de houle s'écartent, et le bateau descend avec elle */
    const bas = borne(-eau / 29, 0, 1);
    bande(melange(h.loin, h.pres, 0.2), hz, () => 0);
    for (let k = 1; k < 6; k++)
      bande(
        melange(h.loin, h.pres, 0.2 + k * 0.16),
        hz + k ** 1.5 * entre(0.9, 2.5, bas),
        u => Math.sin(u * (9 - k) + t * (0.5 + k * 0.06) + k * 2) * 0.13 * k * entre(0.4, 1, bas),
      );
    for (let i = 0; i < 14; i++) {
      const p = hasard(i, 52) ** 1.6;
      eclat(
        h.eclat,
        x - 26 + hasard(i, 51) * 52 + Math.sin(t * 0.2 + i),
        hz + 0.7 + p * entre(7, 24, bas),
        1 + p * 3 + hasard(i, 53),
        0.12 + p * 0.14,
        0.3 + 0.28 * Math.sin(t * 0.9 + i * 2),
      );
    }
    bateau(11.5, entre(-0.4, 2.2, bas) + Math.sin(t * 0.8) * 0.12, Math.sin(t * 0.7) * 0.05);
  }
  /* la mer contre le verre : on voit dessous et dessus */
  if (eau > -r - 2) {
    const v = (u, k) => Math.sin(u * 0.16 * k + t * 1.1) * 0.7 + Math.sin(u * 0.37 * k - t * 1.7) * 0.35,
      l = [];
    for (let i = 0; i <= 14; i++) {
      const u = -30 + (i / 14) * 60;
      l.push([x + u, E + v(u, 1)]);
    }
    const N = o.nuitEau || 0,
      couche = (c, d) =>
        poly(melange(c, '#0a2038', N * 0.7), [
          ...l.flatMap(([u, w]) => [u, w + d + (d ? Math.sin(u * 0.2 + d) * 0.6 : 0)]),
          x + 32,
          y + 60,
          x - 32,
          y + 60,
        ]);
    /* la mer du soir : le même bleu sombre que dehors, à peine plus claire sous sa peau */
    couche('#93b3b4', 0);
    couche('#3f7480', 0.7);
    couche('#346475', 6);
    couche('#2a5367', 13);
    couche('#224459', 21);
    couche('#1b384d', 30);
    lumiere(() => {
      for (let i = 0; i < 4; i++) {
        const u = x - 22 + i * 13 + Math.sin(t * 0.3 + i) * 3,
          q = 3 + hasard(i, 40) * 4;
        poly(
          '#8fb9ba',
          [u, E + 1, u + q, E + 1, u + q - 12, E + 46, u - 16, E + 46],
          (0.1 + 0.05 * Math.sin(t * 0.8 + i * 2)) * (1 - N),
        );
      }
    });
    dans([x - 32, E + 2, x + 32, E + 2, x + 32, y + 40, x - 32, y + 40], () => {
      /* les algues tiennent debout parce qu'il y a de l'eau : de longs rubans, de la couleur de l'eau profonde, un bord au clair */
      for (const [a, g, s, l] of [
        [-20, 24, 1, 2],
        [-15, 16, -1, 1.6],
        [-11, 10, 1, 1.3],
        [21, 15, 1, 1.7],
        [16, 26, -1, 2.1],
        [11.5, 13, 1, 1.4],
      ]) {
        const n = 7,
          axe = q => x + a + Math.sin(q * 3.1 + a + t * 0.7) * 2.6 * q * s,
          rang = (k0, k1) => {
            const p = [];
            for (let i = 0; i <= n; i++)
              p.push(axe(i / n) + k0 * l * Math.sin(Math.PI * (0.22 + (0.78 * i) / n)), y + 27 - (g * i) / n);
            for (let i = n; i >= 0; i--)
              p.push(axe(i / n) + k1 * l * Math.sin(Math.PI * (0.22 + (0.78 * i) / n)), y + 27 - (g * i) / n);
            return p;
          };
        poly(melange('#1a3f55', '#0a2038', N * 0.6), rang(-1, 1));
        poly(melange('#2c5c6c', '#0a2038', N * 0.6), rang(-1, -0.15));
      }
      for (const [p, u, w, s, sens] of o.poissons || []) poisson(x + u, y + w + Math.sin(t * 0.8 + p) * 0.8, s, sens, t + p, N);
    });
  }
}

/* la vitre dans son tunnel de pierre. clair : la lumière qui entre, de 0 à 1 ; teinteEau : sa couleur */
export function hublot(o) {
  const { x, y, r, tunnel } = HUBLOT,
    { clair, jour } = o,
    cy = y + 4.5;
  /* l'arc de granit, sur son lit de mortier */
  rond('#0a2233', x, cy, tunnel + 19.6);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU,
      b = ((i + 1) / 22) * TAU - 0.02,
      q = melange('#1a4353', '#3f8389', (0.5 - 0.5 * Math.sin(a + 0.6)) * 0.75 + hasard(i, 60) * 0.18),
      p = [];
    for (let k = 0; k <= 3; k++)
      p.push(x + Math.cos(entre(a, b, k / 3)) * (tunnel + 7), cy + Math.sin(entre(a, b, k / 3)) * (tunnel + 7));
    for (let k = 3; k >= 0; k--)
      p.push(x + Math.cos(entre(a, b, k / 3)) * (tunnel + 19), cy + Math.sin(entre(a, b, k / 3)) * (tunnel + 19));
    poly(q, p);
  }
  rond('#071826', x, cy, tunnel + 7.6);
  /* deux mètres de pierre : trois assises, éclairées par ce qui entre */
  const K = [tunnel + 7, 41.5, 34, r + 2.6];
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 20; i++) {
      const c = k % 2 ? 0.157 : 0,
        a = (i / 20) * TAU + c + 0.011,
        b = ((i + 1) / 20) * TAU + c - 0.011,
        m = (a + b) / 2,
        l = Math.max(0, Math.sin(m) * 0.75 + 0.25 + Math.cos(m + 0.6) * 0.15) * (0.92 + hasard(i, k + 70) * 0.16),
        q = melange(
          melange('#0c2636', jour, l * (0.5 + k * 0.17) * clair),
          '#ffb27a',
          Math.max(0, Math.sin(m) * 0.5 - 0.1) * (k === 2 ? 0.45 : 0.14) * (o.chaud || 0),
        ),
        y0 = cy - k * 1.5,
        y1 = cy - (k + 1) * 1.5,
        p = [];
      for (let e = 0; e <= 3; e++) p.push(x + Math.cos(entre(a, b, e / 3)) * K[k], y0 + Math.sin(entre(a, b, e / 3)) * K[k]);
      for (let e = 3; e >= 0; e--)
        p.push(x + Math.cos(entre(a, b, e / 3)) * (K[k + 1] + 0.4), y1 + Math.sin(entre(a, b, e / 3)) * (K[k + 1] + 0.4));
      poly(q, p);
    }
  rond('#071826', x, y, r + 3);
  const verre = [];
  for (let i = 0; i < 96; i++) verre.push(x + Math.cos((i / 96) * TAU) * r, y + Math.sin((i / 96) * TAU) * r);
  dans(verre, () => {
    dansLOmbre(0, () => parLaVitre(o)); /* dehors, c'est une autre lumière */
    o.reflet?.(); /* ce que le verre renvoie de la chambre */
    /* un reflet du dedans, à peine */
    lumiere(() => poly('#ffb46a', [x - 19, y - 14, x - 12, y - 20, x - 5, y + 20, x - 13, y + 18], 0.05));
  });
  /* la croix de bronze, l'anneau, ses boulons */
  const br = (a, b) => k => melange(a, b, k);
  for (const [u, v, w, H] of [
    [x - 1.5, y - r, 3, r * 2],
    [x - r, y - 1.5, r * 2, 3],
  ]) {
    rect(br('#4d3a22', '#8c6530')(0), u, v, w, H);
    rect(br('#4d3a22', '#d9a04a')(0.9), u, v, H > w ? 1.05 : w, H > w ? H : 1.05);
  }
  rond('#8c6530', x, y, 3.7);
  rond('#ffd272', x - 0.4, y - 0.4, 2.1);
  anneau(a => br('#4d3a22', '#d9a04a')(Math.max(0, Math.sin(a - 2.3) * 0.5 + 0.5) ** 1.5), x, y, r - 0.8, r + 3.2, 96);
  anneau('#ffd98c', x, y, r + 2.6, r + 3.2, 96, 0, 1, 0.35);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + 0.196;
    rond('#2a2118', x + Math.cos(a) * (r + 1.3), y + Math.sin(a) * (r + 1.3), 0.95, 0.95, 1, 6);
    rond('#ffd272', x + Math.cos(a) * (r + 1.3) - 0.2, y + Math.sin(a) * (r + 1.3) - 0.25, 0.55, 0.55, 1, 6);
  }
}

/* les murs, la voûte, le sol, l'échelle : ce qui ne bouge pas */
export function murs(o) {
  const { x } = HUBLOT,
    cy = HUBLOT.y + 4.5,
    P = (c, p, a) => poly(c, p, a);
  P('#0c2636', [-90, -40, 410, -40, 410, 240, -90, 240]);
  for (let j = -2; j < 9; j++) {
    const y = -4 + j * 19;
    let u = -120 - (Math.abs(j) % 2) * 16,
      i = 0;
    while (u < 410) {
      const w = 26 + hasard(i, j + 100) * 16,
        d = Math.hypot(u + w / 2 - x, y + 9 - cy),
        k = borne((d - 40) / 190, 0, 1),
        c = melange(melange('#2f6c78', '#28596b', hasard(i, j + 200)), '#0a1f2e', k);
      P(c, [u, y, u + w - 1.2, y + hasard(i, j + 1), u + w - 1.4, y + 17.6, u + 0.5, y + 18 - hasard(i, j + 2)]);
      if (hasard(i, j + 300) < 0.5)
        P(melange(c, '#7fc4bd', 0.16 * (1 - k)), [u + 1, y + 1, u + w - 3, y + 1.2, u + w - 5, y + 3, u + 2, y + 2.8]);
      u += w;
      i++;
    }
  }
  /* l'ancienne citerne : la pierre a gardé la marque de l'eau */
  P('#0b2233', [-90, 108, 410, 108, 410, 109.2, -90, 109.2], 0.55);
  P('#061722', [-90, 109, 410, 109, 410, 172, -90, 172], 0.16);
  /* la voûte */
  P('#04101c', [-90, -60, 410, -60, 410, 70, 372, 44, 330, 26, 290, 14, 240, 5, 178, 2, 116, 5, 60, 14, 0, 30, -44, 50, -90, 78]);
  /* le sol */
  P('#0b2030', [-90, 170, 410, 170, 410, 250, -90, 250]);
  for (let i = -4; i < 17; i++) {
    const a = -40 + i * 34,
      b = -140 + i * 50;
    P(i % 2 ? '#123345' : '#0f2c3e', [a, 170, a + 33, 170, b + 82, 220, b + 33 - 50, 220]);
  }
}
/* le volet de fer, qu'on rabat les jours de tempête */
export function volet(o) {
  /* le volet de la vitre, rond comme elle, ouvert à plat contre le mur */
  const x = 268,
    y = 72,
    r = 22;
  for (const v of [-9, 9]) {
    poly('#071826', [240, y + v - 2, 254, y + v - 2, 254, y + v + 2, 240, y + v + 2]);
    poly('#2c4754', [240, y + v - 1.4, 254, y + v - 1.4, 254, y + v + 0.4, 240, y + v + 0.4]);
    rond('#6f9a93', 243, y + v - 0.5, 0.8, 0.8, 1, 6);
  }
  rond('#0b1c2a', x + 1, y + 1.6, r);
  rond('#2c4754', x, y, r);
  rond('#1d3542', x, y, r - 4);
  anneau(a => melange('#1d3542', '#6f9a93', Math.max(0, Math.sin(a - 2.3) * 0.5 + 0.5)), x, y, r - 2, r, 64);
  for (const a of [Math.PI / 4, -Math.PI / 4]) {
    const c = Math.cos(a) * (r - 4.2),
      q = Math.sin(a) * (r - 4.2);
    trait('#2c4754', x - c, y - q, 1.9, x + c, y + q, 1.9);
    trait('#6f9a93', x - c, y - q - 1.1, 0.4, x + c, y + q - 1.1, 0.4);
  }
  rond('#8c6530', x, y, 5);
  rond('#d9a04a', x - 0.4, y - 0.5, 3.2);
  for (let i = 0; i < 14; i++)
    rond(
      '#6f9a93',
      x + Math.cos((i / 14) * TAU + 0.2) * (r - 2.9),
      y + Math.sin((i / 14) * TAU + 0.2) * (r - 2.9),
      0.8,
      0.8,
      1,
      6,
    );
}
const COUVERTURE = ['#a3403a', '#b84a3b', '#cc563f', '#e06545', '#f0774b', '#ff8a55', '#ff9b63', '#ffb27c'];
const OURLET = ['#e8b98e', '#f3c698', '#ffd6a8', '#ffe2bd'];
/* elle dort sur le côté, tournée vers nous, les genoux un peu repliés. On voit son visage, une main, sa natte ; la couverture dit le reste :
   l'épaule, le creux de la taille, la hanche, les genoux qui viennent vers nous, les pieds. */
function dormeuse(o) {
  const { x0, haut } = LIT,
    b = (o.souffle || 0) * 0.55,
    P = (c, ...p) => {
      const q = [];
      for (let i = 0; i < p.length; i += 2) q.push(x0 + p[i], haut + p[i + 1]);
      poly(c, q);
    };
  /* le creux de l'oreiller, puis sa tête, celle des gros plans */
  P('#b9d3cc', 6, -5, 14, -8.4, 27, -7, 31, -1, 8, -1);
  /* sa natte passe sous la nuque, glisse de l'oreiller et pend au bord du lit */
  const w = Math.sin(o.t * 0.8) * 0.35;
  MODELE.tresse(
    T.g,
    [
      [x0 + 21, haut - 4.4],
      [x0 + 22.4, haut - 0.4],
      [x0 + 23.2, haut + 4.6],
      [x0 + 23.1 + w * 0.5, haut + 10],
      [x0 + 22.7 + w, haut + 15.4],
    ],
    2.2,
    1.5,
    5,
  );
  teteSeule(x0 + 19.4, haut - 8.6, 0.134, -1.46, { tete: 0.26, corps: 0.1, lever: 0.05, yeux: 0 });
  /* la chemise, à l'épaule */
  P('#2f6688', 27, -2, 28.4, -12.4 - b * 0.6, 34, -17.6 - b, 42, -17 - b, 42, 0, 29, 0);
  P('#4488aa', 28.4, -12.4 - b * 0.6, 34, -17.6 - b, 39, -17.4 - b, 36, -8, 31, -4);
  P('#9cc7d3', 26.4, -3.4, 27.4, -11.6 - b * 0.4, 30, -14 - b * 0.6, 31.6, -8, 30, -2);
  /* la couverture, posée sur elle : l'épaule, la taille, la hanche, les genoux qui viennent vers nous, les pieds */
  const G = (u, v, a, b, l, h, z) => z * Math.exp(-(((u - a) / l) ** 2) - ((v - b) / h) ** 2),
    dessus = ligne([
      [0, -15.4 - b],
      [0.07, -18.7 - b],
      [0.17, -17.2 - b],
      [0.28, -13.7 - b * 0.7],
      [0.37, -13.9 - b * 0.4],
      [0.48, -17.5],
      [0.59, -16],
      [0.72, -11.6],
      [0.84, -8.2],
      [0.94, -7],
      [1, -1],
    ]);
  etoffe({
    x0: x0 + 33,
    x1: x0 + 104,
    haut: u => haut + dessus(u),
    bas: () => haut + 0.5,
    cols: 15,
    rangs: 4,
    tons: COUVERTURE,
    cle: 1,
    relief: (u, v) =>
      6.5 * Math.sqrt(Math.max(0.05, 1 - (v * 1.35 - 0.62) ** 2)) +
      G(u, v, 0.1, 0.45, 0.13, 0.5, 5) +
      G(u, v, 0.5, 0.35, 0.16, 0.4, 5) +
      G(u, v, 0.66, 0.72, 0.13, 0.3, 9) +
      G(u, v, 0.94, 0.5, 0.07, 0.5, 4) +
      Math.sin(u * 17 - v * 6) * 0.55,
  });
  /* le drap, rabattu sous le menton */
  P(
    '#fff0d8',
    30.6,
    -10.6 - b * 0.6,
    33,
    -16.2 - b,
    38.6,
    -19.2 - b,
    39.6,
    -16.6 - b,
    36.4,
    -12.4 - b,
    35.4,
    -3.4,
    36.6,
    0.4,
    31.6,
    0.4,
  );
  P('#cfc4b4', 31.6, 0.4, 31.2, -5, 33.6, -4.2, 36.6, 0.4);
  /* une main sort de la couverture, ouverte sur l'oreiller, tout près de sa bouche */
  P('#4488aa', 34.6, -0.2, 34, -5.2, 30, -5, 29.6, -0.6);
  P('#9cc7d3', 31, -0.3, 30.7, -5.3, 28.9, -5.1, 29, -0.7);
  P(
    '#eebb99',
    29.2,
    -1,
    29,
    -4.7,
    26.6,
    -5.6,
    23.6,
    -5.4,
    22.8,
    -4.5,
    24.8,
    -4,
    22.2,
    -3.6,
    21.9,
    -2.7,
    24.4,
    -2.5,
    22.6,
    -1.8,
    23,
    -1,
    26.4,
    -0.7,
  );
  P('#cb9077', 29.2, -1, 29.1, -2.6, 26, -1.9, 23, -1, 26.4, -0.7);
}
/* le lit, dans l'axe de la vitre, à sa taille */
export const LIT = { x0: 124, x1: 233, haut: 141 };
export function lit(o) {
  const Q = ['#0b1a28', '#1f3a48', '#3a6168', '#6f9a93'],
    P = (c, p, a) => poly(c, p, a),
    { x0, x1, haut } = LIT,
    b = o.souffle || 0;
  /* le coffre, ses tiroirs, la tête et le pied */
  P(Q[1], [x0, 150, x1, 150, x1, 170, x0, 170]);
  P(Q[2], [x0 - 2, 147, x1 + 2, 147, x1 + 2, 151, x0 - 2, 151]);
  P(Q[3], [x0 - 2, 147, x1 + 2, 147, x1 + 2, 148.2, x0 - 2, 148.2]);
  for (let i = 0; i < 3; i++) {
    const x = x0 + 4 + i * 34.6;
    P(Q[0], [x, 154, x + 31.6, 154, x + 31.6, 167, x, 167]);
    P(Q[1], [x + 1, 155, x + 30.6, 155, x + 30.6, 166, x + 1, 166]);
    P('#d9a04a', [x + 12.6, 159, x + 19, 159, x + 19, 160.3, x + 12.6, 160.3]);
  }
  P(Q[0], [x0, 170, x1, 170, x1, 172, x0, 172]);
  P(Q[1], [x0 - 6, 170, x0 + 1, 170, x0 + 1, 128, x0 - 2, 125, x0 - 6, 128]);
  P(Q[2], [x0 - 6, 170, x0 - 4, 170, x0 - 4, 127, x0 - 6, 128]);
  P(Q[1], [x1 - 1, 170, x1 + 6, 170, x1 + 6, 134, x1 + 2, 131, x1 - 1, 134]);
  P('#cfe6da', [x0 + 2, haut, x1 - 1, haut, x1 - 1, 147, x0 + 2, 147]);
  P('#7fa9a6', [x0 + 2, 144.5, x1 - 1, 144.5, x1 - 1, 147, x0 + 2, 147]);
  /* l'oreiller */
  P('#e8f6e8', [
    x0 + 2,
    haut + 0.6,
    x0 + 2.2,
    haut - 7,
    x0 + 6,
    haut - 11,
    x0 + 20,
    haut - 8.6,
    x0 + 33,
    haut - 2,
    x0 + 34,
    haut + 0.6,
  ]);
  P('#94bdb6', [x0 + 2, haut + 0.6, x0 + 31, haut + 0.6, x0 + 25, 137.6, x0 + 9, 139]);
  if (o.sansElle) {
    /* la couverture, repoussée */
    const tas = ligne([
      [0, -0.4],
      [0.1, -3.6],
      [0.27, -5.6],
      [0.45, -3.2],
      [0.62, -8],
      [0.8, -6.4],
      [0.93, -3],
      [1, -0.2],
    ]);
    etoffe({
      x0: x0 + 40,
      x1: x0 + 104,
      haut: u => haut + tas(u),
      bas: () => haut + 0.6,
      cols: 17,
      rangs: 4,
      tons: COUVERTURE,
      cle: 8,
      relief: (u, v) =>
        5 * Math.sin(Math.min(1, v * 1.2 + 0.2) * 2.4) + Math.sin(u * 26 + v * 4) * 1.1 + Math.sin(u * 11 - v * 7) * 1.3,
    });
  } else {
    dormeuse(o);
  }
  /* la couverture a glissé : un pan tombe du matelas, avec ses plis et son ourlet */
  const bas = u => 159.4 + Math.sin(u * 11 + 0.6) * 0.9 + Math.sin(u * 23) * 0.35,
    pan = (haut, bas, rangs, tons, cle) =>
      etoffe({
        x0: x0 + 59.4,
        x1: x0 + 88.4,
        haut,
        bas,
        cols: 13,
        rangs,
        tons,
        cle,
        grain: 0.22,
        soleil: [-0.45, -0.3, 0.8],
        relief: (u, v) => Math.sin(u * 21 + v * 0.7) * (0.25 + v * 0.75) + Math.sin(u * 8 + 1) * 0.8,
      });
  pan(
    u => haut - 2.2 - Math.sin(u * Math.PI) * 1.6,
    u => bas(u) - 3,
    4,
    COUVERTURE,
    3,
  );
  pan(
    u => bas(u) - 3.1,
    u => bas(u) - 1.7,
    1,
    OURLET,
    4,
  );
  pan(u => bas(u) - 1.8, bas, 1, COUVERTURE, 5);
}
/* toute la chambre. o :
   t · h : l'heure dehors · eau : la hauteur de la mer dans la vitre · lampe : la lumière qui tombe de la trappe
   clair : ce qui entre par la vitre, jour : de quelle couleur · nuit : ce que la pièce perd de lumière · braise */
export function chambre(o) {
  dansLOmbre(o.nuit || 0, () => peindreChambre(o));
}
export function peindreChambre(o) {
  const { x, y } = HUBLOT,
    { t } = o,
    P = (c, p, a) => poly(c, p, a);
  murs(o);
  hublot(o);
  volet(o);
  /* sur le sol et sur la voûte, l'eau qui danse */
  const E = o.reflets || 0;
  if (E > 0)
    lumiere(() => {
      poly(o.jour, [116, 171, 214, 171, 240, 196, 80, 196], 0.13 * E);
      for (let i = 0; i < 26; i++) {
        const sol = i < 14,
          u = sol ? 92 + hasard(i, 80) * 140 : i % 2 ? 40 + hasard(i, 81) * 80 : 236 + hasard(i, 82) * 70,
          v = sol ? 174 + hasard(i, 83) * 20 : 18 + hasard(i, 84) * 50,
          l = (sol ? 9 : 6) + hasard(i, 85) * 9,
          q = Math.sin(t * (0.7 + hasard(i, 86) * 0.7) + i * 1.7);
        eclat('#9cc4c4', u + Math.sin(t * 0.5 + i) * 3, v, l * (0.7 + 0.3 * q), 0.9 + 0.3 * q, (0.17 + 0.13 * q) * E);
      }
    });
  /* la lumière qui entre par la vitre */
  lumiere(() => {
    const k = o.clair;
    poly(o.jour, [160, y + 2, 198, y + 2, 240, 194, 92, 194], 0.12 * k);
    poly(o.jour, [162, y + 4, 175, y + 4, 150 + Math.sin(t * 0.4) * 3, 194, 112, 194], 0.08 * k);
    poly(o.jour, [184, y + 4, 196, y + 4, 222, 194, 186 + Math.sin(t * 0.33) * 3, 194], 0.08 * k);
  });
  lit(o);
  /* l'échelle, la trappe ouverte sur la lampe */
  P('#071420', [22, -40, 66, -40, 62, 17, 26, 18]);
  const l = o.lampe || 0;
  if (l > 0) {
    dansLOmbre(0, () => poly('#ffd98a', [22, -40, 66, -40, 62, 17, 26, 18], Math.min(1, l)));
    lumiere(() => {
      poly('#ffae5a', [26, 17, 62, 17, 80, 176, 8, 176], 0.2 * l);
      poly('#ffc87a', [32, 17, 56, 17, 63, 176, 25, 176], 0.18 * l);
    });
  }
  echelle(35, 52, -40, 171, melange('#7a5a48', '#e2a066', 0.4 + l * 0.6), '#5c4430');
  /* le poêle, le ciré, les bottes, la table */
  poele(
    296,
    171,
    0.9,
    ['#071826', '#16364a', '#3a6168'].map(c => c),
    t,
    { tuyau: -240, braise: o.braise ?? 1 },
  );
  lumiere(() => {
    const f = (o.braise ?? 1) * (0.9 + 0.1 * Math.sin(t * 7.3) * Math.sin(t * 3.1));
    poly('#ff7a3d', [276, 172, 316, 172, 334, 190, 254, 190], 0.26 * f);
    halo('#ff8a45', 296, 156, 46, 0.3 * f, 5);
  });
  trait('#d9a04a', 66, 84, 0.8, 84, 84, 0.8);
  if (!o.sansCire) cire(75, 91, 0.84, Math.sin(t * 0.5) * 0.006);
  if (!o.sansBottes) bottes(68, 172, 0.86);
  P('#5c4430', [2, 171, 26, 171, 26, 155, 2, 155]);
  P('#8c6530', [1, 155, 27, 155, 27, 152.5, 1, 152.5]);
  for (const v of [160, 165.5]) P('#33261f', [2, v, 26, v, 26, v + 0.7, 2, v + 0.7]);
  if (!o.sansLanterne) lanterne(11, 152.5, 0.8, o.lanterne || 0);
  /* le bâton, tombé du tas de bois */
  if (!o.sansBaton) {
    trait('#3a2620', 246, 169.4, 1.5, 268, 168.6, 1.2);
    trait('#a9714a', 246.4, 168.7, 1, 267.6, 167.9, 0.8);
  }
  P('#fff0d8', [17, 152.4, 24, 152.4, 24, 150.8, 17, 150.8]);
  /* la boîte d'allumettes */
  if (!o.sansBoite) P('#c4503f', [17, 150.8, 23, 150.8, 23, 149.3, 17, 149.3]);
  /* la poussière dans la lumière */
  lumiere(() => {
    for (let i = 0; i < 34; i++) {
      const haut = i % 3 === 0,
        u = haut ? 22 + hasard(i, 90) * 44 : 110 + hasard(i, 91) * 110,
        w = haut ? 20 : 80,
        v = w + ((((hasard(i, 92) * 150 - t * (0.8 + hasard(i, 93) * 1.4)) % 150) + 150) % 150) * (haut ? 1 : 0.7),
        a = haut ? l : o.clair;
      rond(
        haut ? '#ffe0a8' : '#c8f4e6',
        u + Math.sin(t * 0.3 + i) * 4,
        v,
        0.22 + hasard(i, 94) * 0.24,
        undefined,
        a * (0.22 + 0.2 * Math.sin(t * 0.8 + i * 2)),
        6,
      );
    }
  });
}
