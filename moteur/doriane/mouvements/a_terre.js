/* ── ASSOMMÉE ── le même corps, livré à la physique, le temps de reprendre ses esprits ── */
MOUVEMENTS.molle = D => {
  const { m, P, B } = D;

  /* mort : elle se réveille plus loin, au dernier endroit sûr */
  D.assommer = P.assommer = mort => {
    P.arme = P.lance = null;
    if (P.porte) D.lacherObjet(P.vx * 0.5, -30);
    if (P.mode === 'molle') return;
    D.lacherPrise();
    D.quitter();
    if (P.lampe) {
      const h = P.main || [P.x, P.y - 14];
      D.rendreLampe(h[0], h[1], P.vx * 0.5, -40);
    }
    D.lacherCorde();
    P.geste = null;
    P.mort = mort;
    P.po = Poupee(m, P);
    D.oublierPose();
    D.solide(0);
    D.changer('molle');
    m.sons.push('corps');
  };

  return {
    pas({ dt }) {
      P.po.t += dt;
      const T = P.po.tronc.getPosition();
      P.x = T.x / S;
      P.y = T.y / S + 6;
      B.setTransform(V2(P.x * S, (P.y - 15) * S), 0);
      D.aller(0, 0);
      if (P.po.t <= (P.mort ? 2.3 : 1.9)) return;
      const h = P.mort ? null : m.sonde(P.x, P.y - 14, P.x, P.y + 20);
      P.po.fin();
      P.po = null;
      if (P.mort) D.poser(...P.sauf);
      else D.poser(P.x, h ? h.y : P.y);
      D.solide(1);
      D.changer(P.mort ? 'libre' : 'releve');
      if (P.mort && !P.lampe) D.prendreLampe();
      P.mort = 0;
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
