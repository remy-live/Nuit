/* ═════════════ LE BANC DE SABLE, CE QU'ON VOIT ═════════════
   Le sable en coupe sous ses pieds ; derrière, la plaine jusqu'à l'horizon, et d'autres mâts, plus loin. À gauche, la falaise d'où elle vient ; à droite, celle qu'il faut passer. */
import { fanal, teinte } from '../descente/decor.js';
import { T, borne, dans, doux, entre, halo, hasard, lumiere, melange, placer, poly, trait } from '../film/dessin.js';
import { flammes } from '../grotte/coupe.js';
import { carteDeLaLanterne, dansLeCadre, horizon } from '../monde/paysage.js';
import { K, PLAN, enX, enY, relief } from '../monde/plan.js';
import { viser } from '../monde/vue.js';
import { pasDuRang } from '../monde/sable.js';
import { BASSIN, CIME, EN_FACE, FOND, LARGE, PAROI, QUAI, SABLE, TROU, X, Y } from './plan.js';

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
  [90, -1.4],
];
/* son bord, à cette distance. Le sable d'un rang est une ligne brisée : il ne faut pas que sa pente, là où il monte à la ville, dépasse d'elle. */
const bords = new Map();
const bord = e => {
  if (bords.has(e)) return bords.get(e);
  const z = PLAN + e,
    x = COTE - 0.3 * e + 3 + 1.4 * Math.sin(e * 0.21),
    pas = pasDuRang(z);
  let i = Math.floor(x / pas) + 2;
  while (i * pas > x - 30 && relief(i * pas, z) < Y + 6) i--;
  const b = Math.max(x, (i + 1) * pas + 0.3);
  bords.set(e, b);
  return b;
};
function falaiseAuLoin(oe, z, suivant = z) {
  const d = z - PLAN;
  if (d < 0 || d > 84) return;
  const pied = e => [oe.X(bord(e) + 2.6, PLAN + e), oe.Y(relief(bord(e) + 2.6, PLAN + e), PLAN + e)],
    L = [...pied(Math.max(0, suivant - PLAN)), ...pied(d)];
  /* elle monte jusqu'au plateau de la ville ; au bout du cap, il descend */
  const haut = Math.max(...[8, 12, 20, 40].map(k => relief(bord(d) - k, z))) + 0.6;
  COUPES.forEach(([v, u], i) => {
    if (i && Y + COUPES[i - 1][0] > haut) return;
    L.push(oe.X(bord(d) + u + 0.45 * Math.sin(i * 2.1 + d * 0.31), z), oe.Y(Math.min(Y + v, haut), z));
  });
  if (L[0] < -20 && L[2] < -20 && L.at(-2) < -20) return;
  poly(melange('#1e1c37', '#3f4a6c', borne(d / 84, 0, 1) ** 0.7), [...L, -40, L.at(-1), -40, L[1]]);
}
export function Decor(N, { px, py, mats, baleines }) {
  const { m, P, e } = N,
    [DX, DY] = [px(0) - enX(X), py(0) - enY(-Y)],
    points = p => p.map((v, k) => (k % 2 ? py(v) : px(v))),
    masse = points([...SABLE, CIME.x + 7.7, FOND + 2, LARGE[1] + 60, FOND, LARGE[1] + 60, FOND - 30, -9, FOND - 30, -3.4, -5]),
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
  const lit = u => 2.6 * Math.exp(-(((u - QUAI.a + 1) / 4) ** 2)) - 1.4 * doux(u, QUAI.a - 2, QUAI.a + 6);
  const coupe = r => {
    const [u0, u1] = [LARGE[0] + r.cx / K - 2, LARGE[0] + (r.cx + r.vw) / K + 2];
    /* le haut de chaque couche ; elle s'arrête sous le haut de la suivante */
    const haut = i => {
      if (!i) return [r.cx - 60, r.cy, r.cx + r.vw + 60, r.cy];
      if (i === COUPE.length) return [r.cx - 60, r.cy + r.vh + 9, r.cx + r.vw + 60, r.cy + r.vh + 9];
      const p = [],
        v0 = 0.5 - i * 1.15 - i * i * 0.16;
      for (let u = Math.floor(u0 / 2) * 2; u <= u1 + 2; u += 2)
        p.push(px(u), py(v0 + lit(u) + 0.24 * Math.sin(u * 0.37 + i * 1.9) + 0.3 * (hasard(u, i) - 0.5)));
      return p;
    };
    COUPE.forEach((c, i) => {
      const dessous = haut(i + 1),
        p = haut(i);
      for (let k = dessous.length - 2; k >= 0; k -= 2) p.push(dessous[k], dessous[k + 1] + 2);
      poly(c, p);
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
  /* le quai : un tablier, deux pieux, et les planches qui retiennent le sable */
  const quai = () => {
    const { de, a, haut, pied } = QUAI;
    poly('#2a2138', points([a - 0.34, haut - 0.1, a, haut - 0.1, a, pied - 1, a - 0.34, pied - 1]));
    for (let v = haut - 0.5, i = 0; v > pied - 0.8; v -= 0.42, i++)
      poly(i % 2 ? '#5b4660' : '#4d3b54', points([a - 0.16, v + 0.36, a, v + 0.36, a, v, a - 0.16, v]));
    poly('#3a2f4c', points([de - 0.5, haut - 0.24, a + 0.12, haut - 0.24, a + 0.12, haut - 0.06, de - 0.5, haut - 0.06]));
    for (let u = de - 0.5; u < a; u += 0.44)
      poly('#5b4660', points([u, haut - 0.12, u + 0.4, haut - 0.12, u + 0.4, haut + 0.01, u, haut + 0.01]));
    /* une bitte, où l'on amarrait */
    poly(
      '#241c34',
      points([
        a - 0.52,
        haut,
        a - 0.5,
        haut + 0.3,
        a - 0.58,
        haut + 0.36,
        a - 0.58,
        haut + 0.44,
        a - 0.2,
        haut + 0.44,
        a - 0.2,
        haut + 0.36,
        a - 0.28,
        haut + 0.3,
        a - 0.26,
        haut,
      ]),
    );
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
      quai();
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
        v = -P.y / K,
        aspect = r.vw0 / r.vh0,
        aller = (a, b, k) => ({ x: entre(a.x, b.x, k), y: entre(a.y, b.y, k), vh: entre(a.vh, b.vh, k) }),
        /* vers x, mais elle reste dans l'image */
        vers = (x, w, k) => P.x + borne((x - P.x) * k, -0.3 * w, 0.35 * w),
        devant = w => P.x + 0.12 * w * P.f,
        enLAir = petit.etat === 'coince' && petit.ou !== 'eau';
      /* près des mâts, on voit les lampes hissées, et on suit ce qui est en l'air */
      const mats = () => {
          const vh = 300,
            w = vh * aspect,
            n = m.billes.length;
          const x = enLAir ? petit.x : n > 12 && u < BASSIN.de + 2 ? m.billes.reduce((x, q) => x + q.x, 0) / n : null;
          return { x: x === null ? devant(w) : vers(x, w, 0.55), y: P.y - 0.27 * vh, vh };
        },
        /* du quai, on voit une lampe boire en bas, et partager en haut */
        quai = () => {
          /* le petit est à son pied : on le voit qui attend */
          if (petit.etat === 'passeur') return { x: px(36.4), y: py(2.8), vh: 340 };
          const vh = borne(660 / aspect, 366, 560);
          return { x: Math.max(px(26), px(40.2) - (vh * aspect) / 2), y: py(4.6), vh };
        },
        /* quand il retrouve sa mère, on les regarde */
        retrouvailles = () => ({ x: vers(petit.x, 350 * aspect, 0.8), y: entre(P.y, petit.y, 0.55), vh: 350 }),
        surLEau = () => ({ x: devant(390 * aspect), y: P.y - 78, vh: 390 }),
        /* au pied de l'autre falaise, on voit la lampe tout en haut */
        enFace = () => ({ x: P.x, y: Math.min(P.y + 30, py(6.8)), vh: 520 });
      let c = mats();
      c = aller(c, surLEau(), doux(u, BASSIN.de + 1.5, BASSIN.de + 8));
      c = aller(c, enFace(), doux(u, CIME.x - 14.3, CIME.x - 7.3));
      c = aller(
        c,
        quai(),
        doux(u, QUAI.de - 2.5, QUAI.de) * (1 - doux(u, QUAI.a, QUAI.a + 1)) * doux(v, QUAI.haut - 1.4, QUAI.haut),
      );
      if (petit.etat === 'libre') c = retrouvailles();
      if (e.scene === 'pres') c = { x: entre(P.x, petit.x, 0.55), y: py(-0.3), vh: 128, vif: 0.08 };
      if (e.scene === 'loin') c = { x: px(28), y: py(4), vh: borne((66 * K) / aspect, 700, 1400), vif: 0.03 };
      else c.x = Math.max(c.x, px(-1.6) + (c.vh * aspect) / 2);
      viser(r, k, {
        vif: v < 2 && u > CIME.x - 14 ? 0.08 : 0.045,
        ...c,
        tout: { x: px(43), y: py(11), vh: borne((103 * K) / aspect, 800, 1900) },
      });
    },
  };
}
