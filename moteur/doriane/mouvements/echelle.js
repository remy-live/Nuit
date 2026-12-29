/* ── À L'ÉCHELLE ── RG : l'écart entre deux barreaux ── */
const RG = 6.5;
/* au bout d'une échelle dans le vide : elle n'a plus que le dernier barreau dans les mains, les bras tendus, les pieds loin dessous */
const PENDUE = 37;
/* en haut, ses mains sont au bord bien avant ses pieds : de là, elle se hisse */
const AU_BORD = 30;

MOUVEMENTS.echelle = D => {
  const { m, P } = D;

  D.monterEchelle = e => {
    D.tourner(e.s || Math.sign(e.x - P.x) || 1);
    D.lacherPrise();
    D.accrocher();
    D.changer('echelle', { e, u: 0, l: 0 });
    m.sons.push('tissu');
  };
  /* où est son corps, quand elle y grimpe : de dos si on la voit de face, sinon à une longueur de bras */
  const devant = (e, f) => (e.face ? e.x : e.x - f * 6.3);
  /* le bord où l'échelle arrive */
  /* de combien elle pend sous l'échelle : 0, un pied sur le dernier barreau ; 1, au bout de ses bras */
  const pend = e => cl((P.y - e.y1 + 4) / (PENDUE + 4), 0, 1);
  const bord = (e, s) => ({ x: e.x + s * 9, y: e.y0, b: null, h: 12, d: s });
  /* de là-haut : dos au vide, un genou, un pied qui cherche le barreau. C'est monter, à l'envers. */
  D.descendreEchelle = e => {
    const s = e.s || Math.sign(P.x - e.x) || P.f;
    const r = bord(e, s);
    D.hisser({ ...r, coin: 1, vide: 1e3 }, 'pend', -1);
    P.etat.echelle = e;
    P.etat.x0 = devant(e, s) - r.x;
  };

  return {
    ceinture: 1,
    accroche: 1,
    prises: 1,
    action: () => ({ nom: 'lâcher l’échelle', x: P.x, y: P.y - 30, fais: () => D.detacher(0, 0) }),
    pas({ I, d, dt }) {
      const q = P.etat;
      const { e } = q;
      const v = (I.u ? 1 : 0) - (I.d ? 1 : 0);
      const k = pend(e);
      q.k = k;
      const dy = v > 0 ? -44 : v < 0 ? lp(62, 26, k) : 0;
      q.u += (Math.abs(dy) * dt) / (RG * 2);
      /* elle tient bon : sa hauteur est la sienne, son poids ne la fait pas glisser */
      const Y = (q.y = (q.y ?? P.y) + dy * dt);
      /* jusqu'où elle peut descendre : le sol, s'il est à portée de ses pieds ; sinon, le bout de ses bras */
      const sol = m.sonde(P.x, e.y1 - 14, P.x, e.y1 + PENDUE + 2);
      const bas = sol ? sol.y : e.y1 + PENDUE;
      /* suspendue, elle balance un peu */
      q.bv = ((q.bv || 0) - (q.bal || 0) * 22 * dt) * (1 - 1.3 * dt) + (Math.abs(dy) * k * dt * (q.u % 1 < 0.5 ? 1 : -1)) / 9;
      q.bal = (q.bal || 0) + q.bv * dt;
      /* une échelle vue de face : elle y grimpe de dos */
      const X = lp(P.x, lp(devant(e, P.f), e.x - (e.face ? 0 : P.f * 1.6), ease(k)), 0.25);
      if (Y <= e.y0 + AU_BORD && v > 0) {
        D.hisser(bord(e, e.s || P.f), 'pend');
        return;
      }
      if (Y >= bas - 0.5 && v < 0) {
        q.y = bas;
        if (sol) {
          D.solide(1);
          D.poser(X, bas - 0.2);
          D.changer('libre');
          return;
        }
        /* le vide : elle attrape une corde qui pend là, ou s'arrête au dernier barreau. Lâcher, c'est redemander à descendre. */
        if (D.prendreCordeVolante()) return;
        if (P.dn) {
          D.detacher(0, 0);
          return;
        }
      }
      if (d && I.up) {
        D.solide(1);
        D.changer('libre');
        D.poser(P.x, P.y, d * 70, -105);
        P.f = d;
        P.saute = 1;
        P.ysol = null;
        P.air = 0.2;
        m.sons.push('saut');
        return;
      }
      /* une direction tenue un moment : elle descend de côté */
      q.l = d && !v ? q.l + dt : 0;
      if (q.l > 0.28) {
        D.solide(1);
        D.changer('libre');
        D.poser(P.x + d * 2, P.y, d * 30, 0);
        P.f = d;
        P.air = 0.15;
        return;
      }
      D.poser(X, q.y, 0, 0);
    },
    /* une main tient pendant que l'autre monte : elle ne glisse jamais sur le barreau */
    pose(z) {
      const { u } = P.etat;
      const w = x => {
        x = cycle(x);
        return x < 0.5 ? lp(1, -1, x * 2) : lp(-1, 1, ease(x * 2 - 1));
      };
      const r = 6.5 / 2 / EO;
      z.hx = -3.4 + Math.sin(u * TAU) * 0.6;
      z.hy = -25.8;
      z.ln = 0.05;
      z.m1 = [8.6, -50 - w(u) * r];
      z.m2 = [8.2, -50 - w(u + 0.5) * r];
      z.A = [7.6, -6 - w(u + 0.5) * r, -0.06];
      z.Q = [7, -6 - w(u) * r, -0.06];
      z.na = -0.22;
      /* sous le dernier barreau : ses mains y restent, son corps descend au bout de ses bras, ses jambes pendent */
      const { e, k = 0, bal = 0 } = P.etat;
      const barreau = (e.y1 - 2 - P.y) / EO; // le dernier, vu de ses pieds
      for (const M of [z.m1, z.m2]) M[1] = Math.min(M[1], barreau);
      if (!k) return;
      const s = ease(k);
      const j = bal * 26 * s;
      z.hx = lp(z.hx, 0.6 + j * 0.3, s);
      z.A = [lp(z.A[0], 3.4 + j, s), lp(z.A[1], -2, s), lp(-0.06, 0.55, s)];
      z.Q = [lp(z.Q[0], -0.6 + j * 0.8, s), lp(z.Q[1], -3.4, s), lp(-0.06, 0.7, s)];
      z.m1[0] = lp(z.m1[0], 3.4, s);
      z.m2[0] = lp(z.m2[0], 1.8, s);
    },
  };
};

/* ── À L'ÉCHELLE COUCHÉE ── suspendue sous les barreaux, une main puis l'autre ; le corps balance dessous ── */
const SOUS_LA_BARRE = 36.5;

MOUVEMENTS.barre = D => {
  const { m, P } = D;

  D.prendreBarre = b => {
    const q = {
      b,
      u: 0, // l'avancée des mains
      v: 0,
      X: null,
      v0: null,
      bal: 0, // le balancement, sa vitesse
      bv: cl(P.vx / 34, -2.6, 2.6),
      ex: P.x - cl(P.x, b.x0 - 2, b.x1 + 2), // d'où elle arrive
      ey: P.y - (b.y + SOUS_LA_BARRE),
      vy: P.vy,
      jb: 0, // le retard des jambes
      jv: 0,
    };
    P.lent = 0.35;
    D.accrocher();
    D.changer('barre', q);
    m.sons.push('tissu');
  };

  return {
    ceinture: 1,
    accroche: 1,
    prises: 1,
    action: () => ({
      nom: 'lâcher la barre',
      x: P.x,
      y: P.y - 30,
      fais() {
        const q = P.etat;
        D.detacher(q.v + q.bv * 24, 0, -q.bv);
      },
    }),
    pas({ I, d, dt }) {
      const q = P.etat;
      const { b } = q;
      q.v = lp(q.v, P.mt > 0.22 ? d * 36 : 0, 0.14);
      if (d && P.mt > 0.2) P.f = d;
      q.ex *= 0.86;
      /* le poids tombe au bout des bras, comme sur un ressort, puis se calme */
      q.vy += (-q.ey * 150 - q.vy * 15 + (q.ey < -1 ? GRAV * 0.6 : 0)) * dt;
      q.ey += q.vy * dt;
      q.X = (q.X ?? P.x - q.ex) + q.v * dt;
      const X = q.X + q.ex;
      q.u += (Math.abs(q.v) * dt) / (RG * 2);
      q.bv += (-q.bal * 15 - q.bv * 1.5 - (q.v - (q.v0 ?? q.v)) * 0.9) * dt + (q.v0 != null ? -(q.v - q.v0) * 0.012 : 0);
      q.v0 = q.v;
      q.bal = cl(q.bal + q.bv * dt, -0.8, 0.8);
      q.jv += ((q.bal - q.jb) * 70 - q.jv * 7) * dt;
      q.jb += q.jv * dt;
      if (I.up || (I.u && (X < b.x0 + 2 || X > b.x1 - 2))) {
        const r = D.rebord(P.f, 48);
        if (r && r.h > 4) {
          D.hisser(r);
          return;
        }
        const e = D.echelleIci(1);
        if (e) {
          D.monterEchelle(e);
          return;
        }
      }
      if ((I.d && P.mt > 0.25) || X < b.x0 - 6 || X > b.x1 + 6) {
        D.detacher(q.v + q.bv * 24, 0, -q.bv);
        return;
      }
      D.poser(X, b.y + SOUS_LA_BARRE + q.ey, 0, 0);
    },
    /* les mains ne quittent pas la barre : c'est le corps qui descend, puis balance dessous */
    pose(z) {
      const q = P.etat;
      const main = x => {
        x = cycle(x);
        return x < 0.55 ? lp(1, -1, x / 0.55) : lp(-1, 1, ease((x - 0.55) / 0.45));
      };
      const leve = x => {
        x = cycle(x);
        return x < 0.55 ? 0 : Math.sin(((x - 0.55) / 0.45) * Math.PI) * 4;
      };
      const r = (6.5 / EO) * 0.92;
      const k = Math.min(1, Math.abs(q.v || 0) / 14);
      const mh = -(SOUS_LA_BARRE + q.ey) / EO - 1;
      const ex = (-q.ex * P.f) / EO;
      z.rot = -q.bal * P.f + Math.sin(q.u * TAU * 2 - 0.6) * 0.1 * k;
      z.ox = ex;
      z.oy = mh;
      z.m1 = [ex + 2.5 + main(q.u) * r * k, mh - leve(q.u) * k];
      z.m2 = [ex - 2.5 + main(q.u + 0.5) * r * k, mh - leve(q.u + 0.5) * k];
      z.hx = 0;
      z.hy = -25;
      z.ln = 0.02 + cl(-q.ey * 0.012, -0.1, 0.3);
      const j = Math.sin(q.u * TAU * 2 - 1.4) * 4 * k;
      const jb = (q.bal - q.jb) * -P.f * 22 + q.bv * P.f * 1.2;
      const plie = cl(-q.ey * 0.5, 0, 9);
      z.A = [4 + j + jb, -3 - Math.abs(j) * 0.4 - plie - Math.abs(jb) * 0.2, 0.6];
      z.Q = [-2.5 - j + jb * 0.8, -4 - plie * 0.7, 0.75];
      z.na = -0.16 - cl(-q.ey * 0.02, 0, 0.3);
    },
  };
};
