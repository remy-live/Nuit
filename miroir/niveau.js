/* ═════════════ LE MIROIR ═════════════
   Elle est tombée du navire, et ce qui suit, elle le rêve. Poser sa lanterne sur son reflet retourne le monde : elle passe de l'autre côté de l'eau. Où sont les choses : plan.js. */
import { borne, doux } from '../film/dessin.js';
import { RIEN, lieu } from '../monde/niveau.js';
import { K } from '../monde/plan.js';
import { Voile } from '../voile/niveau.js';
import { Decor } from './decor.js';
import {
  CAISSE,
  COMPAGNON,
  COQUE,
  EPAVES,
  EVEIL,
  FIN,
  LARGE,
  NAVIRES,
  OBSTACLES,
  ROCHER,
  SABLE,
  SANS,
  TOUR,
  VEILLE,
  px,
} from './plan.js';

const VIE = 2.6, // ce que dure un rond dans l'eau, en secondes
  MUR = 220, // rien de ce qui barre la route ne se grimpe
  PRES = 3; // à combien de la lanterne éteinte il faut poser la sienne, à la fin
const mur = (de, a) => ({ k: 'poutre', x: px((de + a) / 2), y: -MUR / 2, w: (a - de) * K, h: MUR, fixe: 1, dessin: () => {} });
/* où elle commence, et de quel côté. envers : une fois passée de l'autre côté · caisse : devant les quatre planches · reflet : peu avant la fin */
const DEPARTS = { envers: [60, NAVIRES], caisse: [86, EPAVES], reflet: [204, EPAVES] };
/* elle vient de tomber : elle se relève, et tout est flou */
export function Miroir({ depart = null, veille } = {}) {
  const [debut, cote0] = DEPARTS[depart] ?? [-5, EPAVES],
    N = lieu(
      {
        ...{ nom: 'Le miroir', L: px(LARGE[1]), haut: -600, bas: 300, allure: 1 },
        lampe: [px(debut), -6],
        rocs: [[-60, 0, ...ROCHER.flatMap(([u, v]) => [px(u), -v * K]), px(LARGE[1]) + 60, 0, px(LARGE[1]) + 60, 300, -60, 300]],
        objets: [
          ...OBSTACLES.map(q => ({ ...mur(q.de, q.a), cote: q.cote })),
          { ...mur(COQUE, COQUE + 8), cote: EPAVES },
          {
            ...{ k: 'caisse', x: px(CAISSE.u), y: (-CAISSE.cote * K) / 2, w: CAISSE.cote * K, h: CAISSE.cote * K, d: 0.3 },
            ...{ cote: NAVIRES, dessin: () => {} },
          },
        ],
      },
      px(debut),
      -0.3,
    ),
    { m, P } = N;
  /* scene : 'releve', elle est tombée là · 'loin', l'eau à perte de vue · 'jeu' · 'tour', le monde se retourne · 'eveil' (plan.js : EVEIL)
     cote : de quel côté de l'eau elle est ; tours : combien de demi-tours l'image a faits ; posee : depuis quand sa lanterne est sur l'eau, ou -1 ; jeu : depuis quand elle est libre d'aller
     veille : ce qui est vrai : le navire, et elle, qui dort à son pied. C'est le lieu d'où elle vient, et où elle revient */
  const e = (N.e = {
    t: 0,
    scene: 'jeu',
    depuis: 0,
    carte: 0,
    cote: cote0,
    tours: cote0,
    roulis: cote0 * Math.PI,
    posee: -1,
    jeu: 0,
    efface: 0,
    nuit: 0,
  });
  N.veille = veille || Voile({ depart: 'reveil' });
  N.caisse = m.corps.find(b => b.k === 'caisse');
  /* sa lanterne éteinte, à côté d'elle qui dort : dans l'eau, c'est le reflet de la sienne */
  N.eteinte = px(FIN) + N.veille.e.lit[0] - N.veille.m.lampe.x;
  /* celui du reflet : v, son allure ; pas, sa foulée ; debout, de 0 (il court) à 1 (il attend) */
  const lui = (N.lui = {
    quoi: debut > COMPAGNON.attend ? 'parti' : 'absent',
    x: 0,
    v: 0,
    pas: 0,
    sens: 1,
    debout: 1,
    attend: 0,
  });
  N.ronds = []; // [x, son âge, sa force]
  N.ou = () => ({ x: P.x / K + LARGE[0], y: -P.y / K });
  P.cire = 1;
  P.f = 1;
  m.vent0 = 0;
  m.sc.decor = Decor(N);
  N.lanterne(1);
  P.prendreLampe();

  const scene = quoi => Object.assign(e, { scene: quoi, depuis: 0 });
  const rond = (x, force, bruit = force) => {
    N.ronds.push({ x, force, age: 0 });
    m.sons.push(['flaque', bruit]);
  };
  const auSec = x => x > px(SABLE[0]) && x < px(SABLE[1]);

  /* ── les deux côtés ── ce qui est de l'autre côté n'est pas là */
  const passer = cote => {
    e.cote = cote;
    for (const b of m.corps) if (b.cote !== undefined) m.presenter(b, b.cote === cote);
  };
  passer(cote0);
  /* l'eau la reflète, là, avec sa lanterne en x ? Pas sur du sable, ni sur un rocher, ni là où l'on voit autre chose dans l'eau */
  const miroite = x => {
    const [de, a] = [Math.min(P.x, x) - 8, Math.max(P.x, x) + 8];
    return (
      P.y > -3 &&
      !auSec(de) &&
      !auSec(a) &&
      a < px(SANS) &&
      !m.corps.some(b => b.cote !== undefined && b.cote !== e.cote && b.x - b.w / 2 < a && b.x + b.w / 2 > de)
    );
  };
  /* où sa lanterne est attendue : sur celle qui est éteinte ; ou, quand elle s'arrête pour regarder, sur son reflet */
  let arret = 0;
  const attendre = dt => {
    /* perchée sur la caisse ou sur le rocher, elle la garde à la main */
    m.sc.gardeLampe = P.y < -3;
    arret = P.sol && Math.abs(P.vx) < 5 && e.scene === 'jeu' ? arret + dt : 0;
    const devant = P.x + P.f * 9,
      x = Math.abs(N.eteinte - P.x) < 24 ? N.eteinte : arret > 0.5 && miroite(devant) ? devant : null;
    /* on le voit du côté où elle est */
    m.socle = x === null ? null : { x, y: e.cote === EPAVES ? -4 : 22 };
  };
  /* elle pose sa lanterne. La flamme touche son reflet, et le monde se retourne ; celle qui dort n'attendait qu'elle */
  const poserLanterne = dt => {
    const { lampe } = m;
    if (P.lampe) return void (e.posee = -1);
    if (e.posee < 0) {
      /* assommée d'un saut, elle l'a lâchée : cela ne compte pas */
      if (P.mode !== 'libre') return void (e.posee = 0);
      if (Math.hypot(...m.vitesse(lampe)) > 6) return;
      e.posee = 0;
      if (e.scene !== 'jeu') return;
      if (!auSec(lampe.x)) rond(lampe.x, 1.8);
      if (Math.abs(lampe.x - N.eteinte) < PRES) scene('eveil');
      else if (miroite(lampe.x)) scene('tour');
      return;
    }
    e.posee += dt;
  };
  const tourner = () => {
    const t = e.depuis;
    e.roulis = Math.PI * (e.tours + doux(t, TOUR.debut, TOUR.fin));
    if (t > TOUR.passe && e.cote === e.tours % 2) passer(1 - e.cote);
    if (t < TOUR.fin) return;
    e.tours++;
    e.roulis = Math.PI * e.tours;
    scene('jeu');
  };

  /* sous ses pieds, à chaque pas, l'eau fait un rond ; et un plus grand quand elle retombe */
  let pas = 0,
    enLAir = 0;
  const marcher = () => {
    const n = Math.floor(P.ph * 2),
      dansLEau = P.sol && P.y > -3 && !auSec(P.x);
    if (dansLEau && enLAir > 0.12) rond(P.x, 1.7);
    else if (dansLEau && n !== pas) rond(P.x + P.f * (P.foul || 12) * 0.8, 1, 0.6);
    pas = n;
    enLAir = P.sol ? 0 : enLAir + 1 / 60;
  };
  /* il avance de v, et ses pas font des ronds : lui marche de l'autre côté de la même eau, on les voit d'ici */
  const marche = (voulue, dt) => {
    lui.v += (voulue - lui.v) * Math.min(1, dt * 4.5);
    if (Math.abs(lui.v) < 6) lui.v = 0;
    lui.x += lui.v * dt;
    lui.attend = lui.v ? 0 : lui.attend + dt;
    if (lui.v) lui.sens = Math.sign(lui.v);
    lui.debout += (1 - borne((Math.abs(lui.v) - 8) / 120, 0, 0.9) - lui.debout) * Math.min(1, dt * 6);
    const n = Math.floor(lui.pas * 2);
    lui.pas += Math.abs(lui.v * dt) / (62 - 14 * lui.debout);
    if (Math.floor(lui.pas * 2) !== n) rond(lui.x + 9 * lui.sens, 1, 0.45);
  };
  const accompagner = (dt, u) => {
    if (lui.quoi === 'parti') return;
    if (lui.quoi === 'absent') {
      if (u > COMPAGNON.vient) Object.assign(lui, { quoi: 'rejoint', x: P.x - 330, v: 90 });
      return;
    }
    if (lui.quoi === 'rejoint' && u > COMPAGNON.devance) lui.quoi = 'devance';
    if (lui.quoi === 'devance' && u > COMPAGNON.fuit) lui.quoi = 'fuit';
    if (lui.x > px(COMPAGNON.disparait)) return void (lui.quoi = 'parti');
    marche(
      lui.quoi === 'fuit' ? 168 : borne(((lui.quoi === 'devance' ? px(COMPAGNON.attend) : P.x - 21) - lui.x) * 2.4, -110, 165),
      dt,
    );
    /* il l'a devancée, et elle ne vient pas : il se retourne */
    if (lui.attend > 0.9) lui.sens = Math.sign(P.x - lui.x) || 1;
  };

  /* ── elle la réveille ── sa flamme passe dans l'eau, et c'est l'autre lanterne qui s'allume ; la nuit tombe sur le rêve, l'image se retourne une dernière fois, et il s'efface */
  const eveiller = () => {
    const t = e.depuis,
      { e: vrai } = N.veille;
    if (!vrai.allumee) {
      vrai.allumee = vrai.traces = 1;
      N.lanterne(0);
      N.veille.rallumer();
      m.sons.push('feu');
    }
    e.nuit = doux(t, ...EVEIL.nuit);
    e.roulis = Math.PI * (e.tours + doux(t, ...EVEIL.tourne));
    e.efface = doux(t, ...EVEIL.efface);
    if (t > EVEIL.fin) {
      N.veille.reveiller();
      N.passe = () => N.veille;
    }
  };
  N.vivre = dt => {
    e.t += dt;
    e.depuis += dt;
    const u = N.ou().x;
    marcher();
    accompagner(dt, u);
    poserLanterne(dt);
    attendre(dt);
    for (const r of N.ronds) r.age += dt / VIE;
    N.ronds = N.ronds.filter(r => r.age < 1);
    /* ce qui est vrai ne bouge que lorsqu'on le voit */
    if (u > FIN - VEILLE - 6) N.veille.pas({ ...RIEN });
    N.veille.bruits.length = 0;
    if (e.scene === 'releve') {
      N.flou = 1 - doux(e.t, 0.5, 4);
      if (P.lampe && !P.geste) scene('loin');
    }
    if (e.scene === 'loin') {
      N.flou = Math.max(0, 1 - doux(e.t, 0.5, 4));
      if (e.depuis > 5) scene('jeu');
    }
    if (e.scene === 'tour') tourner();
    if (e.scene === 'eveil') eveiller();
    if (e.scene !== 'releve' && e.scene !== 'loin') e.jeu += dt;
    N.roulis = e.roulis;
  };
  N.occupe = () => {
    /* elle reste penchée sur l'eau */
    if (e.scene === 'tour' || e.scene === 'eveil') return { d: 1 };
    if (e.scene === 'loin') return e.depuis > 0.8 && e.depuis < 3.4 ? { r: 1 } : {};
    /* elle ne part pas sans sa lanterne */
    if (P.lampe) return 0;
    if (e.posee >= 0 && e.posee < 0.5) return {};
    return Math.abs(m.lampe.y - P.y) < 14 ? N.reprendre() : 0;
  };
  N.essai = 1;
  N.poser(40);
  N.ronds.length = 0;
  if (!depart) {
    scene('releve');
    e.t = 0;
    P.assommer();
    /* sa lanterne est là, à côté d'elle, allumée */
    P.rendreLampe(P.x + 30, -6, 0, 0, true);
    N.flou = 1;
  }
  return N;
}
