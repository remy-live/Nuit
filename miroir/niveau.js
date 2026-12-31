/* ═════════════ LE MIROIR ═════════════
   Rien à résoudre : elle marche, et l'image se retourne sous ses pas. Où sont les choses, et quand elles changent : plan.js. */
import { borne } from '../film/dessin.js';
import { lieu } from '../monde/niveau.js';
import { K } from '../monde/plan.js';
import { Decor } from './decor.js';
import { COMPAGNON, FIN, LARGE, penche, px } from './plan.js';

const VIE = 2.6; // ce que dure un rond dans l'eau, en secondes
/* depart : 'envers', quand l'image s'est déjà retournée */
export function Miroir({ depart = null } = {}) {
  const debut = depart ? 104 : -5,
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
  /* scene : 'loin', l'eau à perte de vue · 'jeu' · 'adieu', quelqu'un passe, qu'on ne voit pas */
  const e = (N.e = { t: 0, scene: depart ? 'jeu' : 'loin', depuis: 0, fin: 0, carte: 0, roulis: penche(debut) });
  /* celui du reflet : v, son allure ; pas, sa foulée ; debout, de 0 (il court) à 1 (il attend) */
  const lui = (N.lui = { quoi: 'absent', x: 0, v: 0, pas: 0, sens: 1, debout: 1, attend: 0 });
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
  /* lui marche de l'autre côté de la même eau : ses ronds à lui, on les voit d'ici */
  const accompagner = (dt, u) => {
    if (lui.quoi === 'absent') {
      if (u > COMPAGNON.vient) Object.assign(lui, { quoi: 'rejoint', x: P.x - 330, v: 90 });
      return;
    }
    if (lui.quoi === 'parti') {
      if (e.scene === 'adieu' && e.depuis > 0.8) Object.assign(lui, { quoi: 'passe', x: P.x - 250, v: 92 });
      return;
    }
    if (lui.quoi === 'rejoint' && u > COMPAGNON.devance) lui.quoi = 'devance';
    if (lui.quoi === 'devance' && u > COMPAGNON.fuit) lui.quoi = 'fuit';
    if (lui.quoi === 'fuit' && lui.x > P.x + 420) return void (lui.quoi = 'parti');
    const but = { rejoint: P.x - 21, devance: P.x + 128, fuit: Infinity, passe: Infinity }[lui.quoi],
      voulue = but === Infinity ? (lui.quoi === 'fuit' ? 168 : 92) : borne((but - lui.x) * 2.4, -110, 165);
    lui.v += (voulue - lui.v) * Math.min(1, dt * 4.5);
    if (Math.abs(lui.v) < 6) lui.v = 0;
    lui.x += lui.v * dt;
    lui.attend = lui.v ? 0 : lui.attend + dt;
    /* il l'a devancée, et elle ne vient pas : il se retourne */
    if (lui.v) lui.sens = Math.sign(lui.v);
    else if (lui.attend > 0.9) lui.sens = Math.sign(P.x - lui.x) || 1;
    lui.debout += (1 - borne((Math.abs(lui.v) - 8) / 120, 0, 0.9) - lui.debout) * Math.min(1, dt * 6);
    const n = Math.floor(lui.pas * 2);
    lui.pas += Math.abs(lui.v * dt) / (62 - 14 * lui.debout);
    if (Math.floor(lui.pas * 2) !== n) rond(lui.x + 9 * lui.sens, 1, 0.45);
  };
  N.vivre = dt => {
    e.t += dt;
    e.depuis += dt;
    const u = N.ou().x;
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    marcher();
    accompagner(dt, u);
    for (const r of N.ronds) r.age += dt / VIE;
    N.ronds = N.ronds.filter(r => r.age < 1);
    e.roulis += (penche(u) - e.roulis) * Math.min(1, dt * 3);
    /* l'image a fait un tour entier : elle est revenue où elle était */
    N.roulis = e.roulis;
    if (e.scene === 'loin' && e.depuis > 4.5) scene('jeu');
    if (e.scene === 'jeu' && P.sol && u > FIN) scene('adieu');
    if (e.scene === 'adieu' && (e.fin += dt) > 9) N.fini = 1;
  };
  N.occupe = () => (e.scene === 'loin' ? (e.depuis < 3 ? { r: 1 } : {}) : e.scene === 'adieu' ? {} : 0);
  N.essai = 1;
  N.poser(40);
  N.ronds.length = 0;
  return N;
}
