/* ═════════════ LE RENDU ═════════════ */
const HZ = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const T0 = {
  ciel: ['#0b1626', '#10203a', '#17304e', '#214264'],
  loin: '#0f1d33',
  pres: '#0a1424',
  roche: '#13233a',
  roche2: '#1c3350',
  roche3: '#0f1c30',
  arete: '#35557a',
  eau: '#0f4460',
  eau2: '#0c3850',
  vive: '#1d7f92',
  vive2: '#35aeb4',
  clair: '#8fe0cf',
  crete: '#5fc6cc',
  crete2: '#c4f3e6',
  bois: '#5a4a45',
  bois2: '#7d6757',
  bois3: '#3a3034',
  bois4: '#a98d6c',
  pierre: '#3b4a60',
  pierre2: '#566981',
  fer: '#0d1522',
  f1: '#fff3c4',
  f2: '#ffd24a',
  f3: '#ff9a3a',
};
const facette = (a, r) => {
  const n = 9,
    z = TAU / n;
  let u = (a + r * 0.031) % TAU;
  const k = (u / z) | 0;
  u -= k * z;
  const p = 1 + 0.1 * (HZ(k, 3) - 0.5),
    q = 1 + 0.1 * (HZ((k + 1) % n, 3) - 0.5),
    t = u / z,
    x = p * (1 - t) + q * t * Math.cos(z),
    y = q * t * Math.sin(z);
  return Math.hypot(x, y);
};
const PANS = [1, 0.93, 0.99, 0.9, 1.02, 0.95, 0.98, 0.91, 1.01, 0.94, 0.97, 0.92];
function Rendu(cv) {
  let g = cv.getContext('2d');
  G = g;
  const r = { cx: 0, cy: 0, vw: 280, vh: 175, sable: [] };
  let m,
    P,
    cam = [0, 0];
  const pan = (x, y, q) => {
    const p = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.2,
        k = q * PANS[(i * 5) % 12] * (1 + 0.02 * Math.sin(m.t * 11 + i));
      p.push(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    return p;
  };
  /* la lumière reste en polygones : beaucoup de facettes emboîtées, chacune à peine plus claire que la suivante. Pas égal en clarté, donc serrées près de la flamme, larges au loin. */
  const CHUTE = [
      [0, 1],
      [0.07, 0.86],
      [0.16, 0.64],
      [0.28, 0.42],
      [0.42, 0.25],
      [0.58, 0.13],
      [0.75, 0.05],
      [0.9, 0.012],
      [1, 0],
    ],
    PALIERS = 12,
    ANNEAUX = Array.from({ length: PALIERS }, (_, k) => {
      const v = (k + 0.35) / PALIERS;
      let i = 0;
      while (CHUTE[i + 1][1] > v) i++;
      const [a, p] = CHUTE[i],
        [b, q] = CHUTE[i + 1];
      return lp(a, b, (p - v) / (p - q));
    });
  const tracer = p => {
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
    g.fill();
  };
  /* la même chute, avec une queue plus longue : on ne voit pas où la clarté finit */
  const DOUCE = [
      [0, 1],
      [0.06, 0.86],
      [0.14, 0.63],
      [0.24, 0.42],
      [0.36, 0.26],
      [0.5, 0.145],
      [0.64, 0.072],
      [0.78, 0.029],
      [0.9, 0.007],
      [1, 0],
    ],
    QUEUE = 1.18;
  /* sans ombre, ce halo ne change jamais : on le dessine une fois par couleur, puis on le pose */
  let voile = null,
    HALOS = {},
    style = '';
  const patron = c => {
    /* sur la pierre et dans l'eau, la clarté a le même grain que dans l'air */ const z = [1, 8, 9].includes(r.halo)
        ? r.halo === 1
          ? 0
          : r.net
        : 1,
      k = z.toFixed(2);
    if (k !== style) {
      style = k;
      HALOS = {};
    }
    return (HALOS[c] ??= (() => {
      const N = 512,
        v = document.createElement('canvas');
      v.width = v.height = N;
      const h = v.getContext('2d');
      h.globalCompositeOperation = 'lighter';
      if (z < 1) {
        const q = h.createRadialGradient(N / 2, N / 2, 2, N / 2, N / 2, N / 2);
        for (const [u, w] of DOUCE) q.addColorStop(u, `rgba(${c},${(w * (1 - z)).toFixed(4)})`);
        h.fillStyle = q;
        h.fillRect(0, 0, N, N);
      }
      if (z > 0)
        for (let k = 0; k < PALIERS; k++) {
          const q = ((ANNEAUX[k] * N) / 2) * 0.94,
            n = 11;
          h.beginPath();
          for (let i = 0; i < n; i++) {
            const u = (i / n) * TAU + k * 0.37,
              r = q * (0.955 + 0.09 * HZ(i * 3 + k, 17));
            h.lineTo(N / 2 + Math.cos(u) * r, N / 2 + Math.sin(u) * r);
          }
          h.closePath();
          h.fillStyle = facetteDouce(h, N / 2, N / 2, q, c, z / PALIERS, z);
          h.fill();
        }
      return v;
    })());
  };
  /* une facette qui s'éteint vers son bord, tant qu'on ne la veut pas franche */
  const facetteDouce = (h, x, y, R, c, v, e) => {
    if (e > 0.97) return `rgba(${c},${v.toFixed(4)})`;
    const q = h.createRadialGradient(x, y, R * lp(0.35, 0.96, e), x, y, R * 1.06);
    q.addColorStop(0, `rgba(${c},${v.toFixed(4)})`);
    q.addColorStop(1, `rgba(${c},${(v * e * e).toFixed(4)})`);
    return q;
  };
  function nimbe(x, y, R, c, a) {
    if (a < 0.01 || !VU(x, R)) return;
    R /= 0.94;
    g.globalAlpha = Math.min(1, a);
    g.drawImage(patron(c), x - R, y - R, R * 2, R * 2);
    g.globalAlpha = 1;
  }
  /* le même, avec des ombres. La flamme n'est pas un point : d'une facette à l'autre on la regarde d'un peu à côté, et le bord des ombres s'adoucit */
  function halo(x, y, R, c, a, sauf) {
    if (a < 0.004) return;
    if (r.halo) {
      HALO[r.halo](x, y, R, c, a, sauf);
      return;
    }
    g.fillStyle = `rgba(${c},${((a / PALIERS) * 1.12).toFixed(4)})`;
    const V = [
      [-1.8, 0.6],
      [1.9, 0.4],
      [0, -2],
    ].map(([u, v]) => portee(x + u, y + v, R * 1.06, sauf));
    for (let k = 0; k < PALIERS; k++) {
      const q = ANNEAUX[k] * R,
        d = V[k % 3],
        p = [];
      for (let i = 0; i < RAYS; i++) {
        const u = (i / RAYS) * TAU,
          r = Math.min(d[i], q * facette(u + k * 0.37, k * 7));
        p.push(x + Math.cos(u) * r, y + Math.sin(u) * r);
      }
      tracer(p);
    }
  }
  /* d'autres façons de montrer la lumière. Toutes respectent les ombres. */
  const contour = (x, y, d, f) => {
      const p = [],
        n = d.length;
      for (let i = 0; i < n; i++) {
        const u = (i / n) * TAU,
          q = Math.min(d[i], f(u, i));
        p.push(x + Math.cos(u) * q, y + Math.sin(u) * q);
      }
      return p;
    },
    teinte = (c, a) => `rgba(${c},${Math.max(0, a).toFixed(4)})`;
  /* une flamme n'est pas un point. On regarde de six endroits de la flamme ce que chacun éclaire : là où tous voient, c'est plein jour ; là où un seul voit, c'est la pénombre. Elle s'élargit d'elle-même loin de ce qui fait l'ombre. */
  const FLAMME = [
      [-4.8, 0.6],
      [-1.6, -4.4],
      [1.6, 2.8],
      [4.8, -0.4],
      [-3.2, 3],
      [3.2, -3.4],
    ],
    voir = (x, y, R, s) =>
      FLAMME.map(([u, v]) => {
        if (m.dist(x + u, y + v) < 1) u = v = 0;
        return [x + u, y + v, portee(x + u, y + v, R, s)];
      });
  const HALO = [
    null,
    /* 1 fondu : aucun palier, la clarté s'éteint en douceur */ (x, y, R, c, a, s) => {
      R *= QUEUE;
      fonduDoux(voir(x, y, R, s), x, y, R, c, a);
    },
    /* 2 trois paliers francs : la lumière comme un papier découpé */ (x, y, R, c, a, s) => {
      const d = portee(x, y, R * 1.06, s);
      for (const [u, v, n] of [
        [0.8, 0.16, 9],
        [0.5, 0.22, 8],
        [0.25, 0.32, 7],
      ]) {
        g.fillStyle = teinte(c, a * v);
        tracer(
          contour(x, y, d, (w, i) => {
            const k = TAU / n,
              b = ((w + u * 3) % k) - k / 2;
            return (R * u * Math.cos(k / 2)) / Math.cos(b);
          }),
        );
      }
    },
    /* 3 vitres : la clarté sort par les quatre verres ; les quatre montants de la lanterne jettent chacun leur ombre, de plus en plus large */ (
      x,
      y,
      R,
      c,
      a,
      s,
    ) => {
      const d = portee(x, y, R * 1.06, s),
        b = 0.785 + Math.sin(m.t * 0.8 + x) * 0.05;
      g.fillStyle = teinte(c, (a / PALIERS) * 1.12);
      for (let k = 0; k < PALIERS; k++) {
        const q = ANNEAUX[k] * R,
          l = 0.055 + 0.012 * (k % 4);
        tracer(
          contour(x, y, d, w => {
            let e = (((w - b) % 1.5708) + 1.5708) % 1.5708;
            e = Math.min(e, 1.5708 - e);
            return q * facette(w + k * 0.37, k * 7) * (e < l ? 0.3 : 1);
          }),
        );
      }
    },
    /* 4 rayons : les facettes, et par-dessus de longs rayons à peine visibles qui tournent très lentement */ (
      x,
      y,
      R,
      c,
      a,
      s,
    ) => {
      const d = portee(x, y, R * 1.5, s);
      g.fillStyle = teinte(c, (a / PALIERS) * 0.9);
      for (let k = 0; k < PALIERS; k++) tracer(contour(x, y, d, u => ANNEAUX[k] * R * 0.92 * facette(u + k * 0.37, k * 7)));
      for (let i = 0; i < 9; i++) {
        const u = (i / 9) * TAU + HZ(i, 61) * 0.5 + m.t * 0.03 * (i % 2 ? 1 : -1),
          l = 0.05 + HZ(i, 62) * 0.07,
          q = R * (1 + HZ(i, 63) * 0.45),
          D = d[Math.round((((u / TAU) % 1) + 1) * RAYS) % RAYS],
          L = Math.min(q, D);
        for (const [k, v] of [
          [1, 0.045],
          [0.72, 0.05],
          [0.45, 0.06],
        ]) {
          g.fillStyle = teinte(c, a * v * (0.7 + 0.3 * Math.sin(m.t * 0.7 + i)));
          tracer([
            x,
            y,
            x + Math.cos(u - l) * L * k,
            y + Math.sin(u - l) * L * k,
            x + Math.cos(u + l) * L * k,
            y + Math.sin(u + l) * L * k,
          ]);
        }
      }
    },
    /* 5 vivant : les facettes respirent chacune à leur rythme, comme une flamme */ (x, y, R, c, a, s) => {
      const d = portee(x, y, R * 1.15, s);
      g.fillStyle = teinte(c, (a / PALIERS) * 1.12);
      for (let k = 0; k < PALIERS; k++) {
        const q = ANNEAUX[k] * R * (1 + 0.07 * Math.sin(m.t * (1.3 + k * 0.37) + k * 2) + 0.03 * Math.sin(m.t * (7 + k) + k));
        tracer(contour(x, y, d, u => q * facette(u + k * 0.37 + Math.sin(m.t * 0.35 + k) * 0.35, k * 7)));
      }
    },
    /* 6 brume : la lumière prend dans des nappes de brouillard couchées */ (x, y, R, c, a, s) => {
      const d = portee(x, y, R * 1.2, s);
      g.fillStyle = teinte(c, (a / PALIERS) * 0.62);
      for (let k = 0; k < PALIERS; k++) tracer(contour(x, y, d, u => ANNEAUX[k] * R * facette(u + k * 0.37, k * 7) * 0.92));
      g.save();
      g.beginPath();
      const p = contour(x, y, d, () => R * 1.05);
      g.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.closePath();
      g.clip();
      for (let i = 0; i < 9; i++) {
        const h = ((i + 0.5) / 9) * 2 - 1 + (HZ(i, 71) - 0.5) * 0.12,
          Y = y + h * R * 0.85,
          W = R * (0.35 + HZ(i, 72) * 0.55) * Math.sqrt(1 - h * h * 0.7),
          X = x + Math.sin(m.t * (0.12 + HZ(i, 73) * 0.2) + i * 2) * R * 0.35,
          e = 3 + HZ(i, 74) * 5;
        g.fillStyle = teinte(c, a * 0.12 * (1 - Math.abs(h) * 0.6));
        tracer([
          X - W,
          Y,
          X - W * 0.4,
          Y - e,
          X + W * 0.35,
          Y - e * 0.8,
          X + W,
          Y + e * 0.2,
          X + W * 0.3,
          Y + e,
          X - W * 0.5,
          Y + e * 0.8,
        ]);
      }
      g.restore();
    },
    /* 7 poussières : presque pas de halo ; ce sont les grains en suspension qui brillent */ (x, y, R, c, a, s) => {
      const d = portee(x, y, R * 1.06, s);
      g.fillStyle = teinte(c, (a / PALIERS) * 0.5);
      for (let k = 0; k < PALIERS; k++) tracer(contour(x, y, d, u => ANNEAUX[k] * R * facette(u + k * 0.37, k * 7)));
      for (let i = 0; i < 70; i++) {
        const u = HZ(i, 81) * TAU + m.t * 0.03 * (HZ(i, 82) - 0.5),
          q = Math.sqrt(HZ(i, 83)) * R * 0.95,
          X = x + Math.cos(u) * q + Math.sin(m.t * 0.5 + i) * 4,
          Y = y + Math.sin(u) * q + ((m.t * (2 + HZ(i, 84) * 4) + i * 7) % 16) - 8,
          D = Math.hypot(X - x, Y - y);
        if (D > d[Math.round((Math.atan2(Y - y, X - x) / TAU + 1) * RAYS) % RAYS]) continue;
        const e = (0.45 + HZ(i, 85) * 0.8) * (1 - (D / R) * 0.4);
        g.fillStyle = teinte(c, a * 1.25 * (1 - D / R) * (0.55 + 0.45 * Math.sin(m.t * 2 + i * 3)));
        tracer([X - e, Y, X, Y - e, X + e, Y, X, Y + e]);
      }
    },
    /* 8 paliers doux : les mêmes trois découpes, mais chacune s'éteint vers son bord. r.net dit combien il reste de clarté au bord : à 0 on ne voit plus que du fondu, à 1 ce sont les trois paliers francs. */ (
      x,
      y,
      R,
      c,
      a,
      s,
    ) => {
      const D = voir(x, y, R * 1.06, s),
        e = r.net;
      for (const [u, v, n] of [
        [0.94, 0.17, 9],
        [0.62, 0.24, 8],
        [0.32, 0.33, 7],
      ]) {
        const R1 = R * lp(u, u * 0.85, e),
          q = g.createRadialGradient(x, y, 1, x, y, R1);
        for (const t of [0, 0.2, 0.4, 0.6, 0.8, 0.92, 1])
          q.addColorStop(t, teinte(c, (a / D.length) * v * (e + (1 - e) * 1.5 * (1 - t * t * (3 - 2 * t)))));
        g.fillStyle = q;
        for (const [X, Y, d] of D)
          tracer(
            contour(X, Y, d, w => {
              const k = TAU / n,
                b = ((w + u * 3) % k) - k / 2;
              return (R1 * Math.cos(k / 2)) / Math.cos(b);
            }),
          );
      }
    },
    /* 9 facettes douces : les douze découpes des facettes, posées sur le fondu. La netteté dose l'un et l'autre : la clarté totale ne change pas. */ (
      x,
      y,
      R,
      c,
      a,
      s,
    ) => {
      const L = R * QUEUE,
        D = voir(x, y, L, s),
        e = r.net;
      if (e < 1) fonduDoux(D, x, y, L, c, a * (1 - e));
      if (e > 0)
        for (let k = 0; k < PALIERS; k++) {
          const R1 = ANNEAUX[k] * R,
            [X, Y, d] = D[k % D.length];
          g.fillStyle = facetteDouce(g, x, y, R1, c, (a / PALIERS) * 1.05 * e, e);
          tracer(contour(X, Y, d, u => R1 * facette(u + k * 0.37, k * 7)));
        }
    },
  ];
  const fonduDoux = (D, x, y, R, c, a) => {
    const q = g.createRadialGradient(x, y, 2, x, y, R);
    for (const [u, v] of DOUCE) q.addColorStop(u, teinte(c, (a / D.length) * v));
    g.fillStyle = q;
    for (const [X, Y, d] of D) tracer(contour(X, Y, d, () => R + 6));
  };
  r.halo = 9;
  r.net = 0.33;
  const RAYS = 96;
  let ancien = new Map(),
    neuf =
      new Map(); /* tant que rien ne bouge autour d'une flamme, ses ombres ne changent pas : on garde celles de l'image d'avant */
  function portee(x, y, R, sauf) {
    x = Math.round(x * 4) / 4;
    y = Math.round(y * 4) / 4;
    R = Math.ceil(R / 8) * 8;
    const pres = m.corps.filter(b => !b.lampe && !b.fantome && !b.bete && b !== sauf && Math.hypot(b.x - x, b.y - y) < R + b.R);
    let k = x + '|' + y + '|' + R;
    for (const b of pres) k += '|' + Math.round(b.x * 5) + ',' + Math.round(b.y * 5) + ',' + Math.round(b.a * 40);
    let p = neuf.get(k) || ancien.get(k);
    if (!p) p = ombrer(x, y, R, pres);
    neuf.set(k, p);
    return p;
  }
  function ombrer(x, y, R, pres) {
    const p = [];
    for (let i = 0; i < RAYS; i++) {
      const a = (i / RAYS) * TAU,
        k = Math.cos(a),
        s = Math.sin(a);
      let d = 5;
      for (; d < R;) {
        const u = x + k * d,
          v = y + s * d,
          l = m.dist(u, v);
        if (l < -5 || pres.some(b => m.contient(b, u, v, -3))) break;
        d += pres.length ? 3 : Math.max(2.5, Math.min(12, l + 4));
      }
      p.push(Math.min(d, R));
    }
    return p;
  }
  /* ── la clarté d'une flamme, gardée ── ses ombres sont longues à découper. Tant que rien ne bouge autour d'elle, on repose la même image ; elle peut trembler et se balancer un peu, c'est l'image qui suit.
     Quand une chose bouge dans sa lumière, l'image est refaite : une flamme par image seulement, chacune à son tour. Quand c'est la flamme elle-même qui bouge, tout de suite.
     q : la finesse de la toile où on la pose ; tremble : de combien elle grandit, à cet instant */
  const clartes = new WeakMap();
  let refaites = 0;
  function clarteGardee(f, [R, c], a, q, tremble) {
    const L = R * QUEUE + 8,
      toile = [c, a, r.halo, r.net, q, m.sc.rocs.length].join('|'),
      choses = m.corps
        .filter(b => !b.lampe && !b.fantome && !b.bete && b !== f.sauf && Math.hypot(b.x - f.x, b.y - f.y) < L + b.R)
        .map(b => `${Math.round(b.x)},${Math.round(b.y)},${Math.round(b.a * 20)}`)
        .join('|');
    let v = clartes.get(f.o);
    const neuve = !v || v.m !== m || v.toile !== toile || Math.hypot(v.x - f.x, v.y - f.y) > 1;
    if (neuve || (v.choses !== choses && !refaites)) {
      if (!neuve) refaites = 1;
      const image = v?.image ?? document.createElement('canvas'),
        cote = Math.ceil(2 * L * q),
        h = image.getContext('2d');
      if (image.width !== cote) image.width = image.height = cote;
      h.setTransform(1, 0, 0, 1, 0, 0);
      h.globalCompositeOperation = 'source-over';
      h.clearRect(0, 0, cote, cote);
      h.setTransform(q, 0, 0, q, cote / 2 - f.x * q, cote / 2 - f.y * q);
      h.globalCompositeOperation = 'screen';
      const avant = g;
      g = h;
      halo(f.x, f.y, R, c, a, f.sauf);
      g = avant;
      clartes.set(f.o, (v = { m, image, toile, choses, x: f.x, y: f.y, cote: cote / q }));
    }
    const l = v.cote * tremble;
    g.globalAlpha = f.k;
    g.drawImage(v.image, f.x - l / 2, f.y - l / 2, l, l);
    g.globalAlpha = 1;
  }
  const chemin = (L, g1 = g) => {
    g1.beginPath();
    for (const l of L) {
      l.forEach((q, i) => (i ? g1.lineTo(q[0], q[1]) : g1.moveTo(q[0], q[1])));
      g1.closePath();
    }
  };
  /* ce qui est dans l'eau prend sa couleur, exactement sur sa silhouette : on le dessine à part, on le teinte là où l'eau le couvre, on le pose */
  const LM = 104,
    HM = 92;
  let bain = null;
  function mouiller(L, x, y, teinte, fn) {
    const T = g.getTransform(),
      k = Math.hypot(T.a, T.b),
      W = Math.ceil(LM * k),
      Q = Math.ceil(HM * k),
      dx = Math.round((x - LM / 2) * k + T.e),
      dy = Math.round((y - HM * 0.7) * k + T.f);
    bain ??= document.createElement('canvas');
    if (bain.width < W || bain.height < Q) {
      bain.width = W;
      bain.height = Q;
    }
    const c = bain.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, bain.width, bain.height);
    c.setTransform(k, 0, 0, k, T.e - dx, T.f - dy);
    G = c;
    fn();
    G = g;
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = 0.46;
    c.fillStyle = teinte;
    chemin(L, c);
    c.fill();
    c.globalAlpha = 1;
    g.save();
    /* posé au point près ; dans une image penchée, il tourne avec elle */
    if (T.b) {
      g.scale(1 / k, 1 / k);
      g.translate(-T.e, -T.f);
    } else g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(bain, 0, 0, W, Q, dx, dy, W, Q);
    g.restore();
  }
  /* toutes les lumières du tableau, d'où qu'elles viennent. Chacune dit jusqu'où elle éclaire (D) et de quelles teintes elle touche l'air, la roche, l'eau et son liseré. */
  let feux = [];
  const SORTE = {
    lampe: {
      D: 80,
      air: [104, '255,190,104', 0.74],
      roche: [74, '236,170,100', 0.46],
      eau: [
        [86, '74,206,200', 0.92],
        [34, '190,246,224', 0.42],
      ],
      bord: [66, 1],
      teinte: '255,196,112',
    },
    torche: {
      D: 60,
      air: [78, '255,164,82', 0.62],
      roche: [54, '226,158,88', 0.4],
      eau: [[64, '52,160,170', 0.6]],
      bord: [56, 0.8],
      teinte: '255,170,90',
    },
    lune: {
      D: 56,
      air: [46, '104,168,204', 0.5],
      roche: [44, '176,214,234', 0.55],
      eau: [[62, '86,196,214', 0.7]],
      bord: [60, 0.9],
      teinte: '176,220,240',
    },
    grande: {
      D: 130,
      air: [170, '150,214,236', 0.8],
      roche: [120, '160,206,226', 0.5],
      eau: [
        [120, '74,206,214', 0.95],
        [50, '214,250,246', 0.6],
      ],
      bord: [120, 1],
      teinte: '196,232,244',
    },
    froid: {
      D: 60,
      air: [64, '96,150,226', 0.6],
      roche: [54, '130,176,232', 0.45],
      eau: [[56, '110,186,236', 0.6]],
      bord: [54, 0.8],
      teinte: '150,196,240',
    },
    reflet: {
      D: 56,
      air: [46, '222,196,120', 0.5],
      roche: [44, '230,214,160', 0.55],
      eau: [[62, '86,196,214', 0.7]],
      bord: [60, 0.9],
      teinte: '240,214,150',
    },
  };
  const allumer = () => {
    const l = m.lampe;
    feux = [];
    ancien = neuf;
    neuf = new Map();
    const f = (s, o, k, plus) => {
      if (k > 0.03 && VU(o.x, 110)) feux.push({ s, o, ...SORTE[s], x: o.x, y: o.y, k, ...plus });
    };
    f('lampe', l, l.lum, { sauf: l.sur });
    for (const q of m.fanaux) f('lampe', q, q.lum);
    for (const q of m.grandes) f('grande', q, q.k);
    for (const q of m.froids) f('froid', q, q.k);
    for (const t of m.torches) if (t.feu) f('torche', t, 1);
    for (const q of m.flammes) if (q.tete) f('torche', q, 0.75);
    for (const e of m.eclats) if (e.boum && e.t < 0.5) f('lampe', e, 1 - e.t * 2);
    for (const t of m.posees) f(t.lune ? 'lune' : 'reflet', t, Math.min(1, t.w));
  };
  /* de 0 à 1 : ce qui arrive de clarté en ce point, de la lumière la plus forte */
  const clair = (x, y, p = 1) => {
    let z = 0;
    for (const f of feux) z = Math.max(z, f.k * (1 - Math.hypot(x - f.x, y - f.y) / (f.D * p)));
    return z;
  };
  const VU = (x, e = 30) => x > cam[0] - e && x < cam[0] + r.vw + e;
  function fond() {
    const c = T0.ciel,
      [X, Y] = cam,
      w = r.vw,
      h = r.vh;
    rect(c[0], 0, 0, w, h);
    const B = (col, y, f, am) => {
      const p = [-10, h + 5, -10, y];
      for (let x = -10; x <= w + 40; x += 34)
        p.push(x, y + Math.sin((x + X * f) * 0.021 + y) * am + Math.sin((x + X * f) * 0.047) * am * 0.5);
      p.push(w + 20, h + 5);
      poly(col, p);
    };
    B(c[1], h * 0.2 - Y * 0.05, 0.05, 6);
    B(c[2], h * 0.38 - Y * 0.07, 0.08, 6);
    B(c[3], h * 0.5 - Y * 0.09, 0.1, 4);
    for (let i = 0; i < 30; i++) {
      const x = (HZ(i, 1) * w * 1.2 - X * 0.02 + w * 2) % (w * 1.2),
        y = HZ(i, 2) * h * 0.32,
        s = 0.45 + HZ(i, 3) * 0.5;
      poly('#8fb0cf', [x - s, y, x, y - s, x + s, y, x, y + s], 0.35 + 0.3 * Math.sin(m.t * 1.3 + i));
    }
    /* là où sa lumière compte, elle est là d'où partent ses rayons */
    const [lx, ly] = m.clair ? [m.clair.lune[0] - X, m.clair.lune[1] - Y] : [w * 0.8 - X * 0.02, h * 0.12];
    const lu = Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * TAU + 0.2,
        q = 11 * (0.99 + HZ(i, 40) * 0.02);
      return [lx + Math.cos(a) * q, ly + Math.sin(a) * q];
    });
    poly('#d9e6ee', lu.flat());
    {
      const C = [];
      for (let i = 0; i <= 8; i++) {
        const a = (lp(9, 2, i / 8) * TAU) / 22 + 0.2,
          q = 11 * (1 - 0.3 * Math.sin((i / 8) * Math.PI));
        C.push(lx + Math.cos(a) * q, ly + Math.sin(a) * q);
      }
      poly('#b7c7d6', [...lu.slice(2, 10).flat(), ...C]);
    }
    for (const [u, v, q] of [
      [-3, -3, 2.2],
      [4, -1, 1.5],
      [-1, 3, 1.3],
    ])
      disc('#c3d1dd', lx + u, ly + v, q, q * 0.86, 12);
    const mt = (col, f, y, am, n) => {
      const p = [-20, h + 5];
      for (let i = -1; i < n + 2; i++) {
        const k = i + Math.floor((X * f) / (w / n)),
          x = k * (w / n) - X * f;
        p.push(x, y - HZ(k, n) * am);
      }
      p.push(w + 60, h + 5);
      poly(col, p);
    };
    mt(T0.loin, 0.18, h * 0.66 - Y * 0.15, h * 0.24, 9);
    mt(T0.pres, 0.34, h * 0.86 - Y * 0.3, h * 0.16, 6);
  }
  /* la clarté d'une lumière, du plein jour à rien. Un seul dégradé par lumière et par portée : ce qui change d'une chose à l'autre, c'est de combien on le pose (globalAlpha). */
  const fondu = (f, R) => {
    const fait = (f.fondus ??= {})[R];
    if (fait) return fait;
    const q = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, R);
    for (const [u, v] of [
      [0, 1],
      [0.3, 0.62],
      [0.6, 0.25],
      [0.85, 0.05],
      [1, 0],
    ])
      q.addColorStop(u, `rgba(${f.teinte},${v})`);
    return (f.fondus[R] = q);
  };
  const MAT = { sable: ['#6d6048', '#8d7c58'], vase: ['#33302c', '#4a4438'], algue: ['#1f4a3a', '#2f6b4c'] };
  function roches() {
    const l = m.lampe;
    const RO = m.sc.rocs.filter(p => !p.fer);
    for (const p of RO) poly(T0.roche, p);
    g.save();
    g.beginPath();
    for (const p of RO) {
      for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]);
      g.closePath();
    }
    g.clip();
    const i0 = Math.floor(cam[0] / 9) - 3,
      i1 = i0 + Math.ceil(r.vw / 9) + 5;
    for (let i = i0; i < i1; i++)
      for (const k of [0, 1]) {
        const x = i * 9 + HZ(i, 5 + k) * 14,
          y = 30 + HZ(i, 6 + k) * 175,
          w = 10 + HZ(i, 7 + k) * 22,
          h = 6 + HZ(i, 8 + k) * 14;
        poly(
          (i + k) % 3 ? T0.roche2 : T0.roche3,
          [x, y, x + w * 0.5, y - h * 0.4, x + w, y + h * 0.2, x + w * 0.7, y + h, x + w * 0.15, y + h * 0.7],
          0.5,
        );
      }
    for (const f of feux) nimbe(f.x, f.y, f.roche[0], f.roche[1], f.roche[2] * f.k);
    g.restore();
    const fil = new Path2D();
    // le dessus : l'arête, puis la matière
    for (const p of RO)
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length,
          x = p[i],
          y = p[i + 1],
          u = p[j],
          v = p[j + 1];
        if (!(u > x) || u - x < 2 || Math.abs(v - y) > (u - x) * 1.7 || y > 236 || u < cam[0] - 20 || x > cam[0] + r.vw + 20)
          continue;
        const f = q => y + ((v - y) * (q - x)) / (u - x);
        const n = Math.max(1, Math.round((u - x) / 12));
        for (let k = 0; k < n; k++) {
          const a = lp(x, u, k / n),
            b = lp(x, u, (k + 1) / n),
            ma = m.matiere((a + b) / 2, 0),
            C = MAT[ma];
          if (C) {
            const h = ma === 'vase' ? 5 : 3.5;
            poly(C[0], [
              a - 0.2,
              f(a) - 0.8,
              b + 0.2,
              f(b) - 0.8,
              b + 0.2,
              f(b) + h,
              (a + b) / 2,
              f((a + b) / 2) + h + 2,
              a - 0.2,
              f(a) + h,
            ]);
            poly(C[1], [a - 0.2, f(a) - 0.8, b + 0.2, f(b) - 0.8, b + 0.2, f(b) + 0.7, a - 0.2, f(a) + 0.7]);
          } else poly(T0.arete, [a - 0.1, f(a) - 0.3, b + 0.1, f(b) - 0.3, b + 0.1, f(b) + 1.5, a - 0.1, f(a) + 1.5]);
          fil.moveTo(a - 0.1, f(a) - 0.5);
          fil.lineTo(b + 0.1, f(b) - 0.5);
          fil.lineTo(b + 0.1, f(b) + 1.1);
          fil.lineTo(a - 0.1, f(a) + 1.1);
          fil.closePath();
          if (ma === 'algue')
            for (let q = 0; q < 2; q++) {
              const X = lp(a, b, 0.2 + q * 0.5 + HZ(k, q) * 0.2),
                w = Math.sin(m.t * 1.6 + X * 0.3) * 1.2 + m.brise(X, f(X) - 3) * 0.12,
                h = 3 + HZ(k, q + 4) * 4,
                Y = f(X);
              poly(C[q], [X - 1.4, Y + 0.5, X + 1.4, Y + 0.5, X + w + 0.5, Y - h, X + w - 0.3, Y - h]);
            }
          if (ma === 'vase' && HZ(k, i) > 0.55) {
            const X = lp(a, b, 0.5),
              b0 = (m.t * 0.5 + HZ(k, 9)) % 1;
            disc(C[1], X, f(X) - 0.6, 1.8 * b0, 1.1 * b0, 6);
          }
          if (ma === 'sable' && k % 2) poly(C[0], [a + 2, f(a + 2) - 0.4, a + 6, f(a + 6) - 1, a + 9, f(a + 9) - 0.4]);
        }
      }
    /* l'arête prend la lumière d'un trait continu, qui s'éteint avec la distance */ for (const f of feux) {
      g.globalAlpha = 0.72 * f.k;
      g.fillStyle = fondu(f, f.D * 0.9);
      g.fill(fil);
      g.globalAlpha = 1;
    }
    for (const q of r.sable) {
      const a = 1 - q.t / 7;
      poly('#4d4433', [q.x - 2, q.y - 0.5, q.x + 2.2, q.y - 0.6, q.x + 1.5, q.y + 0.7, q.x - 1.5, q.y + 0.7], a * 0.8);
    }
  }
  /* toute l'eau a un seul contour : on trace le liseré autour de chaque nappe et de chaque goutte, puis on remplit par-dessus. Là où deux eaux se touchent, il disparaît ; partout où l'eau touche l'air, il reste. */
  const LISERE = 1.5;
  function eau(L0) {
    filets(L0.filets || []);
    if (L0.length) nappesEtGouttes(L0);
    /* ce qui mouille une chose : un reflet au ras d'elle */
    for (const p of L0.films || []) {
      const [x, y] = p[1];
      poly(clair(x, y) > 0.3 ? T0.crete2 : T0.vive2, p.flat(), 0.8);
    }
  }
  /* un peu d'eau qui tombe : le même trait que la pluie, plus long et plus large. Serrés, ils font un voile, où quelques-uns brillent. */
  function filets(L) {
    const voiles = new Map();
    for (const [q, f] of L) {
      if (!VU(q.x, 10)) continue;
      const v = Math.hypot(q.vx, q.vy),
        [a, b] = [q.vx / v, q.vy / v],
        z = clair(q.x, q.y) > 0.15 ? 1 : 0,
        trait = (c, al, w, l) => {
          const cle = c + Math.round(al * f * 5) / 5;
          if (!voiles.has(cle)) voiles.set(cle, { c, al: Math.round(al * f * 5) / 5, L: [] });
          voiles.get(cle).L.push([
            [q.x - b * w, q.y + a * w],
            [q.x + a * w * 3, q.y + b * w * 3],
            [q.x + b * w, q.y - a * w],
            [q.x - a * l, q.y - b * l],
          ]);
        },
        w = 0.35 + 0.4 * Math.sqrt(q.a),
        l = v * 0.11;
      trait(z ? '#b9d3e0' : '#7f9dbd', 0.4, w, l);
      if ((q.n * 7) % 11 < 4) trait(z ? '#e6f3f2' : '#a9c4dc', 0.8, w * 0.36, l * 1.3);
    }
    for (const { c, al, L } of voiles.values()) {
      if (!al) continue;
      g.globalAlpha = al;
      g.fillStyle = c;
      chemin(L);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  function nappesEtGouttes(L0) {
    /* une gouttelette est claire et sans contour ; en grossissant, elle prend peu à peu le liseré du reste de l'eau */
    const corps = c => (c.goutte ? cl((c.length - 14) / 12, 0, 1) : 1),
      L = L0.filter(c => corps(c) > 0),
      G1 = L0.filter(c => corps(c) < 1);
    /* seulement là où l'eau touche l'air : le dessus des nappes, et tout le tour d'une goutte */ g.lineJoin = 'round';
    g.strokeStyle = g.fillStyle = T0.crete;
    const tours = [0.25, 0.5, 0.75, 1].map(k => ({ k, p: new Path2D() })),
      cerner = () => {
        for (const { k, p } of tours) {
          g.lineWidth = LISERE * 2 * k;
          g.stroke(p);
        }
      },
      ruban = new Path2D();
    for (const l of L)
      if (!l.haut) {
        const { p: tour } = tours[Math.min(3, Math.floor(corps(l) * 4))];
        l.forEach((p, i) => (i ? tour.lineTo(p[0], p[1]) : tour.moveTo(p[0], p[1])));
        tour.closePath();
      }
    /* le trait d'une nappe : un ruban, aussi mince que l'eau est mince. Un film sur la pierre ne fait qu'un reflet. */
    for (const l of L) {
      if (!l.haut) continue;
      let c = [];
      const poser = () => {
        const n = c.length;
        if (n > 1) {
          const h = [],
            b = [];
          for (let i = 0; i < n; i++) {
            const p = c[Math.max(0, i - 1)],
              q = c[Math.min(n - 1, i + 1)],
              D = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
              w = LISERE * cl((c[i][3] - 0.4) / 3, 0.16, 1),
              u = ((q[1] - p[1]) / D) * w,
              v = (-(q[0] - p[0]) / D) * w;
            h.push([c[i][0] + u, c[i][1] + v]);
            b.push([c[i][0] - u, c[i][1] - v]);
          }
          [...h, ...b.reverse()].forEach((p, i) => (i ? ruban.lineTo(p[0], p[1]) : ruban.moveTo(p[0], p[1])));
          ruban.closePath();
        }
        c = [];
      };
      for (let i = 0; i < l.haut; i++) {
        if (l[i][2]) poser();
        c.push(l[i]);
      }
      poser();
    }
    cerner();
    g.fill(ruban);
    const eclat = (x, y, R, a) => {
      const q = g.createRadialGradient(x, y, 0, x, y, R);
      q.addColorStop(0, `rgba(196,243,224,${a})`);
      q.addColorStop(0.45, `rgba(196,243,224,${a * 0.7})`);
      q.addColorStop(1, 'rgba(196,243,224,0)');
      g.strokeStyle = g.fillStyle = q;
      cerner();
      g.fill(ruban);
    };
    for (const f of feux) eclat(f.x, f.y, f.bord[0], f.bord[1] * f.k);
    /* une flaque laisse voir la pierre ; plus il y a d'eau, moins on voit au travers */
    const mince = l => (l.haut ? cl((Math.max(...l.slice(0, l.haut).map(p => p[3])) - 0.8) / 3, 0.25, 1) : 1),
      flaques = L.filter(l => mince(l) < 1);
    g.fillStyle = T0.eau;
    for (const l of flaques) {
      g.globalAlpha = mince(l);
      chemin([l]);
      g.fill();
    }
    g.globalAlpha = 1;
    chemin(L.filter(l => !flaques.includes(l)));
    g.fill();
    g.save();
    g.clip();
    /* des reflets, là où il y a de l'eau */
    const [ga, ha, dr, ba] = L.flat().reduce(
        (c, p) => [Math.min(c[0], p[0]), Math.min(c[1], p[1]), Math.max(c[2], p[0]), Math.max(c[3], p[1])],
        [cam[0] + r.vw, Infinity, cam[0], -Infinity],
      ),
      vagues = ha < 194 && ba > 126,
      X0 = Math.floor(Math.max(ga, cam[0]) / 26) - 2,
      X1 = vagues ? Math.ceil(Math.min(dr, cam[0] + r.vw) / 26) + 1 : X0;
    for (let i = X0; i < X1; i++) {
      const x = i * 26 + Math.sin(m.t * 0.2 + i) * 9,
        y = 135 + HZ(i, 9) * 58,
        w = 16 + HZ(i, 4) * 26;
      poly(T0.eau2, [x, y, x + w * 0.4, y - 2, x + w, y + 1, x + w * 0.6, y + 3.5], 0.8);
    }
    for (const f of feux) for (const [R, c, a] of f.eau) nimbe(f.x, f.y, R, c, a * f.k);
    for (let i = X0; i < X1; i++)
      for (const q of [0, 1]) {
        const x = i * 26 + ((q * 13 + m.t * (5 + HZ(i, q) * 6)) % 26),
          y = 128 + HZ(i, 12 + q) * 62,
          z = clair(x, y);
        poly(z > 0.3 ? T0.crete : T0.vive, [x, y, x + 5, y - 0.5, x + 9, y + 0.2, x + 4.5, y + 0.8], 0.5);
      }
    for (const l of feux) {
      const k = l.k;
      if (l.s !== 'lampe') continue;
      let y = l.y + 8;
      while (y < 196 && !m.dedans(l.x, y)) y += 2;
      if (y < 192 && y - l.y < 90)
        for (let i = 0; i < 8; i++) {
          const w = (7 - i * 0.7) * (0.7 + 0.3 * Math.sin(m.t * 5.3 + i * 2.1)) * (1.2 - (y - l.y) / 110),
            x = l.x + Math.sin(m.t * 2.7 + i * 1.7) * (1 + i * 0.5),
            v = y + 4 + i * 4.4;
          poly(i % 3 === 2 ? T0.crete2 : T0.f2, [x - w, v, x - w * 0.2, v - 0.9, x + w, v + 0.1, x + w * 0.3, v + 1.2], 0.8 * k);
        }
    }
    g.restore();
    /* les gouttelettes : claires, un éclat en haut, pas de contour */
    for (const c of G1) {
      let x = 0,
        y = 0;
      for (const p of c) {
        x += p[0];
        y += p[1];
      }
      x /= c.length;
      y /= c.length;
      const z = clair(x, y),
        k = 1 - corps(c);
      poly(z > 0.35 ? T0.crete : T0.vive2, c.map(p => [lp(x, p[0], 0.92), lp(y, p[1], 0.92)]).flat(), k);
      poly(T0.crete2, c.map(p => [lp(x - 0.7, p[0], 0.36), lp(y - 0.8, p[1], 0.36)]).flat(), 0.8 * k);
    }
    /* dans une chute, un reflet */
    for (const c of L)
      if (c.goutte && c.length < 34) {
        let x = 0,
          y = 0;
        for (const p of c) {
          x += p[0];
          y += p[1];
        }
        x /= c.length;
        y /= c.length;
        poly(T0.vive, c.map(p => [lp(x - 0.4, p[0], 0.55), lp(y - 0.6, p[1], 0.55)]).flat(), 0.55);
      }
  }
  /* un ballon : la peau suit l'eau qui ballotte ; posé il s'étale, pendu il s'allonge */
  function ballon(b) {
    if (!VU(b.x, b.r + 12)) return;
    const R = b.r,
      n = 16;
    let hy = 0,
      at0 = null;
    for (const c of m.cordes)
      c.att.forEach((a, i) => {
        if (a?.b === b) at0 = m.ancre(a, c, i);
      });
    const bas = !at0 && !b.sub && !b.fantome && m.sonde(b.x, b.y, b.x, b.y + R + 2, b) ? 1 : 0;
    b.pl = lp(b.pl || 0, at0 ? -1 : bas, 0.12);
    const e = b.on || 0,
      p = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        c = Math.cos(a),
        s = Math.sin(a);
      let r0 = R * (1 + e * Math.cos(2 * (a - (b.oa || 0))) + 0.022 * Math.sin(3 * a + m.t * 4 + b.x * 0.1));
      let x = c * r0,
        y = s * r0;
      if (b.pl > 0) {
        x *= 1 + 0.09 * b.pl;
        y = y > R * 0.86 ? R * 0.86 + (y - R * 0.86) * 0.4 : y * (1 - 0.05 * b.pl) + 0.6 * b.pl;
      } else {
        y = y * (1 - 0.09 * b.pl) + (y > 0 ? 0 : y * -0.1 * b.pl);
        x *= 1 + 0.06 * b.pl * (s < 0 ? 1.6 : -0.4);
      }
      p.push([b.x + x, b.y + y]);
    }
    const Q = p.flat(),
      lit = clair(b.x, b.y, 0.9);
    g.lineJoin = 'round';
    g.lineWidth = 2.2;
    g.strokeStyle = '#c8563f';
    g.beginPath();
    p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
    g.closePath();
    g.stroke();
    poly('#14566f', Q);
    poly('#0f4460', p.map(([x, y]) => [lp(b.x + R * 0.1, x, 0.86), lp(b.y + R * 0.3, y, 0.72)]).flat(), 0.8);
    poly('#2b8da2', p.map(([x, y]) => [lp(b.x - R * 0.36, x, 0.42), lp(b.y - R * 0.42, y, 0.34)]).flat(), 0.75);
    poly(
      '#c4f3e0',
      [
        b.x - R * 0.62,
        b.y - R * 0.36,
        b.x - R * 0.4,
        b.y - R * 0.66,
        b.x - R * 0.26,
        b.y - R * 0.62,
        b.x - R * 0.5,
        b.y - R * 0.3,
      ],
      0.85,
    );
    if (lit > 0.04) poly(T0.vive2, Q, lit * 0.55);
    /* le nœud */ const [nx, ny] = at0 || [b.x + Math.sin(b.a) * R * 1.04, b.y - Math.cos(b.a) * R * 1.04],
      dx = nx - b.x,
      dy = ny - b.y,
      q = Math.hypot(dx, dy) || 1,
      u = dx / q,
      v = dy / q,
      X = b.x + u * R * (at0 ? 1.06 : 0.98),
      Y = b.y + v * R * (at0 ? 1.06 : 0.98);
    poly('#c8563f', [
      X - v * 2.6,
      Y + u * 2.6,
      X + u * 2.6 - v * 1.1,
      Y + v * 2.6 + u * 1.1,
      X + u * 4.4 - v * 2.2,
      Y + v * 4.4 + u * 2.2,
      X + u * 4.4 + v * 2.2,
      Y + v * 4.4 - u * 2.2,
      X + u * 2.6 + v * 1.1,
      Y + v * 2.6 - u * 1.1,
      X + v * 2.6,
      Y - u * 2.6,
    ]);
    noyer(b);
  }
  /* les cuves, les tuyaux, les vannes */
  const TOLE = '#2a3444',
    TOLE2 = '#43536a',
    TOLE3 = '#1a2230',
    roue = (x, y, a, R = 5) => {
      for (let i = 0; i < 4; i++)
        limb('#8c3a2e', x, y, 0.8, x + Math.cos(a + (i * TAU) / 4) * R, y + Math.sin(a + (i * TAU) / 4) * R, 0.8);
      g.lineWidth = 1.7;
      g.strokeStyle = '#c8563f';
      g.beginPath();
      for (let i = 0; i < 9; i++) {
        const u = a + (i / 9) * TAU;
        i ? g.lineTo(x + Math.cos(u) * R, y + Math.sin(u) * R) : g.moveTo(x + Math.cos(u) * R, y + Math.sin(u) * R);
      }
      g.closePath();
      g.stroke();
      disc(TOLE2, x, y, 1.5, 1.5, 6);
    };
  function reserves() {
    for (const p of m.sc.rocs)
      if (p.fer) {
        poly(TOLE, p);
        for (let i = 0; i < p.length; i += 2) {
          const j = (i + 2) % p.length;
          limb(p[j] > p[i] ? TOLE2 : TOLE3, p[i], p[i + 1], 0.7, p[j], p[j + 1], 0.7);
        }
        for (const [x, y] of p.rivets || []) disc('#6c7c92', x, y, 0.9, 0.9, 6);
      }
    for (const r of m.robinets) {
      const T = r.tuyau;
      for (let i = 0; i + 3 < T.length; i += 2)
        limb(TOLE3, T[i], T[i + 1], r.l * 0.75 + 0.8, T[i + 2], T[i + 3], r.l * 0.75 + 0.8);
      for (let i = 0; i + 3 < T.length; i += 2)
        limb(TOLE2, T[i] - 0.9, T[i + 1] - 0.9, r.l * 0.35, T[i + 2] - 0.9, T[i + 3] - 0.9, r.l * 0.35);
      rect(TOLE2, r.x - r.l * 0.9, r.y - 3.5, r.l * 1.8, 3);
      roue(...r.prise, r.tour(), 5.5);
    }
    /* un levier : son câble, une embase boulonnée, un secteur, et le bras avec sa boule rouge */
    for (const l of m.leviers) {
      const { x, y } = l,
        [u, v] = l.boule();
      for (const c of [l.cable || []].flat(l.cable?.[0]?.length ? 1 : 0))
        for (let i = 0; i + 3 < c.length; i += 2) limb(TOLE3, c[i], c[i + 1], 0.8, c[i + 2], c[i + 3], 0.8);
      poly(TOLE3, [x - 8, y, x + 8, y, x + 6, y - 3, x - 6, y - 3]);
      rect(TOLE2, x - 6, y - 3, 12, 0.8);
      const S = [];
      for (let i = 0; i <= 8; i++) S.push(x + Math.sin(lp(-0.85, 0.85, i / 8)) * 8, y - 3 - Math.cos(lp(-0.85, 0.85, i / 8)) * 8);
      poly(TOLE, [...S, x + 3, y - 3, x - 3, y - 3]);
      limb('#8f9bb0', x, y - 3, 1.3, u, v, 0.9);
      limb('#c4cedd', x - 0.4, y - 4, 0.4, u - 0.3, v, 0.3);
      disc(TOLE2, x, y - 3, 2, 2, 8);
      disc('#8c3a2e', u, v, 2.7, 2.7, 10);
      disc('#d9634a', u - 0.5, v - 0.6, 1.8, 1.8, 10);
    }
    for (const v of m.vantaux) {
      if (v.dessin) {
        v.dessin(G, v);
        continue;
      }
      const h = v.h;
      for (const s of [-1, 1]) rect(TOLE3, v.x + s * 4 - 1, v.y0 - h + 6, 2, h * 2 - 6);
      rect(TOLE2, v.x - 6, v.y0 - h + 4, 12, 3);
      const e = ease(v.k),
        y = v.b.y - h / 2;
      if (v.barreaux) {
        /* une herse, vue par la tranche : ses traverses, les têtes de ses barreaux, et leurs pointes */
        rect(TOLE2, v.x - 0.8, y, 1.6, h - 2);
        rect('#8f9bb0', v.x - 0.8, y, 0.5, h - 2);
        for (let k = y + 3; k < y + h - 4; k += 8) rect(TOLE, v.x - 2.6, k, 5.2, 1.8);
        poly(TOLE, [v.x - 1.8, y + h - 4, v.x + 1.8, y + h - 4, v.x, y + h]);
        limb('#8f9bb0', v.x, v.y0 - h + 6, 0.5, v.x, y, 0.5);
        continue;
      }
      poly(TOLE, [v.x - 2.5, y, v.x + 2.5, y, v.x + 2.5, y + h, v.x - 2.5, y + h]);
      rect(TOLE2, v.x - 2.5, y, 1.2, h);
      for (let k = y + 6; k < y + h - 3; k += 12) disc('#6c7c92', v.x + 0.6, k, 0.8, 0.8, 6);
      limb('#8f9bb0', v.x, v.y0 - h + 6, 0.5, v.x, y, 0.5);
      if (v.prise) {
        limb(TOLE3, v.prise[0], v.prise[1], 1, v.x, v.prise[1], 1);
        roue(...v.prise, v.tour(), 5.5);
      }
    }
  }
  /* d'où à où va une forme, à cette hauteur */
  const largeur = (P, y) => {
    let a = 1e9,
      b = -1e9;
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length];
      if (p[1] <= y === q[1] <= y) return;
      const x = lp(p[0], q[0], (y - p[1]) / (q[1] - p[1]));
      a = Math.min(a, x);
      b = Math.max(b, x);
    });
    return a < b ? [a, b] : [P[0][0], P[0][0]];
  };
  /* un sablier : son pied, ses deux montants, le verre, l'eau à plat dans chaque ampoule, le filet qui passe le col, et un flotteur qui dit la hauteur */
  function sablier(s) {
    const P = (...L) => L.flatMap(([u, v]) => s.en(u, v)),
      { w, h, bouche: b } = s,
      bois = [T0.bois2, T0.bois, T0.bois4];
    const c = s.cable || [];
    for (let i = 0; i + 3 < c.length; i += 2) limb(TOLE3, c[i], c[i + 1], 0.8, c[i + 2], c[i + 3], 0.8);
    /* le pied, derrière */
    for (const e of [-1, 1]) limb(T0.bois3, s.x + e * 19, s.sol, 2.6, s.x + e * 1.5, s.y, 2);
    limb(T0.bois3, s.x - 13, s.sol - 24, 1.3, s.x + 13, s.sol - 24, 1.3);
    rect(T0.bois3, s.x - 25, s.sol - 3, 50, 3);
    if (!s.P) return;
    /* le verre, et l'eau dedans */
    for (const i of [0, 1]) {
      poly('#13233a', s.P[i].flat());
      const E = m.sable(s, i);
      if (E.length > 2) {
        poly(T0.eau, E.flat());
        poly(T0.eau2, m.sable(s, i, 5).flat(), 0.55);
        const y = s.Y[i],
          H = E.filter(q => q[1] < y + Math.abs(s.pe) * w * 2 + 1.2 && Math.abs(q[1] - y - (q[0] - s.x) * s.pe) < 0.6).sort(
            (a, b) => a[0] - b[0],
          );
        if (H.length > 1) {
          limb(clair(s.x, y) > 0.2 ? T0.crete : T0.vive, ...H[0], 0.6, ...H.at(-1), 0.6);
          const x = (H[0][0] + H.at(-1)[0]) / 2,
            yf = y + (x - s.x) * s.pe;
          disc('#8c3a2e', x, yf - 1.2, 2.6, 2.2, 10);
          disc('#d9634a', x - 0.5, yf - 1.9, 1.5, 1.1, 8);
        }
      }
    }
    /* le filet : du col à la surface d'en dessous, plus fin en tombant ; quand le verre penche, il en suit la paroi */
    const f = Math.abs(s.debit),
      bas = Math.cos(s.a) > 0 ? 1 : 0;
    if (f > 4) {
      const y1 = s.V[bas] > 0.5 ? s.Y[bas] : s.y + h * 0.98,
        e = Math.min(1.3, 0.35 + f * 0.007),
        D = [],
        G = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12,
          y = lp(s.y - 1, y1, u),
          [x0, x1] = largeur(s.P[bas], y),
          x = Math.max(x0 + e, Math.min(x1 - e, s.x + Math.sin(y * 0.24 - m.t * 16) * 0.28 * u)),
          l = e * (1 - 0.35 * u);
        D.push([x + l, y]);
        G.unshift([x - l, y]);
      }
      poly(T0.vive2, [...D, ...G].flat());
    }
    for (const i of [0, 1]) {
      const e = i ? 1 : -1;
      /* un reflet le long du verre, toujours du même côté du verre */
      poly(
        '#ffffff',
        P(
          [-w * 0.86, e * h * 0.92],
          [-w * 0.78, e * h * 0.92],
          [-w * 0.78, e * h * 0.72],
          [-w * 0.5, e * h * 0.44],
          [-w * 0.56, e * h * 0.42],
          [-w * 0.86, e * h * 0.7],
        ),
        0.1,
      );
      /* le plateau, son entonnoir, et le clapet qui cède */
      poly(bois[1], P([-w - 7, e * h], [w + 7, e * h], [w + 7, e * (h + 5)], [-w - 7, e * (h + 5)]));
      poly(
        e * Math.cos(s.a) < 0 ? bois[2] : bois[0],
        P([-w - 7, e * (h + 3.6)], [w + 7, e * (h + 3.6)], [w + 7, e * (h + 5)], [-w - 7, e * (h + 5)]),
      );
      poly(TOLE2, P([-b, e * (h + 10)], [b, e * (h + 10)], [b * 0.4, e * (h + 3)], [-b * 0.4, e * (h + 3)]));
      poly(TOLE3, P([-b * 0.86, e * (h + 9)], [b * 0.86, e * (h + 9)], [b * 0.34, e * (h + 4)], [-b * 0.34, e * (h + 4)]));
      const o = e * Math.cos(s.a) < 0 ? s.verse * 1.1 : 0,
        [x, y] = s.en(-b * 0.34, e * (h - 0.4)),
        a = s.a + (e < 0 ? o : -o);
      limb('#8f9bb0', x, y, 0.6, x + Math.cos(a) * b * 0.68, y + Math.sin(a) * b * 0.68, 0.5);
    }
    for (const e of [-1, 1]) {
      const [a, z] = [s.en(e * (w + 4), -h), s.en(e * (w + 4), h)];
      limb(bois[e < 0 ? 0 : 1], ...a, 1.7, ...z, 1.7);
      for (const u of [-0.5, 0.5]) disc(bois[2], ...s.en(e * (w + 4), u * h), 2.3, 2.3, 9);
    }
    limb(TOLE2, ...s.en(-w - 4, 0), 1.1, ...s.en(-5, 0), 1.1);
    limb(TOLE2, ...s.en(w + 4, 0), 1.1, ...s.en(5, 0), 1.1);
    /* l'axe, et la roue qui le mène */
    poly(TOLE, P([-5, -4], [5, -4], [5, 4], [-5, 4]));
    disc('#6c7c92', s.x, s.y, 2.2, 2.2, 9);
    if (s.prise) {
      limb(TOLE3, ...s.prise, 0.8, s.x, s.y, 0.8);
      roue(...s.prise, s.tour(), 6);
    }
  }
  /* un contenant : l'intérieur sombre, l'eau à plat, puis la paroi devant */
  function contenant(b) {
    const W = (u, v) => m.monter(b, u, v),
      w = b.w / 2,
      h = b.h / 2,
      p = (...L) => L.flatMap(q => W(...q)),
      fer = b.mat === 'fer',
      C = fer ? ['#3d4a5e', '#2a3444', '#5d6e88'] : ['#8a6249', '#5b3f33', '#ab7f60'];
    poly('#0c1424', p([-w, -h], [w, -h], [w * 0.88, h], [-w * 0.88, h]));
    const E = m.contenu(b);
    if (E.length > 2) {
      poly(T0.eau, E.flat());
      const y = Math.min(...E.map(q => q[1])),
        H = E.filter(q => q[1] < y + Math.abs(b.pe || 0) * b.w + 0.8);
      if (H.length > 1) {
        H.sort((a, b) => a[0] - b[0]);
        limb(clair(b.x, b.y) > 0.2 ? T0.crete : T0.vive, ...H[0], 0.55, ...H.at(-1), 0.55);
      }
    }
    /* la paroi laisse voir l'eau : deux montants, un fond, deux cercles */ const e = Math.max(1.1, b.w * 0.07);
    poly(C[0], p([-w, -h], [-w + e, -h], [-w * 0.88 + e, h], [-w * 0.88, h]));
    poly(C[1], p([w - e, -h], [w, -h], [w * 0.88, h], [w * 0.88 - e, h]));
    poly(C[1], p([-w * 0.9, h - e * 1.3], [w * 0.9, h - e * 1.3], [w * 0.88, h], [-w * 0.88, h]));
    for (const v of b.w > 20 ? [-0.62, 0.25] : [-0.72]) {
      const q = w * (1 - 0.06 * (v + 1));
      poly(C[2], p([-q - 0.3, h * v - 0.7], [q + 0.3, h * v - 0.7], [q + 0.3, h * v + 0.7], [-q - 0.3, h * v + 0.7]), 0.9);
    }
    if (b.anse) {
      const [x, y] = W(0, -h - b.w * 0.42),
        a = W(-w, -h),
        z = W(w, -h),
        d = W(-w * 0.7, -h - b.w * 0.34),
        f = W(w * 0.7, -h - b.w * 0.34);
      for (const [p, q] of [
        [a, d],
        [d, [x, y]],
        [[x, y], f],
        [f, z],
      ])
        limb('#6c7c92', ...p, 0.55, ...q, 0.55);
    }
    eclairer(b);
    noyer(b);
  }
  /* ce qui trempe se teinte, coupé par la vraie surface de l'eau : la même ligne pour le bassin et pour la caisse */
  let nappes = [];
  function noyer(b, c = T0.eau, al = 0.4) {
    if (!b.sub || !nappes.length) return;
    g.save();
    g.beginPath();
    b.contour.forEach((q, i) => {
      const [x, y] = m.monter(b, ...q);
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    });
    g.closePath();
    g.clip();
    chemin(nappes);
    g.globalAlpha = al;
    g.fillStyle = c;
    g.fill();
    g.restore();
  }
  /* un bloc de mur : le joint, la pierre dedans, et ce que l'usure lui a fait */
  function moellon(b) {
    const w = b.w / 2,
      h = b.h / 2,
      i = (b.x0 ?? b.x) * 0.37 + (b.y0 ?? b.y) * 0.11;
    if (b.mat === 'bois') {
      if (b.w < b.h) {
        poly(T0.bois3, [-w, -h, w, -h, w, h, -w, h]);
        poly(T0.bois2, [-w + 0.4, -h + 0.3, w - 0.8, -h + 0.3, w - 0.8, h - 0.5, -w + 0.4, h - 0.5]);
        poly(T0.bois4, [-w + 0.4, -h + 0.3, -w + 1.4, -h + 0.3, -w + 1.4, h - 0.5, -w + 0.4, h - 0.5]);
      } else {
        poly(T0.bois2, [-w, -h, w, -h, w, h, -w, h]);
        poly(T0.bois4, [-w, -h, w, -h, w, -h + 1, -w, -h + 1]);
      }
      disc(T0.fer, 0, -h * 0.4, 0.7, 0.7, 5);
    } else {
      if (b.mur) rect('#1a2638', -w - 0.1, -h - 0.1, b.w + 0.2, b.h + 0.2);
      /* ses pans : la couleur du dessus, du côté, du dessous. C'est le ciel qui en décide : quand elle roule, ils changent. */
      const P0 = b.mur ? b.taille : b.contour,
        t = HZ(i, 11),
        [clair, moyen, sombre] =
          t > 0.66
            ? ['#64768f', '#48586e', '#333f54']
            : t > 0.33
              ? ['#5c6e87', '#41516a', '#2f3c50']
              : ['#586a84', '#3c4b61', '#2c384b'],
        dedans = P0.map(([x, y], k) => [x * (0.42 + 0.2 * HZ(i, k + 30)), y * (0.42 + 0.2 * HZ(i, k + 40))]);
      poly(moyen, P0.flat());
      P0.forEach(([x, y], k) => {
        const n = (k + 1) % P0.length,
          [u, v] = P0[n],
          haut = -((u - x) * b.c - (v - y) * b.s) / Math.hypot(u - x, v - y); // -1 : tourné vers le ciel
        if (Math.abs(haut) < 0.45) return;
        poly(haut < 0 ? clair : sombre, [x, y, u, v, ...dedans[n], ...dedans[k]]);
      });
    }
    /* l'eau entre les pierres : elle luit dans le joint, et coule sur la face sèche */
    if (b.mur && b.mat === 'pierre' && Math.abs(b.eau || 0) > 3) {
      const s = Math.sign(b.eau),
        u = b.usure,
        k = Math.min(1, Math.abs(b.eau) / 40) * (0.25 + 0.75 * Math.min(1, u * 2.2));
      g.globalAlpha = k;
      limb(T0.vive, -s * w, h, 0.35 + u * 0.7, s * w, h, 0.3 + u * 0.7);
      if (Math.abs(b.boite[s > 0 ? 2 : 0] - b.mur[s > 0 ? 'x1' : 'x0']) < 0.1) {
        const o = Math.sin(m.t * 3 + b.y) * 0.25;
        limb(T0.vive2, s * (w + 0.4), h - 1, 0.4 + u * 0.6, s * (w + 0.7) + o, h + b.h * (0.5 + u * 0.5), 0.2 + u * 0.4);
      }
      g.globalAlpha = 1;
    }
    /* il se fend : une ligne, puis deux, qui s'ouvrent */
    const f = Math.max(b.usure || 0, b.mur ? 0.12 : 0);
    if (f > 0.05) {
      const e = 0.25 + f * 0.7,
        s = HZ(i, 12) > 0.5 ? 1 : -1;
      limb('#111a29', s * w * 0.5, -h, e, s * w * 0.1, -h * 0.1, e * 0.8);
      if (f > 0.1) limb('#111a29', s * w * 0.1, -h * 0.1, e * 0.8, s * w * 0.35, h * 0.5, e * 0.4);
      if (f > 0.35) limb('#111a29', s * w * 0.1, -h * 0.1, e * 0.7, -s * w * 0.6, h * 0.4, e * 0.3);
      if (f > 0.6) limb('#111a29', -s * w * 0.6, h * 0.4, e * 0.6, -s * w, h * 0.9, e * 0.4);
    }
  }
  function objet(b) {
    if (b.creux) {
      if (VU(b.x, b.R + 10)) contenant(b);
      return;
    }
    if (b.k === 'vantail') return;
    /* un niveau peut dessiner lui-même ce qu'il apporte */
    if (b.dessin) {
      if (!VU(b.x, b.R + 10)) return;
      b.dessin(g, b);
      noyer(b, T0.eau, 0.62);
      return;
    }
    if (b.k === 'ballon') {
      ballon(b);
      return;
    }
    if (!VU(b.x, b.R + 10)) return;
    at(b.x, b.y, 1, b.a, () => (PAREILS.has(b.k) ? imageDe(b) : lui(b)));
    eclairer(b);
    if (b.sub) {
      const z = clair(b.x, b.y);
      noyer(b, T0.eau, 0.62);
      if (z > 0.02) noyer(b, T0.vive2, Math.min(0.25, z * 0.6));
    }
  }
  /* deux caisses de même taille sont la même image : on la peint une fois, un peu plus fine qu'il ne faut, puis on la pose, tournée comme on veut */
  const PAREILS = new Set(['caisse', 'planche', 'pierre', 'tonneau', 'bouee', 'rocher']),
    images = new Map();
  function imageDe(b) {
    const t = g.getTransform(),
      fin = 2 ** (Math.ceil(Math.log2(Math.hypot(t.a, t.b)) * 2) / 2),
      cle = [b.k, b.w, b.h, b.r, b.mat, b.fragile, b.brise, b.anneaux.join(), fin].join('|'),
      L = (b.rond ? b.r * 2 : b.w) + 6,
      H = (b.rond ? b.r * 2 : b.h) + 6;
    let v = images.get(cle);
    if (!v) {
      if (images.size > 150) images.clear();
      v = document.createElement('canvas');
      v.width = Math.ceil(L * fin);
      v.height = Math.ceil(H * fin);
      const avant = G;
      G = v.getContext('2d');
      G.setTransform(fin, 0, 0, fin, (L / 2) * fin, (H / 2) * fin);
      lui(b);
      G = avant;
      images.set(cle, v);
    }
    G.drawImage(v, -L / 2, -H / 2, v.width / fin, v.height / fin);
  }
  /* une chose, droite, autour de son centre */
  function lui(b) {
    const w = b.w / 2,
      h = b.h / 2;
    if (b.rond) {
      const R = b.r,
        n = 10,
        P0 = (q, o = 0) =>
          Array.from({ length: n }, (_, i) => [Math.cos(((i + o) / n) * TAU) * q, Math.sin(((i + o) / n) * TAU) * q]).flat();
      if (b.k === 'tonneau') {
        poly(T0.bois, P0(R));
        poly(T0.bois2, P0(R * 0.86));
        for (let i = -2; i <= 2; i++) rect(T0.bois3, -R * 0.8, i * R * 0.33 - 0.3, R * 1.6, 0.6);
        poly(T0.fer, [
          ...P0(R).slice(0, 8),
          ...P0(R * 0.86)
            .slice(0, 8)
            .reverse()
            .reduce((a, v, i, q) => (i % 2 ? a : [...a, q[i + 1], v]), []),
        ]);
        disc(T0.fer, R * 0.3, 0, 1.3, 1.3, 6);
      } else if (b.k === 'rocher') {
        const q = [];
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU,
            k = R * (0.9 + HZ(i, b.r) * 0.12);
          q.push(Math.cos(a) * k, Math.sin(a) * k);
        }
        poly(T0.pierre, q);
        poly(T0.pierre2, [q[8], q[9], q[10], q[11], q[12], q[13], R * 0.1, -R * 0.1, -R * 0.4, R * 0.1]);
        poly(T0.roche2, [R * 0.1, R * 0.2, R * 0.6, 0, R * 0.5, R * 0.5, 0, R * 0.6]);
      } else if (b.k === 'bouee') {
        poly('#8c8478', P0(R));
        poly('#b8432f', [...P0(R).slice(0, 10), 0, 0]);
        poly('#b8432f', [...P0(R).slice(10, 20), 0, 0]);
        poly(
          '#e6ddcb',
          P0(R * 0.86)
            .slice(0, 8)
            .concat(0, 0),
        );
        poly(
          '#e6ddcb',
          P0(R * 0.86)
            .slice(10, 18)
            .concat(0, 0),
        );
        poly(T0.fer, P0(R * 0.36));
      } else if (b.k === 'bobine') {
        poly(T0.bois3, P0(R));
        const q = b.tr ? lp(R * 0.42, R * 0.86, cl(b.tr.reste / 160, 0, 1)) : R * 0.6;
        poly('#a48a62', P0(q, 0.5));
        poly('#7d6a4c', P0(q * 0.8, 0.5));
        poly('#a48a62', P0(q * 0.62, 0.5));
        for (let i = 0; i < 3; i++) at(0, 0, 1, i * 1.047, () => rect(T0.bois2, -R, -1, R * 2, 2));
        poly(T0.fer, P0(R * 0.2));
      }
      return;
    }
    if (b.k === 'dynamite') dynamite(b);
    else if (b.k === 'moellon') moellon(b);
    else if (b.k === 'planche') {
      poly(T0.bois2, [-w, -h, w, -h, w - 0.6, h, -w + 0.5, h]);
      poly(T0.bois4, [-w, -h, w, -h, w, -h + 1.1, -w, -h + 1.1]);
      for (let x = -w + 6; x < w - 3; x += 11) rect(T0.bois3, x, -h + 1.5, 5, 0.6);
      if (b.fragile) {
        limb(T0.bois3, -1, -h, 0.5, 1, h, 0.5);
        limb(T0.bois3, 1, -1, 0.4, 4, h, 0.3);
      }
    } else if (b.mat === 'pierre') {
      poly(T0.pierre, [-w, -h * 0.6, -w * 0.5, -h, w * 0.6, -h, w, -h * 0.3, w, h * 0.7, w * 0.6, h, -w * 0.7, h, -w, h * 0.5]);
      poly(T0.pierre2, [-w, -h * 0.6, -w * 0.5, -h, w * 0.6, -h, w * 0.1, -h * 0.2, -w * 0.5, -h * 0.1]);
    } else if (b.mat === 'fer') {
      poly('#2a3444', [-w, -h, w, -h, w, h, -w, h]);
      poly('#3d4a5e', [-w, -h, w, -h, w - 2.5, -h + 2.5, -w + 2.5, -h + 2.5]);
      poly('#1a2230', [-w, h, w, h, w - 2.5, h - 2.5, -w + 2.5, h - 2.5]);
      for (const u of [-1, 0, 1]) for (const v of [-1, 1]) disc('#6c7c92', u * (w - 3), v * (h - 3), 1, 1, 6);
      rect('#1a2230', -w + 4, -1, w * 2 - 8, 2);
    } else {
      poly(T0.bois, [-w, -h, w, -h, w, h, -w, h]);
      const n = Math.max(2, Math.round(b.h / 7));
      for (let i = 1; i < n; i++) rect(T0.bois3, -w, -h + (b.h * i) / n - 0.4, w * 2, 0.8);
      poly(T0.bois2, [-w, -h, w, -h, w, -h + 2.4, -w, -h + 2.4]);
      poly(T0.bois2, [-w, -h, -w + 3, -h, -w + 3, h, -w, h]);
      poly(T0.bois3, [w - 3, -h + 2.4, w, -h + 2.4, w, h, w - 3, h]);
      if (b.h > 11) poly(T0.bois2, [-w + 3, h - 3, -w + 3, h - 5.5, w - 3, -h + 3, w - 3, -h + 5.5]);
      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        rect(T0.fer, u * (w - 1.6) - 0.7, v * (h - 1.3) - 0.7, 1.4, 1.4);
      if (b.brise) {
        limb(T0.bois3, -4, -h + 3, 0.5, 1, 2, 0.5);
        limb(T0.bois3, 1, 2, 0.5, -3, h - 3, 0.4);
      }
    }
    if (b.anneaux.length && b.k !== 'planche') {
      for (const [u, v] of b.anneaux)
        if (!b.rond) {
          const a = u * 0.93,
            c = v * 0.93;
          disc(T0.bois4, a, c, 1.5, 1.5, 6);
          disc(T0.fer, a, c, 0.7, 0.7, 6);
        }
    }
  }
  /* la lumière sur un objet. r.jour choisit la façon, le temps de trouver la bonne :
     0 rien · 1 douce : la clarté de l'air se pose dessus, comme sur la roche · 2 volume : douce, plus les faces tournées vers la flamme et l'ombre propre de l'autre côté · 3 contre-jour : un mince fil de lumière · 4 l'ancienne, face franche */
  r.jour = 2;
  const bout = b => {
    if (b.rond) {
      const n = 20,
        q = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        q.push([b.x + Math.cos(a) * b.r, b.y + Math.sin(a) * b.r]);
      }
      return q;
    }
    return b.contour.map(q => m.monter(b, ...q));
  };
  function eclairer(b) {
    const J = m.sc.decor ? 0 : r.jour,
      F = feux.filter(f => Math.hypot(f.x - b.x, f.y - b.y) < f.D + b.R);
    if (!J || (!F.length && J !== 2)) return;
    const C = bout(b),
      n = C.length;
    g.save();
    g.beginPath();
    C.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
    g.closePath();
    const sil = () => g.fill();
    if (J !== 4) g.clip();
    /* l'ombre propre : le côté qui tourne le dos à toutes les lumières */
    if (J === 2) {
      let ux = 0,
        uy = 0;
      for (const f of F) {
        const dx = f.x - b.x,
          dy = f.y - b.y,
          d = Math.hypot(dx, dy) || 1,
          z = f.k * (1 - d / (f.D + b.R));
        ux += (dx / d) * z;
        uy += (dy / d) * z;
      }
      const z = Math.hypot(ux, uy);
      if (z > 0.02) {
        const e = b.R,
          q = g.createLinearGradient(b.x + (ux / z) * e * 0.2, b.y + (uy / z) * e * 0.2, b.x - (ux / z) * e, b.y - (uy / z) * e),
          a = Math.min(0.5, z * 0.9);
        q.addColorStop(0, 'rgba(9,16,32,0)');
        q.addColorStop(1, `rgba(9,16,32,${a.toFixed(3)})`);
        g.fillStyle = q;
        sil();
      }
    }
    if (J === 1 || J === 2) {
      g.globalCompositeOperation = 'lighter';
      for (const f of F) {
        g.globalAlpha = f.k * (J === 1 ? 0.42 : 0.26);
        g.fillStyle = fondu(f, f.D * 1.05);
        sil();
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    /* face par face : plus elle regarde la flamme, plus elle prend. La clarté entre d'un doigt dans l'objet et s'y perd. */
    if (J === 2 || J === 3) g.globalCompositeOperation = 'lighter';
    if (J >= 2)
      for (const f of F)
        for (let i = 0; i < n; i++) {
          const A = C[i],
            B = C[(i + 1) % n],
            dx = B[0] - A[0],
            dy = B[1] - A[1],
            L = Math.hypot(dx, dy) || 1,
            nx = dy / L,
            ny = -dx / L,
            X = (A[0] + B[0]) / 2,
            Y = (A[1] + B[1]) / 2,
            ex = f.x - X,
            ey = f.y - Y,
            d = Math.hypot(ex, ey) || 1,
            v = (ex * nx + ey * ny) / d;
          if (v <= 0.05) continue;
          const e = J === 2 ? Math.min(5, b.R * 0.42) : J === 3 ? 1.1 : 3,
            z = J === 4 ? (d < 80 ? f.k * (1 - d / 80) * 0.8 : 0) : 1;
          if (J === 4 && v < 0.7) continue;
          const p = [...A, ...B, B[0] - nx * e, B[1] - ny * e, A[0] - nx * e, A[1] - ny * e];
          if (J === 4) {
            poly('#ffcf85', p, z);
            continue;
          }
          /* trop loin, ou trop de biais, pour qu'on le voie */
          const reste = Math.max(0, 1 - Math.max(0, d - L / 2) / (f.D * 1.05)) ** 2;
          if (J === 2 && f.k * v * reste < 0.07) continue;
          g.globalAlpha = f.k * (J === 3 ? 0.95 : 0.2) * Math.min(1, v * 1.3);
          g.fillStyle = fondu(f, f.D * 1.05);
          for (const t of J === 3 ? [1] : [1, 0.62, 0.3]) {
            tracer([...A, ...B, B[0] - nx * e * t, B[1] - ny * e * t, A[0] - nx * e * t, A[1] - ny * e * t]);
          }
          g.globalAlpha = 1;
        }
    g.globalCompositeOperation = 'source-over';
    if (J === 4)
      for (const f of F) {
        const z = f.k * Math.max(0, 1 - Math.hypot(f.x - b.x, f.y - b.y) / 80);
        g.beginPath();
        C.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
        g.closePath();
        g.fillStyle = '#ffb050';
        g.globalAlpha = z * 0.15;
        g.fill();
        g.globalAlpha = 1;
      }
    g.restore();
  }
  /* une lanterne de banc : pendue à un fil qu'on déplace */
  const fanal = q => {
    limb(T0.bois4, q.x, cam[1] - 5, 0.35, q.x, q.y - 9, 0.35);
    const l = m.lampe;
    m.lampe = { ...q, tenue: 0, a: 0 };
    lanterne();
    m.lampe = l;
  };
  function lanterne() {
    const l = m.lampe,
      k = l.lum,
      w = Math.sin(m.t * 14) * 0.5 + m.brise(l.x, l.y) * 0.06;
    at(l.x, l.y, 0.82, l.a + (l.tenue ? cl(-P.vx * 0.0016 * 1, -0.3, 0.3) + Math.sin(P.ph * TAU) * 0.1 * P.amp : 0), () => {
      limb(T0.bois4, -3.2, -5, 0.55, 0, -9.5, 0.55);
      limb(T0.bois4, 3.2, -5, 0.55, 0, -9.5, 0.55);
      poly(T0.fer, [-4.2, -4, -3, -6.5, 3, -6.5, 4.2, -4]);
      poly(k > 0.05 ? T0.f3 : '#22344c', [-3.5, -4, 3.5, -4, 3.9, 4.5, -3.9, 4.5]);
      if (k > 0.05) {
        poly(T0.f2, [-2.6, 3.9, -2.9, 0, w, -3.6 * k - 0.4, 2.9, 0, 2.6, 3.9]);
        poly(T0.f1, [-1.4, 3.7, -1.5, 1, w * 0.6, -1.8 * k, 1.5, 1, 1.4, 3.7]);
      } else poly('#3a5270', [-2.6, -3, -1.2, -3, -1.5, 3.5, -2.9, 3.5]);
      rect(T0.fer, -0.35, -4, 0.7, 8.5);
      poly(T0.fer, [-4.6, 4, 4.6, 4, 5, 6, -5, 6]);
    });
  }
  function torche(t) {
    const { x, y } = t,
      v0 = m.brise(x, y - 5) * 0.35,
      w = Math.sin(m.t * 15 + x) * 1.2 + v0,
      v = Math.sin(m.t * 9.3) * 0.8 + v0 * 0.5,
      s = y + 29;
    poly(T0.fer, [x - 6, s + 1, x - 3, s - 4, x + 3, s - 4, x + 6, s + 1]);
    limb(T0.bois3, x - 0.6, s, 1.7, x + 0.4, y + 4, 1.4);
    poly(T0.fer, [x - 3.2, y + 7, x + 3.5, y + 7, x + 4, y + 1, x - 3.4, y + 1]);
    if (!t.feu) return;
    poly(T0.f3, [
      x - 3.6,
      y + 2,
      x - 5,
      y - 4,
      x - 2.5 + v,
      y - 8,
      x + w,
      y - 16,
      x + 2.5 + v,
      y - 8,
      x + 5,
      y - 3.5,
      x + 4,
      y + 2,
    ]);
    poly(T0.f2, [x - 2.5, y + 2, x - 3.2, y - 3, x + w * 0.6, y - 11, x + 3.2, y - 3, x + 2.8, y + 2]);
    poly(T0.f1, [x - 1.3, y + 2, x - 1.5, y - 1, x + w * 0.3, y - 6, x + 1.6, y - 1, x + 1.5, y + 2]);
  }
  /* ce qui brûle. La mèche fait une étincelle. La corde, un seul feu : chaque brin en feu lâche des bouffées qui montent, s'étirent et s'éteignent ; peintes d'une même couleur, elles n'ont plus qu'un contour.
     Trois passes, du plus large au cœur, et la fumée derrière. */
  function incendies() {
    const L = m.flammes.filter(f => VU(f.x, 30)),
      F = L.filter(f => !f.meche),
      force = f => Math.sin(Math.PI * Math.min(1, f.k) ** 0.7) ** 0.7;
    for (const f of L) {
      if (!f.tete) continue;
      const v = m.brise(f.x, f.y - 20);
      for (let i = 0; i < 7; i++) {
        const u = (m.t * 0.3 + i / 7) % 1,
          x = f.x + v * u * 30 + Math.sin(m.t * 0.9 + i * 2 + u * 5) * 5 * u,
          y = f.y - (f.meche ? 3 : 15) - u * 54,
          q = (f.meche ? 0.8 : 1.6) + u * 6;
        poly(
          '#6d7690',
          [
            x - q,
            y,
            x - q * 0.5,
            y - q * 0.8,
            x + q * 0.5,
            y - q * 0.9,
            x + q,
            y,
            x + q * 0.5,
            y + q * 0.7,
            x - q * 0.5,
            y + q * 0.8,
          ],
          0.2 * (1 - u) * Math.min(1, u * 6),
        );
      }
    }
    for (const [c, large, fin] of [
      [T0.f3, 1, 1],
      [T0.f2, 0.68, 0.72],
      [T0.f1, 0.38, 0.4],
    ])
      F.forEach((f, i) => {
        const s = force(f),
          v = m.brise(f.x, f.y - 8);
        for (let j = 0; j < 5; j++) {
          const u = (m.t * (1.7 + 0.5 * HZ(i, 3)) + j / 5 + HZ(i, 1)) % 1;
          if (u > fin) continue;
          const h = u * (6 + 14 * s),
            x = f.x + (Math.sin(m.t * 6.5 - h * 0.35 + f.x * 0.2) * 1.5 + v * 9) * u + (HZ(i, j + 6) - 0.5) * 2.4 * u,
            y = f.y + 0.6 - h,
            q = (0.8 + 2.9 * s) * (1 - 0.8 * u * u) * large;
          poly(c, [
            x - q,
            y,
            x - q * 0.62,
            y + q * 0.8,
            x + q * 0.62,
            y + q * 0.8,
            x + q,
            y,
            x + q * 0.5,
            y - q * 1.3,
            x + q * 0.1,
            y - q * 2.3,
            x - q * 0.45,
            y - q * 1.3,
          ]);
        }
      });
    /* des étincelles s'en échappent */
    for (const f of F) {
      if (!f.tete) continue;
      for (let i = 0; i < 3; i++) {
        const u = (m.t * 0.7 + i / 3 + HZ(i, 9)) % 1,
          x = f.x + Math.sin(i * 2.4 + u * 7) * (3 + 6 * u),
          y = f.y - 8 - u * 34;
        poly('#ffb454', [x - 0.6, y, x, y - 0.9, x + 0.6, y, x, y + 0.9], (1 - u) * 0.9);
      }
    }
    for (const { x, y, meche, tete } of L) {
      if (!meche || !tete) continue;
      /* des rayons qui naissent, s'étirent et s'éteignent chacun à leur tour : jamais tous à la fois, jamais d'un coup */
      for (let i = 0; i < 9; i++) {
        const q = m.t * 5.5 + i / 9 + HZ(i, 2),
          u = q % 1,
          a = i * 0.7 + HZ(i, Math.floor(q)) * 0.7,
          l = 2 + (4 + 3 * HZ(i, Math.floor(q) + 40)) * Math.sin(u * Math.PI),
          d = 1.4 * u;
        limb(
          i % 3 ? '#ffd27a' : '#fff6d8',
          x + Math.cos(a) * d,
          y + Math.sin(a) * d,
          0.55 * (1 - u * 0.6),
          x + Math.cos(a) * l,
          y + Math.sin(a) * l * 0.9,
          0.1,
        );
      }
      const e = 1.5 + 0.2 * Math.sin(m.t * 21);
      disc('#ffb454', x, y, e * 1.35, e * 1.35, 9);
      disc('#fff6d8', x, y, e * 0.9, e * 0.9, 9);
    }
    for (const q of m.braises) {
      const k = 1 - q.t / q.d;
      limb(k > 0.6 ? '#fff0c0' : '#ff9a4a', q.x, q.y, 0.45 * k, q.x - q.vx * 0.025, q.y - q.vy * 0.025, 0.1);
    }
  }
  /* trois bâtons rouges, deux liens, et le bout de mèche qui dépasse */
  function dynamite(b) {
    const w = b.w / 2,
      h = b.h / 2,
      z = b.eau > 0.3;
    for (let i = 0; i < 3; i++) {
      const y = -h + (i * b.h) / 3,
        e = b.h / 3;
      rect(z ? ['#5c2a3a', '#6b3040', '#522436'][i] : ['#c0443c', '#d8584a', '#a83a38'][i], -w, y, b.w, e - 0.4);
      rect(z ? '#8a6a78' : '#f0b8a0', -w, y, 1.4, e - 0.4);
      rect(z ? '#7a4450' : '#ee8a74', -w + 1.4, y, b.w - 1.4, 0.6);
    }
    for (const u of [-0.42, 0.3]) rect('#2c2230', w * u, -h - 0.3, 1.7, b.h + 0.2);
    /* le feu y entre par où entrait la mèche */
    if (b.part != null) {
      const [x, y] = b.anneaux?.[0] || [w, -h];
      for (let i = 0; i < 6; i++) {
        const l = 2.5 + 3.5 * Math.sin(((m.t * 6 + i / 6) % 1) * Math.PI);
        limb('#ffd27a', x, y, 0.6, x + Math.cos(i * 1.05 + 0.3) * l, y + Math.sin(i * 1.05 + 0.3) * l, 0.1);
      }
      disc('#fff6d8', x, y, 1.4, 1.4, 9);
    }
  }
  /* une explosion : l'éclair, l'anneau du souffle, puis des bouffées qui montent, du jaune au gris */
  function boum(e) {
    const { x, y, t, boum: R } = e,
      etoile = (c, r, n, a) => {
        const p = [];
        for (let i = 0; i < n * 2; i++) {
          const u = (i / n) * Math.PI + x,
            q = r * (i % 2 ? 0.5 : 0.8 + 0.3 * HZ(i, 3));
          p.push(x + Math.cos(u) * q, y + Math.sin(u) * q);
        }
        poly(c, p, a);
      };
    for (let i = 0; i < 9; i++) {
      const v = Math.min(1, t / 1.5),
        a = i * 0.72 + x,
        d = R * (0.2 + 0.42 * HZ(i, 5)) * (1 - (1 - Math.min(1, t * 3)) ** 3),
        X = x + Math.cos(a) * d,
        Y = y + Math.sin(a) * d * 0.7 - v * (18 + 26 * HZ(i, 6)),
        q = R * (0.13 + 0.16 * HZ(i, 7)) * Math.min(1, t * 5) * (1 + v * 0.5),
        c = t < 0.12 ? '#ffe2a0' : t < 0.26 ? '#f59a4a' : t < 0.42 ? '#c2553c' : i % 2 ? '#3a3350' : '#4a4260',
        p = [];
      for (let j = 0; j < 8; j++)
        p.push(
          X + Math.cos(j * 0.785 + i) * q * (0.85 + 0.3 * HZ(j, i)),
          Y + Math.sin(j * 0.785 + i) * q * (0.85 + 0.3 * HZ(j, i + 9)),
        );
      poly(c, p, t < 0.42 ? 0.95 : 0.8 * (1 - v) ** 1.2);
    }
    if (t < 0.3) {
      etoile('#ff9d4a', R * (0.5 + t * 2), 9, 1 - t / 0.3);
      etoile('#fff2c4', R * (0.36 + t * 1.4), 8, 1 - t / 0.3);
    }
    if (t < 0.5) {
      const r = R * (0.3 + 1.7 * t),
        p = [],
        q = [];
      for (let i = 0; i <= 24; i++) {
        p.push(x + Math.cos((i / 24) * TAU) * r, y + Math.sin((i / 24) * TAU) * r);
        q.unshift(x + Math.cos((i / 24) * TAU) * r * 0.93, y + Math.sin((i / 24) * TAU) * r * 0.93);
      }
      poly('#ffe9c0', [...p, ...q], 0.5 * (1 - t * 2));
    }
  }
  /* une corde : un ruban plein, ombre dessous, lumière dessus, et sa torsade à intervalles réguliers le long du fil. Les bouts libres sont surliés. */
  function corde(c) {
    const N = c.x.length;
    if (N < 2) return;
    let vu = 0;
    for (let i = 0; i < N; i += 3) if (VU(c.x[i], 60)) vu = 1;
    if (!vu) return;
    const l = m.lampe,
      X = [],
      Y = [];
    // adoucir : le milieu de chaque lien, pour que le fil n'ait pas de coude
    for (let i = 0; i < N; i++) {
      if (!i || i === N - 1 || c.att[i]) {
        X.push(c.x[i]);
        Y.push(c.y[i]);
        continue;
      }
      X.push((c.x[i - 1] + c.x[i] * 2 + c.x[i + 1]) / 4);
      Y.push((c.y[i - 1] + c.y[i] * 2 + c.y[i + 1]) / 4);
    }
    const nx = [],
      ny = [];
    for (let i = 0; i < N; i++) {
      const p = Math.max(0, i - 1),
        q = Math.min(N - 1, i + 1),
        dx = X[q] - X[p],
        dy = Y[q] - Y[p],
        d = Math.hypot(dx, dy) || 1;
      nx.push(-dy / d);
      ny.push(dx / d);
    }
    const ruban = (col, e1, e2) => {
      const p = [],
        q = [];
      for (let i = 0; i < N; i++) {
        p.push(X[i] + nx[i] * e1, Y[i] + ny[i] * e1);
        q.unshift(X[i] + nx[i] * e2, Y[i] + ny[i] * e2);
      }
      poly(col, [...p, ...q]);
    };
    /* la mèche est fine et rouge ; la corde, épaisse et blonde */
    const [E, fond, tons] = c.meche
      ? [0.62, '#5c2630', ['#d8604c', '#a84644', '#7c3438']]
      : [c.fil ? 0.5 : 0.95, '#5f5140', ['#c9a76c', '#a88a5a', '#80694a']];
    /* la part d'un lien que le feu a déjà prise : de u à w, le long du lien */
    const prise = i => {
      const [a, b] = [c.brule?.[i] || 0, c.brule?.[i + 1] || 0];
      if (a && b) return [0, 1];
      if (a) return [0, Math.min(1, a / c.passe)];
      return b ? [1 - Math.min(1, b / c.passe), 1] : null;
    };
    /* un morceau de lien, de u à w */
    const bout = (col, i, u, w, e, a = 1) => {
      const P = k => [lp(X[i], X[i + 1], k), lp(Y[i], Y[i + 1], k), lp(nx[i], nx[i + 1], k) * e, lp(ny[i], ny[i + 1], k) * e];
      const [p, q] = [P(u), P(w)];
      poly(col, [p[0] + p[2], p[1] + p[3], q[0] + q[2], q[1] + q[3], q[0] - q[2], q[1] - q[3], p[0] - p[2], p[1] - p[3]], a);
    };
    const enFeu = c.brule?.some(b => b > 0);
    /* de loin, ses torons ne se voient plus : c'est un trait */
    if (!enFeu && (E * 200) / r.vh < 0.2) return ruban(tons[1], E, -E);
    if (!enFeu) ruban(fond, E, -E);
    else
      for (let i = 0; i < N - 1; i++) {
        const q = prise(i);
        if (!q) bout(fond, i, 0, 1, E);
        else if (q[0] > 0) bout(fond, i, 0, q[0], E);
        else if (q[1] < 1) bout(fond, i, q[1], 1, E);
      }
    // éclairée là où la lanterne la touche, lien par lien, sans trou
    for (let i = 0; i < N - 1; i++) {
      const z = clair(X[i], Y[i], 1.1);
      if (z <= 0.04) continue;
      const F = E * 0.8;
      const brule = enFeu && prise(i);
      if (brule) {
        const t = tons[z > 0.45 ? 0 : z > 0.2 ? 1 : 2];
        if (brule[0] > 0) bout(t, i, 0, brule[0], F);
        else if (brule[1] < 1) bout(t, i, brule[1], 1, F);
        continue;
      }
      poly(tons[z > 0.45 ? 0 : z > 0.2 ? 1 : 2], [
        X[i] + nx[i] * E,
        Y[i] + ny[i] * E,
        X[i + 1] + nx[i + 1] * E,
        Y[i + 1] + ny[i + 1] * E,
        X[i + 1] - nx[i + 1] * F,
        Y[i + 1] - ny[i + 1] * F,
        X[i] - nx[i] * F,
        Y[i] - ny[i] * F,
      ]);
    }
    /* trempée, elle fonce et goutte ; brûlée, elle noircit et s'amincit */
    if (c.brule) {
      const lien = (col, i, e, a) =>
        poly(
          col,
          [
            X[i] + nx[i] * e,
            Y[i] + ny[i] * e,
            X[i + 1] + nx[i + 1] * e,
            Y[i + 1] + ny[i + 1] * e,
            X[i + 1] - nx[i + 1] * e,
            Y[i + 1] - ny[i + 1] * e,
            X[i] - nx[i] * e,
            Y[i] - ny[i] * e,
          ],
          a,
        );
      for (let i = 0; i < N - 1; i++) {
        const e = Math.min(c.eau[i], c.eau[i + 1]),
          pris = prise(i),
          b = Math.max(c.brule[i], c.brule[i + 1]);
        if (e > 0.12) lien('#1e2c46', i, E * 1.1, 0.8 * e);
        if (e > 0.3 && (i + Math.floor(m.t * 1.4)) % 9 === 0) {
          const q = (m.t * 1.4) % 1;
          poly(
            T0.vive,
            [X[i] - 0.5, Y[i] + 1 + q * 5, X[i], Y[i] - 0.4 + q * 5, X[i] + 0.5, Y[i] + 1 + q * 5, X[i], Y[i] + 2 + q * 5],
            0.7 * (1 - q),
          );
        }
        if (pris) {
          /* elle charbonne en s'amincissant, jusqu'à n'être plus rien ; au cœur, une braise */
          bout('#120c14', i, ...pris, E * (1.15 - 0.95 * Math.min(1, b)));
          bout('#ff7a3a', i, ...pris, E * 0.34 * (1.2 - b), 0.6 + 0.4 * Math.sin(m.t * 7 + i * 1.9));
        }
      }
    }
    let s0 = 0;
    for (let i = 0; i < N - 1; i++) {
      const dx = X[i + 1] - X[i],
        dy = Y[i + 1] - Y[i],
        d = Math.hypot(dx, dy);
      while (s0 < d) {
        const u = s0 / d,
          x = X[i] + dx * u,
          y = Y[i] + dy * u,
          tx = dx / d,
          ty = dy / d;
        limb(
          '#4a3d2e',
          x - tx * 0.7 + ty * 0.8,
          y - ty * 0.7 - tx * 0.8,
          0.22,
          x + tx * 0.7 - ty * 0.8,
          y + ty * 0.7 + tx * 0.8,
          0.22,
        );
        s0 += 3.2;
      }
      s0 -= d;
    }
    c.att.forEach((a, i) => {
      if (!a || a.main || a.tr) return;
      const x = X[i],
        y = Y[i];
      poly('#8d7349', [
        x - 2.3,
        y - 0.9,
        x - 0.8,
        y - 2.3,
        x + 1.3,
        y - 2.1,
        x + 2.4,
        y - 0.2,
        x + 1.3,
        y + 2.1,
        x - 1.1,
        y + 2.2,
      ]);
      poly('#d9ba80', [x - 1.7, y - 0.8, x - 0.5, y - 1.8, x + 1, y - 1.5, x + 0.9, y + 0.3, x - 0.8, y + 0.6]);
    });
    for (const e of [0, N - 1])
      if (!c.att[e] && !(c.meche && enFeu && c.brule[e])) {
        const k = e ? -1 : 1,
          x = X[e],
          y = Y[e],
          x2 = X[e + k * 1] ?? x,
          y2 = Y[e + k] ?? y,
          d = Math.hypot(x2 - x, y2 - y) || 1,
          tx = (x2 - x) / d,
          ty = (y2 - y) / d;
        limb('#3b3026', x, y, 1.3, x + tx * 2.2, y + ty * 2.2, 1.3);
      }
  }
  function charpente() {
    for (const [x, y, u, v] of m.sc.poteaux || [])
      if (VU(x, 40)) {
        limb(T0.bois3, x, y, 2.8, u, v, 2.2);
        limb(T0.bois, x - 0.8, y, 1, u - 0.7, v, 0.8);
      }
    for (const [x, y, u, v] of m.sc.poutres || [])
      if (VU((x + u) / 2, 90)) {
        limb(T0.bois3, x, y, 2.4, u, v, 2);
        limb(T0.bois, x, y - 1, 0.8, u, v - 1, 0.7);
      }
    // les échelles : deux montants, des barreaux tous les 6,5 pixels
    for (const e of m.sc.echelles || [])
      if (VU(e.x, 20)) {
        const x = e.x,
          h = e.y0 - 14,
          d = e.s || 1;
        /* de profil : le montant du fond, les bouts de barreaux, le montant de devant */ limb(
          T0.bois4,
          x + d * 2.6,
          e.y1,
          1.1,
          x + d * 2.6,
          h - 1,
          1,
        );
        for (let y = e.y1 - 6.5; y > h + 2; y -= 6.5) {
          limb(T0.bois3, x - d * 1.9, y + 0.7, 0.9, x + d * 2.6, y - 0.1, 0.9);
          limb(T0.bois2, x - d * 1.9, y + 0.1, 0.6, x + d * 2.6, y - 0.7, 0.5);
        }
        limb(T0.bois3, x, e.y1, 1.5, x, h, 1.4);
        limb(T0.bois2, x - d * 0.5, e.y1 - 0.5, 0.7, x - d * 0.5, h + 0.5, 0.6);
        for (const y of [e.y0 + 4, e.y1 - 12]) limb(T0.fer || T0.bois3, x, y, 0.7, x + d * 6, y, 0.7);
      }
    for (const b of m.sc.barres || [])
      if (VU((b.x0 + b.x1) / 2, (b.x1 - b.x0) / 2 + 20)) {
        for (let x = b.x0 + BOUT; x < b.x1; x += RG) {
          limb(T0.bois3, x + 0.3, b.y - 3, 1, x + 0.3, b.y + 1.5, 1);
          limb(T0.bois4, x, b.y - 3, 0.7, x, b.y + 1.2, 0.7);
        }
        limb(T0.bois3, b.x0 - 6, b.y - 3.2, 1.5, b.x1 + 6, b.y - 3.2, 1.5);
        limb(T0.bois2, b.x0 - 6, b.y - 3.7, 0.8, b.x1 + 6, b.y - 3.7, 0.8);
        limb(T0.bois2, b.x0 - 6, b.y + 1.3, 1, b.x1 + 6, b.y + 1.3, 1);
        for (const x of b.liens || []) {
          limb(T0.bois4, x, b.y - 3, 0.6, x, b.y - 60, 0.6);
        }
      }
    for (const [x, y] of m.crocs) {
      limb(T0.bois4, x, y - 16, 0.5, x, y - 5, 0.5);
      limb(T0.bois4, x, y - 5, 0.9, x + 2.6, y - 2.5, 0.8);
      limb(T0.bois4, x + 2.6, y - 2.5, 0.8, x + 0.6, y + 0.4, 0.7);
      limb(T0.bois4, x + 0.6, y + 0.4, 0.7, x - 2, y - 1.2, 0.5);
    }
    for (const [x, y] of m.sc.anneaux || []) {
      disc(T0.bois4, x, y, 3.2, 3.2, 8);
      disc(T0.fer, x, y, 1.9, 1.9, 7);
    }
    for (const [x, y, R] of m.poulies) {
      limb(T0.fer, x, y - R - 4, 1.5, x, y, 1.3);
      disc(T0.bois3, x, y, R + 1.2, R + 1.2, 10);
      disc(T0.bois2, x, y, R * 0.72, R * 0.72, 10, m.t * 0);
      disc(T0.fer, x, y, 1.8, 1.8, 6);
    }
    for (const t of m.treuils) if (!t.bob && !t.mene && VU(t.x, 40)) treuil(t);
  }
  /* un treuil : deux pieds, un tambour */
  const treuil = t => {
    const { x, y, r: R } = t;
    limb(T0.bois3, x - 9, t.my, 2, x - 2, y, 1.6);
    limb(T0.bois3, x + 9, t.my, 2, x + 2, y, 1.6);
    at(x, y, 1, t.a, () => {
      disc(T0.bois, 0, 0, R + 1.5, R + 1.5, 10);
      disc('#a48a62', 0, 0, R, R, 10, 0.6);
      disc('#7d6a4c', 0, 0, R * 0.75, R * 0.75, 10);
      for (let i = 0; i < 4; i++) at(0, 0, 1, i * 0.785, () => rect(T0.bois3, -R - 1.5, -0.7, R * 2 + 3, 1.4));
      disc(T0.fer, 0, 0, 2, 2, 6);
    });
  };
  /* ── les fils d'acier (cables.js) ── fins et pâles : ce n'est pas de la corde, on n'y grimpe pas */
  const FIL = '#a39a98',
    FIL2 = '#6f6a78';
  const rouet = (x, y, r, a = 0) => {
    disc(T0.fer, x, y, r, r, 14);
    at(x, y, 1, a, () => {
      disc('#8f6a58', 0, 0, r * 0.74, r * 0.74, 14);
      rect('#5f4650', -r * 0.7, -0.4, r * 1.4, 0.8);
    });
    disc(T0.fer, x, y, r * 0.24, r * 0.24, 8);
  };
  const crochet = ([x, y]) => {
    limb(FIL, x, y - 4.5, 0.8, x, y - 1.6, 0.8);
    limb(FIL, x, y - 1.6, 0.9, x + 2.3, y - 0.2, 0.8);
    limb(FIL, x + 2.3, y - 0.2, 0.8, x + 0.6, y + 2, 0.7);
    limb(FIL, x + 0.6, y + 2, 0.7, x - 1.8, y + 0.8, 0.5);
  };
  /* une voile, vue de trois quarts : sa vergue est en travers, le vent l'a creusée. Le mât est derrière */
  const toile = q => {
    const D = q.demi || 44,
      [y0, y1] = [q.haut - q.k, q.bas - q.k],
      n = 10,
      biais = 9,
      bord = (t, y, creux) => {
        const u = t * 2 - 1;
        return [q.x + u * D + creux * (1 - u * u) * 11, y + u * biais + creux * (1 - u * u) * 3];
      },
      rang = (v, creux) => Array.from({ length: n + 1 }, (_, i) => bord(i / n, lp(y0, y1, v), creux)),
      R = [
        rang(0, 0),
        rang(0.3, 0.72),
        rang(0.68, 1),
        rang(1, 0.62).map(([x, y], i) => [x, y - 3.5 * Math.sin((i / n) * 3.14) + 1.6 * Math.sin(i * 2.3 + m.t * 0.7)]),
      ],
      TONS = ['#857599', '#7d6d93', '#75658b', '#6d5e84', '#75658b', '#6b5c82', '#64557b', '#5d4f74', '#64557b', '#584a6e'];
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < n; i++)
        poly(
          TONS[i],
          [...R[j][i], ...R[j][i + 1], ...R[j + 1][i + 1], ...R[j + 1][i]].map((v, k) => v + (k === 2 || k === 4 ? 0.3 : 0)),
        );
    /* ses laizes, sa ralingue, sa vergue */
    for (const i of [3, 6]) for (let j = 0; j < 3; j++) limb('#54466a', ...R[j][i], 0.35, ...R[j + 1][i], 0.35);
    for (let i = 0; i < n; i++) limb('#a797b4', ...R[3][i], 0.6, ...R[3][i + 1], 0.6);
    const [a, b] = [bord(-0.06, y0 - 2, 0), bord(1.06, y0 - 2, 0)];
    limb('#2b2136', ...a, 2.2, ...b, 2.6);
    limb('#4b3b50', a[0], a[1] - 1, 0.7, b[0], b[1] - 1.2, 0.8);
    for (let i = 0; i <= n; i += 2) limb('#8a7768', R[0][i][0], R[0][i][1] + 1, 0.4, R[0][i][0] + 0.4, R[0][i][1] - 4.4, 0.4);
  };
  /* le clair de lune (clair.js), dans l'air : ses rayons partent d'elle et s'ouvrent. Ceux que la voile n'arrête pas vont se poser.
     c.ou : où un niveau l'a peinte ; tant que ce n'est pas là d'où vient sa lumière, on n'en montre pas les rayons */
  let derniers = { cle: '', L: [] };
  function clairDeLune() {
    const c = m.clair,
      [e] = m.ecrans;
    if (!c?.montre || !e) return;
    const [X, Y] = c.lune,
      [x, y] = c.ou || c.lune,
      vus = c.k * cl(1.3 - Math.hypot(x - X, y - Y) / 90, 0, 1),
      [h0, h1] = c.montre,
      PAS = 5,
      cle = `${Math.round(e.y0)}`;
    if (vus < 0.02) return;
    /* jusqu'où va chacun : on ne le cherche que si la voile a bougé. 1 : jusqu'à elle ; plus : au-delà */
    if (derniers.cle !== cle || derniers.m !== m) {
      const L = [];
      for (let h = h0; h <= h1; h += PAS) {
        const [dx, dy] = [e.x - X, h - Y],
          pas = 5 / Math.hypot(dx, dy);
        let t = 1;
        if (h < e.y0 || h > e.y1) while (t < 6 && m.dist(X + dx * t, Y + dy * t) > 0) t += pas;
        L.push([h, t]);
      }
      derniers = { cle, m, L };
    }
    const lueur = (L, a) => {
      if (L.length < 2) return;
      poly('#a9d6ee', [x, y, ...L.flatMap(([h, t]) => [X + (e.x - X) * t, Y + (h - Y) * t])], a * vus);
    };
    g.save();
    g.globalCompositeOperation = 'lighter';
    /* ceux qui passent, ceux qu'elle arrête : des groupes de rayons voisins, plus pâles au bord */
    const { L } = derniers;
    for (let i = 0; i < L.length;) {
      let j = i;
      while (j < L.length && L[j][1] > 1 === L[i][1] > 1) j++;
      for (const [b, a] of [
        [0, 0.055],
        [1, 0.04],
        [3, 0.035],
      ])
        lueur(L.slice(i + b, j - b), a);
      i = j;
    }
    g.restore();
  }
  function filsDacier() {
    for (const q of m.voiles) {
      const t = q.treuil,
        [x, y] = q.poulie,
        y0 = q.haut - q.k;
      limb(FIL, x + 3, y, 0.5, q.x, y0 - 4, 0.5);
      limb(FIL, x - 3, y, 0.5, t.x, t.y, 0.5);
      rouet(x, y, 5, q.k / 6);
      toile(q);
      treuil(t);
    }
    for (const c of m.cables) {
      const [a, b] = [c.de, c.a],
        plein = m.lampe.croc === c.croc,
        /* sous le chariot, le câble fait un coude */
        y = x => c.haut(x) + (plein ? 4 : 2) * Math.exp(-(((x - c.x) / 38) ** 2)),
        n = 30;
      for (let i = 0; i < n; i++) {
        const [u, v] = [lp(a[0], b[0], i / n), lp(a[0], b[0], (i + 1) / n)];
        limb(FIL2, u, y(u) + 8, 0.35, v, y(v) + 8, 0.35);
        limb(FIL, u, y(u), 0.65, v, y(v), 0.65);
      }
      const t = c.treuil,
        Y = y(c.x);
      limb(FIL, a[0] - 4, a[1], 0.45, t.x - 5, t.y, 0.45);
      limb(FIL2, a[0] + 3, a[1] + 7, 0.4, t.x + 5, t.y, 0.4);
      poly(T0.fer, [c.x - 6, Y + 1, c.x + 6, Y + 1, c.x + 1.6, Y + 13, c.x - 1.6, Y + 13]);
      for (const s of [-1, 1]) rouet(c.x + s * 4, Y - 2, 3, c.x / 3);
      limb(FIL, c.x, Y + 12, 0.5, c.croc[0], c.croc[1] - 4, 0.5);
      crochet(c.croc);
      rouet(...a, 6.2, c.x / 6);
      rouet(...b, 6.2, c.x / 6);
      treuil(t);
    }
    for (const f of m.fils) {
      const t = f.treuil,
        a = -f.croc[1] / 5;
      limb(FIL, f.x, f.y, 0.5, f.x, f.croc[1] - 4, 0.5);
      limb(FIL, f.x + 4 * Math.sign(t.x - f.x), f.y - 2.5, 0.45, t.x, t.y - t.r + 1, 0.45);
      crochet(f.croc);
      rouet(f.x + 4 * Math.sign(t.x - f.x), f.y + 1, 4.6, a);
      /* le contrepoids, un sac de sable : il monte quand le crochet descend */
      const X = t.x + 5.5 * Math.sign(t.x - f.x),
        Y = lp(t.my - 6, t.y + 9, cl((f.croc[1] - f.haut) / (f.bas - f.haut), 0, 1));
      limb(FIL2, X, t.y, 0.4, X, Y - 4, 0.4);
      poly('#4d4152', [
        X - 1.2,
        Y - 4.4,
        X + 1.2,
        Y - 4.4,
        X + 3.6,
        Y + 1.6,
        X + 2.6,
        Y + 4.6,
        X - 2.6,
        Y + 4.6,
        X - 3.6,
        Y + 1.6,
      ]);
      poly('#67596a', [X - 1.2, Y - 4.4, X, Y - 4.4, X - 0.8, Y + 4.6, X - 2.6, Y + 4.6, X - 3.6, Y + 1.6]);
      treuil(t);
    }
  }
  /* une grille bombée, de profil, du bord (x0) à son sommet (x1) : des barreaux qui vont du sommet au bord, tenus par des cercles. Une main n'y passe pas. */
  const grille = (R, x0, x1) => {
    const P = (h, k) => [x0 + (x1 - x0) * Math.sqrt(1 - h * h), R * h * k],
      /* un fil : d'un seul trait */
      trace = (c, w, L) => {
        g.strokeStyle = c;
        g.lineWidth = 2 * w;
        g.lineJoin = 'round';
        g.beginPath();
        L.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
        g.stroke();
      },
      H = [0, 0.3, 0.58, 0.8, 0.94, 1];
    for (const k of [0.34, 0.68])
      for (const s of [-1, 1])
        trace(
          '#64758e',
          0.3,
          H.map(h => P(h, k * s)),
        );
    trace(
      '#64758e',
      0.3,
      H.map(h => P(h, 0)),
    );
    for (const h of [0.45, 0.82]) trace('#8f9bb0', 0.35, [P(h, -1), P(h, 1)]);
    trace('#aab6c8', 0.55, [...H.map(h => P(h, -1)).reverse(), ...H.map(h => P(h, 1))]);
  };
  /* ── les machines ── un ventilateur de profil : sa cage, et des pales qu'on voit s'ouvrir et se fermer en tournant */
  function ventilateur(f) {
    const { x, y, r: R } = f,
      an = Math.atan2(f.dir[1], f.dir[0]);
    if (f.pied) {
      limb(TOLE3, x - 7, f.pied, 1.6, x, y, 1.4);
      limb(TOLE3, x + 7, f.pied, 1.6, x, y, 1.4);
      rect(TOLE2, x - 11, f.pied - 2, 22, 2);
    }
    at(x, y, 1, an, () => {
      poly(TOLE3, [-9, -4, -2, -5, -2, 5, -9, 4]);
      rect(TOLE2, -9, -4, 6, 1.4);
      const n = 5;
      for (let i = 0; i < n; i++) {
        const a = f.a + (i / n) * TAU,
          s = Math.sin(a) * (R - 3.5),
          c = Math.cos(a),
          e = 0.8 + 1.7 * Math.abs(c);
        poly(c > 0 ? '#7e90a8' : '#4a5b73', [c - 0.7, 0, c + e, s * 0.55, c + e * 0.7, s, c - 1, s * 0.96, c - e * 0.5, s * 0.4]);
      }
      disc(TOLE2, 0.5, 0, 2.6, 2.6, 8);
      grille(R, -2, -9);
      grille(R, 2, 6.4);
      /* le tambour : une bande de tôle, large comme la main, et ses boulons */
      for (const s of [-1, 1]) {
        rect(TOLE, -3, s * R - 1.5, 6, 3);
        rect(TOLE2, -3, s * R - 1.5, 6, 0.9);
        for (const u of [-1.8, 1.8]) disc('#8f9bb0', u, s * R + 0.3, 0.45, 0.45, 5);
      }
    });
    if (f.prise) {
      limb(TOLE3, f.prise[0], f.prise[1], 1, x, y, 1);
      roue(...f.prise, f.tour(), 5);
    }
  }
  /* le vent se voit à ce qu'il emporte : des traits fins qui filent dans le jet, et finissent où il s'arrête */
  function jet(f) {
    if (f.v < 1) return;
    const [dx, dy] = f.dir;
    for (let i = 0; i < 16; i++) {
      const s = ((i * 0.618) % 1) * 1.7 - 0.85,
        L = f.brins[Math.round(((s + 1) / 2) * (f.brins.length - 1))],
        p = (HZ(i, 21) + ((m.t * f.v * 9) / 260) * (0.8 + HZ(i, 22) * 0.4)) % 1,
        u = 6 + p * (f.P - 10),
        l0 = 8 + f.v * 0.7;
      if (u > L) continue;
      const pt = v => {
          const w = (f.r + EVASE * v) * s + Math.sin(v * 0.05 + i * 2 + m.t * 2) * 1.2;
          return [f.x + dx * v - dy * w, f.y + dy * v + dx * w];
        },
        a = pt(Math.max(3, u - l0)),
        b = pt(Math.max(3, u - l0 * 0.5)),
        c = pt(Math.min(L, u)),
        k = Math.min(0.5, f.v * 0.022) * (1 - p) * Math.min(1, p * 8);
      poly('#a9c6d8', [...a, b[0] - dy * 0.45, b[1] + dx * 0.45, ...c, b[0] + dy * 0.45, b[1] - dx * 0.45], k);
    }
  }
  /* une roue à aubes : derrière l'eau, les pales et les deux cercles qui les tiennent */
  function aubes(w) {
    const { x, y, r: R, n } = w;
    if (!VU(x, R + 20)) return;
    let sol = y + R;
    while (sol < m.LH + 40 && m.dist(x, sol) > 0) sol += 2;
    for (const s of [-1, 1]) {
      limb(T0.bois3, x + s * R * 0.75, sol, 2.4, x, y, 2);
      limb(T0.bois, x + s * R * 0.75 - 0.6, sol, 0.8, x - 0.5, y, 0.7);
    }
    at(x, y, 1, w.a, () => {
      for (let i = 0; i < n; i++)
        at(0, 0, 1, (i / n) * TAU, () => {
          limb(T0.bois3, 0, 0, 1.2, R * 0.94, 0, 1);
          limb(T0.bois, 0, -0.4, 0.5, R * 0.94, -0.3, 0.4);
          poly(T0.bois2, [R * 0.6, -1.5, R, -1.9, R, 1.9, R * 0.6, 1.5]);
          poly(T0.bois4, [R * 0.6, -1.5, R, -1.9, R, -0.9, R * 0.6, -0.6]);
        });
      for (const q of [0.62, 0.9])
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU,
            b = ((i + 1) / n) * TAU;
          limb(T0.bois3, Math.cos(a) * R * q, Math.sin(a) * R * q, 1.1, Math.cos(b) * R * q, Math.sin(b) * R * q, 1.1);
          limb(
            T0.bois2,
            Math.cos(a) * R * q,
            Math.sin(a) * R * q - 0.3,
            0.45,
            Math.cos(b) * R * q,
            Math.sin(b) * R * q - 0.3,
            0.45,
          );
        }
      disc(T0.fer, 0, 0, 4, 4, 8);
      disc('#4b617e', 0, 0, 2.2, 2.2, 8);
    });
  }
  /* la courroie : deux brins tangents, et les coutures qui défilent */
  function courroie(ax, ay, ar, bx, by, br, u) {
    const d = Math.hypot(bx - ax, by - ay) || 1,
      nx = -(by - ay) / d,
      ny = (bx - ax) / d;
    for (const s of [-1, 1]) {
      const p = [ax + nx * ar * s, ay + ny * ar * s],
        q = [bx + nx * br * s, by + ny * br * s];
      limb('#2a2430', ...p, 0.8, ...q, 0.8);
      for (let k = 0; k < d; k += 14) {
        const t = ((((k + s * u) % d) + d) % d) / d;
        disc('#8a7560', lp(p[0], q[0], t), lp(p[1], q[1], t), 0.8, 0.8, 4);
      }
    }
    disc(T0.bois3, ax, ay, ar, ar, 9);
    disc(T0.bois3, bx, by, br, br, 9);
    disc(T0.bois2, bx, by, br * 0.6, br * 0.6, 9);
  }
  function machines() {
    for (const c of m.courants)
      for (const [x, y] of [c.de, c.a]) {
        /* d'où vient la rivière, et où elle s'en va : une arche, une grille */
        const s = x < (c.de[0] + c.a[0]) / 2 ? -1 : 1,
          X = x + s * 5;
        poly('#060c16', [X - 6, y + 4, X - 6, y - 26, X - 3, y - 31, X + 3, y - 31, X + 6, y - 26, X + 6, y + 4]);
        for (let i = -1; i <= 1; i++) rect(TOLE2, X + i * 3.4 - 0.5, y - 29, 1, 33);
      }
    for (const w of m.roues) {
      aubes(w);
      m.souffles.forEach(
        f => f.roue === m.roues.indexOf(w) && courroie(w.x, w.y, 6, f.x - f.dir[0] * 6, f.y - f.dir[1] * 6, 3.5, w.a * 6),
      );
      if (w.porte != null) {
        const v = m.vantaux[w.porte];
        limb('#8f9bb0', w.x, w.y, 0.5, v.x, v.y0 - v.h + 5, 0.5);
      }
    }
    for (const f of m.souffles) if (VU(f.x, 60)) ventilateur(f);
  }
  const manivelle = t => {
    const [X, Y] = poignee(t);
    limb(T0.fer, t.x, t.y, 1.5, X, Y, 1.2);
    limb('#4b617e', t.x, t.y, 0.6, X, Y, 0.5);
    disc(T0.fer, t.x, t.y, 2, 2, 7);
    disc(T0.bois3, X, Y, 1.9, 1.9, 7);
    disc(T0.bois4, X - 0.2, Y - 0.2, 1.2, 1.2, 7);
  };
  function miroirs() {
    for (const q of m.miroirs) {
      if (q.vise != null) q.a = lp(q.a, q.vise, 0.12);
      {
        const y = q.pied,
          g = Math.sin(q.a * 2.5) * 4;
        limb(T0.fer, q.x, y, 1.7, q.x, q.y + 2, 1.2);
        limb('#24344a', q.x - 0.5, y - 2, 0.5, q.x - 0.4, q.y + 4, 0.4);
        poly(T0.fer, [q.x - 7, y + 0.5, q.x + 7, y + 0.5, q.x + 2.5, y - 4, q.x - 2.5, y - 4]);
        limb(T0.bois3, q.x - g, y - 20, 1.1, q.x + g, y - 21, 1.1);
        disc(T0.bois2, q.x, y - 20.5, 1.8, 1.8, 7);
      }
    }
    verres();
  }
  /* la plaque et son verre. On les repeint par-dessus les rais : la lumière qui arrive et celle qui repart se rejoignent sous le verre. */
  function verres() {
    for (const q of m.miroirs)
      at(q.x, q.y, 1, q.a, () => {
        poly(T0.bois3, [-3, -11, 0, -12, 0, 12, -3, 11]);
        poly(q.on > 0.3 ? '#f7f1cf' : '#7fa3b8', [0, -10.5, 1.8, -6, 2.2, 0, 1.8, 6, 0, 10.5]);
        poly(q.on > 0.3 ? '#ffffff' : '#b5cfdb', [0.4, -8, 1.6, -4, 1.5, 0, 0.4, -2]);
      });
  }
  /* les rais : chauds s'ils viennent d'une flamme, froids s'ils viennent de la lune */
  function rais() {
    g.globalCompositeOperation = 'lighter';
    const long = (x0, y0, x1, y1, c, A) => {
      const d = g.createLinearGradient(x0, y0, x1, y1);
      for (const [u, a] of A) d.addColorStop(cl(u, 0, 1), `rgba(${c},${a.toFixed(4)})`);
      return d;
    };
    /* une nappe : trois polygones emboîtés, tendus entre ses brins ; le bord est pâle, le cœur plus clair. Elle commence et finit là où ses brins commencent et finissent : sur le biais du miroir, sur la peau de l'eau, sur la forme d'une pierre. */
    const nappe = (A, B, c, T, part) => {
      const n = A.length;
      for (let e = 0; e < 3; e++) {
        const i = e,
          j = n - 1 - e;
        if (j <= i && e) break;
        const p = [],
          ux = A[j][0] - A[i][0],
          uy = A[j][1] - A[i][1],
          L = Math.hypot(ux, uy),
          dx = B[i][0] - A[i][0],
          dy = B[i][1] - A[i][1],
          D = Math.hypot(dx, dy) || 1,
          w = n === 1 ? 1.3 : 0.7,
          ox = L ? (ux / L) * w : (-dy / D) * w,
          oy = L ? (uy / L) * w : (dx / D) * w;
        p.push(A[i][0] - ox, A[i][1] - oy);
        for (let k = i + 1; k < j; k++) p.push(A[k][0], A[k][1]);
        p.push(A[j][0] + ox, A[j][1] + oy, B[j][0] + ox, B[j][1] + oy);
        for (let k = j - 1; k > i; k--) p.push(B[k][0], B[k][1]);
        p.push(B[i][0] - ox, B[i][1] - oy);
        const M = A[n >> 1],
          Z = B[n >> 1];
        g.fillStyle = long(
          M[0],
          M[1],
          Z[0],
          Z[1],
          c,
          T.map(([u, a]) => [u, a * part[e]]),
        );
        tracer(p);
      }
    };
    /* la lune sur le miroir : elle vient du ciel et finit exactement sur le verre */
    for (const q of m.miroirs)
      if (q.ciel > 0.02 && VU(q.x, 120)) {
        const [a, b] = m.lune,
          h = 190,
          A = [],
          B = [];
        for (let i = 0; i < 7; i++) {
          const o = (i / 3 - 1) * 9.5,
            x = q.x - Math.sin(q.a) * o,
            y = q.y + Math.cos(q.a) * o;
          A.push([x, y]);
          B.push([x - a * h, y - b * h]);
        }
        nappe(
          A,
          B,
          '74,122,166',
          [
            [0, 0.3 * q.ciel],
            [0.35, 0.17 * q.ciel],
            [0.7, 0.06 * q.ciel],
            [1, 0],
          ],
          [0.4, 0.32, 0.28],
        );
      }
    const G0 = new Map();
    for (const R of m.rais) {
      const k = m.miroirs.indexOf(R.q) * 2 + (R.lune ? 1 : 0);
      if (!G0.has(k)) G0.set(k, []);
      G0.get(k).push(R);
    }
    for (const G1 of G0.values()) {
      const c = G1[0].lune ? '84,142,178' : '206,164,82',
        T = G1.map(R => {
          const L = [[]];
          for (const p of R.P) {
            const l = L.at(-1),
              z = l.at(-1);
            if (z && l.length > 1 && Math.hypot(z[0] - p[0], z[1] - p[1]) <= 0.02) L.push([p]);
            else l.push(p);
          }
          return L;
        });
      for (let j = 0; j < 4; j++) {
        let i = 0;
        while (i < G1.length) {
          if (!T[i][j] || T[i][j].length < 2) {
            i++;
            continue;
          }
          const dir = l => {
              const A = l[0],
                B = l.at(-1),
                d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
              return [(B[0] - A[0]) / d, (B[1] - A[1]) / d];
            },
            S = [T[i][j]];
          let k = i + 1;
          while (k < G1.length && G1[k].rang === G1[k - 1].rang + 1 && T[k][j]?.length > 1) {
            const u = dir(S.at(-1)),
              v = dir(T[k][j]),
              a = S.at(-1)[0],
              b = T[k][j][0];
            if (u[0] * v[0] + u[1] * v[1] < 0.99 || Math.hypot(a[0] - b[0], a[1] - b[1]) > 9) break;
            S.push(T[k][j]);
            k++;
          }
          const M = S[S.length >> 1],
            A = M[0],
            Z = M.at(-1),
            L = Math.hypot(Z[0] - A[0], Z[1] - A[1]) || 1,
            F = S.reduce((s, l) => s + l[0][2], 0),
            f0 = M[0][2] || 1,
            T1 = M.map(p => [
              Math.hypot(p[0] - A[0], p[1] - A[1]) / L,
              Math.min(0.62, (p[2] / f0) * F * (m.dedans(p[0], p[1] + 1) ? 0.62 : 0.4)),
            ]);
          nappe(
            S.map(l => l[0]),
            S.map(l => l.at(-1)),
            c,
            T1,
            [0.38, 0.33, 0.29],
          );
          /* des poussières y passent */ const nx = -(Z[1] - A[1]) / L,
            ny = (Z[0] - A[0]) / L;
          for (let q = 0; q < Math.min(12, L / 16); q++) {
            const u = (q * 0.37 + m.t * 0.035 * (1 + (q % 3))) % 1,
              w = Math.sin(q * 2.4 + m.t * 0.7) * 6,
              X = lp(A[0], Z[0], u) + nx * w,
              Y = lp(A[1], Z[1], u) + ny * w;
            if (m.dedans(X, Y)) continue;
            poly(
              G1[0].lune ? '#cfe6f2' : '#ffe6b0',
              [X - 0.7, Y, X, Y - 0.7, X + 0.7, Y, X, Y + 0.7],
              (0.35 + 0.3 * Math.sin(m.t * 2 + q)) * Math.min(1, F * 0.8),
            );
          }
          i = k;
        }
      }
    }
    g.globalCompositeOperation = 'source-over';
  }
  r.dessine = (m0, P0, o) => {
    /* il y a plusieurs vues (le jeu, les aperçus) : chacune reprend sa toile avant de peindre */
    G = g;
    /* en pause, l'image ne bouge plus du tout, la vue non plus */
    const suit = o.fige ? 0 : 1;
    m = m0;
    P = P0;
    r.scene = { m, P, o };
    const cr = m.crabe,
      mn = cr?.mene && !cr.sac;
    if (P.absent) {
      const a = r.vh0 / r.vw0;
      r.vw = Math.max(m.LW, 200 / a);
      r.vh = r.vw * a;
      r.zoom = 1;
    } else if (r.vw0) {
      r.zoom = lp(r.zoom || 1, mn ? 0.7 : P.mode === 'miroir' ? 1.18 : m.sc.large || 1, r.saut ? 1 : 0.07 * suit);
      /* la loupe de celui qui regarde : de tout près, jusqu'à voir la salle entière */
      r.ampleur = Math.max(1.3, (m.LW + 90) / (r.vw0 * r.zoom));
      r.recul = lp(r.recul || 1, r.loupe || 1, r.saut ? 1 : 0.14 * suit);
      r.vw = r.vw0 * r.zoom * r.recul;
      r.vh = r.vh0 * r.zoom * r.recul;
    }
    r.penche = 0;
    r.droit = r.hz = null;
    /* un niveau peut dire lui-même ce qu'on voit */
    if (m.sc.decor?.cadrer) {
      m.sc.decor.cadrer(r, P, m, r.saut ? 1 : suit);
      r.saut = 0;
      peindre(cv.width / r.vw, o);
      return;
    }
    const k = cv.width / r.vw,
      mi = P.mode === 'miroir' && P.etat?.f,
      /* une mèche qui court, ce qui vient de sauter : on regarde là-bas */
      feu = m.eclats.find(e => e.boum) || m.flammes.find(f => f.meche && f.tete),
      vx = mn
        ? cr.x
        : feu
          ? P.x + cl((feu.x - P.x) * 0.6, -r.vw * 0.36, r.vw * 0.36)
          : mi
            ? P.x + cl((mi[0] - P.x) * 0.55, -r.vw * 0.36, r.vw * 0.36)
            : P.x + P.f * 22,
      vy = mn ? cr.y + 14 : P.y,
      ax = vx - r.vw / 2,
      /* la vue descend avec elle : on voit toujours où elle pose les pieds */ bas = cl((mn ? cr.y : P.y) + 20, 200, 232),
      ay = cl(vy - r.vh * 0.66, Math.min(0, 200 - r.vh) - 60, bas - r.vh);
    r.cx = r.saut ? ax : lp(r.cx, ax, 0.06 * suit);
    r.cy = r.saut ? ay : lp(r.cy, ay, 0.07 * suit);
    r.saut = 0;
    r.cx = r.vw > m.LW + 28 ? (m.LW - r.vw) / 2 : cl(r.cx, -14, m.LW + 14 - r.vw);
    if (P.absent) {
      r.cx = (m.LW - r.vw) / 2;
      r.cy = 198 - r.vh;
    }
    peindre(k, o);
  };
  /* Doriane, et ce qu'elle tient. teinte : la lumière qu'elle reçoit */
  function elle(teinte) {
    const l = m.lampe;
    RONDE = 1;
    TEINTE = teinte;
    dessineOriane(P, m);
    TEINTE = null;
    RONDE = 0;
    /* ses doigts se referment sur ce qu'elle tient */
    const poing = () => {
      const h = P.main;
      poly(l.lum > 0.2 ? '#eb9' : '#b87', [
        h[0] - 1.3,
        h[1] - 1,
        h[0] + 1.3,
        h[1] - 1.2,
        h[0] + 1.5,
        h[1] + 0.8,
        h[0] - 1.2,
        h[1] + 1,
      ]);
    };
    if (P.porte) {
      objet(P.porte);
      if (P.porte.manche) poing();
    }
    if (l.tenue) {
      lanterne();
      poing();
    }
  }
  /* la même, là où un niveau le demande : sur cette toile, dans le repère où elle est */
  r.elle = (teinte, toile) => {
    const avant = [g, G];
    g = G = toile;
    elle(teinte);
    [g, G] = avant;
  };
  /* sa lanterne, quand elle l'a posée */
  r.lanterne = toile => {
    const avant = [g, G];
    g = G = toile;
    if (!m.lampe.tenue) lanterne();
    [g, G] = avant;
  };
  /* l'image se penche (r.penche, un angle) autour de son milieu. Le cadre s'élargit d'autant : les coins ne sont jamais vides. r.droit : ce qu'il était, avant. */
  function pencher() {
    const a = r.penche;
    if (!a) return;
    const [c, s] = [Math.cos(a), Math.sin(a)],
      [x, y] = [r.cx + r.vw / 2, r.cy + r.vh / 2];
    r.droit = { cx: r.cx, cy: r.cy, vw: r.vw, vh: r.vh };
    [r.vw, r.vh] = [r.vw * Math.abs(c) + r.vh * Math.abs(s), r.vw * Math.abs(s) + r.vh * Math.abs(c)];
    [r.cx, r.cy] = [x - r.vw / 2, y - r.vh / 2];
    return () => {
      g.translate(x, y);
      g.rotate(a);
      g.translate(-x, -y);
    };
  }
  function peindre(k, o) {
    const [x0, y0] = [r.cx, r.cy],
      tourner = pencher();
    cam = [r.cx, r.cy];
    /* un niveau a son décor à lui : il peint ce qui est derrière, puis la lumière et ce qui est devant */
    const decor = m.sc.decor,
      l = m.lampe;
    g.setTransform(k, 0, 0, k, 0, 0);
    allumer();
    if (!decor) fond();
    /* le sol tremble */
    const tremble = 3.2 * m.secousse ** 2;
    g.setTransform(k, 0, 0, k, (-x0 + Math.sin(m.t * 83) * tremble) * k, (-y0 + Math.sin(m.t * 67 + 1) * tremble) * k);
    tourner?.();
    decor?.derriere(g, r, m, P);
    /* la clarté dans l'air. Douce, elle n'a pas besoin de finesse : on la peint trois fois plus petit, puis on la pose d'un coup. */
    if (!decor) {
      const eclairerLAir = q => {
        refaites = 0;
        for (const f of feux) {
          const [R, c, a0] = f.air,
            a = a0 * 1.35;
          if (f.s === 'lampe' || f.s === 'torche')
            clarteGardee(f, f.air, a, q, 1 + 0.02 * Math.sin(m.t * (f.s === 'lampe' ? 13 : 7) + f.o.x));
          else nimbe(f.x, f.y, R, c, a * f.k);
        }
      };
      if ([1, 8, 9].includes(r.halo) && (r.halo === 1 || r.net < 0.75)) {
        const q = k / 3,
          W = Math.ceil(cv.width / 3) + 1,
          H = Math.ceil(cv.height / 3) + 1,
          c = (voile ??= document.createElement('canvas')).getContext('2d');
        if (voile.width !== W || voile.height !== H) {
          voile.width = W;
          voile.height = H;
        }
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalCompositeOperation = 'source-over';
        c.clearRect(0, 0, W, H);
        c.setTransform(q, 0, 0, q, -r.cx * q, -r.cy * q);
        c.globalCompositeOperation = 'screen';
        const g1 = g;
        g = c;
        eclairerLAir(q);
        g = g1;
        g.save();
        g.setTransform(3, 0, 0, 3, 0, 0);
        g.imageSmoothingQuality = 'high';
        g.globalCompositeOperation = 'screen';
        g.drawImage(voile, 0, 0);
        g.restore();
      } else {
        g.globalCompositeOperation = 'screen';
        eclairerLAir(k);
        g.globalCompositeOperation = 'source-over';
      }
    }
    if (!decor) charpente();
    /* un lieu en profondeur pose lui-même ce qu'il contient, plan par plan : r.morceau */
    if (!decor?.parMorceaux) contenu(decor);
    decor?.devant(g, r, m, P);
    if (!decor?.parMorceaux) invite(o);
    if (o.vue) dessous(nappes);
  }
  /* un autre lieu que celui du moment, peint sur cette toile-là, dans le repère qu'on y a posé ; il a son décor à lui. cadre : ce qu'on en voit ; cadre.droit : ce même cadre avant qu'il se penche */
  r.ailleurs = (toile, m1, P1, cadre) => {
    const avant = [g, G, cam, m, P],
      { cx, cy, vw, vh, droit, hz } = r,
      { decor } = m1.sc;
    g = G = toile;
    [m, P] = [m1, P1];
    Object.assign(r, { droit: null }, cadre);
    cam = [r.cx, r.cy];
    allumer();
    decor.derriere(g, r, m, P);
    contenu(decor);
    decor.devant(g, r, m, P);
    [g, G, cam, m, P] = avant;
    Object.assign(r, { cx, cy, vw, vh, droit, hz });
    allumer();
  };
  /* ce qui vit là : les machines, l'eau, les choses, elle. decor : ce que le lieu peint au milieu de tout cela */
  function contenu(decor) {
    const l = m.lampe;
    machines();
    miroirs();
    rais();
    verres();
    clairDeLune();
    const L = (nappes = m.contours(r.cx, r.cx + r.vw));
    /* ce qui restait d'eau est rendu à la mer, là où elle est revenue */
    if (m.mer) {
      g.save();
      g.beginPath();
      g.rect(r.cx - 40, r.cy - 40, r.vw + 80, m.mer.y - r.cy + 40);
      g.clip();
      eau(L);
      g.restore();
    } else eau(L);
    /* ce qui est fait d'eau passe, comme elle, derrière la roche et les choses */
    for (const e of m.ennemis || []) e.dessine(r);
    for (const s of m.sabliers) sablier(s);
    for (const t of m.torches) if (VU(t.x)) t.dessin ? t.dessin(g, t) : torche(t);
    if (!decor) filsDacier();
    /* une mèche passe derrière ce qu'elle traverse */
    for (const c of m.cordes) if (c.meche) corde(c);
    for (const b of m.corps) if (!b.lampe && !b.bete && b !== P.porte) objet(b);
    if (decor) decor.roches?.(g, r, m, P);
    else roches();
    reserves();
    m.etats.dessiner();
    if (decor) filsDacier();
    for (const c of m.cordes) if (!c.meche) decor?.corde && !c.brule ? decor.corde(g, c) : corde(c);
    incendies();
    if (m.crabe && !m.crabe.sac) dessineCrabe(m.crabe, clair(m.crabe.x, m.crabe.y) > 0.06, m.t);
    for (const t of m.treuils) if (!t.bob && VU(t.x, 40)) manivelle(t);
    if (P.absent) for (const q of m.fanaux) fanal(q);
    else if (!l.tenue && VU(l.x)) lanterne();
    /* un niveau peut dire de quelle lumière elle est éclairée, là où elle est ; et la peindre lui-même, quand elle passe derrière le décor */
    const sienne = decor?.teinte?.(P.x, P.y - 22) ?? null;
    P.absent || decor?.ailleurs?.()
      ? 0
      : P.im > 0.03 && L.length
        ? mouiller(L, P.x, P.y - 10, l.lum > 0.2 && Math.hypot(l.x - P.x, l.y - P.y) < 50 ? T0.vive : T0.eau, () => elle(sienne))
        : elle(sienne);
    m.etats.voiler();
    for (const e of m.ennemis || []) e.dessus?.();
    if (m.mouette) dessineMouette(m.mouette, clair(m.mouette.x, m.mouette.y) > 0.03, m.t);
    for (const e of m.eclats)
      if (e.vapeur) {
        const u = e.t / 1.6;
        for (let i = 0; i < 5; i++) {
          const v = Math.min(1, u * 1.3 - i * 0.06);
          if (v <= 0) continue;
          const X = e.x + Math.sin(i * 2.1 + e.t * 3) * (3 + v * 7),
            Y = e.y - v * (26 + i * 5),
            q = (1.5 + v * 4.5) * (1 - v * 0.3);
          poly(
            '#b9cbd6',
            [
              X - q,
              Y,
              X - q * 0.4,
              Y - q * 0.8,
              X + q * 0.6,
              Y - q * 0.7,
              X + q,
              Y + q * 0.1,
              X + q * 0.3,
              Y + q * 0.8,
              X - q * 0.6,
              Y + q * 0.6,
            ],
            0.5 * (1 - v),
          );
        }
      }
    for (const e of m.eclats)
      if (e.peau) {
        /* la peau claque : des lambeaux recourbés qui s'enroulent et tombent */ const u = e.t / 0.6,
          R = e.peau,
          z = (1 - u) ** 1.5;
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047 + e.x * 0.7,
            d = R * (0.95 + 1.3 * (1 - (1 - u) ** 3)),
            x = e.x + e.vx * e.t * 0.6 + Math.cos(a) * d,
            y = e.y + e.vy * e.t * 0.6 + Math.sin(a) * d + 190 * e.t * e.t,
            h = a + 1.57 + u * (i % 2 ? 7 : -6),
            l = R * 0.42 * z + 0.6;
          if (m.dist(x, y) < 1) continue;
          const P0 = [];
          for (let k = -2; k <= 2; k++) {
            const s = k / 2;
            P0.push([
              x + Math.cos(h) * s * l - Math.sin(h) * (s * s) * l * 0.6,
              y + Math.sin(h) * s * l + Math.cos(h) * (s * s) * l * 0.6,
            ]);
          }
          for (let k = 0; k < 4; k++)
            limb(i % 2 ? '#c8563f' : '#a8422f', P0[k][0], P0[k][1], 0.9, P0[k + 1][0], P0[k + 1][1], 0.9);
        }
      }
    for (const e of m.eclats)
      if (e.boum) boum(e);
      else if (!e.vapeur && !e.peau) {
        const u = e.t / 0.6;
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + e.x;
          poly(
            e.c || '#e2c68e',
            [
              e.x + Math.cos(a) * u * 12,
              e.y + Math.sin(a) * u * 9 + u * u * 12,
              e.x + Math.cos(a) * u * 12 + 1.5,
              e.y + Math.sin(a) * u * 9 + u * u * 12 + 0.6,
              e.x + Math.cos(a) * u * 12 + 0.4,
              e.y + Math.sin(a) * u * 9 + u * u * 12 + 1.5,
            ],
            1 - u,
          );
        }
      }
    pluie();
    for (const f of m.souffles) jet(f);
    if (m.vent)
      for (let i = 0; i < 9; i++) {
        const v = Math.sign(m.vent),
          x = r.cx + ((((HZ(i, 1) * r.vw + m.t * (60 + HZ(i, 2) * 50) * Math.abs(m.vent) * 0.12 * v) % r.vw) + r.vw) % r.vw),
          y = r.cy + HZ(i, 3) * r.vh * 0.85,
          l0 = 10 + HZ(i, 4) * 22;
        poly(
          '#9fc0d4',
          [x, y, x + l0 * 0.5, y - 0.5 + Math.sin(m.t * 2 + i), x + l0, y + 0.2, x + l0 * 0.5, y + 0.3 + Math.sin(m.t * 2 + i)],
          cl(Math.abs(m.vent) * 0.035, 0, 0.4),
        );
      }
    // où va le crabe, et s'il ne trouve pas de chemin
    {
      const c = m.crabe;
      if (c && c.but) {
        const q = 2.6 + Math.sin(m.t * 8) * 0.6,
          { x, y } = c.but,
          k = c.non > 0 ? '#8fa0b8' : '#ff7a4a';
        poly(k, [x, y - q * 1.5, x + q, y, x, y + q * 1.5, x - q, y], 0.9);
      }
      if (c && c.non > 0) {
        const x = c.x,
          y = c.y - 17;
        poly('#e9ecf2', [x - 4, y - 5, x + 4, y - 5, x + 4, y + 2, x + 1, y + 2, x, y + 4.5, x - 1, y + 2, x - 4, y + 2]);
        limb('#c8412f', x - 2, y - 3.3, 0.6, x + 2, y + 0.4, 0.6);
        limb('#c8412f', x + 2, y - 3.3, 0.6, x - 2, y + 0.4, 0.6);
      }
    }
    {
      const c = m.crabe;
      if (c?.mene && !c.sac) {
        const x = c.x + c.nx * 17,
          y = c.y - 15 + Math.sin(m.t * 5) * 1;
        poly('#ffb43c', [x - 3.2, y - 3, x + 3.2, y - 3, x, y + 1.2]);
      }
    }
    if (P.assaillie > 0.05)
      poly('#c8412f', [
        P.x - 9,
        P.y - 46,
        P.x - 9 + 18 * P.assaillie,
        P.y - 46,
        P.x - 9 + 18 * P.assaillie,
        P.y - 44,
        P.x - 9,
        P.y - 44,
      ]);
  }
  /* la pluie : des traits fins, penchés comme elle tombe ; à l'arrivée, un petit éclat. Il y en a des centaines : par paquets de même clarté, chacun d'un seul geste. */
  function pluie() {
    const paquets = new Map(),
      ajouter = (z, a, p) => {
        const c = z > 0.15 ? '#d8e6ea' : '#7f9dbd',
          al = Math.round(a * 10) / 10,
          cle = c + al;
        if (!al) return;
        if (!paquets.has(cle)) paquets.set(cle, { c, al, L: [] });
        paquets.get(cle).L.push(p);
      };
    for (const q of m.gouttesPluie || []) {
      if (!VU(q.x, 10)) continue;
      const z = clair(q.x, q.y),
        al = 0.5 + 0.4 * z;
      if (q.t) {
        const u = q.t / 0.16,
          v = q.y - u * 2.5 * (1 - u) * 3;
        for (const s of [-1, 1])
          ajouter(z, al * (1 - u), [
            [q.x + s * u * 3, v - 1],
            [q.x + s * (u * 3 + 0.9), v - 0.6],
            [q.x + s * u * 3, v - 0.2],
          ]);
        continue;
      }
      const v = Math.hypot(q.vx, q.vy),
        a = q.vx / v,
        b = q.vy / v;
      ajouter(z, al, [
        [q.x - b * 0.42, q.y + a * 0.42],
        [q.x + b * 0.42, q.y - a * 0.42],
        [q.x - a * q.l * 1.5, q.y - b * q.l * 1.5],
      ]);
    }
    for (const { c, al, L } of paquets.values()) {
      g.globalAlpha = al;
      g.fillStyle = c;
      chemin(L);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  /* un morceau du monde [gauche, haut, droite, bas], peint sur cette toile dans le repère qu'on y a posé ; comme si on ne regardait que lui. lieu : ce qu'il faut savoir pour la peindre, elle (teinte, ailleurs) */
  r.morceau = (toile, [x0, y0, x1, y1], lieu, o) => {
    const avant = [g, G, cam, r.cx, r.cy, r.vw, r.vh];
    g = G = toile;
    [r.cx, r.cy, r.vw, r.vh] = [x0, y0, x1 - x0, y1 - y0];
    cam = [x0, y0];
    allumer();
    g.save();
    g.beginPath();
    g.rect(x0, y0, x1 - x0, y1 - y0);
    g.clip();
    contenu(lieu);
    if (!lieu.ailleurs()) invite(o);
    g.restore();
    [g, G, cam, r.cx, r.cy, r.vw, r.vh] = avant;
  };
  /* ce que ferait la touche action, quand il y a quelque chose à faire. r.grain : plus l'image est petite, plus le signe y est grand. decor.montre(x, y) : où ce lieu fait voir ce qui est là, s'il le montre ailleurs (dans un miroir) */
  function invite({ but }) {
    if (!but || but.discret || P.pousse > 0 || P.geste) return;
    const [x, Y] = m.sc.decor?.montre?.(but.x, but.y - 9) ?? [but.x, but.y - 9],
      q = (2.3 + Math.sin(m.t * 5) * 0.5) * (r.grain || 1);
    poly('#fff3c4', [x, Y - q * 1.4, x + q * 0.8, Y, x, Y + q * 1.4, x - q * 0.8, Y], 0.9);
  }
  function dessous(L) {
    /* les colonnes de la simulation : leur contenu, et la vitesse qui passe de l'une à l'autre */ const e = m.eau;
    for (let k = 0; k < e.V.length; k++) {
      const x = e.xc(e.col[k]);
      if (e.V[k] <= 0.5 || !VU(x)) continue;
      rect(e.PHI[k] > 1 ? '#ffb43c' : '#7fe3ff', x - 0.25, e.Y[k], 0.5, e.sol[k] - e.Y[k], 0.35);
    }
    for (let i = 0; i < e.U.length; i += 2) {
      const a = e.A[i],
        x = e.xc(e.col[a]) + e.DX / 2;
      if (e.HF[i] < 2 || Math.abs(e.U[i]) < 2 || !VU(x)) continue;
      const y = (e.Y[a] + e.sol[a]) / 2;
      limb('#fff3c4', x, y, 0.5, x + cl(e.U[i] * 0.12, -12, 12), y, 0.2);
    }
    for (const q of e.gouttes) disc('#ffb43c', q.x, q.y, 0.8, 0.8, 4);
    g.lineWidth = 0.5;
    g.strokeStyle = '#fff';
    chemin(L);
    g.stroke();
    g.strokeStyle = '#7dff9a';
    for (const b of m.corps) {
      if (!VU(b.x, 60)) continue;
      g.globalAlpha = b.B.isAwake() ? 1 : 0.35;
      g.beginPath();
      b.contour.forEach((q, i) => {
        const [x, y] = m.monter(b, ...q);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      g.closePath();
      g.stroke();
    }
    g.globalAlpha = 1;
    for (const c of m.cordes)
      for (let i = 0; i < c.x.length; i++) {
        const z = cl((c.ten || 0) / 260, 0, 1);
        disc(z > 0.6 ? '#ff5a7a' : z > 0.2 ? '#ffb43c' : '#7dff9a', c.x[i], c.y[i], 0.9, 0.9, 4);
      }
    g.strokeStyle = '#ffb43c';
    for (const l of m.lumieres) {
      if (!l.vue) continue;
      g.beginPath();
      for (let i = 0; i < l.vue.length; i++) {
        const a = (i / l.vue.length) * TAU,
          d = Math.min(l.R, l.vue[i]);
        i ? g.lineTo(l.x + Math.cos(a) * d, l.y + Math.sin(a) * d) : g.moveTo(l.x + d, l.y);
      }
      g.closePath();
      g.stroke();
    }
    if (P.sol) {
      g.strokeStyle = '#ff5a7a';
      g.beginPath();
      g.moveTo(P.sol.x, P.sol.y);
      g.lineTo(P.sol.x + P.sol.nx * 9, P.sol.y + P.sol.ny * 9);
      g.stroke();
    }
  }
  return r;
}
