/* ═════════════ LA REMONTÉE ═════════════
   La suite de la descente, dans le même monde : le corail, le songe, la falaise, le port.
     la lanterne rend ses couleurs au corail · on donne du feu à la perle comme à un fanal : tout le jardin s'éveille, et se souvient de la mer
     la mer du songe la porte en haut de la falaise ; elle n'éteint rien
     l'eau qui tombe, elle, éteint : au pied de l'algue, il faut une lumière que la chute n'atteint pas */
import { Algue } from '../descente/algue.js';
import { K, enX, solDuFond } from '../monde/plan.js';
import { BENITIER, FANAL_MORT, FIN, GEANTE, SOURCE } from './choses.js';
import { Decor } from './decor.js';
import { Songe } from './songe.js';

const ONDE = 9; // à combien de mètres par seconde l'éveil gagne le jardin
export function Remontee(N) {
  const { m, P } = N,
    l = m.lampe,
    e = { ouvert: 0, eveil: 0, fin: 0 },
    songe = Songe(N),
    geante = Algue(m, { ...GEANTE, sol: solDuFond });
  m.torches.find(t => t.x === FANAL_MORT[0]).feu = 0;
  /* la perle est un fanal éteint : on lui donne du feu du même geste */
  const perle = { x: BENITIER.x, y: BENITIER.y - BENITIER.perle, feu: 0, dessin: () => {} };
  m.torches.push(perle);
  const decor = Decor(N, e, songe, geante);

  /* chaque corail que la lanterne approche garde ses couleurs ; la perle allumée, l'éveil les gagne tous, du plus proche au plus lointain */
  const eveiller = dt => {
    const X = (l.x - enX(0)) / K;
    for (const q of decor.coraux) {
      const pres = l.feu && l.y > 1900 && Math.hypot(q.x - X, (q.z - 118) * 0.7) < 4.2,
        gagne = e.eveil && e.eveil * ONDE > Math.hypot(q.x - (BENITIER.x - enX(0)) / K, q.z - 118);
      if ((pres || gagne) && !q.eveille) {
        q.eveille = 1;
        if (q.z < 130) m.sons.push(['corail', q.note]);
      }
      q.k += ((q.eveille || 0) - q.k) * (1 - Math.exp(-dt * 1.7));
    }
  };
  const couler = () => {
    /* la source coule tant qu'on est là-haut ; ce qui tombe dans le vide s'y perd */
    if (P.x > 5600 && P.y < 1300) m.verse(SOURCE.x, SOURCE.y, -26, 0, SOURCE.debit);
    m.vider(5540, 5880, 0.12);
  };
  return {
    e,
    songe,
    geante,
    decor,
    occupe: () => e.fin > 0,
    pas(dt) {
      geante.pas(dt);
      couler();
      if (P.x > 4400) eveiller(dt);
      e.ouvert += ((perle.feu ? 1 : 0) - e.ouvert) * (1 - Math.exp(-dt * 1.3));
      if (perle.feu) {
        e.eveil += dt;
        if (e.eveil > 4.6 && !songe.t) songe.commencer();
      }
      const revait = songe.t > 0;
      songe.pas(dt);
      /* la mer partie, le bénitier se referme ; on pourrait le lui redemander */
      if (revait && !songe.t) perle.feu = e.eveil = 0;
      /* au pied de l'escalier du quai : elle s'arrête, on recule, et on voit d'où elle vient */
      if (e.fin) {
        e.fin += dt;
        if (e.fin > 14) N.fini = 1;
      } else if (P.x > FIN && P.sol && P.mode === 'libre' && !P.geste) e.fin = dt;
    },
  };
}
