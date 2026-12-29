/* ═════════════ DESSINER ═════════════
   L'image a toujours 200 de haut ; sa largeur W suit l'écran. Tout est polygone, une couleur chacun.
   Un tableau est une fonction du temps : il ne retient rien. La même seconde donne toujours la même image. */
export const TAU = Math.PI * 2;
export const borne = (v, a, b) => (v < a ? a : v > b ? b : v);
export const entre = (a, b, k) => a + (b - a) * k;
/* de 0 à 1 entre les instants a et b, en partant et en arrivant doucement */
export const doux = (t, a, b) => {
  const k = borne((t - a) / (b - a), 0, 1);
  return k * k * k * (k * (k * 6 - 15) + 10);
};
/* apparaît entre a et b, disparaît entre c et d */
export const cloche = (t, a, b, c, d) => doux(t, a, b) * (1 - doux(t, c, d));
/* un hasard qui ne change jamais : le même nombre pour le même endroit */
export const hasard = (i, j = 0) => {
  const s = Math.sin(i * 127.1 + j * 311.7 + 74.7) * 43758.5453;
  return s - Math.floor(s);
};

export const COULEUR = new Map();
export const rvb = c => {
  if (Array.isArray(c)) return c;
  let q = COULEUR.get(c);
  if (!q) {
    /* « #rvb », « #rrvvbb », ou « rgb(r,v,b) », comme la rend teinte */
    const h = c.length === 4 ? [...c.slice(1)].map(x => x + x).join('') : c.slice(1);
    q = c[0] === '#' ? [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number);
    COULEUR.set(c, q);
  }
  return q;
};
export const melange = (a, b, k) => {
  const p = rvb(a),
    q = rvb(b);
  k = borne(k, 0, 1);
  return [entre(p[0], q[0], k), entre(p[1], q[1], k), entre(p[2], q[2], k)];
};
export const teinte = c => (!Array.isArray(c) ? c : `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`);

/* là où l'on peint : g est la toile, W la largeur de l'image ; nuit : de combien ce qu'on dessine est dans l'ombre */
export const T = { g: null, W: 320, nuit: 0 };
export const nocturne = c =>
  T.nuit && (typeof c === 'string' ? c[0] === '#' : Array.isArray(c)) ? melange(c, '#050c18', T.nuit) : c;
export const dansLOmbre = (k, f) => {
  const avant = T.nuit;
  T.nuit = k;
  f();
  T.nuit = avant;
};

export const poly = (c, p, a = 1) => {
  if (a <= 0.002) return;
  const { g } = T,
    avant = g.globalAlpha;
  g.globalAlpha = avant * Math.min(1, a);
  g.fillStyle = teinte(nocturne(c));
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.closePath();
  g.fill();
  g.globalAlpha = avant;
};
export const rect = (c, x, y, w, h, a) => poly(c, [x, y, x + w, y, x + w, y + h, x, y + h], a);
export const trait = (c, x, y, w, u, v, z, a) => {
  let p = u - x,
    q = v - y;
  const d = Math.hypot(p, q) || 1;
  p /= d;
  q /= d;
  poly(c, [x - q * w, y + p * w, x + q * w, y - p * w, u + q * z, v - p * z, u - q * z, v + p * z], a);
};
/* un rond : assez de côtés pour qu'il soit rond, à la taille où on le voit */
export const rond = (c, x, y, rx, ry = rx, a = 1, n = 0, o = 0) => {
  n = n || borne(Math.round(6 + Math.sqrt(Math.max(rx, ry) * Math.abs(T.g.getTransform().a)) * 2.6), 10, 96);
  const p = [];
  for (let i = 0; i < n; i++) p.push(x + Math.cos((i / n) * TAU + o) * rx, y + Math.sin((i / n) * TAU + o) * ry);
  poly(c, p, a);
};
/* un éclat posé à plat : l'amande de lumière sur l'eau, la braise, la poussière */
export const eclat = (c, x, y, l, h, a) => poly(c, [x - l, y, x - l * 0.2, y - h, x + l, y, x + l * 0.2, y + h], a);
export const placer = (x, y, s, r, f) => {
  const { g } = T;
  g.save();
  g.translate(x, y);
  if (r) g.rotate(r);
  if (s !== 1) g.scale(s, s);
  f();
  g.restore();
};
export const dans = (p, f) => {
  const { g } = T;
  g.save();
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.closePath();
  g.clip();
  f();
  g.restore();
};
/* étalonner : une couleur multiplie toute l'image, comme un filtre devant l'objectif */
export const filtre = (c, a = 1) => {
  const { g } = T;
  g.save();
  g.globalCompositeOperation = 'multiply';
  rect(c, -40, -40, T.W + 80, 280, a);
  g.restore();
};
/* la lumière dans l'air s'ajoute à ce qui est derrière, comme en vrai : elle ne grise jamais une couleur */
export const lumiere = f => {
  const { g } = T;
  g.save();
  g.globalCompositeOperation = 'screen';
  dansLOmbre(0, f);
  g.restore();
};
/* un halo : des anneaux de plus en plus pâles, en paliers */
export const halo = (c, x, y, r, a, n = 5, ky = 1) => {
  for (let i = 0; i < n; i++) {
    const k = 1 - i / n;
    rond(c, x, y, r * k, r * k * ky, (a / n) * (1.4 - k * 0.8));
  }
};

/* peindre à part, puis poser le tout d'un coup : un reflet, une image fantôme. La boîte est en unités du tableau. */
let feuille = null;
export const aPart = (x, y, w, h, a, mode, f) => {
  const g0 = T.g,
    M = g0.getTransform(),
    z = Math.hypot(M.a, M.b);
  feuille ??= document.createElement('canvas');
  const W = Math.ceil(w * z),
    H = Math.ceil(h * z);
  if (feuille.width < W || feuille.height < H) {
    feuille.width = Math.max(feuille.width, W);
    feuille.height = Math.max(feuille.height, H);
  }
  const g = feuille.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, feuille.width, feuille.height);
  g.setTransform(z, 0, 0, z, -x * z, -y * z);
  T.g = g;
  f();
  T.g = g0;
  derniere = [W, H, x, y, W / z, H / z];
  reposer(a, mode);
};
/* la même feuille, posée encore une fois, autrement */
let derniere = null;
export const reposer = (a, mode) => {
  const { g } = T,
    [W, H, ...ou] = derniere;
  g.save();
  g.globalCompositeOperation = mode;
  g.globalAlpha = a;
  g.drawImage(feuille, 0, 0, W, H, ...ou);
  g.restore();
};
