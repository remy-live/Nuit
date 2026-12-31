/* ═════════════ UNE BALEINE ═════════════
   Longue de 103, le nez en 50, le bout de la queue en -53 ; le dos vers -17, le ventre vers 14. Le petit et sa mère ont la même forme : seules la taille et la couleur changent.
   Elle a une épaisseur : u va de la queue au nez, v descend, w va vers nous. Son corps est une suite de tranches rondes, qu'on peint de la plus lointaine à la plus proche.
   De profil, c'est un aplat ; quand elle se tourne, elle passe le nez devant nous, et on voit son autre côté.
   Tout suit l'échine : elle se courbe, la queue bat de haut en bas, et dans un virage la tête part la première. */
import { T, borne, entre, melange, placer, poly } from '../film/dessin.js';

/* une ligne du nez à la queue : sa hauteur en u */
const ligne =
  (...L) =>
  u => {
    let i = 0;
    while (i + 4 < L.length && L[i + 2] > u) i += 2;
    const [a, b, c, d] = L.slice(i, i + 4);
    return entre(b, d, borne((u - a) / (c - a), 0, 1));
  };
const EPAULE = 30, // la nageoire est derrière, la tête devant
  DOS = ligne(50, 1, 48, -6, 41, -12.5, 29, -16, 14, -17, -2, -15, -16, -10.5, -27, -5.5, -37, -3),
  DESSOUS = ligne(50, 3.4, 45, 8.4, 34, 12.6, 20, 14, 4, 12.4, -12, 8.6, -26, 3.6, -37, 1.6),
  LARGE = ligne(50, 0.8, 48, 6, 41, 10.4, 29, 13.4, 14, 14.2, -2, 11.6, -16, 6.8, -27, 3, -37, 1.4),
  VENTRE = ligne(50, 2.8, 48, 3.4, 36, 5.6, 20, 7.4, 4, 8.4, -10, 9, -14, 9), // où il commence
  LUNE = ligne(48, -6, 41, -9.4, 29, -13, 15, -14, 0, -12.4, -15, -8.6, -27, -5.5), // où finit la clarté du dos
  TRANCHES = [-37, -27, -21, -16, -9, -2, 6, 14, 22, EPAULE, 35, 41, 45, 48, 50],
  PLIS = [0, 1, 2].map(k => [
    [30, 8.4 + k * 1.6, 12, 9.4 + k * 1.4, 0, 9.6 + k],
    [45 - k, 5.8 + k * 1.5, 30, 8.4 + k * 1.6],
  ]),
  QUEUE = [-35, -2.6, -43, -5.4, -53, -7.6, -47.5, -1.4, -52, 2.4, -43, 1.6, -35, 1.4],
  LOBE = [0, 5, 17, 1, -16, -5, 0], // et combien chacun de ses points s'écarte
  AILERON = [-13, -11, -20, -15.5, -22, -14.6, -21, -8],
  BOUCHE = [50, 1.8, 42, 2.7, 34, 4.7, 31, 3.5],
  OEIL = [32.6, 0.4];
export const EVENT = [22, -16.6]; // par où elle souffle
/* où passe un point de son profil : cambre courbe l'échine (vers le haut quand il est positif), bat balance la queue */
export const echine = ([u, v], { cambre = 0, bat = 0 } = {}) => {
  const q = Math.max(0, -u - 6) / 47,
    a = -cambre * (u / 50) + bat * 0.9 * q;
  return [u * (1 - 0.1 * cambre * cambre) + v * Math.sin(a), 13 * cambre * (u / 50) ** 2 - 13 * bat * q * q + v * Math.cos(a)];
};
/* la peau, à cette hauteur : de combien elle est loin du milieu */
const peau = (u, v) => {
  const [h, b] = [DOS(u), DESSOUS(u)];
  return LARGE(u) * Math.sqrt(Math.max(0, 1 - ((2 * v - h - b) / (b - h || 1)) ** 2));
};
/* ce que l'on voit d'une tranche, entre deux hauteurs : des deux côtés */
const arc = (u, de, a) => {
  const [h, b] = [DOS(u), DESSOUS(u)],
    m = (h + b) / 2,
    r = (b - h) / 2 || 0.1,
    [t0, t1] = [de, a].map(v => Math.asin(borne((v - m) / r, -1, 1))),
    L = [];
  for (let i = 0; i < 7; i++) {
    const t = entre(t0, t1, i / 6),
      w = LARGE(u) * Math.cos(t);
    L.push([u, m + r * Math.sin(t), w], [u, m + r * Math.sin(t), -w]);
  }
  return L;
};
/* ses tranches, une fois pour toutes : sa robe, la clarté du dos, le ventre. Entre deux couleurs, c'est la peau de ce côté-ci qui se voit : la clarté passe derrière la robe là où elle monte vers le nez, devant là où elle descend. */
const CORPS = TRANCHES.slice(0, -1).map((u, i) => {
  const bouts = [u - 0.35, TRANCHES[i + 1] + (i + 2 < TRANCHES.length ? 0.35 : 0)],
    monte = LUNE(bouts[1]) < LUNE(bouts[0]),
    haut = u => Math.max(DOS(u), LUNE(u)),
    bas = u => Math.min(DESSOUS(u), VENTRE(u)),
    pan = (de, a) => (bouts.some(u => a(u) - de(u) > 0.3) ? bouts.map(u => arc(u, de(u), a(u))) : null),
    dos = ['clair', pan(DOS, haut)],
    robe = [
      'robe',
      pan(
        u => Math.max(DOS(u), haut(u) - (monte ? 0 : 0.6)),
        u => Math.min(DESSOUS(u), bas(u) + 0.6),
      ),
    ];
  return { u, bouts, pans: [...(monte ? [dos, robe] : [robe, dos]), ['ventre', pan(bas, DESSOUS)]].filter(p => p[1]) };
});
/* le contour de quelques points */
const contour = L => {
  L.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const moitie = L => {
    const H = [];
    for (const p of L) {
      while (H.length > 1) {
        const [a, b] = [H.at(-2), H.at(-1)];
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        H.pop();
      }
      H.push(p);
    }
    return H.slice(0, -1);
  };
  return [...moitie(L), ...moitie(L.reverse())].flat();
};
/* x, y : son milieu ; s : sa taille ; a : de combien elle pique du nez ; tour : vers où elle regarde, de 0 (à droite) à π (à gauche), en passant face à nous ; virage : la tête part devant ; oeil : ouvert (1), clos (0) ; nageoire : elle rame */
export function peindre(x, y, s, o = {}) {
  const { a = 0, tour = 0, virage = 0, cambre = 0, bat = 0, oeil = 1, nageoire = 0, robe = '#3d5a80' } = o,
    ombre = melange(robe, '#141433', 0.5),
    clair = melange(robe, melange(robe, '#b9d3e4', 0.42), 0.7),
    ventre = melange('#b7c3d6', robe, 0.12),
    pli = melange(ventre, ombre, 0.42),
    b = Math.abs(virage) < 1e-3 ? 1e-3 : virage,
    [ca, sa] = [Math.cos(a), Math.sin(a)];
  /* d'elle à l'image : l'échine, puis le nez qui pique, puis le virage. Tout ce qui est à la même longueur bouge ensemble. */
  const reperes = new Map();
  const repere = u => {
    let R = reperes.get(u);
    if (R) return R;
    const [p, q] = echine([u, 0], { cambre, bat }),
      [p1, q1] = echine([u, 1], { cambre, bat }),
      l = p * ca - q * sa,
      t = tour + (b * l) / 50,
      [c, z] = [Math.cos(t), Math.sin(t)];
    R = {
      ...{ x: (50 / b) * (z - Math.sin(tour)), y: p * sa + q * ca, z: (-50 / b) * (c - Math.cos(tour)) },
      ...{ xv: ((p1 - p) * ca - (q1 - q) * sa) * c, yv: (p1 - p) * sa + (q1 - q) * ca, xw: -z, zw: c },
    };
    reperes.set(u, R);
    return R;
  };
  const vu = ([u, v, w = 0]) => {
    const R = repere(u),
      loin = 1 + (R.z + w * R.zw) / 420;
    return [(R.x + v * R.xv + w * R.xw) * loin, (R.y + v * R.yv) * loin];
  };
  const aplat = (c, L, k) => poly(c, L.flatMap(vu), k),
    paires = L => Array.from({ length: L.length / 2 }, (_, i) => [L[2 * i], L[2 * i + 1]]);
  /* un point de sa peau se voit s'il est tourné vers nous */
  const devant = (u, v, cote) => {
    const t = tour + (b * u) / 50;
    return cote * Math.cos(t) + (peau(u - 1, v) - peau(u + 1, v)) * 0.5 * Math.sin(t) > 0.06;
  };
  /* un trait sur sa peau, là où on le voit */
  const trace = (c, L, l, cote) => {
    const P = [];
    const n = 2 * L.length - 4; // quatre pas d'un point au suivant
    for (let j = 0; j <= n; j++) {
      const i = 2 * Math.min(j >> 2, L.length / 2 - 2),
        k = j / 4 - i / 2,
        [u, v] = [entre(L[i], L[i + 2], k), entre(L[i + 1], L[i + 3], k)];
      if (devant(u, v, cote)) P.push([u, v, cote * peau(u, v)]);
    }
    if (P.length > 1) aplat(c, [...P, ...P.map(([u, v, w]) => [u, v + l, w]).reverse()]);
  };
  const deFace = Math.sin(tour),
    pres = Math.cos(tour) < 0 ? -1 : 1; // le côté qu'elle nous montre
  /* la nageoire : attachée à l'épaule, elle bat lentement */
  const rame = cote => {
    const n = nageoire * 8,
      w = q => cote * (9.6 + q);
    aplat(cote === pres ? ombre : melange(ombre, '#141433', 0.25), [
      ...[
        [26, 9.4, w(0)],
        [21, 6.6, w(1.6)],
        [12, 10 - n * 0.3, w(4)],
        [2, 19 - n, w(15)],
      ],
      ...[
        [5, 20.6 - n, w(16)],
        [16, 15.6 - n * 0.4, w(8)],
      ],
    ]);
  };
  const tons = { robe, clair, ventre };
  placer(x, y, s, 0, () => {
    /* la queue est à plat : de face, ses deux lobes dépassent */
    const queue = paires(QUEUE).map(([u, v], i) => [u, entre(v, -2.6, 0.6 * deFace), LOBE[i] * pres]);
    aplat(ombre, queue);
    aplat(robe, [queue[0], queue[1], queue[2], [-46.5, -2.4, 0], [-35, 0.2, 0]]);
    aplat(robe, paires(AILERON));
    rame(-pres);
    const plis = (i, cote) => PLIS.forEach(L => trace(pli, L[i], 0.45, cote));
    for (const { u, pans } of CORPS) {
      if (u === EPAULE) {
        for (const cote of [-pres, pres]) plis(0, cote);
        rame(pres);
      }
      for (const [ton, arcs] of pans) poly(tons[ton], contour(arcs.flatMap(L => L.map(vu))));
    }
    for (const cote of [-pres, pres]) {
      plis(1, cote);
      trace(ombre, BOUCHE, 0.7, cote);
      if (!devant(...OEIL, cote)) continue;
      const [u, v] = OEIL,
        rond = (r, du, dv) =>
          Array.from({ length: 9 }, (_, i) => {
            const [p, q] = [u + du + r * Math.cos(i * 0.7), v + dv + r * Math.sin(i * 0.7)];
            return [p, q, cote * peau(p, q)];
          });
      if (oeil > 0.5) {
        aplat('#0c0f22', rond(1.6, 0, 0));
        aplat('#e8f2f6', rond(0.5, 0.5, -0.5));
      } else trace('#0c0f22', [u + 1.8, v - 0.1, u, v + 0.4, u - 1.8, v - 0.1], 0.5, cote);
    }
  });
}
