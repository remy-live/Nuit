/* ═════════════ TROIS TABLEAUX DU PHARE ═════════════ ce qu'elle voit de la galerie, l'ampoule crevée, le ciré qu'elle décroche. Mêmes règles que le film : une fonction du temps, sans mémoire. */
import { HEURES, Oeil, ciel, etoiles, mer, nuages } from '../film/ciel.js';
import {
  T,
  TAU,
  borne,
  cloche,
  dans,
  doux,
  entre,
  halo,
  lumiere,
  melange,
  placer,
  poly,
  rect,
  rond,
  trait,
} from '../film/dessin.js';
import { voilier } from '../film/phare.js';
import { deDos, deSaTete, mainAPlat } from '../film/doriane.js';
import { chambre } from '../film/chambre.js';
import { relief } from '../monde/plan.js';

/* ── DE LA GALERIE ── La mer n'est plus là. Au loin, un bateau couché ; et de ce bateau, une fusée rouge. Tout le but du jeu tient dans cette image. */
/* le bateau qui appelle est loin, presque à l'horizon : on ne voit de lui que sa fusée */
const EPAVE = { x: 170, z: 1500 };
const HAUT = 430; // jusqu'où la fusée monte
const PART = 3.6; // l'instant où la fusée part
export const GALERIE = {
  cle: 'galerie',
  bruits: [[PART, 'fusee']],
  duree: 12,
  dessine(t) {
    const { W } = T,
      h = HEURES.nuit,
      k = doux(t, 0, 10.5),
      f = Math.max(0, t - PART),
      monte = 1 - Math.exp(-f * 1.5),
      feu = f > 0 ? doux(t, PART, PART + 0.4) * (1 - doux(t, PART + 5.6, PART + 7.4)) : 0,
      oe = Oeil({ x: entre(-10, 14, k), y: 6, z: entre(126, 150, k), hz: 74, zoom: entre(1, 1.22, k) });
    ciel(h, oe.hz, t);
    etoiles(oe.hz, t, 1);
    nuages(h, oe.hz, t, 0.6);
    /* là où le fond se creuse, on voit encore le fond, plus loin */
    rect(melange(h.relief, h.loin, 0.55), -10, oe.hz - 0.5, W + 20, 8);
    const fx = EPAVE.x + 24 * monte + f * 5,
      fy = -60 + HAUT * monte - Math.max(0, f - 2.4) ** 1.5 * 13;
    mer(oe, h, t, {
      niveau: -90,
      force: 0.4,
      relief,
      rangs: 60,
      pres: 5,
      choses: [
        ...[
          [-62, 190, 1.3, 0.5],
          [-150, 420, 1.5, 0.46],
          [170, 470, 1.4, -0.5],
          [-30, 640, 1.7, 0.4],
          [92, 236, 1.2, -0.42],
        ].map(([x, z, q, c]) => ({
          z,
          dessin: e => voilier(e, x, relief(x, z) + 2.4 * q, z, { h, nuit: 0.8, taille: q, couche: c, feu: 0 }),
        })),
        {
          z: EPAVE.z,
          dessin: e => {
            const y = relief(EPAVE.x, EPAVE.z) + 7;
            /* la fusée éclaire le bateau d'en haut, et le sable autour */
            lumiere(() => halo('#ff5a3a', e.X(EPAVE.x, EPAVE.z), e.Y(y, EPAVE.z), 34, 0.55 * feu, 6, 0.22));
            voilier(e, EPAVE.x, y, EPAVE.z, { h, nuit: 0.6 - 0.4 * feu, taille: 4.6, couche: 0.52, feu: 1 });
          },
        },
      ],
    });
    if (f > 0) {
      const x = oe.X(fx, EPAVE.z),
        y = oe.Y(fy, EPAVE.z);
      /* sa traînée, puis elle flotte et retombe */
      const p = [],
        q = [];
      for (let i = 0; i <= 14; i++) {
        const u = Math.max(0, f - i * 0.13),
          m = 1 - Math.exp(-u * 1.5),
          X = oe.X(EPAVE.x + 24 * m + u * 5, EPAVE.z) + Math.sin(i * 0.8 + t) * i * 0.05,
          Y = oe.Y(-60 + HAUT * m - Math.max(0, u - 2.4) ** 1.5 * 13, EPAVE.z);
        p.push(X - 0.28 + i * 0.01, Y);
        q.unshift(X + 0.28 + i * 0.03, Y);
      }
      const L = [];
      for (let i = 0; i < q.length; i += 2) L.push(q[i], q[i + 1]);
      poly('#c98a86', [...p, ...L], 0.45 * feu);
      lumiere(() => {
        halo('#ff4a2e', x, y, 44, 0.7 * feu * (0.93 + 0.07 * Math.sin(t * 21)), 8);
        halo('#ffb08a', x, y, 5.5, 0.9 * feu, 4);
      });
      rond('#fff0e0', x, y, 0.8, 0.8, feu, 8);
      /* toute la nuit rougit un instant */
      lumiere(() => poly('#ff3a24', [-10, -10, W + 10, -10, W + 10, 210, -10, 210], 0.06 * feu));
    }
    /* de la galerie, on la voit de dos, au garde-fou ; du pas de la porte, on regarde par ses yeux */
    if (!this.seuil) {
      const c = melange('#120c1e', '#5a1f22', 0.4 * feu);
      for (let x = ((-(k * 12) % 26) + 26) % 26; x < W + 20; x += 26) trait(c, x, 156, 1.5, x, 210, 1.7);
      for (const y of [156, 178]) {
        trait(c, -10, y, 1.7, W + 10, y, 1.7);
        trait(melange('#3a3352', '#ff7a5a', 0.5 * feu), -10, y - 1.4, 0.35, W + 10, y - 1.4, 0.35);
      }
      auVent(W * 0.27 - k * 8, 196, 1.9, t, feu, this.cire);
    }
  },
};
/* Doriane de dos, au vent de la galerie : il court vers la mer, il emporte sa natte. La fusée la borde de rouge. */
function auVent(x, y, s, t, feu, cire) {
  const v = Math.sin(t * 2.3) * 0.5 + Math.sin(t * 3.7) * 0.3;
  deDos(x, y, s, {
    t,
    cire,
    souffle: Math.sin(t * 1.65),
    ton: c => melange(melange(c, '#0a1228', 0.5), '#ff5a3a', 0.07 * feu),
    natte: [
      [0, -21.6],
      [1.6 + v * 0.3, -17],
      [6.4 + v, -13],
      [10.6 + v * 2, -12.4 + v],
    ],
  });
  if (feu > 0)
    placer(x, y, s, 0, () =>
      lumiere(() => {
        if (!cire)
          deSaTete(() =>
            poly('#ff6a44', [0.6, -34.6, 4, -33.2, 5.6, -30, 5.6, -25.6, 4.8, -25.6, 4.7, -29.8, 3.4, -32.5], 0.5 * feu),
          );
        poly(
          '#ff6a44',
          [7.4, -16.7, 9.8, -14.9, 11, -11.4, 11.3, -5.6, 10.5, 0.6, 9.9, 0.4, 10.6, -5.6, 10.2, -11.2, 9.2, -14.2],
          0.45 * feu,
        );
      }),
    );
}

/* son bras droit, vu de ses yeux : il vient de notre droite, il s'élargit en venant vers nous. (x, y) : son poignet ; a : comme il penche ; serre : sa main est refermée */
function sonBras(x, y, a, { cire, serre, teinte }) {
  const [clair, sombre, pli] = (cire ? ['#ffdd66', '#bb8833', '#e0ae44'] : ['#4488aa', '#2f6688', '#3a7698']).map(teinte),
    /* un point de sa manche : l le long du bras, e en travers */
    bras = (l, e) => [x - Math.sin(a) * l + Math.cos(a) * e, y + Math.cos(a) * l + Math.sin(a) * e],
    bord = [...bras(76, -12.3), ...bras(104, -15.4), ...bras(150, -20.5), ...bras(240, -27)],
    autre = [...bras(240, 29), ...bras(150, 22.5), ...bras(104, 16), ...bras(76, 12.3)];
  poly(clair, [...bord, ...autre]);
  poly(sombre, [...bord, ...bras(240, -12), ...bras(150, -10), ...bras(104, -8.4), ...bras(76, -7)]);
  /* la toile se plisse au poignet et à la saignée */
  poly(pli, [...bras(84, 12.9), ...bras(90, 2), ...bras(96, -4), ...bras(94, 3.6), ...bras(92, 14)]);
  poly(pli, [...bras(118, 18), ...bras(130, 4), ...bras(140, -9), ...bras(138, 6), ...bras(134, 20)]);
  for (const L of [bord, autre])
    for (let i = 0; i + 3 < L.length; i += 2) trait('#0d0b22', L[i], L[i + 1], 0.35, L[i + 2], L[i + 3], 0.35);
  mainAPlat(x, y, 2.5, { serre, tenue: cire ? 'cire' : 'chemise', sens: 1, a, soleil: [-0.5, 0.62, 0.6], teinte });
}

/* ── LE CIRÉ ── Il pend à son crochet, sous le suroît. Sa main le prend au col, le décroche, l'emporte : c'est tout. L'instant d'après, elle l'a sur elle. */
const CROCHET = { x: 75, y: 84, zoom: 4.3 }; // dans la chambre
export const CIRE = {
  cle: 'cire',
  net: 1,
  duree: 1.9,
  bruits: [
    [0.72, 'tissu'],
    [1.05, 'choc', 0.18, 'fer'],
    [1.4, 'tissu'],
  ],
  dessine(t) {
    const { W } = T,
      { x: u, y: v, zoom } = CROCHET,
      X = W * 0.43,
      Y = 42,
      nuit = q => c => mix16(c, '#1f3c5c', q),
      vient = doux(t, 0, 0.66),
      tire = doux(t, 0.66, 0.95),
      leve = doux(t, 0.88, 1.12),
      part = doux(t, 1.06, 1.95) ** 1.4,
      z = 1 + 0.02 * t;
    placer(X * (1 - z), 100 * (1 - z), z, 0, () => {
      /* le mur de la chambre, de tout près */
      placer(X - u * zoom, Y - v * zoom, zoom, 0, () =>
        chambre({
          ...{
            t,
            h: HEURES.nuit,
            eau: -40,
            sec: 1,
            etoiles: 0.95,
            poissons: [],
            clair: 0.6,
            jour: '#8fb4cc',
            reflets: 0,
            lampe: 0,
            nuit: 0,
          },
          ...{ braise: 0.95, sansElle: 1, sansLanterne: 1, sansBaton: 1, sansBottes: 1, sansCire: 1 },
        }),
      );
      crochet(X, Y);
      if (this.feu) lumiere(() => halo('#ffb454', W * 0.84, 216, 210, 0.34 * (0.96 + 0.04 * Math.sin(t * 11)), 8));
      /* là où elle le tient : au col ; tout part de là */
      const l = CIRE_GRAND,
        [px, py] = [X + 6.5 * l + 16 * tire + 54 * part, Y + 13 * l + 5 * tire - 13 * leve + 236 * part],
        k = 1 + 0.3 * part,
        r = 0.05 * tire + 0.34 * part;
      placer(px, py, l * k, r, () => placer(-6.5, -13, 1, 0, () => grandCire(tire, nuit(0.13))));
      sonBras(px + 3 + 46 * (1 - vient), py + 10 + 150 * (1 - vient), entre(-0.5, -0.3, vient) + 0.3 * part, {
        serre: t > 0.64,
        teinte: nuit(0.2),
      });
    });
  },
};
/* la barre de bronze et son crochet */
function crochet(x, y) {
  rect('#0d1626', x - 42, y + 2.4, 84, 4, 0.5);
  rect('#8d6a34', x - 42, y - 2.4, 84, 4.8);
  rect('#d9a04a', x - 42, y - 2.4, 84, 1.5);
  for (const u of [-36, 36]) rond('#f0bd62', x + u, y, 1.7, 1.7, 1, 8);
  poly('#8d6a34', [
    x - 3,
    y - 4,
    x + 3,
    y - 4,
    x + 2.4,
    y + 9,
    x + 4.6,
    y + 12,
    x + 4.6,
    y + 8,
    x + 7.4,
    y + 8,
    x + 7.4,
    y + 14,
    x + 3.4,
    y + 17,
    x - 1.4,
    y + 15,
    x - 3,
    y + 9,
  ]);
  poly('#f0bd62', [x - 3, y - 4, x - 1.2, y - 4, x - 1.2, y + 9.4, x + 1.4, y + 14, x - 1.4, y + 15, x - 3, y + 9]);
}
/* le ciré et le suroît, les mêmes que dans la chambre, de près : le crochet est en (0, 0). tire : de combien sa main en fronce le col */
const CIRE_GRAND = 3.5;
function grandCire(tire, teinte) {
  const p = (c, ...q) => poly(teinte(c), q),
    [J1, J2, J3, J4, J5] = ['#ffe07a', '#ffcf3f', '#e6ad30', '#c98e1f', '#8f611a'];
  /* les manches, le long du corps */
  p(J4, -8, 13, -10.6, 17, -12.6, 31, -12.2, 38.6, -8, 39, -7.4, 22);
  p(J5, -8, 13, -9.4, 16, -9.6, 38.8, -8, 39, -7.4, 22);
  p(J2, 8, 13, 10.8, 17, 12.8, 31, 12.4, 38.6, 8.2, 39, 7.4, 22);
  p(J3, 8, 13, 9, 15, 9.4, 38.8, 8.2, 39, 7.4, 22);
  p(J4, 8.2, 36.4, 12.5, 36, 12.4, 38.6, 8.2, 39);
  /* le corps, puis ses plis */
  p(J2, -5, 10, 5, 10, 8.4, 13.4, 9.4, 22, 10.6, 47, 4.4, 49.6, -3.6, 48.2, -10.4, 49, -9.2, 22, -8.4, 13.4);
  p(J4, -5, 10, -1.6, 10, -2.4, 24, -3.6, 48.2, -10.4, 49, -9.2, 22, -8.4, 13.4);
  p(J5, -5.4, 20, -4.6, 20, -5, 48.5, -7.2, 48.7);
  p(J3, -1.6, 10, 0, 10, -0.2, 48.6, -3.6, 48.2, -2.4, 24);
  p(J4, 4.2, 22, 5, 21, 6.4, 48.8, 4.4, 49.6);
  p(J1, 6, 17, 7.4, 16, 9.2, 46, 7.8, 47.8);
  /* la patte, et ses boutons */
  p(J3, 0.4, 11, 3, 11, 3.2, 49, 0.4, 48.7);
  p(J1, 2.4, 11, 3, 11, 3.2, 49, 2.6, 48.9);
  /* sa main le fronce : les plis courent vers elle */
  if (tire > 0.02)
    for (const [a, b, c, d] of [
      [-6, 17.6, -4.6, 18.8],
      [-1.4, 25, 0.2, 25.4],
      [5, 27, 6.2, 26.6],
      [8.9, 21, 9.1, 19.4],
    ])
      poly(teinte(J4), [6.5, 12.4, a, b, c, d, 7, 13.6], 0.85 * tire);
  for (let y = 19; y < 47; y += 7.4)
    p('#33222c', 1, y - 0.8, 1.9, y - 1.1, 2.5, y - 0.3, 2.3, y + 0.7, 1.3, y + 0.9, 0.8, y + 0.2);
  /* le rabat d'une poche */
  p(J3, 4.6, 30, 9.2, 29.4, 9.4, 32.6, 4.8, 33.4);
  p(J5, 4.8, 33.4, 9.4, 32.6, 9.4, 33.2, 4.8, 34);
  /* le col, debout */
  p(J4, -5.4, 11.6, -4.6, 7.6, 0.4, 9, -0.6, 13.6);
  p(J3, 0.4, 9, 4.8, 7.4, 6, 11.4, 1.4, 14);
  p(J1, 3.4, 7.9, 4.8, 7.4, 6, 11.4, 5, 11.9);
  /* le suroît, posé dessus : la calotte, son ruban, le bord */
  p(J2, -5.6, 5.4, -4.8, 0.6, -2.4, -1.6, 2, -1.8, 4.8, -0.2, 5.8, 5.4);
  p(J4, -5.6, 5.4, -4.8, 0.6, -2.4, -1.6, -2.2, 5.4);
  p(J1, 2, -1.8, 4.8, -0.2, 5.8, 5.4, 3.6, 5.4);
  p(J5, -5.8, 4.7, 6, 4.7, 6.2, 5.8, -6, 5.8);
  p(J2, -10.2, 9, -6, 5.6, 6.2, 5.6, 10.4, 8.8, 6.4, 10.2, 0, 10.8, -6.2, 10.3);
  p(J4, -10.2, 9, -6, 5.6, -2, 5.6, -2.6, 10.6, -6.2, 10.3);
  p(J1, 4.4, 5.6, 6.2, 5.6, 10.4, 8.8, 8.2, 9.5);
}

/* ── L'AMPOULE ── Un des panneaux de l'optique est une porte. Elle l'ouvre : la fumée sort, et derrière le verre taillé, l'ampoule a crevé. Elle est grosse comme sa tête, c'est celle d'un phare. */
const PANNEAU = { x: 74, l: 138, haut: -14, bas: 196, poignee: 122 }; // depuis le milieu de l'ampoule : ses gonds à droite, sa largeur
export const AMPOULE = {
  cle: 'ampoule',
  duree: 5.4,
  bruits: [
    [0.75, 'choc', 0.25, 'fer'],
    [2.3, 'choc', 0.2, 'fer'],
  ],
  dessine(t) {
    const { W } = T,
      X = W * 0.46,
      Y = 86,
      zoom = 1 + 0.06 * doux(t, 0.8, 5.4),
      ouvre = doux(t, 0.85, 2.35),
      nuit = c => mix16(c, '#24406a', 0.36);
    rect('#0b1424', -10, -10, W + 20, 220);
    placer(X * (1 - zoom), 100 * (1 - zoom), zoom, 0, () => {
      /* le fond de l'optique : les anneaux de verre d'en face, éteints */
      for (let i = 11; i >= 0; i--) {
        const r = 58 + i * 13;
        rond(melange(i % 2 ? '#14263c' : '#1d3650', '#2c5068', borne(0.8 - i * 0.07, 0, 1)), X + 6, Y - 6, r, r, 1, 44);
      }
      /* le culot et sa douille */
      rect('#2c3346', X - 25, 152, 50, 60);
      rect('#4b566e', X - 25, 152, 12, 60);
      rect('#5f6c86', X - 29, 146, 58, 9);
      rect('#8b98b0', X - 29, 146, 58, 2);
      /* le pas de vis, dans sa bague : les filets penchent, la bague les arrête */
      rect('#8d6a34', X - 17, 128, 34, 18.5);
      dans([X - 17, 128, X + 17, 128, X + 17, 146.5, X - 17, 146.5], () => {
        for (let i = -1; i < 4; i++) {
          poly('#c98f3e', [X - 17, 129 + i * 5, X + 17, 131 + i * 5, X + 17, 134.4 + i * 5, X - 17, 132.4 + i * 5]);
          poly('#f0bd62', [X - 17, 129 + i * 5, X - 5, 129.7 + i * 5, X - 5, 131.6 + i * 5, X - 17, 130.9 + i * 5]);
        }
        rect('#5c4322', X + 9, 128, 8, 19, 0.4);
      });
      verreCreve(X, Y, t);
      /* la fumée : enfermée, elle stagne ; la porte ouverte, elle s'en va vers nous */
      for (let i = 0; i < 12; i++) {
        const q = (t * 0.2 + i / 12) % 1;
        rond(
          '#aebfcd',
          X + 10 + Math.sin(q * 6 + i * 2) * 13 * q - ouvre * q * 22,
          58 - q * 74,
          3 + q * (13 + 9 * ouvre),
          undefined,
          0.22 * (1 - q) * doux(q, 0, 0.12),
          9,
          i,
        );
      }
      if (this.feu) lumiere(() => halo('#ffb454', -20, 214, 190, 0.3 * (0.95 + 0.05 * Math.sin(t * 12)), 8));
      /* devant : les deux panneaux voisins, qui ne s'ouvrent pas, puis la porte */
      const g = X + PANNEAU.x - PANNEAU.l,
        d = X + PANNEAU.x;
      verreTaille((u, v) => [g - 4 - (1 - u) * 150, v], 1);
      verreTaille((u, v) => [d + 4 + u * 150, v], 1);
      for (const x of [g - 7, d]) {
        rect('#4a3620', x, -10, 7, 220);
        rect('#8d6a34', x, -10, 2.2, 220);
      }
      const angle = ouvre * 1.42,
        /* un point de la porte : u de ses gonds (1) à son bord libre (0). Ouverte, ce bord vient vers nous, donc il grandit. */
        P = (u, v) => {
          const w = 1 - u,
            k = 1 + 0.4 * Math.sin(angle) * w;
          return [d - w * PANNEAU.l * Math.cos(angle) * k, 91 + (v - 91) * k];
        };
      verreTaille(P, 0.94);
      /* son cadre de bronze */
      const { haut, bas } = PANNEAU,
        barre = (u0, v0, u1, v1, c) => poly(c, [...P(u0, v0), ...P(u1, v0), ...P(u1, v1), ...P(u0, v1)]);
      barre(0, haut, 0.05, bas, '#b98236');
      barre(0, haut, 0.016, bas, '#f0bd62');
      barre(0, bas - 7, 1, bas, '#8d6a34');
      barre(0, bas - 7, 1, bas - 5, '#d9a04a');
      barre(0, haut, 1, haut + 7, '#8d6a34');
      const [px, py] = P(0.035, PANNEAU.poignee);
      rond('#5c4322', px, py + 1, 5.4, 6.4, 1, 12);
      rond('#f0bd62', px - 0.6, py - 0.4, 3.8, 4.8, 1, 12);
      /* sa main : elle prend la poignée, tire la porte à elle, et la lâche */
      const vient = doux(t, 0, 0.7),
        part = doux(t, 2.5, 3.5),
        x = px + 2 + 26 * (1 - vient) + 46 * part,
        y = py + 9 + 80 * (1 - vient) + 96 * part,
        a = entre(-0.42, -0.2, ouvre);
      sonBras(x, y, a, { cire: this.cire, serre: t > 0.68 && t < 2.62, teinte: nuit });
    });
  },
};
/* un panneau de verre taillé : des anneaux autour d'une lentille, des lames couchées en haut et en bas. P place un point (u de 0 à 1, v en hauteur). On voit mal au travers. */
function verreTaille(P, a) {
  const { haut, bas } = PANNEAU,
    bande = (v0, v1, c, q) => poly(c, [...P(0, v0), ...P(1, v0), ...P(1, v1), ...P(0, v1)], q);
  bande(haut, bas, '#1c3650', 0.8 * a);
  for (let i = 0; i < 4; i++)
    for (const [v, s] of [
      [haut + 9 + i * 7, 1],
      [bas - 9 - i * 7, -1],
    ]) {
      bande(v, v + 5.4 * s, i % 2 ? '#2a4d66' : '#23435c', 0.75 * a);
      bande(v, v + 1.2 * s, '#5f8aa0', 0.6 * a);
    }
  for (let i = 6; i >= 0; i--) {
    const r = 9 + i * 8,
      p = [];
    for (let k = 0; k < 40; k++)
      p.push(...P(borne(0.5 + (Math.cos((k / 40) * TAU) * r) / PANNEAU.l, 0.02, 0.98), 91 + Math.sin((k / 40) * TAU) * r));
    poly(i % 2 ? '#24465f' : '#38637a', p, 0.62 * a);
  }
  lumiere(() => {
    for (const [u, w, q] of [
      [0.2, 0.09, 0.13],
      [0.34, 0.03, 0.16],
      [0.74, 0.05, 0.1],
    ])
      poly('#9fc6dc', [...P(u + 0.12, haut), ...P(u + 0.12 + w, haut), ...P(u - 0.12 + w, bas), ...P(u - 0.12, bas)], q * a);
  });
}
const mix16 = (a, b, k) =>
  '#' +
  melange(a, b, k)
    .map(v => Math.round(v).toString(16).padStart(2, '0'))
    .join('');
/* le ballon de verre noirci, ouvert d'un côté comme un œuf ; dedans, le filament rompu */
function verreCreve(X, Y, t) {
  const R = [
      [-16, 46],
      [-17, 38],
      [-27, 26],
      [-37, 8],
      [-39, -10],
      [-34, -28],
      [-22, -42],
      [-6, -48],
    ],
    cassure = [
      [3, -44],
      [-1, -33],
      [9, -30],
      [6, -18],
      [19, -19],
      [18, -6],
      [30, -8],
      [38, -2],
    ],
    fin = [
      [36, 10],
      [27, 26],
      [17, 38],
      [16, 46],
    ],
    pose = L => L.flatMap(([x, y]) => [X + x, Y + y]);
  /* le fond du ballon, vu par le trou : il manque un grand morceau */
  poly('#3d5a70', pose([...R, [1, -46], [10, -40], [15, -31], [26, -30], [30, -19], [38, -12], [38, -2], ...fin]), 0.7);
  /* les deux tiges, et le filament qui pend */
  trait('#8a94a8', X - 7, Y + 44, 1.3, X - 12, Y - 8, 1);
  trait('#8a94a8', X + 7, Y + 44, 1.3, X + 12, Y - 8, 1);
  trait('#5f6c86', X - 9, Y + 22, 1, X + 9, Y + 22, 1);
  const w = Math.sin(t * 5) * Math.exp(-t * 0.4) * 3;
  const fil = [
    [X - 12, Y - 8],
    [X - 8, Y - 14],
    [X - 6 + w * 0.4, Y - 6],
    [X - 2 + w, Y - 1],
    [X - 1 + w * 1.4, Y + 8],
  ];
  for (let i = 1; i < fil.length; i++) trait('#d9c8a4', ...fil[i - 1], 0.7, ...fil[i], 0.6);
  trait('#d9c8a4', X + 12, Y - 8, 0.7, X + 8, Y - 13, 0.6);
  const braise = Math.exp(-t * 0.35);
  lumiere(() => {
    halo('#ff7a3d', X - 1 + w * 1.4, Y + 8, 13, 0.8 * braise, 5);
    halo('#ff7a3d', X + 8, Y - 13, 10, 0.7 * braise, 5);
  });
  /* le verre : fumé, plus noir vers le haut, et ses éclats de lumière */
  const verre = [...R, ...cassure, ...fin];
  poly('#3a3f55', pose(verre), 0.72);
  poly('#17141f', pose([R[4], R[5], R[6], R[7], ...cassure.slice(0, 4), [-8, -10], [-24, -2]]), 0.75);
  poly(
    '#5d6a86',
    pose([
      [-33, 6],
      [-34, -12],
      [-29, -24],
      [-25, -20],
      [-28, -8],
      [-26, 8],
    ]),
    0.6,
  );
  poly(
    '#5d6a86',
    pose([
      [22, 26],
      [31, 9],
      [28, 6],
      [18, 24],
    ]),
    0.45,
  );
  for (let i = 1; i < cassure.length; i++)
    trait('#c3d6e2', X + cassure[i - 1][0], Y + cassure[i - 1][1], 0.7, X + cassure[i][0], Y + cassure[i][1], 0.7);
  /* des éclats sont tombés sur la douille */
  for (const [x, y, r, a] of [
    [24, 142, 4, 0.3],
    [-22, 143, 3, 1.2],
    [31, 144, 2.4, 2],
  ])
    poly(
      '#8fa9bb',
      [0, 2.2, 4.3].flatMap(q => [X + x + Math.cos(a + q) * r, y + Math.sin(a + q) * r * 0.7]),
      0.8,
    );
}
