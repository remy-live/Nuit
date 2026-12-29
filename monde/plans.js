/* ═════════════ DEVANT, DERRIÈRE ═════════════
   Un lieu peut avoir une rue derrière : une seconde bande de sol, plus loin de nous. Dans un passage, haut y mène, bas en ramène.
   Elle y va à pied, par les marches, et la vue y va avec elle : ce qui la cachait s'écarte et sort de l'image, comme au théâtre. Là-bas, tout est de nouveau à la même échelle : cette rue-là est à son tour au premier plan.
   Pour la physique, elle est posée à l'écart, dans un coin vide de la carte (dx). Pour l'œil, elle est à sa vraie place, à la distance z. */
import { T, borne, doux, entre, halo, lumiere, placer, poly } from '../film/dessin.js';
import { rayonner } from './clarte.js';
import { AXE, K, PLAN, X0, Y0, enX, enY } from './plan.js';

const COURIR = 2.3, // ses pas, en mètres par seconde : à plat
  GRAVIR = 1.6, // et dans les marches
  FOULEE = 1.2, // ce que font deux pas, à plat
  TOURNER = 0.24; // le temps qu'elle met à se tourner vers les marches
/* z : la distance de la rue de derrière ; sols : les deux sols, devant et derrière, en mètres ; passages : [de, à], en mètres ;
   marches : [z, n, giron] : à quelle distance est la première, combien il y en a, leur profondeur */
export function Plans(N, { z, dx, sols, passages, marches: [pied, n, giron] }) {
  const { P, m } = N,
    LONG = z - PLAN,
    A = pied - PLAN;
  let fond = 0, // 1 : elle est dans la rue de derrière
    trajet = null; // { s, x0, x1 } : elle va de l'une à l'autre ; s : à combien de mètres du plan de devant
  const enMetres = () => [(P.x - (fond ? dx : 0) - X0) / K + AXE, (Y0 - P.y) / K];
  /* les marches vont d'ici à là ; sa hauteur suit la ligne qui passe par leurs milieux */
  const montee = s => borne((s - A) / giron + 0.5, 0, n) / n,
    dansLesMarches = s => s > A - 0.5 * giron && s < A + (n - 0.5) * giron;
  /* où elle est, telle qu'on la voit */
  const ou = () => {
    if (!trajet) {
      const [x, y] = enMetres();
      return { x, y, z: fond ? z : PLAN };
    }
    const { s, x0, x1, d } = trajet,
      x = entre(x0, x1, doux(d, 0, 1.4));
    return { x, y: entre(sols[0](x), sols[1](x), montee(s)), z: PLAN + s };
  };
  const passage = () => {
    if (trajet || !P.sol || P.mode !== 'libre') return null;
    const [x] = enMetres();
    return passages.find(([a, b]) => x > a && x < b) || null;
  };
  /* la poser dans l'une ou l'autre rue */
  const poser = (x, derriere) => {
    fond = derriere;
    P.poser(enX(x) + (fond ? dx : 0), enY(-sols[fond](x)) - 0.3, 0, 0);
    P.sauf = [P.x, P.y];
  };
  function partir([a, b]) {
    const [x0] = enMetres(),
      x1 = borne(x0, entre(a, b, 0.3), entre(a, b, 0.7));
    trajet = { s: fond ? LONG : 0, d: 0, x0, x1 };
    P.large = { f: 0, u: 0.1, s: 6, pente: 0, k: 0 };
    poser(x1, 1 - fond);
  }
  /* un pas de temps du trajet : elle se tourne, elle marche, ses pieds tombent au milieu des marches */
  function marcher() {
    const L = P.large,
      sens = fond ? 1 : -1,
      dt = 1 / 60,
      but = trajet ? (-sens * Math.PI) / 2 : 0,
      e = (Math.PI / 2 / TOURNER) * dt;
    L.f += borne(but - L.f, -e, e);
    L.k = borne(L.k + (trajet ? dt : -dt) / 0.16, 0, 1);
    if (!trajet) {
      if (!L.f && !L.k) P.large = null;
      return;
    }
    const la = dansLesMarches(trajet.s),
      v = (la ? GRAVIR : COURIR) * L.k * Math.abs(Math.sin(L.f)),
      avant = Math.floor(2 * L.u);
    trajet.s += sens * v * dt;
    trajet.d += v * dt;
    L.pente = entre(L.pente, la ? (sens * (sols[1](trajet.x1) - sols[0](trajet.x1))) / (n * giron) : 0, 0.2);
    L.s = entre(L.s, (la ? 0.6 * giron : FOULEE * 0.3) * (K / EO), 0.2);
    L.u += (v * dt) / (la ? 2 * giron : FOULEE);
    /* dans les marches, son pas se cale sur elles */
    if (la) {
      const u = (sens * ((trajet.s - A) / giron) + 0.1) / 2,
        ecart = ((((u - L.u) % 0.5) + 0.75) % 0.5) - 0.25;
      L.u += ecart * 0.12;
    }
    if (Math.floor(2 * L.u) !== avant) N.bruits.push(['pas']);
    if (trajet.s >= LONG || trajet.s <= 0) trajet = null;
  }
  const { pas, occupe } = N;
  N.occupe = () => !!P.large || occupe();
  N.pas = I => {
    if (trajet) {
      /* elle change d'avis en route : elle fait demi-tour */
      if (fond ? I.d && !I.u : I.u && !I.d) poser(trajet.x1, 1 - fond);
    } else {
      const q = passage();
      if (q && !P.large && !I.l && !I.r && (fond ? I.d : I.up)) partir(q);
    }
    I.up = trajet ? 0 : I.up;
    if (P.large) marcher();
    pas(I);
  };
  /* le dessin fait dans son repère à elle, posé là où on la voit */
  const chezElle = f => {
    T.g.translate(-P.x, -P.y);
    f();
  };
  /* dans un passage : un signe au-dessus d'elle, vers le haut ou vers le bas */
  const signe = () => {
    if (P.large || !passage()) return;
    const x = P.x,
      y = P.y - 57 + Math.sin(m.t * 4) * 1.2,
      s = fond ? 1 : -1;
    poly('#fff3c4', [x - 4, y - 2 * s, x + 4, y - 2 * s, x, y + 3.4 * s], 0.9);
  };
  return {
    ou,
    poser,
    signe,
    get derriere() {
      return !!(fond || trajet);
    },
    /* elle, à sa distance : ce que sa lanterne éclaire derrière elle, puis elle */
    figure: r => ({
      get z() {
        const o = ou();
        return o.z > PLAN + 1 ? o.z : PLAN + 0.01;
      },
      dessin(oe) {
        if (!fond && !trajet) return;
        const o = ou();
        placer(oe.X(o.x, o.z), oe.Y(o.y, o.z), oe.S(o.z) / K, 0, () =>
          chezElle(() => {
            rayonner(m.lampe, m.t, 0.8);
            r.elle(m.sc.decor.teinte(P.x, P.y - 22), T.g);
            lumiere(() => halo('#ffb454', m.lampe.x, m.lampe.y, 44, 0.24 * m.lampe.lum, 5));
            signe();
          }),
        );
      },
    }),
    /* LES COULISSES ── ce qui est entre nous et cette rue. Quand la vue avance, elles grandissent et s'écartent d'elle, jusqu'à passer derrière nous. En reculant beaucoup, on les retrouve à leur place. */
    coulisse(oe, r) {
      const p = r.plan ?? PLAN,
        k = doux((p - PLAN) / LONG, 0, 1) * (1 - doux(r.vh, 320, 620));
      if (k <= 0) return oe;
      const d = p - oe.z,
        /* à quelle distance de l'œil est le plan qu'on regarde, pour elles seules */
        q = d * (0.4 / d) ** k,
        o = ou(),
        [cx, cy] = [entre(T.W / 2, oe.X(o.x, p), k), entre(oe.hz, oe.Y(o.y + 1.2, p), k)],
        fois = z => q / (q - (p - z));
      return {
        ...oe,
        z: p - q,
        pres: q * 0.012,
        X: (x, z) => (z >= p ? oe.X(x, z) : cx + (oe.X(x, p) - cx) * fois(z)),
        Y: (y, z) => (z >= p ? oe.Y(y, z) : cy + (oe.Y(y, p) - cy) * fois(z)),
        S: z => (z >= p ? oe.S(z) : oe.S(p) * fois(z)),
      };
    },
    /* là où la vue doit se tourner */
    vu() {
      const o = ou();
      return { x: enX(o.x), y: enY(-o.y), z: o.z, k: (o.z - PLAN) / LONG, avance: P.large ? 0 : P.f };
    },
  };
}
