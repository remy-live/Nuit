/* ═════════════ LE MIROIR ═════════════
   Elle est tombée du navire, et ce qui suit, elle le rêve. Rien à résoudre : elle marche, et l'image se retourne sous ses pas. Où sont les choses, et quand elles changent : plan.js. */
import { borne, doux } from '../film/dessin.js';
import { RIEN, lieu } from '../monde/niveau.js';
import { K } from '../monde/plan.js';
import { Voile } from '../voile/niveau.js';
import { Decor } from './decor.js';
import { COMPAGNON, EVEIL, FIN, LARGE, VEILLE, penche, px } from './plan.js';

const VIE = 2.6; // ce que dure un rond dans l'eau, en secondes
const DEPARTS = { envers: 104, reflet: FIN - 34 };
/* elle vient de tomber : elle se relève, et tout est flou. depart : 'envers', quand l'image s'est déjà retournée · 'reflet', peu avant la fin */
export function Miroir({ depart = null, veille } = {}) {
  const debut = DEPARTS[depart] ?? -5,
    N = lieu(
      {
        ...{ nom: 'Le miroir', L: px(LARGE[1]), haut: -600, bas: 300, allure: 1, gardeLampe: 1 },
        lampe: [px(debut), -6],
        rocs: [[-60, 0, px(LARGE[1]) + 60, 0, px(LARGE[1]) + 60, 300, -60, 300]],
      },
      px(debut),
      -0.3,
    ),
    { m, P } = N;
  /* scene : 'releve', elle est tombée là · 'loin', l'eau à perte de vue · 'jeu' · 'arrive', elle va jusqu'au-dessus d'elle-même · 'eveil' (plan.js : EVEIL)
     veille : ce qui est vrai : le navire, et elle, qui dort à son pied. C'est le lieu d'où elle vient, et où elle revient */
  const e = (N.e = { t: 0, scene: 'jeu', depuis: 0, carte: 0, roulis: penche(debut), efface: 0 });
  N.veille = veille || Voile({ depart: 'reveil' });
  /* celui du reflet : v, son allure ; pas, sa foulée ; debout, de 0 (il court) à 1 (il attend) */
  const lui = (N.lui = { quoi: debut > COMPAGNON.fuit ? 'parti' : 'absent', x: 0, v: 0, pas: 0, sens: 1, debout: 1, attend: 0 });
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
  /* sous ses pieds, à chaque pas, l'eau fait un rond ; et un plus grand quand elle retombe */
  let pas = 0,
    enLAir = 0;
  const marcher = () => {
    const n = Math.floor(P.ph * 2);
    if (P.sol && enLAir > 0.12) rond(P.x, 1.7);
    else if (P.sol && n !== pas) rond(P.x + P.f * (P.foul || 12) * 0.8, 1, 0.6);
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
    if (lui.quoi === 'fuit' && lui.x > P.x + 420) return void (lui.quoi = 'parti');
    marche(lui.quoi === 'fuit' ? 168 : borne((P.x + (lui.quoi === 'devance' ? 128 : -21) - lui.x) * 2.4, -110, 165), dt);
    /* il l'a devancée, et elle ne vient pas : il se retourne */
    if (lui.attend > 0.9) lui.sens = Math.sign(P.x - lui.x) || 1;
  };
  /* à la fin, il n'y a plus que ses pas. Ils viennent jusqu'à celle qui dort, sa lanterne se rallume, et ils s'en vont */
  const eveiller = dt => {
    const t = e.depuis,
      la = px(FIN) - 40;
    if (t > EVEIL.vient && lui.quoi !== 'passe') Object.assign(lui, { quoi: 'passe', x: px(FIN) + 290, v: -100 });
    if (lui.quoi === 'passe') marche(t > EVEIL.repart ? -96 : borne((la - lui.x) * 2.6, -112, 40), dt);
    const { e: vrai } = N.veille;
    if (t > EVEIL.allume && !vrai.allumee) {
      vrai.allumee = 1;
      N.veille.rallumer();
      m.sons.push('feu');
    }
    vrai.traces = borne((t - EVEIL.repart) / 3.4, 0, 1);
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
    for (const r of N.ronds) r.age += dt / VIE;
    N.ronds = N.ronds.filter(r => r.age < 1);
    /* ce qui est vrai ne bouge que lorsqu'on le voit */
    if (u > FIN - VEILLE - 6) N.veille.pas({ ...RIEN });
    N.veille.bruits.length = 0;
    const tourne = e.scene === 'eveil' ? Math.PI * doux(e.depuis, ...EVEIL.tourne) : 0;
    e.roulis += (penche(u) + tourne - e.roulis) * Math.min(1, dt * 3);
    N.roulis = e.roulis;
    if (e.scene === 'releve') {
      N.flou = 1 - doux(e.t, 0.5, 4);
      if (P.lampe && !P.geste) scene('loin');
    }
    if (e.scene === 'loin') {
      N.flou = Math.max(0, 1 - doux(e.t, 0.5, 4));
      if (e.depuis > 5) scene('jeu');
    }
    if (e.scene === 'jeu' && P.sol && u > FIN - 3) scene('arrive');
    if (e.scene === 'arrive' && P.x > px(FIN) - 4) scene('eveil');
    if (e.scene === 'eveil') eveiller(dt);
  };
  N.occupe = () => {
    /* assommée d'un saut, elle a lâché sa lanterne : elle la reprend */
    if (!P.lampe) return N.reprendre();
    if (e.scene === 'jeu') return 0;
    if (e.scene === 'loin') return e.depuis > 0.8 && e.depuis < 3.4 ? { r: 1 } : {};
    if (e.scene === 'arrive') return { r: 1 };
    /* elle se penche sur l'eau */
    return e.scene === 'eveil' && e.depuis > 0.7 ? { d: 1 } : {};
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
