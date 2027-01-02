/* ═════════════ LA CLARTÉ ═════════════ ce qui éclaire le monde, dehors : la lune, en haut à gauche, un peu vers nous ; et la lanterne, là où elle est. */
import { T, TAU, entre, melange, poly, rvb, teinte } from '../film/dessin.js';
const FLAMME = [255, 158, 74],
  CHAUD = [1.7, 1.05, 0.4], // une pierre près de la flamme : son rouge monte, son bleu à peine
  PORTEE = 150; // jusqu'où la lanterne éclaire la pierre
export const LUNE_HAUTE = '#cdb3cb';
const LUNE = rvb(LUNE_HAUTE);
/* une couleur peinte à plat, la nuit. k : la part de lune, de 0 (à l'ombre) à 1. Une seule par surface : c'est la règle de tout le jeu. */
export const sousLaLune = (c, k) => melange(melange(c, '#0a1030', 0.72 - 0.4 * k), '#7ea0c8', 0.05 + 0.12 * k);
/* ce que la lanterne donne ici : de 0 à 1 */
export const lueur = (l, x, y, z = 0) =>
  l && l.lum > 0.02 ? l.lum * Math.max(0, 1 - Math.hypot(l.x - x, l.y - y, z - (l.z || 0)) / PORTEE) ** 1.6 : 0;
/* une couleur du décor, sous cette lumière */
export const eclaire = (c, k) => rvb(c).map((v, i) => Math.min(255, v * (0.6 + 0.62 * CHAUD[i] * k) + FLAMME[i] * 0.06 * k));
/* tournée vers le ciel, la pierre blanchit un peu */
export const blanchir = (c, k) => c.map((v, q) => entre(v, LUNE[q], k));
/* une facette de cette couleur, tournée vers n, à cet endroit. l : la lanterne, s'il y en a une ; dedans : la lune n'y entre pas ; ombre, part : ce qu'elle garde dans l'ombre, ce que la lune y ajoute ; large : un grand pan, que la lanterne n'éclaire pas tout entier ; plafond : ce qu'elle peut lui donner au plus ; loin : à quelle distance derrière la lanterne elle est */
export function facette(
  c,
  [nx, ny, nz],
  x,
  y,
  { l = null, dedans = 0, ombre = 0.34, part = 0.8, large = 0, plafond = large ? 0.16 : 0.62, loin = 0 } = {},
) {
  const lune = -0.5 * nx - 0.55 * ny + 0.67 * nz,
    f = dedans ? 0.4 + 0.12 * lune : Math.max(0.4, ombre + part * lune);
  let k = 0;
  const e = Math.min(plafond, lueur(l, x, y, loin));
  if (e > 0) {
    const [dx, dy, dz] = [l.x - x, l.y - y, 30 + loin],
      d = Math.hypot(dx, dy, dz);
    k = e * Math.max(0.12, (nx * dx + ny * dy + nz * dz) / d);
  }
  return c.map((v, q) => Math.min(255, v * f * (1 + CHAUD[q] * k) + FLAMME[q] * (dedans ? 0.14 : 0.2) * k));
}
export const facetteEclairee = (...a) => teinte(facette(...a));
/* la lanterne éclaire ce qui est peint : elle en ravive la couleur, sans la voiler */
export function rayonner(l, t, a = 1) {
  if (l.lum < 0.02) return;
  const { g } = T;
  g.save();
  g.globalCompositeOperation = 'color-dodge';
  for (const [R, v] of [
    [120, 0.1],
    [84, 0.13],
    [52, 0.16],
    [28, 0.16],
  ]) {
    const p = [],
      f = l.lum * a * (0.97 + 0.03 * Math.sin(t * 13 + R));
    for (let i = 0; i < 11; i++) p.push(l.x + Math.cos((i / 11) * TAU + R) * R, l.y + Math.sin((i / 11) * TAU + R) * R);
    poly([255 * v * f, 176 * v * f, 92 * v * f], p);
  }
  g.restore();
}
