/* ── SONNÉE ── elle ne se casse pas : son corps reste entier, c'est sa volonté qui s'en va. Le choc la renverse, ses genoux cèdent, elle s'allonge ; puis elle reprend ses esprits. ── */
MOUVEMENTS.sonnee = D => {
  const { P } = D;
  /* ses poses : renversée en l'air, puis à genoux, puis couchée, le front sur le bras */
  const RENVERSEE = { hx: -2, hy: -25, ln: -0.42, na: 0.5, A: [9, -9, -0.5], Q: [2, -5, 0.1], m1: [12, -40], m2: [-15, -36] };
  const A_GENOUX = { hx: -4, hy: -13, ln: 0.62, na: 0.45, A: [-14, -3.4, 1.1], Q: [-17, -3.2, 1.25], m1: [15, -10], m2: [9, -6] };
  const COUCHEE = {
    hx: -9,
    hy: -4.4,
    ln: 1.5,
    na: -0.12,
    A: [-33, -3.4, 1.35],
    Q: [-30, -2.8, 1.45],
    m1: [18.5, -2.2],
    m2: [-2, -1.6],
  };
  const entre = (a, b, k) => {
    const z = {};
    for (const n in a) z[n] = Array.isArray(a[n]) ? a[n].map((v, i) => lp(v, b[n][i], k)) : lp(a[n], b[n], k);
    return z;
  };

  /* pousse : de quel côté le choc l'envoie */
  D.assommer = P.assommer = (pousse = 0) => {
    P.arme = P.lance = null;
    if (P.porte) D.lacherObjet(P.vx * 0.5, -30);
    if (P.mode === 'sonnee') return;
    D.lacherPrise();
    D.quitter();
    if (P.lampe) {
      const h = P.main || [P.x, P.y - 14];
      D.rendreLampe(h[0], h[1], P.vx * 0.5, -40);
    }
    D.lacherCorde();
    P.geste = null;
    /* accroupie pour le moteur : rien ne bute sur un buste qui n'est plus debout */
    D.solide(1, 1);
    D.changer('sonnee', { sol: 0 });
    if (pousse) D.poser(P.x, P.y - 1, pousse * 70, Math.min(P.vy, 0) - 40);
    D.m.sons.push('corps');
  };

  return {
    pas({ dt }) {
      const q = P.etat;
      D.solDessous(1);
      if (P.sol) {
        q.sol += dt;
        /* couchée, elle garde sa place, même en pente ; sauf si ce qui la porte s'en va */
        const b = P.sol.b,
          bouge = b && !b.fixe && Math.hypot(...D.m.vitesse(b)) > 2;
        if (q.sol < 0.6 || bouge) q.place = P.x;
        D.aller(q.sol < 0.6 || bouge ? P.vx * 0.86 : (q.place - P.x) * 8, D.vitesseY());
      }
      if (P.mt <= 1.9 || (!q.sol && P.mt < 4)) return;
      D.solide(1);
      D.changer('releve');
    },
    pose(z) {
      const { sol } = P.etat;
      const tombe =
        sol < 0.26 ? entre(RENVERSEE, A_GENOUX, ease(sol / 0.26)) : entre(A_GENOUX, COUCHEE, ease((sol - 0.26) / 0.34));
      Object.assign(z, tombe);
      if (sol) D.epouserLaPente(z, cl((sol - 0.2) / 0.3, 0, 1));
    },
  };
};

/* ── ELLE SE RELÈVE ── */
MOUVEMENTS.releve = D => {
  const { P } = D;
  return {
    /* elle est au sol, comme à pied, mais ne répond pas encore */
    pas: c => D.marcher(c),
    avant() {
      D.arreter();
      if (P.mt > 1) D.changer('libre');
    },
    pose(z) {
      const k = ease(P.mt / 0.95);
      z.hx = lp(-7, 0, k);
      z.hy = lp(-9, -28, ease((k - 0.25) / 0.75));
      z.ln = lp(1.25, 0.05, ease((k - 0.2) / 0.8));
      z.A = [lp(4, 3.6, k), -4, 0];
      z.Q = [lp(-12, -3.8, k), lp(-5, -4, k), lp(1, 0, k)];
      z.m1 = k < 0.6 ? [12, -3] : null;
      z.m2 = k < 0.45 ? [7, -2] : null;
      z.na = 0.2 * (1 - k);
    },
  };
};

/* ── ELLE SOUFFLE ── trop lourd : les mains sur les genoux ── */
MOUVEMENTS.souffle = D => {
  const { P } = D;
  return {
    ceinture: 1,
    pas({ I, d }) {
      D.arreter();
      P.las = lp(P.las, 0.8, 0.04);
      if (P.mt > 1.9 || (P.mt > 0.5 && ((d && d !== P.f) || I.up))) {
        P.peine = 0;
        D.changer('libre');
      }
      D.solDessous(1);
      if (!P.sol) D.changer('libre');
    },
    pose(z) {
      const k = ease(P.mt / 0.35);
      const w = Math.sin(P.t * 8.5) * (1 - P.mt * 0.3);
      z.hx = lp(0, -3.5, k);
      z.hy = lp(-29, -26.5 + w * 0.4, k);
      z.ln = lp(0.2, 0.78 + w * 0.035, k);
      z.na = lp(0, -0.18 + w * 0.05, k);
      z.A = [6, -4, 0];
      z.Q = [-6, -4, 0];
      z.m1 = [lp(8, 8.5, k), lp(-26, -17, k)];
      z.m2 = [lp(-2, -2, k), lp(-26, -16.5, k)];
    },
  };
};
