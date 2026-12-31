/* ═════════════ LE BANC DE SABLE, CE QU'ON VOIT ═════════════
   Le sable en coupe sous ses pieds ; derrière, la plaine jusqu'à l'horizon, et d'autres mâts, plus loin. À gauche, la falaise d'où elle vient ; à droite, celle qu'il faut passer. */
import { fanal, teinte } from '../descente/decor.js';
import { T, borne, dans, doux, entre, halo, hasard, lumiere, melange, placer, poly, trait } from '../film/dessin.js';
import { flammes } from '../grotte/coupe.js';
import { carteDeLaLanterne, dansLeCadre, horizon } from '../monde/paysage.js';
import { K, PLAN, enX, enY, relief } from '../monde/plan.js';
import { viser } from '../monde/vue.js';
import { BASSIN, CIME, EN_FACE, FOND, LARGE, PAROI, SABLE, TROU, X, Y } from './plan.js';

const COUPE = ['#5d5070', '#4d4263', '#3d3556', '#2e2948', '#211f3a', '#17172d'];
const COTE = 523; // là où finit la ville, sur la carte (monde/plan.js)
/* les mâts au loin : [x, z, haut, penché] */
const AU_LOIN = [
  [558, 142, 4.8, 0.04],
  [570, 156, 5, -0.05],
  [546, 171, 4.6, 0.06],
  [586, 188, 5.4, -0.03],
  [534, 214, 5, 0.03],
  [604, 236, 5, 0.05],
  [566, 262, 5.2, -0.04],
];
function matAuLoin(oe, [x, z, h, a]) {
  const s = oe.S(z),
    c = melange('#241c34', '#4a5a7c', borne((z - PLAN) / 190, 0, 1));
  placer(oe.X(x, z), oe.Y(relief(x, z), z), s, a, () => {
    poly(c, [-0.14, 0.4, -0.08, -h, 0.08, -h, 0.14, 0.4]);
    trait(c, -0.2, -h + 0.5, 0.05, 1.2, -h + 0.34, 0.04);
    poly(c, [1.02, -h + 0.6, 1.2, -h + 0.4, 1.38, -h + 0.6, 1.36, -h + 1.05, 1.04, -h + 1.05]);
  });
}
/* la falaise s'en va vers le large, un pan derrière l'autre, de plus en plus pâle. Chaque rang de la plaine a le sien, et son pied va rejoindre le suivant. */
const COUPES = [
  [1.2, 0.9],
  [5, 0.3],
  [12, 0.5],
  [20, -0.2],
  [29, 0.2],
  [40, -0.6],
];
function falaiseAuLoin(oe, z, suivant = z) {
  const d = z - PLAN,
    bord = e => COTE - 0.3 * e + 3 + 1.4 * Math.sin(e * 0.21);
  if (d < 0 || d > 84) return;
  const pied = e => [oe.X(bord(e) + 2.6, PLAN + e), oe.Y(relief(bord(e) + 2.6, PLAN + e), PLAN + e)],
    L = [...pied(Math.max(0, suivant - PLAN)), ...pied(d)];
  COUPES.forEach(([v, u], i) => L.push(oe.X(bord(d) + u + 0.45 * Math.sin(i * 2.1 + d * 0.31), z), oe.Y(Y + v, z)));
  if (L[0] < -20 && L[2] < -20 && L.at(-2) < -20) return;
  poly(melange('#1e1c37', '#3f4a6c', borne(d / 84, 0, 1) ** 0.7), [...L, -40, L.at(-1), -40, L[1]]);
}
export function Decor(N, { px, py, mats, baleines }) {
  const { m, P, e } = N,
    [DX, DY] = [px(0) - enX(X), py(0) - enY(-Y)],
    points = p => p.map((v, k) => (k % 2 ? py(v) : px(v))),
    masse = points([...SABLE, 84, FOND + 2, LARGE[1] + 60, FOND, LARGE[1] + 60, FOND - 30, -9, FOND - 30, -3.4, -5]),
    enFace = points([...EN_FACE, LARGE[1] + 80, CIME.y, LARGE[1] + 80, FOND - 30, 80, FOND - 30]),
    paroi = points([...PAROI, 0.4, 0.5, 0, -12, -80, -40, -80, 80, -0.4, 80]),
    choses = [...AU_LOIN.map(q => ({ z: q[1], dessin: oe => matAuLoin(oe, q) }))],
    eclairer = flammes(m, 1e9, () => 1),
    [laissee] = m.torches;
  laissee.dessin = g => fanal({ ...laissee, pied: null })(g);
  /* ce que la lune touche de la paroi */
  const pans = [1.5, 0.6].map(l => {
    const dedans = [];
    for (let i = PAROI.length - 2; i >= 0; i -= 2)
      dedans.push(PAROI[i] - l * (1.1 + 0.8 * Math.abs(Math.sin(i * 1.7))), PAROI[i + 1] + 0.9);
    return points([...PAROI, ...dedans]);
  });
  const pansEnFace = [1.4, 0.55].map(l => {
    const mur = EN_FACE.slice(0, 18),
      dedans = [];
    for (let i = mur.length - 2; i >= 0; i -= 2)
      dedans.push(mur[i] + l * (1 + 0.8 * Math.abs(Math.sin(i * 1.3))), mur[i + 1] - (i > 12 ? 0.5 : -0.6));
    return points([...mur, ...dedans]);
  });
  const lautre = () => {
    poly('#2b2748', enFace);
    dans(enFace, () => {
      for (const [v, c] of [
        [9.4, '#26233f'],
        [4.6, '#201e38'],
        [-0.4, '#1a1931'],
        [-5, '#151529'],
      ])
        poly(c, points([70, v + 0.8, 80, v - 0.7, 88, v + 0.6, 97, v - 0.5, LARGE[1] + 80, v, LARGE[1] + 80, -40, 70, -40]));
      for (const p of pansEnFace) poly('#8a90bc', p, 0.17);
      eclairer(0.7);
    });
    poly(
      '#8b7c9c',
      points([
        ...EN_FACE.slice(-8),
        LARGE[1] + 80,
        CIME.y,
        LARGE[1] + 80,
        CIME.y - 0.12,
        90,
        CIME.y - 0.24,
        82,
        CIME.y - 0.05,
        CIME.x + 0.3,
        CIME.y - 0.14,
      ]),
    );
  };
  const falaise = () => {
    poly('#1b1a34', paroi);
    dans(paroi, () => {
      for (const [v, c] of [
        [24, '#1e1d39'],
        [11, '#171730'],
        [3.6, '#131329'],
      ])
        poly(c, points([-80, v + 2, -30, v - 1, -14, v + 1.4, -5, v - 0.6, 2, v + 0.6, 2, -40, -80, -40]));
      for (const p of pans) poly('#8a90bc', p, 0.17);
    });
  };
  /* l'autre bord du trou et du bassin, derrière l'eau : la même pente, plus loin */
  const creux = r => {
    const nappe = (g, d, haut, fond) =>
      ['#4a3e5e', '#3d3453', '#312a47', '#27223c', '#1e1b32'].forEach((c, i) => {
        const p = [],
          v = entre(haut, fond, (i / 5) ** 0.9);
        for (let k = 0; k <= 24; k++) {
          const q = k / 24,
            u = entre(g, d, q);
          p.push(
            px(u),
            py(v - (i ? 0.12 * (d - g) ** 0.5 * Math.sin(q * Math.PI) : 0) + (i ? 0.14 * Math.sin(u * 0.9 + i * 2) : 0)),
          );
        }
        poly(c, [...p, px(d), py(FOND - 9), px(g), py(FOND - 9)]);
      });
    if (r.cx < px(TROU.a + 4)) nappe(TROU.de - 1, TROU.a + 2, 0.12, TROU.fond - 0.4);
    if (r.cx + r.vw > px(BASSIN.de - 2)) nappe(BASSIN.de - 1.4, BASSIN.a + 3, 0.1, BASSIN.fond - 0.6);
  };
  /* le sable en coupe : ses couches, de moins en moins claires */
  const coupe = r => {
    const [u0, u1] = [LARGE[0] + r.cx / K - 2, LARGE[0] + (r.cx + r.vw) / K + 2];
    COUPE.forEach((c, i) => {
      if (!i) return poly(c, [r.cx, r.cy, r.cx + r.vw, r.cy, r.cx + r.vw, r.cy + r.vh, r.cx, r.cy + r.vh]);
      const p = [],
        v0 = 0.5 - i * 1.15 - i * i * 0.16;
      for (let u = Math.floor(u0 / 2) * 2; u <= u1 + 2; u += 2)
        p.push(
          px(u),
          py(v0 - 1.4 * borne((u - 28) / 9, 0, 1) + 0.24 * Math.sin(u * 0.37 + i * 1.9) + 0.3 * (hasard(u, i) - 0.5)),
        );
      poly(c, [...p, r.cx + r.vw + 60, r.cy + r.vh + 9, r.cx - 60, r.cy + r.vh + 9]);
    });
  };
  const bord = () => {
    const L = [],
      bas = [];
    for (let i = 0; i < SABLE.length; i += 2) {
      L.push(SABLE[i], SABLE[i + 1]);
      bas.unshift(SABLE[i], SABLE[i + 1] - 0.1 - 0.06 * hasard(i, 2));
    }
    poly('#8b7c9c', points([...L, ...bas]));
  };
  const ici = f => (g, r) => dansLeCadre(g, r, () => f(r));
  return {
    derriere: ici(r => {
      T.nuit = 0;
      placer(DX, DY, 1, 0, () =>
        horizon({ ...r, cx: r.cx - DX, cy: r.cy - DY }, m.t, choses, PLAN + 0.5, { lampe: null, apres: falaiseAuLoin }),
      );
      creux(r);
      eclairer(0.7);
      mats.dessine(CIME.y);
    }),
    roches: ici(r => {
      falaise();
      lautre();
      dans(masse, () => {
        coupe(r);
        eclairer(0.8);
      });
      bord();
      baleines.dessine(r);
    }),
    devant: ici(r => {
      baleines.souffles();
      if (m.lampe.lum > 0.02) lumiere(() => halo('#ffb454', m.lampe.x, m.lampe.y, 44, 0.26 * m.lampe.lum, 5));
      for (const l of m.cercles()) if (l.feu && l.tient > 300) lumiere(() => halo('#5fd8d8', l.x, l.y, l.rayon * 1.9, 0.2, 5));
      if (r.vh > 500) carteDeLaLanterne(r, m.lampe);
    }),
    teinte: teinte(m),
    cadrer(r, P, m, k) {
      const { petit } = baleines,
        u = N.ou().x,
        aspect = r.vw0 / r.vh0,
        /* près des mâts, on voit les lampes hissées ; sur l'eau, on est avec eux ; au pied de la falaise, on voit la lampe tout en haut */
        mats = 1 - doux(u, 33, 40),
        haut = doux(u, 62, 69),
        vh = entre(entre(300, 390, mats), 520, haut),
        w = vh * aspect,
        /* ce qui est en l'air, on le suit du regard ; et le petit, tant qu'il n'est pas chez sa mère */
        retrouve = petit.etat === 'libre' ? 1 : 0,
        vers =
          (petit.etat === 'coince' && petit.ou !== 'eau') || retrouve
            ? petit.x
            : m.billes.length > 12
              ? m.billes.reduce((x, q) => x + q.x, 0) / m.billes.length
              : null,
        cote =
          vers === null || u > 34 || petit.etat === 'passeur'
            ? w * 0.12 * P.f * (1 - haut)
            : borne((vers - P.x) * entre(0.55, 0.8, retrouve), -0.3 * w, entre(0.3, 0.4, retrouve) * w);
      viser(
        r,
        k,
        e.scene === 'loin'
          ? { x: px(27), y: py(4), vh: borne((66 * K) / aspect, 700, 1400), vif: 0.03 }
          : e.scene === 'pres'
            ? { x: entre(P.x, petit.x, 0.55), y: py(-0.3), vh: 128, vif: 0.08 }
            : {
                x: Math.max(P.x + cote, px(-1.6) + w / 2),
                y: entre(P.y - vh * entre(entre(0.2, 0.27, mats), 0.02, retrouve), Math.min(P.y + 30, py(6.8)), haut),
                vh,
                vif: P.y < py(2) && u > 62 ? 0.08 : 0.045,
                tout: { x: px(42), y: py(11), vh: borne((100 * K) / aspect, 800, 1900) },
              },
      );
    },
  };
}
