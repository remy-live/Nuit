/* ═════════════ LA MARÉE ═════════════
   L'eau va à la lumière : c'est la règle de tout le jeu. Le bénitier en jette une si vive qu'elle monte jusqu'au ciel. La mer, partie au loin, la voit : elle revient, elle monte le long du rayon, et elle porte Doriane avec elle.
   C'est la vraie mer (m.mer, moteur/eau.js) : elle mouille, elle éteint la lanterne et tous les fanaux qu'elle couvre. La lumière du bénitier, elle, est vivante et froide : l'eau n'y peut rien. Quand il a tout donné, il s'éteint, et la mer repart d'où elle venait.
     le rayon → la mer arrive de l'horizon → elle monte → elle dépose Doriane sur la terrasse → le rayon meurt → la mer se retire
   Elle ne se retire jamais tant que Doriane est dedans : le rayon se rallume, et la porte de nouveau. */
import { borne, doux, entre } from '../film/dessin.js';
import { K, TERRASSES, Y0 } from '../monde/plan.js';
import { BENITIER, falaiseA } from './choses.js';

const FOND = Y0 + 85.4 * K, // là, il n'en reste que des flaques
  HAUT = TERRASSES.a - 28, // elle passe juste par-dessus le bord de la première terrasse, sous le fanal
  BORD = falaiseA(TERRASSES.a + 6),
  RAYON = 1.5, // le temps qu'il monte au ciel
  VUE = 2.6, // la mer l'a vu
  MEURT = [2, 3.6]; // il faiblit, il est mort
export function Maree({ m, P }) {
  let t = 0, // depuis que le rayon est parti ; 0 : pas de marée
    parti = 0, // depuis qu'elle est posée sur la terrasse
    vue = 0, // l'heure où la baleine arrive
    y = FOND,
    v = 0;
  const maree = {
    get t() {
      return t;
    },
    get parti() {
      return parti;
    },
    /* la mer est là : à quelle hauteur, sur la carte */
    get y() {
      return m.mer ? y : null;
    },
    get baleine() {
      return vue;
    },
    /* le rayon : jusqu'où il est monté, et ce qu'il brille encore */
    get rayon() {
      return borne(t / RAYON, 0, 1) ** 2;
    },
    get feu() {
      if (!t) return 0;
      const k = 1 - doux(parti, ...MEURT);
      return k * (parti > MEURT[0] && k > 0.02 ? 0.72 + 0.28 * Math.sin(parti * 31) * Math.sin(parti * 13) : 1);
    },
    /* ce que le rayon éclaire, de 0 à 1 : tout près, comme en plein jour ; sous l'eau, il se répand partout */
    clarte(x, y) {
      const pres = borne(1.15 - Math.abs(x - BENITIER.x) / 240, 0, 1);
      return maree.feu * maree.rayon * (m.mer && y > m.mer.y ? Math.max(0.6, pres) : pres);
    },
    commencer() {
      if (t) return;
      [t, parti, vue, y, v] = [1e-3, 0, 0, FOND, 0];
      m.sons.push('rayon');
    },
    pas(dt) {
      if (!t) return;
      t += dt;
      if (t < VUE) return;
      if (!m.mer) m.sons.push('maree');
      const dedans = P.y > y + 6;
      if (parti && dedans && y > HAUT + 40) [parti, v] = [0, 0];
      if (!parti) {
        /* elle glisse d'abord sur le sable, presque plate, et noie les creux l'un après l'autre ; puis elle monte */
        v = Math.min(300, v + (y > FOND - 90 ? 17 : 62) * dt);
        y = Math.max(HAUT, y - v * dt);
        if (!vue && dedans && P.y < 1960) vue = t;
        if (y === HAUT && P.x > BORD + 14 && P.y < TERRASSES.a + 8) [parti, v] = [dt, 0];
      } else {
        parti += dt;
        if (parti > MEURT[1] + 0.3) y += (v += 120 * dt) * dt;
        if (y > FOND) {
          t = parti = 0;
          m.mer = null;
          return;
        }
      }
      /* elle monte dans le rayon ; en haut, le courant la pousse à la côte, et par-dessus le bord */
      const vers = P.y < TERRASSES.a + 30 ? BORD + 52 : entre(falaiseA(P.y) - 70, BENITIER.x, borne((P.y - 1350) / 250, 0, 1));
      m.mer = { y, courant: parti ? [0, 0] : [borne((vers - P.x) * 0.6, -62, 62), -22] };
      /* une vague, dans la mer, n'est plus que de la mer */
      const libre = q => q.y < y;
      if (m.ennemis?.some(q => !libre(q))) {
        m.ennemis = m.ennemis.filter(libre);
        m.corpsDEau = m.corpsDEau?.filter(libre);
      }
    },
  };
  return maree;
}
