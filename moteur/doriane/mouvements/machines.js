/* ── ORIENTER UN MIROIR ── ses deux mains le tournent ── */
MOUVEMENTS.miroir = D => {
  const { P } = D;
  return {
    ceinture: 1,
    prises: 1,
    action: () => ({ nom: 'lâcher le miroir', signe: 'lacher', discret: 1, x: P.x, y: P.y - 40, fais: () => D.changer('libre') }),
    pas({ I, d, dt }) {
      const q = P.etat;
      P.f = Math.sign(q.x - P.x) || P.f;
      /* lentement d'abord, puis plus vite si on insiste */
      q.tn = d ? (q.tn || 0) + dt : 0;
      q.va = lp(q.va || 0, d * lp(0.45, 1.9, ease(cl((q.tn - 0.15) / 0.6, 0, 1))), d ? 0.3 : 0.5);
      q.a += q.va * dt;
      D.poser(lp(P.x, q.x - P.f * 9, 0.14), P.y, 0, P.vy);
      if (I.up || I.d) D.changer('libre');
    },
    pose(z) {
      const q = P.etat;
      const g = Math.sin(q.a * 2.5) * 3.2;
      const va = (q.va || 0) * P.f;
      z.m1 = D.local(q.x + g, P.y - 21);
      z.m2 = D.local(q.x - g, P.y - 20);
      z.A = [5, -4, 0];
      z.Q = [-5, -4, 0.1];
      z.hx = -1 + va * 1.5;
      z.hy = -28;
      z.ln = 0.12 + va * 0.05;
      z.na = -0.3;
    },
  };
};

/* ── TOURNER UNE MANIVELLE ── droite : elle tourne vers la droite ── */
MOUVEMENTS.mani = D => {
  const { P } = D;
  const FORCE = 520;
  return {
    ceinture: 1,
    prises: 1,
    sortir(t) {
      t.om = 0;
    },
    action: () =>
      P.attend
        ? null
        : { nom: 'lâcher la manivelle', signe: 'lacher', discret: 1, x: P.x, y: P.y - 20, fais: () => D.quitterDebout() },
    pas({ I, d }) {
      const t = P.etat;
      P.f = t.cote || -1;
      const dur = Math.max(0, t.T) / FORCE;
      /* la corde trop donnée ne sert à rien : ça s'arrête quand la charge est posée */
      t.Ts = lp(t.Ts ?? 30, t.T, 0.06);
      const donne = d * t.sens > 0;
      const mou = donne && t.Ts < 14;
      const vite = mou || (dur > 1 && d * t.sens < 0) ? 0 : 1 - dur * 0.6;
      t.om = lp(t.om, d * 2.2 * vite, d ? (t.elan ?? 0.15) : 0.15);
      t.main = 1;
      P.effort = dur;
      if (d) P.las = lp(P.las, dur * 0.6, 0.03);
      D.poser(lp(P.x, t.x - P.f * 8.5, 0.16), P.y, 0, P.vy);
      if (I.up) D.quitterDebout();
    },
    /* les mains sont sur la poignée, là où elle est vraiment ; le dos et les genoux suivent */
    pose(z) {
      const t = P.etat;
      const [u, v] = poignee(t);
      const [X, Y] = D.local(u, v);
      const k = (v - t.y) / MANI;
      const e = ((u - t.x) / MANI) * P.f;
      z.m1 = [X, Y - 0.4];
      z.m2 = [X - 0.6, Y + 1.2];
      z.hx = lp(-4, 1.5, (e + 1) / 2);
      z.hy = -26 + k * 2.6;
      z.ln = 0.26 + e * 0.1 + k * 0.13 + (P.effort || 0) * 0.14;
      z.A = [7, -4, 0];
      z.Q = [-8, -4, 0.12];
      z.na = 0.12 + k * 0.1;
    },
  };
};
