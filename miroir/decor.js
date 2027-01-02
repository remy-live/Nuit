/* ═════════════ LE MIROIR, CE QU'ON VOIT ═════════════
   Deux mondes de part et d'autre d'une même eau : le nôtre, ses épaves ; et celui du reflet, où la mer est encore là. On les peint toujours ensemble, l'un debout, l'autre renversé.
   L'horizon passe au milieu de l'image. Quand elle se penche, l'œil descend vers l'eau, la traverse, et regarde de l'autre côté : à plat ventre sur l'eau, les deux mondes sont la même image. */
import { teinte } from '../descente/decor.js';
import { FOYER, Oeil } from '../film/ciel.js';
import {
  T,
  aPart,
  borne,
  cloche,
  dans,
  doux,
  eclat,
  entre,
  halo,
  hasard,
  hexa,
  lumiere,
  melange,
  placer,
  poly,
  rect,
  renverser,
  reposer,
} from '../film/dessin.js';
import { marin } from '../marin/marin.js';
import { nouvelleImage } from '../monde/loin.js';
import { aLHorizon, dansLeCadre, droit, laLune, voute } from '../monde/paysage.js';
import { K } from '../monde/plan.js';
import { viser } from '../monde/vue.js';
import { grains, recu } from './don.js';
import { bercer, danserBaleines, frappe, lampions, poissons } from './fete.js';
import { amarre, echelles, flottante, grandeLanterne, jetee, tonneau } from './flottants.js';
import { deux, piedDuMat } from './flotte.js';
import { Place, arriere, barque, caisse, carcasse, contreElle, mat, poupe, sable } from './obstacles.js';
import { ROC, rocher } from './rocher.js';
import {
  AUPRES,
  COTE,
  ECHELLES,
  EPAVES,
  EVEIL,
  FIN,
  FLOTTE,
  LANTERNE,
  LARGE,
  MARE,
  NAVIRES,
  OBSTACLES,
  OEIL,
  SABLE,
  SANS,
  TONNEAU,
  VUE,
  px,
  vivant,
} from './plan.js';

const { cos, sin, PI } = Math;
const HZ = 100, // l'image a 200 de haut
  EAU = 0.6, // la surface, à ses pieds, en pixels
  PRES = 216, // la hauteur du cadre : quand elle se relève, puis quand on découvre toute l'eau
  LOIN = 620;
const modulo = (a, n) => ((a % n) + n) % n;

export function Decor(N) {
  const { m, P, e, lui } = N,
    flotte = FLOTTE.map(deux)
      .sort((a, b) => b.z - a.z)
      .map((s, i, L) => ({ ...s, rang: i / (L.length - 1) })),
    peau = teinte(m),
    ici = () => N.ou().x;
  /* à quelle hauteur est l'œil ; sous zéro, il est passé de l'autre côté */
  const oeil = r => -(r.cy + r.vh / 2) / K;

  /* ── dans l'image ── assez large pour qu'on puisse la tourner */
  const dansLaVue = (r, f) => {
    const { W } = T,
      { vw, vh } = droit(r),
      q = vh / 200;
    T.W = Math.hypot(vw, vh) / q + 8;
    placer(r.cx + r.vw / 2 - (T.W / 2) * q, r.cy + r.vh / 2 - HZ * q, q, 0, () =>
      f(Oeil({ x: (r.cx + r.vw / 2) / K + LARGE[0], y: Math.abs(oeil(r)), z: 0, hz: HZ })),
    );
    T.W = W;
  };
  /* ce qui est debout dans l'image : le côté où est l'œil */
  const debout = r => (oeil(r) >= 0 ? EPAVES : NAVIRES);
  const redresser = (r, f) => dansLaVue(r, oe => (debout(r) === EPAVES ? f(oe) : renverser(HZ, () => f(oe))));
  const fantome = (a, f) => {
    if (a < 0.004) return;
    const { g } = T;
    g.save();
    g.globalAlpha *= a;
    f();
    g.restore();
  };
  /* un trois-mâts du reflet : il danse sur l'eau, et ses fanaux éclairent l'air, un peu plus fort à chaque mesure */
  const veiller = (oe, s, a) =>
    fantome(a, () => {
      const [X, Y] = [oe.X(s.x, s.z), oe.Y(0, s.z)],
        k = oe.S(s.z) / 2;
      bercer(e.air, s.cle, X, Y, 27 * k, () => s.navire.dessin(oe, null, e.air));
      eclat('#9cc4d2', X, Y + 0.2, 30 * k, 0.5 * k, 0.5);
      lumiere(() => {
        for (const [u, v, R] of [
          [-12, 9.4, 26],
          [0, 5, 34],
          [12, 7, 18],
        ])
          halo('#ffb060', X + 2 * u * k, Y - 2 * v * k, R * k, 0.28 + 0.12 * frappe(e.air), 6);
      });
    });
  /* transparentes, on verrait leurs plis au travers : elles sont peintes à part, puis posées d'un coup */
  const nager = (oe, a) => {
    if (a < 0.004) return;
    if (a > 0.996) danserBaleines(oe, e.air);
    else aPart(0, -10, T.W, HZ + 10, a, 'source-over', () => danserBaleines(oe, e.air));
  };
  /* un monde, debout : son ciel, et ce qu'il y porte. reve : celui du reflet */
  const ciel = (oe, reve, a) => {
    voute(oe, m.t);
    if (!reve) return;
    lampions(oe, e.air, a, HZ);
    nager(oe, a);
  };
  const flotter = (oe, s, reve, u) => {
    const k = reve ? vivant(u, s.rang) : 0;
    fantome(1 - k, () => s.epave.dessin(oe, null, m.t));
    veiller(oe, s, k);
  };
  /* la lune, en miettes sur l'eau */
  const chemin = (oe, a) => {
    const [lx] = laLune(oe);
    for (let i = 0; i < 26; i++) {
      const k = hasard(i, 2) ** 1.5,
        X = lx + 14 * (hasard(i, 7) - 0.5);
      eclat(
        '#cfe6ea',
        X,
        HZ + (2 + 50 * k) * (oe.y / OEIL),
        (2 + 13 * hasard(i, 5)) * (0.4 + k),
        0.3 + 0.4 * k,
        a * (0.2 + 0.12 * sin(m.t * (0.5 + hasard(i, 8)) + i)),
      );
    }
  };
  /* quelques rides, à leur place sur l'eau : elles seules disent que ce n'est pas du vide */
  const rider = (oe, a) => {
    for (let i = 0; i < 74; i++) {
      const k = hasard(i, 21) ** 1.3,
        z = (FOYER * OEIL) / (2.6 + 104 * k),
        s = oe.S(z),
        large = (T.W * 1.3) / s,
        X = modulo(hasard(i, 23) * large - oe.x, large) * s - 0.15 * T.W,
        y = oe.Y(0, z),
        l = (4 + 30 * hasard(i, 22)) * (0.25 + k),
        sombre = hasard(i, 24) > 0.45,
        h = (0.18 + 0.34 * k) * (0.3 + (0.7 * oe.y) / OEIL);
      poly(sombre ? '#0a1730' : '#7fa9c0', [X - l, y, X, y - h, X + l, y, X, y + h], (sombre ? 0.34 : 0.3) * a);
    }
  };
  /* à ras de l'eau, un reflet ne se distingue plus de ce qu'il reflète */
  const nettete = oe => doux(oe.y / OEIL, 0, 0.7);
  /* les deux mondes. reve : celui qu'on voit debout est celui du reflet */
  const peindreLesMondes = (oe, reve) => {
    const u = ici(),
      net = nettete(oe),
      nage = doux(u, 24, 44) * (1 - doux(u, FIN - 27, FIN - 11)),
      [G, D] = [-10, T.W + 10],
      /* ceux qu'on voit : un navire fait vingt mètres de part et d'autre de son milieu */
      enVue = flotte.filter(s => Math.abs(s.x - oe.x) < T.W / 2 / oe.S(s.z + 8) + 24);
    ciel(oe, reve, nage);
    dans([G, HZ, D, HZ, D, 420, G, 420], () => {
      renverser(HZ, () => ciel(oe, !reve, nage * entre(1, 0.72, net)));
      rect('#0c1a33', G, HZ, D - G, 320, 0.2 * net);
      chemin(oe, net);
      for (const s of enVue) renverser(oe.Y(0, s.z), () => flotter(oe, s, !reve, u));
      poissons(oe, e.air, nage, 1);
      poly('#8fb6c6', [G, HZ - 0.3, D, HZ - 0.3, D, HZ + 0.35, G, HZ + 0.35], 0.6);
      rider(oe, net);
    });
    for (const s of enVue) flotter(oe, s, reve, u);
    if (reve) poissons(oe, e.air, nage, 0);
  };

  /* ── ce qui est sur la route ── à la profondeur où elle marche */
  const mats = new Map(OBSTACLES.filter(q => q.quoi === 'mat').map(q => [q, FLOTTE.find(s => s[2].cle === 20 + q.cle)]));
  /* peindre, sur la route, ce qu'on voit. poser(u, cote, [large, profond], faire) : une chose en u, du côté cote ; de combien elle s'étend de côté, et vers le large. De loin, on voit plus large : ce qui est profond entre dans l'image avant ce qui est au bord du chemin */
  const surLaRoute = (r, f) =>
    redresser(r, oe => {
      const z0 = (FOYER * droit(r).vh) / 200 / K,
        net = nettete(oe);
      f((u, cote, [large, profond], faire) => {
        if (Math.abs(u - oe.x) < T.W / 2 / oe.S(z0 + profond) + large) faire(Place(oe, z0, u, cote !== debout(r), net), z0);
      });
    });
  /* ce qui barre la route, d'un côté. avant : ce qui passe devant elle ; sinon, ce qui est derrière */
  const obstacle = (poser, q, cote, avant) => {
    if (q.quoi === 'poupe' && !(q.mort && cote === EPAVES))
      poser(q.u, cote, [6, 24], v => {
        (cote === EPAVES ? carcasse : poupe)(q.mort ? contreElle(v) : v, { cle: q.cle, avant, t: m.t, air: e.air });
        if (q.echelles && !avant) echelles(v, pendues);
      });
    if (q.quoi === 'arriere' && cote === EPAVES) poser(q.u, cote, [6, 24], v => arriere(contreElle(v), { ...q, avant }));
    if (q.quoi === 'jetee' && cote === EPAVES) poser(q.u, cote, [q.long + 1, 2], v => jetee(v, q, avant));
    if (q.quoi === 'barque') poser(q.u, cote, [3, 1], v => barque(v, { avant, neuve: cote === NAVIRES }));
    if (q.quoi !== 'mat' || cote !== EPAVES) return;
    const pied = piedDuMat(mats.get(q));
    poser(q.u, cote, [10, 16], (v, z0) => mat(v, { cle: q.cle, pied: [pied[0] - q.u, pied[1], pied[2] - z0] }));
  };
  const pendues = ECHELLES.map(q => ({ ...q, x: q.u - OBSTACLES.find(p => p.echelles).u }));
  /* ce qui bouge (mobiles.js). Il n'y a de lanterne que là-bas */
  const mobiles = (poser, cote, avant) => {
    const { barque: b, tonneau: t, grande: g } = N,
      neuf = cote === NAVIRES;
    poser(b.u, cote, [3, 1], v => flottante(v, { avant, neuve: neuf }));
    if (!avant) poser(TONNEAU.u, cote, [2, 1.5], v => tonneau(v, { haut: neuf ? TONNEAU.long - t.h : t.h, neuf }));
    if (!neuf) return;
    if (!avant) poser(LANTERNE.u, cote, [3, 1], v => amarre(v, { h: g.h, libre: g.vol > 0 }));
    poser(g.u, cote, [5, 4], v => grandeLanterne(v, { h: g.h, avant, feu: g.feu, battre: e.air }));
  };
  const SEC = (SABLE[0] + SABLE[1]) / 2,
    auSec = q => q.u > SABLE[0] && q.u < SABLE[1];
  const leSable = (poser, r, avant) =>
    poser(SEC, debout(r), [12, 9], v => sable(v, { lieu: SABLE.map(u => u - SEC), mare: MARE.map(u => u - SEC), avant }));
  const leRocher = (poser, cote) => poser(ROC, cote, [8, 3], v => rocher(v));
  /* ce qui est plus près de nous que le chemin : on ne peint que sous lui */
  const plusPres = (v, peindre) => {
    const [X, Y] = v.P([0, 0, 0]);
    dans([X - 400, Y, X + 400, Y, X + 400, Y + 200, X - 400, Y + 200], peindre);
  };
  /* son pied, par-dessus le sable */
  const piedDuRocher = (poser, cote) => poser(ROC, cote, [8, 3], v => plusPres(v, () => rocher(v, SABLE[1] - ROC + 1)));
  /* les caisses : debout, là où elles sont ; et dans l'eau, celles qu'on y voit. Perchée, une caisse n'a pas de reflet : elle n'est que d'un côté. pied : seulement ce qui en est plus près de nous que le chemin, par-dessus le sable */
  const lesCaisses = (poser, cote, debout, pied) => {
    for (const q of N.caisses) {
      const { x, y, h, a } = q,
        perchee = y + h / 2 < -3;
      if ((debout || perchee) && !N.caisseEst(q, cote)) continue;
      poser(x / K + LARGE[0], cote, [3, 1], v => {
        const peindre = () => caisse(v, { haut: -y / K, c: COTE, a: -a, usee: cote === EPAVES });
        if (pied) plusPres(v, peindre);
        else peindre();
      });
    }
  };
  /* derrière elle : ce que l'eau montre, le sable, puis ce qui est debout */
  const derriereElle = r =>
    surLaRoute(r, poser => {
      const d = debout(r);
      for (const q of OBSTACLES) obstacle(poser, q, 1 - d, 0);
      mobiles(poser, 1 - d, 0);
      lesCaisses(poser, 1 - d, 0, 0);
      leRocher(poser, 1 - d);
      leSable(poser, r, 0);
      leRocher(poser, d);
      for (const q of OBSTACLES) if (q.quoi !== 'mat') obstacle(poser, q, d, 0);
      mobiles(poser, d, 0);
      lesCaisses(poser, d, 1, 0);
    });
  /* devant elle : ce que l'eau montre, et qui cache son reflet ; le sable, où rien ne se voit, sauf dans la mare ; puis ce qui est debout */
  const devantElle = r =>
    surLaRoute(r, poser => {
      const d = debout(r);
      lesCaisses(poser, 1 - d, 0, 1);
      mobiles(poser, 1 - d, 1);
      for (const q of OBSTACLES) if (!auSec(q)) obstacle(poser, q, 1 - d, 1);
      leSable(poser, r, 1);
      piedDuRocher(poser, d);
      mobiles(poser, d, 1);
      for (const q of OBSTACLES) obstacle(poser, q, d, 1);
      lesCaisses(poser, d, 1, 1);
    });

  /* un rond qui s'élargit : épais sur les côtés, presque rien devant et derrière */
  const rond = (r, { x, age, force }, plat) => {
    const R = force * (5 + 46 * age ** 0.7),
      w = 0.75 * (1 - 0.5 * age) * (droit(r).vh / 300),
      n = 30,
      L = [];
    if (x + R < r.cx || x - R > r.cx + r.vw) return;
    for (const s of [1, -1])
      for (let i = 0; i <= n; i++) {
        const a = (s * i * 2 * PI) / n,
          q = R + s * w * (0.3 + 0.7 * cos(a) ** 2);
        L.push(x + cos(a) * q, EAU + sin(a) * (R * plat + s * w * 0.45));
      }
    poly('#a9d6df', L, 0.85 * (1 - age) ** 1.4 * borne(force, 0, 1));
  };
  const compagnon = () => {
    if (['absent', 'parti'].includes(lui.quoi)) return;
    renverser(EAU, () =>
      marin(lui.x, 0, 0.84, { ...{ sens: lui.sens, phase: lui.pas, debout: lui.debout }, t: m.t, c: '#14254f' }),
    );
  };
  /* elle et sa lanterne, telles que l'eau les montre : peintes à part, puis posées d'un coup. De l'autre côté, c'est cette image-là qui est debout, et on la voit partout.
     Dans l'eau, ce qui est devant elle la cache (devantElle). Et au bout, ce n'est plus son reflet qu'on y voit */
  const reflete = () => 1 - doux(ici(), SANS - 1, SANS + 2);
  const reflet = (r, k) => {
    const a = k * reflete() * (debout(r) === EPAVES ? e.image : 1),
      peinte = () =>
        renverser(EAU, () => {
          r.lanterne(T.g);
          r.elle(peau(P.x, P.y - 22), T.g);
        });
    if (a < 0.004) return;
    if (a > 0.996) peinte();
    else aPart(P.x - 70, 2 * EAU - P.y - 80, 140, 200, a, 'source-over', peinte);
  };
  /* et de l'autre côté, celle que l'eau montre, c'est elle : le moteur la peint, sauf quand elle s'efface */
  const efface = () => e.cote === NAVIRES && e.image < 1;
  const sEffacer = r => {
    if (efface() && e.image > 0.004)
      aPart(P.x - 70, P.y - 80, 140, 160, e.image, 'source-over', () => r.elle(peau(P.x, P.y - 22), T.g));
  };

  /* elle donne sa lumière : elle se dore, et il ne reste d'elle que des grains (don.js) */
  const ors = new Map();
  const dorer = k => {
    const jour = peau(P.x, P.y - 22),
      n = Math.round(10 * k);
    return q => {
      const cle = jour(q) + n;
      if (!ors.has(cle)) ors.set(cle, hexa(melange(jour(q), '#ffd078', 0.09 * n)));
      return ors.get(cle);
    };
  };
  const seDonner = r => {
    const reste = 1 - doux(e.don, 0.4, 1),
      corps = 1 - doux(e.don, 0.35, 0.75);
    if (!e.don || reste < 0.004) return;
    lumiere(() => halo('#ffb454', P.x + 1, P.y - 15, 32, 0.4 * reste * doux(e.don, 0, 0.5), 5));
    /* ce n'est bientôt plus un corps qui cache la nuit, mais une clarté posée dessus */
    aPart(P.x - 40, P.y - 50, 80, 60, corps, 'source-over', () => r.elle(dorer(doux(e.don, 0, 0.6)), T.g));
    reposer(reste * (1 - corps), 'screen');
  };
  /* un point de celle qui dort, là où l'eau le montre */
  const autre = (u, v) => [ici0 + la0[0] - (N.veille.P.x + N.veille.P.f * u), la0[1] - (N.veille.P.y + v)];
  const eclairerLAutre = () => {
    if (e.scene !== 'eveil') return;
    const t = e.depuis,
      vraie = N.veille.m.lampe,
      /* elle respire : sa clarté aussi */
      souffle = recu(t) * (1 - doux(t, EVEIL.fin - 1.1, EVEIL.fin)) * (1 + 0.3 * sin(t * 2.6));
    lumiere(() => halo('#ffb454', ...autre(4, -7), 42, 0.2 * souffle, 6));
    grains(
      t,
      [P.x, P.y],
      [
        [m.lampe.x, m.lampe.y],
        [ici0 + la0[0] - vraie.x, la0[1] - vraie.y],
      ],
      autre,
    );
  };

  /* ── ce qui est vrai ── le navire, et elle qui dort (N.veille) : un autre lieu, peint à part, puis posé dans l'eau, la tête en bas.
     Un demi-tour les met debout : de l'eau, la gauche y devient la droite, alors on le peint déjà retourné. */
  const { veille } = N,
    [ici0, la0] = [px(FIN), veille.e.lit], // le même endroit, dans chacun des deux lieux
    { decor } = veille.m.sc;
  let feuille = null;
  /* peindre ce lieu-là sur une feuille grande comme l'image, exactement où il sera. seul : rien que le navire et elle ; enLAir : le navire, debout sur l'eau, dont on voit le reflet */
  const calquer = (r, g, { seul = 0, enLAir = 0 } = {}) => {
    feuille ??= document.createElement('canvas');
    const { width, height } = g.canvas,
      M = g.getTransform(),
      bas = y => (enLAir ? y - 2 * EAU + la0[1] : la0[1] - y),
      retourne = c => ({ cx: ici0 + la0[0] - c.cx - c.vw, cy: bas(enLAir ? c.cy : c.cy + c.vh), vw: c.vw, vh: c.vh }),
      G = feuille.getContext('2d');
    if (feuille.width !== width || feuille.height !== height) [feuille.width, feuille.height] = [width, height];
    else {
      G.setTransform(1, 0, 0, 1, 0, 0);
      G.clearRect(0, 0, width, height);
    }
    G.setTransform(M);
    G.transform(-1, 0, 0, enLAir ? 1 : -1, ici0 + la0[0], enLAir ? 2 * EAU - la0[1] : la0[1]);
    const { W, vue } = T;
    decor.seul = seul;
    veille.P.absent = enLAir;
    r.ailleurs(G, veille.m, veille.P, { ...r, ...retourne(r), droit: retourne(droit(r)), hz: HZ });
    veille.P.absent = decor.seul = 0;
    [T.W, T.vue] = [W, vue];
  };
  /* la poser : dans l'eau seulement (sous : 1), au-dessus (-1), ou partout (0) */
  const poserLe = (r, g, sous, a) => {
    if (a < 0.004) return;
    g.save();
    g.beginPath();
    if (sous) {
      g.rect(r.cx - 5, sous > 0 ? EAU : r.cy - 5, r.vw + 10, sous > 0 ? r.cy + r.vh + 5 - EAU : EAU - r.cy + 5);
      g.clip();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = a;
    g.drawImage(feuille, 0, 0);
    g.restore();
  };
  /* le navire se voit au-dessus de l'eau, et dans l'eau ; elle, dans l'eau seulement. Puis, pendant qu'on se retourne, viennent leur ciel, leur sable, leur lumière */
  const montrerLeVrai = (r, g) => {
    if (r.cx + r.vw < px(FIN) - 60) return;
    const tout = e.scene === 'eveil' ? doux(e.roulis / PI - e.tours, 0.06, 0.5) : 0;
    if (r.cx + r.vw > px(FIN + 2)) {
      calquer(r, g, { seul: 1, enLAir: 1 });
      poserLe(r, g, -1, 1);
    }
    if (tout < 1) {
      calquer(r, g, { seul: 1 });
      poserLe(r, g, 1, 0.9);
    }
    /* la nuit tombe sur ce qu'elle rêvait */
    if (e.nuit)
      dansLeCadre(g, r, () => {
        g.save();
        g.globalCompositeOperation = 'multiply';
        rect('#5a659c', r.cx - 5, r.cy - 5, r.vw + 10, EAU - r.cy + 5, 0.92 * e.nuit);
        g.restore();
      });
    if (tout > 0) {
      calquer(r, g);
      poserLe(r, g, 1, tout);
    }
  };
  return {
    derriere(g, r) {
      dansLeCadre(g, r, () => {
        T.nuit = 0;
        nouvelleImage();
        aLHorizon(() => redresser(r, oe => peindreLesMondes(oe, debout(r) === NAVIRES)));
      });
      montrerLeVrai(r, g);
      dansLeCadre(g, r, () => {
        derriereElle(r);
        const h = oeil(r),
          plat = (Math.abs(h) * K) / ((FOYER * droit(r).vh) / 200);
        for (const q of N.ronds) rond(r, q, plat);
        compagnon();
        reflet(r, entre(0.86, 1, doux(-h / OEIL, 0, 1)));
        sEffacer(r);
        seDonner(r);
      });
    },
    roches() {},
    devant(g, r) {
      dansLeCadre(g, r, () => {
        devantElle(r);
        const { x, y, lum } = m.lampe;
        if (lum < 0.02) return;
        lumiere(() => {
          /* la lanterne éteinte, à côté d'elle qui dort : sa flamme se voit dans le verre */
          const pres = 1 - doux(Math.abs(x - N.eteinte), 14, 110);
          if (pres) halo('#ffb454', N.eteinte, EAU + 5, 12, 0.5 * pres * lum, 5);
          const [ici, la] = debout(r) === EPAVES ? [1, e.image] : [e.image, 1];
          halo('#ffb454', x, y, 74, 0.32 * lum * ici, 7);
          halo('#ffb454', x, 2 * EAU - y, 60, 0.26 * lum * la * reflete(), 6);
        });
      });
      /* et le rêve s'efface : la feuille est encore là, entière */
      if (e.efface) poserLe(r, g, 0, e.efface);
      dansLeCadre(g, r, eclairerLAutre);
    },
    /* quand elle se donne, ou que l'eau ne la montre plus, c'est nous qui la peignons (seDonner, sEffacer) */
    ailleurs: () => e.don > 0 || efface(),
    teinte: peau,
    /* de l'autre côté, c'est son image dans l'eau qu'on voit debout, et celle de tout ce qu'elle touche */
    montre: (x, y) => [x, e.cote === EPAVES ? y : 2 * EAU - y],
    cadrer(r, P, m, k) {
      const aspect = r.vw0 / r.vh0,
        { scene, depuis } = e,
        /* au bout, on ne bouge plus : on les voit toutes les deux. Et quand elle la réveille, on s'approche encore (pres) : le cadre et l'œil ensemble */
        bout = doux(ici(), FIN - 15, FIN - 6),
        pres = scene === 'eveil' ? entre(1, AUPRES.vh / VUE.serre, doux(depuis, 0.3, EVEIL.don[1])) : 1,
        /* de tout près, quand elle se relève ; on recule, on voit l'eau à perte de vue ; on revient */
        [vh, devant] =
          scene === 'releve'
            ? [PRES, 0.03]
            : scene === 'loin'
              ? [PRES * (LOIN / PRES) ** doux(depuis, 0, 3), entre(0.03, 0.16, doux(depuis, 0, 3))]
              : [pres * entre(VUE.haut, VUE.serre, bout) * (LOIN / VUE.haut) ** (1 - doux(e.jeu, 0, 4)), VUE.devant],
        /* perchée, ou en l'air : l'œil monte avec elle, l'horizon aussi, et en bas on voit les ponts. Dans la grande lanterne, on recule pour la voir toute */
        haut = 1.2 * Math.max(0, -P.y / K - 3),
        vol = N.grande.aBord ? doux(N.grande.h, 1, 6) : 0,
        avance = devant * vh * aspect,
        /* et c'est autour de la flamme que l'image se retourne, comme un sablier */
        col = scene === 'eveil' ? cloche(depuis, 0.8, 3.6, 5.8, 8.6) : 0,
        c = {
          x: entre(entre(P.x + avance * entre(P.f, 1, bout), px(FIN) + avance, bout), N.eteinte, col),
          y: -pres * (OEIL + haut) * K * cos(e.roulis),
        };
      viser(r, k, { ...c, vh: vh * (1 + 0.5 * vol), vif: 0.05, tout: { ...c, vh: 760 } });
      r.penche = e.roulis;
    },
  };
}
