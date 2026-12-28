/* ── DEBOUT SUR UN TONNEAU ── c'est elle qui le fait rouler. Haut pour sauter, bas pour descendre.
   S'il cale contre quelque chose, elle bascule. ── */
MOUVEMENTS.tonneau = D => {
  const { m, P } = D;

  /* elle vient d'atterrir : est-ce qu'elle est dessus ? */
  D.monterSurTonneau = c => {
    const o = P.sol.b;
    if (!o?.rond || o.r < 8 || o.k === 'ballon' || o.mou || o.fixe || o.bete || o.tr) return false;
    if (P.porte || P.lestonneau > 0 || !c.libre || Math.abs(P.x - o.x) >= o.r * 0.72) return false;
    const q = {
      b: o,
      v: o.B.getLinearVelocity().x / S,
      vx: null,
      a: cl(((P.x - o.x) / o.r) * 0.5, -0.3, 0.3), // de combien elle penche, et à quelle vitesse
      w: cl(P.vx * 0.012, -1, 1),
      ph: 0,
      cale: 0,
    };
    D.lacherPrise();
    D.accrocher();
    P.demi = 0;
    D.changer('tonneau', q);
    return true;
  };

  const descendre = (vx, vy) => {
    D.quitter();
    D.changer('libre');
    P.lestonneau = 0.45;
    D.aller(vx, vy);
    P.saute = vy < -100 ? 1 : 0;
    P.ysol = null;
    P.air = 0.16;
    P.airT = 0.001;
    P.sol = null;
    m.sons.push('saut');
  };

  return {
    action: () => null,
    pas({ I, d, dt }) {
      const q = P.etat;
      const o = q.b;
      if (!m.corps.includes(o) || o.fantome || o.mou) return descendre(P.vx * 0.5, -10);
      const v = o.B.getLinearVelocity();
      const vx = v.x / S;
      const vy = v.y / S;
      if (I.up) return descendre(vx * 0.8 + d * 34, -140);
      if (P.dn) return descendre(P.f * 46, -46);
      q.v = lp(q.v, d * 46, 0.045);
      /* ses pieds le font rouler */
      D.forcer(o, q.v, null, 45, dt);
      o.B.setAngularVelocity(lp(o.B.getAngularVelocity(), vx / o.r, 0.4));
      o.B.setAwake(true);
      m.poids.push({ b: o, x: o.x, y: o.y, q: D.b.masse });
      /* son corps est un pendule à l'envers : chaque changement d'allure la penche, elle se rattrape */
      const ac = cl((vx - (q.vx ?? vx)) / dt, -900, 900);
      q.vx = vx;
      q.w += (-q.a * 70 - q.w * 8 - ac * 0.012 + Math.sin(P.t * 2.3) * 0.5 + Math.sin(P.t * 3.7) * 0.35) * dt;
      q.a += q.w * dt;
      q.cale = d && Math.abs(q.v) > 16 && Math.abs(vx) < Math.abs(q.v) * 0.35 ? q.cale + dt : 0;
      q.ph += (vx * dt) / (15 * EO);
      if (q.cale > 0.16 || Math.abs(q.a) > 0.42 || Math.abs(vy) > 70 || m.dist(P.x, P.y - 27) < 2)
        return descendre((q.cale > 0.16 ? d : Math.sign(q.a) || P.f) * 40, -30);
      D.poser(o.x + Math.sin(q.a) * o.r * 0.55, o.y - o.r * Math.cos(q.a * 0.55), vx, vy);
    },
    /* de petits pas à reculons sur le bois qui tourne, les genoux souples, les bras en balancier */
    pose(z) {
      const q = P.etat;
      const o = q.b;
      const R0 = o.r / EO;
      const k = Math.min(1, Math.abs(q.vx || 0) / 20);
      const X = ((P.x - o.x) * P.f) / EO;
      const creux = x => {
        const u = cl(x + X, -R0 * 0.9, R0 * 0.9);
        return R0 - Math.sqrt(R0 * R0 - u * u) - (R0 - Math.sqrt(Math.max(1, R0 * R0 - X * X)));
      };
      const pas = u => {
        u = cycle(u);
        if (u < 0.62) return [lp(1, -1, u / 0.62), 0];
        return [lp(-1, 1, ease((u - 0.62) / 0.38)), Math.sin(((u - 0.62) / 0.38) * Math.PI)];
      };
      const ph = q.ph * P.f;
      const pied = (u, x0) => {
        const [g, leve] = pas(u);
        const x = lp(x0, g * 5, k);
        return [x, -4 + creux(x) - leve * 4 * k, Math.atan2(x + X, R0) * 0.9];
      };
      const al = q.a * P.f;
      z.A = pied(-ph, 3.6);
      z.Q = pied(-ph + 0.5, -3.6);
      z.hx = -al * 9;
      z.hy = -25.5 + Math.abs(al) * 6 - Math.abs(Math.sin(ph * TAU)) * 0.8 * k;
      z.ln = al * 1.3 + 0.05;
      const sw = al * 46 + Math.sin(P.t * 2.3) * 1.6;
      z.m1 = P.lampe ? [z.hx + 15, z.hy - 10 + sw] : [z.hx + 17, z.hy - 19 + sw];
      z.m2 = [z.hx - 16.5, z.hy - 19 - sw];
      z.na = -al * 0.9;
    },
  };
};
