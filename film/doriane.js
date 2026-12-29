/* ═════════════ DORIANE, DANS LE FILM ═════════════ la même que dans le jeu : son corps, son visage, ses mains. Le film ne dit que la pose et la lumière. */
import { T, nocturne, placer, poly, teinte } from './dessin.js';
const lumiereDuFilm = c => teinte(nocturne(c));
const avec =
  f =>
  (g, ...a) => {
    const avant = [G, TEINTE];
    G = g;
    TEINTE = T.nuit ? lumiereDuFilm : null;
    f(...a);
    [G, TEINTE] = avant;
  };
export const MODELE = { corps: avec(o => corps(o)), tresse: avec((...a) => tresse(...a)) };
export const VISAGE = (g, o) => PORTRAIT(g, o);
/* les mains à plat, les doigts vers le haut, vues du dos */
const APLAT = {
  s: 0,
  doigts: [
    [[4, 6, 4], [4, 6, 4], 12.7],
    [[3, 5, 4], [3, 5, 4], 2.4],
    [[4, 6, 5], [4, 6, 5], -7],
    [[6, 8, 6], [6, 8, 6], -21],
  ],
  pouce: { d: [0.62, 0.78, 0.12], n: [-0.72, 0.42, 0.55], ouvert: [0, 6, 3], serre: [0, 6, 3] },
};
/* la même, refermée sur une poignée ou un bord */
const PRISE_DE_DOS = {
  s: 1,
  doigts: [
    [[50, 62, 34], [50, 62, 34], 7],
    [[54, 64, 34], [54, 64, 34], 2],
    [[58, 64, 34], [58, 64, 34], -3],
    [[62, 64, 36], [62, 64, 36], -9],
  ],
  pouce: { d: [0.62, 0.78, 0.3], n: [-0.72, 0.42, 0.55], ouvert: [10, 22, 18], serre: [10, 22, 18] },
};
const DOS = M3.ry(Math.PI);
/* o.serre : elle tient quelque chose */
export const mainAPlat = (x, y, s, { serre, ...o } = {}) =>
  uneMain(T.g, {
    ...(serre ? { cle: 'prise', pose: PRISE_DE_DOS } : { cle: 'a plat', pose: APLAT }),
    R: DOS,
    x,
    y,
    s,
    teinte: T.nuit ? c => hexa(nocturne(c)) : null,
    ...o,
  });
/* sa tête des gros plans, vue de n'importe où : posée en (x, y), tournée de a dans l'image */
export const teteSeule = (x, y, s, a, o) => {
  const { g } = T;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  TETE(g, { coiffure: 'natte', vent: 0, t: 0, reg: 0, col: 0, natte: 0, teinte: T.nuit ? c => hexa(nocturne(c)) : null, ...o });
  g.restore();
};
const hexa = c => (typeof c === 'string' ? c : '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''));
/* sa tête vue de dos : à la mesure de ses épaules et de ses mains. f dessine autour de la nuque, comme si elle était plus grande. */
export const deSaTete = f => placer(0, -19.6 * (1 - 0.82), 0.82, 0, f);
/* Doriane de dos, à mi-corps, comme dans l'intro. o.mains : ce qu'elle tient devant elle, peint avant son corps ; o.natte : le chemin de sa tresse ; o.ton : la lumière du tableau ; o.cire : elle a mis son ciré et son suroît ; o.tourne : sa tête tourne, en radians, vers la droite de l'image si c'est positif */
export const deDos = (x, y, s, { souffle = 0, t = 0, ton = c => c, mains, leves, natte, cire, tourne = 0 }) =>
  placer(x, y, s, 0, () => {
    const b = souffle * 0.25,
      p = (c, q, a) => poly(ton(c), q, a),
      [c1, c2, c3, c4] = cire ? ['#ffd24a', '#d9a02e', '#e8b638', '#b98222'] : ['#4488aa', '#2f6688', '#3a7698', '#28587a'];
    /* les bras levés : l'avant-bras monte devant elle, on le voit derrière l'épaule ; le bras, lui, vient vers nous et paraît court */
    const manche = (c, [x, y], l, [u, v], m) => {
      const d = Math.hypot(u - x, v - y),
        [a, b] = [(v - y) / d, (x - u) / d];
      p(c, [
        x + a * l,
        y + b * l,
        u + a * m,
        v + b * m,
        u + a * m * 0.4 + ((u - x) / d) * m,
        v + b * m * 0.4 + ((v - y) / d) * m,
        u - a * m * 0.4 + ((u - x) / d) * m,
        v - b * m * 0.4 + ((v - y) / d) * m,
        u - a * m,
        v - b * m,
        x - a * l,
        y - b * l,
      ]);
    };
    const COTES = [
      [-1, c1, c2],
      [1, c3, c4],
    ];
    if (leves)
      COTES.forEach(([f, clair, sombre], i) => {
        const { coude, main } = leves[i];
        manche(sombre, [f * coude[0], coude[1]], 3.2, [f * main[0], main[1]], 2.5);
        manche(clair, [f * (coude[0] + 0.7), coude[1]], 1.9, [f * (main[0] + 0.6), main[1]], 1.4);
      });
    mains?.();
    if (leves)
      COTES.forEach(([f, clair, sombre], i) => {
        const { coude } = leves[i];
        manche(sombre, [f * 6.4, -14.4 - b], 4.1, [f * coude[0], coude[1]], 3.4);
        manche(clair, [f * 6.4, -15 - b], 3, [f * coude[0], coude[1] - 0.8], 2.1);
        /* l'épaule : elle coule du cou jusqu'au bras, d'un seul tenant */
        p(
          clair,
          [4.4, -17.9 - b, 7.6, -16.9 - b, 10.1, -14.9 - b, 11.9, -11.6, 9.6, -9.4, 6.4, -10.6].map((v, q) =>
            q % 2 ? v : v * f,
          ),
        );
      });
    /* du haut de l'épaule au coude ; plus bas, on ne voit que sa taille */
    for (const [f, clair, sombre] of leves ? [] : COTES) {
      const P = (...q) => q.map((v, i) => (i % 2 ? v : f * v));
      p(sombre, P(4.6, -17.6 - b, 7.4, -16.7 - b, 9.8, -14.9 - b, 11, -11.4, 11.3, -5.6, 10.5, 0.6, 8.8, 2.4, 6.6, 1.2, 5.6, -5));
      p(clair, P(4.6, -17.6 - b, 7.4, -16.7 - b, 9.8, -14.9 - b, 11, -11.4, 9, -10.8, 6.2, -12.2));
      p(clair, P(11, -11.4, 9, -10.8, 9.3, -4, 8.8, 2.4, 10.5, 0.6, 11.3, -5.6), 0.5);
    }
    /* le dos, qui se resserre à la taille ; sa moitié gauche est au clair */
    const cote = [-7, -16.6 - b, -4, -18.4 - b],
      flanc = [-6.6, 14, -5.7, 1, -7.2, -9];
    p(c2, [...cote, 4, -18.4 - b, 7, -16.6 - b, 7.2, -9, 5.7, 1, 6.6, 14, ...flanc]);
    p(c1, [...cote, -0.4, -18.2 - b, -1.4, -4, -1.8, 14, ...flanc]);
    if (!cire) {
      /* les bretelles : elles se rejoignent entre les épaules */
      p('#e8623f', [-5.1, -17.8 - b, -3.5, -18.5 - b, 0.9, -6.6, -0.9, -6.2]);
      p('#c24a34', [5.1, -17.8 - b, 3.5, -18.5 - b, -0.9, -6.6, 0.9, -6.2]);
      p('#d9563a', [-0.95, -6.8, 0.95, -6.8, 0.8, 14, -0.8, 14]);
      p('#8c6530', [-1.4, -7.6, 1.4, -7.6, 1.2, -5.4, -1.2, -5.4]);
    } else {
      /* la couture du ciré, sa ceinture */
      p(c4, [-0.35, -18 - b, 0.35, -18 - b, 0.3, 14, -0.3, 14], 0.6);
      p('#7a5418', [-5.9, 0.4, 5.9, 0.4, 5.8, 2.4, -5.8, 2.4]);
    }
    /* le col, le cou, les cheveux tirés vers la nuque */
    p('#cb9077', [-2.5, -17, 2.5, -17, 2.1, -22, -2.1, -22]);
    p(cire ? '#ff8a63' : '#9cc7d3', [-5, -18, 0, -16.2, 5, -18, 3.8, -20.4, 0, -19.4, -3.8, -20.4]);
    /* la tête est une boule un peu plus longue que large : quand elle tourne, ce qui est derrière glisse d'un côté, et la joue paraît de l'autre */
    const [co, si] = [Math.cos(tourne), Math.sin(tourne)],
      LARGE = 5.7,
      large = Math.hypot(co, si * 1.14),
      glisse = q => q.map((v, i) => (i % 2 ? v : v * co - Math.sqrt(Math.max(0, LARGE * LARGE - v * v)) * si * 0.9)),
      bord = q => q.map((v, i) => (i % 2 ? v : v * large));
    deSaTete(() => {
      if (tourne) {
        const f = Math.sign(tourne),
          q = Math.abs(si),
          P = L => L.map((v, i) => (i % 2 ? v : f * v));
        /* la tempe, la joue, la mâchoire */
        p(
          '#cb9077',
          P([3, -28.6, 5.3 + q * 0.7, -28.4, 5.5 + q * 1.5, -25.4, 4.9 + q * 1.7, -22.6, 3 + q * 1.8, -20.6, 1, -20.2]),
        );
      }
      p(
        '#130a26',
        bord([
          -5.8, -26, -5.4, -30.6, -3, -33.8, 0.6, -34.6, 4, -33.2, 5.6, -30, 5.6, -25.6, 4.2, -21.8, 1.6, -19.6, -1.8, -19.6,
          -4.6, -22,
        ]).map((v, i) => (i % 2 ? v : v - si * 0.7 * (Math.sign(v) === Math.sign(tourne) ? 2 : 0.4))),
      );
      p('#241c42', glisse([-4.4, -30, -2.4, -32.8, 0.4, -33.6, -0.8, -27, -2.6, -22.4, -4.6, -25.4]));
      p('#1b1336', glisse([0.4, -33.6, 3.4, -32.2, 4.2, -27, 1.8, -21.8, -0.8, -27]));
      if (Math.abs(tourne) > 0.12) {
        /* l'oreille, qui vient vers nous */
        const f = Math.sign(tourne),
          x = f * LARGE * co * 0.94,
          q = Math.min(1, (Math.abs(tourne) - 0.12) * 4);
        p('#b87d68', [
          x - f * 0.9 * q,
          -27.6,
          x + f * 0.2,
          -28.2,
          x + f * 0.7,
          -26.6,
          x + f * 0.1,
          -24.6,
          x - f * 0.5 * q,
          -24.9,
        ]);
      }
      if (cire) {
        /* le suroît : son grand bord descend sur la nuque */
        p(c4, [-9.4, -26.4, -6.4, -31, 6.4, -31, 9.4, -26.4, 5.4, -23.4, 0, -22.4, -5.4, -23.4]);
        p(c3, [-9.4, -26.4, -6.4, -31, 1, -31, -0.6, -22.6, -5.4, -23.4]);
        p(c2, [-6.2, -30.4, -5, -34.8, -1.6, -37, 2.2, -36.8, 5.2, -34.4, 6.2, -30.4, 3, -29.2, -3, -29.2]);
        p(c1, [-6.2, -30.4, -5, -34.8, -1.6, -37, 0.4, -36.9, -0.8, -29, -3, -29.2]);
      }
    });
    /* la natte : au milieu du dos, ou au vent */
    const w = Math.sin(t * 1.1) * 0.25;
    MODELE.tresse(
      T.g,
      natte || [
        [-0.2 - si * 3.4, -21.4],
        [-0.1 - si * 1.4, -17],
        [w * 0.7, -7.6],
      ],
      1.95,
      1.25,
      3,
    );
  });
