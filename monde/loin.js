/* ═════════════ DE LOIN ═════════════
   De loin, une chose est une image. On la peint une fois, un peu plus fine qu'il ne faut, puis on pose cette image à sa place, à sa taille. On la repeint quand elle grandit, quand on la voit d'un autre côté ou sous une autre lumière ; et de temps en temps, pour ce qui bouge.
   De près, rien ne change : chaque chose se peint elle-même, à chaque image. */
import { T, horsDeVue } from '../film/dessin.js';

const LOIN = 8, // moins que cela par mètre, l'image ayant 200 de haut : elle-même n'y est pas plus haute qu'un doigt
  VIE = 100, // au bout de tant d'images, on la repeint
  PAR_IMAGE = 6, // et pas plus de tant à la fois
  GRANDE = 2048, // plus large, elle ne gagnerait rien
  OUBLI = 240; // sortie de l'image depuis tant d'images, on la rend : un téléphone n'a pas tant de mémoire
const images = new WeakMap(),
  gardees = new Set();
let jour = 0,
  reste = 0,
  occupe = false;
/* une nouvelle image commence */
export const nouvelleImage = () => {
  jour++;
  reste = PAR_IMAGE;
  if (jour % 60) return;
  for (const v of gardees)
    if (jour - v.vue > OUBLI) {
      v.toile.width = v.toile.height = 0;
      v.toile = null;
      gardees.delete(v);
    }
};
export const estLoin = s => s < LOIN && !occupe;
/* qui : la chose, toujours la même d'une image à l'autre ; X, Y : où est son pied, dans les mesures où l'on peint ; s : combien y mesure son mètre ; etat : ce qui la change (sa lumière, le côté qu'on en voit) ;
   faire() rend son cadre [gauche, haut, droite, bas], en mètres depuis son pied, et de quoi la peindre là où elle est.
   Rend vrai si c'est fait ; sinon, à elle de se peindre. */
export function deLoin(qui, X, Y, s, etat, faire) {
  if (occupe) return false;
  let v = images.get(qui);
  /* vue pour la première fois : ce n'est peut-être qu'un passage */
  if (!v) {
    images.set(qui, { jour });
    return false;
  }
  const { g } = T,
    M = g.getTransform(),
    fin = s * Math.hypot(M.a, M.b),
    voulu = 2 ** (Math.ceil(Math.log2(fin) * 2) / 2),
    change = v.etat !== etat || v.fin < voulu * 0.99 || v.fin > voulu * 2.1 || jour - v.jour > VIE;
  if (v.trop <= voulu) return false;
  /* on sait où elle tombe : hors de l'image, il n'y a rien à faire */
  if (v.cadre) {
    const [a, b, c, d] = v.cadre;
    if (horsDeVue([X + a * s, Y + b * s, X + c * s, Y + d * s], 1, false)) return true;
  }
  if (!v.toile || v.fin < voulu * 0.6 || (change && reste > 0)) {
    reste--;
    const [cadre, peindre] = faire(),
      [a, b, c, d] = cadre,
      l = Math.ceil((c - a) * voulu) + 2,
      h = Math.ceil((d - b) * voulu) + 2;
    if (!(l > 2 && h > 2 && l < GRANDE && h < GRANDE)) return ((v.trop = voulu), false);
    const toile = v.toile || document.createElement('canvas'),
      { vue } = T;
    toile.width = l;
    toile.height = h;
    Object.assign(v, { toile, cadre, etat, fin: voulu, jour });
    gardees.add(v);
    T.g = toile.getContext('2d');
    T.vue = null;
    occupe = true;
    T.g.setTransform(voulu / s, 0, 0, voulu / s, 1 - (a + X / s) * voulu, 1 - (b + Y / s) * voulu);
    peindre();
    occupe = false;
    T.vue = vue;
    T.g = g;
  }
  v.vue = jour;
  const [a, b] = v.cadre,
    x = X + (a - 1 / v.fin) * s,
    y = Y + (b - 1 / v.fin) * s,
    l = (v.toile.width / v.fin) * s,
    h = (v.toile.height / v.fin) * s;
  g.drawImage(v.toile, x, y, l, h);
  return true;
}
/* le cadre d'une suite de points */
export const cadreDe = (P, marge = 0) => {
  const c = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < P.length; i += 2) {
    c[0] = Math.min(c[0], P[i] - marge);
    c[1] = Math.min(c[1], P[i + 1] - marge);
    c[2] = Math.max(c[2], P[i] + marge);
    c[3] = Math.max(c[3], P[i + 1] + marge);
  }
  return c;
};
