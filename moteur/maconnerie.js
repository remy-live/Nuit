/* ═════════════ CE QUI CASSE ═════════════
   Un mur, un plancher, une barricade : des blocs, et le joint qui les tient. Une seule règle.
   Chaque bloc reçoit une force : la poussée de l'eau, ce qui le heurte, ce qui pèse dessus. Son joint en supporte tant, selon ce qu'il touche encore.
   En dessous, rien ne bouge. Quand on approche de sa limite, il s'use : il se fend, il suinte, et plus il est usé, moins il porte. Un vrai choc l'arrache d'un coup.
   Ses voisins ont alors un appui de moins ; et ce qui ne tient plus à rien tombe. Une digue qui cède d'un coup, c'est cela, et rien d'autre.
   sc.murs : { x0, y0, x1, y1, rangs, cols, mat, joint, scelle } — joint en newtons par mètre de contact ; scelle : les mains n'y peuvent rien, il faut plus fort ; perce : une corde passe au travers. */
const JOINT = { pierre: 80, bois: 75 },
  AMORTI = 0.06, // un choc se répartit sur ce temps
  FATIGUE = 0.55, // la part de sa limite à partir de laquelle un joint s'use
  USURE = 0.8, // à quelle allure
  RUPTURE = 1.7, // au-delà, il part d'un coup
  FRACAS = 150, // la vitesse que perd une pierre, d'un coup, quand elle se casse
  GRAVIER = 9; // plus petit que cela, un morceau ne se casse plus
/* un nombre au hasard, toujours le même pour une même pierre */
const grain = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/* une pierre taillée : huit coins, aucun pareil. C'est sa forme dans le mur, et celle qui roule quand elle en est sortie. */
function pierreTaillee(w, h, i) {
  const [a, b, c] = [w / 2, h / 2, Math.min(w, h) / 2],
    z = k => 0.3 + 0.7 * grain(i, k),
    r = k => c * (0.16 + 0.34 * grain(i, k));
  return [
    [-a + z(1), -b + z(2) + r(20)],
    [-a + z(1) + r(21), -b + z(3)],
    [a - z(4) - r(22), -b + z(5)],
    [a - z(6), -b + z(7) + r(23)],
    [a - z(8), b - z(9) - r(24)],
    [a - z(8) - r(25), b - z(2)],
    [-a + z(5) + r(26), b - z(4)],
    [-a + z(3), b - z(6) - r(27)],
  ];
}
/* ce qu'il en reste d'un côté d'une droite (elle passe par p, tournée vers n) */
function couperEnDeux(P, p, n) {
  const cote = q => (q[0] - p[0]) * n[0] + (q[1] - p[1]) * n[1],
    A = [],
    B = [];
  P.forEach((q, i) => {
    const s = P[(i + 1) % P.length],
      [u, v] = [cote(q), cote(s)];
    (u >= 0 ? A : B).push(q);
    if (u * v < 0) {
      const t = u / (u - v),
        c = [lp(q[0], s[0], t), lp(q[1], s[1], t)];
      A.push(c);
      B.push(c);
    }
  });
  return [A, B];
}
/* l'aire d'une forme, et son milieu */
function milieuDe(P) {
  let [a, x, y] = [0, 0, 0];
  P.forEach(([u, v], i) => {
    const [w, z] = P[(i + 1) % P.length],
      k = u * z - w * v;
    a += k / 2;
    x += ((u + w) * k) / 6;
    y += ((v + z) * k) / 6;
  });
  return [Math.abs(a), x / a, y / a];
}
function Maconnerie(m, sc) {
  const murs = (m.murs = []),
    libres = [];
  const seg = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0);

  /* poser les blocs : un rang sur deux est décalé d'un demi-bloc */
  for (const o of sc.murs || []) {
    const mat = o.mat || 'pierre',
      R = o.rangs || 1,
      C = o.cols || 1,
      W = o.x1 - o.x0,
      h = (o.y1 - o.y0) / R,
      w = W / C,
      mur = { ...o, mat, joint: o.joint || JOINT[mat], blocs: [] };
    for (let r = 0; r < R; r++) {
      const L = [o.x0];
      for (let x = o.x0 + (r % 2 && C > 1 && R > 1 ? w / 2 : w); x < o.x1 - 1; x += w) L.push(x);
      L.push(o.x1);
      for (let i = 0; i + 1 < L.length; i++) {
        const g = L[i],
          d = L[i + 1];
        const b = m.ajoute({
          k: 'moellon',
          x: (g + d) / 2,
          y: o.y0 + (r + 0.5) * h,
          w: d - g,
          h,
          mat,
          fixe: 1,
          anneaux: [],
          mur,
          taille: mat === 'pierre' ? pierreTaillee(d - g, h, g * 0.37 + (o.y0 + r * h) * 0.11) : null,
          sansCorde: o.perce,
          rang: r,
          usure: 0,
          fx: 0,
          fy: 0,
          sx: 0,
          sy: 0,
          boite: [g, o.y0 + r * h, d, o.y0 + (r + 1) * h],
        });
        mur.blocs.push(b);
      }
    }
    /* ce que chaque bloc touche : un autre bloc, ou la roche */
    for (const a of mur.blocs) {
      const [x0, y0, x1, y1] = a.boite;
      a.liens = [];
      for (const b of mur.blocs) {
        if (a === b) continue;
        const [u0, v0, u1, v1] = b.boite,
          l =
            Math.abs(y1 - v0) < 0.1 || Math.abs(y0 - v1) < 0.1
              ? seg(x0, x1, u0, u1)
              : Math.abs(x1 - u0) < 0.1 || Math.abs(x0 - u1) < 0.1
                ? seg(y0, y1, v0, v1)
                : 0;
        if (l > 0.5) a.liens.push({ b, l, dessous: Math.abs(y1 - v0) < 0.1 });
      }
      const roche = (f, n) => {
        let k = 0;
        for (let i = 0; i < n; i++) if (m.dist(...f((i + 0.5) / n)) < 1) k++;
        return (k / n) * 1;
      };
      for (const [f, l, dessous] of [
        [t => [lp(x0, x1, t), y1 + 1.5], x1 - x0, true],
        [t => [lp(x0, x1, t), y0 - 1.5], x1 - x0, false],
        [t => [x0 - 1.5, lp(y0, y1, t)], y1 - y0, false],
        [t => [x1 + 1.5, lp(y0, y1, t)], y1 - y0, false],
      ]) {
        const k = roche(f, 5);
        if (k > 0) a.liens.push({ b: null, l: l * k, dessous });
      }
    }
    murs.push(mur);
    ouvrir(mur, 1);
  }

  /* là où il manque une pierre, l'eau passe */
  function ouvrir(mur, debut) {
    m.eau.barrer(
      mur,
      x => {
        const P = mur.blocs.filter(b => b.boite[0] <= x && b.boite[2] >= x).sort((a, b) => a.boite[1] - b.boite[1]),
          L = [];
        let y = -Infinity;
        for (const b of P) {
          if (b.boite[1] - y > 0.1) L.push([y, b.boite[1]]);
          y = b.boite[3];
        }
        if (mur.y1 - y > 0.1) L.push([y, Infinity]);
        return L;
      },
      debut,
    );
  }

  const mat = b => b.mat === 'pierre';
  const tenue = b => {
    let l = 0;
    for (const q of b.liens) l += q.l;
    return b.mur.joint * l * S * (1 - b.usure);
  };

  /* un bloc s'en va : le voilà un objet comme les autres */
  m.desceller = (b, vx = 0, vy = 0) => {
    const mur = b.mur;
    if (!mur) return;
    mur.blocs.splice(mur.blocs.indexOf(b), 1);
    for (const a of mur.blocs) a.liens = a.liens.filter(q => q.b !== b);
    b.mur = null;
    b.venuDe = mur;
    libres.push(b);
    b.fixe = 0;
    b.petit = 1;
    b.menu = Math.max(b.w, b.h) <= 14 ? 1 : 0; /* un moellon : elle l'enjambe */
    b.B.setType('dynamic');
    b.masse = b.B.getMass();
    /* elle garde la forme qu'elle avait dans le mur ; un peu de jeu, pour qu'elle ne reste pas coincée entre ses voisines */
    if (b.taille) b.contour = b.taille.map(([x, y]) => [x * 0.96, y * 0.96]);
    const f = b.F;
    b.B.destroyFixture(f);
    const forme = b.taille
      ? new planck.Polygon(b.contour.map(([x, y]) => V2(x * S, y * S)))
      : new planck.Box((b.w / 2 - 0.5) * S, (b.h / 2 - 0.5) * S);
    if (b.taille) b.B.setAngularDamping(0.12);
    b.F = b.B.createFixture(forme, {
      density: b.d,
      friction: b.taille ? 0.72 : 0.62,
      restitution: b.taille ? 0.07 : 0,
      filterCategoryBits: 2,
      filterMaskBits: b.menu ? 0xffff & ~4 : 0xffff,
    });
    b.masse = b.B.getMass();
    b.B.setLinearVelocity(V2(vx * S, vy * S));
    b.B.setAngularVelocity((Math.random() - 0.5) * 2);
    b.B.setAwake(true);
    b.vx0 = vx;
    b.vy0 = vy;
    b.x0 = b.x;
    b.y0 = b.y;
    m.eclats.push({ x: b.x, y: b.y, t: 0, c: b.mat === 'bois' ? '#a98d6c' : '#8b9bb0' });
    m.sons.push(b.mat === 'bois' ? 'casse' : ['choc', 0.8, 'pierre']);
    mur.change = 1;
  };
  /* une pierre se casse en deux, en travers de sa longueur ; ses morceaux s'écartent. Rend les morceaux. */
  m.briser = (b, elan = 20) => {
    if (!b.contour || b.mat !== 'pierre' || b.mur || Math.max(b.w, b.h) < GRAVIER) return [b];
    const i = b.x * 0.31 + b.y * 0.17,
      long = b.w > b.h ? 0 : Math.PI / 2,
      a = long + (grain(i, 1) - 0.5) * 1.3,
      n = [Math.cos(a), Math.sin(a)],
      v = b.B.getLinearVelocity(),
      w = b.B.getAngularVelocity(),
      L = couperEnDeux(b.contour, [(grain(i, 2) - 0.5) * b.w * 0.3, (grain(i, 3) - 0.5) * b.h * 0.3], n)
        .map(P => [P, ...milieuDe(P)])
        .filter(([P, aire]) => P.length > 2 && aire > 9);
    if (L.length < 2) return [b];
    m.retire(b);
    libres.splice(libres.indexOf(b), 1);
    m.eclats.push({ x: b.x, y: b.y, t: 0, c: '#8b9bb0' });
    m.sons.push(['choc', 0.7, 'pierre']);
    return L.map(([P, , x, y], k) => {
      const [X, Y] = m.monter(b, x, y),
        s = k ? -1 : 1,
        q = m.ajoute({
          k: 'moellon',
          x: X,
          y: Y,
          a: b.a,
          mat: 'pierre',
          contour: P.map(([u, z]) => [u - x, z - y]),
          petit: 1,
          anneaux: [],
          venuDe: b.venuDe,
        });
      q.F.setFriction(0.72);
      q.F.setRestitution(0.07);
      q.B.setAngularDamping(0.12);
      q.B.setLinearVelocity(V2(v.x + s * (n[0] * b.c - n[1] * b.s) * elan * S, v.y + s * (n[0] * b.s + n[1] * b.c) * elan * S));
      q.B.setAngularVelocity(w + s * (1 + 3 * grain(i, 5)));
      libres.push(q);
      return q;
    });
  };
  /* ce qui n'est plus relié à la roche, de bloc en bloc, tombe avec le reste */
  function tenirEnsemble(mur) {
    const vus = new Set(mur.blocs.filter(b => b.liens.some(q => !q.b))),
      pile = [...vus];
    while (pile.length)
      for (const q of pile.pop().liens)
        if (q.b && !vus.has(q.b)) {
          vus.add(q.b);
          pile.push(q.b);
        }
    for (const b of mur.blocs.filter(b => !vus.has(b))) m.desceller(b);
  }

  /* un élan reçu (choc, saut) : il entre dans la force, étalé sur un court instant */
  m.heurter = (b, jx, jy) => {
    b.fx += jx / AMORTI;
    b.fy += jy / AMORTI;
  };
  /* gratter un joint : à la main, au doigt */
  m.gratter = (b, k) => {
    b.usure = Math.min(1, b.usure + k);
    m.eclats.push({ x: b.x, y: b.y, t: 0.2, c: '#8b9bb0' });
    m.sons.push(['choc', 0.4, 'pierre']);
  };
  m.blocEn = (x, y) => {
    for (const mur of murs) for (const b of mur.blocs) if (m.contient(b, x, y, 1)) return b;
    return null;
  };

  /* ce qui le touche le pousse */
  if (murs.length)
    m.monde.on('post-solve', (c, imp) => {
      /* une pierre libre qui s'arrête d'un coup : elle se cassera */
      for (const f of [c.getFixtureA(), c.getFixtureB()]) {
        const b = f.getBody().getUserData();
        if (b?.k === 'moellon' && !b.mur && Math.max(...imp.normalImpulses) > FRACAS * S * b.masse) b.casse = 1;
      }
      const a = c.getFixtureA().getBody().getUserData(),
        z = c.getFixtureB().getBody().getUserData(),
        b = a?.mur ? a : z?.mur ? z : null;
      /* une pierre qui sort du mur frotte contre ses voisines : ce n'est pas un choc */
      const autre = b === a ? z : a;
      if (!b || !autre || autre.venuDe === b.mur || autre.oriane) return;
      const n = c.getWorldManifold(null)?.normal;
      if (!n) return;
      let j = 0;
      for (const q of imp.normalImpulses) j += q;
      if (b === a) j = -j;
      b.sx += n.x * j;
      b.sy += n.y * j;
    });

  /* une pierre partie n'est plus tenue, mais l'eau la pousse encore : autant que la différence de hauteur d'un côté à l'autre */
  function emporter(b, dt) {
    if (!b.sub) return;
    const p = m.eau.pression(b.x - b.w / 2 - 3, b.y) - m.eau.pression(b.x + b.w / 2 + 3, b.y);
    b.B.applyLinearImpulse(V2(cl(p, -70, 70) * b.h * GRAV * S * S * S * dt, 0), b.B.getPosition(), true);
  }
  m.maconner = dt => {
    for (const b of [...libres]) {
      if (b.casse) {
        b.casse = 0;
        m.briser(b);
      } else if (!b.fixe && !b.fantome) emporter(b, dt);
    }
    for (const mur of murs) {
      if (!mur.blocs.length) continue;
      /* la poussée de l'eau, rang par rang : la différence entre les deux côtés, partagée entre les blocs du rang */
      const rangs = new Map();
      for (const b of mur.blocs) (rangs.get(b.rang) || rangs.set(b.rang, []).get(b.rang)).push(b);
      const f = k => k * GRAV * S * S * S;
      for (const L of rangs.values()) {
        const [, y0, , y1] = L[0].boite,
          y = (y0 + y1) / 2,
          p = m.eau.pression(mur.x0 - 3, y) - m.eau.pression(mur.x1 + 3, y);
        for (const b of L) {
          b.eau = p;
          b.px = f(p * (y1 - y0)) / L.length;
          b.py = b.liens.some(q => q.dessous)
            ? 0
            : f((m.eau.pression(b.x, y0 - 2) - m.eau.pression(b.x, y1 + 2)) * b.w + b.w * b.h * b.d);
        }
      }
      for (const b of [...mur.blocs]) {
        if (!b.mur) continue;
        /* Doriane dessus : son poids */
        if (b.charge) b.py += 2.6 * GRAV * S;
        b.charge = 0;
        /* les chocs s'amortissent, les appuis restent */
        const z = Math.exp(-dt / AMORTI);
        b.fx = b.fx * z + b.sx / AMORTI;
        b.fy = b.fy * z + b.sy / AMORTI;
        b.sx = b.sy = 0;
        const x = b.fx + b.px,
          y = b.fy + b.py,
          F = Math.hypot(x, y),
          q = F / Math.max(1, tenue(b));
        b.peine = q;
        if (q > FATIGUE) b.usure = Math.min(1, b.usure + dt * (q - FATIGUE) * USURE);
        if (q > RUPTURE || b.usure >= 1) {
          const u = Math.min(60, (F / (b.w * b.h * b.d * S * S)) * 0.35 * 1.5);
          m.desceller(b, F ? (x / F) * u : 0, F ? (y / F) * u : 0);
          continue;
        }
        /* l'eau s'infiltre entre les pierres : un rien quand le joint est bon, un filet quand il est fendu. Cette eau-là vient de l'autre côté. */
        if (mat(b) && Math.abs(b.eau) > 3) {
          const s = Math.sign(b.eau);
          b.goutte =
            (b.goutte || 0) +
            m.eau.puiser(s > 0 ? mur.x0 - 3 : mur.x1 + 3, b.y, (0.006 + b.usure) * Math.min(60, Math.abs(b.eau)) * 0.014);
          if (b.goutte > 1.2) {
            m.verse(
              s > 0 ? mur.x1 + 1.5 : mur.x0 - 1.5,
              b.y + (Math.random() - 0.5) * b.h * 0.6,
              s * (6 + Math.abs(b.eau) * b.usure),
              0,
              b.goutte,
            );
            b.goutte = 0;
          }
        }
      }
      if (mur.change) {
        mur.change = 0;
        tenirEnsemble(mur);
        mur.change = 0;
        ouvrir(mur);
      }
    }
  };
}
