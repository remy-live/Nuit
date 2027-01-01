/* ═════════════ LA LUNE ET LA VOILE ═════════════
   Elle monte à bord du second navire par son échelle de corde. Où sont les choses, et ce qu'on y fait : plan.js. */
import { suite } from '../epaves/plan.js';
import { Miroir } from '../miroir/niveau.js';
import { cloche, doux } from '../film/dessin.js';
import { RIEN, lieu } from '../monde/niveau.js';
import { K } from '../monde/plan.js';
import { Decor } from './decor.js';
import {
  BASSIN,
  CLOISON,
  ETAMBOT,
  EAU,
  FIN,
  FOND,
  GREVE,
  HAUT,
  LAISSEE,
  LARGE,
  LUNE,
  MAT,
  PLAINE,
  PLANCHE,
  POUPE,
  PROUE,
  PUITS,
  RADEAUX,
  RUPTURE,
  VOILE,
  arriere,
  fond,
  gaillard,
  pont,
} from './plan.js';

const px = u => (u - LARGE[0]) * K,
  py = v => -v * K,
  points = L => L.flatMap(([u, v]) => [px(u), py(v)]);
/* la planche de la poupe : sa longueur, sa pente ; et son bout, d'où pend la corde */
const [A, B] = PLANCHE.v.map((v, i) => [px(i ? PLANCHE.a : PLANCHE.de), py(v)]),
  long = Math.hypot(B[0] - A[0], B[1] - A[1]),
  pente = Math.atan2(B[1] - A[1], B[0] - A[0]),
  bout = () => [B[0] - 7, B[1] + 2.4],
  planche = () => ({
    ...{ k: 'planche', x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2 + 2.4, w: long, h: 4.8, a: pente },
    ...{ fixe: 1, fragile: 1, clou: -1, fente: PLANCHE.fente * K - long / 2, tient: 0.3 },
  });
const DEPARTS = { bord: 15, poupe: 37, reveil: 38.6 };
/* depart : 'bord', quand elle est déjà sur le pont · 'poupe', quand elle a passé les bassins · 'reveil', au pied du navire : elle est tombée, elle dort */
export function Voile({ depart = null } = {}) {
  const u0 = DEPARTS[depart],
    debut = depart ? [u0, u0 > PUITS.a ? arriere(u0) : pont(u0)] : [-9, 1.05],
    N = lieu(
      {
        nom: 'La lune et la voile',
        L: px(LARGE[1]),
        haut: py(HAUT),
        bas: py(FOND),
        allure: 1,
        gardeLampe: 1,
        lampe: [px(debut[0]), py(debut[1]) - 6],
        rocs: [
          points([
            ...PLAINE,
            [8.4, 3],
            [6.2, 7.4],
            ...suite(gaillard, PROUE, RUPTURE, 2),
            ...suite(pont, RUPTURE, BASSIN.de, 2),
            [BASSIN.de, fond(BASSIN.de)],
            [PUITS.a, fond(PUITS.a)],
            ...suite(arriere, PUITS.a, 39.9, 1.6),
            ...ETAMBOT,
            ...GREVE,
            [LARGE[1], FOND],
            [LARGE[0], FOND],
          ]),
          points([
            [CLOISON.de, CLOISON.haut],
            [CLOISON.a, CLOISON.haut],
            [CLOISON.a, CLOISON.bas],
            [CLOISON.de, CLOISON.bas],
          ]),
        ],
        eaux: [[px(BASSIN.de), py(EAU), px(PUITS.a), py(0.8), 1]],
        clair: { lune: points([LUNE.ou]), force: LUNE.force, montre: LUNE.montre.map(py) },
        voiles: [
          {
            ...{ x: px(VOILE.u), haut: py(VOILE.haut), bas: py(VOILE.bas), course: VOILE.course * K },
            ...{ demi: 48, poulie: [px(MAT.u), py(MAT.haut - 0.5)] },
            treuil: {
              x: px(VOILE.treuil),
              y: py(pont(VOILE.treuil)) - 17.4,
              mx: px(VOILE.treuil) - 9.4,
              my: py(pont(17.3)),
              cote: 1,
            },
          },
        ],
        echelles: [
          { x: px(PROUE) - 6, y0: py(gaillard(PROUE)), y1: py(1.05), s: 1 },
          { x: px(RUPTURE) + 6, y0: py(gaillard(RUPTURE)), y1: py(pont(RUPTURE)), s: -1 },
          { x: px(BASSIN.de) + 6, y0: py(pont(BASSIN.de)), y1: py(fond(BASSIN.de)), s: -1 },
          { x: px(CLOISON.a) + 6, y0: py(CLOISON.haut), y1: py(fond(CLOISON.a)), s: -1 },
        ],
        objets: [
          ...RADEAUX.map(u => ({
            ...{ k: 'caisse', x: px(u), y: py(EAU) - 3, w: 2 * K, h: 10, d: 0.26, mu: 0.6, rails: 1 },
          })),
          planche(),
        ],
        cordes: [
          {
            pts: [bout(), [bout()[0], py(PLANCHE.corde)]],
            de: { o: RADEAUX.length, u: long / 2 - 7, v: 2.4 },
          },
        ],
        torches: [[px(LAISSEE[0]), py(LAISSEE[1])]],
        zones: [[px(PROUE), px(POUPE), 'bois']],
      },
      px(debut[0]),
      py(debut[1]) - 0.3,
    ),
    { m, P } = N;
  /* scene : 'loin', on voit tout · 'jeu' · 'chute', la planche a cédé, et tout devient flou · 'dort' · 'reveil' · 'suite', elle suit les pas
     tombee : depuis quand elle est par terre · traces : de 0 à 1, les pas de celui qui est passé pendant qu'elle dormait */
  const e = (N.e = { t: 0, scene: depart ? 'jeu' : 'loin', depuis: 0, tombee: 0, fin: 0, carte: 0, nuage: 1, traces: 0 });
  N.radeaux = m.corps.filter(b => b.rails);
  N.ou = () => ({ x: P.x / K + LARGE[0], y: -P.y / K });
  P.cire = 1;
  P.f = 1;
  m.vent0 = 0;
  m.sc.decor = Decor(N, { px, py });
  N.lanterne(1);
  P.prendreLampe();

  /* un nuage cache la lune jusqu'à ce qu'elle soit sur le pont. Il s'en va : la clarté tombe, et l'eau s'en va avec elle là où la voile la laisse passer */
  let vent = 0;
  const degager = dt => {
    const { x, y } = N.ou();
    if (vent || (x > RUPTURE + 0.4 && y < 6.6 && P.sol)) vent += dt;
    e.nuage = 1 - doux(vent, 0.6, 9);
    m.clair.k = doux(1 - e.nuage, 0.05, 0.75);
  };
  degager(0);

  const scene = quoi => Object.assign(e, { scene: quoi, depuis: 0 });
  const usee = m.corps.find(b => b.clou);
  /* la planche ne la porte plus : elle tombe, et sa lanterne lui échappe */
  const tomber = dt => {
    if (e.scene === 'jeu' && (!m.corps.includes(usee) || (P.mode === 'sonnee' && P.x > px(PLANCHE.de)))) {
      if (P.mode !== 'sonnee') P.assommer();
      m.pousser(m.lampe, 32);
      scene('chute');
    }
    if (e.scene !== 'chute' || !(P.mode === 'sonnee' && P.sol && P.y > py(GREVE[1][1] + 1.2))) return;
    if (!e.tombee) {
      N.lanterne(0);
      m.sons.push('eteint');
    }
    e.tombee += dt;
    N.flou = doux(e.tombee, 0.15, 2.3);
    if (e.tombee > 2.8) N.passe = () => Miroir({ veille: N.dormir() });
  };
  N.vivre = dt => {
    e.t += dt;
    e.depuis += dt;
    degager(dt);
    tomber(dt);
    /* tant qu'elle n'a pas à se relever, elle reste couchée */
    if (e.scene === 'chute' || e.scene === 'dort') P.mt = Math.min(P.mt, 1.2);
    if (!P.lampe && P.mode === 'releve' && !e.traces) P.prendreLampe();
    if (e.scene === 'loin' && e.depuis > 5) scene('jeu');
    if (e.scene === 'reveil') {
      N.flou = 0.4 * cloche(e.depuis, 0, 0.7, 0.9, 2.6);
      if (P.lampe) scene('suite');
    }
    if (e.scene === 'suite' && P.x > px(FIN)) e.fin += dt;
    if (e.fin > 2.5) N.fini = 1;
  };
  N.occupe = () => {
    if (e.scene === 'loin') return e.depuis < 3 && P.x < px(-4) ? { r: 1 } : {};
    if (e.scene === 'chute' || e.scene === 'dort' || e.fin) return {};
    if (e.scene === 'reveil') {
      if (e.depuis < 1.6 || P.mode !== 'libre') return {};
      /* sa lanterne : quand elle est devant, elle la reprend */
      if (Math.abs(m.lampe.x - P.x) < 15) return N.reprendre();
    }
    return 0;
  };
  /* quelqu'un l'a remise debout, et rallumée */
  N.rallumer = () => {
    const { x } = m.lampe;
    P.rendreLampe(x, m.sonde(x, P.y - 20, x, P.y + 40).y - 5.8, 0, 0, true);
    N.lanterne(1);
    m.sons.push('feu');
  };
  /* elle dort, là où elle est tombée ; elle rêve (miroir/), et c'est à ce même lieu qu'elle revient */
  N.dormir = () => {
    N.flou = 0;
    N.passe = null;
    N.bruits.length = 0;
    e.lit = [P.x, m.sonde(P.x, P.y - 20, P.x, P.y + 40).y];
    scene('dort');
    return N;
  };
  N.reveiller = () => scene('reveil');

  N.essai = 1;
  N.poser(depart ? 240 : 40);
  /* pendant que les choses se posaient, le nuage n'a pas bougé */
  vent = depart && u0 > PUITS.a ? 100 : 0;
  degager(0);
  if (depart === 'reveil') {
    /* elle est tombée, comme on l'a vu ; et les choses se sont posées */
    for (let i = 0; i < 1200 && !N.passe; i++) N.pas({ ...RIEN, r: 1 });
    N.dormir();
  }
  return N;
}
/* pour y aller tout droit : elle ouvre les yeux */
export function Reveil() {
  const N = Voile({ depart: 'reveil' });
  N.rallumer();
  Object.assign(N.e, { traces: 1, allumee: 1 });
  N.reveiller();
  return N;
}
