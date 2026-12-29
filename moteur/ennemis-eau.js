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
/* L'ONDÉE : une flaque qui dort. Une lumière passe, elle se dresse, et la suit sur le sol. Elle ne grimpe pas, elle tombe dans les trous ; dans un bassin, elle redevient de l'eau.
   { k: 'ondee', x, y, w (sa largeur) } */
function Ondee(m, P, o) {
  const g = { k: 'ondee', x: o.x, y: o.y, w: o.w || 26, h: 0, vx: 0, vy: 0, f: 1, repos: 0, fondu: 0, noie: 0 };
  const sous = (x, y) => m.sonde(x, y - 12, x, y + 5);
  g.pas = () => {
    const dt = 1 / 60;
    if (g.noie) {
      g.fondu = Math.min(1, g.fondu + dt * 1.4);
      return;
    }
    g.repos = Math.max(0, g.repos - dt);
    const l = g.repos ? null : appelDe(m, g.x, g.y - 14, 160),
      debout = l ? 1 : 0;
    g.h += (debout - g.h) * dt * (debout ? 1.6 : 2.6);
    /* elle marche quand elle est dressée */
    const but = l && g.h > 0.55 ? cl((l.x - g.x) * 1.4, -38, 38) : 0;
    g.vx += (but - g.vx) * dt * 3;
    if (l) g.f = Math.sign(l.x - g.x) || g.f;
    const nx = g.x + g.vx * dt,
      mur = m.sonde(g.x, g.y - 13, nx + Math.sign(g.vx) * g.w * 0.4, g.y - 13),
      sol = sous(nx, g.y);
    if (mur && !mur.b?.lampe) g.vx *= -0.2;
    else g.x = nx;
    if (sol && g.vy >= 0) {
      g.y = sol.y;
      g.vy = 0;
    } else {
      g.vy = Math.min(260, g.vy + GRAV * dt);
      g.y += g.vy * dt;
    }
    /* rendue à l'eau */
    if (m.dedans(g.x, g.y - 2) || g.y > m.LH + 20) {
      g.noie = 1;
      m.onde(g.x, 70);
      for (let i = 0; i < 9; i++) m.verse(g.x + (i - 4) * 2.2, g.y - 14 - (i % 3) * 5, (i - 4) * 9, -20, 26);
      m.sons.push('plouf');
      return;
    }
    if (!l) return;
    if (Math.hypot(l.x - g.x, l.y - (g.y - 18)) < (l.lampe ? 17 : 24) && g.h > 0.6) {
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
  g.dessine = () => {
    const k = g.h * g.h * (3 - 2 * g.h),
      a = 0.94 * (1 - g.fondu),
      H = lp(2.4, 33, k),
      w = lp(g.w * 0.8, g.w * 0.5, k),
      t = m.t;
    if (a <= 0.02) return;
    /* une vague qui tient debout : elle penche vers la lumière, sa crête retombe devant */
    const bord = (u, e = 1) => {
      const pen = g.f * k * (u ** 2 * 9 + Math.sin(t * 3 - u * 3) * 1.6),
        l = w * e * (1 - u ** 1.7 * 0.72) * (1 + 0.07 * Math.sin(t * 5 + u * 9));
      return [g.x + pen, g.y - u * H, l];
    };
    const forme = (e, haut = 1) => {
      const G = [],
        D = [];
      for (let i = 0; i <= 8; i++) {
        const [x, y, l] = bord((i / 8) * haut, e);
        G.push([x - l, y]);
        D.unshift([x + l, y]);
      }
      return [...G, ...D].flat();
    };
    poly('#7fdcd8', forme(1.07), 0.9 * a);
    poly('#17667a', forme(1), a);
    /* le côté qui prend la lumière, et le ventre sombre */
    const cote = [];
    for (let i = 0; i <= 8; i++) {
      const [x, y, l] = bord(i / 8);
      cote.push([x + g.f * l * 0.94, y]);
    }
    const dedans = cote.map((_, i) => {
      const [x, y, l] = bord(1 - i / 8);
      return [x + g.f * l * 0.45, y];
    });
    poly('#2f94a0', [...cote, ...dedans].flat(), 0.85 * a);
    poly('#0f4a62', forme(0.5, 0.62), 0.5 * a * k);
    if (k < 0.25) return;
    /* la crête d'écume, trois gouttes, et deux lueurs qui regardent */
    const [cx, cy, cl0] = bord(1);
    poly(
      '#c8f4ee',
      [
        cx - g.f * cl0,
        cy + 2,
        cx - g.f * 2,
        cy - 3.4 * k,
        cx + g.f * 6,
        cy - 1,
        cx + g.f * 9.5,
        cy + 5 * k,
        cx + g.f * 5,
        cy + 2.4,
      ],
      a * k,
    );
    for (let i = 0; i < 3; i++) {
      const q = (t * 0.9 + i * 0.37) % 1,
        X = cx + g.f * (8 + i * 2 + q * 5),
        Y = cy + 3 + q * q * 24;
      if (Y < g.y) poly('#7fdcd8', [X - 1, Y, X, Y - 1.8, X + 1, Y, X, Y + 1.4], a * k * (1 - q));
    }
    const [ex, ey] = bord(0.66),
      clin = Math.sin(t * 0.9 + g.x) > 0.97 ? 0.15 : 1;
    for (const u of [0.5, 5.6]) disc('#eafff6', ex + g.f * u, ey, 1.25, 1.9 * clin, 8, a * k);
  };
  return g;
}
/* LES MÉDUSES : elles nagent dans l'air humide de la nuit, et viennent tourner autour de ce qui brille. Leurs fils engourdissent. Le vent les emporte.
   { k: 'meduses', L: [[x, y]…] } */
function Meduses(m, P, o) {
  const g = {
    k: 'meduses',
    L: o.L.map(([x, y], i) => ({ x, y, x0: x, y0: y, vx: 0, vy: 0, p: i * 2.1, r: 7.5 + 2.4 * ((i * 0.618) % 1), pique: 0 })),
  };
  g.pas = () => {
    const dt = 1 / 60;
    g.L.forEach((q, i) => {
      q.p += dt * (1.7 + 0.2 * (i % 3));
      q.pique = Math.max(0, q.pique - dt);
      const l = q.pique ? null : appelDe(m, q.x, q.y, 150),
        tour = q.p * 0.5 + i,
        [bx, by] = l
          ? [l.x + Math.cos(tour) * 17, l.y - 6 + Math.sin(tour) * 11]
          : [q.x0 + Math.cos(tour * 0.6) * 9, q.y0 + Math.sin(tour * 0.7) * 6],
        d = Math.hypot(bx - q.x, by - q.y) || 1,
        /* elle avance par coups, quand son ombrelle se ferme */
        coup = Math.max(0, Math.sin(q.p * 2)) ** 2 * (l ? 62 : 30),
        [ux, uy] = m.ventEn(q.x, q.y);
      q.vx += (((bx - q.x) / d) * coup * Math.min(1, d / 14) - q.vx) * dt * 2.4 + ux * 22 * dt;
      q.vy += (((by - q.y) / d) * coup * Math.min(1, d / 14) - q.vy) * dt * 2.4 + uy * 22 * dt;
      for (const s of g.L) {
        const e = Math.hypot(s.x - q.x, s.y - q.y);
        if (s !== q && e < 20 && e > 0.1) {
          q.vx += ((q.x - s.x) / e) * 40 * dt;
          q.vy += ((q.y - s.y) / e) * 40 * dt;
        }
      }
      const nx = q.x + q.vx * dt,
        ny = q.y + q.vy * dt;
      if (m.dist(nx, q.y) > q.r) q.x = nx;
      else q.vx *= -0.4;
      if (m.dist(q.x, ny) > q.r) q.y = ny;
      else q.vy *= -0.4;
      /* elle la touche */
      if (!q.pique && Math.abs(q.x - P.x) < 9 && q.y > P.y - 46 && q.y < P.y - 4 && P.mode !== 'sonnee') {
        q.pique = 4;
        q.vx = (Math.sign(q.x - P.x) || 1) * 60;
        m.eclats.push({ x: (q.x + P.x) / 2, y: q.y, t: 0, c: '#d8c8ff' });
        m.sons.push('clac');
        P.assommer(0, Math.sign(P.x - q.x) || 1);
      }
    });
  };
  g.dessine = () => {};
  g.dessus = () => {
    for (const q of g.L) {
      const f = 0.5 + 0.5 * Math.sin(q.p * 2), // elle se ferme, elle s'ouvre
        r = q.r * lp(1.06, 0.82, f),
        h = q.r * lp(0.86, 1.12, f),
        l = Math.max(0, 1 - Math.hypot(m.lampe.x - q.x, m.lampe.y - q.y) / 90) * m.lampe.lum,
        a = 0.86,
        c = l > 0.35 ? '#a99ae0' : '#7a78c0',
        pen = cl(q.vx * 0.006, -0.5, 0.5);
      for (let i = 0; i < 5; i++) {
        const u = (i / 4 - 0.5) * 1.5 * r,
          L = q.r * (1.5 + 0.7 * ((i * 0.618) % 1));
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
