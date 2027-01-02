/* ═════════════ LE MONDE ═════════════
   Un seul moteur pour tous les tableaux. 10 pixels = 1 mètre. La densité 1 est celle de l'eau.
   sc.L, sc.haut, sc.bas : jusqu'où va le tableau, à droite, en haut et en bas ; sc.gauche : où il commence, s'il est loin de zéro
   roches   : des polygones, et la distance signée à leur bord
   eau      : voir eau.js
   objets   : Planck (Box2D)
   cordes   : des nœuds légers, résolus d'un bloc ; elles ne s'étirent pas, quelle que soit la charge
   lumière  : une force sur l'eau qu'elle éclaire. L'ombre retient l'eau. */
const GRAV = 330,
  S = 0.1,
  V2 = (x, y) => planck.Vec2(x, y),
  cl = (v, a, b) => (v < a ? a : v > b ? b : v),
  lp = (a, b, t) => a + (b - a) * t;
const MATIERE = {
  roc: { mu: 1.5, v: 1 },
  bois: { mu: 1.3, v: 1 },
  sable: { mu: 1, v: 0.8 },
  vase: { mu: 1.2, v: 0.42, mou: 4.5 },
  algue: { mu: 0.13, v: 1 },
  fer: { mu: 0.9, v: 1 },
};
const DENS = { bois: 0.42, pierre: 2.2, fer: 3.4, liege: 0.18 };
function Monde(sc) {
  const LW = sc.L || 320,
    LH = sc.bas ?? 200,
    HT = sc.haut ?? -120,
    m = {
      sc,
      LW,
      LH,
      HT,
      t: 0,
      corps: [],
      cordes: [],
      treuils: [],
      crocs: [...(sc.crocs || [])],
      ecrans: [], // ce qui arrête la lune, et rien d'autre
      torches: (sc.torches || []).map(([x, y]) => ({ x, y, feu: 1 })),
      miroirs: (sc.miroirs || []).map(o => ({ ...o })),
      fanaux: (sc.fanaux || [])
        .map(([x, y, porte = 0]) => ({ x, y, porte, R: 78, F: 1050, r0: 16, lampe: 1, feu: 1, lum: 1 }))
        .map(l => (l.src = l)),
      poulies: sc.poulies || [],
      rais: [],
      aimants: [],
      appels: [], // ce qu'un niveau ajoute : [x, y, force], l'eau s'y dresse
      posees: [],
      usages: [],
      vent: 0,
      vent0: sc.vent || 0,
      taches: [],
      sons: [],
      eclats: [],
    };
  /* ── roches ── et ce qui est dur comme elles : la cage des ventilateurs */
  const rocs = [...sc.rocs, ...(sc.ventilateurs || []).filter(f => !f.pied).map(carter)];
  const OX = (sc.gauche ?? 0) - 24,
    OY = HT,
    SW = Math.ceil(LW - OX + 24),
    SH = LH + OY * -1 + 60,
    LOIN = 26,
    sdf = new Float32Array(SW * SH).fill(LOIN),
    dans = new Uint8Array(SW * SH);
  for (const p of rocs) {
    const ys = p.filter((_, i) => i % 2),
      j1 = Math.min(SH - 1, Math.ceil(Math.max(...ys) - OY));
    for (let j = Math.max(0, Math.floor(Math.min(...ys) - OY)); j <= j1; j++) {
      const y = j + OY + 0.001,
        X = [];
      for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) {
        const ay = p[a + 1],
          by = p[b + 1];
        if (ay > y !== by > y) X.push(((p[b] - p[a]) * (y - ay)) / (by - ay) + p[a]);
      }
      X.sort((a, b) => a - b);
      for (let k = 0; k + 1 < X.length; k += 2)
        for (let i = Math.max(0, Math.ceil(X[k] - OX)); i <= Math.min(SW - 1, X[k + 1] - OX); i++) dans[j * SW + i] = 1;
    }
    for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) {
      const ax = p[a],
        ay = p[a + 1],
        ux = p[b] - ax,
        uy = p[b + 1] - ay,
        q = ux * ux + uy * uy || 1,
        x0 = Math.max(0, (Math.min(ax, p[b]) - LOIN - OX) | 0),
        x1 = Math.min(SW - 1, (Math.max(ax, p[b]) + LOIN - OX) | 0),
        y0 = Math.max(0, (Math.min(ay, p[b + 1]) - LOIN - OY) | 0),
        y1 = Math.min(SH - 1, (Math.max(ay, p[b + 1]) + LOIN - OY) | 0);
      for (let j = y0; j <= y1; j++)
        for (let i = x0; i <= x1; i++) {
          const x = i + OX - ax,
            y = j + OY - ay,
            k = cl((x * ux + y * uy) / q, 0, 1),
            d = Math.hypot(ux * k - x, uy * k - y);
          if (d < sdf[j * SW + i]) sdf[j * SW + i] = d;
        }
    }
  }
  for (let i = 0; i < sdf.length; i++) if (dans[i]) sdf[i] = -sdf[i];
  const dist = (m.dist = (x, y) => {
    const u = cl(x - OX, 0, SW - 1.01),
      v = cl(y - OY, 0, SH - 1.01),
      i = u | 0,
      j = v | 0,
      a = u - i,
      b = v - j,
      k = j * SW + i;
    return (sdf[k] * (1 - a) + sdf[k + 1] * a) * (1 - b) + (sdf[k + SW] * (1 - a) + sdf[k + SW + 1] * a) * b;
  });
  const pente = (m.pente = (x, y) => {
    const gx = dist(x + 0.8, y) - dist(x - 0.8, y),
      gy = dist(x, y + 0.8) - dist(x, y - 0.8),
      l = Math.hypot(gx, gy) || 1;
    return [gx / l, gy / l];
  });
  /* une zone : [x0, x1, matière, y0, y1] ; sans y0 ni y1, elle va du haut en bas */
  m.matiere = (x, y) => {
    for (const [x0, x1, quoi, y0 = -1e4, y1 = 1e4] of sc.zones || []) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return quoi;
    return 'roc';
  };
  /* ── objets ── */
  const monde = (m.monde = new planck.World({ gravity: V2(0, GRAV * S), allowSleep: true })),
    sol = (m.sol = monde.createBody());
  for (const p of rocs) {
    const v = [];
    for (let i = 0; i < p.length; i += 2) v.push(V2(p[i] * S, p[i + 1] * S));
    sol.createFixture(new planck.Chain(v, true), { friction: 0.7, filterCategoryBits: 1 });
  }
  for (const [x, y, r] of m.poulies)
    sol.createFixture(new planck.Circle(V2(x * S, y * S), r * S), { friction: 0.1, filterCategoryBits: 8, filterMaskBits: 0 });
  const lire = (m.lire = b => {
    const p = b.B.getPosition();
    b.x = p.x / S;
    b.y = p.y / S;
    b.a = b.B.getAngle();
    b.c = Math.cos(b.a);
    b.s = Math.sin(b.a);
  });
  m.monter = (b, u, v) => [b.x + u * b.c - v * b.s, b.y + u * b.s + v * b.c];
  /* k : caisse, planche, tonneau, pierre, rocher, bouee, bobine, lampe, seau */
  m.ajoute = o => {
    const b = Object.assign({ x: 0, y: 0, a: 0, w: 20, h: 20, mat: 'bois', anneaux: null }, o);
    b.d ??= DENS[b.mat];
    b.rond = b.r > 0;
    if (b.rond) b.w = b.h = b.r * 2;
    /* contour : une forme taillée, convexe, autour de son centre */
    b.taillee = !!b.contour;
    if (b.contour) [b.w, b.h] = [0, 1].map(i => Math.max(...b.contour.map(q => q[i])) - Math.min(...b.contour.map(q => q[i])));
    b.R = b.rond ? b.r : Math.hypot(b.w, b.h) / 2;
    b.anneaux ??= b.rond
      ? [[0, 0]]
      : [
          [0, -b.h / 2],
          [-b.w / 2, 0],
          [b.w / 2, 0],
        ];
    b.B = monde.createBody({
      type: b.fixe ? 'static' : 'dynamic',
      position: V2(b.x * S, b.y * S),
      angle: b.a,
      angularDamping: b.rond ? 0.25 : 0.4,
      linearDamping: 0.02,
      bullet: !!b.lampe,
    });
    const forme = b.rond
      ? new planck.Circle(b.r * S)
      : b.contour
        ? new planck.Polygon(b.contour.map(([x, y]) => V2(x * S, y * S)))
        : new planck.Box((b.w / 2) * S, (b.h / 2) * S);
    b.F = b.B.createFixture(forme, {
      density: b.d,
      friction: b.mu ?? (b.mat === 'fer' ? 0.5 : 0.62), // mu : ce qui est mouillé glisse
      restitution: 0,
      filterCategoryBits: 2,
      filterMaskBits: b.fantome ? 0 : (b.menu = b.petit && Math.max(b.w, b.h) <= 12.5 ? 1 : 0) ? 0xffff & ~4 : 0xffff,
    }); /* un caillou, une bouée : elle passe à côté, elle ne monte pas dessus */
    b.B.setUserData(b);
    b.contour ??= b.rond
      ? Array.from({ length: 10 }, (_, i) => [Math.cos((i / 10) * 6.2832) * b.r, Math.sin((i / 10) * 6.2832) * b.r])
      : [
          [-b.w / 2, -b.h / 2],
          [b.w / 2, -b.h / 2],
          [b.w / 2, b.h / 2],
          [-b.w / 2, b.h / 2],
        ];
    b.masse = b.B.getMass();
    lire(b);
    if (b.fragile && b.fixe) b.use = 0;
    /* entre deux rails, il ne fait que monter et descendre, toujours de niveau */
    if (b.rails) monde.createJoint(new planck.PrismaticJoint({}, sol, b.B, V2(b.x * S, b.y * S), V2(0, 1)));
    m.corps.push(b);
    return b;
  };
  m.retire = b => {
    for (const c of m.cordes)
      c.att.forEach((a, k) => {
        if (a?.b === b) c.att[k] = null;
      });
    /* ce qu'il contenait reste */
    if (b.V > 0.5) m.verse(b.x, b.y, 0, 0, b.V);
    monde.destroyBody(b.B);
    m.corps.splice(m.corps.indexOf(b), 1);
  };
  /* il change de forme, et reste ce qu'il est */
  m.reforme = (b, contour) => {
    const [bits, masque] = [b.F.getFilterCategoryBits(), b.F.getFilterMaskBits()];
    const friction = b.F.getFriction();
    b.contour = contour;
    b.taillee = true;
    [b.w, b.h] = [0, 1].map(i => Math.max(...contour.map(q => q[i])) - Math.min(...contour.map(q => q[i])));
    b.R = Math.hypot(b.w, b.h) / 2;
    b.B.destroyFixture(b.F);
    b.F = b.B.createFixture(new planck.Polygon(contour.map(([x, y]) => V2(x * S, y * S))), {
      density: b.d,
      friction,
      restitution: 0,
      filterCategoryBits: bits,
      filterMaskBits: masque,
    });
    /* la masse vient de la forme : tenu dans les bras, le corps lui-même n'en a plus */
    const poids = { mass: 0, center: V2(0, 0), I: 0 };
    b.F.getMassData(poids);
    b.masse = poids.mass;
    b.B.setAwake(true);
  };
  m.pose = (b, x, y, fixe, a = 0) => {
    b.B.setType(fixe ? 'static' : 'dynamic');
    b.B.setTransform(V2(x * S, y * S), a);
    b.B.setLinearVelocity(V2(0, 0));
    b.B.setAngularVelocity(0);
    b.B.setAwake(true);
    lire(b);
  };
  /* il est là, ou il n'y est pas : on passe au travers, et il attend à sa place qu'il y soit de nouveau */
  m.presenter = (b, la) => {
    b.fantome = la ? 0 : 1;
    b.B.setType(la && !b.fixe ? 'dynamic' : 'static');
    b.F.setFilterData({ groupIndex: 0, categoryBits: 2, maskBits: la ? 0xffff : 0 });
  };
  /* un élan de plus, d'un coup : une main qui pousse */
  m.pousser = (b, vx, vy = 0) => {
    const v = b.B.getLinearVelocity();
    b.B.setAwake(true);
    b.B.setLinearVelocity(V2(v.x + vx * S, v.y + vy * S));
  };
  m.vitesse = b => {
    const v = b.B.getLinearVelocity();
    return [v.x / S, v.y / S];
  };
  /* ce point est-il dans ce corps, à e près ? Une forme taillée ne l'occupe pas toute, sa boîte : on regarde de quel côté de chaque pan il est */
  m.contient = (b, x, y, e = 0) => {
    const dx = x - b.x,
      dy = y - b.y;
    if (b.rond) return dx * dx + dy * dy < (b.r + e) ** 2;
    const u = dx * b.c + dy * b.s,
      v = -dx * b.s + dy * b.c;
    if (!b.taillee) return Math.abs(u) < b.w / 2 + e && Math.abs(v) < b.h / 2 + e;
    if (Math.abs(u) > b.w + e || Math.abs(v) > b.h + e) return false;
    const { m_vertices: V, m_normals: N } = b.F.getShape();
    return N.every((n, i) => n.x * (u * S - V[i].x) + n.y * (v * S - V[i].y) < e * S);
  };
  /* une sonde : la première surface rencontrée de (x0,y0) à (x1,y1). sauf : un corps qu'on ignore, ou ce qui dit lesquels */
  m.sonde = (x0, y0, x1, y1, sauf) => {
    const ignore = typeof sauf === 'function' ? sauf : b => b === sauf;
    let r = null;
    monde.rayCast(V2(x0 * S, y0 * S), V2(x1 * S, y1 * S), (f, p, n, t) => {
      const b = f.getBody().getUserData();
      if (f.isSensor() || f.getFilterCategoryBits() & 12 || (b && (ignore(b) || b.fantome || b.menu || b.lampe || b.oriane)))
        return -1;
      r = { x: p.x / S, y: p.y / S, nx: n.x, ny: n.y, t, b: b || null };
      return t;
    });
    return r;
  };
  for (const o of sc.objets || []) m.ajoute(o);
  for (const [x, y, w] of sc.bascules || []) {
    const b = m.ajoute({ k: 'planche', x, y, w, h: 4, mat: 'bois', bascule: 1 });
    monde.createJoint(
      new planck.RevoluteJoint(
        { enableLimit: true, lowerAngle: -0.42, upperAngle: 0.42, enableMotor: true, maxMotorTorque: 2, motorSpeed: 0 },
        sol,
        b.B,
        V2(x * S, y * S),
      ),
    );
  }
  /* ── eau ── (eau.js) */
  const eau = (m.eau = Eau(m, sc));
  Levee(m, sc);
  m.poids = [];
  Reserves(m, sc);
  Etats(m, sc);
  /* ce qui casse, ce qui souffle, ce qui tourne */
  Maconnerie(m, sc);
  Vent(m, sc);
  Feu(m, sc);
  Rouages(m, sc);
  function forces(dt) {
    for (const p of m.poids) p.b.B.applyForce(V2(0, p.q * GRAV * S), V2(p.x * S, p.y * S), true);
    {
      const a = m.aplomb;
      if (a && a.b.sub && m.corps.includes(a.b)) {
        const B = a.b.B;
        B.applyTorque(-cl(a.x - a.b.x, -40, 40) * S * a.q * GRAV * S * 0.82 - B.getAngularVelocity() * B.getInertia() * 7, true);
      }
    }
    for (const b of m.corps) {
      const B = b.B;
      if (b.fixe || B.getType() !== 'dynamic') continue;
      const v = B.getLinearVelocity();
      if (m.tire?.b === b) {
        const T = m.tire,
          s = (b.lampe ? 430 : 240) * S;
        let ux = (T.x - b.x) * 14 * S,
          uy = (T.y - b.y) * 14 * S;
        const l = Math.hypot(ux, uy);
        if (l > s) {
          ux *= s / l;
          uy *= s / l;
        }
        const k = 1 - Math.exp(-dt * (b.lampe ? 40 : 16));
        B.setAwake(true);
        B.setLinearVelocity(V2(v.x + (ux - v.x) * k, v.y + (uy - v.y) * k - GRAV * S * dt));
        if (!b.rond) B.setAngularVelocity(B.getAngularVelocity() * (1 - Math.min(1, dt * 9)));
        if (b.creux) {
          /* tenu par l'anse, il reste droit ; « Pencher » le renverse */ const but = T.penche || 0,
            e = but - b.a + Math.round((b.a - but) / 6.2832) * 6.2832;
          B.setAngularVelocity(e * 7);
        }
        continue;
      }
      if (!B.isAwake() && !b.sub && !b.brises && Math.abs(m.vent) < 0.5) continue;
      if (b.lampe) B.applyTorque(-Math.sin(b.a) * B.getInertia() * 90, false);

      m.souffler(b);
      const p = b.sub;
      if (p) {
        const f = GRAV * S * p.A * S * S;
        /* sur un rond, l'eau appuie toujours vers le centre : elle le porte sans le faire tourner */
        B.applyForce(V2(f * p.pente, -f), b.rond ? B.getPosition() : V2(p.x * S, p.y * S), true);
        /* l'eau freine ce qui la traverse, comme le carré de la vitesse : un bouchon remonte vite, il ne jaillit pas */ const w =
            Math.hypot(v.x - p.vx * S, v.y - p.vy * 0.7 * S) / S,
          air = b.rond ? 3.14 * b.r * b.r : b.w * b.h,
          z =
            1 -
            Math.exp(
              -dt *
                ((5.5 * p.A) / air / Math.max(0.3, b.d) +
                  (0.5 * w * Math.min(b.w || b.r * 2, b.h || b.r * 2) * p.part) / (air * b.d)),
            );
        B.setLinearVelocity(V2(v.x + (p.vx * S - v.x) * z, v.y + (p.vy * 0.7 * S - v.y) * z));
        B.setAngularVelocity(B.getAngularVelocity() * Math.exp(-dt * 5));
      }
    }
  }
  /* ── cordes ──
     att[k] : à quoi tient le nœud k — {fixe:[x,y]}, {b,u,v} un objet, {tr} un treuil. Toute la corde est résolue d'un coup.
     Un nœud peut lâcher : { …, tient } dit combien de secousses il supporte. Tirée régulièrement, une corde tient toujours ; secouée, elle glisse un peu à chaque à-coup.
     MN : ce que pèse un nœud, vingt centimètres de corde. Cent mètres de corde pèsent moins qu'une caisse : c'est la caisse qui commande. */
  const MN = 0.01,
    BETA = 0.18;
  m.corde = o => {
    const c = {
      l: o.l || 5,
      x: [],
      y: [],
      vx: [],
      vy: [],
      att: [],
      charge: [],
      T: [],
      l0: 0,
      ep: o.ep || 1,
      lim: o.lim || 0,
      fil: o.fil, // un filin, trop mince pour qu'on s'y tienne : il retient les choses, il ne porte personne
      id: Math.random(),
    };
    const P = o.pts;
    let L = 0;
    const seg = [];
    for (let i = 1; i < P.length; i++) {
      const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      seg.push(d);
      L += d;
    }
    const N = Math.max(2, Math.round(L / c.l));
    for (let i = 0; i <= N; i++) {
      let d = (i / N) * L,
        k = 0;
      while (k < seg.length - 1 && d > seg[k]) {
        d -= seg[k];
        k++;
      }
      const t = d / (seg[k] || 1);
      c.x.push(lp(P[k][0], P[k + 1][0], t));
      c.y.push(lp(P[k][1], P[k + 1][1], t));
      c.vx.push(0);
      c.vy.push(0);
      c.att.push(null);
      c.charge.push(0);
    }
    c.l = (L / N) * (o.mou || 1);
    c.l0 = c.l;
    if (o.seche || o.meche)
      Object.assign(c, {
        seche: o.seche,
        meche: o.meche,
        brule: c.x.map(() => 0),
        eau: c.x.map(() => 0),
        toit: c.x.map(() => 1),
      });
    const fixer = (k, a) => {
      if (a) c.att[k] = a;
    };
    fixer(0, o.de);
    fixer(N, o.a);
    for (const [u, a] of o.lies || []) fixer(Math.round(u * N), a);
    m.cordes.push(c);
    return c;
  };
  m.ancre = (a, c, k) =>
    a.fixe || (a.b ? m.monter(a.b, a.u || 0, a.v || 0) : a.main ? a.main() : a.tr ? sortie(a.tr, c) : [0, 0]);
  /* l'endroit où la corde quitte le treuil : il glisse, il ne saute pas */
  const sortie = (t, c) => {
    const X0 = t.b ? t.b.x : t.x,
      Y0 = t.b ? t.b.y : t.y,
      r = t.r,
      k = Math.min(4, c.x.length - 1),
      dx = c.x[k] - X0,
      dy = c.y[k] - Y0,
      d = Math.hypot(dx, dy) || 1,
      but = Math.atan2(dy, dx) - (d > r ? t.sens * Math.acos(r / d) : 0);
    if (t.ex == null) t.ex = but;
    let e = (but - t.ex) % 6.2832;
    if (e > 3.1416) e -= 6.2832;
    if (e < -3.1416) e += 6.2832;
    if (!t.bout) t.ex += cl(e * 0.05, -0.012, 0.012);
    const a = t.ex + (t.bout || 0);
    return [X0 + Math.cos(a) * r, Y0 + Math.sin(a) * r];
  };
  /* deux objets noués à la même corde se touchent sans se cogner : c'est elle qui les tient */
  m.monde.on('pre-solve', q => {
    const a = q.getFixtureA().getBody().getUserData(),
      b = q.getFixtureB().getBody().getUserData();
    if (a?.noue && b?.noue && a.noue === b.noue) q.setEnabled(false);
  });
  const nouer = () => {
    for (const b of m.corps) b.noue = null;
    for (const c of m.cordes) for (const a of c.att) if (a?.b) a.b.noue = c;
  };
  function pasCorde(c, dt) {
    const N = c.x.length,
      nx = (c.nx = new Float32Array(N)),
      ny = (c.ny = new Float32Array(N)),
      px = (c.px = Float32Array.from(c.x)),
      py = (c.py = Float32Array.from(c.y)),
      W = [],
      tenus = new Set(c.att.map(a => a && (a.b || (a.tr && a.tr.b)))),
      lib = new Float32Array(N),
      J = [],
      R = i => (i === 0 ? c.l0 : c.l);
    for (let i = 0; i < N; i++) {
      const a = c.att[i];
      if (a) {
        const [ax, ay] = m.ancre(a, c, i);
        c.x[i] = px[i] = ax;
        c.y[i] = py[i] = ay;
        const b = a.b?.porteur || a.b || a.corps || (a.tr && a.tr.b);
        if (b && b.B.getType() === 'dynamic') {
          const B = b.B;
          if (!b.encorde) {
            b.encorde = 1;
            B.setSleepingAllowed(false);
          }
          const v = B.getLinearVelocity(),
            w = B.getAngularVelocity(),
            rx = (ax - b.x) * S,
            ry = (ay - b.y) * S,
            im = 1 / (b.masse + c.charge[i]),
            I = B.getInertia(),
            ii = B.isFixedRotation() || !I ? 0 : 1 / I,
            posee = B.isAwake() ? 1 : 0;
          px[i] += ((v.x - w * ry) / S) * dt;
          py[i] += ((v.y + w * rx) / S) * dt + GRAV * dt * dt * posee;
          W.push([im + ii * ry * ry, -ii * rx * ry, im + ii * rx * rx]);
          J[i] = [0, 0, b, ax, ay];
        } else W.push([0, 0, 0]);
        continue;
      }
      const eau = m.dedans(c.x[i], c.y[i]),
        g = i && i < N - 1 && c.charge[i] < 0.1 ? 0.5 : 0;
      let vx = c.vx[i] * (eau ? 0.96 : 0.9992),
        vy = c.vy[i] * (eau ? 0.96 : 0.9992);
      if (g) {
        vx += ((c.vx[i - 1] + c.vx[i + 1]) / 2 - vx) * g;
        vy += ((c.vy[i - 1] + c.vy[i + 1]) / 2 - vy) * g;
      }
      const w0 = c.jet ? m.ventEn(c.x[i], c.y[i]) : [m.vent, 0];
      vx += (w0[0] * 5 * dt) / (1 + c.charge[i] * 30) + (c.fx?.[i] || 0) * dt;
      vy += GRAV * (eau ? -0.1 : 1) * dt + (w0[1] * 5 * dt) / (1 + c.charge[i] * 30);
      px[i] += vx * dt;
      py[i] += vy * dt;
      const w = 1 / (MN + c.charge[i]);
      W.push([w, 0, w]);
      lib[i] = 1;
    }
    const TX = new Float32Array(N),
      TY = new Float32Array(N),
      T = (c.T = new Float32Array(N - 1)),
      C0 = new Float32Array(N - 1);
    const dg = new Float64Array(N),
      up = new Float64Array(N),
      lm = new Float64Array(N);
    /* un nœud contre une surface : on le repousse, et tant que la corde l'y presse il ne peut que glisser le long. La tension passe ainsi tout entière d'un côté à l'autre d'une poulie, d'une poutre ou d'un rocher.
       Ce qu'on le déplace pour le sortir de là est noté à part (ecart) : une paroi arrête, elle ne lance pas. */
    const ecart = Array.from({ length: N }, () => [0, 0, 0, 0]),
      sortir = (i, x, y, b) => {
        px[i] += x;
        py[i] += y;
        const e = ecart[i];
        e[0] += x;
        e[1] += y;
        if (b) {
          const v = b.B.getLinearVelocityFromWorldPoint(V2(px[i] * S, py[i] * S));
          e[2] = v.x / S;
          e[3] = v.y / S;
        }
      };
    const CN = new Array(N).fill(null),
      blocs = m.corps.filter(b => !(b.lampe || b.fantome || b.sansCorde || tenus.has(b))),
      toucherNoeud = i => {
        let q = null;
        const lourd = c.charge[i] > 0.5 && c.pend === i,
          r = lourd ? 4 : 1.1,
          d = dist(px[i], py[i]);
        if (d < r + 0.15) {
          const [g, h] = pente(px[i], py[i]),
            e = d < 1.1 ? Math.max(1.1 - d, Math.min(r - d, 0.12)) : Math.min(r - d, 0.12);
          if (e > 0) {
            sortir(i, g * e, h * e);
            const tx = -h,
              ty = g,
              s = ((px[i] - c.x[i]) * tx + (py[i] - c.y[i]) * ty) * 0.18;
            px[i] -= tx * s;
            py[i] -= ty * s;
          }
          q = [g, h];
        }
        for (const [x, y, R] of m.poulies) {
          const dx = px[i] - x,
            dy = py[i] - y,
            d = Math.hypot(dx, dy) || 0.01;
          if (d < R + 0.15) {
            q = [dx / d, dy / d];
            q.gorge = [x, y, R];
            if (d < R) sortir(i, x + q[0] * R - px[i], y + q[1] * R - py[i]);
          }
        }
        for (const b of blocs) {
          const dx = px[i] - b.x,
            dy = py[i] - b.y;
          if (dx * dx + dy * dy > (b.R + 1) ** 2) continue;
          if (b.rond) {
            const d = Math.hypot(dx, dy) || 0.1;
            if (d < b.r + 0.15) {
              q = [dx / d, dy / d];
              if (d < b.r) sortir(i, b.x + q[0] * b.r - px[i], b.y + q[1] * b.r - py[i], b);
            }
            continue;
          }
          const u = dx * b.c + dy * b.s,
            v = -dx * b.s + dy * b.c,
            ex = b.w / 2 + 0.15 - Math.abs(u),
            ey = b.h / 2 + 0.15 - Math.abs(v);
          if (ex > 0 && ey > 0) {
            const z = ex < ey ? [Math.sign(u), 0, ex] : [0, Math.sign(v), ey];
            q = [z[0] * b.c - z[1] * b.s, z[0] * b.s + z[1] * b.c];
            if (z[2] > 0.15) sortir(i, q[0] * (z[2] - 0.15), q[1] * (z[2] - 0.15), b);
          }
        }
        CN[i] = q;
      };
    for (let i = 0; i < N; i++) if (lib[i]) toucherNoeud(i);
    /* entre deux attaches, la corde est-elle vraiment trop tendue ? On mesure le chemin le plus court, en passant par ce qu'elle touche. Cet écart-là
       se rattrape en douceur ; tout le reste (plis, zigzags) appartient aux nœuds seuls et ne doit rien coûter aux objets. */
    {
      let a = 0,
        k = 0,
        D = 0,
        L = 0;
      for (let i = 1; i < N; i++) {
        L += R(i - 1) - (i === 1 ? c.dl || 0 : 0);
        const cle = !lib[i] || i === N - 1;
        if (cle || CN[i]) {
          D += Math.hypot(c.x[i] - c.x[k], c.y[i] - c.y[k]);
          k = i;
        }
        if (cle) {
          const e = (Math.max(0, D - L) * (1 - BETA)) / (i - a);
          for (let q = a; q < i; q++) C0[q] = e;
          a = i;
          D = L = 0;
        }
      }
    }
    const GW = new Array(N),
      sx = new Float64Array(N),
      sy = new Float64Array(N),
      ex = new Float64Array(N),
      ey = new Float64Array(N),
      /* un maillon droit coupe la gorge de la poulie ; la vraie corde en fait le tour. Voici ce qu'elle a de plus à parcourir. */
      tour = i => {
        const p = CN[i]?.gorge || CN[i + 1]?.gorge;
        if (!p) return 0;
        const ax = px[i] - p[0],
          ay = py[i] - p[1],
          bx = px[i + 1] - p[0],
          by = py[i + 1] - p[1],
          a = Math.max(p[2], Math.hypot(ax, ay)),
          b = Math.max(p[2], Math.hypot(bx, by)),
          arc = Math.atan2(Math.abs(ax * by - ay * bx), ax * bx + ay * by) - Math.acos(p[2] / a) - Math.acos(p[2] / b);
        if (arc <= 0) return 0;
        return Math.sqrt(a * a - p[2] * p[2]) + Math.sqrt(b * b - p[2] * p[2]) + p[2] * arc - Math.hypot(bx - ax, by - ay);
      },
      pousse = (g, x, y, u, v) => x * (g[0] * u + g[1] * v) + y * (g[1] * u + g[2] * v);
    // deux passes pour les vitesses, objets compris ; puis deux où seuls les nœuds bougent, pour effacer l'écart sans donner d'élan aux objets
    const FX = [0, 0, 0];
    for (let it = 0; it < 5; it++) {
      const doux = it < 2,
        G = i => GW[i];
      for (let i = 0; i < N - 1; i++) {
        const dx = px[i + 1] - px[i],
          dy = py[i + 1] - py[i],
          d = Math.hypot(dx, dy) || 0.001;
        nx[i] = dx / d;
        ny[i] = dy / d;
        lm[i] = d;
      }
      for (let i = 0; i < N; i++) {
        GW[i] = doux || lib[i] ? W[i] : FX;
        /* la direction de chaque maillon, vue de ses deux bouts */
        if (i < N - 1) {
          sx[i] = nx[i];
          sy[i] = ny[i];
        }
        if (i) {
          ex[i - 1] = nx[i - 1];
          ey[i - 1] = ny[i - 1];
        }
        const q = CN[i];
        if (q && i && i < N - 1 && (nx[i] - nx[i - 1]) * q[0] + (ny[i] - ny[i - 1]) * q[1] < 0) {
          const w = W[i][0];
          GW[i] = [w * q[1] * q[1], -w * q[0] * q[1], w * q[0] * q[0]];
          /* dans la gorge d'une poulie, la corde suit la courbe : la tension ne perd rien aux angles entre les maillons */
          if (q.gorge) {
            const u = Math.sign(-nx[i] * q[1] + ny[i] * q[0]),
              v = Math.sign(-nx[i - 1] * q[1] + ny[i - 1] * q[0]);
            sx[i] = -q[1] * u;
            sy[i] = q[0] * u;
            ex[i - 1] = -q[1] * v;
            ey[i - 1] = q[0] * v;
          }
        }
      }
      for (let i = 0; i < N - 1; i++) {
        const d = lm[i];
        lm[i] = d + tour(i) - R(i) - (doux ? C0[i] : 0);
        dg[i] = pousse(G(i), sx[i], sy[i], sx[i], sy[i]) + pousse(G(i + 1), ex[i], ey[i], ex[i], ey[i]) + (doux ? 1e-4 : 0.4);
      }
      for (let i = 0; i < N - 2; i++) up[i] = -pousse(G(i + 1), ex[i], ey[i], sx[i + 1], sy[i + 1]);
      for (let i = 1; i < N - 1; i++) {
        const w = up[i - 1] / dg[i - 1];
        dg[i] -= w * up[i - 1];
        lm[i] -= w * lm[i - 1];
      }
      for (let i = N - 2; i >= 0; i--) lm[i] = (lm[i] - (i < N - 2 ? up[i] * lm[i + 1] : 0)) / dg[i];
      for (let i = 0; i < N - 1; i++) {
        const f = lm[i];
        if (doux) T[i] += f;
        const a = G(i),
          b = G(i + 1);
        if (doux) {
          TX[i] += nx[i] * f;
          TY[i] += ny[i] * f;
        }
        px[i] += (a[0] * sx[i] + a[1] * sy[i]) * f;
        py[i] += (a[1] * sx[i] + a[2] * sy[i]) * f;
        px[i + 1] -= (b[0] * ex[i] + b[1] * ey[i]) * f;
        py[i + 1] -= (b[1] * ex[i] + b[2] * ey[i]) * f;
      }
      for (let i = 0; i < N; i++) if (lib[i]) toucherNoeud(i);
    }
    // une corde tire, elle ne pousse jamais
    for (let i = 0; i < N - 1; i++)
      if (T[i] > 0) {
        if (J[i]) {
          J[i][0] += TX[i];
          J[i][1] += TY[i];
        }
        if (J[i + 1]) {
          J[i + 1][0] -= TX[i];
          J[i + 1][1] -= TY[i];
        }
      }
    for (let i = 0; i < N; i++) {
      if (lib[i]) {
        let vx = (px[i] - c.x[i]) / dt,
          vy = (py[i] - c.y[i]) / dt;
        const s = Math.hypot(vx, vy);
        if (s > 700) {
          vx *= 700 / s;
          vy *= 700 / s;
        }
        c.x[i] += vx * dt;
        c.y[i] += vy * dt;
        /* contre une surface, il garde son allure le long d'elle, et ne s'y enfonce plus ; mais il n'en repart pas plus vite qu'elle ne bouge */
        const [ex, ey, bx, by] = ecart[i],
          e = Math.hypot(ex, ey);
        if (e > 1e-6) {
          const nx = ex / e,
            ny = ey / e;
          vx -= ex / dt;
          vy -= ey / dt;
          const n = Math.max(0, (bx - vx) * nx + (by - vy) * ny);
          vx += nx * n;
          vy += ny * n;
        }
        c.vx[i] = vx;
        c.vy[i] = vy;
      } else if (J[i]) {
        c.vx[i] = (px[i] - c.x[i]) / dt;
        c.vy[i] = (py[i] - c.y[i]) / dt;
        const [jx, jy, b, ax, ay] = J[i];
        if (Math.hypot(jx, jy) > 1e-5 || b.B.isAwake()) {
          const q = ((S / dt) * b.masse) / (b.masse + c.charge[i]),
            /* une corde retient, elle ne catapulte pas */ lim = b.masse * 1.1,
            l = Math.hypot(jx, jy) * q,
            k = l > lim ? lim / l : 1;
          b.B.applyLinearImpulse(V2(jx * q * k, jy * q * k), V2(ax * S, ay * S), l > b.masse * 0.02);
        }
      }
    }
    // tension en newtons, lissée ; au-delà de sa limite, elle casse
    c.ten ??= 0;
    if (!c.att.some(a => a?.b) || c.att.some(a => a?.b?.B.isAwake())) {
      let mx = 0,
        mk = 0;
      for (let i = 0; i < N - 1; i++)
        if (T[i] > mx) {
          mx = T[i];
          mk = i;
        }
      c.ten += ((mx * S) / dt / dt - c.ten) * 0.04;
      if (c.lim && c.ten > c.lim) c.casse = mk || 1;
    }
    const t = c.att[0]?.tr;
    if (t) {
      t.T = (t.T || 0) * 0.9 + ((T[0] * S) / dt / dt) * 0.1;
    }
  }
  /* la charge arrive à la poulie : on n'enroule pas plus loin */
  const enButee = c => {
    if (!c.att.at(-1)) return false;
    for (let i = Math.max(1, c.x.length - 3); i < c.x.length; i++)
      if (m.poulies.some(([x, y, R]) => Math.hypot(c.x[i] - x, c.y[i] - y) < R + 2)) return true;
    return false;
  };
  /* tout ce qui va nœud par nœud */
  const suites = c => ['x', 'y', 'vx', 'vy', 'att', 'charge', ...(c.brule ? ['brule', 'eau', 'toit'] : [])];
  /* prendre la corde par l'autre bout : le premier nœud devient le dernier */
  m.retourner = c => {
    if (c.att[0]?.tr) return false;
    for (const k of suites(c)) c[k].reverse();
    c.l0 = c.l;
    c.nx = c.ny = c.px = c.py = null;
    if (c.pend != null) c.pend = c.x.length - 1 - c.pend;
    return true;
  };
  /* la ramener à soi, du côté du premier nœud, ou en rendre. Rend ce qui est vraiment venu. */
  m.haler = (c, dl) => {
    c.dort = 0;
    return devider(c, dl) ? dl : 0;
  };
  /* ── ce qui est noué lâche à force de secousses ── le nœud qu'on balance frotte et glisse ; un à-coup, quand la tension dépasse de loin ce qu'elle est d'habitude, l'use bien plus. Le poids seul n'y fait rien. */
  function user(c, dt) {
    for (const k of [0, c.x.length - 1]) {
      const a = c.att[k];
      if (!a?.tient || !c.T.length) continue;
      const F = (c.T[k ? c.T.length - 1 : 0] * S * 16) / dt / dt;
      a.calme = a.calme == null ? F : a.calme + (F - a.calme) * dt * 0.6;
      const coup = 2 * Math.max(0, F / Math.max(1, a.calme) - 1.35) + Math.max(0, Math.hypot(c.vx[k], c.vy[k]) - 24) / 40;
      /* tant que personne ne s'y tient, le vent peut bien la balancer */
      if (coup <= 0 || (c.pend == null && !c.att.some(q => q?.main))) continue;
      a.use = (a.use || 0) + Math.min(3, coup) * dt;
      a.bruit = (a.bruit || 0) - dt;
      if (a.bruit <= 0) {
        a.bruit = 0.45;
        m.sons.push(['tissu', 0.5 + (0.5 * a.use) / a.tient]);
      }
      if (a.use < a.tient) continue;
      const [x, y] = m.ancre(a, c, k);
      c.att[k] = null;
      a.b?.B.setAwake(true);
      c.dort = 0;
      m.eclats.push({ x, y, t: 0, c: '#c9a76c' });
      m.sons.push('casse');
    }
  }
  /* enrouler, dérouler : la corde sort du treuil ou y rentre maillon par maillon */
  function devider(c, dl) {
    if (dl < 0 && enButee(c)) {
      c.dl = 0;
      return false;
    }
    c.l0 += dl;
    c.dl = dl;
    while (c.l0 > c.l * 1.35) {
      const a = c.att[0],
        p = m.ancre(a, c, 0),
        t = c.l / c.l0;
      for (const k of suites(c))
        c[k].splice(
          1,
          0,
          k === 'x'
            ? lp(c.x[1], p[0], 1 - ((c.l0 - c.l) / c.l0) * 0 - t)
            : k === 'y'
              ? lp(c.y[1], p[1], 1 - t)
              : k === 'att'
                ? null
                : 0,
        );
      c.l0 -= c.l;
      if (c.pend != null) c.pend++;
    }
    while (c.l0 < c.l * 0.35) {
      if (c.x.length < 4 || c.att[1] || c.charge[1] > 0.1) {
        c.l0 = c.l * 0.35;
        c.plein = 1;
        return false;
      }
      for (const k of suites(c)) c[k].splice(1, 1);
      c.l0 += c.l;
      if (c.pend != null) c.pend--;
    }
    c.plein = 0;
    return true;
  }
  function tourner(t, dt) {
    if (t.bob) {
      const w = t.b.B.getAngularVelocity(),
        dl = t.sens * w * t.r * dt;
      t.a = t.b.a;
      if (Math.abs(w) < 0.5) t.b.B.setAngularVelocity(w * 0.97);
      /* au bout du fil, il est cloué au tambour : il tourne avec lui, et c'est lui qui le retient */
      if (t.bout || dl > t.reste) {
        t.bout = (t.bout || 0) + w * dt;
        if (t.bout * t.sens <= 0) t.bout = 0;
        t.c.dl = 0;
      } else if (devider(t.c, dl)) t.reste -= dl;
      else t.b.B.setAngularVelocity(w * 0.8);
      return;
    }
    t.a += t.om * dt;
    /* il mène autre chose qu'une corde : cables.js */
    if (t.mene) {
      if (t.om) t.mene(t.sens * t.om * t.r * dt);
      return;
    }
    if (!t.om) {
      t.c.dl = 0;
      return;
    }
    if (!devider(t.c, t.sens * t.om * t.r * dt) && t.om * t.sens < 0) t.om = 0;
  }
  /* une corde immobile s'endort avec ce qu'elle porte ; le moindre poids, choc ou coup de vent la réveille */
  function sommeil(c) {
    const B = [];
    c.jet = m.souffles.some(f => f.v > 1) && c.x.some((x, i) => i % 3 === 0 && Math.hypot(...m.ventEn(x, c.y[i])) > 1);
    let vif = Math.abs(m.vent) > 0.3 || c.jet,
      sg = c.x.length;
    for (let i = 0; i < c.att.length; i++) {
      const a = c.att[i];
      if (a) sg += i * 7 + (a.b ? 3 : a.main ? 5 : 1);
      if (a?.main) vif = true;
      const b = a && (a.b || a.tr?.b);
      if (b && !b.fixe && b.B.getType() === 'dynamic') B.push(b.B);
    }
    if (sg !== c.sg) {
      c.sg = sg;
      vif = true;
    }
    for (const q of c.charge)
      if (q > 0) {
        vif = true;
        break;
      }
    const t = c.att[0]?.tr;
    if (t && !t.bob && t.om) vif = true;
    if (c.dort) {
      if (vif || B.some(b => b.isAwake())) {
        c.dort = 0;
        c.calme = 0;
        for (const b of B) b.setAwake(true);
      }
      return;
    }
    if (!vif) {
      for (let i = 1; i < c.x.length && !vif; i++)
        if (Math.hypot(c.x[i] - c.x[i - 1], c.y[i] - c.y[i - 1]) > (i === 1 ? c.l0 : c.l) + 0.35) vif = true;
      for (let i = 0; i < c.x.length && !vif; i++) if (!c.att[i] && Math.abs(c.vx[i]) + Math.abs(c.vy[i]) > 4.5) vif = true;
      for (const b of B) {
        const v = b.getLinearVelocity();
        if (Math.hypot(v.x, v.y) > 0.22 || Math.abs(b.getAngularVelocity()) > 0.12) vif = true;
      }
    }
    c.calme = vif ? 0 : (c.calme || 0) + 1;
    if (c.calme > 50) {
      c.dort = 1;
      c.vx.fill(0);
      c.vy.fill(0);
      for (const b of B) {
        b.setLinearVelocity(V2(0, 0));
        b.setAngularVelocity(0);
        b.setAwake(false);
      }
    }
  }
  m.coupe = (c, k) => {
    c.dort = 0;
    k = cl(k | 0, 1, c.x.length - 2);
    const d = {
      ...c,
      x: c.x.splice(k),
      y: c.y.splice(k),
      vx: c.vx.splice(k),
      vy: c.vy.splice(k),
      att: c.att.splice(k),
      charge: c.charge.splice(k),
      ...(c.brule && { brule: c.brule.splice(k), eau: c.eau.splice(k), toit: c.toit.splice(k) }),
      id: Math.random(),
      l0: c.l,
      casse: 0,
      ten: 0,
      pend: null,
      fx: null,
      T: [],
    };
    c.casse = 0;
    if (c.pend != null && c.pend >= k) {
      d.pend = c.pend - k;
      c.pend = null;
    }
    c.x.push(d.x[0]);
    c.y.push(d.y[0]);
    c.vx.push(0);
    c.vy.push(0);
    c.att.push(null);
    c.charge.push(0);
    if (c.brule) for (const q of ['brule', 'eau', 'toit']) c[q].push(d[q][0]);
    if (d.x.length > 1) m.cordes.push(d);
    for (const q of [c, d]) for (const a of q.att) if (a?.b) a.b.B.setAwake(true);
    m.sons.push(c.brule?.some(b => b > 0) ? 'casse' : 'coupe');
    m.eclats.push({ x: d.x[0], y: d.y[0], t: 0 });
    return d;
  };
  m.pres = (x, y, r = 14, f = () => true) => {
    let best = null;
    for (const c of m.cordes)
      for (let k = 0; k < c.x.length; k++) {
        const d = Math.hypot(c.x[k] - x, c.y[k] - y);
        if (d < r && f(c, k)) {
          r = d;
          best = { c, k, d };
        }
      }
    return best;
  };
  for (const t of sc.treuils || []) {
    const q = { sens: 1, r: 7, a: 0, om: 0, T: 0, ...t };
    m.treuils.push(q);
    /* la corde part du tambour là où elle le quitte vraiment : sa longueur est juste dès le premier instant */ {
      const [x, y] = q.pts[0],
        dx = x - q.x,
        dy = y - q.y;
      q.ex = Math.atan2(dy, dx) - q.sens * Math.acos(q.r / Math.hypot(dx, dy));
    }
    q.c = m.corde({
      pts: [[q.x + Math.cos(q.ex) * q.r, q.y + Math.sin(q.ex) * q.r], ...q.pts],
      mou: 1.01,
      de: { tr: q },
      a: q.obj != null ? { b: m.corps[q.obj], u: 0, v: -m.corps[q.obj].h / 2 } : null,
    });
  }
  const attache = a =>
    a == null
      ? null
      : Array.isArray(a)
        ? { fixe: a }
        : { b: m.corps[a.o], u: a.u || 0, v: a.v ?? (a.u ? 0 : -m.corps[a.o].h / 2), tient: a.tient };
  for (const c of sc.cordes || [])
    m.corde({ ...c, de: attache(c.de), a: attache(c.a), lies: (c.lies || []).map(([u, a]) => [u, attache(a)]) });
  for (const o of sc.bobines || []) {
    const b = m.ajoute({ k: 'bobine', r: 9, d: 0.6, ...o }),
      t = { b, r: 7, sens: o.sens || 1, T: 0, bob: 1, a: 0 };
    b.B.setAngularDamping(1.1);
    b.tr = t;
    m.treuils.push(t);
    t.reste = o.reste || 140;
    t.c = m.corde({ pts: [[b.x, b.y + 7], [lp(b.x, o.fixe0[0], 0.5), b.y + 8], o.fixe0], de: { tr: t }, a: { fixe: o.fixe0 } });
    b.fixe = 0;
  }
  /* ── lanterne ── */
  const lampe = (m.lampe = m.ajoute({
    k: 'lampe',
    x: sc.lampe[0],
    y: sc.lampe[1],
    w: 7,
    h: 11,
    d: 1.5,
    mat: 'fer',
    lampe: 1,
    anneaux: [[0, -6]],
  }));
  Object.assign(lampe, { feu: 1, air: 1, lum: 1 });
  m.R = 78;
  m.F = 1050;
  /* les miroirs, la lune et ce que l'eau en fait : lumiere.js */
  const lumiere = Lumiere(m);
  Cables(m, sc);
  Clair(m, sc);
  for (const q of m.miroirs) {
    let y = q.y + 8;
    while (y < LH && dist(q.x, y) > 0.5) y++;
    q.pied = y;
  }
  m.lumieres = [];
  m.pas = () => {
    const dt = 1 / 60,
      l = lampe;
    m.t += dt;
    m.vent = m.vent0 * (1 + 0.45 * Math.sin(m.t * 0.9) + 0.25 * Math.sin(m.t * 2.3 + 1));
    const sous = l.B.getType() === 'dynamic' && !l.tenue ? m.sonde(l.x, l.y + 3, l.x, l.y + 9, l) : null;
    l.sur = sous?.b || null;
    const r0 = l.feu ? (l.tenue ? 21 : 16) * (0.5 + 0.5 * l.air) : 0;
    lumiere.refleter(l);
    /* une torche plantée sur un objet va où il va */
    for (const t of m.torches) if (t.b) [t.x, t.y] = m.monter(t.b, t.u, t.v);
    m.appels.forEach(([x, y, f], i) => m.aimants.push([x, y, f, -2 - i]));
    m.lumieres = [
      ...(l.feu
        ? [
            {
              x: l.x,
              y: l.y,
              R: m.R,
              F: m.F * (0.6 + 0.4 * l.air) * (1 + 0.26 * Math.sin(m.t * 1.9) + 0.12 * Math.sin(m.t * 4.3)),
              r0,
              sur: l.sur,
              lampe: 1,
              tenue: l.tenue,
            },
          ]
        : []),
      ...m.torches.filter(t => t.feu).map(t => ({ x: t.x, y: t.y, R: t.R || 46, F: t.F || 700, r0: 7, torche: 1, sur: t.b })),
      ...m.fanaux.filter(t => t.feu),
      ...m.flammes.filter(f => f.tete).map(f => ({ x: f.x, y: f.y, R: 30, F: 300, r0: 5, torche: 1 })),
      ...m.etats.lumieres(),
      ...m.taches,
    ];
    nouer();
    m.mouvoirLesFils(dt);
    m.reserves(dt);
    m.etats.pas(dt);
    m.ventiler(dt);
    m.tourner(dt);
    eau.avant(dt);
    for (let k = 0; k < 4; k++) {
      eau.sous(dt / 4);
      forces(dt / 4);
      for (const t of m.treuils) tourner(t, dt / 4);
      for (const c of m.cordes) if (!c.dort) pasCorde(c, dt / 4);
      monde.step(dt / 4, 8, 3);
      for (const b of m.corps) if (b.B.isAwake()) lire(b);
      m.sousPas?.(dt / 4);
    }
    eau.apres(dt);
    m.levee(dt);
    m.maconner(dt);
    m.flamber(dt);
    m.aplomb = null;
    for (const c of [...m.cordes]) if (c.casse) m.coupe(c, c.casse);
    for (const c of m.cordes) if (!c.dort) user(c, dt);
    for (const c of m.cordes) sommeil(c);
    /* une vraie chute qui passe sur le verre l'éteint, comme l'eau où l'on tombe. Une éclaboussure, non : elle ne tombe pas, elle rebondit. */
    const sousLaChute = ({ x, y }) =>
      eau.gouttes.reduce((s, q) => s + (q.vy > 60 && Math.abs(q.x - x) < 8 && Math.abs(q.y - y) < 9 ? q.a : 0), 0) > 4;
    if (l.feu) {
      let clos = 0;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.283,
          x = l.x + Math.cos(a) * (r0 + 6),
          y = l.y + Math.sin(a) * (r0 + 6);
        if (m.dedans(x, y)) clos++;
        else if (dist(x, y) < 0 || m.corps.some(b => !b.lampe && !b.fantome && m.contient(b, x, y, 2))) clos++;
      }
      const lit = m.lit(l.x, l.y),
        nv = m.dedans(l.x, l.y) ? m.niveau(l.x, l.y, 2) : null;
      /* l'eau que la lumière soulève tourne autour du verre ; celle de son lit, ou une vraie masse d'eau, l'éteint */ l.clos =
        sousLaChute(l) || m.enLair(l.x, l.y, l) || (nv != null && (lit == null || l.y > lit + 1 || l.y > nv + 16));
      l.air = l.clos ? l.air - dt / 0.28 : Math.min(1, l.air + dt * 3);
      if (l.air <= 0) {
        l.feu = 0;
        l.air = 1;
        m.sons.push('eteint');
        m.eclats.push({ x: l.x, y: l.y - 4, t: 0, vapeur: 1 });
        m.onde(l.x, 40);
      }
    } else
      for (const t of m.torches)
        if (t.feu && !t.froid && Math.hypot(l.x - t.x, l.y - t.y) < 13 && !m.dedans(l.x, l.y)) {
          l.feu = 1;
          l.air = 1;
          m.sons.push('feu');
        }
    for (const t of m.torches) {
      t.air = sousLaChute(t) || m.enLair(t.x, t.y, t) ? (t.air ?? 1) - dt / 0.28 : 1;
      /* t.froid : une lumière vivante, sans flamme. L'eau n'y peut rien, et on n'y prend pas de feu. */
      if (t.feu && !t.froid && (m.dedans(t.x, t.y) || t.air <= 0)) t.feu = 0;
    }
    for (const q of m.fanaux) {
      q.feu = m.dedans(q.x, q.y - 3) ? 0 : 1;
      q.lum += (q.feu - q.lum) * 0.12;
    }
    l.lum += ((l.feu ? 0.55 + 0.45 * l.air : 0) - l.lum) * 0.15;
    // chocs : ce qui est fragile se brise, une planche usée cède
    for (const b of [...m.corps]) {
      if (b.fixe && b.fragile && !b.mur) {
        /* ce qui pend à elle pèse sur elle aussi */
        for (const c of m.cordes)
          if (c.charge.some(q => q > 0.1)) c.att.forEach((p, k) => p?.b === b && Object.assign(b, { charge: 1, pese: c.x[k] }));
        if (b.clou && b.charge && !surLaFente(b)) b.charge = 0;
        if (b.use > 0) {
          b.use += b.charge ? dt : -dt * 0.5;
          b.use = Math.max(0.001, b.use);
          if (b.clou && b.use > (b.tient ?? 0.55)) rompre(b);
          else if (b.use > 0.55) {
            b.fixe = 0;
            b.B.setType('dynamic');
            b.masse = b.B.getMass();
            /* fixée, elle n'avait pas de masse */ b.B.setAwake(true);
            b.B.setAngularVelocity(0.6);
            m.sons.push('casse');
          }
        } else if (b.charge) b.use = 0.001;
        b.charge = 0;
        continue;
      }
      if (b.fixe || b.fantome) continue;
      const [vx, vy] = m.vitesse(b),
        v = Math.hypot(vx, vy),
        dv = Math.hypot(vx - (b.vx0 || 0), vy - (b.vy0 || 0));
      if (dv > 45 && m.t > 1) m.sons.push(['choc', Math.min(1, dv / 260), b.mat]);
      if (b.brise && dv > b.brise && m.t > 1) {
        briser(b);
        continue;
      }
      b.vx0 = vx;
      b.vy0 = vy;
      b.vit = v;
      if (b.y > LH + 60 || b.x < -60 || b.x > LW + 60) m.pose(b, ...(b.lampe ? [sc.lampe[0], 20] : [b.x0 ?? b.x, b.y0 ?? 30]));
    }
    for (const e of m.eclats) e.t += dt;
    m.eclats = m.eclats.filter(e => e.t < (e.duree || (e.vapeur ? 1.6 : 0.6)));
  };
  /* un escalier (sc.escaliers : [x0, y0, x1, y1, combien de marches]) : pour ce qui roule ou glisse, une pente ; pour un pied, des marches, à plat, chacune au milieu de sa part de pente.
     La marche qui est là : le milieu de son giron, son dessus, sa largeur et sa hauteur */
  m.marche = (x, y) => {
    for (const [x0, y0, x1, y1, n] of sc.escaliers || []) {
      const u = (x - x0) / (x1 - x0);
      if (u < 0 || u >= 1 || Math.abs(y0 + (y1 - y0) * u - y) > 18) continue;
      const i = Math.floor(u * n) + 0.5;
      return {
        x: x0 + ((x1 - x0) * i) / n,
        y: y0 + ((y1 - y0) * i) / n,
        giron: Math.abs(x1 - x0) / n,
        haut: Math.abs(y1 - y0) / n,
      };
    }
    return null;
  };
  /* une planche pourrie. fente : où elle est fendue, depuis son milieu ; clou : le bout qui est cloué, -1 ou 1 ; tient : combien de temps on peut peser au-delà de la fente.
     Elle se rompt là : le bout cloué reste, l'autre tombe, avec ce qu'il porte. */
  function rompre(b) {
    const { w, h, a, mat, dessin, d, fente: u, clou } = b,
      moities = [
        [-w / 2, u, -1],
        [u, w / 2, 1],
      ].map(([u0, u1, bout]) => {
        const [x, y] = m.monter(b, (u0 + u1) / 2, 0),
          q = m.ajoute({
            k: 'planche',
            x,
            y,
            w: u1 - u0 - 1,
            h,
            a,
            mat,
            dessin,
            d,
            rompu: -bout,
            fixe: bout === clou ? 1 : 0,
            anneaux: [],
          });
        /* le bout qui tombe s'en va par la cassure */
        if (bout !== clou) {
          q.B.setAngularVelocity(-bout * 0.9);
          q.B.setLinearVelocity(V2(bout * 34 * S, 0));
        }
        return [q, (u0 + u1) / 2];
      });
    for (const c of m.cordes)
      for (const p of c.att)
        if (p?.b === b) {
          const [q, milieu] = moities[p.u > u ? 1 : 0];
          p.b = q;
          p.u -= milieu;
        }
    m.retire(b);
    m.sons.push('casse');
  }
  /* pèse-t-on au-delà de sa fente ? */
  const surLaFente = b => (b.pese - m.monter(b, b.fente, 0)[0]) * b.clou < 0;
  function briser(b) {
    const [vx, vy] = [b.vx0 || 0, b.vy0 || 0],
      w = b.w,
      h = b.h,
      P = [
        [0, -h / 2 + 2, w, 3.5, 0],
        [0, h / 2 - 2, w, 3.5, 0],
        [-w / 2 + 2, 0, h - 7, 3.5, 1.57],
        [w / 2 - 2, 0, h - 7, 3.5, 1.57],
      ].map(([u, v, l, e, a]) => [...m.monter(b, u, v), l, e, b.a + a]);
    m.retire(b);
    for (const [x, y, l, e, a] of P) {
      const q = m.ajoute({ k: 'planche', x, y, w: l, h: e, a, mat: 'bois', anneaux: [] });
      q.B.setLinearVelocity(V2((vx * 0.3 + (x - b.x) * 5) * S, (vy * 0.2 - 20) * S));
      q.B.setAngularVelocity((Math.random() - 0.5) * 6);
    }
    m.sons.push('casse');
  }
  /* le doigt */
  m.prend = (x, y) => {
    let best = null,
      q = 26;
    for (const b of m.corps) {
      if (b.fixe || b.fantome || b.bascule) continue;
      const d = Math.max(0, Math.hypot(b.x - x, b.y - y) - (b.lampe ? 8 : b.R * 0.8));
      if (d < q - (b.lampe ? 0 : 6)) {
        q = d + (b.lampe ? -8 : 0);
        best = b;
      }
    }
    if (best) {
      if (best.croc) {
        best.croc = null;
        m.pose(best, best.x, best.y, false);
      }
      for (const c of best.lampe ? m.cordes : [])
        c.att.forEach((a, k) => {
          if (a?.b === best) c.att[k] = null;
        });
      m.tire = { b: best, x, y };
    }
    return best;
  };
  m.accroche = b => {
    for (const croc of m.crocs) {
      const [x, y] = croc;
      if (Math.hypot(b.x - x, b.y - 9 - y) < 13) {
        b.croc = croc;
        m.pose(b, x, y + 9, true);
        return true;
      }
    }
    return false;
  };
  m.lache = () => {
    const b = m.tire?.b;
    b?.B.setAwake(true);
    m.tire = null;
    if (b?.lampe) m.accroche(b);
  };
  for (const b of m.corps) {
    b.x0 = b.x;
    b.y0 = b.y;
  }
  return m;
}
