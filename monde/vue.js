/* ═════════════ LA VUE ═════════════
   Chaque lieu dit ce qu'il voudrait montrer (un centre, une hauteur de cadre) ; la vue y va en douceur.
   Et elle recule jusqu'à tout voir : le phare, la montagne, le fond de la mer. Rien n'est redessiné autrement : c'est le même monde, de plus loin.
   On recule d'une touche, ou peu à peu avec la molette : c'est le même chemin, vers la même image d'ensemble, et on ne va pas plus loin qu'elle. */
import { borne, entre } from '../film/dessin.js';
import { LOIN } from './paysage.js';
import { PLAN } from './plan.js';
const CARTE = { x: 700, y: -720 + LOIN / 2, vh: LOIN };
const lisse = k => k * k * (3 - 2 * k);
/* x, y : le centre voulu ; vh : la hauteur du cadre ; vif : avec quelle hâte elle suit ; tout : ce qu'on voit quand on a reculé, sinon la carte entière ; plan : à quelle distance est ce qu'on regarde : la vue y va à son pas, un peu après elle */
export function viser(r, k, voulu) {
  /* quelqu'un la regarde de près : cela passe avant ce que le lieu voudrait */
  const { x, y, vh: h, vif = 0.06 } = r.pres || voulu,
    TOUT = voulu.tout || CARTE,
    loupe = r.loupe || 1,
    vh = h * Math.min(1, loupe),
    aspect = r.vw0 / r.vh0,
    a = r.saut ? 1 : Math.min(1, vif * k),
    v = (r.vue ??= { x, y, vh });
  v.x = entre(v.x, x, a);
  v.y = entre(v.y, y, a);
  r.plan = entre(r.plan ?? PLAN, voulu.plan ?? PLAN, r.saut ? 1 : Math.min(1, 0.055 * k));
  v.vh = r.saut ? vh : v.vh * (vh / v.vh) ** Math.min(1, 0.03 * k);
  /* combien de fois on peut reculer avant de tout voir */
  r.ampleur = TOUT.vh / h;
  /* le recul : on multiplie la distance, pas à pas, pour que le mouvement paraisse régulier */
  const but = r.carte ? 1 : 0,
    molette = borne(Math.log(Math.max(1, loupe)) / Math.log(r.ampleur), 0, 1);
  r.loin = r.saut
    ? but
    : borne((r.loin || 0) + Math.sign(but - (r.loin || 0)) * Math.min(Math.abs(but - (r.loin || 0)), k / 130), 0, 1);
  r.ecart = r.saut ? molette : entre(r.ecart || 0, molette, Math.min(1, 0.12 * k));
  const q = 1 - (1 - lisse(r.loin)) * (1 - r.ecart);
  r.vh = v.vh * (TOUT.vh / v.vh) ** q;
  r.vw = r.vh * aspect;
  const p = (r.vh - v.vh) / (TOUT.vh - v.vh);
  r.cx = entre(v.x, TOUT.x, p) - r.vw / 2;
  r.cy = entre(v.y, TOUT.y, p) - r.vh / 2;
}
