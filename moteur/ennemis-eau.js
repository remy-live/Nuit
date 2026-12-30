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
/* L'ONDÉE : une flaque qui dort. Une lumière passe, elle se lève et la suit sur le sol. Elle ne grimpe pas. Une lumière trop haute pour elle, elle tourne dessous.
   C'est de l'eau, la même que toute l'eau du jeu (eau.js la peint avec elle) : elle se fond dans une autre, et au-dessus d'un bassin elle ne tombe pas, elle coule. Elle maigrit de ce qu'elle verse, et le bassin monte d'autant.
   Tout ce qu'elle peut est à sa taille.
   { k: 'ondee', x, y, w (sa largeur), h (sa hauteur, debout), porte (de si loin elle voit une lumière), allure (une autre façon de la peindre) } */
/* une ligne brisée, passée au plus doux : n points entre deux */
const arrondie = (L, n) =>
  L.flatMap((p, i) => {
    const [a, b, c] = [L[Math.max(0, i - 1)], L[Math.min(L.length - 1, i + 1)], L[Math.min(L.length - 1, i + 2)]];
    if (i === L.length - 1) return [p];
    return Array.from({ length: n }, (_, j) => {
      const t = j / n;
      return p.map(
        (v, q) =>
          0.5 *
          (2 * v + (b[q] - a[q]) * t + (2 * a[q] - 5 * v + 4 * b[q] - c[q]) * t * t + (3 * v - a[q] - 3 * b[q] + c[q]) * t ** 3),
      );
    });
  });
/* son corps, debout : une échine qui part du sol, loin derrière, monte et se recourbe vers la lumière ; et la nappe qui coule dessous. [de long, de haut, épaisseur] */
const ECHINE = arrondie(
  [
    [-1.2, 0, 0.03],
    [-0.86, 0.09, 0.09],
    [-0.5, 0.25, 0.17],
    [-0.18, 0.44, 0.24],
    [0.08, 0.62, 0.24],
    [0.3, 0.78, 0.18],
    [0.52, 0.85, 0.12],
    [0.7, 0.78, 0.085],
    [0.78, 0.65, 0.055],
  ],
  3,
);
const NAPPE = arrondie(
  [
    [-1.1, 0, 0.05],
    [-0.5, 0.05, 0.13],
    [0, 0.12, 0.22],
    [0.34, 0.05, 0.14],
    [0.86, 0, 0.05],
  ],
  3,
);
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
    reste: 1, // la part d'elle qui n'a pas coulé
    bord: null, // là où elle coule : { x, y, s : vers où }
    fini: 0,
    vers: null,
    pres: 0,
  };
  const dt = 1 / 60;
  const HAUT = o.h || 34,
    LONG = g.w * 0.68,
    pas = (o.x * 0.618) % 6.28; // chacune a son pas
  const taille = () => Math.sqrt(g.reste);
  const leve = () => g.h * g.h * (3 - 2 * g.h);
  /* ce qui l'arrête, ce qui la porte. Autour d'une petite chose, l'eau passe. */
  const petite = b => !b.fixe && Math.max(b.w || 2 * b.r, b.h || 2 * b.r) < 0.6 * HAUT;
  const touche = (x0, y0, x1, y1) => m.sonde(x0, y0, x1, y1, petite);
  const sous = (x, y) => touche(x, y - 12, x, y + 5);

  /* ── son corps ── des tronçons ronds, [x, y, r, x, y, r], que l'eau du jeu fond ensemble */
  const troncons = (L, k, t) => {
    const e = taille(),
      [l, H] = [LONG * e, HAUT * e],
      Q = L.map(([u, v, r], i) => {
        const c = i / (L.length - 1),
          /* une onde court en elle, du sol à la lèvre ; et tout son haut balance */
          onde = Math.sin(t * 4.4 - c * 8 + pas),
          x = u * l * (0.92 + 0.08 * k) + k * v * H * (0.05 + 0.1 * Math.sin(t * 2.1 - v * 2.4 + pas)),
          y = k * v * H * (1 + 0.05 * Math.sin(t * 3.1 + u * 4 + pas));
        let [X, Y] = [g.x + x * g.sens, g.y - y];
        /* ce qui dépasse le bord s'y plie, et descend */
        const b = g.bord,
          d = b && !b.eau ? (X - b.x) * b.s : 0;
        if (d > 0) {
          const bas = 1 - cl(v * 1.1, 0, 0.75);
          X = lp(X, b.x + b.s * Math.min(d, 3), bas);
          Y += d * lp(0.35, 1.2, bas);
        }
        return [
          X,
          Y,
          lp(
            2.3 * Math.sqrt(Math.max(0, 1 - (u / 1.2) ** 2)) * Math.min(1, e * 1.6),
            Math.max(1.2, r * H * (1 + 0.16 * onde)),
            k,
          ),
        ];
      });
    return Q.slice(1).map((q, i) => [...Q[i], ...q]);
  };
  g.troncons = () => (o.allure ? [] : [...troncons(NAPPE, leve(), m.t), ...troncons(ECHINE, leve(), m.t)]);
  /* ce qu'elle contient d'eau : la surface de son corps, debout */
  const CONTENU = (() => {
    const K = [...troncons(NAPPE, 1, 0), ...troncons(ECHINE, 1, 0)];
    let n = 0;
    for (let y = g.y - HAUT * 1.3; y < g.y; y += 1.5)
      for (let x = g.x - LONG * 1.4; x < g.x + LONG * 1.4; x += 1.5) if (K.some(q => auTroncon(x, y, q) < 0.92)) n++;
    return n * 2.25;
  })();
  g.contenu = CONTENU;
  if (!o.allure) (m.corpsDEau ??= []).push(g);

  /* ── elle coule ── un peu d'elle devient de l'eau, là, avec cet élan */
  function verser(a, x, y, vx, vy) {
    a = Math.min(a, g.reste * CONTENU);
    m.verse(x, y, vx, vy, a);
    g.reste -= a / CONTENU;
    if (g.reste * CONTENU < 1) g.fini = 1;
  }
  const hz = i => (i * 0.618) % 1;
  let n = 0; // combien de fois elle a versé
  /* de ce côté, sous elle, l'eau commence, ou le sol s'arrête au-dessus de l'eau */
  function chercherLeBord(s) {
    let { y } = g;
    for (let d = 0; d <= LONG * taille() * 0.85; d += 3) {
      const x = g.x + s * d;
      if (m.dedans(x, y - 2)) return { x, y: m.niveau(x, y - 2, 200) ?? y, s, eau: 1 };
      const h = touche(x, y - 10, x, y + 10);
      if (h) {
        y = h.y;
        continue;
      }
      const X = x + s * 6,
        eau = m.niveau(X, y - 2, 600);
      return eau != null && !touche(X, y - 2, X, eau) ? { x, y, s } : null;
    }
    return null;
  }
  function couler() {
    const { x, y, s, eau } = g.bord,
      l = LONG * taille(),
      /* d'autant plus vite qu'elle est penchée au-dessus du vide */
      debit = 380 * cl(1.25 - ((x - g.x) * s) / (0.8 * l), 0, 1) * lp(0.2, 1, g.h) * lp(0.45, 1, g.reste);
    n++;
    verser(
      debit * dt + 0.2,
      x + s * (2 + 4 * hz(n)),
      y + (eau ? -1 : 1 + 5 * hz(n * 3)),
      s * (6 + 52 * hz(n * 7) ** 1.5),
      24 + 24 * hz(n * 5),
    );
  }
  /* tombée dedans : toute d'un coup */
  function sEcraser() {
    const niveau = m.niveau(g.x, g.y - 2, 200) ?? g.y;
    if (!g.plouf) {
      g.plouf = 1;
      m.onde(g.x, 60);
      m.sons.push('plouf');
      for (let i = 0; i < 8; i++) {
        const c = i % 2 ? 1 : -1;
        verser(CONTENU * 0.02, g.x + c * g.w * 0.5, niveau - 2, c * (24 + 9 * i), -70 - 12 * (i % 3));
      }
    }
    g.vy *= 0.9;
    g.y += g.vy * dt;
    for (let i = 0; i < 6 && !g.fini; i++) verser(CONTENU / 70, g.x + (hz(n++) - 0.5) * g.w * 1.2, niveau - 1, g.vx * 0.5, 30);
  }

  g.pas = () => {
    if (g.fini) return;
    if (g.plouf || (g.vy > 30 && m.dedans(g.x, g.y - 2))) return sEcraser();
    g.repos = Math.max(0, g.repos - dt);
    const e = taille(),
      coeur = HAUT * 0.53 * e, // à cette hauteur, ce qui en elle va vers la lumière
      l = g.repos ? null : appelDe(m, g.x, g.y - 14, o.porte || 160),
      debout = l ? 1 : 0,
      portee = l ? (l.lampe ? 0.5 : 0.7) * HAUT * e : 0,
      /* trop haute : elle va et vient dessous */
      loin = l && g.y - coeur - l.y > portee ? Math.sin(m.t * 0.9 + pas) * g.w * 1.1 : 0;
    /* où elle regarde, et si elle y touche presque */
    if (l) g.vers = [l.x, l.y];
    g.pres += ((l ? cl(1.5 - Math.hypot(l.x - g.x, l.y - g.y + coeur) / (1.18 * HAUT), 0, 1) : 0) - g.pres) * dt * 6;
    g.h += (debout - g.h) * dt * (debout ? 1.6 : 2.6);
    /* elle avance quand elle est levée, par poussées, comme la mer sur le sable */
    let but = l && g.h > 0.55 ? cl((l.x + loin - g.x) * 1.4, -44, 44) * (0.72 + 0.28 * Math.sin(m.t * 3.4)) : 0;
    /* éveillée ou endormie, ce qui dépasse du bord s'écoule */
    g.bord = g.vy ? null : chercherLeBord(g.f) || chercherLeBord(-g.f);
    /* éveillée, elle s'y penche, et ne va pas plus loin : c'est l'eau qui s'en va */
    if (g.bord?.s === g.f && l && !loin) but = cl(((g.bord.x - g.x) * g.bord.s - LONG * e * 0.25) * 3, -20, 34) * g.bord.s;
    g.vx += (but - g.vx) * dt * (g.bord ? 8 : 3);
    /* deux vagues ne tiennent pas à la même place */
    for (const q of m.ennemis)
      if (q !== g && q.k === 'ondee' && !q.fini && Math.abs(q.y - g.y) < HAUT) {
        const u = g.x - q.x || (pas > 3 ? 1 : -1),
          place = (g.w * e + q.w * Math.sqrt(q.reste)) * 0.62;
        if (Math.abs(u) < place) g.vx += Math.sign(u) * (1 - Math.abs(u) / place) * 330 * dt;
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
    if (g.bord) couler();
    if (!l || g.fini) return;
    if (Math.hypot(l.x - g.x, l.y - (g.y - coeur)) < portee && g.h > 0.6) {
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

  /* des lueurs qui remontent en elle, de la base à la lèvre */
  function lueurs() {
    const k = leve();
    if (k < 0.15) return;
    const L = troncons(ECHINE, k, m.t);
    for (const [de, long, cote, c] of [
      [0.12, 0.62, -0.42, '#2b8090'],
      [0.3, 0.5, 0.12, '#236c80'],
    ]) {
      const [h, b] = [[], []],
        N = 14,
        glisse = 0.06 * Math.sin(m.t * 1.7 + pas + cote * 9);
      for (let i = 0; i <= N; i++) {
        const q = cl(de + glisse + (long * i) / N, 0, 0.999) * (L.length - 1),
          t = L[Math.floor(q)],
          f = q % 1,
          [x, y, r] = [lp(t[0], t[3], f), lp(t[1], t[4], f), lp(t[2], t[5], f)],
          d = Math.hypot(t[3] - t[0], t[4] - t[1]) || 1,
          [nx, ny] = [(-(t[4] - t[1]) / d) * g.f, ((t[3] - t[0]) / d) * g.f],
          w = r * 0.2 * Math.sin((Math.PI * i) / N);
        h.push([x + nx * (r * cote - w), y + ny * (r * cote - w)]);
        b.unshift([x + nx * (r * cote + w), y + ny * (r * cote + w)]);
      }
      poly(c, [...h, ...b].flat(), 0.75 * k);
    }
  }
  g.dessine = r => {
    if (g.fini) return;
    if (!o.allure) return lueurs();
    const e = taille();
    o.allure({ x: g.x, y: g.y, l: LONG * e, H: HAUT * e, sens: g.sens, k: leve(), t: m.t, vers: g.vers, pres: g.pres, r, P });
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
