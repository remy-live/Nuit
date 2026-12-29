/* ═════════════ CE QUI CASSE ═════════════
   Un mur, un plancher, une barricade : des blocs, et le joint qui les tient. Une seule règle.
   Chaque bloc reçoit une force : la poussée de l'eau, ce qui le heurte, ce qui pèse dessus. Son joint en supporte tant, selon ce qu'il touche encore.
   En dessous, rien ne bouge. Quand on approche de sa limite, il s'use : il se fend, il suinte, et plus il est usé, moins il porte. Un vrai choc l'arrache d'un coup.
   Ses voisins ont alors un appui de moins ; et ce qui ne tient plus à rien tombe. Une digue qui cède d'un coup, c'est cela, et rien d'autre.
   sc.murs : { x0, y0, x1, y1, rangs, cols, mat, joint, scelle } — joint en newtons par mètre de contact ; scelle : les mains n'y peuvent rien, il faut plus fort. */
const JOINT = { pierre: 80, bois: 75 },
  AMORTI = 0.06, // un choc se répartit sur ce temps
  FATIGUE = 0.55, // la part de sa limite à partir de laquelle un joint s'use
  USURE = 0.8, // à quelle allure
  RUPTURE = 1.7; // au-delà, il part d'un coup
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
    /* un jeu, pour qu'il ne reste pas coincé entre ses voisins */
    const f = b.F;
    b.B.destroyFixture(f);
    b.F = b.B.createFixture(new planck.Box((b.w / 2 - 0.5) * S, (b.h / 2 - 0.5) * S), {
      density: b.d,
      friction: 0.62,
      restitution: 0,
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
    for (const b of libres) if (!b.fixe && !b.fantome) emporter(b, dt);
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
