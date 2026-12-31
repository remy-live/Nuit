/* ═════════════ LE BANC DE SABLE ═════════════
   Au pied de la falaise. La mer est partie sans ses poissons.
     l'eau va à la lumière : hissée, une lanterne lève la mare, et la tient en l'air, en cercle ; ils y bondissent
     l'eau est comptée : deux lanternes se la partagent. On amène celle de derrière : tout passe à celle de devant, l'eau et ceux qui sont dedans
     les poissons vont à la lumière : tant que le premier mât brille, ceux qui sont dessous n'en voient pas d'autre */
import { K } from '../monde/plan.js';
import { lieu } from '../monde/niveau.js';
import { Decor } from './decor.js';
import { Mats } from './mats.js';
import { CHENAL, CORDE, FOND, HAUT, LARGE, MARE, PAROI, SABLE } from './plan.js';
import { Poissons } from './poissons.js';

const px = u => (u - LARGE[0]) * K,
  py = v => -v * K,
  points = p => p.map((v, k) => (k % 2 ? py(v) : px(v)));
/* depart : 'sable', quand elle est déjà en bas */
export function Greve({ depart = null } = {}) {
  const debut = depart ? [6.2, 0.02] : [CORDE.x - 0.1, 13],
    N = lieu(
      {
        nom: 'Le banc de sable',
        L: px(LARGE[1]),
        haut: py(HAUT),
        bas: py(FOND),
        allure: 1,
        gardeLampe: 1,
        lampe: [px(debut[0]), py(debut[1]) - 6],
        rocs: [points([...PAROI, ...SABLE.slice(2), LARGE[1] + 2, FOND, LARGE[0], FOND, LARGE[0], HAUT])],
        eaux: [
          [px(MARE.de), py(MARE.y), px(MARE.a), py(MARE.fond - 0.1), 1],
          [px(CHENAL.de - 1), py(CHENAL.y), px(LARGE[1]), py(CHENAL.fond - 0.2), 1],
        ],
        torches: [],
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
    { m, P } = N,
    ou = { px, py },
    mats = Mats(N, ou),
    /* scene : 'loin', elle descend, et on voit tout le banc · 'pres', le petit et elle · 'jeu' · 'adieu', il est dans le chenal avec les autres */
    e = (N.e = { t: 0, scene: depart ? 'jeu' : 'loin', depuis: 0, fin: 0, carte: 0, manque: 0 });
  const poissons = (N.poissons = Poissons(N, ou));
  N.mats = mats.L;
  P.cire = 1;
  P.f = 1;
  m.vent0 = 0;
  m.sc.decor = Decor(N, { ...ou, mats, poissons });
  N.lanterne(1);
  P.prendreLampe();

  /* la mare est un trou dans le sable : l'eau y suinte, tant qu'il en manque */
  const volume = (a, b) => {
    let v = 0;
    for (const q of m.eau.nappes(px(a), px(b), py(3))) v += (q.fond - q.haut) * m.eau.DX;
    return v;
  };
  let pleine = 0,
    tour = 0;
  const suinter = dt => {
    if (++tour % 30 === 0) {
      const v =
        volume(MARE.de, MARE.a) + m.cercles().reduce((s, l) => s + l.tient, 0) + m.eau.gouttes.reduce((s, q) => s + q.a, 0);
      pleine ||= v;
      e.manque = pleine - v;
    }
    if (e.manque > 60 && !P.nage) m.eau.verserA(px(16), py(MARE.fond + 0.1), 70 * dt, 0);
  };
  const vivre = dt => {
    e.t += dt;
    e.depuis += dt;
    raconter();
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    mats.pas(dt);
    poissons.pas(dt);
    suinter(dt);
    if (e.scene === 'adieu' && petit.libre) {
      e.fin += dt;
      e.carte = e.fin > 1.6 ? 1 : 0;
      if (e.fin > 9) N.fini = 1;
    }
  };
  /* elle finit de descendre d'elle-même ; elle voit le petit, elle va s'accroupir près de lui */
  const [petit] = poissons.L;
  /* pendant qu'on la regarde arriver, ils ne bougent guère */
  for (const q of poissons.L) q.calme = depart ? 0 : 1;
  const scene = quoi => Object.assign(e, { scene: quoi, depuis: 0 });
  const raconter = () => {
    if (e.scene === 'loin' && P.sol && P.mode === 'libre') scene('pres');
    if (e.scene === 'pres' && e.depuis > 1.9 && petit.calme) {
      petit.calme = 0;
      poissons.sauter(petit, -1);
    }
    if (e.scene === 'pres' && e.depuis > 3.3) {
      for (const q of poissons.L) q.calme = 0;
      scene('jeu');
    }
    if (e.scene === 'jeu' && poissons.L.every(q => q === petit || q.libre) && petit.chenal) {
      scene('adieu');
      poissons.saluer(petit);
    }
  };
  const PRES = 26; // elle s'arrête à cette distance de lui
  N.occupe = () => {
    if (e.scene === 'loin') return P.mode === 'corde' ? { d: 1 } : e.t < 1 ? { u: 1 } : {};
    if (e.scene !== 'pres') return 0;
    return petit.x - P.x > PRES ? { r: 1 } : e.depuis < 2.9 ? { d: 1 } : {};
  };
  N.essai = 1;
  N.ou = () => ({ x: P.x / K + LARGE[0], y: -P.y / K });
  if (depart) N.poser(40);
  N.vivre = vivre;
  return N;
}
