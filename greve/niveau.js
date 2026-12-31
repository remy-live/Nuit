/* ═════════════ LE BANC DE SABLE ═════════════
   Au pied de la falaise. La mer est partie, et elle a laissé un baleineau dans un trou d'eau ; sa mère est dans l'autre bassin, derrière un vieux quai.
     l'eau va à la lumière : une lanterne basse boit ce qui est sous elle, et la porte ; il y bondit
     deux lanternes qui se voient se partagent l'eau. Celle du trou ne suffit pas à deux : il faut aller en chercher chez sa mère, et la lampe du quai la remonte
     libre, il porte Doriane à travers le bassin. On allume au pied de l'autre falaise, on hisse ; la mère souffle, et le jet passe par-dessus */
import { K } from '../monde/plan.js';
import { lieu } from '../monde/niveau.js';
import { Epaves } from '../epaves/niveau.js';
import { Baleines } from './baleines.js';
import { Decor } from './decor.js';
import { Mats } from './mats.js';
import { BASSIN, CIME, CORDE, EN_FACE, FOND, GREVE, HAUT, LAISSEE, LARGE, PAROI, QUAI, SABLE, TROU } from './plan.js';

const px = u => (u - LARGE[0]) * K,
  py = v => -v * K,
  points = p => p.map((v, k) => (k % 2 ? py(v) : px(v)));
/* depart : 'sable', quand elle est déjà en bas ; 'libre', quand le petit a retrouvé sa mère */
export function Greve({ depart = null } = {}) {
  const debut = depart === 'libre' ? [GREVE.de + 0.6, 0.05] : depart ? [6.2, 0.02] : [CORDE.x - 0.1, 13],
    N = lieu(
      {
        nom: 'Le banc de sable',
        L: px(LARGE[1]),
        haut: py(HAUT),
        bas: py(FOND),
        allure: 1,
        gardeLampe: 1,
        lampe: [px(debut[0]), py(debut[1]) - 6],
        rocs: [points([...PAROI, ...SABLE.slice(2), ...EN_FACE.slice(2), LARGE[1], FOND, LARGE[0], FOND, LARGE[0], HAUT])],
        eaux: [
          [px(TROU.de), py(TROU.y), px(TROU.a), py(TROU.fond), 1],
          [px(BASSIN.de), py(BASSIN.y), px(BASSIN.a + 0.6), py(BASSIN.fond), 1],
        ],
        echelles: [{ x: px(QUAI.a) + 6, y0: py(QUAI.haut), y1: py(QUAI.pied), s: -1 }],
        torches: [LAISSEE.map((v, k) => (k ? py(v) : px(v)))],
        cordes: [
          {
            pts: [
              [px(CORDE.x), py(CORDE.haut)],
              [px(CORDE.x), py(CORDE.bas)],
            ],
            de: [px(CORDE.x), py(CORDE.haut)],
          },
        ],
      },
      px(debut[0]),
      py(debut[1]) - 0.3,
    ),
    { m, P } = N;
  m.torches[0].feu = 1;
  /* scene : 'loin', elle descend, et on voit tout, du petit à sa mère · 'pres', lui et elle · 'jeu' · 'adieu', elle est en haut de l'autre falaise */
  const e = (N.e = { t: 0, scene: depart ? 'jeu' : 'loin', depuis: 0, fin: 0, carte: 0 }),
    mats = Mats(N, { px, py, surElle: () => baleines.surLui(baleines.mere) }),
    baleines = (N.baleines = Baleines(N, { px, py, mats })),
    { petit, mere } = baleines;
  N.mats = mats.L;
  N.signal = mats.signal;
  N.ou = () => ({ x: P.x / K + LARGE[0], y: -P.y / K });
  P.cire = 1;
  P.f = 1;
  m.vent0 = 0;
  m.sc.decor = Decor(N, { px, py, mats, baleines });
  N.lanterne(1);
  P.prendreLampe();
  if (depart === 'libre') for (const t of mats.L) Object.assign(t, { feu: 1, but: 1, k: 1 });
  if (depart === 'libre') Object.assign(petit, { x: px(BASSIN.de + 8), y: py(BASSIN.y) + 14, etat: 'libre', depuis: 3 });

  const scene = quoi => Object.assign(e, { scene: quoi, depuis: 0 });
  const raconter = () => {
    if (e.scene === 'loin' && P.sol && P.mode === 'libre') scene('pres');
    if (e.scene === 'pres' && e.depuis > 3.6) scene('jeu');
    if (e.scene === 'jeu' && P.sol && !P.sol.b && P.y < py(CIME.y - 0.5) && P.x > px(CIME.x + 1.2)) scene('adieu');
  };
  const vivre = dt => {
    e.t += dt;
    e.depuis += dt;
    raconter();
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    mats.pas(dt);
    baleines.pas(dt);
    if (e.scene === 'adieu') {
      e.fin += dt;
      e.carte = e.fin > 1.4 ? 1 : 0;
      if (e.fin > 9) N.passe = () => Epaves();
    }
  };
  /* elle finit de descendre d'elle-même ; elle va jusqu'au bord du trou, et ils se regardent */
  N.occupe = () => {
    if (e.scene === 'loin') return P.mode === 'corde' ? { d: 1 } : e.t < 1 ? { u: 1 } : {};
    if (e.scene === 'adieu') return e.fin < 0.5 ? { r: 1 } : {};
    if (e.scene !== 'pres') return 0;
    return P.x < px(TROU.de - 0.7) ? { r: 1 } : e.depuis < 3.2 ? { d: 1 } : {};
  };
  N.essai = 1;
  if (depart) N.poser(40);
  N.vivre = vivre;
  N.mere = mere;
  return N;
}
