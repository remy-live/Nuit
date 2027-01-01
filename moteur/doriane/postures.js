/* ═════════════ SES POSTURES ═════════════
   Une pose z : hx hy le bassin · ln le buste · na la tête · A et Q les pieds [x, y, angle] · m1 et m2 les mains (null : le bras balance)
                rot ox oy : le corps entier tourne autour de ce point · prises : les mains tiennent, elles ne bougent pas.
   On part du pas de marche, le mouvement en cours donne la sienne, puis chaque chose qu'elle fait en plus la retouche, dans l'ordre. */
function Postures(D) {
  const { m, P } = D;

  /* ce que la pose retient d'une image à l'autre, pour que rien ne saute. Personne d'autre n'en a besoin. */
  const M = {};

  /* un point du monde, dans son repère */
  const L = (D.local = (x, y) => [((x - P.x) * P.f) / EO, (y - P.y) / EO]);

  const auSol = () => P.mode === 'libre' && P.sol;

  /* ── le pas ── */
  function pasDeMarche() {
    const v = P.v || 0;
    const s = P.foul || 11.6;
    const { ph: p, amp: a, t, las } = P;
    const tours = p * 2 * TAU;
    const c4 = Math.cos(tours - 0.35);
    const vent = P.brise * P.f * 0.1;
    const pied = (q, x) => {
      const f = piedMarche(q, s, v, las);
      return [f[0] * a + x * (1 - a), lp(-4, f[1], a), f[2] * a];
    };
    /* debout, les jambes sont presque droites ; elle respire à peine des genoux */
    const repos = (1 - a) * (0.16 + Math.sin(t * 1.9) * 0.12);
    return {
      p,
      a,
      v,
      t,
      c4,
      vent,
      ro: Math.cos(p * TAU) * a, // les épaules tournent à l'inverse du bassin
      A: pied(p, 3.6),
      Q: pied(p + 0.5, -3.8),
      hx: Math.sin(tours) * 0.35 * a,
      /* en marchant, la jambe qui porte est presque tendue : elle passe par-dessus, haute au milieu du pas, basse quand les deux pieds touchent */
      hy: -(CUISSE + TIBIA + 4) + lp(1.15, 3, v) * a + c4 * lp(1.15, -2.1, v) * a + repos + las * 1.8,
      /* et le buste va devant les hanches : c'est lui qui l'emmène */
      ln:
        0.04 +
        lp(0.075, 0.16, v) * a +
        P.acc * 0.16 * P.f +
        Math.sin(tours + 0.5) * 0.018 * a +
        cl(-vent, -0.1, 0.5) * 0.55 +
        las * 0.16,
      na: -0.03 * a,
      m1: null,
      m2: null,
      rot: 0,
      ox: 0,
      oy: 0,
      prises: D.mouvement().prises ? 1 : 0,
      ceinture: 0,
    };
  }

  /* un point du buste : u vers l'avant, w vers le haut */
  const buste = (z, u, w) => [z.hx + Math.cos(z.ln) * u + Math.sin(z.ln) * w, z.hy + Math.sin(z.ln) * u - Math.cos(z.ln) * w];
  const auCote = (z, k) => [z.hx + k * 5, z.hy + 4];

  /* un bras qui ne fait rien balance à l'inverse des jambes */
  function bras(z, k, ph) {
    const { a, v } = z;
    const am = a * (1 - cl(-P.pente * P.f * 1.7, 0, 0.55));
    const S0 = buste(z, k * 1.2 + z.ro * k * 0.9, 15.3);
    const grand = lp(0.44, 0.95, v);
    const A0 = Math.cos(ph * TAU) * grand * am + z.ln * 0.4 - 0.04;
    const b0 = Math.cos(ph * TAU - 0.55) * grand * am;
    const plie = A0 + lp(0.2 + Math.max(0, b0) * 0.75, 1.35 + b0 * 0.25, v);
    const e = [S0[0] + Math.sin(A0) * 9.6, S0[1] + Math.cos(A0) * 9.6];
    return [e[0] + Math.sin(plie) * 9.4, e[1] + Math.cos(plie) * 9.4];
  }

  /* ── les pieds trouvent le vrai sol ── un pied posé suit le sol sous sa semelle ; un pied levé passe au-dessus de ce qui vient ── */
  function poserLesPieds(z) {
    const mou = (P.mat?.mou || 0) / EO;
    const appuye = q => cycle(q) < lp(0.6, 0.4, z.v) || z.a < 0.3;
    const ap1 = appuye(z.p);
    const ap2 = appuye(z.p + 0.5);
    const sous = (F, appui) => {
      const h = D.sousLeTalon(P.x + P.f * F[0] * EO, P.y);
      const h2 = appui ? null : D.sousLeTalon(P.x + P.f * (F[0] * EO + 3.5), P.y);
      if (!h && !h2) return 0;
      const g = h && h2 ? (h2.y < h.y ? h2 : h) : h || h2;
      if (F[1] > -7 && h) F[2] += Math.atan2(h.nx, -h.ny) * P.f * 0.95;
      return cl((g.y - P.y) / EO, -16, 14);
    };
    const e1 = sous(z.A, ap1);
    const e2 = sous(z.Q, ap2);
    M.e1 = lp(M.e1 || 0, e1, e1 < (M.e1 || 0) ? 0.75 : 0.4);
    M.e2 = lp(M.e2 || 0, e2, e2 < (M.e2 || 0) ? 0.75 : 0.4);
    z.A[1] += M.e1 + mou;
    z.Q[1] += M.e2 + mou;
    /* le bassin monte aussi haut que les jambes d'appui le permettent :
       en côte, la jambe de derrière se tend et pousse, celle de devant se plie puis se redresse */
    const den = cl(Math.abs(M.e1 - M.e2) / 3.5, 0, 1);
    const permis = F => F[1] - Math.sqrt(Math.max(60, 25.1 * 25.1 - (F[0] - z.hx) * (F[0] - z.hx)));
    const hj = z.hy + ((M.e1 + M.e2) / 2 + mou * 0.9);
    let hb = -1e9;
    if (ap1) hb = Math.max(hb, permis(z.A));
    if (ap2) hb = Math.max(hb, permis(z.Q));
    if (hb < -1e8) hb = hj;
    hb = cl(hb, hj - 3, hj + 5);
    M.hs = lp(M.hs ?? z.hy, lp(hj, hb + 0.3, den), 0.34);
    z.hy = den > 0.02 || Math.abs(M.hs - hj) > 0.4 ? M.hs : hj;
    z.ln += selonLaPente(z);
  }

  /* de combien la pente penche son buste. En montant, elle va vers la côte.
     En descendant, c'est selon l'allure : en courant, elle part avec la pente ; en marchant, elle se retient, presque droite ; quand elle freine, tout son poids va en arrière, sur ses talons */
  function selonLaPente({ a, v }) {
    const descend = P.pente * P.f;
    if (descend <= 0) return Math.min(-descend, 0.6) * 0.62 * (0.4 + 0.6 * a);
    const e = Math.min(descend, 0.6),
      frein = cl(-P.acc * P.f * 2.2, 0, 1) * a;
    return e * lp(lp(-0.1 - 0.42 * a, 0.42, v * a), -0.9, frein);
  }

  /* ── dans un escalier ── un pied se pose à plat au milieu d'une marche, y reste pendant qu'elle passe au-dessus, puis enjambe celle où est l'autre.
     pas : d'un pied à l'autre. Des marches basses et étroites, elle en prend plusieurs d'un coup. pose : ce qu'elle avance pendant qu'un pied est posé ;
     devant : à combien d'elle il se pose. En descendant, presque sous elle ; en montant, bien devant. En pixels. */
  const APPUI = 0.6;
  D.enjambee = ({ giron, haut }) => {
    const pas = giron * Math.max(1, Math.floor(Math.min(15 / giron, 8.5 / haut))),
      pose = 2 * pas * APPUI;
    return { pas, pose, devant: pose * (P.monte > 0 ? 0.62 : 0.32) };
  };
  function prendreLesMarches(z, marche) {
    const { pas, devant } = D.enjambee(marche),
      monte = P.monte > 0,
      dessus = x => D.sousLeTalon(x, P.y)?.y ?? P.y,
      ici = L(P.x, P.y)[1];
    const pied = ph => {
      const q = cycle(ph),
        /* là où il s'est posé, ou là où il va se poser ; et d'où il vient */
        u = q < APPUI ? q : q - 1,
        la = P.x + P.f * (devant - 2 * pas * u),
        y = dessus(la);
      if (q < APPUI) {
        /* à la fin, le talon se lève, la pointe reste */
        const b = ease((q / APPUI - 0.62) / 0.38) * (monte ? 0.5 : 0.55),
          [X, Y] = L(la, y);
        return { F: [X + 6 - 6 * Math.cos(b) + 4 * Math.sin(b), Y - 6 * Math.sin(b) - 4 * Math.cos(b), b], porte: 1 };
      }
      const w = (q - APPUI) / (1 - APPUI),
        d_ou = la - P.f * 2 * pas,
        /* en montant, il s'élève d'abord ; en descendant, il passe le nez de la marche, puis il descend */
        [e, h] = monte ? [ease((w - 0.12) / 0.88), ease(w / 0.7)] : [ease(w / 0.86), ease((w - 0.08) / 0.92)],
        [X, Y] = L(lp(d_ou, la, e), lp(dessus(d_ou), y, h));
      return {
        F: [
          X,
          Y - 4 - Math.sin(Math.PI * w) * (monte ? 4.2 : 2.6) - 3 * (1 - w) ** 3,
          lp(monte ? 0.5 : 0.75, 0, ease(w / 0.6)) + (monte ? 0 : 0.3) * Math.sin(Math.PI * w),
        ],
        porte: ease((w - 0.45) / 0.55),
        but: L(la, y),
      };
    };
    const k = ease(z.a),
      jambes = [pied(z.p), pied(z.p + 0.5)],
      /* le bassin est aussi haut que ses jambes le permettent : elle plie celle qui la retient jusqu'à ce que l'autre touche */
      permis = ([x, y]) => y - 4 - Math.sqrt(Math.max(60, 25 * 25 - (x - z.hx) ** 2));
    let hy = ici - (CUISSE + TIBIA + 4) + 2.2;
    for (const { F, porte, but } of jambes) hy = lp(hy, Math.max(hy, permis(but || [F[0], F[1] + 4])), porte);
    z.A = mele(z.A, jambes[0].F, k);
    z.Q = mele(z.Q, jambes[1].F, k);
    z.hy = lp(z.hy, hy, k);
    z.tendue = 1;
    /* elle n'est pas dans une côte : le buste reste presque droit */
    z.ln += (monte ? -0.12 : 0.2) * k;
  }

  /* recevoir, ou prendre son élan : les genoux plient */
  function plier(z) {
    const recoit = P.am ? P.am.k * D.fleche(P.am) : 0;
    const appelle = P.appel > 0 ? 0.42 * ease(1 - P.appel / 0.085) : 0;
    const k = Math.max(recoit, appelle);
    if (k <= 0.01) return;
    z.hy += k * 15.5;
    z.hx -= k * 3;
    z.ln += k * (recoit > appelle ? 0.62 : 0.42);
    z.na -= 0.32 * k;
    const q = Math.max(0, k - 0.35) / 0.65;
    if (appelle > recoit) z.m2 = [z.hx - 6 - k * 14, z.hy - 2 - k * 4];
    else if (q > 0) {
      /* de très haut, une main touche le sol */
      z.A[0] = lp(z.A[0], 6.5, q);
      z.Q[0] = lp(z.Q[0], -6, q);
      z.Q[1] = lp(z.Q[1], -5, q);
      z.Q[2] = lp(z.Q[2], 0.55, q);
      z.m2 = [lp(z.hx - 7, 10, q), lp(z.hy + 3, -1.5, q)];
      if (!P.lampe) z.m1 = [lp(z.hx + 7, 12, q), lp(z.hy + 4, -9, q)];
    }
  }

  /* dans l'eau jusqu'aux cuisses : elle lève moins les pieds, et tient la lanterne au sec */
  function passerAGue(z) {
    M.gue = P.mode === 'libre' && P.im > (M.gue ? 0.14 : 0.24) ? 1 : 0;
    M.gk = lp(M.gk || 0, M.gue ? 1 : 0, 0.05);
    z.gue = 0;
    if (M.gk <= 0.02 || P.mode !== 'libre') return;
    const k = M.gk * cl(0.35 + (P.im - 0.14) * 2.4, 0, 1);
    z.A[1] -= k * Math.max(0, -z.A[1] - 4) * 0.6;
    z.Q[1] -= k * Math.max(0, -z.Q[1] - 4) * 0.6;
    z.gue = k;
  }

  /* ═══ À PIED ═══ */
  D.poseAPied = z => {
    if (!P.sol && P.airT > 0.06) enLAir(z);
    else if (P.bas) accroupie(z);
    else if (P.pousse > 0 || P.prise) pousser(z);
    else if (P.glisse && Math.abs(P.pente) > 0.42 && P.pente * P.vx > 0) glisserAssise(z);
    else if (P.glisse) glisserDebout(z);
    else if (z.a < 0.25) attendre(z);
  };

  function enLAir(z) {
    const { t } = z;
    if (P.plane) {
      /* le ciré tendu au-dessus de la tête */
      z.A = [3 + Math.sin(t * 9) * 0.8, -6, 0.8];
      z.Q = [-5 - Math.sin(t * 8) * 0.8, -8, 0.9];
      z.hy = -29;
      z.ln = 0.18;
      z.m1 = [z.hx + 15, -57 + Math.sin(t * 20) * 1];
      z.m2 = [z.hx - 14, -57 + Math.sin(t * 19 + 1) * 1];
      z.na = 0.25;
      return;
    }
    /* w : 0 elle monte, 1 elle retombe */
    const u = cl(P.vy / 120, -1, 1);
    const w = u * 0.5 + 0.5;
    z.A = [lp(7, 4, w), lp(-14, -5, w), lp(0.2, 0.35, w)];
    z.Q = [lp(-7, -6, w), lp(-7, -10, w), lp(1, 0.7, w)];
    z.hy = -29.5;
    z.ln = lp(0.16, 0.02, w);
    z.m1 = [lp(13, 16, w), lp(-26, -45, w)];
    /* l'autre bras lance le saut : il passe devant et monte, revient le long du corps au sommet, puis s'écarte un peu pour l'équilibre */
    z.m2 = w < 0.5 ? mele([10, -40], [-3, -27], ease(w * 2)) : mele([-3, -27], [-10, -34], ease(w * 2 - 1));
    z.na = u > 0 ? 0.2 : -0.12;
    z.rot = P.tourne || 0;
    z.oy = -28;
    if (!P.saute && P.airT < 0.45 && !P.lache && P.vy > 0) {
      /* elle n'a pas sauté : une jambe cherche le sol, l'autre quitte le bord */
      const e = 1 - ease(P.airT / 0.45);
      z.A = mele(z.A, [7, -1.5, 0.15], e);
      z.Q = mele(z.Q, [-8, -8, 0.8], e);
      z.m2 = mele(z.m2, [-11, -36], e);
    }
    if (P.vy > 125) {
      /* une longue chute : les bras moulinent, les jambes cherchent */
      const k = cl((P.vy - 125) / 60, 0, 1);
      const w = t * 15;
      const x = Math.sin(w * 0.7) * 7 * k;
      const y = Math.cos(w * 0.7) * 5 * k;
      z.m2 = mele(z.m2, [-11 + Math.cos(w) * 10, -49 + Math.sin(w) * 12], k);
      z.m1 = mele(z.m1, [14 + Math.cos(w + 2) * (P.lampe ? 3 : 7), -46 + Math.sin(w + 2) * (P.lampe ? 4 : 9)], k);
      z.A = [z.A[0] + x, z.A[1] - y, z.A[2]];
      z.Q = [z.Q[0] - x, z.Q[1] + y, z.Q[2]];
      z.na += 0.12 * k;
    }
    if (P.lache > 0) {
      /* elle vient de lâcher : bras encore levés, jambes lancées */
      const e = ease(P.lache / 0.5);
      z.m1 = mele(z.m1, [6, -60], e);
      z.m2 = mele(z.m2, [2, -58], e);
      z.A = mele(z.A, [6, -7, 0.3], e);
      z.Q = mele(z.Q, [1, -5, 0.6], e);
      z.na = lp(z.na, 0.1, e);
    }
    if (P.tends) {
      /* elle voit la barre, elle tend les bras */
      const T = L(...P.tends);
      const e = cl(1.3 - Math.hypot(T[0] - 3, T[1] + 56) / 34, 0, 1);
      z.m1 = mele(z.m1, [cl(T[0] + 2, -4, 16), Math.max(T[1], -63)], e);
      z.m2 = mele(z.m2, [cl(T[0] - 2, -7, 13), Math.max(T[1], -62)], e);
      z.na = lp(z.na, -0.35, e);
    }
  }

  function accroupie(z) {
    const { p, a } = z;
    /* ramper : à quatre pattes, le dos presque plat, la tête levée.
       Une main et le genou opposé avancent ensemble ; ce qui porte reste planté au sol. */
    /* elle ne s'y met que pour avancer : si elle se baisse en s'arrêtant, elle s'accroupit, simplement */
    M.baissee = (M.baissee || 0) + 1 / 60;
    const rampe = a > 0.2 && P.va && M.baissee > 0.3;
    M.rampait = rampe ? 0.25 : Math.max(0, (M.rampait || 0) - 1 / 60);
    const quatre = (M.quatre = M.rampait > 0 || D.plafond(P.x) < 27);
    if (!quatre) {
      z.hy = -14.5;
      z.hx = -3.5;
      z.ln = 0.46;
      z.A = [6, -4, 0];
      z.Q = [-5.5, -5, 0.6];
      z.na = -0.26;
      z.m2 = [z.hx + 9, -10];
      if (!P.lampe) z.m1 = [z.hx + 13, -11];
      /* une main à terre pour se tenir */
      if (P.agrippe > 0.05) {
        const k = ease(P.agrippe);
        z.m2 = mele(z.m2, [13, -1.5], k);
        z.ln = lp(z.ln, 0.8, k);
        z.na -= 0.3 * k;
      }
      epouserLaPente(z, 0.35);
      return;
    }
    const avance = u => {
      u = cycle(u);
      if (u < 0.62) return [lp(1, -1, u / 0.62), 0];
      return [lp(-1, 1, ease((u - 0.62) / 0.38)), Math.sin(((u - 0.62) / 0.38) * Math.PI)];
    };
    const q = cycle(p * 1.15);
    const [g1, l1] = avance(q);
    const [g2, l2] = avance(q + 0.5);
    const am = Math.max(a, 0.18);
    z.hx = -8.5;
    z.hy = -15.2 - (l1 + l2) * 0.35 * a;
    z.ln = 1.33 + (g1 - g2) * 0.02 * a;
    z.na = -0.95;
    /* le genou touche terre, le tibia est couché derrière, le dessus du pied au sol */
    z.A = [z.hx - 10.4 + g2 * 4.2 * am, -3.6 - l2 * 1.4 * a, 2.5 - l2 * 0.25];
    z.Q = [z.hx - 11.4 + g1 * 4.2 * am, -3.6 - l1 * 1.4 * a, 2.55 - l1 * 0.25];
    z.m1 = [z.hx + 17 + g1 * 4.6 * am, -1.6 - l1 * 2.6 * a];
    z.m2 = [z.hx + 16 + g2 * 4.6 * am, -1.6 - l2 * 2.6 * a];
    /* une main prise : elle la tend devant, au ras du sol, et avance sur l'autre */
    if ((P.lampe && P.ceint < 0.5) || P.porte?.manche) z.m1 = [z.hx + 24 + g1 * 1.2 * am, -9 - l1 * 0.8 * a];
    epouserLaPente(z, 1);
  }

  /* près du sol, tout son corps suit la pente : ce qui touche terre touche la vraie terre. k : de combien le dos s'incline avec elle */
  D.epouserLaPente = epouserLaPente;
  function epouserLaPente(z, k) {
    const e = P.pente * P.f;
    const T = Math.tan(cl(e, -1, 1));
    for (const q of [z.A, z.Q, z.m1, z.m2]) if (q) q[1] += q[0] * T;
    z.A[2] += e;
    z.Q[2] += e;
    z.hy += z.hx * T;
    z.ln += e * k;
    z.na -= e * k * 0.6;
  }

  /* pousser, tirer : plus c'est lourd, plus elle se couche dessus */
  function pousser(z) {
    const { p, a, t } = z;
    const o = P.prise ? P.prise.b : P.ph0.b;
    const X = L(P.prise ? o.x + P.prise.x : P.ph0.x, 0)[0];
    const c = P.dur || 0;
    const haut = L(0, o.y - (o.rond ? o.r * 0.7 : o.h / 2))[1] + 2.5;
    const y = v => Math.min(-9, Math.max(haut, v));
    const tire = P.prise && (P.va ? P.va !== P.f : 1);
    const k = (M.kd = lp(M.kd || 0, 1, 0.13));
    const ef = P.eff || 0;
    const [h0, y0, l0] = [z.hx, z.hy, z.ln];
    const p2 = cycle(p);
    if (tire) {
      /* elle s'assoit dans le vide, talons plantés : c'est son poids qui tire */
      const pl = P.va ? 1 : 0.45;
      const w = [0.18, 0.3, 0.44, 0.5][c] * pl;
      const l1 = Math.max(0, Math.sin(p2 * TAU));
      const l2 = Math.max(0, -Math.sin(p2 * TAU));
      const tremble = P.derape ? Math.sin(t * 15) * 0.6 : 0;
      z.ln = -w;
      z.hx = X - 16.8 + Math.sin(w) * 15.3 + tremble * 0.4;
      z.hy = -27 + (c * 2.3 + 1) * pl;
      const gx = z.hx + 7.5 + c * 1.2;
      z.A = [gx + 2 - l2 * 3, -4 - l1 * 2.5 * a, -0.22 * pl];
      z.Q = [gx - 6 + l2 * 3, -4 - l2 * 2.5 * a, -0.18 * pl];
      z.m1 = [X - 0.6, y(-27)];
      z.m2 = [X - 1, y(-21)];
      z.na = -0.05 - [0.18, 0.3, 0.44, 0.5][c] * 0.3;
    } else if (c === 0) {
      z.ln += 0.12;
      z.m1 = [X - 0.6, y(-33)];
    } else if (c === 1) {
      z.ln = 0.36 + Math.sin(p * 2 * TAU) * 0.02;
      z.hx = X - 14;
      z.hy += 3.2;
      z.A[0] -= 5;
      z.Q[0] -= 8;
      z.m1 = [X - 0.7, y(-34)];
      z.m2 = [X - 1, y(-27)];
      z.na = -0.24;
    } else {
      /* l'épaule contre la charge, les jambes loin derrière */
      const u = c === 2 ? Math.max(0, Math.sin(((ef - 0.75) * TAU) / 1.05)) * (ef > 0.75 ? 1 : 0) : 0;
      const tr = Math.sin(t * (c === 3 ? 21 : 13)) * (c === 3 ? 0.55 : 0.3) * Math.min(1, ef * 2);
      const gl = c === 3 ? P.derape : 0;
      z.ln = 0.86 + u * 0.06;
      z.hx = X - 14.5 + u * 1.5 + tr * 0.3;
      z.hy = -20.5 - u * 1.8 + tr * 0.4;
      if (gl) {
        /* les pieds dérapent */
        const f1 = (p2 * 1.6) % 1;
        const f2 = ((p2 + 0.5) * 1.6) % 1;
        z.A = [z.hx - 1 - f1 * 9 * gl, -4 - (f1 < 0.12 ? 2 : 0), 0.25];
        z.Q = [z.hx - 9 - f2 * 8 * gl, -4 - (f2 < 0.12 ? 2 : 0), 0.6];
      } else {
        z.A = [Math.max(z.hx - 3, Math.min(z.hx + 7, z.A[0] - 6)), z.A[1], z.A[2] + 0.15];
        z.Q = [Math.max(z.hx - 15, Math.min(z.hx - 4, z.Q[0] - 13)), z.Q[1], Math.max(0.35, z.Q[2])];
      }
      z.m1 = [X - 0.7, y(-29)];
      z.m2 = [X - 1, y(-22)];
      z.na = -0.4 + tr * 0.02;
    }
    z.hx = lp(h0, z.hx, k);
    z.hy = lp(y0, z.hy, k);
    z.ln = lp(l0, z.ln, k);
    z.prises = k > 0.7 ? 1 : 0;
  }

  /* trop raide : elle s'assoit et se laisse glisser */
  function glisserAssise(z) {
    const { t } = z;
    const k = (M.ks = lp(M.ks || 0, 1, 0.12));
    const e = P.pente * P.f;
    const pente = Math.tan(e);
    z.hx = lp(z.hx, -3, k);
    z.hy = lp(z.hy, -8.5, k);
    z.ln = lp(z.ln, -0.34 + e * 0.8 * 0.5 + Math.sin(t * 17) * 0.02, k);
    z.A = [lp(z.A[0], 15, k), lp(z.A[1], -4 + 15 * pente, k), -0.25 + e];
    z.Q = [lp(z.Q[0], 11, k), lp(z.Q[1], -5 + 11 * pente, k), -0.1 + e];
    z.m1 = [2, lp(-24, -22, k) - Math.abs(Math.sin(t * 9)) * 3];
    z.m2 = [-13, lp(-24, -5 - 13 * pente, k)];
    z.na = 0.1;
  }

  function glisserDebout(z) {
    const { t } = z;
    z.hy += 4;
    z.ln = -0.12;
    z.A = [8, -4, -0.1 + P.pente * P.f];
    z.Q = [-1, -4, P.pente * P.f];
    z.m2 = [-13, -46 + Math.sin(t * 13) * 4];
    if (!P.lampe) z.m1 = [13, -48 + Math.sin(t * 12) * 4];
  }

  /* elle ne fait rien : elle regarde autour d'elle ; mouillée, elle se frotte les bras */
  function attendre(z) {
    const { t } = z;
    const r = (t + D.x0) % 9;
    if (P.mouille > 0.35 && P.im < 0.05 && r > 5 && r < 7.2) {
      z.m1 = [4, -20 + Math.sin(t * 8) * 1.5];
      z.m2 = [1, -18 - Math.sin(t * 8) * 1.5];
      z.ln = 0.3;
      z.na = 0.35;
    } else z.na = lp(Math.sin(t * 0.7) * 0.06 + (r > 3 && r < 4.5 ? -0.22 : 0), -0.46, P.leve);
  }

  /* ═══ CE QU'ELLE FAIT EN PLUS ═══ chaque retouche ne connaît que la pose qu'on lui donne */

  /* une côte glissante : le corps couché le long de la pente ; mains et pieds se posent à tour de rôle */
  function ramperEnCote(z) {
    if (P.rampe <= 0.02 || !auSol()) return;
    const k = P.rampe;
    const e = Math.max(0.1, -P.pente * P.f);
    const T = Math.tan(e);
    const y = x => -T * x;
    const u = P.rp || 0;
    const avance = w => {
      w = cycle(w);
      if (w < 0.38) return [lp(-1, 1, ease(w / 0.38)), Math.sin((w / 0.38) * Math.PI)];
      return [lp(1, -1, (w - 0.38) / 0.62), 0];
    };
    const [g1, l1] = avance(u);
    const [g2, l2] = avance(u + 0.5);
    z.hx = lp(z.hx, -5, k);
    z.hy = lp(z.hy, y(-5) - 15.5 - Math.abs(g1) * 0.6, k);
    z.ln = lp(z.ln, 1.571 - e - 0.12 + (g1 - g2) * 0.03, k);
    z.na = lp(z.na, -0.62, k);
    z.m1 = mele(z.m1 || [z.hx + 8, z.hy], [17 + g1 * 5, y(17 + g1 * 5) - 1.2 - l1 * 4], k);
    z.m2 = mele(z.m2 || [z.hx + 6, z.hy], [15.5 + g2 * 5, y(15.5 + g2 * 5) - 1.2 - l2 * 4], k);
    z.A = mele(z.A, [-11 + g2 * 5, y(-11 + g2 * 5) - 4 - l2 * 3.5, 0.5 - e], k);
    z.Q = mele(z.Q, [-16 + g1 * 5, y(-16 + g1 * 5) - 4 - l1 * 3.5, 0.75 - e], k);
    if (k > 0.5) z.prises = 1;
  }

  /* debout sur un vrai terrain : raide, instable, une marche, une blessure */
  function suivreLeTerrain(z) {
    if (!auSol() || P.bas || P.pousse > 0 || P.prise || P.arme || P.lance) return;
    const marche = P.monte && !P.sol.b && m.marche(P.x, P.y);
    if (marche) return prendreLesMarches(z, marche);
    const { p, a, t } = z;
    const e = -P.pente * P.f;
    /* ça monte fort : une main au sol */
    const g = (M.gr = lp(M.gr || 0, e > 0.5 && a > 0.4 && P.rampe < 0.1 ? 1 : 0, 0.1));
    if (g > 0.03) {
      const X = P.x + P.f * (z.hx + 17) * EO;
      const h = m.sonde(X, P.y - 24, X, P.y + 4);
      if (h) {
        const T = L(h.x, h.y);
        z.ln += 0.3 * g;
        z.hy += 2 * g;
        const but = [T[0] + Math.sin(p * TAU) * 3, T[1] - 1 - Math.max(0, Math.cos(p * TAU)) * 3];
        z.m2 = mele([z.hx + 9, z.hy + 2], but, g);
      }
    }
    /* ça descend : les talons devant et le buste en arrière */
    if (e < -0.18 && a > 0.3) {
      const k = cl((-e - 0.18) * 2.2, 0, 1) * a;
      z.ln -= 0.16 * k;
      z.hy += 1.8 * k;
      z.hx -= 1.5 * k;
      if (z.A[0] > 0) z.A[2] -= 0.22 * k;
      if (z.Q[0] > 0) z.Q[2] -= 0.22 * k;
    }
    garderLEquilibre(z, t);
    if (P.esc) {
      /* une marche : la main sur le genou */
      const k = (M.kc = lp(M.kc || 0, 1, 0.2));
      z.ln += 0.24 * k;
      const genou = ik(z.hx, z.hy, z.A[0], z.A[1], CUISSE, TIBIA, -1);
      z.m2 = [lp(z.hx, genou[0] - 0.5, k), lp(z.hy + 4, genou[1] - 2, k)];
    } else M.kc = 0;
    if (P.mal > 0 && !P.porte && !P.am) {
      const k = ease(cl(P.mal / 0.4, 0, 1));
      z.ln += 0.12 * k;
      z.m2 = [lp(z.hx - 3, z.hx + Math.sin(z.ln) * 13 + 2.5, k), lp(z.hy + 3, z.hy - Math.cos(z.ln) * 13, k)];
      z.na += 0.16 * k;
    }
    if (P.demi > 0) z.hy += Math.sin(P.demi * Math.PI) * 1.2;
  }

  /* ce qui la porte bouge ou penche : les bras en balancier. Ce qui glisse entre des rails reste de niveau : elle s'y tient droite. */
  function garderLEquilibre(z, t) {
    const q = P.sol.b;
    const bouge = () => Math.abs(D.penche(q)) > 0.07 || Math.abs(q.B.getAngularVelocity()) > 0.3;
    const k = (M.inst = lp(M.inst || 0, q && !q.rails && (q.sub || q.bascule || (!q.fixe && bouge())) ? 1 : 0, 0.08));
    if (k <= 0.03 || P.porte) return;
    const pousse = q ? q.B.getAngularVelocity() * P.f * 6 + D.penche(q) * P.f * 14 : 0;
    const w = cl(pousse, -9, 9) + Math.sin(t * 2.7) * 1.5;
    if (!P.lampe) z.m1 = z.m1 || mele([z.hx + 6, z.hy + 3], [z.hx + 15, z.hy - 19 + w], k);
    z.m2 = z.m2 || mele([z.hx - 6, z.hy + 3], [z.hx - 15, z.hy - 18 - w], k);
    z.ln += cl(-D.penche(q) * P.f * 0.35, -0.2, 0.2) * k;
  }

  /* un mur : la main à plat dessus */
  function toucherLeMur(z) {
    M.appui = lp(M.appui || 0, P.mur != null && auSol() && !P.geste ? 1 : 0, 0.13);
    if (M.appui <= 0.03) return;
    if (P.mur != null) M.murx = P.mur;
    const k = M.appui;
    z.m2 = mele(z.m2 || [-4, -24], [L(M.murx, 0)[0] - 0.8, -41 + Math.sin(z.t * 2) * 0.4], k);
    z.ln += k * 0.07;
    z.na -= k * 0.06;
  }

  /* ce qui pend ou flotte sur son chemin : elle l'écarte de la main et passe */
  function ecarter(z) {
    let q = null;
    if (auSol() && !P.bas && !P.geste && !P.porte && !P.prise)
      q = m.corps.find(
        o => o.mou && o !== P.sol.b && Math.abs(o.x - P.x) < D.flanc(o) + 8 && o.y > P.y - 36 && o.y - D.dessus(o) < P.y - 12,
      );
    M.ecarte = lp(M.ecarte || 0, q ? 1 : 0, 0.14);
    if (q) {
      /* la main suit l'objet, du côté où elle le touche, à portée de bras */
      const X = cl(L(q.x, 0)[0], -13, 13);
      M.surLui = [X - Math.sign(X) * 1.5, cl(L(0, q.y)[1], -46, -24)];
    }
    if (M.ecarte < 0.03 || !M.surLui) return;
    z.m2 = mele(z.m2 || bras(z, -1, z.p), M.surLui, M.ecarte);
  }

  function leverLaLampe(z) {
    /* au sec, au-dessus de l'eau */
    if (z.gue && P.lampe && !z.m1) {
      z.m1 = [10, lp(-34, -56, z.gue)];
      z.m2 = z.m2 || [-8, lp(-30, -46, z.gue)];
    }
    /* entre deux murs d'eau qu'elle écarte */
    if (P.bulle > 0.02 && P.lampe && P.mode === 'libre' && !P.geste) z.m1 = mele(z.m1 || [8, -24], [12, -47], P.bulle);
    /* accroupie au bord de l'eau, elle se penche et l'y plonge */
    if (P.baigne > 0 && P.lampe && !P.geste) {
      const k = ease(P.baigne);
      const [x, y] = L(P.bain[0], P.bain[1] - 6);
      z.ln += 0.95 * k;
      z.hx += 3 * k;
      z.na += 0.2 * k;
      z.m1 = mele(z.m1 || [12, -14], [x, y], k);
    }
    /* elle appelle */
    M.leve = lp(M.leve || 0, P.appelle ? 1 : 0, 0.14);
    if (M.leve > 0.02 && !P.geste) {
      z.m1 = mele(z.m1 || [8, -24], [7, -65], M.leve);
      z.na -= M.leve * 0.32;
    }
  }

  /* ce qu'elle porte la penche de l'autre côté */
  function porter(z) {
    if (!P.porte) return;
    const { p, a } = z;
    if (!P.geste) {
      const C = PORTER[P.classe];
      /* ce qu'elle porte suit son corps : elle se baisse, sa main descend avec elle */
      const bo = z.c4 * 0.7 * a + z.hy + 27;
      if (P.porte.manche) {
        /* debout : bas le long de la hanche ; ou levé devant elle, quand il éclaire. À quatre pattes, sa main est déjà tendue. */
        const k = (M.manche = lp(M.manche || 0, P.porte.leve || 0, 0.1));
        if (!P.bas || !M.quatre)
          z.m1 = mele([7.5 + Math.sin(p * TAU) * 2.4 * a, -25 + bo], [13 + Math.sin(p * TAU) * 0.8 * a, -37 + bo * 0.6], k);
      } else if (P.classe === 'lourd') {
        z.ln -= 0.17;
        z.hx -= 2.5;
        z.hy += 1.5;
        z.m1 = [C.u[0], C.u[1] + bo];
        z.m2 = [C.w[0], C.w[1] + bo];
        z.na += 0.1;
      } else if (P.classe === 'moyen') {
        z.ln -= 0.05;
        z.hx -= 0.8;
        z.m1 = [C.u[0] + Math.sin(p * TAU) * 2 * a, C.u[1] + bo];
      } else z.m1 = [C.u[0] + Math.sin(p * TAU) * 3 * a, C.u[1] + bo];
    }
    if ((P.vers || 0) <= 0.02) return;
    const k = ease(P.vers);
    z.m1 = mele(z.m1 || auCote(z, 1), [17, -31], k);
    z.m2 = mele(z.m2 || auCote(z, -1), [14, -25], k);
    z.ln -= 0.06 * k;
  }

  /* armer, lancer : le corps d'abord, la main en dernier */
  function lancer(z) {
    if (P.arme && P.arme.t > 0.14 && !P.porte?.creux) {
      const l = LANCERS[P.classe];
      const Z = l.arme;
      const e = ease((P.arme.t - 0.14) / 0.3);
      const k = P.arme.k;
      const vi = P.vh || 0;
      const tremble = Math.sin(z.t * 19) * 0.35 * k;
      [z.hx, z.hy] = mele([z.hx, z.hy], [Z.h[0] - k * 1.5, Z.h[1] + k * 1.5], e);
      z.ln = lp(z.ln, Z.l - k * 0.07 * (l.deux ? -1 : 1) - vi * 0.1, e);
      z.na = lp(z.na, Z.n - vi * 0.18, e);
      z.A = mele(z.A, Z.A, e);
      z.Q = mele(z.Q, Z.Q, e);
      z.m1 = mele(z.m1 || auCote(z, 1), [Z.u[0] - k * 1.2, Z.u[1] + tremble], e);
      z.m2 = mele(z.m2 || auCote(z, -1), [Z.w[0] + k, Z.w[1] - vi * 6], e);
    }
    if (P.lance) {
      const { G, av, t } = P.lance;
      const D0 = G.arme;
      const depart = {
        ...D0,
        h: av[0] != null ? [av[0], av[1]] : D0.h,
        l: av[2],
        n: av[3],
        A: av[4],
        Q: av[5],
        u: av[6],
        w: av[7],
      };
      const K = suite([depart, ...G.cles], t);
      [z.hx, z.hy] = K.h;
      z.ln = K.l;
      z.na = K.n;
      z.A = K.A;
      z.Q = K.Q;
      z.m1 = K.u;
      z.m2 = K.w;
    }
  }

  /* elle tire : le corps en arrière, un pied loin devant ; une main va chercher la corde, l'autre la ramène à sa hanche */
  function haler(z) {
    const { t, u } = P.hale;
    const k = ease(Math.min(1, (t - 0.24) / 0.3));
    const v = cycle(u / 2);
    const main = q => {
      const w = cycle(q);
      const x = w < 0.5 ? lp(1, 0, ease(w * 2)) : lp(0, 1, ease(w * 2 - 1));
      return [lp(5, 17.5, x), lp(-23, -27, x) - (w < 0.5 ? 0 : Math.sin((w - 0.5) * TAU) * 3)];
    };
    const effort = Math.sin(cycle(u) * Math.PI);
    z.m1 = mele(z.m1 || [5, -23], main(v), k);
    z.m2 = mele(z.m2 || [5, -23], main(v + 0.5), k);
    z.ln = lp(z.ln, -0.26 - 0.08 * effort, k);
    z.hx = lp(z.hx, -3.4 - effort, k);
    z.hy = lp(z.hy, -23.4 + effort * 0.8, k);
    z.A = [lp(z.A[0], 8.4, k), -4, lp(z.A[2], -0.18, k)];
    z.Q = [lp(z.Q[0], -5.6, k), -4, 0];
    z.na = lp(z.na, 0.16, k);
  }
  /* la main cède devant la pente ou le mur, et tient le bout d'une corde */
  function tenir(z) {
    if (P.lampe && (P.lev > 0.2 || Math.abs(P.lx || 0) > 0.2) && P.ceint < 0.5 && P.mode === 'libre' && !P.geste) {
      const b0 = z.m1 || bras(z, 1, z.p + 0.5);
      z.m1 = [b0[0] - (P.lx || 0) / EO, b0[1] - P.lev / EO];
    }
    if (!P.bout) return;
    if (P.hale?.t > 0.24) return haler(z);
    const ici = L(P.x + P.f * 9, P.y - 15);
    if (!z.m1 && !P.lampe) z.m1 = ici;
    else if (!z.m2) z.m2 = ici;
  }

  /* ── les gestes ── e : 0 au repos, 1 au plus fort du geste · c : ce qu'elle vise · k : où elle en est ── */
  const GESTE = {
    ramasse(z, e, c, g) {
      if (!c) return;
      const b = P.bas ? 0.12 : 1;
      z.hy += e * 11 * b;
      z.hx -= e * 3.5 * b;
      z.ln += e * (P.bas ? 0.4 : 0.78);
      const vers = (main, y) => mele(main, [c[0], Math.min(-2, y)], e);
      if (P.lampe && g.ok) z.m2 = vers(P.bas ? z.m2 : [-3, -20], c[1]);
      else z.m1 = vers((P.bas && z.m1) || [8, -22], c[1] + (P.lampe ? -9 : 0));
      if (!P.bas) z.Q = [lp(z.Q[0], -8, e), -4 - e * 1, e * 0.55];
      z.na += e * 0.15;
    },
    leve(z, e, c) {
      if (!c) return;
      z.m1 = [lp(10, c[0], e), lp(-26, c[1] + (P.lampe ? -1 : 0), e)];
      if (c[1] < -52) {
        z.hy -= e * 2.5;
        z.A[2] = z.Q[2] = e * 0.35;
      }
      z.ln += e * 0.06;
      z.na -= e * 0.32;
    },
    noue(z, e, c, g) {
      if (!c) return;
      const w = Math.sin(g.t * 17) * 2;
      z.hy += e * cl((c[1] + 34) * 0.32, 0, 12);
      z.ln += e * cl((c[1] + 44) * 0.02, 0, 0.8);
      z.m1 = [c[0] + w, c[1] - 1];
      z.m2 = [c[0] - w, c[1] + 1];
      z.na += e * 0.15;
    },
    /* sa main libre tient une pièce qui bouge, et la suit. Trop loin, elle se penche, juste ce qu'il faut. */
    tient(z, _, c, g) {
      const i = P.lampe && P.ceint < 0.5 ? 1 : 0;
      const e = ease(g.t / D.SAISIT) * (1 - ease((g.t - (g.lache ?? 99)) / D.LACHE));
      const S = buste(z, i ? -1.2 : 1.2, 15.3);
      const loin = Math.hypot(c[0] - S[0], c[1] - S[1]) - 17;
      g.de ??= M.mm ? M.mm[i].slice(0, 2) : [4, -24];
      z.ln += e * cl(loin / 15, 0, 0.42);
      z.hx += e * cl(loin * 0.25, 0, 3);
      z.hy += e * cl((c[1] + 21) * 0.5, 0, 9);
      z.na -= e * 0.12;
      z[i ? 'm2' : 'm1'] = mele(g.lache ? [4, -24] : g.de, c, e);
    },
    pousse(z, e, c) {
      if (!c) return;
      z.m1 = [lp(8, c[0], e), lp(-30, c[1], e)];
      z.ln += e * 0.1;
    },
    sac(z, e, c) {
      z.m2 = [lp(-4, -13, e), lp(-24, -44, e)];
      z.na -= e * 0.25;
      if (!c) return;
      z.m2 = [lp(-4, c[0], e), lp(-24, Math.min(-3, c[1]), e)];
      z.hy += e * 8;
      z.ln += e * 0.5;
    },
    depose(z, e) {
      const lourd = P.classe === 'lourd';
      const r = (P.rp || 6) / EO;
      z.hy += e * (lourd ? 12 : 11);
      z.hx -= e * 3.5;
      z.ln += e * (lourd ? 0.62 : 0.78);
      z.na -= e * 0.1;
      z.Q = [lp(z.Q[0], -8, e), -4 - e, e * 0.5];
      z.m1 = [lp(lourd ? 17 : 7, lourd ? 19 : 12, e), lp(-27, lourd ? -r * 0.9 : -r * 1.5, e)];
      if (lourd) z.m2 = [lp(6, 11, e), lp(-25, -r * 0.7, e)];
    },
    /* le dos droit, les genoux pliés : elle prend, puis pousse sur les jambes */
    souleve(z, _, c, g) {
      if (!c) return;
      const k = g.t / g.d;
      const e = ease(cl(k / 0.36, 0, 1)) * (1 - ease((k - 0.55) / 0.42));
      const b = P.bas ? 0.1 : 1;
      z.hy += e * 12.5 * b;
      z.hx -= e * 4 * b;
      z.ln += e * 0.52 * (P.bas ? 0.5 : 1);
      z.na -= e * 0.25 * b;
      const v = ease((k - 0.5) / 0.45);
      const va = ease(k / 0.34);
      const x = Math.min(18, c[0]);
      z.m1 = mele([lp(9, x + 3.5, va), lp(-26, c[1] + 2, va)], PORTER.lourd.u, v);
      z.m2 = mele([lp(0, x - 6, va), lp(-26, c[1] + 3, va)], PORTER.lourd.w, v);
    },
  };
  function faireLeGeste(z) {
    const g = P.geste;
    if (!g) return;
    const e = ease(cl(Math.sin(cl(g.t / g.d, 0, 1) * Math.PI) * 1.5, 0, 1));
    const ou = typeof g.cible === 'function' ? g.cible() : g.cible;
    let c = ou ? L(...ou) : null;
    if (c && g.outil && P.porte === g.outil) {
      /* c'est le bout de l'outil qui touche : la main reste en deçà, de sa longueur */
      const [dx, dy] = [c[0] - 2, c[1] + 40];
      const l = ((0.5 + PRISE) * g.outil.w) / EO / (Math.hypot(dx, dy) || 1);
      c = [c[0] - dx * l, c[1] - dy * l];
    }
    GESTE[g.nom]?.(z, e, c, g);
  }

  /* le bassin ne suit pas chaque caillou : les genoux amortissent */
  function amortirLesPas(z) {
    if (auSol() && !P.lance && !P.arme) {
      const T = P.y + z.hy * EO;
      const v = (M.hv = lp(M.hv || 0, Math.tan(cl(P.pente, -1.2, 1.2)) * P.vx, 0.25));
      if (M.hY == null) M.hY = M.hW ?? T;
      if (Math.abs(T - M.hY) > 16) M.hY = T;
      M.hY += v / 60;
      M.hY += (T - M.hY) * 0.3;
      const e = cl((M.hY - T) / EO, z.tendue ? 0 : -2.2, 9);
      M.hY = T + e * EO;
      z.hy += e;
    } else M.hY = null;
    M.hW = P.y + z.hy * EO;
  }

  /* un geste visible : la main passe à la ceinture pour y pendre la lanterne, ou l'y reprendre */
  function passerALaCeinture(z) {
    if (!P.lampe || !auSol() || !(P.ceint > 0 && P.ceint < 1)) return;
    const k = ease(1 - Math.abs(P.ceint * 2 - 1));
    z.m1 = mele(z.m1 || bras(z, 1, z.p + 0.5), [z.hx - 3.5, z.hy - 2], k);
    z.ceinture = 1;
  }

  /* une main libre ne s'arrête pas net : elle dépasse un peu, puis revient. Et le coude ne se bloque jamais. */
  function assouplir(z) {
    const f = 1 / 60;
    const mains = [z.m1, z.m2];
    M.mm ??= [
      [...z.m1, 0, 0],
      [...z.m2, 0, 0],
    ];
    for (const i of [0, 1]) {
      const q = M.mm[i];
      const b = mains[i];
      if (z.prises || (!i && z.ceinture) || P.lance || P.geste) {
        q[2] = ((b[0] - q[0]) / f) * 0.2;
        q[3] = ((b[1] - q[1]) / f) * 0.2;
        q[0] = b[0];
        q[1] = b[1];
      } else
        for (const j of [0, 1]) {
          q[2 + j] += ((b[j] - q[j]) * 520 - q[2 + j] * 29) * f;
          q[j] += q[2 + j] * f;
        }
      const S0 = buste(z, (i ? -1 : 1) * (1.2 + z.ro * 0.9), 15.3);
      const dx = q[0] - S0[0];
      const dy = q[1] - S0[1];
      const l = Math.hypot(dx, dy);
      const long = z.prises ? 18.9 : 18.1;
      mains[i] = l > long ? [S0[0] + (dx / l) * long, S0[1] + (dy / l) * long] : [q[0], q[1]];
    }
    [z.m1, z.m2] = mains;
  }

  /* ═══ UNE IMAGE ═══ */
  const RETOUCHES = [
    ramperEnCote,
    suivreLeTerrain,
    toucherLeMur,
    ecarter,
    leverLaLampe,
    porter,
    lancer,
    tenir,
    faireLeGeste,
    amortirLesPas,
    passerALaCeinture,
  ];

  P.poseCorps = () => {
    const z = pasDeMarche();
    if (auSol()) poserLesPieds(z);
    else M.e1 = M.e2 = 0;
    if (auSol() && !P.bas) plier(z);
    passerAGue(z);
    D.mouvement().pose?.(z);
    for (const f of RETOUCHES) f(z);
    if (!(P.pousse > 0 || P.prise)) M.kd = lp(M.kd || 0, 0, 0.2);
    if (!P.glisse) M.ks = 0;
    z.m1 ||= bras(z, 1, z.p + 0.5);
    z.m2 ||= bras(z, -1, z.p);
    assouplir(z);
    P.Z = D.fondre(z);
    situerLesMains();
    fairePendreLeCire();
  };

  /* la main qui tient la lanterne, et la ceinture où elle pend, dans le monde */
  function situerLesMains() {
    const Z = P.Z;
    const c = Math.cos(Z[8]);
    const n = Math.sin(Z[8]);
    const f = azimut(P);
    const ct = Math.cos(f);
    /* z : sur le côté. Quand elle marche vers nous ou vers le fond, sa main est à son flanc, pas devant elle. */
    const monde = (x, y, z = 0) => {
      const X = x * ct - z * Math.sin(f) - Z[9];
      const Y = y - Z[10];
      return [P.x + P.f * (X * c - Y * n + Z[9]) * EO, P.y + (X * n + Y * c + Z[10]) * EO];
    };
    P.main = monde(Z[6][0], Z[6][1], P.large ? FLANC : 0);
    P.hanche = monde(Z[0] - 3.5, Z[1] - 2);
  }

  /* les pans du ciré suivent avec retard */
  function fairePendreLeCire() {
    const but = -P.vx * P.f * 0.055 - P.vy * 0.03 + P.brise * P.f * 0.55 + (P.plane ? -9 : 0);
    P.panv += ((but - P.pan) * 70 - P.panv * 7) / 60;
    P.pan = cl(P.pan + P.panv / 60, -13, 13);
  }
}
