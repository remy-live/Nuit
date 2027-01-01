/* ═════════════ LA REMONTÉE ═════════════
   La suite de la descente, dans le même monde : le corail, la marée, la falaise, le port.
     la lanterne rend ses couleurs au corail · on donne du feu à la perle comme à un fanal : tout le jardin s'éveille, et elle jette un rayon jusqu'au ciel
     l'eau va à la lumière : la mer revient, et porte Doriane en haut de la falaise ; quand le rayon meurt, elle repart (maree.js)
     l'eau éteint : la mer a éteint la lanterne ; la chute, au pied de l'algue, l'éteint aussi. Il faut une lumière qu'elle n'atteint pas. */
import { Algue } from '../descente/algue.js';
import { Quartier } from '../quartier/niveau.js';
import { K, enX, solDuFond } from '../monde/plan.js';
import { BENITIER, FEUX, FIN, GEANTE, SOURCE } from './choses.js';
import { Decor } from './decor.js';
import { Maree } from './maree.js';

const ONDE = 9; // à combien de mètres par seconde l'éveil gagne le jardin
export function Remontee(N) {
  const { m, P } = N,
    l = m.lampe,
    e = { ouvert: 0, eveil: 0, fin: 0 },
    maree = Maree(N),
    geante = Algue(m, { ...GEANTE, sol: solDuFond });
  const [bord, mort] = FEUX.map(q => m.torches.find(t => t.x === q[0]));
  bord.pied = 56; // sur un grand mât : la mer passe dessous
  mort.feu = 0;
  /* la perle est un fanal éteint : on lui donne du feu du même geste. Ce qu'elle rend est une lumière froide. */
  const perle = { x: BENITIER.x, y: BENITIER.y - BENITIER.perle, feu: 0, froid: 1, dessin: () => {} };
  m.torches.push(perle);
  const decor = Decor(N, e, maree, geante);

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
    maree,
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
        if (e.eveil > 2.4) maree.commencer();
      }
      const haute = maree.t > 0;
      maree.pas(dt);
      /* la mer partie, le bénitier se referme ; on pourrait le lui redemander */
      if (haute && !maree.t) perle.feu = e.eveil = 0;
      /* au pied de l'escalier du quai : elle s'arrête, on recule, et on voit d'où elle vient */
      if (e.fin) {
        e.fin += dt;
        /* quand on la retrouve, elle est dans la ville, et il pleut */
        if (e.fin > 12) Object.assign(N, { ellipse: 1, passe: () => Quartier('quai', { feu: l.feu }) });
      } else if (P.x > FIN && P.sol && P.mode === 'libre' && !P.geste) e.fin = dt;
    },
  };
}
