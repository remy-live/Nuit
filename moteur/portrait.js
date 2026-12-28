/* ═════════════ LE PORTRAIT DE DORIANE ═════════════
   La tête est une vraie tête (tete.js). Le corps reste celui de l'intro : des polygones, une couleur chacun, et chaque point a une profondeur pour tourner avec elle.
   Repère du corps : x vers l'épaule claire, y vers le bas, z vers nous ; l'œil est en y = -4. */
/* TAILLE : comment ses formes sont taillées. 0 : comme dans l'intro. Vers -1, on enlève des points, il reste les grands pans. Vers 1, on casse chaque angle, deux fois : tout s'arrondit. */
let TAILLE = 0;
const arrondir = p => {
  let a = p;
  const c = 0.27 * Math.min(1, TAILLE);
  for (let n = 0; n < 2; n++) {
    const b = [],
      N = a.length;
    for (let i = 0; i < N; i += 2) {
      const x = a[i],
        y = a[i + 1],
        u = a[(i + 2) % N],
        v = a[(i + 3) % N];
      b.push(x + (u - x) * c, y + (v - y) * c, u + (x - u) * c, v + (y - v) * c);
    }
    a = b;
  }
  return a;
};
/* enlever les points qui comptent le moins. On choisit sur le dessin de face, une fois pour toutes : quand elle tourne, rien ne saute. */
const gardes = (() => {
  const M = new Map();
  return a => {
    if (TAILLE >= -0.04) return null;
    /* les traits du visage restent */ let x0 = 1e9,
      x1 = -1e9;
    for (let i = 0; i < a.length; i += 2) {
      x0 = Math.min(x0, a[i]);
      x1 = Math.max(x1, a[i]);
    }
    if (x1 - x0 < 30 && a.length < 30) return null;
    const k = a.join() + '|' + Math.round(TAILLE * 12);
    let g = M.get(k);
    if (g) return g;
    g = [];
    for (let i = 0; i < a.length / 2; i++) g.push(i);
    const but = Math.max(4, Math.ceil(g.length * (1 + TAILLE * 0.62)));
    while (g.length > but) {
      let m = 1e9,
        j = 0;
      for (let i = 0; i < g.length; i++) {
        const p = g[(i + g.length - 1) % g.length] * 2,
          q = g[i] * 2,
          n = g[(i + 1) % g.length] * 2,
          s = Math.abs((a[q] - a[p]) * (a[n + 1] - a[p + 1]) - (a[q + 1] - a[p + 1]) * (a[n] - a[p]));
        if (s < m - 0.01) {
          m = s;
          j = i;
        }
      }
      /* et son reflet avec lui : le visage reste d'aplomb */ const x = a[g[j] * 2],
        y = a[g[j] * 2 + 1];
      g.splice(j, 1);
      if (Math.abs(x) > 2 && g.length > 4) {
        const k = g.findIndex(i => Math.abs(a[i * 2] + x) < 2 && Math.abs(a[i * 2 + 1] - y) < 2);
        if (k >= 0) g.splice(k, 1);
      }
    }
    if (M.size > 900) M.clear();
    M.set(k, g);
    return g;
  };
})();
const PORTRAIT = (() => {
  const C = [
    '#110022',
    '#221133',
    '#bb4455',
    '#883344',
    '#225588',
    '#4488aa',
    '#88bbcc',
    '#ffddbb',
    '#222233',
    '#334455',
    '#556688',
    '#bb8833',
    '#aa6655',
    '#eebb99',
    '#ffdd66',
    '#ee6644',
    /* la peau, du clair à l'ombre : 13 la lumière, 16 le côté sombre, 17 le flanc du nez, 18 sous le nez et sous le menton */ '#cb9077',
    '#b97b64',
    '#a0624f',
    /* 19 le flanc du nez qui prend la lumière */ '#f8d2b2',
    /* les côtés du visage, de la tempe à la mâchoire : 20 du côté clair, 21 du côté sombre */ '#e0a985',
    '#b87c65',
    /* 22 et 23 : l'orbite, à l'ombre et à la lumière · 24 les pans de la chevelure */ '#bd846b',
    '#e4af8c',
    '#1c1030',
  ];
  const zb = (x, y) => 26 * Math.sqrt(Math.max(0, 1 - (x / 92) ** 2)) + Math.min(0, y - 20) * 0.55; /* la poitrine */
  const enveloppe = P => {
    P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const f = L => {
      const h = [];
      for (const p of L) {
        while (h.length > 1) {
          const [a, b] = h.slice(-2);
          if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) h.pop();
          else break;
        }
        h.push(p);
      }
      h.pop();
      return h;
    };
    return [...f(P), ...f([...P].reverse())].flatMap(p => [p[0], p[1]]);
  };
  const paires = a => {
    const r = [];
    for (let i = 0; i < a.length; i += 2) r.push([a[i], a[i + 1]]);
    return r;
  };
  /* o : { x,y,s : où et à quelle taille · tete,corps : de combien elle tourne · lever : le menton · pencher · yeux 0..1 · reg : le regard · tenue : 'chemise' ou 'cire' · chapeau · coiffure, vent, t, etat : voir coiffures.js } */
  function portrait(g, o) {
    const cire = o.tenue === 'cire';
    const peindre = (c, p, t) => {
      if (p.length < 6) return;
      if (TAILLE > 0.04) p = arrondir(p);
      g.beginPath();
      g.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.closePath();
      if (c != null) {
        g.fillStyle = C[c];
        g.fill();
      }
      if (t) {
        g.strokeStyle = C[0];
        g.lineWidth = t;
        g.lineJoin = 'miter';
        g.miterLimit = 3;
        g.stroke();
      }
    };
    const dans = (p, f) => {
      if (p.length < 6) return;
      g.save();
      peindre(null, p);
      g.clip();
      f();
      g.restore();
    };
    /* le corps tourne sur lui-même */
    const c = Math.cos(o.corps || 0),
      n = Math.sin(o.corps || 0),
      B = (x, y, z) => [x * c + (z + 6) * n, y + 3, (z + 6) * c - x * n - 6];
    const pts = (R, a, z) => {
        const g = gardes(a);
        return paires(a).flatMap(([x, y], i) => {
          if (g && !g.includes(i)) return [];
          const q = R(x, y, typeof z === 'function' ? z(x, y) : Array.isArray(z) ? z[i] : z);
          return [q[0], q[1]];
        });
      },
      env = (R, P) => enveloppe(P.map(p => R(...p)));
    g.save();
    g.translate(o.x, o.y);
    g.scale(o.s, o.s);
    if (o.pencher) g.rotate(o.pencher);

    /* ── le corps ── */
    const Q = cire ? 90 : 85,
      TRONC = [];
    for (const s of [-1, 1])
      for (const [x, y, a, b] of [
        [16, 68, -14, 2],
        [44, 76, -18, 8],
        [72, 84, -14, 8],
        [Q - 8, 98, -22, 16],
        [72, 140, -26, 26],
        [66, 200, -26, 26],
      ])
        TRONC.push([s * x, y, a], [s * x, y, b], [s * x * 0.45, y + 2, b + 8]);
    const M1 = s => {
      /* un bras : l'épaule, le coude, plus bas que l'image */ const S = B(s * (Q - 14), 100, -2),
        E = B(s * (Q + 3), 162, -10),
        W = B(s * (Q - 2), 230, 4),
        L = (w, x) => {
          const n = (a, b) => {
              const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
              return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
            },
            a = n(S, E),
            b = n(E, W);
          return enveloppe([
            [S[0] - w * 0.8, S[1] - w * 0.55],
            [S[0] - w * 0.3, S[1] - w * 0.95],
            [S[0] + w * 0.3, S[1] - w * 0.95],
            [S[0] + w * 0.8, S[1] - w * 0.55],
            [S[0] - w, S[1] + 3],
            [S[0] + w, S[1] + 3],
            [E[0] + a[0] * w * x, E[1] + a[1] * w * x],
            [E[0] - a[0] * w * x, E[1] - a[1] * w * x],
            [W[0] + b[0] * w * 0.9, W[1]],
            [W[0] - b[0] * w * 0.9, W[1]],
          ]);
        };
      const p = L(cire ? 20 : 18, 0.93);
      peindre(cire ? 11 : 4, p, 2.2);
      dans(p, () => {
        const q = [
          S[0] + 2,
          S[1] - 30,
          S[0] + 60,
          S[1] - 30,
          E[0] + 70,
          E[1],
          W[0] + 60,
          W[1] + 9,
          W[0] + 2,
          W[1] + 9,
          E[0] + 4,
          E[1] + 2,
        ];
        peindre(cire ? 14 : 5, q);
        for (const [k, a] of cire
          ? [[0.5, 0.45]]
          : [
              [0.35, 0.5],
              [0.62, 0.35],
              [0.86, 0.2],
            ]) {
          const x = lp(S[0], E[0], k) - 7,
            y = lp(S[1], E[1], k);
          peindre(cire ? 11 : 4, [x, y - 0.5, x + 15, y + 15 * a - 0.4, x + 15, y + 15 * a + 0.4, x, y + 0.6]);
        }
      });
    };
    const loin = (o.corps || 0) > 0 ? 1 : -1;
    if (Math.abs(o.corps || 0) > 0.25) M1(loin);
    const tronc = env(B, TRONC),
      zt = (x, y) => zb(x, y - 80) + 2;
    if (!cire) {
      peindre(4, tronc, 2.2);
      dans(tronc, () => {
        peindre(5, [...pts(B, [2, 60, 2, 100, 4, 205], zt), 400, 205, 400, 40]);
        for (const s of [-1, 1]) {
          const b = pts(B, [s * 31, 74, s * 41, 77, s * 40, 112, s * 41, 205, s * 30, 205, s * 29, 112], zt);
          peindre(15, b);
          if (s > 0) peindre(7, pts(B, [31, 74, 34, 75, 32.5, 112, 33.5, 205, 30, 205, 29, 112], zt));
        }
        for (const y of [108, 132, 156]) {
          const q = B(2, y, zt(2, y));
          peindre(0, [q[0] - 1.8, q[1] - 1.3, q[0] + 1.2, q[1] - 1.8, q[0] + 1.9, q[1] + 1, q[0] - 1, q[1] + 1.7]);
        }
        peindre(0, [...pts(B, [1.4, 92, 2.6, 92, 4.6, 205, 3.4, 205], zt)]);
      });
    } else {
      peindre(11, tronc, 2.2);
      dans(tronc, () => {
        peindre(14, [...pts(B, [9, 60, 10, 100, 14, 205], zt), 400, 205, 400, 40]);
        peindre(0, pts(B, [8.4, 80, 9.6, 80, 14.6, 205, 13.2, 205], zt));
        for (const y of [116, 150, 184]) {
          const x = 9 + (y - 80) * 0.04;
          peindre(0, pts(B, [x - 13, y - 5, x + 14, y - 3.5, x + 13, y + 6, x - 14, y + 4.5], zt));
          peindre(13, pts(B, [x - 8, y - 2, x - 1.5, y - 1.6, x - 2, y + 3, x - 8.5, y + 2.6], zt));
        }
      });
    }
    if (Math.abs(o.corps || 0) <= 0.25) M1(loin);
    M1(-loin);

    /* la chemise est ouverte sur le cou */
    if (!cire) peindre(16, pts(B, [-17, 70, 17, 70, 16, 76, 0, 90, -16, 76], [4, 4, 12, 26, 12]));
    /* ── la tête, les cheveux, la natte, et ce qu'elle porte au cou ── en volume : chaque chose passe devant ou derrière l'autre selon sa place */
    TETE(g, o);
    g.restore();
  }
  return portrait;
})();

/* les vues du banc : elle se tourne, le regard part en premier, elle cligne */
{
  const vie = (t, rot) => {
    const c = t % 7.4,
      cil = Math.abs(c - 3.35) < 0.07 || Math.abs(c - 6.1) < 0.07 ? 0 : 1,
      tour = Math.sin(t * 0.45) * 0.62,
      vers = Math.sin((t + 0.5) * 0.45) * 0.62;
    return {
      tete: cl(tour + rot[0], -0.85, 0.85),
      corps: cl(tour * 0.35 + rot[0] * 0.55, -0.9, 0.9),
      lever: cl(rot[1] * 0.6, -0.2, 0.4) + Math.sin(t * 0.7) * 0.02,
      yeux: cil,
      reg: cl((vers - tour) * 14, -3.6, 3.6),
    };
  };
  const mur = (g, w, h) => {
    g.fillStyle = '#222233';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#110022';
    for (let x = w * 0.06; x < w; x += w / 8) g.fillRect(x, 0, w * 0.004, h);
  };
  /* sa coiffure et le vent se règlent dans le tiroir ; les mèches gardent la mémoire de leur mouvement */
  const etat = {};
  const vue = (nom, plus) => ({
    nom,
    coiffe: 1,
    dessin: (g, t, w, h, rot) => {
      mur(g, w, h);
      PORTRAIT(g, {
        x: w / 2,
        y: h * 0.45,
        s: h / 215,
        ...vie(t, rot),
        coiffure: COIFFURE.cle,
        vent: COIFFURE.vent,
        t,
        etat,
        ...plus,
      });
    },
  });
  GESTES.unshift(vue('Doriane', {}), vue('Doriane en ciré', { tenue: 'cire', chapeau: 1 }));
}
