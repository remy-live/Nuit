/* ═════════════ LA VUE ═════════════
   Chaque lieu dit ce qu'il voudrait montrer (un centre, une hauteur de cadre) ; la vue y va en douceur.
   Et d'une touche, elle recule jusqu'à tout voir : le phare, la montagne, le fond de la mer. Rien n'est redessiné autrement : c'est le même monde, de plus loin. */
import { entre } from '../film/dessin.js';
import { LOIN } from './paysage.js';
const CARTE = { x: 700, y: -720 + LOIN / 2, vh: LOIN };
const lisse = k => k * k * (3 - 2 * k);
/* x, y : le centre voulu ; vh : la hauteur du cadre ; vif : avec quelle hâte elle suit ; tout : ce qu'on voit quand on recule, sinon la carte entière */
export function viser(r, k, voulu) {
  /* quelqu'un la regarde de près : cela passe avant ce que le lieu voudrait */
  const { x, y, vif = 0.06 } = r.pres || voulu,
    /* la loupe : on s'approche ou on s'éloigne d'elle, à la main */
    vh = Math.min(LOIN, (r.pres || voulu).vh * (r.loupe || 1)),
    TOUT = voulu.tout || CARTE,
    aspect = r.vw0 / r.vh0,
    a = r.saut ? 1 : Math.min(1, vif * k),
    v = (r.vue ??= { x, y, vh });
  v.x = entre(v.x, x, a);
  v.y = entre(v.y, y, a);
  v.vh = r.saut ? vh : v.vh * (vh / v.vh) ** Math.min(1, 0.03 * k);
  /* le recul : on multiplie la distance, pas à pas, pour que le mouvement paraisse régulier */
  const but = r.carte ? 1 : 0;
  r.loin = r.saut
    ? but
    : Math.max(0, Math.min(1, (r.loin || 0) + Math.sign(but - (r.loin || 0)) * Math.min(Math.abs(but - (r.loin || 0)), k / 130)));
  const q = lisse(r.loin);
  r.vh = v.vh * (TOUT.vh / v.vh) ** q;
  r.vw = r.vh * aspect;
  const p = (r.vh - v.vh) / (TOUT.vh - v.vh);
  r.cx = entre(v.x, TOUT.x, p) - r.vw / 2;
  r.cy = entre(v.y, TOUT.y, p) - r.vh / 2;
}
