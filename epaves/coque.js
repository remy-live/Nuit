/* ═════════════ LA COQUE DU NAVIRE ═════════════
   On ne voit que son flanc du fond, de l'intérieur. C'est une vraie forme : une demi-largeur à chaque endroit, des bordages qui suivent sa courbe de la quille à la lisse, des membrures qui s'arrondissent avec elle. L'œil est au milieu de l'image : ce qui est au fond paraît un peu plus petit, et glisse un peu quand on avance.
   Le bois est vieux : des planches manquent, d'autres finissent en échardes, et chacune a pris sa teinte. */
import { borne, doux, entre, hasard, melange } from '../film/dessin.js';
import { CALE, CLOISON, PILE, PROUE, PUITS, gaillard, pont, quille, suite } from './plan.js';

const { sin, cos, PI, pow, abs } = Math;
export const BOIS = {
  nuit: '#1f1730',
  creux: '#2b1e38',
  sombre: '#3b2940',
  moyen: '#4d3548',
  clair: '#634553',
  coupe: '#7b5052',
  arete: '#b08468',
  ombre: '#33243b',
};
const [DEBUT, FIN] = [14.2, 52.9],
  RANGS = 11,
  RECUL = 34, // de l'œil au milieu du navire, en mètres
  ENTRAXE = 1.28; // d'une membrure à l'autre
/* là où les bordages sont partis : [rang, de, à] */
const TROUS = [
  [10, 19.4, 33.8],
  [9, 20.8, 27.4],
  [9, 29.6, 32.6],
  [8, 22.4, 25.1],
  [10, 14, 15.1],
  [10, 38.8, 41.6],
];
/* la lisse : haute à la poupe, basse au milieu, haute au gaillard */
export const lisse = u =>
  entre(
    entre(7.1 + 1.25 * doux(u, 14, 15.4), pont(u) + 0.95, doux(u, 17, 19.4)),
    gaillard(u) + 0.75,
    doux(u, CLOISON.de - 0.8, CLOISON.de + 0.1),
  );
const demiLargeur = u => {
  const [loin, forme] = u > 31 ? [22.6, 2.6] : [18.6, 5];
  return 4.7 * pow(borne(1 - pow(abs(u - 31) / loin, forme), 0, 1), 0.7);
};
/* le tour d'une membrure, de la quille (s = 0) à la lisse (1) : rend [à quelle distance au fond, à quelle hauteur] */
const tour = (u, s) => {
  const bas = quille(u) + 0.35,
    H = Math.max(0, lisse(u) - bas),
    B = demiLargeur(u),
    BOUCHAIN = 0.6;
  if (s < BOUCHAIN) {
    const a = ((s / BOUCHAIN) * PI) / 2;
    return [B * pow(sin(a), 0.8), bas + 0.5 * H * (1 - cos(a))];
  }
  const t = (s - BOUCHAIN) / (1 - BOUCHAIN);
  return [B * (1 - 0.05 * t * t), bas + H * (0.5 + 0.5 * t)];
};

/* le flanc, vu de cet œil : rend ce qu'il faut peindre, [couleur, points en mètres, opacité], dans l'ordre ; et son contour */
export function flanc(oeil) {
  const L = [],
    peint = (c, p, a = 1) => L.push([c, p, a]),
    /* un point à la distance z au fond, là où on le voit */
    vu = (u, v, z) => {
      const k = RECUL / (RECUL + z);
      return [oeil[0] + (u - oeil[0]) * k, oeil[1] + (v - oeil[1]) * k];
    },
    sur = (u, s) => {
      const [z, v] = tour(u, s);
      return vu(u, v, z);
    },
    ligne = (s, a, b, pas = 0.8) => suite(() => 0, a, b, pas).map(([u]) => sur(u, Math.max(0, s))),
    ruban = (haut, bas) => [...haut, ...bas.slice().reverse()],
    /* ce qui reste d'un rang entre a et b */
    reste = (rang, a, b) => {
      let M = [[a, b]];
      for (const [r, c, d] of TROUS)
        if (r === rang)
          M = M.flatMap(([p, q]) => [
            [p, Math.min(q, c)],
            [Math.max(p, d), q],
          ]).filter(([p, q]) => q - p > 0.15);
      return M;
    },
    casse = (rang, u) => TROUS.some(([r, a, b]) => r === rang && (abs(u - a) < 0.01 || abs(u - b) < 0.01));

  /* tout à l'arrière, le tableau : la coque s'y referme */
  peint(BOIS.creux, [
    ...suite(quille, 13.75, 15.5),
    ...Array.from({ length: 11 }, (_, i) => sur(DEBUT + 0.1, i / 10)),
    [13.75, pont(13.75)],
  ]);
  /* derrière les planches, du noir : on ne voit pas le jour entre deux bordages */
  for (let i = 0; i < RANGS; i++)
    for (const [a, b] of reste(i, DEBUT + 0.05, FIN))
      peint(
        BOIS.nuit,
        ruban(ligne((i + 1) / RANGS - 0.012, a, b), ligne(i / RANGS - (i && !TROUS.some(t => t[0] === i - 1) ? 0.03 : 0), a, b)),
      );
  /* un rang est fait de longues planches, bout à bout ; chacune a vieilli à sa façon */
  const planche = (i, k, a, b) => {
    const [s0, s1] = [i / RANGS, (i + 1) / RANGS],
      s = q => entre(s0, s1, q),
      ton = melange(
        melange(BOIS.sombre, BOIS.moyen, 0.75 - 0.07 * i),
        hasard(i, k + 5) > 0.5 ? BOIS.clair : BOIS.creux,
        0.1 + 0.16 * hasard(i, k + 9),
      );
    for (const [c, d] of reste(i, a, b)) {
      const haut = ligne(s1 - 0.004, c, d),
        bas = ligne(s0 + 0.008, c, d);
      if (casse(i, d)) haut.push(sur(d + 0.34, s1 - 0.03), sur(d + 0.06, s(0.62)), sur(d + 0.5, s(0.4)));
      if (casse(i, c)) haut.unshift(sur(c - 0.16, s(0.3)), sur(c + 0.12, s(0.5)), sur(c - 0.42, s(0.74)));
      peint(ton, ruban(haut, bas));
      if (d - c < 2) continue;
      /* le fil du bois, à peine */
      const [e, f] = [entre(c, d, 0.15 + 0.2 * hasard(k, i)), entre(c, d, 0.55 + 0.35 * hasard(k, i + 3))],
        q = s(0.35 + 0.3 * hasard(k, i + 7)),
        fil = Array.from({ length: 7 }, (_, j) => j / 6);
      peint(
        BOIS.creux,
        ruban(
          fil.map(t => sur(entre(e, f, t), q)),
          fil.map(t => sur(entre(e, f, t), q + 0.011 * sin(PI * t))),
        ),
        0.45,
      );
    }
  };
  for (let i = 0; i < RANGS; i++)
    for (let u = DEBUT, k = 0; u < FIN; k++) {
      const v = Math.min(FIN, u + 4.6 + 2.8 * hasard(i, k));
      planche(i, k, u, v);
      u = v;
    }
  /* les serres : deux longues pièces qui tiennent les membrures entre elles */
  for (const [s, e, a, b, c] of [
    [0.72, 0.035, 15, 52, BOIS.moyen],
    [0.4, 0.04, 16, 51, BOIS.sombre],
  ]) {
    const haut = ligne(s + e, a, b);
    peint(c, ruban(haut, ligne(s, a, b)));
    peint(
      BOIS.clair,
      ruban(
        haut,
        haut.map(([u, v]) => [u, v - 0.05]),
      ),
      0.7,
    );
  }
  /* les membrures. Au-dessus de la cale, où les planches sont parties, elles sont nues, et cassées où elles ont pu */
  for (let j = 0, u = 15; u <= 52; u = 15 + ++j * ENTRAXE) {
    const nue = u > CALE.de + 0.6 && u < CALE.a - 0.4,
      jusque = nue ? 0.9 + 0.32 * hasard(j, 2) : 1,
      [G, D, clair, ombre] = [[], [], [], []];
    for (let q = 0; q <= 12; q++) {
      const s = (jusque * q) / 12,
        w = 0.13 * (1.15 - 0.35 * s),
        c = u + 0.05 * sin(j * 2.1 + s * 4),
        [x, y] = s > 1 ? vu(c, lisse(u) + (s - 1) * 6, demiLargeur(u) * 0.95) : sur(c, s);
      G.push([x - w, y]);
      D.push([x + w, y]);
      clair.push([x - w + 0.075, y]);
      ombre.push([x + w + 0.16, y - 0.03]);
    }
    /* son ombre tombe sur les planches, pas sur le ciel */
    const n = nue ? 9 : 13;
    peint(BOIS.nuit, ruban(D.slice(0, n), ombre.slice(0, n)), 0.35);
    const [x, y] = G.at(-1),
      pointe = nue
        ? [
            [x + 0.02, y + 0.34],
            [x + 0.1, y + 0.1],
            [x + 0.19, y + 0.22],
          ]
        : [];
    peint(melange(BOIS.creux, BOIS.sombre, 0.4), ruban([...G, ...pointe], D));
    peint(BOIS.clair, ruban(G, clair), 0.75);
  }
  /* une cloison en travers : on la voit de biais, d'un côté ou de l'autre */
  const cloison = (u, haut) => {
    const P = [[u, quille(u) + 0.4]];
    for (let q = 1; q <= 10; q++) {
      const [z, v] = tour(u, q / 10);
      P.push(vu(u, Math.min(v, haut), z));
      if (v > haut) break;
    }
    peint(BOIS.ombre, [...P, [u, haut]]);
    for (const q of [0.45, 0.6, 0.75, 0.9]) {
      const [z, v] = tour(u, q),
        h = Math.min(v, haut);
      peint(BOIS.nuit, [vu(u, h, z), vu(u, h - 0.05, z), [u, h - 0.05], [u, h]], 0.5);
    }
  };
  for (const u of [CALE.de, CALE.a, PUITS.de, PILE.a]) cloison(u, pont(u) - 0.1);
  cloison(CLOISON.de, gaillard(CLOISON.de) - 0.12);
  /* le dessous des ponts */
  for (const [f, a, b] of [
    [pont, 14.6, CALE.de],
    [pont, CALE.a, PILE.a],
    [gaillard, 43.3, 52.4],
  ]) {
    const pres = suite(f, a, b, 0.8).map(([u, v]) => [u, v - 0.12]);
    peint(
      BOIS.creux,
      ruban(
        pres,
        pres.map(([u, v]) => vu(u, v, tour(u, 0.8)[0])),
      ),
    );
  }
  return {
    L,
    contour: ruban(
      suite(u => quille(u) + 0.2, 13.9, PROUE - 0.4, 0.5),
      ligne(1, DEBUT, FIN),
    ),
    /* des points au ras de la lisse, pour y nouer un cordage */
    noeud: u => sur(u, 1),
    vu,
  };
}
