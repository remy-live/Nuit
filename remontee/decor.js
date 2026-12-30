/* ═════════════ LA REMONTÉE, CE QU'ON VOIT ═════════════ le jardin qui s'éveille, la mer et le rayon, la source sur les terrasses, et le port. Le reste du paysage est celui de la descente. */
import { leJardin } from '../decors/jardin.js';
import { paroi } from '../decors/paroi.js';
import { lePort } from '../decors/port.js';
import { T, hasard, placer, poly } from '../film/dessin.js';
import { eclaire, lueur } from '../monde/clarte.js';
import { camera, dansLImage } from '../monde/paysage.js';
import { PLAN, solDuFond } from '../monde/plan.js';
import { enfouir } from '../monde/roche.js';
import { echelleDeFer } from '../descente/decor.js';
import { benitier } from './benitier.js';
import { BENITIER, ECHELLE, FEUX, JARDIN, PORT, SOURCE } from './choses.js';
import { baleine, betes } from './betes.js';
import { mer, rayon, voile } from './mer.js';

/* dans l'image du paysage, on dessine quand même avec les mesures de la carte */
const surLaCarte = (r, f) => {
  const q = r.vh / 200;
  placer(-r.cx / q, -r.cy / q, 1 / q, 0, f);
};
const enVue = (r, x0, y0, x1, y1) => x1 > r.cx && x0 < r.cx + r.vw && y1 > r.cy && y0 < r.cy + r.vh;
/* la source : une fente dans la roche, la pierre mouillée dessous */
function fente(r, l, t) {
  const { x, y } = SOURCE,
    c = q => eclaire(q, lueur(l, x, y));
  poly(c('#1a1030'), [x + 1, y - 7, x + 5, y - 9, x + 11, y - 5, x + 12, y + 2, x + 6, y + 4, x, y + 2]);
  for (let i = 0; i < 4; i++) {
    const u = x + 1 + i * 2.6,
      h = 24 + 8 * hasard(i, 3);
    poly(c('#3d5a78'), [u - 1.4, y, u + 1.4, y, u + 0.8, y + h, u - 0.8, y + h], 0.5 + 0.12 * Math.sin(t * 2 + i * 2));
  }
}
export function Decor({ m }, e, maree, geante) {
  /* éveillé, un corail est éclairé de partout ; la lanterne, elle, n'éclaire que ce qu'elle approche */
  const peint = q => (q.k > 0.004 ? { ...m.lampe, partout: 0.85 * q.k } : m.lampe),
    jardin = leJardin(JARDIN).map((q, i) =>
      q.vivant ? { ...q, k: 0, note: i, dessin: (oe, l, t) => q.dessin(oe, peint(jardin[i]), t) } : q,
    ),
    /* la côte, derrière les terrasses : le bord du bassin, puis celui de la ville */
    choses = [...jardin, paroi(118.3, 256, 279, -30), paroi(127.3, 262, 279, -30, 129), ...lePort(PORT, -3).choses],
    /* devant elle, le sol est en coupe : rien n'y est posé, que ce qui enjambe le chemin */
    pres = choses.filter(q => q.z <= PLAN && q.z >= PLAN - 2).sort((a, b) => b.z - a.z);
  return {
    coraux: jardin.filter(q => q.vivant),
    /* ce qui est derrière elle, chacun à son rang */
    loin: choses.filter(q => q.z > PLAN),
    /* et sous l'eau : la mer ferme le jardin, la baleine passe entre deux */
    sousLaMer: [
      { z: 156, dessin: (oe, l, t, r) => surLaCarte(r, () => mer(r, maree, t)) },
      { z: 142, dessin: (oe, l, t, r) => surLaCarte(r, () => baleine(r, maree, t)) },
      { z: PLAN + 0.2, dessin: (oe, l, t, r) => surLaCarte(r, () => betes(r, maree, t)) },
    ],
    roches(r) {
      const l = m.lampe,
        t = m.t;
      rayon(r, maree, t);
      if (enVue(r, BENITIER.x - 110, BENITIER.y - 130, BENITIER.x + 110, BENITIER.y + 10))
        benitier(BENITIER, { ouvert: e.ouvert, feu: e.ouvert * (maree.t ? maree.feu : 1), l, t });
      if (enVue(r, 5880, 520, 6080, 720)) geante.dessiner(T.g, 0);
      if (enVue(r, SOURCE.x - 10, SOURCE.y - 20, SOURCE.x + 20, SOURCE.y + 40)) fente(r, l, t);
      if (enVue(r, ECHELLE.x - 20, ECHELLE.y0 - 20, ECHELLE.x + 20, ECHELLE.y1)) echelleDeFer(ECHELLE, l, t, 1);
      for (const [x] of FEUX)
        if (enVue(r, x - 40, solDuFond(x) - 20, x + 40, solDuFond(x) + 20)) enfouir(l, x - 9, solDuFond, 2.4);
    },
    devant(r) {
      if (geante.debout > 0.001 || enVue(r, 5880, 520, 6080, 720)) geante.dessiner(T.g, 1);
      dansLImage(r, () => pres.forEach(q => q.dessin(camera(r), m.lampe, m.t, r)));
      voile(r, maree, m.t);
    },
  };
}
