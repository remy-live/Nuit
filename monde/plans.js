/* ═════════════ DEVANT, DERRIÈRE ═════════════
   Un lieu peut avoir plusieurs rues, l'une derrière l'autre : des bandes de sol, de plus en plus loin de nous. Dans un passage, haut mène à celle de derrière, bas en ramène.
   Elle y va à pied, par les marches s'il y en a, et la vue y va avec elle : ce qui la cachait s'écarte et sort de l'image, comme au théâtre. Là-bas, tout est de nouveau à la même échelle : cette rue-là est à son tour au premier plan.
   Pour la physique, chaque rue est posée à l'écart des autres (dx). Pour l'œil, elle est à sa vraie place, à la distance z. */
import { T, borne, doux, entre, halo, lumiere, placer, poly } from '../film/dessin.js';
import { rayonner } from './clarte.js';
import { AXE, K, PLAN, X0, Y0, enX, enY } from './plan.js';

const COURIR = 2.3, // ses pas, en mètres par seconde : à plat
  GRAVIR = 1.6, // et dans les marches
  FOULEE = 1.2, // ce que font deux pas, à plat
  TOURNER = 0.24; // le temps qu'elle met à se tourner vers les marches
const fixe = v => (typeof v === 'function' ? v : () => v);
/* rues : [{ z, dx }…], de la plus proche à la plus lointaine ;
   passages : { rue (celle de devant), de, a : d'où à où, en mètres ; sols : la hauteur du sol devant, puis derrière (un nombre, ou selon x) ;
     marches : [pied, n, giron] : à combien de mètres est la première, combien il y en a, leur profondeur ; rien : c'est de plain-pied ; ferme : une fonction, qui dit s'il est fermé } */
export function Plans(N, { rues, passages }) {
  const { P, m } = N;
  passages = passages.map(q => ({ ...q, sols: q.sols.map(fixe) }));
  let ici = 0, // la rue où elle est
    regard = null, // la vue la quitte un moment pour autre chose : { x, y, rue, reste (en secondes) }
    trajet = null; // elle va de l'une à l'autre : { q : le passage, sens : 1 vers le fond, s : à combien de mètres de la rue de devant, d : ce qu'elle a déjà fait, x0, x1 }
  const longueur = q => rues[q.rue + 1].z - rues[q.rue].z;
  const enMetres = () => [(P.x - rues[ici].dx - X0) / K + AXE, (Y0 - P.y) / K];
  /* les marches vont d'ici à là ; sa hauteur suit la ligne qui passe par leurs milieux */
  const montee = ({ q, s }) => (q.marches ? borne((s - q.marches[0]) / q.marches[2] + 0.5, 0, q.marches[1]) / q.marches[1] : 0),
    dansLesMarches = ({ q: { marches: M }, s }) => !!M && s > M[0] - 0.5 * M[2] && s < M[0] + (M[1] - 0.5) * M[2];
  /* où elle est, telle qu'on la voit */
  const ou = () => {
    if (!trajet) {
      const [x, y] = enMetres();
      return { x, y, z: rues[ici].z };
    }
    const { q, s, x0, x1, d } = trajet,
      x = entre(x0, x1, doux(d, 0, 1.4)),
      k = q.marches ? montee(trajet) : s / longueur(q);
    return { x, y: entre(q.sols[0](x), q.sols[1](x), k), z: rues[q.rue].z + s };
  };
  /* la poser dans l'une ou l'autre rue */
  const poser = (x, rue, y) => {
    ici = rue;
    P.poser(enX(x) + rues[rue].dx, enY(-y) - 0.3, 0, 0);
    P.sauf = [P.x, P.y];
  };
  /* y a-t-il la place d'arriver là ? Une caisse devant la porte la bouche. */
  const libre = (x, rue, y) => {
    const X = enX(x) + rues[rue].dx,
      Y = enY(-y);
    return !m.corps.some(
      b =>
        !b.fantome &&
        !b.lampe &&
        !b.bete &&
        !b.menu &&
        Math.abs(b.x - X) < b.R + 8 &&
        Math.abs(b.y - Y + 22) < b.R + 22 &&
        [-7, 0, 7].some(u => [4, 16, 30, 42].some(v => m.contient(b, X + u, Y - v))),
    );
  };
  /* le passage devant lequel elle est, vers le fond (1) ou vers nous (-1), et où elle y arriverait */
  const passage = sens => {
    if (trajet || !P.sol || P.mode !== 'libre') return null;
    const [x, y] = enMetres(),
      vers = ici + sens;
    for (const q of passages) {
      if (q.ferme?.()) continue;
      if (q.rue !== (sens > 0 ? ici : ici - 1) || x <= q.de || x >= q.a || Math.abs(q.sols[sens > 0 ? 0 : 1](x) - y) > 0.5)
        continue;
      /* droit devant elle ; s'il y a quelque chose, le plus près possible */
      const milieu = borne(x, entre(q.de, q.a, 0.3), entre(q.de, q.a, 0.7)),
        places = Array.from({ length: 13 }, (_, i) => entre(q.de + 0.36, q.a - 0.36, i / 12)).sort(
          (u, v) => Math.abs(u - milieu) - Math.abs(v - milieu),
        );
      for (const u of [milieu, ...places]) if (libre(u, vers, q.sols[sens > 0 ? 1 : 0](u))) return { q, x: u, vers };
    }
    return null;
  };
  const arriver = () => {
    const { q, sens, x1 } = trajet;
    poser(x1, q.rue + (sens > 0 ? 1 : 0), q.sols[sens > 0 ? 1 : 0](x1));
  };
  function partir({ q, x }, sens) {
    const [x0] = enMetres();
    trajet = { q, sens, s: sens > 0 ? 0 : longueur(q), d: 0, x0, x1: x };
    P.large = { f: 0, u: 0.1, s: 6, pente: 0, k: 0 };
    arriver();
  }
  /* un pas de temps du trajet : elle se tourne, elle marche, ses pieds tombent au milieu des marches */
  function marcher() {
    const L = P.large,
      sens = trajet?.sens ?? 0,
      dt = 1 / 60,
      but = (-sens * Math.PI) / 2,
      e = (Math.PI / 2 / TOURNER) * dt;
    L.f += borne(but - L.f, -e, e);
    L.k = borne(L.k + (trajet ? dt : -dt) / 0.16, 0, 1);
    if (!trajet) {
      if (!L.f && !L.k) P.large = null;
      return;
    }
    const { q } = trajet,
      [pied, n, giron] = q.marches || [0, 1, 1],
      la = dansLesMarches(trajet),
      v = (la ? GRAVIR : COURIR) * L.k * Math.abs(Math.sin(L.f)),
      avant = Math.floor(2 * L.u);
    trajet.s += sens * v * dt;
    trajet.d += v * dt;
    L.pente = entre(L.pente, la ? (sens * (q.sols[1](trajet.x1) - q.sols[0](trajet.x1))) / (n * giron) : 0, 0.2);
    L.s = entre(L.s, (la ? 0.6 * giron : FOULEE * 0.3) * (K / EO), 0.2);
    L.u += (v * dt) / (la ? 2 * giron : FOULEE);
    /* dans les marches, son pas se cale sur elles */
    if (la) {
      const u = (sens * ((trajet.s - pied) / giron) + 0.1) / 2,
        ecart = ((((u - L.u) % 0.5) + 0.75) % 0.5) - 0.25;
      L.u += ecart * 0.12;
    }
    if (Math.floor(2 * L.u) !== avant) N.bruits.push(['pas']);
    if (trajet.s >= longueur(q) || trajet.s <= 0) trajet = null;
  }
  const { pas, occupe } = N;
  N.occupe = () => !!P.large || !!regard || occupe();
  N.pas = I => {
    if (regard && (regard.reste -= 1 / 60) <= 0) regard = null;
    if (trajet) {
      /* elle change d'avis en route : elle fait demi-tour */
      if (trajet.sens > 0 ? I.d && !I.u : I.u && !I.d) {
        trajet.sens = -trajet.sens;
        arriver();
      }
    } else if (!P.large && !regard && !I.l && !I.r) {
      const sens = I.up ? 1 : I.d && !I.u ? -1 : 0,
        q = sens && passage(sens);
      if (q) partir(q, sens);
    }
    I.up = trajet ? 0 : I.up;
    if (P.large) marcher();
    pas(I);
    /* les passages, comme les échelles */
    if (!P.large && !regard)
      for (const [k, s] of [
        ['u', 1],
        ['d', -1],
      ])
        N.fleches[k] ||= !!passage(s);
  };
  /* le dessin fait dans son repère à elle, posé là où on la voit */
  const chezElle = f => placer(-P.x, -P.y, 1, 0, f);
  /* dans un passage : un signe au-dessus d'elle, vers le haut ou vers le bas */
  const signe = () => {
    if (P.large || regard) return;
    for (const s of [1, -1]) {
      if (!passage(s)) continue;
      const x = P.x,
        y = P.y - 57 - (s > 0 ? 7 : 0) + Math.sin(m.t * 4) * 1.2 * s;
      poly('#fff3c4', [x - 4, y + 2 * s, x + 4, y + 2 * s, x, y - 3.4 * s], 0.9);
    }
  };
  return {
    ou,
    poser,
    signe,
    /* la rue où elle est, et si elle est en route */
    get rue() {
      return ici;
    },
    get enRoute() {
      return !!trajet;
    },
    /* les rues qu'on voit vivre : celle où elle est ; en chemin, les deux */
    get vives() {
      return trajet ? [trajet.q.rue, trajet.q.rue + 1] : [ici];
    },
    /* à combien de mètres elle est de ce qui va de a à b, à gauche ou à droite */
    ecart(a, b) {
      const { x } = ou();
      return Math.max(0, a - x, x - b);
    },
    get derriere() {
      return !!(ici || trajet);
    },
    /* elle, à sa distance : ce que sa lanterne éclaire derrière elle, puis elle. quand() : si c'est à elle de se peindre ainsi */
    figure: (r, quand = () => ici || trajet) => ({
      get z() {
        const o = ou();
        return o.z > PLAN + 1 ? o.z : PLAN + 0.01;
      },
      dessin(oe) {
        if (!quand()) return;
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
    /* LES COULISSES ── ce qui est entre nous et une rue. Quand la vue la quitte pour celle de derrière, elles grandissent et s'écartent, jusqu'à passer derrière nous. En reculant beaucoup, on les retrouve à leur place. */
    coulisse:
      (rue = 0) =>
      (oe, r) => {
        const p = r.plan ?? PLAN,
          { z } = rues[rue],
          k = doux((p - z) / (rues[rue + 1].z - z), 0, 1) * (1 - doux(r.vh, 320, 620));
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
    /* montrer un moment ce qui se passe là, dans cette rue-là ; elle attend. y : la hauteur du sol */
    regarder(x, y, rue, reste) {
      regard = { x, y, rue, reste };
    },
    get regard() {
      return regard;
    },
    /* là où la vue doit se tourner */
    vu() {
      if (regard) return { x: enX(regard.x), y: enY(-regard.y), z: rues[regard.rue].z, avance: 0 };
      const o = ou();
      return { x: enX(o.x), y: enY(-o.y), z: o.z, k: (o.z - rues[0].z) / (rues[1].z - rues[0].z), avance: P.large ? 0 : P.f };
    },
  };
}
