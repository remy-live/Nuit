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
/* une couleur, écrite « #rrvvbb » */
export const hexa = c =>
  '#' +
  rvb(c)
    .map(v => Math.round(v).toString(16).padStart(2, '0'))
    .join('');
export const teinte = c => (!Array.isArray(c) ? c : `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`);

/* là où l'on peint : g est la toile, W la largeur de l'image ; nuit : de combien ce qu'on dessine est dans l'ombre */
export const T = { g: null, W: 320, nuit: 0, vue: null };
/* T.vue : ce qu'on voit de l'image, dans les mesures où l'on peint, [gauche, haut, droite, bas] ; rien : on ne sait pas, on peint tout.
   En cinquième, la taille de ce qu'on ne distingue plus. Ce qui tombe dehors, ou ne fait pas même un point, n'est pas peint. placer et dans la tiennent à jour ; qui change le repère autrement passe par eux. */
export const POINT = 0.3; // sur une image de 200 de haut
/* petit : ce qui ne fait pas un point ne compte pas non plus (sauf s'il en faut beaucoup pour faire une forme) */
export const horsDeVue = (p, a = 1, petit = true) => {
  const { vue } = T;
  if (!vue) return false;
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 2) {
    const x = p[i],
      y = p[i + 1];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return x0 > vue[2] || x1 < vue[0] || y0 > vue[3] || y1 < vue[1] || (petit && (x1 - x0) * (y1 - y0) * a < vue[4] * vue[4]);
};
/* une grande forme dont on ne voit qu'un bout : on n'en garde que ce bout, coupé juste au-delà du bord de l'image */
const MARGE = 1.5;
export const tailler = p => {
  if (!T.vue) return p;
  for (const [axe, bord, sens] of [
    [0, T.vue[0] - MARGE, 1],
    [1, T.vue[1] - MARGE, 1],
    [0, T.vue[2] + MARGE, -1],
    [1, T.vue[3] + MARGE, -1],
  ]) {
    const n = p.length,
      q = [];
    if (!n) return p;
    let a = p[n - 2],
      b = p[n - 1],
      da = ((axe ? b : a) - bord) * sens;
    for (let i = 0; i < n; i += 2) {
      const c = p[i],
        d = p[i + 1],
        dc = ((axe ? d : c) - bord) * sens;
      if (da >= 0 !== dc >= 0) {
        const k = da / (da - dc);
        q.push(a + (c - a) * k, b + (d - b) * k);
      }
      if (dc >= 0) q.push(c, d);
      [a, b, da] = [c, d, dc];
    }
    p = q;
  }
  return p;
};
const aire = p => {
  let s = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j] * p[i + 1] - p[i] * p[j + 1];
  return s / 2;
};
/* la même forme, plus grande de w tout autour : deux facettes voisines se recouvrent d'un rien, et ne laissent pas de jour. Dans les angles aigus, la pointe ne file pas : au plus 2w */
export const gonfler = (p, w) => {
  const L = [];
  for (let i = 0; i < p.length; i += 2) {
    const n = L.length;
    if (!n || Math.abs(p[i] - L[n - 2]) + Math.abs(p[i + 1] - L[n - 1]) > 1e-6) L.push(p[i], p[i + 1]);
  }
  while (L.length > 2 && Math.abs(L[0] - L.at(-2)) + Math.abs(L[1] - L.at(-1)) <= 1e-6) L.length -= 2;
  const n = L.length;
  if (n < 6) return p;
  if (aire(L) < 0) w = -w;
  const q = new Array(n);
  let x = L[n - 2],
    y = L[n - 1],
    ux = L[0] - x,
    uy = L[1] - y,
    d = Math.hypot(ux, uy);
  ux /= d;
  uy /= d;
  for (let i = 0; i < n; i += 2) {
    x = L[i];
    y = L[i + 1];
    let vx = L[(i + 2) % n] - x,
      vy = L[(i + 3) % n] - y;
    d = Math.hypot(vx, vy);
    vx /= d;
    vy /= d;
    /* vers le dehors, entre les deux côtés */
    const k = w / Math.max(0.5, 1 + ux * vx + uy * vy);
    q[i] = x + (uy + vy) * k;
    q[i + 1] = y - (ux + vx) * k;
    [ux, uy] = [vx, vy];
  }
  return q;
};
/* une forme de plus dans le tracé en cours. Toutes y tournent dans le même sens : là où deux se recouvrent, elles s'ajoutent */
export const tracer = p => {
  const { g } = T,
    n = p.length,
    sens = aire(p) < 0 ? -2 : 2;
  g.moveTo(p[0], p[1]);
  for (let i = n + sens; i % n; i += sens) g.lineTo(p[i % n], p[(i % n) + 1]);
  g.closePath();
};
/* plusieurs formes d'une même couleur, d'un seul geste */
export const polys = (c, L) => {
  L = L.filter(p => !horsDeVue(p, 1, false));
  if (!L.length) return;
  const { g } = T;
  g.fillStyle = teinte(nocturne(c));
  g.beginPath();
  L.forEach(tracer);
  g.fill();
};
/* elle couvre toute l'image : il n'y a rien à découper */
const partout = p => {
  const [a, b, c, d] = T.vue;
  return Math.abs(aire(p)) > (c - a + 2 * MARGE) * (d - b + 2 * MARGE) * 0.9999;
};
const voirAinsi = (vue, f) => {
  const avant = T.vue;
  T.vue = vue;
  f();
  T.vue = avant;
};
/* la même vue, une fois l'image déplacée, tournée et agrandie */
const vueDans = (x, y, s, r) => {
  if (!T.vue) return null;
  const [a, b, c, d, fin] = T.vue;
  if (!r) return [(a - x) / s, (b - y) / s, (c - x) / s, (d - y) / s, fin / s];
  const [cos, sin] = [Math.cos(r) / s, Math.sin(r) / s],
    X = [],
    Y = [];
  for (const [u, v] of [
    [a - x, b - y],
    [c - x, b - y],
    [c - x, d - y],
    [a - x, d - y],
  ]) {
    X.push(u * cos + v * sin);
    Y.push(v * cos - u * sin);
  }
  return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), fin / s];
};
export const nocturne = c =>
  T.nuit && (typeof c === 'string' ? c[0] === '#' : Array.isArray(c)) ? melange(c, '#050c18', T.nuit) : c;
export const dansLOmbre = (k, f) => {
  const avant = T.nuit;
  T.nuit = k;
  f();
  T.nuit = avant;
};

export const poly = (c, p, a = 1) => {
  if (a <= 0.002 || horsDeVue(p, Math.min(1, a))) return;
  if (p.length > 60) p = tailler(p);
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
  const R = Math.max(Math.abs(rx), Math.abs(ry));
  if (a <= 0.002 || horsDeVue([x - R, y - R, x + R, y + R])) return;
  const M = T.g.getTransform();
  n = n || borne(Math.round(6 + Math.sqrt(Math.max(rx, ry) * Math.hypot(M.a, M.b)) * 2.6), 10, 96);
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
  voirAinsi(vueDans(x, y, s, r), f);
  g.restore();
};
/* de l'autre côté : la gauche devient la droite */
export const retourner = f => {
  const { g, vue } = T;
  g.save();
  g.scale(-1, 1);
  voirAinsi(vue && [-vue[2], vue[1], -vue[0], vue[3], vue[4]], f);
  g.restore();
};
/* la tête en bas : tout se renverse autour d'une ligne de l'image, comme dans l'eau */
export const renverser = (y, f) => {
  const { g, vue } = T;
  g.save();
  g.translate(0, 2 * y);
  g.scale(1, -1);
  voirAinsi(vue && [vue[0], 2 * y - vue[3], vue[2], 2 * y - vue[1], vue[4]], f);
  g.restore();
};
/* découper : dans ces formes, on ne voit que ce que le trou laisse voir */
export const dansTous = (L, f) => {
  const { g, vue } = T;
  if (vue) L = L.map(tailler).filter(p => p.length > 4);
  if (!L.length) return;
  if (vue && L.some(partout)) return f();
  g.save();
  g.beginPath();
  const v = [Infinity, Infinity, -Infinity, -Infinity];
  for (const p of L) {
    tracer(p);
    for (let i = 0; i < p.length; i += 2) {
      v[0] = Math.min(v[0], p[i]);
      v[1] = Math.min(v[1], p[i + 1]);
      v[2] = Math.max(v[2], p[i]);
      v[3] = Math.max(v[3], p[i + 1]);
    }
  }
  g.clip();
  voirAinsi(vue && [Math.max(v[0], vue[0]), Math.max(v[1], vue[1]), Math.min(v[2], vue[2]), Math.min(v[3], vue[3]), vue[4]], f);
  g.restore();
};
export const dans = (p, f) => dansTous([p], f);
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
/* un halo : des anneaux de plus en plus pâles, en paliers. De la lumière sur de la lumière ne fait jamais qu'une clarté de plus :
   tous les anneaux d'un même halo se peignent une fois, et se posent d'un seul geste. Même image, et vingt fois moins de tracés.
   Ce cachet ne porte que de la lumière, et rien là où il n'y en a pas : il se pose aussi bien sur une feuille encore vide. */
const halos = new Map();
const PLACE_DES_HALOS = 5e6; // ce qu'on en garde, en pixels ; les plus anciens s'en vont
let place = 0;
/* du plus large au plus petit : [sa part du rayon, sa force] */
const desAnneaux = (a, n) => Array.from({ length: n }, (_, i) => [1 - i / n, (a / n) * (0.6 + (0.8 * i) / n)]);
const anneaux = (c, x, y, r, a, n, ky) => {
  for (const [k, force] of desAnneaux(a, n)) rond(c, x, y, r * k, r * k * ky, force);
};
const unHalo = (c, a, n, R) => {
  const cle = `${c} ${a} ${n} ${R}`;
  let v = halos.get(cle);
  if (v) halos.delete(cle);
  else {
    const { g, vue } = T,
      l = 2 * R + 2;
    v = document.createElement('canvas');
    v.width = v.height = l;
    T.g = v.getContext('2d');
    T.vue = null;
    T.g.setTransform(1, 0, 0, 1, R + 1, R + 1);
    /* chaque anneau remplace ce qu'il couvre par la somme de toutes ses clartés */
    const teinte = rvb(c).map(q => q / 255);
    let somme = [0, 0, 0];
    for (const [k, force] of desAnneaux(a, n)) {
      somme = somme.map((s, i) => s + force * teinte[i] * (1 - s));
      const plein = Math.max(...somme);
      T.g.globalCompositeOperation = 'destination-out';
      rond('#000000', 0, 0, R * k);
      T.g.globalCompositeOperation = 'lighter';
      rond(`rgb(${somme.map(s => Math.round((s / plein) * 255))})`, 0, 0, R * k, R * k, plein);
    }
    [T.g, T.vue] = [g, vue];
    place += l * l;
    for (const [q, w] of halos) {
      if (place <= PLACE_DES_HALOS) break;
      place -= w.width * w.height;
      w.width = w.height = 0;
      halos.delete(q);
    }
  }
  halos.set(cle, v);
  return v;
};
export const halo = (c, x, y, r, a, n = 5, ky = 1) => {
  if (horsDeVue([x - r, y - r * ky, x + r, y + r * ky])) return;
  const { g } = T;
  if (g.globalCompositeOperation !== 'screen' || typeof c !== 'string') return anneaux(c, x, y, r, a, n, ky);
  const M = g.getTransform(),
    force = Math.round(a * g.globalAlpha * 80) / 80,
    R = Math.min(256, Math.ceil(2 ** (Math.ceil(Math.log2(Math.max(4, r * Math.hypot(M.a, M.b))) * 2) / 2)));
  if (!force) return;
  const v = unHalo(nocturne(c), force, n, R),
    e = r * (1 + 1 / R),
    avant = g.globalAlpha;
  g.globalAlpha = 1;
  g.drawImage(v, x - e, y - e * ky, 2 * e, 2 * e * ky);
  g.globalAlpha = avant;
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
