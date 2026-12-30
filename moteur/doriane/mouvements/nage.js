/* ── NAGER ──
   1. Les mains. Quand elle nage vers un objet, elle pose les mains dessus, et c'est par là qu'elle pousse.
   2. Monter. « Haut », tout près d'une caisse : elle la prend par le bord, la remet d'aplomb et s'y hisse d'un seul geste.
   3. Passer. « Haut », et entre elle et la caisse il n'y a que des choses qui ne la portent pas :
      elle les fait passer derrière elle, une par une, et monte. */
MOUVEMENTS.nage = D => {
  const { m, P } = D;
  const BRAS = 14.5;
  const EPAULE = 24;
  const ALLURE = 46; // une brasse : moins vite qu'elle ne marche
  const BRASSE = 24; // la force de ses bras dans l'eau : en poussant devant elle, ou en tirant quelque chose vers son dos
  const TRACTION = 140;
  const HALAGE = 26; // son allure, à reculons, quand elle ramène quelque chose
  const M = {}; // ce que la pose retient d'une image à l'autre

  /* sous l'eau elle est couchée : elle passe là où elle ne tiendrait pas debout. Elle ne se redresse que s'il y a la place. */
  const placeDebout = () => ![-3, 0, 3].some(x => m.sonde(P.x + x, P.y - 12, P.x + x, P.y - 27.5));
  const seCoucher = () => {
    const couchee = P.prof || P.pique > 0.2 || !placeDebout();
    if (couchee === P.couchee) return;
    P.couchee = couchee;
    D.solide(1, 0, couchee);
  };

  /* ce qu'elle a devant les mains, à hauteur d'épaule */
  const devant = (d, loin) => {
    for (const y of P.couchee ? [P.y - 12.5, P.y - 8, P.y - 17] : [P.y - 25, P.y - 21, P.y - 29]) {
      const h = m.sonde(P.x, y, P.x + d * loin, y);
      if (h && !h.b?.lampe) return h;
    }
    return null;
  };

  /* ce qui flotte à portée de ses mains */
  D.flottantDevant = () => {
    const h = P.couchee ? null : devant(P.f, BRAS + 4);
    return h?.b?.mou && !h.b.bete ? h : null;
  };

  /* la caisse la plus proche où monter, devant elle d'abord */
  const caisseAPortee = () => {
    let v = null;
    let n0 = 1e9;
    for (const c of m.corps) {
      if (!c.mou || !D.porteBien(c)) continue;
      const loin = Math.abs(c.x - P.x) - D.flanc(c);
      /* tant qu'une partie d'elle est encore dessous, elle n'y grimpe pas */
      if (loin > 19 || loin < 3 || Math.abs(c.y - (P.y - EPAULE)) > c.R + 7) continue;
      const n = loin + (Math.sign(c.x - P.x) === P.f ? 0 : 9);
      if (n < n0) {
        n0 = n;
        v = c;
      }
    }
    return v;
  };

  /* le coin qu'elle prend est celui de la caisse remise d'aplomb : pendant qu'elle se redresse, les mains suivent */
  D.monterSurCaisse = () => {
    const c = caisseAPortee();
    if (!c) return false;
    const d = Math.sign(c.x - P.x) || P.f;
    const t = c.a - D.quart(c);
    const droite = Math.abs(Math.cos(t)) > 0.5;
    const X = (-d * (droite ? c.w : c.h)) / 2;
    const Y = -(droite ? c.h : c.w) / 2;
    const u = X * Math.cos(t) + Y * Math.sin(t);
    const v = -X * Math.sin(t) + Y * Math.cos(t);
    const [x, y] = m.monter(c, u, v);
    P.lent = 0.35;
    D.hisser({ x, y, b: c, u, v, d, coin: 1 }, 'eau');
    return true;
  };

  /* ce qui la sépare de la caisse où elle veut monter, et qui ne la porterait pas */
  const gene = d => {
    const haut = q => Math.abs(q.y - (P.y - EPAULE));
    let vue = 74;
    let caisse = null;
    for (const q of m.corps) {
      const e = (q.x - P.x) * d - D.flanc(q);
      if (q.mou && D.porteBien(q) && e >= 3 && e < vue && haut(q) < q.R + 7) {
        vue = e;
        caisse = q;
      }
    }
    if (!caisse) return null;
    let n = 1e9;
    let g = null;
    for (const q of m.corps) {
      const e = (q.x - P.x) * d;
      if (!q.mou || D.porteBien(q) || q.bete || q.lampe) continue;
      if (e > 0 && e < vue + 4 && e < n && haut(q) < q.R + 16) {
        n = e;
        g = q;
      }
    }
    return g;
  };
  D.enPassage = () => P.passe?.q;

  /* il plonge sous son bras et ressort dans son dos ; puis elle nage jusqu'à la caisse */
  const fairePasser = dt => {
    const p = P.passe;
    const { q } = p;
    const e = (q.x - P.x) * p.d;
    p.t -= dt;
    if (p.t < 0 || !q.mou) {
      P.passe = null;
      return;
    }
    if (e < -D.flanc(q) * 0.75 - 4) return;
    D.forcer(q, -p.d * 95, e > -4 ? 34 : -10, TRACTION, dt);
  };

  /* ce qui lui fait un toit : une caisse, un radeau */
  const toit = () => {
    for (const q of m.corps) {
      if (!q.mou || !D.porteBien(q)) continue;
      const large = D.flanc(q);
      const bas = q.y + D.dessus(q);
      if (Math.abs(q.x - P.x) < large + 4 && q.y < P.y - 14 && bas > P.y - 46) return { q, bas };
    }
    return null;
  };

  D.mettreALEau = () => {
    P.pres = P.prend = P.vir = P.plonge = P.pique = 0;
    P.couchee = null;
    P.bas = 0;
    D.changer('nage');
  };

  /* « haut » : dans l'ordre, ce qu'elle peut attraper, un rebord, une caisse, ou ce qui l'en sépare. Vrai si elle est sortie de l'eau. */
  const sortirDeLEau = (I, d) => {
    const r = D.rebord(d || P.f, 46, 8) || (!d && D.rebord(-P.f, 46, 8));
    if (I.up && !toit() && D.attraper(d)) return true;
    if (r && !(r.b && toit())) {
      D.hisser({ ...r, h: Math.max(10, r.h) }, 'eau');
      return true;
    }
    if (D.monterSurCaisse()) {
      P.passe = null;
      return true;
    }
    if (P.passe || toit()) return false;
    const e = d || P.f;
    const q = gene(e);
    if (q) P.passe = { q, d: e, t: 1.1 + D.flanc(q) * 0.05 };
    return false;
  };

  const nager = ({ I, d, nv, dt }) => {
    if ((P.im < 0.5 && P.sol) || P.im < 0.2) {
      D.changer('libre');
      return;
    }
    const surface = nv ?? P.y;
    const profond = P.y - surface > 34;
    P.prof = profond;
    /* bas : elle bascule d'abord, la tête la première, puis elle descend. L'élan vient peu à peu ; près du fond, elle se redresse. */
    const fond = m.sonde(P.x, P.y - 14, P.x, P.y + 24);
    P.libre = fond ? cl((fond.y - P.y - 3) / 18, 0, 1) : 1;
    P.pique = lp(P.pique || 0, I.d ? 1 : 0, I.d ? 0.045 : 0.07);
    seCoucher();
    /* elle ne reste sous l'eau que si elle a plongé */
    if (I.d) {
      P.plonge = 1;
      D.lacherPrise();
    } else if (!profond) P.plonge = 0;
    /* pour faire demi-tour, elle se redresse d'abord. Ce qu'elle tient, elle le tire sans se retourner. */
    const recule = P.prise && d === -P.f;
    if (d && d !== P.f && !P.prise) {
      P.vir = (P.vir || 0) + dt / 0.2;
      if (P.vir >= 1) {
        P.f = d;
        P.vir = 1;
      }
    } else P.vir = Math.max(0, (P.vir || 0) - dt / 0.26);
    /* un appui un peu trop tôt compte encore : elle sait ce qu'on veut */
    P.veut = I.up ? 0.7 : Math.max(0, (P.veut || 0) - dt);
    if ((P.veut > 0 || (I.u && P.mt > 0.25)) && P.y - surface < 40 && sortirDeLEau(I, d)) return;
    if (P.passe) {
      P.veut = Math.max(P.veut, 0.12);
      fairePasser(dt);
      if (P.passe) d = P.passe.d;
    }
    const h = P.prise ? devant(P.f, 34) : d && !P.passe ? devant(d, 34) : null;
    const q = h?.b && !h.b.fixe ? h.b : null;
    const loin = h ? Math.abs(h.x - P.x) : 99;
    /* un bord bas, à fleur d'eau : elle s'y hisse en nageant droit dessus */
    P.bord = d && !q && !P.prise && Math.abs(P.vx) < 14 ? (P.bord || 0) + dt : 0;
    if (P.bord > 0.28) {
      P.bord = 0;
      const r = profond ? null : D.rebord(d, 46, 8);
      if (r && nv - r.y < 12) {
        D.hisser({ ...r, h: Math.max(10, r.h) }, 'eau');
        return;
      }
    }
    /* près de quelque chose elle se redresse ; à portée de bras, les mains s'y posent.
       Ce qu'elle fait passer, elle le tient par le dessus tant que c'est devant elle. */
    const p = P.passe?.q;
    const tient = p && (p.x - P.x) * d > -2;
    P.pres = lp(P.pres || 0, loin < 30 ? 1 : 0, 0.1);
    P.prend = lp(P.prend || 0, loin < BRAS + 4 || tient ? 1 : 0, 0.18);
    if (tient) {
      const r = p.rond ? p.r : p.h / 2;
      P.face = {
        mains: [
          [p.x - d * 3, p.y - r * 0.9],
          [p.x + d * 2, p.y - r],
        ],
      };
    } else P.face = h && loin < BRAS + 6 ? h : null;
    let vm = ALLURE;
    if (recule) vm = HALAGE;
    else if (q) {
      const v = (q.B.getLinearVelocity().x / S) * d;
      /* elle pousse : la force d'une brasse, pas plus */
      const but = (BRAS - loin) * 9 + P.vx * d;
      if (loin < BRAS && q.mou && !P.vir && but > v) D.forcer(q, lp(v, but, 0.35) * d, null, BRASSE, dt);
      vm = cl((loin - BRAS + 2.5) * 7 + Math.max(0, v), -20, ALLURE);
    } else if (h) vm = cl((loin - 11) * 7, -30, ALLURE);
    /* sous une caisse, elle ne passe pas au travers : elle reste dessous et glisse vers le bord le plus proche */
    const T = toit();
    const sort = T && !d && !I.d ? (P.sort = P.sort || Math.sign(P.x - T.q.x) || P.f) * (I.u ? 52 : 30) : 0;
    if (!T) P.sort = 0;
    /* « haut » la ramène à la surface, pas au-dessus */
    const but = nv == null ? null : T ? Math.max(nv + 25, T.bas + 27) : nv + 25;
    const monte = but == null ? 0 : cl((but - P.y) * 5, -60, 50);
    /* un courant la porte, dans une mer rêvée */
    const [cx, cy] = m.songe?.courant || [0, 0];
    const vx = lp(P.vx, (sort || d * vm + P.vent[0] * 2) + cx, vm < ALLURE ? 0.18 : 0.11);
    const reste = P.plonge && profond && !I.u && nv != null;
    const vyBut = I.d
      ? ALLURE * ease(P.pique * 1.1) * lp(0.15, 1, P.libre)
      : reste
        ? Math.max(-10, monte)
        : Math.max(-ALLURE, monte);
    /* sous l'eau tout est plus lent à changer qu'à la surface */
    const vy = lp(P.vy, vyBut + (profond ? cy : 0), profond || I.d ? 0.06 : 0.12);
    D.aller(vx, vy - GRAV * dt);
    P.ph += dt * (0.5 + Math.hypot(vx, vy) * 0.022);
    D.solDessous(0);
  };
  D.nager = nager;

  /* la brasse : les deux mains partent loin devant, ramènent l'eau jusqu'à la poitrine, et ne passent jamais derrière l'épaule.
     Les jambes se plient quand les mains reviennent, et poussent quand elles repartent. */
  const MAINS = [
    [0, 18, 0.02], // moment, longueur du bras, angle
    [0.24, 18.2, 0.06],
    [0.42, 16.8, 0.62],
    [0.58, 12.5, 1.18],
    [0.7, 8.2, 1.05],
    [0.8, 9.5, 0.45],
    [1, 18, 0.02],
  ];

  return {
    ceinture: 1,
    prises: 1,
    pas: nager,
    pose(z) {
      const t = P.t;
      /* sous l'eau, elle est couchée dans le sens où elle va : à plat, en oblique, ou droit vers le fond, la tête en bas.
         Immobile, elle se redresse. */
      const pr = P.couchee;
      const va = Math.hypot(P.vx, P.vy);
      const vers = Math.PI / 2 + Math.atan2(P.vy + 22 * P.pique * P.libre, Math.abs(P.vx) + 4);
      const lance = Math.max(ease((va - 6) / 20), ease(P.pique * 1.4) * P.libre);
      const sousLEau = lp(0.55, Math.min(vers, lp(1.9, Math.PI, P.libre)), lance);
      const pousse = P.prend || 0;
      const sp = Math.max(cl(Math.hypot(P.vx, P.vy) / 45, 0, 1), pousse * 0.8);
      const u = cycle(P.ph * 0.55);
      const r0 = pr ? sousLEau : lp(0.3, 1.4, ease(cl(Math.abs(P.vx) / ALLURE, 0, 1)));
      const rot = P.mt < 0.02 ? r0 * 0.3 : lp(M.rn || 0, r0 * (1 - (P.vir || 0)) * (1 - 0.62 * (P.pres || 0)), 0.085);
      z.rot = M.rn = rot;
      z.ox = 0;
      z.oy = -22;
      z.hx = 0;
      z.hy = -24;
      z.ln = 0.06;
      const plie = u < 0.48 ? 0 : u < 0.76 ? ease((u - 0.48) / 0.28) : 1 - ease(Math.min(1, (u - 0.76) / 0.16));
      const q = plie * lp(0.5, 1, sp);
      z.A = [1.8 + q * 6, -1 - q * 11.5, lp(1.2, 0.25, q)];
      z.Q = [-1.8 + q * 4, -0.6 - q * 9.5, lp(1.35, 0.45, q)];
      let i = 0;
      while (u > MAINS[i + 1][0]) i++;
      const [a, b] = [MAINS[i], MAINS[i + 1]];
      const w = ease((u - a[0]) / (b[0] - a[0]));
      const R = lp(lp(a[1], b[1], w), 15 + Math.sin(u * TAU) * 1.5, (1 - sp) * 0.8);
      const an = lp(lp(a[2], b[2], w), 0.62 + Math.cos(u * TAU) * 0.34, (1 - sp) * 0.8);
      const fi = an - (pr ? Math.PI / 2 : rot);
      const S0 = [z.hx + 1, z.hy - 15.3];
      z.m1 = [S0[0] + Math.cos(fi) * R, S0[1] + Math.sin(fi) * R];
      z.m2 = [S0[0] - 1.5 + Math.cos(fi + 0.13) * R * 0.97, S0[1] + Math.sin(fi + 0.13) * R * 0.97];
      /* les mains à plat sur ce qu'elle a devant elle */
      if (P.face) {
        const c = Math.cos(rot);
        const n = Math.sin(rot);
        const surLui = (y, i) => {
          const lui = P.face.mains?.[i];
          const h = lui ? null : m.sonde(P.x, y, P.x + P.f * 24, y);
          const [a, b] = lui ? D.local(lui[0], lui[1]) : D.local(h ? h.x : P.face.x, y);
          const X = a - 1 - z.ox;
          const Y = b - z.oy;
          return [X * c + Y * n + z.ox, -X * n + Y * c + z.oy];
        };
        M.pose2 = [surLui(P.y - 26, 0), surLui(P.y - 22, 1)];
      }
      if (pousse > 0.02 && M.pose2) {
        z.m1 = mele(z.m1, M.pose2[0], pousse);
        z.m2 = mele(z.m2, M.pose2[1], pousse);
      }
      /* d'une image à l'autre, une main ne fait que glisser vers son but */
      const H = P.mt < 0.02 || M.hf !== P.f ? [z.m1, z.m2] : M.hn || [z.m1, z.m2];
      const glisse = (a, b) => {
        const x = (b[0] - a[0]) * 0.42;
        const y = (b[1] - a[1]) * 0.42;
        const l = Math.hypot(x, y);
        const k = l > 6 ? 6 / l : 1;
        return [a[0] + x * k, a[1] + y * k];
      };
      z.m1 = glisse(H[0], z.m1);
      z.m2 = glisse(H[1], z.m2);
      M.hn = [[...z.m1], [...z.m2]];
      M.hf = P.f;
      z.na = pr ? -0.35 : -rot * 0.98;
      /* couchée, elle flotte à fleur d'eau : tout le corps remonte */
      const plat = pr ? 0 : cl((rot - 0.3) / 1.1, 0, 1);
      const X = -plat * 8.5 * Math.sin(rot);
      const Y = -plat * 8.5 * Math.cos(rot);
      z.hx += X;
      z.hy += Y;
      for (const p of [z.A, z.Q, z.m1, z.m2]) {
        p[0] += X;
        p[1] += Y;
      }
    },
  };
};
