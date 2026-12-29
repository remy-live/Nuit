/* ═════════════ DEVANT, DERRIÈRE ═════════════
   Un lieu peut avoir une rue derrière : une seconde bande de sol, plus loin de nous. Dans un passage, haut y mène, bas en ramène.
   Pour la physique, cette rue est posée à l'écart, dans un coin vide de la carte (dx). Pour l'œil, elle est à sa vraie place, à la distance z : Doriane y est plus petite, et ce qui est devant la cache. */
import { T, borne, entre, halo, lumiere, placer, poly } from '../film/dessin.js';
import { rayonner } from './clarte.js';
import { AXE, K, PLAN, X0, Y0, enX, enY } from './plan.js';

const DUREE = 1.9; // le temps qu'elle met à passer d'une rue à l'autre
/* z : la distance de la rue de derrière ; sols : les deux sols, devant et derrière, en mètres ; passages : [de, à], en mètres */
export function Plans(N, { z, dx, sols, passages }) {
  const { P, m } = N;
  let fond = 0, // 1 : elle est dans la rue de derrière
    trajet = null; // { t, x0, x1 } : elle passe de l'une à l'autre
  const enMetres = () => [(P.x - (fond ? dx : 0) - X0) / K + AXE, (Y0 - P.y) / K];
  /* où elle est, telle qu'on la voit */
  const ou = () => {
    if (!trajet) {
      const [x, y] = enMetres();
      return { x, y, z: fond ? z : PLAN };
    }
    /* k : 0 devant, 1 derrière. Elle va d'abord au pied des marches, puis elle les monte. */
    const k = fond ? trajet.t : 1 - trajet.t,
      u = borne(k / 0.34, 0, 1),
      v = borne((k - 0.34) / 0.66, 0, 1),
      x = fond
        ? entre(trajet.x0, trajet.x1, Math.min(1, trajet.t * 3))
        : entre(trajet.x1, trajet.x0, 1 - Math.min(1, trajet.t * 1.5));
    return { x, y: entre(sols[0](x), sols[1](x), v), z: entre(PLAN, z, 0.6 * u + 0.4 * v) };
  };
  const passage = () => {
    if (trajet || !P.sol || P.mode !== 'libre') return null;
    const [x] = enMetres();
    return passages.find(([a, b]) => x > a && x < b) || null;
  };
  function partir([a, b]) {
    const [x0] = enMetres(),
      x1 = borne(x0, entre(a, b, 0.3), entre(a, b, 0.7));
    trajet = { t: 0, x0, x1 };
    poser(x1, 1 - fond);
  }
  /* la poser tout de suite dans l'une ou l'autre rue */
  const poser = (x, derriere) => {
    fond = derriere;
    P.poser(enX(x) + (fond ? dx : 0), enY(-sols[fond](x)) - 0.3, 0, 0);
    P.sauf = [P.x, P.y];
  };
  const { pas, occupe } = N;
  N.occupe = () => !!trajet || occupe();
  N.pas = I => {
    if (trajet) {
      const avant = trajet.t;
      trajet.t += 1 / 60 / DUREE;
      if (Math.floor(avant * 5) !== Math.floor(trajet.t * 5)) N.bruits.push(['pas']);
      if (trajet.t >= 1) trajet = null;
    } else {
      const q = passage();
      if (q && !I.l && !I.r && (fond ? I.d : I.up)) {
        partir(q);
        I.up = 0;
      }
    }
    pas(I);
  };
  /* de dos quand elle s'en va, de face quand elle revient : ses jambes montent ou descendent les marches */
  function enMarche(f) {
    if (!trajet) return f();
    const { Z, demi, dos } = P,
      p = trajet.t * 4.5,
      [hx, hy, ln, na, , , m1] = Z,
      leve = q => 5 * Math.max(0, Math.sin(q * Math.PI * 2));
    if (fond) P.dos = { u: p, marche: 1 };
    else Object.assign(P, { demi: 0.5, Z: [hx, hy, ln, na, [0, -4 - leve(p), 0], [0, -4 - leve(p + 0.5), 0], m1, m1, 0, 0, 0] });
    f();
    Object.assign(P, { Z, demi, dos });
  }
  /* le dessin fait dans son repère à elle, posé là où on la voit */
  const chezElle = f => {
    T.g.translate(-P.x, -P.y);
    f();
  };
  /* dans un passage : un signe au-dessus d'elle, vers le haut ou vers le bas */
  const signe = () => {
    if (!passage()) return;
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
            rayonner(m.lampe, m.t, 0.7);
            enMarche(() => r.elle(m.sc.decor.teinte(P.x, P.y - 22), T.g));
            lumiere(() => halo('#ffb454', m.lampe.x, m.lampe.y, 40, 0.2 * m.lampe.lum, 5));
            signe();
          }),
        );
      },
    }),
    /* son ombre, en (x, y) sur une toile dont un mètre vaut s : d'une seule couleur, la lanterne exceptée */
    ombre: (r, c) => chezElle(() => r.elle(() => c, T.g)),
    chezElle,
    /* là où la vue doit se tourner */
    vu() {
      const o = ou();
      return { x: enX(o.x), y: enY(-o.y), k: (o.z - PLAN) / (z - PLAN) };
    },
  };
}
