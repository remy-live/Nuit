/* ═════════════ LE MIROIR, CE QU'ON VOIT ═════════════
   Deux mondes de part et d'autre d'une même eau : le nôtre, ses épaves ; et celui du reflet, où la mer est encore là. On les peint toujours ensemble, l'un debout, l'autre renversé.
   L'horizon passe au milieu de l'image. Quand elle se penche, l'œil descend vers l'eau, la traverse, et regarde de l'autre côté : à plat ventre sur l'eau, les deux mondes sont la même image. */
import { teinte } from '../descente/decor.js';
import { FOYER, Oeil } from '../film/ciel.js';
import {
  T,
  aPart,
  borne,
  dans,
  doux,
  eclat,
  entre,
  halo,
  hasard,
  lumiere,
  placer,
  poly,
  rect,
  renverser,
} from '../film/dessin.js';
import { peindre as baleine } from '../greve/baleine.js';
import { marin } from '../marin/marin.js';
import { nouvelleImage } from '../monde/loin.js';
import { aLHorizon, dansLeCadre, laLune, voute } from '../monde/paysage.js';
import { K } from '../monde/plan.js';
import { viser } from '../monde/vue.js';
import { deux } from './flotte.js';
import { BALEINES, FLOTTE, LARGE, OEIL, vivant } from './plan.js';

const { cos, sin, PI } = Math;
const HZ = 100, // l'image a 200 de haut
  EAU = 0.6; // la surface, à ses pieds, en pixels
const modulo = (a, n) => ((a % n) + n) % n;

export function Decor(N) {
  const { m, P, e, lui } = N,
    flotte = FLOTTE.map(deux)
      .sort((a, b) => b.z - a.z)
      .map((s, i, L) => ({ ...s, rang: i / (L.length - 1) })),
    vue = { vw: 1, vh: 300 }, // le cadre, avant qu'il se penche
    peau = teinte(m);
  /* à quelle hauteur est l'œil ; sous zéro, il est passé de l'autre côté */
  const oeil = r => -(r.cy + r.vh / 2) / K;

  /* ── dans l'image ── assez large pour qu'on puisse la tourner */
  const dansLaVue = (r, f) => {
    const { W } = T,
      q = vue.vh / 200;
    T.W = Math.hypot(vue.vw, vue.vh) / q + 8;
    placer(r.cx + r.vw / 2 - (T.W / 2) * q, r.cy + r.vh / 2 - HZ * q, q, 0, () =>
      f(Oeil({ x: (r.cx + r.vw / 2) / K + LARGE[0], y: Math.abs(oeil(r)), z: 0, hz: HZ })),
    );
    T.W = W;
  };
  const fantome = (a, f) => {
    if (a < 0.004) return;
    const { g } = T;
    g.save();
    g.globalAlpha *= a;
    f();
    g.restore();
  };
  /* un trois-mâts du reflet : il fait route, il roule un peu, ses fanaux éclairent l'air */
  const voguer = (oe, s, a) =>
    fantome(a, () => {
      const o = Oeil({ ...oe, x: oe.x - 0.9 * m.t * a }),
        [X, Y] = [o.X(s.x, s.z), o.Y(0, s.z)],
        k = o.S(s.z) / 2;
      placer(X, Y, 1, 0.014 * sin(m.t * 0.7 + s.cle), () => placer(-X, -Y, 1, 0, () => s.navire.dessin(o, null, m.t)));
      eclat('#9cc4d2', X, Y + 0.2, 30 * k, 0.5 * k, 0.5);
      lumiere(() => {
        for (const [u, v, R] of [
          [-12, 9.4, 26],
          [0, 5, 34],
          [12, 7, 18],
        ])
          halo('#ffb060', X + 2 * u * k, Y - 2 * v * k, R * k, 0.3, 6);
      });
    });
  /* transparentes, on verrait leurs plis au travers : elles sont peintes à part, puis posées d'un coup */
  const nager = (oe, a) => {
    if (a < 0.004) return;
    const toutes = () => {
      for (const b of BALEINES) {
        const X = oe.X(b.x + b.v * m.t * 0.35, b.z),
          Y = oe.Y(b.y, b.z) + 1.6 * sin(m.t * 0.32 + b.x),
          bat = sin(m.t * 0.85 + b.x);
        if (X < -90 || X > T.W + 90) continue;
        baleine(X, Y, b.taille, {
          a: b.a + 0.03 * sin(m.t * 0.4 + b.x),
          cambre: 0.3 + 0.14 * bat,
          bat: 0.45 * bat,
          robe: b.robe,
        });
      }
    };
    if (a > 0.996) toutes();
    else aPart(0, -10, T.W, HZ + 10, a, 'source-over', toutes);
  };
  /* un monde, debout : son ciel, et ce qu'il y porte. reve : celui du reflet */
  const ciel = (oe, reve, a) => {
    voute(oe, m.t);
    if (reve) nager(oe, a);
  };
  const flotter = (oe, s, reve, u) => {
    const k = vivant(u, s.rang);
    if (!reve) return s.epave.dessin(oe, null, m.t);
    fantome(1 - k, () => s.epave.dessin(oe, null, m.t));
    voguer(oe, s, k);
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
  /* les deux mondes. reve : celui qu'on voit debout est celui du reflet */
  const peindreLesMondes = (oe, reve) => {
    const u = N.ou().x,
      net = doux(oe.y / OEIL, 0, 0.7), // à ras de l'eau, un reflet ne se distingue plus de ce qu'il reflète
      nage = doux(u, 30, 60) * (1 - doux(u, 186, 206)),
      [G, D] = [-10, T.W + 10];
    ciel(oe, reve, nage);
    dans([G, HZ, D, HZ, D, 420, G, 420], () => {
      renverser(HZ, () => ciel(oe, !reve, nage * entre(1, 0.72, net)));
      rect('#0c1a33', G, HZ, D - G, 320, 0.2 * net);
      chemin(oe, net);
      for (const s of flotte) renverser(oe.Y(0, s.z), () => flotter(oe, s, !reve, u));
      poly('#8fb6c6', [G, HZ - 0.3, D, HZ - 0.3, D, HZ + 0.35, G, HZ + 0.35], 0.6);
      rider(oe, net);
    });
    for (const s of flotte) flotter(oe, s, reve, u);
  };

  /* un rond qui s'élargit : épais sur les côtés, presque rien devant et derrière */
  const rond = (r, { x, age, force }, plat) => {
    const R = force * (5 + 46 * age ** 0.7),
      w = 0.75 * (1 - 0.5 * age) * (vue.vh / 300),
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
    if (['absent', 'parti', 'passe'].includes(lui.quoi)) return;
    renverser(EAU, () =>
      marin(lui.x, 0, 0.84, { ...{ sens: lui.sens, phase: lui.pas, debout: lui.debout }, t: m.t, c: '#14254f' }),
    );
  };
  /* elle, dans l'eau */
  const reflet = (g, k) => {
    fantome(k, () => renverser(EAU, () => N.elle(peau(P.x, P.y - 22), g)));
  };
  const ici = f => (g, r) => dansLeCadre(g, r, () => f(r, g));
  return {
    derriere: ici((r, g) => {
      const h = oeil(r);
      T.nuit = 0;
      nouvelleImage();
      aLHorizon(() =>
        dansLaVue(r, oe => (h >= 0 ? peindreLesMondes(oe, false) : renverser(HZ, () => peindreLesMondes(oe, true)))),
      );
      const plat = (Math.abs(h) * K) / ((FOYER * vue.vh) / 200);
      for (const q of N.ronds) rond(r, q, plat);
      compagnon();
      N.elle = r.elle;
      reflet(g, entre(0.86, 1, doux(-h / OEIL, 0, 1)));
    }),
    roches() {},
    devant: ici(() => {
      const { x, y, lum } = m.lampe;
      if (lum < 0.02) return;
      lumiere(() => {
        halo('#ffb454', x, y, 74, 0.32 * lum, 7);
        halo('#ffb454', x, 2 * EAU - y, 60, 0.26 * lum, 6);
      });
    }),
    teinte: peau,
    cadrer(r, P, m, k) {
      const aspect = r.vw0 / r.vh0,
        vh = { loin: 620, jeu: 300, adieu: 330 }[e.scene],
        c = {
          x: P.x + (e.scene === 'adieu' ? 0.2 : e.scene === 'loin' ? 0.16 : 0.12 * P.f) * vh * aspect,
          y: -OEIL * K * cos(e.roulis),
        };
      viser(r, k, { ...c, vh, vif: 0.05, tout: { ...c, vh: 760 } });
      [vue.vw, vue.vh] = [r.vw, r.vh];
      r.penche = e.roulis;
    },
  };
}
