/* de cette hauteur-là, elle tombe sans se faire mal */
const SANS_MAL = 90;

/* ── LE LONG D'UNE CORDE ── k : où elle la tient, d'un nœud à l'autre. Elle suit la corde, et la corde sent son poids. ── */
MOUVEMENTS.corde = D => {
  const { m, P } = D;
  const M = {}; // ce que la pose retient d'une image à l'autre

  /* la corde à portée de main, sauf celle qu'elle porte ou vient de lâcher. Au passage : elle la prend sans qu'on le demande ; alors, pas celle qu'elle a quittée, tant qu'elle n'a pas touché terre. */
  D.prendreCordeVolante = auPassage => {
    const h = m.pres(
      P.x + P.f * 3,
      P.y - 31,
      16,
      (c, k) =>
        k > 0 &&
        !c.fil &&
        !(P.bout && P.bout.c === c) &&
        !(auPassage ? c === P.lc : D.vientDeLacher(c)) &&
        m.dist(c.x[k] - P.f * 2, c.y[k] + 19) > 3,
    );
    if (!h) return false;
    const { c, k } = h;
    const v = [P.vx, P.vy];
    D.lacherPrise();
    const q = { c, k, ph: 0, ex: P.x - (c.x[k] - P.f * 2), ey: P.y - (c.y[k] + 31) };
    P.lent = 0.3;
    /* son élan passe dans la corde */
    for (let i = Math.max(1, k - 1); i <= Math.min(c.x.length - 1, k + 1); i++) {
      c.vx[i] = lp(c.vx[i], v[0], 0.8);
      c.vy[i] = lp(c.vy[i], Math.max(v[1], 0) * 0.5, 0.5);
    }
    D.accrocher();
    D.changer('corde', q);
    m.sons.push('tissu');
    return true;
  };

  /* où est son corps, quand ses mains sont en k. La roche le tient à distance : elle s'en écarte, les bras tendus. */
  const LARGEUR = 3;
  const corps = (c, k, dx = 0, dy = 0) => {
    const [x, y, vx, vy] = D.point(c, k);
    const [X, Y] = [x - P.f * 2 + dx, y + 31 + dy];
    const d = m.dist(X, Y - 12);
    if (d >= LARGEUR) return { x: X, y: Y, vx, vy, d };
    const [nx, ny] = m.pente(X, Y - 12);
    return { x: X + nx * (LARGEUR - d), y: Y + ny * (LARGEUR - d), vx, vy, d };
  };
  /* sous ses bottes, tout près, le roc ou une chose qui ne bouge pas : une barque qui tombe ne la recevrait pas */
  const recue = () => {
    const sol = m.sonde(P.x, P.y - 12, P.x, P.y + SANS_MAL);
    return !!sol && !(sol.b && !sol.b.fixe && sol.b.B.isAwake());
  };

  return {
    ceinture: 1,
    prises: 1,
    sortir(q) {
      q.c.pend = null;
      q.c.fx = null;
    },
    action: I => ({
      nom: 'lâcher la corde',
      x: P.x,
      y: P.y - 30,
      fais() {
        const [, , vx, vy] = D.point(P.etat.c, P.etat.k);
        const e = I.r - I.l;
        const elan = e && e * vx > -20 ? 1 : 0;
        D.detacher(vx * 1.15 + e * 30, Math.min(vy, 0) * 1.1 - (elan ? 58 : 0), -vx / 60);
      },
    }),
    sousPas() {
      const q = P.etat;
      q.ex = (q.ex || 0) * 0.965;
      q.ey = (q.ey || 0) * 0.965;
      const { x, y, vx, vy } = corps(q.c, q.k, q.ex, q.ey);
      D.poser(x, y, vx, vy);
    },
    pas({ I, d, dt }) {
      const q = P.etat;
      const { c } = q;
      if (!m.cordes.includes(c)) {
        D.quitter();
        D.changer('libre');
        return;
      }
      const plat = D.tendue(c, q.k);
      if (d && plat) P.f = d;
      const n = c.y.length;
      const haut = c.y[cl((q.k - 2) | 0, 0, n - 1)] < c.y[cl((q.k + 2) | 0, 0, n - 1)] ? -1 : 1;
      const v = (I.u ? 1 : 0) - (I.d ? 1 : 0);
      const dk = plat ? d * Math.sign(c.x.at(-1) - c.x[0]) * 26 : v * haut * (v > 0 ? 30 : 48);
      /* elle n'avance pas là où son corps n'entre pas */
      const k = q.k + (dk / c.l) * dt;
      const la = corps(c, k).d;
      if (dk && (la >= LARGEUR || la >= corps(c, q.k).d)) {
        q.k = k;
        q.ph += (Math.abs(dk) * dt) / 13;
      }
      if (I.up || I.u) {
        const r = D.rebord(d || P.f, 46);
        if (r && r.h > 12 && (I.up || q.k < 1.5)) {
          if (d) P.f = d;
          D.quitter();
          D.hisser(r);
          return;
        }
      }
      /* en haut de la corde, une échelle continue : ses mains passent de l'une à l'autre */
      if (v > 0 && q.k < 1.5) {
        const e = D.echelleEnMain();
        if (e) {
          D.quitter();
          D.monterEchelle(e);
          return;
        }
      }
      /* une direction tenue, et « haut » : elle saute de la corde. Sans direction, elle monte. */
      if (d && I.up) {
        const [, , vx, vy] = D.point(c, q.k);
        P.f = d;
        D.oublierCorde(c, 0.7);
        D.detacher(vx * 0.9 + d * 66, Math.min(vy, 0) * 0.6 - 108, -vx / 60);
        P.vmax = 0;
        m.sons.push('saut');
        return;
      }
      /* le long d'une paroi, elle lui fait face et reste du côté du vide */
      const [nx] = m.dist(P.x, P.y - 12) < 8 ? m.pente(P.x, P.y - 12) : [0];
      if (Math.abs(nx) > 0.6 && P.f * nx > 0) {
        q.ex = (q.ex || 0) - P.f * 4;
        P.f = -P.f;
      }
      /* le sol arrive sous ses bottes : elle s'y pose, et lâche. Seulement si elle ne grimpe pas, ou si la corde descend malgré elle. */
      const sol = !plat && (v <= 0 || P.vy > 8) ? m.sonde(P.x, P.y - 14, P.x, P.y + 1) : null;
      if (sol && !sol.b?.mou && sol.ny < -0.6) {
        D.quitter();
        D.solide(1);
        D.oublierCorde(c, 0.5);
        D.changer('libre');
        D.poser(P.x, sol.y - 0.1);
        return;
      }
      /* au bout d'une corde qui pend, elle descend, si elle peut se recevoir sur ses jambes. Sinon, elle s'y tient : c'est à elle de lâcher. */
      if (q.k > c.x.length - 1.05 && !c.att.at(-1) && v < 0 && recue()) {
        D.quitter();
        D.changer('libre');
        return;
      }
      q.k = cl(q.k, 0.6, c.x.length - 1.05);
      const [i, u] = D.charger(c, q.k, D.b.masse);
      c.pend = u < 0.5 ? i : i + 1;
      c.fx = new Float32Array(c.x.length);
      if (!plat) c.fx[i] = c.fx[i + 1] = d * 150;
    },
    pose(z) {
      const { c, k, ph } = P.etat;
      const n = c.x.length;
      z.na = 0.02;
      z.ox = 3;
      z.oy = -50;
      z.hx = -1.5;
      z.ln = 0.02;
      if (D.tendue(c, k)) {
        /* sous un fil à plat : une main puis l'autre */
        const w = Math.sin(ph * Math.PI);
        z.m1 = [3 + w * 7, -50];
        z.m2 = [3 - w * 7, -50];
        z.A = [4 + w * 3, -4, 0.7];
        z.Q = [-3 - w * 3, -5, 0.7];
        z.hy = -24;
        z.rot = 0;
      } else {
        const i = cl((k - 2) | 0, 0, n - 1);
        const j = cl((k + 4) | 0, 0, n - 1);
        const dx = (c.x[j] - c.x[i]) * P.f;
        const dy = c.y[j] - c.y[i];
        z.rot = cl(-Math.atan2(dx * (dy < 0 ? -1 : 1), Math.abs(dy) + 0.01), -1, 1) * 0.9;
        const u = Math.sin(ph * TAU) * 4.5;
        z.m1 = [3.4, -55 - u];
        z.m2 = [2.8, -47 + u];
        z.A = [5, -11 - u * 1.2, 0.5];
        z.Q = [3, -7 + u * 1.2, 0.6];
        z.hy = -26 - Math.abs(u) * 0.4;
        /* les jambes traînent derrière le balancement */
        const vb = cl(((c.vx[cl(k | 0, 0, n - 1)] || 0) * P.f) / 70, -1, 1);
        M.jb = lp(M.jb || 0, vb, 0.09);
        z.A[0] += M.jb * 5;
        z.Q[0] += M.jb * 6;
        z.A[1] -= Math.max(0, M.jb) * 4;
        z.Q[1] -= Math.max(0, M.jb) * 2;
        z.ln -= M.jb * 0.1;
      }
      z.rot = M.rc = P.mt < 0.02 ? z.rot : lp(M.rc ?? z.rot, z.rot, 0.2);
    },
  };
};

/* ── SUR UN FIL ── debout, les bras en balancier ── */
MOUVEMENTS.fil = D => {
  const { m, P } = D;

  D.monterSurFil = h => {
    const { c } = h;
    const k = cl(h.k, 1, c.x.length - 2);
    const q = { c, k, v: P.vx, ex: P.x - c.x[k], ey: P.y - c.y[k] };
    D.accrocher();
    D.changer('fil', q);
  };

  return {
    sortir(q) {
      q.c.pend = null;
      q.c.fx = null;
    },
    /* le pas qui quitte le rocher se finit sur la corde */
    sousPas() {
      const q = P.etat;
      const [x, y] = D.point(q.c, q.k);
      q.ex *= 0.975;
      q.ey *= 0.975;
      D.poser(x + q.ex, y + q.ey, q.v || 0, 0);
    },
    pas({ I, d, dt }) {
      const q = P.etat;
      const { c } = q;
      if (!m.cordes.includes(c) || c.ten < 8) {
        D.quitter();
        D.changer('libre');
        return;
      }
      if (d) P.f = d;
      q.v = lp(q.v || 0, d * 42, 0.07);
      q.k += ((q.v * Math.sign(c.x.at(-1) - c.x[0])) / c.l) * dt;
      P.ph += (Math.abs(q.v) * dt) / (14 * EO * 2);
      const N = c.x.length - 1;
      if (q.k < 0.6 || q.k > N - 0.6) {
        /* au bout, elle repose le pied sur le sol */
        const [X, Y] = D.point(c, cl(q.k, 0, N));
        const h = D.sousPied(X + P.f * 5, Y, 16, 12);
        D.quitter();
        D.poser(X + P.f * 5, h ? h.y : Y - 1, q.v, 0);
        P.elan = 0.2;
        D.changer('libre');
        return;
      }
      D.charger(c, q.k, D.b.masse);
      if (I.up) {
        D.quitter();
        D.changer('libre');
        D.aller(q.v + d * 20, -135);
        P.saute = 1;
        D.oublierCorde(c, 0.3);
        P.ysol = null;
        P.air = 0.2;
        return;
      }
      /* bas : elle s'y pend */
      if (I.d && P.mt > 0.3) {
        q.ph = 0;
        D.changer('corde', q);
      }
    },
    pose(z) {
      const w = Math.sin(P.t * 2.3) * 0.1 + Math.sin(P.t * 3.7 + 1) * 0.05 - z.vent * 0.05;
      const k = Math.min(1, Math.abs(P.etat.v) / 12);
      const pied = (p, x) => {
        const F = piedMarche(p, 8, 0, 0);
        return [F[0] * k + x * (1 - k), lp(-4, F[1], k), F[2] * k];
      };
      z.A = pied(P.ph, 3);
      z.Q = pied(P.ph + 0.5, -4);
      z.hx = w * 8;
      z.hy = -27.5;
      z.ln = w * 0.9 + 0.02;
      z.m1 = [z.hx + 17, -46 - w * 40];
      z.m2 = [z.hx - 17, -46 + w * 40];
      z.na = -w * 0.6 + 0.12;
    },
  };
};
