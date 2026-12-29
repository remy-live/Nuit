/* ═════════════ SIX MERS ═════════════ pour le premier tableau : même ciel, mêmes bateaux, même phare ; seule l'eau change.
   Toutes répondent au même appel : (oe) d'où l'on regarde, (h) l'heure, (t) le temps, et o : choses, posées sur l'eau à leur rang ; chemins, les lueurs qui s’y reflètent ; phare, où il est et vers où il éclaire. */
import { TRAINS, mer } from './ciel.js';
import { T, TAU, borne, dans, eclat, entre, hasard, melange, poly } from './dessin.js';

/* poser les bateaux et le phare entre deux rangs, du plus loin au plus près. Ce qui est sous l'eau ne se voit pas. */
const enOrdre = (o, oe) => {
  const L = [...(o.choses || [])].sort((a, b) => b.z - a.z);
  let i = 0;
  return z => {
    for (; i < L.length && L[i].z > z; i++) {
      const y = oe.Y(-0.3, L[i].z);
      dans([-20, -20, T.W + 20, -20, T.W + 20, y, -20, y], () => L[i].dessin(oe));
    }
  };
};
/* la couleur du ciel à cette hauteur : 0 au ras de l'horizon, 1 tout en haut */
const auCiel = (h, e) => {
  const u = borne(1 - borne(e, 0, 1) ** 0.62, 0, 0.9999) * (h.ciel.length - 1),
    i = Math.floor(u);
  return melange(h.ciel[i], h.ciel[i + 1], u - i);
};
/* de combien ce point de l'image est dans un chemin de lumière, et de quelle couleur */
const lueur = (o, X, large) => {
  let k = 0,
    c = null;
  for (const [cx, force, coul, l] of o.chemins || []) {
    const e = force * Math.exp(-(((X - cx) / ((l || 9) * large)) ** 2));
    if (e > k) {
      k = e;
      c = coul;
    }
  }
  return [k, c];
};

/* ── À FACETTES ── la houle, taillée en triangles. Chaque facette est un petit miroir : elle renvoie le morceau de ciel vers lequel elle penche. */
const PAS = 2.7;
/* n : la taille de la maille, ici ; une vague plus courte qu'elle ne s'y voit pas */
const crete = (x, z, t, n) => {
  let h = 0;
  for (const [l, a, dir, v] of TRAINS) {
    const f = borne(1.8 - (PAS * n * 3.1) / l, 0, 1);
    if (f > 0) h += a * f * Math.sin((TAU / l) * (z * Math.cos(dir) + x * Math.sin(dir)) + v * t + l);
  }
  return h;
};
function facettes(oe, h, t, o, { force = 1, ecume = 0, fonce = 0 } = {}) {
  const { W, g } = T,
    pose = enOrdre(o, oe),
    R = [];
  /* des rangs posés dans le monde : serrés de près, puis de plus en plus larges. Le premier est à nos pieds : il ferme le bas de l'image. */
  const PRES = 1.2;
  for (let j = Math.floor((oe.z + PRES) / PAS); ;) {
    const d = j * PAS - oe.z,
      n = d < 26 ? 1 : d < 90 ? 2 : d < 220 ? 4 : d < 560 ? 8 : d < 1200 ? 32 : 128;
    if (R.length && j % n) {
      j++;
      continue;
    }
    if (d > 2700) break;
    R.push([j * PAS, n, j]);
    j++;
  }
  poly(auCiel(h, 0.03), [-6, oe.hz - 0.3, W + 6, oe.hz - 0.3, W + 6, 260, -6, 260]);
  const rang = ([z, n, j]) => {
    const e = PAS * 1.5 * n,
      m = ((W / 2 + 8) * Math.max(9, z - oe.z)) / oe.f,
      L = [],
      dec = (j / n) % 2 ? 0.5 : 0;
    for (let i = Math.floor((oe.x - m) / e) - 1; i <= Math.ceil((oe.x + m) / e) + 1; i++) {
      const x = (i + dec + 0.3 * (hasard(i, j) - 0.5)) * e,
        zz = z + 0.3 * (hasard(i, j + 9) - 0.5) * PAS * n,
        y = crete(x, zz, t, n) * force,
        v = Math.max(zz, oe.z + PRES);
      L.push([x, y, zz, oe.X(x, v), oe.Y(y, v)]);
    }
    return L;
  };
  const facette = (a, b, c) => {
    const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const n = Math.sign(ny) / (Math.hypot(nx, ny, nz) || 1);
    nx *= n;
    ny *= n;
    nz *= n;
    /* le regard, puis ce qu'il devient après avoir rebondi */
    const cx = (a[0] + b[0] + c[0]) / 3 - oe.x,
      cy = (a[1] + b[1] + c[1]) / 3 - oe.y,
      cz = (a[2] + b[2] + c[2]) / 3 - oe.z,
      l = Math.hypot(cx, cy, cz),
      p = (cx * nx + cy * ny + cz * nz) / l,
      ry = cy / l - 2 * p * ny,
      rx = cx / l - 2 * p * nx,
      rz = cz / l - 2 * p * nz,
      haut = borne(Math.asin(borne(ry, -1, 1)) * 1.5, 0, 1),
      frise = 0.2 + 0.8 * (1 - borne(-p, 0, 1)) ** 2.4,
      X = (a[3] + b[3] + c[3]) / 3;
    let q = melange(h.pres, auCiel(h, haut), frise * (1 - fonce));
    /* tournée vers le soleil ou vers le phare, elle s'allume */
    const vers = T.W / 2 + (oe.f * rx) / Math.max(0.05, rz),
      [k, coul] = lueur(o, entre(X, vers, 0.35), 3.4);
    if (k > 0.02) q = melange(q, coul || h.eclat, borne(k * (1.15 - haut * 2.2), 0, 0.85));
    if (ecume) {
      const y = (a[1] + b[1] + c[1]) / 3;
      if (y > 1.05 * force && hasard(Math.round(a[0]), Math.round(a[2])) < 0.75) q = melange(q, '#e8dfe6', 0.62);
    }
    const mx = X,
      my = (a[4] + b[4] + c[4]) / 3,
      ex = 1 + Math.min(0.06, 0.5 / Math.max(3, Math.abs(a[3] - b[3])));
    g.fillStyle = `rgb(${q[0] | 0},${q[1] | 0},${q[2] | 0})`;
    g.beginPath();
    for (const s of [a, b, c]) g.lineTo(mx + (s[3] - mx) * ex, my + (s[4] - my) * ex);
    g.closePath();
    g.fill();
  };
  R.reverse();
  let A = rang(R[0]);
  for (let r = 1; r < R.length; r++) {
    pose(R[r - 1][0]);
    const B = rang(R[r]);
    let i = 0,
      j = 0;
    while (i < A.length - 1 || j < B.length - 1) {
      const avance = j >= B.length - 1 || (i < A.length - 1 && A[i + 1][3] - B[j][3] < B[j + 1][3] - A[i][3]);
      if (avance) (facette(A[i], A[i + 1], B[j]), i++);
      else (facette(A[i], B[j + 1], B[j]), j++);
    }
    A = B;
  }
  pose(-1e9);
}

/* ── LE MIROIR ── pas un souffle. L'eau rend le ciel, le phare et les voiles, à l'envers, à peine froissés. */
function miroir(oe, h, t, o) {
  const { W, g } = T,
    { hz } = oe,
    n = h.ciel.length,
    H = 190;
  /* les nappes du ciel, retournées ; leur bord se défait en lamelles */
  poly(h.ciel[n - 1], [-6, hz, W + 6, hz, W + 6, 260, -6, 260]);
  for (let i = n - 1; i >= 1; i--) {
    const y = hz + H * (1 - i / n) ** 1.55 * 0.8;
    const p = [];
    for (let k = 0; k <= 60; k++) {
      const x = -6 + (k / 60) * (W + 12),
        a = 0.25 + (y - hz) * 0.022;
      p.push(x, y + ((k % 2 ? 1 : -1) * (0.5 + 0.5 * Math.sin(k * 1.7 + i + t * 0.7)) + Math.sin(k * 0.37 - t * 0.6)) * a);
    }
    poly(melange(h.ciel[i - 1], h.pres, 0.12 + 0.05 * (n - i)), [...p, W + 6, 260, -6, 260]);
  }
  /* ce qui est posé sur l'eau, à l'envers dessous */
  for (const q of [...(o.choses || [])].sort((a, b) => b.z - a.z)) {
    const y = oe.Y(0, q.z);
    g.save();
    g.beginPath();
    for (let k = 0, v = y; k < 60 && v < 210; k++) {
      /* des lamelles : l'image est coupée, chaque tranche glisse un peu */
      const e = 0.5 + (v - y) * 0.09;
      g.rect(-10, v, W + 20, e * 0.86);
      v += e;
    }
    g.clip();
    g.beginPath();
    g.rect(-10, y, W + 20, 260);
    g.clip();
    g.translate(Math.sin(t * 1.1 + q.z) * 0.6, 2 * y);
    g.scale(1, -1);
    g.globalAlpha = 1;
    q.dessin(oe);
    g.restore();
  }
  /* par-dessus, des lamelles de la couleur de l'eau : elles brisent le reflet, plus grandes vers nous */
  for (let i = 0; i < 150; i++) {
    const v = hasard(i, 1) ** 1.7,
      y = hz + 0.6 + v * (205 - hz),
      x = ((((hasard(i, 2) * (W + 80) + t * (0.6 + 3 * v) * (i % 2 ? 1 : -1)) % (W + 80)) + W + 80) % (W + 80)) - 40,
      l = (3 + 26 * v) * (0.5 + hasard(i, 3)),
      s = 0.5 + 0.5 * Math.sin(t * (0.5 + hasard(i, 4)) + i),
      [k, c] = lueur(o, x, 1.6 + 3 * v);
    eclat(k > 0.15 ? c || h.eclat : auCiel(h, 0.1 + 0.8 * v), x, y, l, 0.16 + 0.9 * v, (0.25 + 0.5 * k) * s);
  }
  for (const q of [...(o.choses || [])].sort((a, b) => b.z - a.z)) {
    g.save();
    g.beginPath();
    g.rect(-10, -20, W + 20, oe.Y(0, q.z) + 20.3);
    g.clip();
    q.dessin(oe);
    g.restore();
  }
}

/* ── LES LAMES ── un théâtre : des vagues découpées, l'une devant l'autre, qui glissent dans leurs rainures */
function lames(oe, h, t, o) {
  const { W } = T,
    { hz } = oe,
    pose = enOrdre(o, oe),
    N = 8;
  poly(melange(h.loin, h.ciel[6], 0.3), [-6, hz, W + 6, hz, W + 6, 260, -6, 260]);
  for (let j = 0; j < N; j++) {
    const k = (j + 1) / N,
      d = 620 * (1 - k) ** 2 + 12,
      y0 = hz + 2 + (212 - hz) * k ** 1.7,
      l = 26 + 150 * k ** 1.35, // d'une crête à l'autre
      a = 3 + 27 * k ** 1.4,
      v = (j % 2 ? 1 : -0.7) * (2 + 9 * k),
      monte = Math.sin(t * 0.55 + j * 1.3) * a * 0.14,
      dec = t * v + hasard(j, 3) * l - oe.x * 14 * k,
      i0 = Math.floor(-dec / l) - 1,
      vagues = f => {
        for (let i = i0; i * l + dec < W + l; i++) {
          const q = 0.62 + 0.55 * hasard(i, j);
          f((u, w) => [i * l + dec + u * l, y0 + monte - w * a * q], i);
        }
      },
      /* une vague de théâtre : elle monte en douceur, sa crête se courbe et retombe */
      PROFIL = [
        [0, 0],
        [0.2, 0.08],
        [0.38, 0.3],
        [0.52, 0.64],
        [0.64, 0.92],
        [0.75, 1],
        [0.85, 0.94],
        [0.91, 0.78],
        [0.92, 0.62],
        [0.87, 0.7],
        [0.81, 0.68],
        [0.78, 0.5],
        [0.8, 0.28],
        [0.88, 0.1],
      ],
      c = melange(melange(h.loin, h.ciel[5], 0.45 * (1 - k)), h.pres, k ** 0.8),
      p = [];
    vagues(P => PROFIL.forEach(q => p.push(...P(...q))));
    pose(oe.z + d);
    poly(c, [...p, W + 300, 260, -300, 260]);
    /* trois couleurs de papier par vague : le dos dans l'ombre, la crête au soleil, l'écume */
    vagues(P => {
      poly(melange(c, h.pres, 0.4), [
        ...P(0.3, 0.02),
        ...P(0.5, 0.36),
        ...P(0.66, 0.68),
        ...P(0.76, 0.72),
        ...P(0.74, 0.46),
        ...P(0.76, 0.2),
        ...P(0.86, -0.02),
        ...P(0.6, -0.24),
      ]);
      poly(melange(c, h.ciel[6], 0.55 - 0.2 * k), [
        ...P(0.38, 0.3),
        ...P(0.52, 0.64),
        ...P(0.64, 0.92),
        ...P(0.75, 1),
        ...P(0.85, 0.94),
        ...P(0.91, 0.78),
        ...P(0.92, 0.62),
        ...P(0.87, 0.7),
        ...P(0.8, 0.8),
        ...P(0.7, 0.78),
        ...P(0.58, 0.58),
      ]);
      poly(melange(h.eclat, c, 0.15 + 0.25 * k), [
        ...P(0.62, 0.9),
        ...P(0.75, 1),
        ...P(0.85, 0.94),
        ...P(0.91, 0.78),
        ...P(0.92, 0.62),
        ...P(0.88, 0.76),
        ...P(0.83, 0.86),
        ...P(0.74, 0.92),
      ]);
    });
  }
  pose(-1e9);
}

/* ce que le phare éclaire de l'eau, à cet endroit : son faisceau passe, les éclats s'allument sous lui, et s'éteignent derrière.
   p : { x, z, a } : où est le phare, et vers où regarde son faisceau ; un autre lui tourne le dos. */
const SILLAGE = 0.5; // combien de temps les éclats lui survivent, en part de tour
const balayage = (p, x, z) => {
  const dx = x - p.x,
    dz = z - p.z,
    d = Math.hypot(dx, dz),
    /* de combien il lui reste à tourner pour arriver ici : devant lui, plus que 0 ; derrière, moins */
    e = ((((Math.atan2(dz, dx) - p.a + Math.PI / 2) % Math.PI) + Math.PI) % Math.PI) - Math.PI / 2,
    net = Math.exp(-((e / (0.05 + 5 / (d + 12))) ** 2));
  return (e > 0 ? net : Math.max(net, 0.8 * Math.exp(e / SILLAGE))) * borne(1.15 - d / 640, 0, 1);
};

/* ── LES ÉCLATS ── l'eau est noire et lisse ; on ne voit d'elle que ce qui brille : un peu de ciel partout, et la lumière du phare là où elle passe */
function eclats(oe, h, t, o) {
  const { W } = T,
    { hz } = oe,
    pose = enOrdre(o, oe),
    fond = melange(h.pres, h.loin, 0.18);
  for (let i = 0; i < 5; i++) {
    const y = hz + (i / 5) ** 1.6 * (206 - hz);
    poly(melange(melange(h.loin, h.ciel[5], 0.2), fond, borne(i / 2.4, 0, 1)), [
      -6,
      y,
      W + 6,
      y + (i ? 1.4 * Math.sin(i * 2) : 0),
      W + 6,
      260,
      -6,
      260,
    ]);
  }
  const N = 46;
  for (let j = 0; j < N; j++) {
    const k = j / (N - 1),
      y = hz + 0.5 + (206 - hz) * k ** 1.9,
      z = oe.z + (oe.f * oe.y) / Math.max(0.4, y - hz);
    pose(z);
    const l = 1.6 + 30 * k ** 1.7,
      n = Math.ceil((W + 60) / (l * 2.1));
    for (let i = 0; i < n; i++) {
      const x =
          (((((i + hasard(i, j)) * l * 2.1 + Math.sin(t * 0.4 + j) * l * 0.5 - oe.x * 10 * k) % (W + 60)) + W + 60) % (W + 60)) -
          30,
        s = Math.sin(t * (0.7 + 0.9 * hasard(j, i)) + i * 2.7 + j),
        q = balayage(o.phare, oe.x + ((x - W / 2) * (z - oe.z)) / oe.f, z),
        a = Math.max(0.6 * borne(s * 0.9 - 0.2, 0, 1), q * (0.72 + 0.28 * s));
      if (a < 0.04) continue;
      eclat(
        melange(auCiel(h, 0.06 + 0.3 * k + 0.2 * hasard(i, j + 5)), '#ffe2a6', borne(q * 1.5, 0, 1)),
        x,
        y + Math.sin(t * 0.8 + i + j) * k * 1.6,
        l * (0.5 + 0.7 * a),
        0.18 + 1.7 * k ** 1.4,
        a,
      );
    }
  }
  pose(-1e9);
}

export const MERS = [
  { nom: 'Les éclats', mer: eclats },
  { nom: 'La première', mer },
  { nom: 'À facettes', mer: facettes },
  { nom: 'Gros temps', mer: (oe, h, t, o) => facettes(oe, h, t * 1.25, o, { force: 2.5, ecume: 1, fonce: 0.12 }) },
  { nom: 'Le miroir', mer: miroir },
  { nom: 'Les lames', mer: lames },
];
/* celle qu'on voit au départ */
export const MER = { choix: 0 };
