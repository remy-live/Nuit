/* ═════════════ L'EAU EN RÉSERVE ═════════════
   Des façons de la retenir, et de la lâcher. C'est toujours la même eau : ce qui sort d'ici arrive là-bas.
   vantail : une plaque dans une glissière. Levée, l'eau passe dessous, de plus en plus. barreaux : c'est une herse, l'eau et la lumière passent au travers ; pas elle. flotteur : une chaîne la lie à ce qui flotte : quand l'un descend, l'autre monte d'autant (palan : ou plus, s'il y a un palan ; mou : ce que la chaîne a de trop). battant : une porte ; entrouverte, on passe, et fermée, elle retient l'eau.
   levier  : un bras de fer qu'on bascule. Il commande à distance ce qu'on lui attelle ; un même levier peut fermer ici et ouvrir là-bas.
             sc.leviers : { x, y (son pied), but (0 ou 1, au départ), agit: [[quoi, numéro, sens]…], cable } — quoi : 'vantaux', 'robinets', 'souffles' ou 'sabliers' (chaque bascule le renverse) ; sens -1 : le contraire ; ou ['pluie', force]
   robinet : un tuyau au pied d'une cuve. Plus il y a d'eau au-dessus, plus ça sort fort.
   seau, bac : un contenant ouvert. On le plonge, il se remplit ; on le penche, l'eau y reste à plat et passe par-dessus le bord. Il pèse ce qu'il contient.
   sablier : deux ampoules de verre, un col, un axe. On le remplit par le haut, on le renverse.
             sc.sabliers : { x, y (l'axe), w et h (une ampoule : demi-largeur, hauteur), col (l'ouverture), sol, porte (le vantail que son flotteur lève), cable }
   ballon  : une peau pleine d'eau. Elle crève sur un choc, une pointe, une pierre lancée, une pince, un saut à pieds joints, ou un doigt.
             Comme l'eau qu'il contient, la lumière l'attire. */
function Reserves(m, sc) {
  const S1 = GRAV,
    vantaux = (m.vantaux = []),
    robinets = (m.robinets = []),
    sabliers = (m.sabliers = []);
  for (const o of sc.vantaux || []) {
    const h = o.y1 - o.y0,
      v = { k: 0, but: 0, h, ...o };
    v.b = m.ajoute({ k: 'vantail', x: o.x, y: (o.y0 + o.y1) / 2, w: 5, h, mat: 'fer', fixe: 1, anneaux: [] });
    v.b.clair = v.barreaux;
    v.passages = v.barreaux ? [] : m.eau.passages(o.x, o.y0, o.y1);
    m.eau.lever(v.passages, 0);
    if (v.flotteur != null) v.repos = m.corps[v.flotteur].y;
    v.tour = () => ease(v.k) * 5;
    vantaux.push(v);
  }
  for (const o of sc.robinets || []) {
    const r = { k: 0, but: 0, l: 5, dir: [0, 1], reste: 0, om: 0, a: 0, tour: () => r.a, ...o };
    robinets.push(r);
  }
  /* ce qu'on manœuvre à la main : tour() dit de combien il a tourné ; une roue se prend par sa jante, un levier par sa boule, au bout du bras */
  m.leviers = (sc.leviers || []).map(o => {
    const l = { but: 0, k: o.but || 0, agit: [], prise: [o.x, o.y - 14], ...o };
    l.tour = () => lp(-0.62, 0.62, l.k);
    l.boule = () => [l.x + Math.sin(l.tour()) * 17, l.y - 3 - Math.cos(l.tour()) * 17];
    return l;
  });
  const commander = l => {
    for (const [quoi, i, sens = 1] of l.agit)
      if (quoi === 'pluie') m.pluie = l.but * i;
      else m[quoi][i].but = sens > 0 ? l.but : 1 - l.but;
    l.fait = l.but;
  };
  /* percer : l'eau garde la vitesse du ballon et part de tous côtés */
  m.crever = b => {
    const [vx, vy] = m.vitesse(b),
      A = 3.1416 * b.r * b.r,
      ns = Math.min(12, (4 + b.r * 0.5) | 0),
      As = Math.min(A * 0.16, ns * 3),
      n = Math.min(26, Math.max(4, Math.round((A - As) / 26)));
    m.retire(b);
    /* la masse : elle garde un instant la forme du ballon, le bas part devant, et elle tombe d'un bloc */
    for (let i = 0; i < n; i++) {
      const u = Math.sqrt((i + 0.5) / n) * b.r * 0.74,
        a = i * 2.399 + Math.random() * 0.5,
        c = Math.cos(a) * u,
        s = Math.sin(a) * u;
      m.verse(b.x + c, b.y + s, vx * 0.85 + c * 1.3, vy * 0.85 + s * 2.2, (A - As) / n);
    }
    /* les embruns : la peau qui se rétracte les arrache */
    for (let i = 0; i < ns; i++) {
      const a = ((i + Math.random() * 0.7) / ns) * 6.283,
        v = 46 + Math.random() * 58;
      m.verse(
        b.x + Math.cos(a) * b.r,
        b.y + Math.sin(a) * b.r,
        vx * 0.6 + Math.cos(a) * v,
        vy * 0.6 + Math.sin(a) * v - 26,
        As / ns,
      );
    }
    m.eclats.push({ x: b.x, y: b.y, t: 0, peau: b.r, vx, vy });
    m.sons.push('creve', 'plouf');
  };
  m.ballonPres = (x, y, r) => {
    let v = null,
      q = r;
    for (const b of m.corps)
      if (b.k === 'ballon' && !b.fantome) {
        const d = Math.hypot(b.x - x, b.y - y) - b.r;
        if (d < q) {
          q = d;
          v = b;
        }
      }
    return v;
  };
  /* une pierre ou du fer qui arrive vite le perce */
  m.monde.on('begin-contact', c => {
    const a = c.getFixtureA().getBody(),
      z = c.getFixtureB().getBody(),
      p = a.getUserData(),
      q = z.getUserData(),
      b = p?.k === 'ballon' ? p : q?.k === 'ballon' ? q : null,
      o = b === p ? q : p;
    if (!b || !o || !o.mat || !/pierre|fer/.test(o.mat) || o.fixe) return;
    const v = a.getLinearVelocity(),
      w = z.getLinearVelocity();
    if (Math.hypot(v.x - w.x, v.y - w.y) > 5.5) b.perce = 1;
  });
  const bosse = u => (u >= 1 ? 0 : (1 - u * u) ** 2);
  function ballon(b, dt) {
    if (b.fantome) {
      b.av = b.ox = null;
      return;
    }
    /* dans ses mains */ const B = b.B,
      v = B.getLinearVelocity(),
      X = v.x / S,
      Y = v.y / S,
      o = b.av || [X, Y],
      dx = X - o[0],
      dy = Y - o[1],
      saute = b.ox != null && Math.hypot(b.x - b.ox, b.y - b.oy) > 25,
      dv = saute ? 0 : Math.hypot(dx, dy);
    b.av = [X, Y];
    b.ox = b.x;
    b.oy = b.y;
    /* le choc : une grosse poire tient mieux qu'un petit ballon */
    if (b.perce || (m.t > 1.5 && dv > (b.r < 8 ? 88 : 150)) || m.crocs.some(([x, y]) => Math.hypot(x - b.x, y - b.y) < b.r + 1)) {
      m.crever(b);
      return;
    }
    /* l'eau qui tourne dedans freine sa course : il roule, puis s'arrête */ if (!b.sub && Math.abs(Y) < 6) {
      B.setAngularVelocity(B.getAngularVelocity() * Math.exp(-dt * 3.5));
      B.setLinearVelocity(V2(v.x * Math.exp(-dt * 1.8), v.y));
    }
    /* elle ballotte : chaque secousse l'écrase, puis elle se balance en s'apaisant */
    if (dv > 9) {
      b.oa = Math.atan2(dy, dx);
      b.ov = (b.ov || 0) - Math.min(9, dv * 0.075);
    }
    b.ov = (b.ov || 0) + (-(b.on || 0) * 520 - (b.ov || 0) * 5) * dt;
    b.on = cl((b.on || 0) + b.ov * dt, -0.26, 0.26);
    /* la lumière l'attire, si elle le voit */
    let fx = 0,
      fy = 0;
    const tire = (x, y, R, f) => {
      const ux = x - b.x,
        uy = y - b.y,
        d = Math.hypot(ux, uy);
      if (d < b.r + 9 || d > R) return;
      const q = f * bosse((d - b.r) / R);
      fx += (ux / d) * q;
      fy += (uy / d) * q;
    };
    for (const l of m.lumieres)
      if (l.lampe || l.torche) {
        if (!l.vue || m.voit(l, b.x + ((l.x - b.x) * b.r) / Math.max(b.r, Math.hypot(l.x - b.x, l.y - b.y)), b.y))
          tire(l.x, l.y, (l.R || 46) * 1.3, l.torche ? 9 : 19);
      }
    let g = null,
      q = 40;
    for (const [x, y, f] of m.aimants) {
      const d = Math.hypot(x - b.x, y - b.y);
      if (d < q) {
        q = d;
        g = [x, y, f];
      }
    }
    if (g) tire(g[0], g[1], 60, 22 * Math.min(1, g[2]));
    if (fx || fy) B.applyForceToCenter(V2(fx * b.masse, fy * b.masse), true);
  }
  /* ── les contenants ── V : l'eau dedans. Tout se déduit de la forme du creux : jusqu'où elle monte, par où elle sort. */
  const creux = (b, e = 1.1) => {
      const w = b.w / 2 - e,
        h = b.h / 2;
      /* un peu plus étroit au fond */ return [
        [-w, -h],
        [w, -h],
        [w * 0.86, h - e],
        [-w * 0.86, h - e],
      ].map(q => m.monter(b, ...q));
    },
    aire = P => {
      let a = 0;
      for (let i = 0; i < P.length; i++) {
        const p = P[i],
          q = P[(i + 1) % P.length];
        a += p[0] * q[1] - q[0] * p[1];
      }
      return Math.abs(a) / 2;
    };
  /* ce qui est sous la ligne d'eau ; k : la pente de cette ligne quand ça ballotte */
  const sousLigne = (P, Y, k = 0, x0 = 0) => {
    const R = [],
      f = p => p[1] - (Y + (p[0] - x0) * k);
    for (let i = 0; i < P.length; i++) {
      const p = P[i],
        q = P[(i + 1) % P.length],
        a = f(p),
        b = f(q);
      if (a >= 0) R.push(p);
      if (a * b < 0) {
        const t = a / (a - b);
        R.push([lp(p[0], q[0], t), lp(p[1], q[1], t)]);
      }
    }
    return R;
  };
  const niveauDe = (P, V) => {
    let a = Math.min(...P.map(p => p[1])),
      b = Math.max(...P.map(p => p[1]));
    for (let i = 0; i < 16; i++) {
      const y = (a + b) / 2;
      if (aire(sousLigne(P, y)) > V) a = y;
      else b = y;
    }
    return (a + b) / 2;
  };
  /* ── les sabliers ── L'eau y reste à plat, même quand il tourne. Elle passe le col d'autant plus vite qu'elle pèse au-dessus (Torricelli), et la lumière
     la retient : une lanterne près de l'ampoule pleine ralentit l'écoulement. À chaque bout, un clapet cède sous l'eau qui tombe et se ferme sous celle qu'il porte. */
  const PROFIL = [
    [0.04, 0],
    [0.04, 0.07],
    [0.42, 0.25],
    [0.8, 0.48],
    [1, 0.74],
    [1, 0.92],
    [0.93, 1],
  ];
  for (const o of sc.sabliers || []) {
    const s = {
      w: 34,
      h: 62,
      col: 1.6,
      sol: o.y + 74,
      but: 0,
      vu: 0,
      cible: 0,
      a: 0,
      om: 0,
      V: [0, 0],
      debit: 0,
      verse: 0,
      pe: 0,
      pv: 0,
      ...o,
    };
    s.bouche = s.w * 0.42;
    s.en = (u, v) => [s.x + u * Math.cos(s.a) - v * Math.sin(s.a), s.y + u * Math.sin(s.a) + v * Math.cos(s.a)];
    s.verre = i => {
      const e = i ? 1 : -1;
      return [...PROFIL, ...PROFIL.map(([u, v]) => [-u, v]).reverse()].map(([u, v]) => s.en(u * s.w, e * v * s.h));
    };
    s.cap = aire(s.verre(0));
    s.tour = () => s.a * 3;
    sabliers.push(s);
  }
  /* de combien les lumières soulèvent l'eau, à cet endroit */
  const souleve = (x, y) => {
    let v = 0;
    for (const l of m.lueurs)
      if (!l.tache && l.vue && m.voit(l, x, y))
        v += (l.torche ? 24 : lp(32, 88, l.loin)) * l.p * bosse(Math.hypot(x - l.x, y - l.y) / l.P);
    return v;
  };
  function sablier(s, dt) {
    if (s.vu !== s.but) {
      s.cible += Math.PI;
      s.vu = s.but;
    }
    const om = s.om;
    s.om += ((s.cible - s.a) * 26 - s.om * 9.6) * dt;
    s.a += s.om * dt;
    /* l'eau ballotte quand il s'arrête */
    s.pv += (-s.pe * 120 - s.pv * 3.4 + ((s.om - om) / dt) * 0.9) * dt;
    s.pe = cl(s.pe + s.pv * dt, -0.3, 0.3);
    const P = [s.verre(0), s.verre(1)],
      Y = P.map((q, i) => niveauDe(q, s.V[i])),
      charge = Y.map((y, i) => (s.V[i] > 0 ? Math.max(0, s.y - y) : 0)),
      clarte = [-1, 1].map(e => souleve(...s.en(0, e * s.h * 0.6))),
      d = charge[0] - charge[1] - clarte[0] + clarte[1],
      [de, vers] = d > 0 ? [0, 1] : [1, 0],
      q = charge[de] ? Math.min(s.V[de], s.cap - s.V[vers], Math.sqrt(2 * S1 * Math.abs(d)) * 0.62 * s.col * dt) : 0;
    s.V[de] -= q;
    s.V[vers] += q;
    s.debit += (q / dt - s.debit) * 0.2;
    s.P = P;
    s.Y = Y;
    /* on le remplit : ce qui tombe dans l'entonnoir pousse le clapet. Plein, ça déborde. */
    const c = Math.cos(s.a),
      haut = c > 0 ? 0 : 1,
      my = s.y - s.h - 8;
    s.verse *= 1 - dt * 3;
    if (Math.abs(c) > 0.96)
      for (const g of m.eau.gouttes) {
        if (g.vy <= 0 || Math.abs(g.x - s.x) > s.bouche || Math.abs(g.y - my) > 4 + g.vy * dt) continue;
        const t = Math.min(g.a, s.cap - s.V[haut]);
        s.V[haut] += t;
        g.a -= t;
        s.verse = 1;
        if (g.a > 0) {
          g.vx = (Math.sign(g.x - s.x) || 1) * 34;
          g.vy = -12;
          g.x = s.x + Math.sign(g.vx) * (s.bouche + 1);
        }
      }
    if (s.porte != null) vantaux[s.porte].but = cl(charge[haut] / (s.h * 0.9), 0, 1);
  }
  /* l'eau d'une ampoule ; ep : seulement ce qui est à moins de tant de la surface */
  m.sable = (s, i, ep) => {
    if (s.V[i] <= 0.5) return [];
    const E = sousLigne(s.P[i], s.Y[i], s.pe, s.x);
    if (!ep) return E;
    const f = ([x, y]) => [x, -y];
    return sousLigne(E.map(f), -s.Y[i] - ep, -s.pe, s.x).map(f);
  };
  m.contenu = b => {
    const P = creux(b);
    return b.V > 0.5 ? sousLigne(P, niveauDe(P, b.V), cl(b.pe || 0, -0.5, 0.5), b.x) : [];
  };
  function contenant(b, dt) {
    const P = creux(b),
      B = b.B,
      I0 = (b.I0 ??= B.getInertia()),
      M0 = (b.M0 ??= b.masse);
    b.V ??= 0;
    const cap = (b.cap ??= aire(P));
    /* la ligne d'eau bascule quand on le secoue, puis revient */ const v = B.getLinearVelocity(),
      X = b.fantome ? (b.x - (b.xv ?? b.x)) / dt : v.x / S,
      ac = cl((X - (b.vv ?? X)) / dt, -900, 900);
    b.xv = b.x;
    b.vv = X;
    b.pv = (b.pv || 0) + (-(b.pe || 0) * 190 - (b.pv || 0) * 5 - ac * 0.1) * dt;
    b.pe = (b.pe || 0) + b.pv * dt;
    let bas = P[0][1] > P[1][1] ? P[0] : P[1];
    const g = P[0],
      d = P[1],
      ouvre = -b.c; /* ouvre <0 : l'ouverture regarde le ciel */
    /* le bord passe sous l'eau : elle y entre */
    const mx = (g[0] + d[0]) / 2,
      my = (g[1] + d[1]) / 2,
      n = m.niveau(bas[0], bas[1] + 0.5, 0) ?? m.niveau(mx, my, 0);
    if (n != null && n < bas[1] && b.V < cap - 0.5) {
      const q = Math.min(cap - b.V, ((60 + 90 * Math.sqrt(Math.max(0, bas[1] - n))) * dt * b.w) / 12);
      b.V += m.eau.puiser(bas[0], bas[1] + 1, q);
    }
    /* l'eau dépasse le bord le plus bas : elle sort par là */
    else if (b.V > 0.2) {
      /* secoué, l'eau penche : elle passe par le bord qu'elle atteint le premier */
      const k = cl(b.pe || 0, -0.5, 0.5) * 0.6,
        ligne = p => p[1] - (p[0] - b.x) * k,
        max = ouvre > 0 ? 0 : aire(sousLigne(P, Math.max(ligne(g), ligne(d)), k, b.x)),
        trop = b.V - max;
      if (trop > 0.2 && ouvre <= 0) bas = ligne(g) > ligne(d) ? g : d;
      if (trop > 0.2) {
        const q = Math.min(trop, Math.max(20, trop * 7) * dt);
        b.V -= q;
        b.reste = (b.reste || 0) + q;
        if (b.reste > 3 || b.V < 0.3) {
          const s = Math.sign(bas[0] - b.x) || 1;
          m.verse(bas[0] + s, bas[1] + 1, X * 0.8 + s * 14, 10 + (b.fantome ? 0 : (v.y / S) * 0.8), b.reste);
          b.reste = 0;
        }
      }
    }
    /* il pleut dedans, ou on y verse */
    for (const q of m.eau.gouttes)
      if (q.vy > 0 && b.V + q.a <= cap && Math.abs(q.x - mx) < b.w / 2 - 1 && Math.abs(q.y - my) < 3.5 && b.c > 0.7) {
        b.V += q.a;
        q.a = 0;
      }
    const M = M0 + b.V * S * S;
    if (Math.abs(M - b.masse) > 0.01 && B.getType() === 'dynamic') {
      B.setMassData({ mass: M, center: V2(0, b.h * 0.18 * S), I: (I0 * M) / M0 });
      b.masse = M;
    } else if (b.fantome) b.masse = M;
  }
  /* une herse au bout de sa chaîne. Elle monte sans attendre ; elle retombe de son poids, sauf si quelque chose est dessous : elle s'y pose. */
  const suivre = (v, dt) => {
    const f = m.corps[v.flotteur],
      but = cl((f.y - v.repos - (v.mou || 0)) * (v.palan || 1), 0, v.h),
      leve = (v.leve ??= 0),
      la = but > leve ? Math.min(but, leve + 90 * dt) : Math.max(but, leve - 60 * dt);
    if (Math.abs(la - leve) < 0.02) return;
    if (la < leve) {
      let pris = 0;
      m.monde.queryAABB(planck.AABB(V2((v.x - 2) * S, (v.y1 - leve - 1) * S), V2((v.x + 2) * S, (v.y1 - la) * S)), F => {
        const B = F.getBody();
        if (B !== v.b.B && B.getType() === 'dynamic' && !F.isSensor()) pris = 1;
        return !pris;
      });
      if (pris) return;
    }
    v.leve = la;
    v.k = la / v.h;
    m.pose(v.b, v.x, (v.y0 + v.y1) / 2 - la, true);
    if (la === but && la === 0) m.sons.push(['choc', 0.4, 'fer']);
  };
  m.reserves = dt => {
    for (const l of m.leviers) {
      if (l.fait !== l.but) commander(l);
      l.k += (l.but - l.k) * Math.min(1, dt * 9);
    }
    for (const v of vantaux)
      if (v.flotteur != null) suivre(v, dt);
      else if (v.k !== v.but) {
        const pas = dt / (v.battant ? 0.45 : 1.3);
        v.k = v.but > v.k ? Math.min(v.but, v.k + pas) : Math.max(v.but, v.k - pas);
        const e = v.battant ? +(v.k > 0.3) : ease(v.k);
        m.pose(v.b, v.x, (v.y0 + v.y1) / 2 - e * (v.h - 4), true);
        m.eau.lever(v.passages, v.k >= 1 ? 1e9 : e * v.h);
        if (v.k === v.but && v.prise) m.sons.push(['choc', 0.5, 'fer']);
      }
    for (const r of robinets) {
      r.k += (r.but - r.k) * Math.min(1, dt * 4);
      r.om = lp(r.om, (r.but - r.k) * 7, 0.2);
      r.a += r.om * 7.2 * dt;
      if (r.k < 0.02) continue;
      const h = m.eau.charge(r.src[0], r.src[1], r.y);
      if (h <= 0) continue;
      const v = Math.min(250, Math.sqrt(2 * S1 * h) * 0.62),
        q = m.eau.puiser(r.src[0], r.src[1], v * r.l * r.k * dt);
      r.reste += q;
      if (r.reste > 6 || (q <= 0 && r.reste > 0)) {
        m.verse(r.x, r.y, r.dir[0] * v + (Math.random() - 0.5) * 5, r.dir[1] * v, r.reste);
        r.reste = 0;
      }
    }
    for (const s of sabliers) sablier(s, dt);
    for (const b of [...m.corps])
      if (b.k === 'ballon') ballon(b, dt);
      else if (b.creux) contenant(b, dt);
  };
}
