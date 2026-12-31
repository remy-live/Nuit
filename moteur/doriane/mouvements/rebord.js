/* sous le bord d'une paroi penchée, tout son corps s'écarte avec elle : on tourne autour des mains. u devant, v dessous. */
const ecarterDeLaParoi = (u, v, a) => {
  const k = a * cl(v / 12, 0, 1);
  const c = Math.cos(k);
  const s = Math.sin(k);
  return [u * c - v * s, u * s + v * c];
};

/* ── SE HISSER ── tout est tenu par le coin du rebord : les mains n'en bougent pas, c'est le corps qui passe ── */
MOUVEMENTS.hisse = D => {
  const { m, P } = D;

  /* r : le rebord · depuis : comment elle y arrive (gestes.js) · sens -1 : elle en descend, et s'y pend.
     Si le sol est plus près que ses bottes, elle ne se pend pas : elle descend jusqu'à lui. */
  D.hisser = (r, depuis, sens = 1) => {
    const e = D.prise(r);
    const H = Math.max(8, (P.y - e.y) / EO);
    D.libererMains();
    P.vise = null;
    D.tourner(e.d);
    const pose = sens < 0 && r.vide < SOUS_LE_BORD + 3;
    const cles = clesHisse(pose ? r.vide / EO : sens < 0 ? 64 : H, pose ? '' : depuis || (H * EO > 29 ? 'saut' : ''));
    const fin = cles.at(-1).t;
    const q = {
      ...e,
      x0: P.x - e.x, // d'où elle part
      y0: P.y - e.y,
      sens,
      cles,
      t: 0,
      duree: fin * (sens < 0 ? 0.78 : 0.8),
      k: sens < 0 ? fin : 0, // où elle en est dans les poses clés
    };
    if (sens < 0) {
      q.pose = pose;
      q.x0 = (pose ? -6.2 : -4.2) * e.d;
      q.y0 = pose ? r.vide : SOUS_LE_BORD;
      /* du bout du pied au bord : le petit pas qui l'y amène */
      q.ecart = [P.x - (e.x + e.d * 2.5), P.y - e.y];
    }
    D.accrocher();
    D.changer('hisse', q);
    m.sons.push('tissu');
  };

  return {
    ceinture: 1,
    accroche: 1,
    pas({ dt }) {
      const q = P.etat;
      const o = q.b;
      if (o && (!m.corps.includes(o) || o.fantome)) {
        D.solide(1);
        D.changer('libre');
        return;
      }
      q.t += dt;
      const [X, Y] = D.lieu(q);
      const k = cl(q.t / q.duree, 0, 1);
      const z = q.sens < 0 ? 1 - k : k;
      q.k = z * q.cles.at(-1).t;
      const kx = ease((z - 0.52) / 0.46);
      const ky = ease((z - 0.1) / 0.72);
      const reste = q.ecart ? 1 - ease(q.t / 0.24) : 0;
      const [ex, ey] = q.ecart || [0, 0];
      D.poser(X + lp(q.x0, q.d * 2.5, kx) + ex * reste, Y + lp(q.y0, 0, ky) + ey * reste);
      if (q.sens < 0 && !reste && D.seRecevoir(o)) return;
      /* son poids arrive peu à peu sur ce qu'elle escalade */
      if (o?.fragile) Object.assign(o, { charge: 1, pese: P.x });
      if (o?.mou) D.peserSur(o, 0.3 + 0.7 * ky, dt);
      else if (o && !o.fixe) o.B.applyForce(V2(0, D.b.masse * GRAV * S), V2(X * S, Y * S), true);
      if (k < 1) return;
      if (q.pose) {
        D.solide(1);
        D.changer('libre');
        D.poser(X + q.x0, Y + q.y0 - 0.1);
        P.vit = 0;
      } else if (q.sens < 0) {
        if (q.echelle) return D.monterEchelle(q.echelle);
        P.x = X - q.d * 4.2;
        P.y = Y + SOUS_LE_BORD;
        D.suspendre(q);
        P.etat.ey = 0;
      } else {
        D.solide(1);
        D.changer('libre');
        P.vit = 0;
        P.elan = q.suit ? 0.3 : 0;
      }
    },
    pose(z) {
      const q = P.etat;
      const [X, Y] = D.lieu(q);
      const K = suite(q.cles, q.k);
      const ici = p => {
        const [u, v] = ecarterDeLaParoi(p[0], p[1], q.penche);
        return D.local(X + q.d * u * EO, Y + v * EO);
      };
      const pied = p => [...ici(p), p[2]];
      [z.hx, z.hy] = ici(K.h);
      z.ln = K.l + q.penche * cl(K.h[1] / 20, 0, 1);
      z.na = K.n;
      z.A = pied(K.A);
      z.Q = pied(K.Q);
      z.m1 = K.u && ici(K.u);
      z.m2 = K.w && ici(K.w);
      z.prises = q.k < q.cles.at(-3).t ? 1 : 0;
    },
  };
};

/* ── SUSPENDUE PAR LES MAINS ── les bras s'étirent, le corps balance, les jambes suivent en retard ── */
const SOUS_LE_BORD = 39.3;

MOUVEMENTS.pend = D => {
  const { m, P } = D;

  D.suspendre = (r, vx = 0, vy = 0) => {
    const e = D.prise(r);
    const [X, Y] = D.lieu(e);
    const [ox, oy] = ecarterDeLaParoi(-4.2, SOUS_LE_BORD, e.penche);
    D.libererMains();
    P.vise = null;
    P.f = e.d;
    const q = {
      e,
      ox, // où pendent ses bottes, par rapport au bord
      oy,
      a: 0, // l'angle du balancement, sa vitesse
      va: cl(-vx * e.d * 0.035, -1.8, 1.2),
      ex: P.x - (X + e.d * ox), // d'où elle arrive
      ey: cl(P.y - (Y + oy), -16, 16),
      vy: cl(vy, -40, 150),
      jb: 0, // le retard des jambes
      jv: 0,
      bx: X, // où était la prise
      by: null,
      vb: 0,
    };
    D.accrocher();
    P.lent = 0.3;
    D.changer('pend', q);
    m.sons.push('tissu');
  };

  return {
    ceinture: 1,
    accroche: 1,
    prises: 1,
    pas(c) {
      const { I, d, dt } = c;
      /* l'eau la porte : elle n'a plus à se pendre */
      if (P.im > 0.6) {
        D.quitter();
        D.solide(1);
        D.mettreALEau();
        D.nager(c);
        return;
      }
      const q = P.etat;
      const { e } = q;
      if (e.b && (!m.corps.includes(e.b) || e.b.fantome)) {
        D.quitter();
        D.changer('libre');
        return;
      }
      const [X, Y] = D.lieu(e);
      const vb = (X - q.bx) / dt;
      /* ce qu'elle tient se dérobe ou bascule : elle lâche */
      if (Math.hypot(X - q.bx, Y - (q.by ?? Y)) > 6) {
        D.quitter();
        D.solide(1);
        D.changer('libre');
        P.lache = 0.3;
        P.air = 0.1;
        P.airT = 0.07;
        return;
      }
      q.by = Y;
      q.bx = X;
      q.ex *= 0.84;
      q.vy += (-q.ey * 170 - q.vy * 15) * dt;
      q.ey += q.vy * dt;
      /* un pendule, que le mur arrête d'un côté ; si le bord bouge, elle traîne derrière lui */
      q.va += (-q.a * 24 - q.va * 2.2 + (d ? d * e.d * 2.4 : 0) - cl((vb - q.vb) * e.d, -30, 30) * 0.03) * dt;
      q.vb = vb;
      q.a += q.va * dt;
      if (q.a > 0.05) {
        q.a = 0.05;
        q.va = -Math.abs(q.va) * 0.25;
      }
      q.a = Math.max(-0.7, q.a);
      q.jv += ((q.a - q.jb) * 62 - q.jv * 6) * dt;
      q.jb += q.jv * dt;
      /* si le sol arrive sous ses bottes, elle s'y pose sans saut */
      const bas = Y + q.oy + q.ey;
      const xb = X + e.d * (q.ox - 0.8);
      const sol = m.sonde(xb, Math.min(Y + 20, P.y - 10), xb, bas);
      /* ses pieds touchent et ses bras sont pliés : elle est debout, elle n'a plus à se tenir */
      if (sol && bas - sol.y > 8) {
        D.quitter();
        D.changer('libre');
        D.poser(P.x, sol.y, 0, 0);
        return;
      }
      const y = Math.min(bas, sol ? sol.y : 1e9);
      D.poser(X + e.d * q.ox + q.ex, cl(y, P.y - 4, P.y + 4));
      if (e.b?.fragile) Object.assign(e.b, { charge: 1, pese: P.x });
      if (e.b && !e.b.fixe) m.poids.push({ b: e.b, x: X, y: Y, q: D.b.masse });
      if ((I.up && P.mt > 0.12) || (I.u && P.mt > 0.55)) {
        D.quitter();
        D.hisser(e, 'pend');
        return;
      }
      if ((P.dn && P.mt > 0.1) || (I.d && P.mt > 0.7) || (I.ap && P.mt > 0.1)) {
        const v = q.va * 20 * -e.d;
        D.quitter();
        D.solide(1);
        D.changer('libre');
        D.poser(P.x - e.d * 1.5, P.y, v * 0.5 - e.d * 6, 0);
        P.lache = 0.3;
        P.tourne = 0;
        P.air = 0.05;
        P.airT = 0.07;
        P.vmax = 0;
      }
    },
    pose(z) {
      const q = P.etat;
      const [x, y] = D.local(...D.lieu(q.e));
      const { penche } = q.e;
      const ici = (u, v) => {
        const p = ecarterDeLaParoi(u, v, penche);
        return [x + p[0], y + p[1]];
      };
      const jambes = (q.a - q.jb) * 20 + q.va * 1.2;
      const souffle = Math.sin(P.t * 2.1) * 0.5;
      const u = -5 + q.a * 22;
      const v = 33.5 + (q.ey / EO) * 0.8;
      [z.hx, z.hy] = ici(u, v);
      z.ln = 0.05 + q.a * 0.7 + penche;
      z.na = -0.3 - penche;
      z.m1 = [x + 1.8, y - 0.6];
      z.m2 = [x - 0.9, y - 0.6];
      z.A = [...ici(u + 2.5 + jambes, v + 24.2 - Math.abs(jambes) * 0.2 + souffle), 0.7 + penche];
      z.Q = [...ici(u - 1.5 + jambes * 1.3, v + 22.8 - Math.abs(jambes) * 0.3 - souffle), 0.9 + penche];
    },
  };
};
