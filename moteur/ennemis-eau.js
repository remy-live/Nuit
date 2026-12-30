/* ═════════════ LES ENNEMIS D'EAU ═════════════
   Ils sont faits d'eau : comme elle, ils vont vers la lumière, la plus proche, la plus forte. Ils ne veulent pas de mal ; ils l'éteignent, c'est tout.
   On ne les tue pas. On leur donne une autre lumière, on ferme la sienne, ou on rend l'eau à l'eau. */
const appelDe = (m, x, y, porte) => {
  let best = null,
    f = 0;
  for (const l of [
    ...(m.lampe.feu ? [{ x: m.lampe.x, y: m.lampe.y, k: 1, lampe: 1 }] : []),
    ...m.torches.filter(t => t.feu).map(t => ({ x: t.x, y: t.y, k: 1.5, t })),
  ]) {
    const d = Math.hypot(l.x - x, l.y - y);
    if (d < porte && l.k / (d + 20) > f) {
      f = l.k / (d + 20);
      best = l;
    }
  }
  return best;
};
/* L'ONDÉE : une flaque qui dort. Une lumière passe, elle se lève en vague, et la suit sur le sol. Elle ne grimpe pas, elle tombe dans les trous ; dans un bassin, elle s'enfonce et redevient de l'eau : le bassin monte de ce qu'elle était.
   Une lumière trop haute pour elle, elle tourne dessous. Tout ce qu'elle peut est à sa taille.
   { k: 'ondee', x, y, w (sa largeur), h (sa hauteur, debout), porte (de si loin elle voit une lumière), allure (comment la peindre ; sinon, une vague) } */
/* son profil, du dos à la lèvre, tournée vers la lumière : [de long, de haut]. Couchée, ce n'est qu'une flaque. */
const VAGUE = [
  [-1.15, 0],
  [-0.86, 0.1],
  [-0.6, 0.3],
  [-0.38, 0.56],
  [-0.16, 0.8],
  [0.08, 0.95],
  [0.32, 1],
  [0.54, 0.93],
  [0.68, 0.78],
  [0.7, 0.66],
  [0.56, 0.76],
  [0.4, 0.74],
  [0.3, 0.6],
  [0.27, 0.42],
  [0.34, 0.24],
  [0.52, 0.09],
  [0.8, 0],
];
const AIRE =
  Math.abs(VAGUE.reduce((a, [x, y], i) => a + x * VAGUE[(i + 1) % VAGUE.length][1] - y * VAGUE[(i + 1) % VAGUE.length][0], 0)) /
  2;
const CRETE = 8; // jusqu'à ce point-là, le bord prend la lumière
/* une ligne brisée, passée au plus doux : n points entre deux */
const arrondie = (L, n) =>
  L.flatMap((p, i) => {
    const [a, b, c] = [L[Math.max(0, i - 1)], L[Math.min(L.length - 1, i + 1)], L[Math.min(L.length - 1, i + 2)]];
    if (i === L.length - 1) return [p];
    return Array.from({ length: n }, (_, j) => {
      const t = j / n;
      return [0, 1].map(
        q =>
          0.5 *
          (2 * p[q] +
            (b[q] - a[q]) * t +
            (2 * a[q] - 5 * p[q] + 4 * b[q] - c[q]) * t * t +
            (3 * p[q] - a[q] - 3 * b[q] + c[q]) * t ** 3),
      );
    });
  });
/* une vague, le pied en (x, y), longue de 2 l, haute de H, penchée vers sens. k : 0 elle dort, 1 elle est dressée. Elle respire, son dos se creuse, sa lèvre tremble.
   mince : l'épaisseur du bord qui prend la lumière ; corps : sa couleur, celle de l'eau d'où elle vient */
function dresserVague({ x, y, l, H, sens, k, t, mince = 1, corps = '#1b6076' }) {
  const e = H / 34, // ce qui bouge est à sa taille
    fin = e > 1.5 ? 4 : 1, // une grande vague a plus de points : on n'y voit pas d'angles
    profil = fin === 1 ? VAGUE : arrondie(VAGUE, fin),
    lent = 1 / Math.sqrt(e),
    couche = u => Math.sin(cl((u + 1.15) / 1.95, 0, 1) * Math.PI),
    en = ([u, v]) => [
      x + (u * (0.9 + 0.1 * k) * l + k * v * e * (3.2 * Math.sin(t * 2.3 * lent - v * 2.6) + 1.5)) * sens,
      y - v * lp(2.6, H, k) * (1 + 0.05 * Math.sin(t * 3.4 * lent + u * 4)),
    ],
    bord = profil.map(([u, v]) => en([u, lp(couche(u), v, k)]));
  poly(corps, bord.flat());
  if (k > 0.2) {
    /* des nappes plus claires remontent son dos jusqu'à la lèvre */
    const L = profil.slice(fin, 6 * fin + 1);
    for (const [a, b, c] of [
      [0.84, 0.72, '#24788a'],
      [0.58, 0.48, '#2b8896'],
    ])
      poly(
        c,
        [...L.map(([u, v]) => en([u * a + 0.03, v * a])), ...L.toReversed().map(([u, v]) => en([u * b + 0.05, v * b]))].flat(),
        k,
      );
    /* le creux, sous la lèvre */
    const creux = [
      [0.66, 0.68],
      [0.54, 0.73],
      [0.38, 0.71],
      [0.28, 0.58],
      [0.25, 0.42],
      [0.12, 0.5],
      [0.16, 0.74],
      [0.36, 0.86],
    ];
    poly('#123f58', creux.flatMap(en), 0.7 * k);
  }
  /* le bord qui prend la lumière, le même que celui de toutes les eaux */
  const E = bord.slice(fin - 1, k > 0.5 ? CRETE * fin + 1 : undefined);
  E.forEach((p, i) => {
    if (!i) return;
    const w = (0.35 + 0.75 * Math.sin((Math.PI * i) / (E.length + 1))) * mince;
    limb('#5fc6cc', ...E[i - 1], w, ...p, w);
  });
  if (k < 0.5) return;
  /* quelques gouttes se détachent de la lèvre */
  for (let i = 0; i < 3 * Math.ceil(e); i++) {
    const q = (t * 0.8 * lent + i * 0.37) % 1,
      [a, b] = en([0.66 + 0.24 * ((i * 0.618) % 1), 0.7]),
      Y = b + q * q * H * 0.7,
      s = Math.sqrt(e);
    if (Y < y - 1) poly('#7fdcd8', [a - 0.9 * s, Y, a, Y - 1.9 * s, a + 0.9 * s, Y, a, Y + 1.2 * s], k * (1 - q));
  }
}
function Ondee(m, P, o) {
  const g = {
    k: 'ondee',
    x: o.x,
    y: o.y,
    w: o.w || 26,
    h: 0,
    vx: 0,
    vy: 0,
    f: 1,
    sens: 1,
    repos: 0,
    eau: null,
    fini: 0,
    vers: null,
    pres: 0,
  };
  /* ce qui l'arrête, ce qui la porte. Autour d'une petite chose, l'eau passe. */
  const petite = b => !b.fixe && Math.max(b.w || 2 * b.r, b.h || 2 * b.r) < 0.6 * (o.h || 34);
  const touche = (x0, y0, x1, y1) => m.sonde(x0, y0, x1, y1, petite);
  const sous = (x, y) => touche(x, y - 12, x, y + 5);
  const dt = 1 / 60;
  const HAUT = o.h || 34,
    LONG = g.w * 0.68,
    COEUR = HAUT * 0.53, // à cette hauteur, ce qui en elle va vers la lumière
    GOUTTES = Math.ceil((AIRE * LONG * HAUT) / 9),
    pas = (o.x * 0.618) % 6.28; // chacune a son pas
  /* rendue à l'eau : elle s'enfonce, et le bassin reçoit ce qu'elle était, ni plus ni moins */
  function seFondre() {
    const { eau } = g;
    g.vy += (74 - g.vy) * dt * 6;
    g.y += g.vy * dt;
    g.x += g.vx * dt;
    g.vx *= 0.97;
    eau.n = m.niveau(g.x, Math.max(g.y - 2, eau.n + 1), 200) ?? eau.n;
    const k = cl((g.y - eau.n) / Math.max(4, HAUT * g.h), 0, 1);
    for (let i = 0; i < 6 && eau.verse < k * GOUTTES; i++, eau.verse++)
      m.verse(g.x + (hz(eau.verse) - 0.5) * g.w * 1.3, eau.n - 1, g.vx, 30, (AIRE * LONG * HAUT) / GOUTTES);
    if (k >= 1 && eau.verse >= GOUTTES) g.fini = 1;
  }
  const hz = i => (i * 0.618) % 1;
  g.pas = () => {
    if (g.fini) return;
    if (g.eau) return seFondre();
    g.repos = Math.max(0, g.repos - dt);
    const l = g.repos ? null : appelDe(m, g.x, g.y - 14, o.porte || 160),
      debout = l ? 1 : 0,
      portee = l ? (l.lampe ? 0.5 : 0.7) * HAUT : 0,
      /* trop haute : elle va et vient dessous */
      loin = l && g.y - COEUR - l.y > portee ? Math.sin(m.t * 0.9 + pas) * g.w * 1.1 : 0;
    /* où elle regarde, et si elle y touche presque */
    if (l) g.vers = [l.x, l.y];
    g.pres += ((l ? cl(1.5 - Math.hypot(l.x - g.x, l.y - g.y + COEUR) / (1.18 * HAUT), 0, 1) : 0) - g.pres) * dt * 6;
    g.h += (debout - g.h) * dt * (debout ? 1.6 : 2.6);
    /* elle avance quand elle est levée, par poussées, comme la mer sur le sable */
    const but = l && g.h > 0.55 ? cl((l.x + loin - g.x) * 1.4, -44, 44) * (0.72 + 0.28 * Math.sin(m.t * 3.4)) : 0;
    g.vx += (but - g.vx) * dt * 3;
    /* deux vagues ne tiennent pas à la même place */
    for (const q of m.ennemis)
      if (q !== g && q.k === 'ondee' && !q.fini && !q.eau && Math.abs(q.y - g.y) < HAUT) {
        const e = g.x - q.x || (pas > 3 ? 1 : -1),
          place = (g.w + q.w) * 0.62;
        if (Math.abs(e) < place) g.vx += Math.sign(e) * (1 - Math.abs(e) / place) * 330 * dt;
      }
    if (l) g.f = Math.sign(l.x + loin - g.x) || g.f;
    g.sens += (g.f - g.sens) * dt * 5;
    const nx = g.x + g.vx * dt,
      mur = touche(g.x, g.y - 13, nx + Math.sign(g.vx) * g.w * 0.4, g.y - 13),
      sol = sous(nx, g.y);
    if (mur) g.vx *= -0.2;
    else g.x = nx;
    if (sol && g.vy >= 0) {
      g.y = sol.y;
      g.vy = 0;
    } else {
      g.vy = Math.min(260, g.vy + GRAV * dt);
      g.y += g.vy * dt;
    }
    if (g.y > m.LH + 60) g.fini = 1;
    if (m.dedans(g.x, g.y - 2)) {
      g.eau = { n: m.niveau(g.x, g.y - 2, 200) ?? g.y - 2, verse: 0 };
      m.onde(g.x, 60);
      for (let i = 0; i < 8; i++) {
        const c = i % 2 ? 1 : -1;
        m.verse(g.x + c * g.w * 0.5, g.eau.n - 2, c * (24 + 9 * i), -70 - 12 * (i % 3), 9);
      }
      m.sons.push('plouf');
      return;
    }
    if (!l) return;
    if (Math.hypot(l.x - g.x, l.y - (g.y - COEUR)) < portee && g.h > 0.6) {
      if (l.lampe) {
        m.lampe.feu = 0;
        P.mouille = 1;
      } else l.t.feu = 0;
      m.eclats.push({ x: l.x, y: l.y - 4, t: 0, vapeur: 1 });
      m.sons.push('eteint', 'plouf');
      g.repos = 5;
      g.vx = -g.f * 30;
    }
  };
  g.dessine = r => {
    if (g.fini) return;
    const { x, y, sens, vers, pres } = g,
      lever = () =>
        (o.allure || dresserVague)({
          x,
          y,
          l: LONG,
          H: HAUT,
          sens,
          k: g.h * g.h * (3 - 2 * g.h),
          t: m.t,
          vers,
          pres,
          r,
          P,
        });
    if (!g.eau) return lever();
    /* ce qui est sous la surface est déjà de l'eau comme une autre */
    G.save();
    G.beginPath();
    G.rect(g.x - 90, g.eau.n - 90, 180, 90);
    G.clip();
    lever();
    G.restore();
  };
  return g;
}
/* LES MÉDUSES : elles vivent dans l'eau. Une lumière, même au-dessus, les attire : elles montent sous la surface, aussi près d'elle qu'elles peuvent, et tournent là. Leurs fils engourdissent : pendant un moment, on ne nage plus. Sans eau, ce n'est qu'un peu de gelée sur le sol.
   { k: 'meduses', L: [[x, y]…], porte: jusqu'où elles voient une lumière } */
function Meduses(m, P, o) {
  const g = {
    k: 'meduses',
    L: o.L.map(([x, y], i) => ({
      x,
      y,
      x0: x,
      y0: y,
      vx: 0,
      vy: 0,
      p: i * 2.1,
      r: 7 + 2.4 * ((i * 0.618) % 1),
      pique: 0,
      sec: 0,
    })),
  };
  const dt = 1 / 60;
  g.pas = () => {
    g.L.forEach((q, i) => {
      q.pique = Math.max(0, q.pique - dt);
      const surface = m.niveau(q.x, q.y, 4);
      q.sec = cl(q.sec + (surface == null ? dt : -dt) / 0.6, 0, 1);
      if (surface == null) {
        /* hors de l'eau : elle tombe, et reste où elle est */
        q.vy = Math.min(200, q.vy + GRAV * dt);
        q.vx *= 0.96;
        const s = m.sonde(q.x, q.y, q.x, q.y + 4 + q.vy * dt);
        if (s) q.vy = 0;
        else q.y += q.vy * dt;
        return;
      }
      q.p += dt * (1.7 + 0.2 * (i % 3));
      const l = q.pique ? null : appelDe(m, q.x, q.y, o.porte || 130),
        tour = q.p * 0.5 + i * 1.3,
        plafond = surface + q.r * 1.15,
        [bx, by] = l
          ? [l.x + Math.cos(tour) * 24, Math.max(plafond, l.y + 4) + (1 + Math.sin(tour * 1.4)) * 7]
          : [q.x0 + Math.cos(tour * 0.6) * 14, q.y0 + Math.sin(tour * 0.7) * 8],
        d = Math.hypot(bx - q.x, by - q.y) || 1,
        /* elle avance par coups, quand son ombrelle se ferme ; entre deux, elle coule un peu */
        coup = Math.max(0, Math.sin(q.p * 2)) ** 2 * (l ? 74 : 30);
      q.vx += (((bx - q.x) / d) * coup * Math.min(1, d / 14) - q.vx) * dt * 2.4;
      q.vy += (((by - q.y) / d) * coup * Math.min(1, d / 14) + 2.5 - q.vy) * dt * 2.4;
      for (const s of g.L) {
        const e = Math.hypot(s.x - q.x, s.y - q.y);
        if (s !== q && e < 20 && e > 0.1) {
          q.vx += ((q.x - s.x) / e) * 40 * dt;
          q.vy += ((q.y - s.y) / e) * 40 * dt;
        }
      }
      if (q.y < plafond) q.vy = Math.max(q.vy, (plafond - q.y) * 4);
      const nx = q.x + q.vx * dt,
        ny = q.y + q.vy * dt;
      if (m.dist(nx, q.y) > q.r * 0.8 && m.dedans(nx, q.y)) q.x = nx;
      else q.vx *= -0.4;
      if (m.dist(q.x, ny) > q.r * 0.8) q.y = ny;
      else q.vy *= -0.4;
      /* elle la touche */
      if (!q.pique && P.im > 0.05 && Math.abs(q.x - P.x) < q.r + 5 && q.y > P.y - 40 && q.y < P.y + 12) {
        q.pique = 4;
        q.vx = (Math.sign(q.x - P.x) || 1) * 60;
        m.eclats.push({ x: (q.x + P.x) / 2, y: q.y, t: 0, c: '#d8c8ff' });
        m.sons.push('clac');
        P.engourdir(1.6, Math.sign(P.x - q.x) || 1);
      }
    });
  };
  g.dessine = () => {
    for (const q of g.L) {
      const f = 0.5 + 0.5 * Math.sin(q.p * 2), // elle se ferme, elle s'ouvre
        mou = q.sec, // sans eau, elle s'affaisse
        r = q.r * lp(lp(1.06, 0.82, f), 1.35, mou),
        h = q.r * lp(lp(0.86, 1.12, f), 0.36, mou),
        l = Math.max(0, 1 - Math.hypot(m.lampe.x - q.x, m.lampe.y - q.y) / 90) * m.lampe.lum,
        a = 0.9,
        c = l > 0.35 ? '#a99ae0' : '#7a78c0',
        pen = cl(q.vx * 0.006, -0.5, 0.5);
      for (let i = 0; i < 5; i++) {
        const u = (i / 4 - 0.5) * 1.5 * r,
          L = q.r * (1.5 + 0.7 * ((i * 0.618) % 1)) * (1 - 0.9 * mou);
        let [x, y] = [q.x + u, q.y];
        for (let k = 1; k <= 4; k++) {
          const X = q.x + u * (1 - k * 0.06) - pen * k * 5 + Math.sin(q.p * 2 - k * 0.9 + i) * 1.5 * (k / 2),
            Y = q.y + (L * k) / 4;
          limb(i % 2 ? '#8f8cd0' : '#c0b4f0', x, y, 0.55 - k * 0.09, X, Y, 0.46 - k * 0.09);
          [x, y] = [X, Y];
        }
      }
      const dome = (e, k0 = 0) => {
        const p = [];
        for (let i = 0; i <= 10; i++) {
          const v = Math.PI * (1 - i / 10);
          p.push(q.x + Math.cos(v) * r * e + pen * Math.sin(v) * 4, q.y + k0 - Math.sin(v) * h * e);
        }
        /* le bord festonné */
        for (let i = 0; i <= 6; i++) p.push(q.x + r * e * (1 - i / 3), q.y + k0 + (i % 2 ? 1.6 : 0.2) * e);
        return p;
      };
      poly(c, dome(1), a);
      poly(l > 0.35 ? '#cfc4ff' : '#9a98d8', dome(0.66, -h * 0.2), 0.6);
      poly(
        '#efe8ff',
        [
          q.x - r * 0.62,
          q.y - h * 0.42,
          q.x - r * 0.3,
          q.y - h * 0.82,
          q.x - r * 0.02,
          q.y - h * 0.86,
          q.x - r * 0.34,
          q.y - h * 0.5,
        ],
        0.5,
      );
      if (q.pique > 3.6)
        for (let i = 0; i < 5; i++)
          limb('#f4eaff', q.x, q.y, 0.5, q.x + Math.cos(i * 1.3 + q.p * 9) * 13, q.y + Math.sin(i * 1.3 + q.p * 9) * 13, 0.1);
    }
  };
  return g;
}
