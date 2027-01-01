/* ═════════════ LE PHARE, EN COUPE ═════════════
   De bas en haut : sa chambre, la même que dans le film, dessinée deux fois plus petit ; l'entrée ; la cage, trois échelles et deux paliers ; la lanterne. Les murs sont ceux du plan (monde/plan.js) : le phare a la même taille du dedans et du dehors.
   Tout est peint en plein jour. La nuit vient après, d'un seul coup : une carte de lumière qu'on multiplie. Une flamme ne pose donc pas un voile, elle rend aux choses leur couleur. */
import { HEURES } from '../film/ciel.js';
import { HUBLOT, chambre } from '../film/chambre.js';
import {
  T,
  TAU,
  aPart,
  borne,
  dans,
  entre,
  halo,
  hasard,
  lumiere,
  melange,
  placer,
  poly,
  rect,
  rond,
  teinte,
  trait,
} from '../film/dessin.js';
import { anneau, echelle } from '../film/objets.js';
import { DE_LOIN, optique } from '../film/tableaux/4-lampe.js';
import { camera, dansLImage, devantElle, epave, horizon } from '../monde/paysage.js';
import { phare } from '../film/phare.js';
import { AXE, K, PHARE, PLAN, PORTE, X0, Y0, demiPhare } from '../monde/plan.js';
import { creux, montagneDePres } from '../monde/roche.js';
import { viser } from '../monde/vue.js';

/* où sont les choses. Un étage : ses murs, son plafond, son sol */
export const CHAMBRE = { x: 40, y: 115, s: 0.5 }; // du repère du film à celui du jeu
export const enJeu = (x, y) => [CHAMBRE.x + x * CHAMBRE.s, CHAMBRE.y + y * CHAMBRE.s];
const SOL = Y0 + PHARE.tour[2] * K, // le plancher de la lanterne
  PALIERS = [14, -134, -282, SOL],
  mur = y => demiPhare((y - Y0) / K) * K; // la demi-largeur du phare, dehors
const cage = i => {
  const [y1, y0] = PALIERS.slice(i, i + 2),
    [B, A] = [mur(y1) - 23, mur(y0 + 10) - 23];
  return { nom: 'cage', x0: X0 - B, x1: X0 + B, y0, y1, nuit: '#5d71a8', haut: [X0 - A, X0 + A] };
};
export const ETAGES = [
  { nom: 'chambre', x0: 10, x1: 235, y0: 104, y1: 200, nuit: '#667ab0' },
  { nom: 'entree', x0: 38, x1: 205, y0: 14, y1: 104, nuit: '#55699f' },
  cage(0),
  cage(1),
  cage(2),
  { nom: 'lanterne', x0: 22, x1: 224, y0: SOL - 104, y1: SOL, nuit: '#7f92c4' },
];
export const [CHA, ENT, , , , LAN] = ETAGES;
export const ECHELLES = [
  { x: enJeu(43.5, 0)[0], y0: 104, y1: 200, s: 1, face: 1 },
  { x: 180, y0: 14, y1: 104, s: -1, face: 1 },
  { x: 152, y0: PALIERS[1], y1: PALIERS[0], s: -1, face: 1 },
  { x: 90, y0: PALIERS[2], y1: PALIERS[1], s: 1, face: 1 },
  { x: 160, y0: SOL, y1: PALIERS[2], s: 1, face: 1 },
];
/* la lanterne est dessinée autour de son plancher, à 14 ; DL la monte à sa place */
const DL = SOL - 14,
  LAMPE0 = { x: 118, y: -36, s: 0.42 },
  MANETTE0 = { x: 86, y: -5 };
export const LAMPE = { ...LAMPE0, y: LAMPE0.y + DL };
export const MANETTE = { ...MANETTE0, y: MANETTE0.y + DL };
const H = HEURES.nuit;

/* un mur de pierres dans un rectangle, plus clair vers son milieu */
function pierres(x0, y0, x1, y1, [a, b, fonce], cle, h = 9.6) {
  rect(fonce, x0, y0, x1 - x0, y1 - y0);
  dans([x0, y0, x1, y0, x1, y1, x0, y1], () => {
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      R = Math.hypot(x1 - x0, y1 - y0) / 2;
    for (let j = 0; y0 + j * h < y1; j++) {
      let u = x0 - 10 - (j % 2) * 8,
        i = 0;
      const y = y0 + j * h;
      while (u < x1) {
        const w = 13 + hasard(i, j + cle) * 9,
          k = Math.hypot(u + w / 2 - cx, y + h / 2 - cy) / R,
          c = melange(melange(a, b, hasard(i, j + cle + 40)), fonce, borne(k * 1.1 - 0.25, 0, 0.85));
        poly(c, [u, y, u + w - 0.7, y + hasard(i, j) * 0.5, u + w - 0.8, y + h - 0.8, u + 0.3, y + h - 0.6]);
        if (hasard(i, j + cle + 80) < 0.4)
          poly(melange(c, '#ffffff', 0.1 * (1 - k)), [
            u + 0.6,
            y + 0.5,
            u + w - 1.6,
            y + 0.6,
            u + w - 2.6,
            y + 1.5,
            u + 1,
            y + 1.4,
          ]);
        u += w;
        i++;
      }
    }
  });
}

/* ce que sa main tient : la poignée de la manette, la jante de la roue. Le battant tourne sur ses gonds, donc il s'amincit, et la roue avec lui. */
const battant = e => Math.max(0.12, Math.cos((e.porte * Math.PI) / 2));
export const poigneeDeLaManette = e => {
  const a = entre(-0.62, 0.62, e.levier);
  return [MANETTE.x + Math.sin(a) * 11.6, MANETTE.y - Math.cos(a) * 11.6];
};
export const janteDeLaPorte = (e, a) => [
  PORTE.x - PORTE.r + (PORTE.r + Math.cos(a + e.roue) * 4) * battant(e),
  ENT.y1 - 18 + Math.sin(a + e.roue) * 4,
];
/* ── l'entrée ── la porte de fer, ronde comme la vitre ; des cordages, une bouée ; et la caisse des ampoules, vide */
const MUR = ['#4c6a72', '#3f5d68', '#132a36'];
function entree(e, cadre, t) {
  const { x0, x1, y1 } = ENT;
  pierres(x0, 24, x1, y1, MUR, 7);
  rect(MUR[2], ECHELLES[1].x - 9, 13, 18, 12);
  /* un lambris bas, le sol de planches */
  rect('#2a3f48', x0, y1 - 3, x1 - x0, 3);
  /* la porte : un arc de pierre, un battant rivé, un petit hublot, une roue */
  const { x, r } = PORTE,
    y = y1 - 26,
    ouvre = e.porte; // 0 fermée, 1 ouverte
  for (let i = 0; i < 13; i++) {
    const a = Math.PI + (i / 13) * Math.PI,
      b = Math.PI + ((i + 1) / 13) * Math.PI - 0.03,
      p = [];
    for (const [q, R] of [
      [a, r + 1.5],
      [b, r + 1.5],
      [b, r + 7.5],
      [a, r + 7.5],
    ])
      p.push(x + Math.cos(q) * R, y + Math.sin(q) * R);
    poly(melange('#5d7f86', '#7c9d9c', hasard(i, 5)), p);
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const u = s < 0 ? x - r - 7.5 : x + r + 1.5;
      rect(melange('#4b6b74', '#668a8f', hasard(i, s + 9)), u, y + i * 8.7 + 0.3, 6, 8.1);
    }
  const baie = [x - r, y1];
  for (let i = 0; i <= 16; i++) baie.push(x - Math.cos((i / 16) * Math.PI) * r, y - Math.sin((i / 16) * Math.PI) * r);
  baie.push(x + r, y1);
  poly('#0a1722', baie);
  if (ouvre > 0) dans(baie, () => horizon(cadre, t));
  /* le battant tourne sur ses gonds : il s'amincit */
  const w = battant(e);
  placer(x - r, 0, 1, 0, () => {
    T.g.scale(w, 1);
    placer(r - x, 0, 1, 0, () => {
      placer(0, 0, 1, 0, () => {
        const b = [];
        for (let i = 0; i < baie.length; i += 2)
          b.push(x + (baie[i] - x) * 0.955, i === 0 || i === baie.length - 2 ? y1 : y + (baie[i + 1] - y) * 0.955);
        poly('#7d3a2c', b);
        dans(b, () => {
          rect('#96493a', x - r, y - r, r * 0.9, 60);
          for (const v of [y - 3, y + 14]) {
            rect('#5a2a22', x - r, v, r * 2, 3);
            rect('#a65b48', x - r, v, r * 2, 0.7);
            for (let i = 0; i < 6; i++) rond('#c98a6c', x - r + 3 + i * 4.6, v + 1.5, 0.6, 0.6, 1, 6);
          }
        });
        /* son hublot */
        rond('#3a1c18', x, y - 6.4, 4.6);
        dans(
          Array.from({ length: 28 }, (_, i) => [
            x + Math.cos((i / 28) * TAU) * 3.4,
            y - 6.4 + Math.sin((i / 28) * TAU) * 3.4,
          ]).flat(),
          () => horizon(cadre, t),
        );
        anneau(a => melange('#6b4a24', '#e0ad58', Math.max(0, Math.sin(a - 2.3) * 0.5 + 0.5)), x, y - 6.4, 3.3, 4.5, 28);
        /* la roue */
        placer(x, y + 8, 1, e.roue || 0, () => {
          anneau('#d9a04a', 0, 0, 3.6, 4.5, 20);
          for (let i = 0; i < 4; i++) trait('#b98236', 0, 0, 0.5, Math.cos((i * TAU) / 4) * 4, Math.sin((i * TAU) / 4) * 4, 0.45);
          rond('#ffd27a', 0, 0, 1.1, 1.1, 1, 8);
        });
      });
    });
  });
  /* des cordages à leur patère */
  trait('#d9a04a', 80, 58, 0.7, 88, 58, 0.7);
  for (const [u, l] of [
    [82, 15],
    [85.6, 11],
  ])
    for (let i = 0; i < 4; i++) {
      const c = i % 2 ? '#c9a56a' : '#a8834c',
        q = 3.4 - i * 0.62;
      anneauLong(c, u, 58 + l * 0.5, q, l * 0.5 + 1 - i * 0.5);
    }
  /* une bouée */
  rond('#e8dcc4', 154, 56, 7.4);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4,
      p = [154, 56];
    for (let k = 0; k <= 4; k++) p.push(154 + Math.cos(a + k * 0.17) * 7.4, 56 + Math.sin(a + k * 0.17) * 7.4);
    poly('#e4573d', p);
  }
  rond('#1c323d', 154, 56, 3.8);
  dans(
    Array.from({ length: 24 }, (_, i) => [154 + Math.cos((i / 24) * TAU) * 3.8, 56 + Math.sin((i / 24) * TAU) * 3.8]).flat(),
    () => pierres(148, 50, 160, 62, MUR, 7),
  );
  /* la caisse des ampoules : du bois clair, de la paille, deux creux ronds, à la taille des ampoules, et rien dedans */
  rect('#7a5232', 138, y1 - 12, 22, 12);
  rect('#a9764a', 138, y1 - 12, 22, 1.6);
  for (const u of [138, 145.2, 152.4, 158.6]) rect('#8d613c', u, y1 - 11, 1.4, 11);
  poly('#5a3a24', [139.6, y1 - 11.6, 158.4, y1 - 11.6, 157, y1 - 14.6, 141, y1 - 14.6]);
  for (let i = 0; i < 26; i++) {
    const u = 140.5 + hasard(i, 60) * 17,
      v = y1 - 11.8 - hasard(i, 61) * 1.4;
    trait(hasard(i, 62) < 0.5 ? '#e3c274' : '#c79f52', u, v, 0.22, u + (hasard(i, 63) - 0.5) * 5, v - hasard(i, 64) * 2.6, 0.12);
  }
  for (const u of [144.6, 153.4]) rond('#33200f', u, y1 - 13.1, 3.4, 1, 1, 14);
  /* son couvercle, posé contre */
  placer(162, y1, 1, 0.22, () => {
    rect('#8d613c', 0, -20, 2, 20);
    rect('#a9764a', 0, -20, 0.7, 20);
  });
  /* une peinture : un phare, un bateau, la mer entre les deux. Elle date d'avant. */
  rect('#8c6530', 52, 54, 21, 15);
  rect('#d9a04a', 52, 54, 21, 1);
  rect('#f0b27a', 53.4, 55.4, 18.2, 12.2);
  rect('#e98a5a', 53.4, 59, 18.2, 3.4);
  rect('#2f7f8a', 53.4, 62.4, 18.2, 5.2);
  rect('#54aaa6', 53.4, 62.4, 18.2, 1);
  poly('#c4503f', [57, 64, 59.4, 64, 59, 57.6, 57.4, 57.6]);
  rect('#fff0d8', 57.2, 60, 2, 1.6);
  poly('#ffe08a', [58.2, 57.4, 71.6, 55.4, 71.6, 58.6], 0.5);
  poly('#3a2147', [64, 63.4, 69, 63.4, 68, 64.8, 65, 64.8]);
  poly('#fff0d8', [66.4, 63, 66.4, 59.4, 69, 62.8]);
}
/* une boucle de corde pendue */
function anneauLong(c, x, y, rx, ry) {
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU,
      b = ((i + 1.1) / 18) * TAU;
    trait(c, x + Math.cos(a) * rx, y + Math.sin(a) * ry, 0.7, x + Math.cos(b) * rx, y + Math.sin(b) * ry, 0.7);
  }
}

/* ── la lanterne ── la cage de verre, et la lampe au milieu. Autour, la galerie, dehors. */
const VERRE = [50, 200];
function lanterneHaute(e, t) {
  const y1 = 14,
    [a, b] = VERRE,
    F = '#2b2440',
    Fc = '#6d5a72';
  /* la coupole */
  poly('#7a3c2a', [a - 5, -66, a + 22, -110, 118, -137, b - 22, -110, b + 5, -66]);
  poly('#96503a', [a - 5, -66, a + 22, -110, 118, -137, 118, -66]);
  rect('#3a2230', a - 6, -67, b - a + 12, 4);
  /* le mur bas, et les montants */
  for (const x of [a, a + 25, a + 50, b - 50, b - 25, b]) {
    rect(F, x - 1.2, -64, 2.4, 78);
    rect(Fc, x - 1.2, -64, 0.6, 78);
  }
  for (const y of [-46, -4]) {
    rect(F, a, y, b - a, 1.6);
    rect(Fc, a, y, b - a, 0.4);
  }
  /* le verre renvoie un peu de lune */
  lumiere(() => {
    for (const x of [a + 6, a + 58, b - 40]) poly('#9fc6dc', [x, -63, x + 7, -63, x - 3, -4, x - 10, -4], 0.07);
  });
  /* la porte de la galerie, restée ouverte : on voit le trou qu'elle laisse */
  rect(F, b - 1.2, -30, 2.4, 2);
  /* la galerie : son garde-fou */
  for (const [u, v] of [
    [22, a - 2],
    [b + 2, 224],
  ]) {
    for (let x = u + 1; x <= v; x += 8.6) trait('#4a3b56', x, 14, 0.6, x, -4, 0.5);
    for (const y of [-4, 3]) trait('#6d5a72', u, y, 0.7, v, y, 0.7);
  }
  /* le socle, puis la lampe */
  const { x, y, s } = LAMPE0;
  socle(x, t);
  placer(0, 0, 1, 0, () => optique(x, y, s, 1e3, e.filament, DE_LOIN));
  /* un fil de fumée, quand elle vient de griller */
  if (e.fumee > 0)
    for (let i = 0; i < 9; i++) {
      const q = (t * 0.35 + i / 9) % 1;
      rond('#b9cad6', x + Math.sin(q * 7 + i) * q * 7, y - 6 - q * 30, 0.8 + q * 3.4, undefined, e.fumee * 0.3 * (1 - q), 8, i);
    }
  /* la manette : une boîte, un levier ; son câble court au sol jusqu'au socle */
  for (const [u, v] of [
    [MANETTE0.x, x - 14],
    [x - 26, x - 24.6],
  ])
    trait('#17121f', u, 12.8, 0.7, v, 12.8, 0.7);
  const { x: mx, y: my } = MANETTE0;
  commande(mx, my, e.levier);
}
/* un transmetteur de cuivre, comme sur la passerelle d'un navire : un pied de fonte, un cadran, un bras qu'on bascule */
function commande(x, y, k) {
  const [F, Fc, Fo] = ['#33405a', '#4c5e7c', '#1f2940'];
  /* le pied : une embase boulonnée, une colonne qui s'amincit, un collier */
  poly(Fo, [x - 7, 14, x + 7, 14, x + 5.4, 12, x - 5.4, 12]);
  rect(Fc, x - 5.4, 12, 10.8, 0.5);
  for (const u of [-5, 3.8]) rect('#8a94a8', x + u, 12.7, 1.2, 0.8);
  poly(F, [x - 3, 12, x + 3, 12, x + 1.7, y + 9, x - 1.7, y + 9]);
  poly(Fc, [x - 3, 12, x - 1.6, 12, x - 0.8, y + 9, x - 1.7, y + 9]);
  poly('#8a5f2a', [x - 2.8, y + 9.4, x + 2.8, y + 9.4, x + 3.6, y + 6.4, x - 3.6, y + 6.4]);
  poly('#d9a04a', [x - 2.8, y + 9.4, x - 0.9, y + 9.4, x - 1.2, y + 6.4, x - 3.6, y + 6.4]);
  /* le cadran : une jante de cuivre qui prend la lumière en haut à gauche, un fond d'émail, deux secteurs */
  rond('#4a3014', x + 0.3, y + 0.4, 8.2, 8.2, 1, 28);
  anneau(a => melange('#8a5f2a', '#ffd98a', Math.max(0, Math.cos(a - 3.9)) ** 1.5), x, y, 6.2, 7.9, 36);
  rond('#efe2c6', x, y, 6.3, 6.3, 1, 32);
  const secteur = (a0, a1, c) => {
    const p = [];
    for (const [de, vers, r] of [
      [a0, a1, 5.7],
      [a1, a0, 3.4],
    ])
      for (let i = 0; i <= 8; i++) p.push(x + Math.sin(entre(de, vers, i / 8)) * r, y - Math.cos(entre(de, vers, i / 8)) * r);
    poly(c, p);
  };
  secteur(-1.15, -0.12, '#3d5f78');
  secteur(0.12, 1.15, '#e8823f');
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.29;
    trait(
      '#5a4a3a',
      x + Math.sin(a) * 5.8,
      y - Math.cos(a) * 5.8,
      0.16,
      x + Math.sin(a) * (i % 4 ? 5.2 : 4.6),
      y - Math.cos(a) * (i % 4 ? 5.2 : 4.6),
      0.16,
    );
  }
  poly('#cdbb98', [x - 5.6, y + 2.8, x + 5.6, y + 2.8, x + 3.6, y + 5.1, x, y + 6.2, x - 3.6, y + 5.1]);
  /* le bras : deux flasques de cuivre, une poignée de bois tourné */
  placer(x, y, 1, entre(-0.62, 0.62, k), () => {
    poly('#6b4a22', [-1.1, 1.8, 1.2, 1.8, 0.85, -9.6, -0.6, -9.6]);
    poly('#e8b75e', [-1.1, 1.8, 0, 1.8, 0.1, -9.6, -0.6, -9.6]);
    rond('#5a3a24', 0.1, -11.6, 1.9, 2.7, 1, 14);
    rond('#b4523f', -0.1, -11.8, 1.6, 2.4, 1, 14);
    poly('#e08a6a', [-1.2, -12.6, -0.5, -13.6, -0.2, -10.4, -1, -10.6]);
    rect('#ffd98a', -0.9, -9.4, 1.9, 0.7);
  });
  rond('#8a5f2a', x + 0.15, y + 0.15, 1.9, 1.9, 1, 14);
  rond('#ffd98a', x, y, 1.2, 1.2, 1, 12);
}

/* le socle : une colonne de fonte rivée au sol, et derrière sa porte vitrée le mouvement d'horlogerie qui faisait tourner l'optique. Dessus, la couronne et ses galets. */
function socle(x, t) {
  const [F, Fc, Fo] = ['#33405a', '#4c5e7c', '#1f2940'];
  /* la semelle, ses boulons */
  poly(Fo, [x - 15, 14, x + 15, 14, x + 13.4, 11.4, x - 13.4, 11.4]);
  rect(Fc, x - 13.4, 11.4, 26.8, 0.6);
  for (let i = 0; i < 6; i++) rect('#8a94a8', x - 12 + i * 4.5, 12.4, 1.2, 0.9);
  /* la colonne : trois pans */
  poly(F, [x - 10, 11.4, x + 10, 11.4, x + 8.2, -5, x - 8.2, -5]);
  poly(Fc, [x - 10, 11.4, x - 6.2, 11.4, x - 5, -5, x - 8.2, -5]);
  poly(Fo, [x + 6.2, 11.4, x + 10, 11.4, x + 8.2, -5, x + 5, -5]);
  /* la porte vitrée, les rouages dedans */
  const baie = [x - 4.4, 9];
  for (let i = 0; i <= 10; i++) baie.push(x - Math.cos((i / 10) * Math.PI) * 4.4, 0.6 - Math.sin((i / 10) * Math.PI) * 4);
  baie.push(x + 4.4, 9);
  poly('#0e1424', baie);
  dans(baie, () => {
    for (const [u, v, r, n, a] of [
      [x - 1.2, 0.8, 3, 10, 0.2],
      [x + 1.9, 5.4, 2.3, 8, 0.5],
      [x - 2.4, 7.4, 1.7, 7, 0],
    ]) {
      for (let i = 0; i < n; i++) {
        const q = a + (i / n) * TAU;
        trait('#a8772c', u, v, 0.7, u + Math.cos(q) * (r + 0.7), v + Math.sin(q) * (r + 0.7), 0.5);
      }
      anneau('#d9a04a', u, v, r * 0.62, r, 20);
      for (let i = 0; i < 3; i++)
        trait('#b98236', u, v, 0.35, u + Math.cos(a + i * 2.09) * r * 0.7, v + Math.sin(a + i * 2.09) * r * 0.7, 0.35);
      rond('#ffd27a', u, v, 0.6, 0.6, 1, 8);
    }
    lumiere(() => poly('#9fc6dc', [x - 3.4, 9, x - 0.6, 9, x + 2.4, -4, x - 0.4, -4], 0.12));
  });
  /* le chapiteau, les galets, la couronne de bronze */
  poly(Fc, [x - 8.2, -5, x + 8.2, -5, x + 13, -7.6, x - 13, -7.6]);
  poly(Fo, [x + 5, -5, x + 8.2, -5, x + 13, -7.6, x + 7.6, -7.6]);
  for (let i = 0; i < 7; i++) rond('#c9d2de', x - 13.5 + i * 4.5, -8.4, 1, 1, 1, 8);
  rect('#8a5f2a', x - 17, -11.6, 34, 2.4);
  rect('#d9a04a', x - 17, -11.6, 34, 0.8);
}

/* l'épaisseur des murs et des planchers, coupés net : la silhouette du phare, telle qu'on la voit du large. Les pièces sont creusées dedans. */
const COUPE = '#0c1420';
const MURS = (() => {
  const g = [],
    d = [],
    yb = Y0 + PHARE.socle[2] * K;
  for (const [y, m] of [
    [236, mur(212) + 2],
    [212, mur(212)],
    [yb, mur(yb + 1)],
    [yb, mur(yb - 1)],
    [SOL + 20, mur(SOL + 20)],
    [SOL + 1, PHARE.galerie * K],
    [SOL, PHARE.galerie * K],
  ]) {
    g.push(X0 - m, y);
    d.unshift(X0 + m, y);
  }
  return [...g, ...d];
})();
/* dehors, la tour est peinte : des anneaux orange et crème. En coupe, on n'en voit que la tranche. */
function enduit() {
  const yb = Y0 + PHARE.socle[2] * K,
    h = (yb - SOL) / 5;
  for (let i = 0; i < 5; i++) {
    const [y, z] = [yb - i * h, yb - (i + 1) * h];
    for (const s of [-1, 1]) {
      const [u, v] = [X0 + s * mur(y - 1), X0 + s * mur(z + 1)];
      poly(i % 2 ? (s < 0 ? '#ffe2c2' : '#b98a88') : s < 0 ? '#ff7a4c' : '#a84636', [u, y, v, z, v - s * 3.4, z, u - s * 3.4, y]);
    }
  }
  for (const s of [-1, 1]) {
    const [u, v] = [X0 + s * mur(yb + 1), X0 + s * mur(212)];
    poly(s < 0 ? '#93708a' : '#5a3e5c', [u, yb, v, 212, v - s * 3.4, 212, u - s * 3.4, yb]);
  }
}
const planche = (x0, x1, y, trou, c, clair, h) => {
  for (const [u, v] of trou
    ? [
        [x0, trou - 8.2],
        [trou + 8.2, x1],
      ]
    : [[x0, x1]]) {
    rect(COUPE, u, y, v - u, h);
    rect(c, u, y, v - u, 1.8);
    rect(clair, u, y, v - u, 0.5);
  }
  if (trou) for (const s of [-1, 1]) rect('#d9a04a', trou + s * 8.2 - 0.6, y - 0.4, 1.2, 3);
};
function planchers() {
  const [e0, e1, e2, e3, e4] = ECHELLES;
  planche(ENT.x0, ENT.x1, ENT.y1, e0.x, '#6b4a34', '#a9764a', 12);
  ETAGES.slice(2, 5).forEach((q, i) => planche(q.x0, q.x1, q.y1, [e1, e2, e3][i].x, '#4a3b56', '#8a7a92', 10));
  planche(LAN.x0, LAN.x1, LAN.y1, e4.x, '#4a3b56', '#8a7a92', 10);
}

/* ── la cage ── on ne fait qu'y passer, mais c'est elle qui fait la hauteur du phare. Trois fenêtres ; le poids de l'horloge pend au milieu, arrêté. */
const PLATRE = ['#5d6f86', '#526379', '#1b2b42'];
function laCage(r, t) {
  ETAGES.slice(2, 5).forEach((q, i) => {
    if (r.cy > q.y1 || r.cy + r.vh < q.y0) return;
    const [a, b] = q.haut;
    dans([q.x0, q.y1, a, q.y0 + 10, b, q.y0 + 10, q.x1, q.y1], () => {
      pierres(q.x0, q.y0 + 8, q.x1, q.y1, PLATRE, 20 + i, 8.6);
      const [u, v] = PHARE.fenetres[i],
        [x, y] = [X0 + u * K, Y0 + v * K];
      /* la fenêtre : une embrasure profonde, une croisée */
      poly('#7d90a4', [x - 13, y + 24, x - 13, y - 18, x - 7, y - 25, x + 7, y - 25, x + 13, y - 18, x + 13, y + 24]);
      poly('#334860', [x - 10, y + 22, x - 10, y - 17, x - 5, y - 22, x + 5, y - 22, x + 10, y - 17, x + 10, y + 22]);
      const vitre = [x - 8, y + 18, x - 8, y - 15, x - 4, y - 19, x + 4, y - 19, x + 8, y - 15, x + 8, y + 18];
      dans(vitre, () => horizon(r, t));
      for (const z of [-15, 0, 16.6]) rect('#d9a04a', x - 8, y + z, 16, 1.1);
      rect('#d9a04a', x - 0.6, y - 19, 1.2, 37);
      rect('#a9b8c4', x - 14, y + 21, 28, 3);
    });
  });
  /* la chaîne, et le poids de fonte */
  const [haut, bas] = [SOL + 10, -186],
    x = X0 - 1.5;
  if (r.cy < bas + 40) {
    for (let y = haut; y < bas; y += 5) {
      rect('#8a7a5c', x - 0.9, y, 1.8, 3.2);
      rect('#33261f', x - 0.35, y + 0.7, 0.7, 1.8);
    }
    rect('#2c3346', x - 5, bas, 10, 26);
    rect('#4b566e', x - 5, bas, 3, 26);
    for (const v of [3, 12, 21]) rect('#8d6a34', x - 5.4, bas + v, 10.8, 1.6);
    poly('#5f6c86', [x - 5, bas, x - 1.6, bas - 4, x + 1.6, bas - 4, x + 5, bas]);
  }
  /* sur les paliers : les pots de peinture du phare, orange et crème ; plus haut, une chaise et un livre laissé ouvert */
  const p1 = PALIERS[1],
    p2 = PALIERS[2];
  for (const [u, c, d] of [
    [174, '#ff7a4c', '#c9543a'],
    [184, '#ffe2c2', '#c9ab94'],
  ]) {
    rect('#8a94a8', u - 4, p1 - 8, 8, 8);
    rect('#b4bccb', u - 4, p1 - 8, 2, 8);
    rect(c, u - 4, p1 - 8.4, 8, 1.4);
    poly(d, [u - 1, p1 - 7.4, u + 1.4, p1 - 7.4, u + 0.8, p1 - 3.4, u - 0.4, p1 - 4.6]);
  }
  trait('#a9764a', 170, p1 - 1, 0.6, 166, p1 - 17, 0.5);
  poly('#ff7a4c', [168.6, p1 - 1, 171.6, p1 - 1.6, 171, p1 - 5, 169, p1 - 4.6]);
  rect('#7a5232', 78, p2 - 12, 13, 1.8);
  rect('#7a5232', 78, p2 - 26, 1.6, 26);
  rect('#7a5232', 89.4, p2 - 11, 1.6, 11);
  rect('#8d613c', 78, p2 - 26, 5, 2);
  poly('#f0e4cc', [81, p2 - 12.4, 85, p2 - 13.4, 85, p2 - 12.2, 81, p2 - 12]);
  poly('#dccfb4', [85, p2 - 13.4, 89, p2 - 12.4, 89, p2 - 12, 85, p2 - 12.2]);
}

/* toutes les pièces, dans l'épaisseur du phare */
export function interieur(e, r, t, cire) {
  poly(COUPE, MURS);
  enduit();
  if (r.cy < SOL + 10) placer(0, DL, 1, 0, () => lanterneHaute(e, t));
  if (r.cy < PALIERS[0]) laCage(r, t);
  if (r.cy < ENT.y1 && r.cy + r.vh > ENT.y0) entree(e, r, t);
  if (r.cy + r.vh > CHA.y0)
    dans([CHA.x0, 104, CHA.x1, 104, CHA.x1, 212, CHA.x0, 212], () =>
      placer(CHAMBRE.x, CHAMBRE.y, CHAMBRE.s, 0, () =>
        chambre({
          t,
          h: H,
          eau: -40,
          sec: 1,
          etoiles: 0.95,
          poissons: [],
          clair: 0.6,
          jour: '#8fb4cc',
          reflets: 0,
          lampe: 0,
          nuit: 0,
          braise: 0.95,
          sansElle: 1,
          sansLanterne: 1,
          sansBaton: 1,
          sansBottes: 1,
          sansCire: cire,
        }),
      ),
    );
  planchers();
  for (const q of ECHELLES) {
    const k = CHAMBRE.s,
      w = 8.5;
    /* celle de la chambre est déjà peinte dans la chambre : il n'en manque que le haut */
    if (q === ECHELLES[0])
      dans([q.x - 8, q.y0 - 14, q.x + 8, q.y0 - 14, q.x + 8, q.y0 + 13, q.x - 8, q.y0 + 13], () => barreaux(q, k, w));
    else if (q.y1 > r.cy && q.y0 - 14 < r.cy + r.vh) barreaux(q, k, w);
  }
}
const ETEINTE = { lum: 0, x: 0, y: 0 }; // la montagne, vue d'ici, n'a que la lune
/* de loin, on ne regarde plus dans le phare : on le voit du dehors, fermé. Sa lanterne à elle brille à la fenêtre la plus proche : on sait à quel étage elle est. */
const JOURS = [
  PHARE.hublot,
  [PHARE.porte[0], PHARE.porte[1] - 1.2],
  ...PHARE.fenetres,
  [0, (PHARE.verre[1] + PHARE.tour[2]) / 2],
].map(([u, v]) => [X0 + u * K, Y0 + v * K]);
export function dehors(r, t, { ouverte = 0, a = 1 } = {}) {
  dansLImage(r, () => {
    const peindre = () =>
      phare(camera(r), AXE, PLAN, { h: HEURES.nuit, nuit: 0.82, allume: 0, hublot: 0.8, t, sansRoche: 1, ouverte });
    a < 1 ? aPart(0, 0, T.W, 200, a, 'source-over', peindre) : peindre();
  });
}
function fermer(e, r, l, t) {
  const a = borne((r.vh - 300) / 360, 0, 1);
  if (!a) return;
  aPart(r.cx, r.cy, r.vw, r.vh, a, 'source-over', () => {
    montagneDePres(r, ETEINTE, t);
    dehors(r, t, e.porte > 0.5);
    dansLImage(r, () => epave(camera(r)));
  });
  if (l.lum < 0.02) return;
  const [x, y] = JOURS.reduce((p, q) => (Math.abs(q[1] - l.y) < Math.abs(p[1] - l.y) ? q : p));
  rond('#ffd894', x, y, 7, 7, a * l.lum, 10);
  lumiere(() => halo('#ffb454', x, y, 70, 0.5 * a * l.lum, 6));
}

/* ── ce qu'on voit derrière elle ── */
export function derriere(e, r, m, P) {
  const t = m.t;
  T.nuit = 0;
  /* dehors ne se voit que par la lanterne, autour de la cage, ou de loin */
  if (r.cy < PALIERS[0] - 60 || r.vh > 140) horizon(r, t);
  if (r.vh > 210) {
    creux(r, ETEINTE);
    montagneDePres(r, ETEINTE, t);
  }
  interieur(e, r, t, P.cire);
  if (r.cy + r.vh > CHA.y0) cuvette(e, m);
}
const barreaux = (q, k, w) => placer(q.x, q.y1, k, 0, () => echelle(-w, w, (q.y0 - q.y1 - 12) / k, 0, '#c98e5a', '#5c4430'));

/* une cuvette d'eau, sur la caisse à côté du poêle. L'eau va vers la lumière : elle se dresse vers sa lanterne. Personne ne l'explique, elle n'en a pas l'air étonnée. */
const CUVETTE = enJeu(330, 150);
function cuvette(e, m) {
  const [x, y] = CUVETTE,
    n = 9,
    haut = [],
    l = m.lampe,
    F = [[l.x, l.y, l.lum]];
  for (const b of m.corps) if (b.feu && !b.lampe) F.push([b.x, b.y - 3, b.feu * 0.8]);
  let tire = 0,
    vers = 0;
  for (const [fx, fy, k] of F) {
    const d = Math.hypot(fx - x, fy - y);
    const v = k * Math.max(0, 1 - d / 46) ** 1.4;
    if (v > tire) {
      tire = v;
      vers = borne((fx - x) / 14, -1, 1);
    }
  }
  e.tire += (tire - e.tire) * 0.06;
  e.vers += (vers - e.vers) * 0.06;
  /* la caisse, la cuvette d'émail */
  const Y1 = 200;
  rect('#5c4430', x - 7.5, y + 5, 15, Y1 - y - 5);
  rect('#8c6530', x - 8, y + 4, 16, 1.3);
  for (const v of [y + 7.2]) rect('#33261f', x - 7.5, v, 15, 0.4);
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * 2 - 1,
      c = e.vers * 0.75,
      pic = Math.exp(-(((u - c) / 0.26) ** 2)) * 7.5 + Math.exp(-(((u - c) / 0.6) ** 2)) * 1.6;
    haut.push(x + u * 5.2, y + 0.4 + 1.1 * e.tire - pic * e.tire * (1 - Math.abs(u) ** 6) + Math.sin(m.t * 2.1 + i * 1.7) * 0.12);
  }
  poly('#cfeee4', [...haut, x + 4.2, y + 3.4, x - 4.2, y + 3.4]);
  const bas = haut.map((v, i) => (i % 2 ? v + 0.55 : v));
  poly('#3aa79f', [...bas, x + 4.2, y + 3.4, x - 4.2, y + 3.4]);
  /* une goutte s'en détache quand la flamme est tout près */
  if (e.tire > 0.72) {
    const q = (m.t * 0.7) % 1;
    rond('#8fe0cf', x + e.vers * 3.9, y - 6.5 * e.tire - q * 5, 0.7 * (1 - q * 0.5), 0.9 * (1 - q * 0.5), 1 - q, 8);
  }
  poly('#e7eee6', [x - 6, y, x - 5, y, x - 4, y + 3.2, x + 4, y + 3.2, x + 5, y, x + 6, y, x + 4.6, y + 4.4, x - 4.6, y + 4.4]);
  poly('#aebdbb', [x + 1, y + 3.2, x + 4, y + 3.2, x + 5, y, x + 6, y, x + 4.6, y + 4.4, x + 1, y + 4.4]);
  rect('#3b6fa0', x - 6.1, y - 0.3, 12.2, 0.5);
}

/* ── la nuit, puis les lumières ── */
let carte = null;
const facettes = (x, y, r, n, o) => {
  const p = [];
  for (let i = 0; i < n; i++) p.push(x + Math.cos((i / n) * TAU + o) * r, y + Math.sin((i / n) * TAU + o) * r);
  return p;
};
export function devant(e, r, m, P) {
  const t = m.t,
    g0 = T.g,
    k = g0.canvas.width / r.vw,
    q = k / 2,
    W = Math.ceil(g0.canvas.width / 2),
    Hh = Math.ceil(g0.canvas.height / 2);
  carte ??= document.createElement('canvas');
  if (carte.width !== W || carte.height !== Hh) {
    carte.width = W;
    carte.height = Hh;
  }
  const g = carte.getContext('2d');
  T.g = g;
  g.setTransform(q, 0, 0, q, -r.cx * q, -r.cy * q);
  g.globalCompositeOperation = 'source-over';
  rect('#ffffff', r.cx - 5, r.cy - 5, r.vw + 10, r.vh + 10);
  dans(MURS, () => {
    for (const s of ETAGES.slice(0, 5)) rect(s.nuit, s.x0 - 60, s.y0, s.x1 - s.x0 + 120, s.y1 - s.y0 + (s === CHA ? 40 : 0));
  });
  /* la lanterne : ce qui est de verre laisse passer le ciel */
  const [a, b] = VERRE;
  const dedans = melange(LAN.nuit, '#c9b08a', e.eclair);
  rect(dedans, a - 1.2, SOL - 80, b - a + 2.4, 81);
  poly(dedans, [
    a - 6,
    SOL - 78,
    a - 6,
    SOL - 81,
    a + 22,
    SOL - 124,
    118,
    SOL - 151,
    b - 22,
    SOL - 124,
    b + 6,
    SOL - 81,
    b + 6,
    SOL - 78,
  ]);
  for (const u of [a + 1.4, a + 26.4, b - 48.6, b - 23.6]) rect('#bcc6e8', u, SOL - 76, 22.2, 76);
  /* les fenêtres de la cage */
  for (const [u, v] of PHARE.fenetres) rect('#ffffff', X0 + u * K - 8, Y0 + v * K - 19, 16, 37);
  const [hx, hy] = enJeu(HUBLOT.x, HUBLOT.y);
  poly('#ffffff', facettes(hx, hy, HUBLOT.r * CHAMBRE.s, 40, 0));
  if (e.porte > 0) rect(melange(ENT.nuit, '#ffffff', e.porte * 0.8), PORTE.x - PORTE.r, PORTE.y - 40, PORTE.r * 2, 40);
  /* la lune entre par la vitre et par la cage de verre */
  g.globalCompositeOperation = 'lighter';
  poly('#1c2c44', [hx - 11, hy + 4, hx + 11, hy + 4, hx + 34, 212, hx - 44, 212]);
  poly('#141f33', [hx - 8, hy + 6, hx + 2, hy + 6, hx - 6, 212, hx - 34, 212]);
  poly('#1a2740', [a + 30, SOL, a + 74, SOL, a + 96, SOL - 74, a + 60, SOL - 74]);
  PHARE.fenetres.forEach(([u, v], i) => {
    const [x, y] = [X0 + u * K, Y0 + v * K],
      s = i % 2 ? -1 : 1,
      { y1 } = ETAGES[2 + i];
    poly('#1f3250', [x - 7, y - 14, x + 7, y - 14, x + s * 34 + 14, y1, x + s * 34 - 14, y1]);
    poly('#18273f', [x - 5, y - 10, x + 2, y - 10, x + s * 30 + 2, y1, x + s * 30 - 10, y1]);
  });
  /* les flammes : cinq découpes, chacune ajoute un peu */
  const feux = [[enJeu(296, 0)[0], enJeu(0, 154)[1], 50, [215, 112, 58], 0.94 + 0.06 * Math.sin(t * 7.3) * Math.sin(t * 3.1), 0]];
  const l = m.lampe;
  if (l.lum > 0.02) feux.push([l.x, l.y, 100, [205, 160, 98], l.lum * (0.97 + 0.03 * Math.sin(t * 13)), 1]);
  for (const b of m.corps)
    if (b.feu && !b.lampe)
      feux.push([b.x + b.bout[0], b.y + b.bout[1], 62, [215, 142, 74], b.feu * (0.92 + 0.08 * Math.sin(t * 17)), 2]);
  if (e.filament > 0.01) feux.push([LAMPE.x, LAMPE.y, 130, [230, 180, 110], Math.min(1.2, e.filament), 3]);
  for (const [x, y, R, c, f, n] of feux) {
    /* une flamme n'éclaire que son étage ; dans une trappe, les deux */
    const y0 = Math.min(...ETAGES.filter(s => y > s.y0 - 16 && y < s.y1 + 6).map(s => s.y0)),
      y1 = Math.max(...ETAGES.filter(s => y > s.y0 - 16 && y < s.y1 + 6).map(s => s.y1 + (s === CHA ? 40 : 2)));
    g.save();
    g.beginPath();
    g.rect(r.cx - 5, y0, r.vw + 10, y1 - y0);
    g.clip();
    for (let i = 0; i < 6; i++) {
      const p = [1, 0.8, 0.62, 0.46, 0.31, 0.18][i],
        v = [0.1, 0.14, 0.18, 0.2, 0.2, 0.18][i] * f;
      g.fillStyle = teinte(c.map(q => q * v));
      const z = facettes(x, y, R * p * (1 + 0.012 * Math.sin(t * 5 + i + n)), 11, i * 0.4 + n);
      g.beginPath();
      z.forEach((q, j) => (j % 2 ? 0 : j ? g.lineTo(q, z[j + 1]) : g.moveTo(q, z[j + 1])));
      g.fill();
    }
    g.restore();
  }
  T.g = g0;
  g0.save();
  g0.setTransform(1, 0, 0, 1, 0, 0);
  g0.globalCompositeOperation = 'multiply';
  g0.imageSmoothingQuality = 'high';
  g0.drawImage(carte, 0, 0, g0.canvas.width, g0.canvas.height);
  g0.restore();
  /* l'air s'allume à peine autour des flammes */
  lumiere(() => {
    for (const [x, y, R, c, f, n] of feux) halo(c, x, y, R * (n === 3 ? 0.5 : 0.34), 0.3 * f, 4);
  });
  fermer(e, r, l, t);
  devantElle(r, t);
}

/* ── LE CADRE ── le même que dans le film tant qu'elle est dans une pièce. Dans la cage, il s'ouvre : on voit le phare, et la nuit autour. */
export function cadrer(r, P, m, k) {
  const aspect = r.vw0 / r.vh0,
    dansLaCage = P.y < PALIERS[0] - 14 && P.y > SOL + 8,
    vh = dansLaCage ? 236 : 104;
  let x = X0,
    y = P.y - 26;
  if (!dansLaCage) {
    const q = P.y > 108 ? CHA : P.y > 18 ? ENT : P.y > 0 ? ETAGES[2] : LAN,
      w = vh * aspect,
      [x0, x1] = [q.x0 - 4, q.x1 + 4];
    x = x1 - x0 < w ? (x0 + x1) / 2 : Math.max(x0 + w / 2, Math.min(x1 - w / 2, P.x + P.f * 9));
    y = P.y - 36.5;
  }
  viser(r, k, { x, y, vh, vif: 0.06 });
}
