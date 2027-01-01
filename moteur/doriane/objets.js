/* ═════════════ CE QU'ELLE A DANS LES MAINS ═════════════
   La lanterne, un objet porté, ce qu'elle lance ou verse, ce qu'elle tire, le bout d'une corde. */
/* d'un manche, sa main tient le bas : le milieu est à cette part de sa longueur */
const PRISE = 0.36;
const SAUT = { leger: 134, moyen: 118, lourd: 88, rien: 140 };

function Objets(D) {
  const { m, P } = D;
  const lampe = m.lampe;
  const filtre = (o, maskBits) => o.F.setFilterData({ groupIndex: 0, categoryBits: 2, maskBits });
  const TOUT = 0xffff;
  const SAUF_ELLE = 0xffff & ~4;

  /* ── la place de ce qu'elle lâche ── là où sa main le tient s'il y tient. Sinon plus près d'elle, plus haut, ou dans son dos :
     jamais dans la pierre, ni de l'autre côté d'un mur. */
  const dur = b => !b || b.B.getType() !== 'dynamic';
  D.place = (o, x, y) => {
    const a = o.rond ? o.r : (o.w * Math.abs(o.c) + o.h * Math.abs(o.s)) / 2;
    const b = o.rond ? o.r : (o.w * Math.abs(o.s) + o.h * Math.abs(o.c)) / 2;
    const bords = [-1, 0, 1].flatMap(u => [-1, 0, 1].map(v => [u * a, v * b]));
    const libre = (X, Y) => {
      const h = m.sonde(P.x, P.y - 17, X, Y);
      if (h && dur(h.b)) return false;
      return bords.every(([u, v]) => {
        const [i, j] = [X + u, Y + v];
        return m.dist(i, j) > 0 && !m.corps.some(q => q !== o && !q.fantome && !q.lampe && dur(q) && m.contient(q, i, j));
      });
    };
    const loin = x - P.x;
    const dos = -(Math.sign(loin) || P.f) * (a + 5);
    for (let k = 0; k <= 12; k++)
      for (const haut of [0, 3, 6, 10, 15]) {
        const X = P.x + lp(loin, dos, k / 12);
        if (libre(X, y - haut)) return [X, y - haut];
      }
    return [P.x, P.y - 17];
  };

  /* ── un geste ── il dure d secondes, et son effet arrive au bon moment. Commencé accroupie, il se finit accroupie ── */
  D.geste = (nom, d, quand, cible, fait) => {
    P.geste = { nom, d, quand, cible, fait, t: 0, bas: P.bas, outil: P.porte?.manche ? P.porte : null };
  };
  /* ce qui est à terre : debout, elle se baisse d'abord ; le geste fini, elle se relève */
  const SE_BAISSER = 0.24;
  const SAISIT = (D.SAISIT = 0.28),
    LACHE = (D.LACHE = 0.26);
  D.gesteATerre = (...geste) => {
    D.geste(...geste);
    if (P.bas) return;
    P.geste.bas = 1;
    P.geste.t = -SE_BAISSER;
  };
  /* une manœuvre : elle pose la main sur une pièce, qui se met alors à bouger ; la main la suit, et ne la lâche qu'au bout.
     ou() : où est la prise, à l'instant ; fait : ce qui la met en route ; fini(dt) : elle est arrivée */
  D.manoeuvre = (ou, fait, fini) => {
    D.geste('tient', 2.6, SAISIT / 2.6, ou, fait);
    P.geste.fini = fini;
  };
  D.avancerGeste = dt => {
    const g = P.geste;
    if (!g) return;
    g.t += dt;
    if (!g.ok && g.t > g.d * g.quand) {
      g.ok = 1;
      g.fait();
    } else if (g.ok && g.fini && !g.lache && (g.fini(dt) || g.t > g.d - LACHE)) {
      g.lache = g.t;
      g.d = g.t + LACHE;
      g.cible = g.cible();
    }
    if (g.t > g.d) P.geste = null;
  };

  /* ── la lanterne : dans la main, ou un objet comme un autre ── */
  D.prendreLampe = P.prendreLampe = () => {
    for (const c of m.cordes)
      c.att.forEach((a, k) => {
        if (a?.b === lampe) c.att[k] = null;
      });
    lampe.croc = null;
    lampe.tenue = 1;
    lampe.fantome = 1;
    P.lampe = 1;
    m.pose(lampe, ...(P.main || [P.x, P.y - 14]), true);
    filtre(lampe, 0);
  };
  D.rendreLampe = P.rendreLampe = (x, y, vx = 0, vy = 0, fixe) => {
    lampe.tenue = 0;
    lampe.fantome = 0;
    P.lampe = 0;
    filtre(lampe, SAUF_ELLE);
    if (fixe) m.pose(lampe, x, y, true);
    else m.pose(lampe, ...D.place(lampe, x, y), false);
    if (!fixe) lampe.B.setLinearVelocity(V2(vx * S, vy * S));
  };

  /* ── ce qu'elle tire ── une articulation souple entre elle et l'objet, à la hauteur de ses mains ; dans l'eau, elles sont plus haut ── */
  D.saisir = (h, mains = 14) => {
    const q = h.b;
    const joint = new planck.DistanceJoint(
      { collideConnected: true, frequencyHz: 8, dampingRatio: 0.9 },
      D.B,
      q.B,
      V2(P.x * S, (P.y - mains) * S),
      V2(h.x * S, (P.y - mains) * S),
    );
    P.prise = { b: q, J: m.monde.createJoint(joint), x: h.x - q.x, y: P.y - mains - q.y, ecart: q.x - P.x, mains };
  };
  /* ce qu'elle tire tombe, se renverse ou lui échappe : elle ouvre la main plutôt que de partir avec */
  D.tenirPrise = () => {
    const p = P.prise;
    if (!p) return;
    const parti = Math.hypot(P.x + p.ecart - p.b.x, P.y - p.mains - p.y - p.b.y) > 11;
    if (parti || p.b.fantome || !m.corps.includes(p.b) || (!P.sol && P.airT > 0.12 && P.mode !== 'nage')) D.lacherPrise();
  };
  D.lacherPrise = P.lacherPrise = () => {
    if (!P.prise) return;
    m.monde.destroyJoint(P.prise.J);
    P.prise = null;
  };

  /* ── un objet porté ── tant qu'elle le tient, il ne cogne rien ── */
  P.partis = [];
  D.porter = o => {
    P.porte = o;
    P.pris = [o.x, o.y];
    P.kp = 0;
    P.manche = null;
    o.fantome = 1;
    o.porteur = D.b; // une corde qui le retient la retient, elle
    o.B.setType('static');
    filtre(o, 0);
  };
  D.lacherObjet = P.lacherObjet = (vx, vy) => {
    const q = P.porte;
    if (!q) return;
    P.porte = null;
    q.fantome = 0;
    q.porteur = null;
    m.pose(q, ...D.place(q, q.x, q.y), true, q.a);
    /* elle ne se cogne pas à ce qu'elle vient de lâcher */
    filtre(q, SAUF_ELLE);
    q.libreA = P.t + 0.35;
    P.partis.push(q);
    q.B.setType('dynamic');
    q.B.setLinearVelocity(V2(vx * S, vy * S));
    q.B.setAwake(true);
  };
  /* elle redevient solide là où un objet la recouvre déjà : ils se séparent d'abord, au lieu de se cogner */
  D.degager = () => {
    for (const q of m.corps) {
      if (q.fixe || q.fantome || q.lampe || q.bete || q.menu || P.partis.includes(q) || !m.contient(q, P.x, P.y - 13, 3))
        continue;
      filtre(q, SAUF_ELLE);
      q.libreA = P.t + 0.1;
      P.partis.push(q);
    }
  };
  /* ce qui est parti redevient solide pour elle dès qu'il s'est éloigné */
  D.separer = () => {
    for (const o of [...P.partis]) {
      /* passée par-dessus, elle peut y poser le pied */
      const dessus = P.y < o.y - (o.ly ?? o.h / 2) + 1.5;
      const colle = !dessus && Math.abs(o.x - P.x) < o.R + 4 && Math.abs(o.y - P.y + 15) < o.R + 15;
      if (m.corps.includes(o) && (P.t <= o.libreA || colle)) continue;
      if (!o.fantome && !o.menu) filtre(o, TOUT);
      P.partis.splice(P.partis.indexOf(o), 1);
    }
  };
  const BREF = 0.24; // un coup bref sur la touche, ou une touche qu'on garde
  /* le bout de corde qu'elle a dans la main. Si on coupe la corde, c'est le morceau qu'elle tient qu'elle garde. */
  D.tenirBout = () => {
    if (!P.bout) return;
    const { a } = P.bout;
    const c = m.cordes.find(q => q.att.includes(a));
    P.bout = c ? { ...P.bout, c, k: c.att[0] === a ? 'debut' : 'fin' } : null;
  };
  D.lacherCorde = () => {
    if (!P.bout) return;
    const { c, a, ramene } = P.bout;
    /* ce qu'elle avait ramené retombe à ses pieds, et repart avec la corde */
    for (let l = ramene || 0; l > 0; l -= 3) m.haler(c, Math.min(3, l));
    c.dl = 0;
    c.att[c.att.indexOf(a)] = null;
    P.bout = null;
  };

  /* ── tirer sur la corde ── tant qu'on garde la touche : campée sur ses jambes, une main puis l'autre. Trop lourd au bout, elle s'arc-boute et rien ne vient. En l'air, elle lâche. ── */
  const BRASSEE = 15; // ce qu'elle ramène, en pixels par seconde, si rien ne résiste
  const TRACTION = 420; // en newtons
  D.avancerHaler = ({ I, dt }) => {
    const h = P.hale;
    if (!h) return;
    const { bout } = P;
    if (!bout || P.mode !== 'libre' || bout.k !== 'debut') {
      P.hale = null;
      return;
    }
    if (!P.sol && P.airT > 0.1) {
      P.hale = null;
      D.lacherCorde();
      return;
    }
    h.t += dt;
    if (!I.a) {
      P.hale = null;
      bout.c.dl = 0;
      if (h.t < BREF) D.lacherCorde();
      return;
    }
    if (h.t < BREF) return;
    const { c } = bout;
    D.tourner(Math.sign(c.x[Math.min(6, c.x.length - 1)] - P.x) || P.f);
    h.F = lp(h.F || 0, (c.T[0] * S * 16) / dt / dt, 0.2);
    const avant = Math.floor(h.u);
    h.u += dt * 1.9;
    if (Math.floor(h.u) !== avant) m.sons.push('tissu');
    const force = cl(1.25 - h.F / TRACTION, 0, 1);
    bout.ramene -= m.haler(c, -BRASSEE * 1.6 * Math.sin((h.u % 1) * Math.PI) ** 0.7 * force * dt);
  };
  D.libererMains = () => {
    D.lacherPrise();
    P.geste = P.arme = P.lance = null;
    if (P.porte) D.lacherObjet(0, 0);
  };

  /* ── lancer ou verser ── elle arme tant qu'on tient action, et relâche avec la touche. Un coup bref : elle pose. ── */
  const deposer = d => D.geste('depose', d, 0.62, null, () => D.lacherObjet(0, 0));

  D.avancerLancer = ({ I, d, dt }) => {
    const creux = P.porte?.creux;
    P.vers = lp(P.vers || 0, creux && P.arme && P.arme.t > BREF ? 1 : 0, 0.07);
    if (creux) {
      P.classe = P.porte.masse > 1.1 ? 'lourd' : 'moyen';
      if (P.arme) {
        P.arme.t += dt;
        P.arme.k = 0;
        if (!I.a) {
          const bref = P.arme.t < BREF;
          P.arme = null;
          if (bref) deposer(0.6);
        }
      }
    } else if (P.arme) {
      const a = P.arme;
      if (!P.porte || P.mode !== 'libre') P.arme = null;
      else {
        a.t += dt;
        a.k = cl((a.t - BREF) / 1.15, 0, 1);
        if (d) P.f = d;
        P.vh = lp(P.vh || 0, (I.u ? 1 : 0) - (I.d ? 1 : 0), 0.2);
        if (!I.a) {
          P.arme = null;
          if (a.t < BREF) deposer(P.classe === 'lourd' ? 0.7 : 0.5);
          else
            P.lance = {
              t: 0,
              k: a.k,
              G: LANCERS[P.classe],
              av: P.Z && P.Z.map(q => (Array.isArray(q) ? [...q] : q)),
              vise: P.vh,
            };
        }
      }
    }
    const l = P.lance;
    if (!l) return;
    /* le bras accélère ; une fois l'objet parti, le corps se rattrape à son rythme */
    const [lent, vif] = l.G.duree;
    const D0 = lp(lent, vif, l.k) / l.G.lache;
    l.t += l.parti ? (dt / l.G.suite) * 0.62 : (dt / D0) * lp(0.55, 1.5, cl(l.t / l.G.lache, 0, 1));
    if (l.t > 1.88 || P.mode !== 'libre' || (!P.sol && P.airT > 0.15)) {
      if (!l.parti && P.porte) D.lacherObjet(P.vx, P.vy);
      P.lance = null;
    }
  };

  /* ── après le calcul du monde : ce qu'elle tient suit sa main ── */
  D.suivreMains = () => {
    ceinturer();
    if (P.lampe) tenirLampe();
    if (P.porte) tenirObjet();
    else P.po1 = null;
  };

  /* la lanterne passe à la ceinture dès que les deux mains sont prises. Le temps de la décrocher ou de l'accrocher, pas plus. */
  function ceinturer() {
    const auSol = P.mode === 'libre' && P.sol;
    const prises =
      D.mouvement().ceinture ||
      P.rampe > 0.2 ||
      P.porte ||
      P.arme ||
      P.lance ||
      P.hale?.t > BREF ||
      P.prise ||
      (P.pousse > 0 && P.dur > 0) ||
      (P.geste && /souleve|depose/.test(P.geste.nom)) ||
      (!P.sol && (P.tends || P.lache > 0.15));
    P.ceint = cl((P.ceint || 0) + (prises ? 1 : -1) / 60 / (auSol ? 0.3 : 0.13), 0, 1);
  }

  /* accroupie au bord de l'eau, ce qu'elle tient à bout de bras y trempe : le seau se remplit, la lanterne s'éteint. Rend où, et le niveau de l'eau quand rien ne la soulève. */
  function eauAPortee() {
    if (!P.bas || !P.sol || P.mode !== 'libre') return null;
    const x = P.x + P.f * 13;
    const n = m.lit(x, P.y - 4);
    return n != null && n - P.y < 26 && n > P.y - 14 ? { x, n } : null;
  }

  /* la lanterne, elle la plonge d'un geste lent : se baisser au bord de l'eau ne suffit pas, il faut y rester. C'est son bras qui descend (postures.js) ; ici, on dit où, et jusqu'où la lanterne peut suivre. */
  function plonger(sol) {
    const eau = P.ceint < 0.5 && !P.geste ? eauAPortee() : null;
    /* l'eau doit être à portée de son bras, et assez profonde pour que la lanterne y entre */
    const ok = eau && eau.n - P.y < 8 && m.dist(eau.x, eau.n + 2) > 1;
    P.baigne = cl((P.baigne || 0) + (ok ? 1 / 36 : -1 / 14), 0, 1);
    if (ok) P.bain = [eau.x, eau.n + 5];
    return P.baigne > 0 ? lp(sol, Math.max(sol, P.bain[1]), P.baigne) : sol;
  }

  function tenirLampe() {
    const auSol = P.mode === 'libre' && P.sol;
    /* tant que la main n'a pas atteint la ceinture, la lanterne reste dans la main ; ensuite elle y pend, et la main s'en va */
    const cc = auSol ? (P.ceint >= 0.5 ? 1 : 0) : P.ceint;
    const h = cc > 0.01 ? mele(P.main, P.hanche, cc) : P.main;
    P.lo = lp(P.lo ?? 6, 6, 0.2);
    let Y = h[1] + P.lo;
    if (auSol) {
      /* elle ne traverse pas la pente : la main la lève. Sous un plafond bas, on cherche le sol depuis dessous, et elle n'y monte pas. */
      const pf = m.dist(h[0], P.y - 8) > 1 ? m.sonde(h[0], P.y - 8, h[0], P.y - 36) : null;
      const z = m.sonde(h[0], Math.max(P.y - 26, pf ? pf.y + 1.5 : -1e9), h[0], P.y + 3);
      const g = plonger(Math.min(P.y, z && !z.b ? z.y : 1e9) - 5.4);
      P.lev = cl((P.lev || 0) + cl(Y - g, -1.5, 1.5) * 0.35, 0, 14);
      Y = Math.min(Y, g);
      if (pf) Y = Math.min(Math.max(Y, pf.y + 8.5), Math.max(g, pf.y + 6.5));
    }
    /* un mur devant : la main recule, elle ne rentre pas dedans */
    let X = h[0];
    const sg = Math.sign(X - P.x) || P.f;
    const yy = Math.min(Y, P.y - 4);
    const mur = y => (m.dist(P.x, y) > 0.5 ? m.sonde(P.x, y, X + sg * 4.5, y) : null);
    const W = [mur(yy), mur(yy - 5)].filter(q => q && (!q.b || q.b.fixe) && Math.abs(q.nx) > 0.7).map(q => Math.abs(q.x - P.x));
    const r = W.length ? Math.max(0, Math.abs(X - P.x) - Math.max(0, Math.min(...W) - 4.5)) : 0;
    P.lx = lp(P.lx || 0, r * sg * P.f, 0.3);
    X -= r * sg;
    m.pose(lampe, X, Y, true);
  }

  function tenirObjet() {
    const q = P.porte;
    const Z = P.Z;
    const ct = Math.cos(azimut(P));
    const monde = ([x, y]) => [P.x + P.f * x * ct * EO, P.y + y * EO];
    const u = monde(Z[6]);
    const w = monde(Z[7]);
    P.rp = q.rond ? q.r : q.h / 2;
    let X;
    let Y;
    let A = q.a;
    if (P.classe === 'lourd') {
      X = (u[0] + w[0]) / 2;
      Y = (u[1] + w[1]) / 2 - q.h * 0.28;
      A = lp(A, Math.atan2((u[1] - w[1]) * P.f, Math.abs(u[0] - w[0]) + 4) * 0.6 * (P.lance ? 1 : 0.3), 0.2);
    } else {
      /* au bout de l'avant-bras, dans son prolongement */
      const dx = Z[6][0] - (Z[0] + Math.sin(Z[2]) * 15.3);
      const dy = Z[6][1] - (Z[1] - Math.cos(Z[2]) * 15.3);
      const l = Math.hypot(dx, dy) || 1;
      const r = P.classe === 'moyen' ? q.r * 0.8 || q.w * 0.4 : 1;
      X = u[0] + ((P.f * dx) / l) * r;
      Y = u[1] + (dy / l) * r;
    }
    if (q.manche) {
      /* un bâton se tient d'une main, par un bout, la pointe devant. Levé (une torche), il se dresse ; accroupie, il baisse la pointe ; pendant un geste, il vise ce qu'elle touche. */
      const g = P.geste?.outil && P.geste.cible;
      const repos = P.bas ? [0.28, -0.85] : [-0.3, -1.12];
      const but = g ? Math.atan2(g[1] - u[1], Math.abs(g[0] - u[0]) + 1) : lp(...repos, q.leve || 0);
      P.manche = P.manche == null ? (Math.abs(Math.sin(q.a)) < 0.9 ? 0 : -1.2) : lp(P.manche, but, 0.16);
      A = P.f * ct > 0 ? P.manche : Math.PI - P.manche;
      X = u[0] + Math.cos(A) * Math.abs(ct) * q.w * PRISE;
      Y = u[1] + Math.sin(A) * q.w * PRISE;
    }
    if (q.creux) {
      /* tenu par l'anse, il pend droit ; versé, il bascule vers l'avant. Accroupie au bord de l'eau, elle le trempe. */
      A = lp(0, P.f * 2.15, ease(P.vers || 0));
      Y += q.h * 0.55 * (1 - (P.vers || 0));
      const eau = eauAPortee();
      if (eau) {
        P.trempe = lp(P.trempe || 0, 1, 0.1);
        X = lp(X, eau.x, P.trempe);
        Y = lp(Y, eau.n + q.h * 0.5 + 2.5, P.trempe);
      } else P.trempe = 0;
      if (!(P.trempe > 0.05) && P.sol) Y = Math.min(Y, P.y - q.h / 2 - 0.6);
    }
    /* il vient à sa main sans sauter */
    P.kp = Math.min(1, (P.kp ?? 1) + 1 / 9);
    if (P.kp < 1 && P.pris) {
      X = lp(P.pris[0], X, P.kp);
      Y = lp(P.pris[1], Y, P.kp);
    }
    const o = P.po1 || [X, Y];
    P.vm = lp(P.vm || 0, Math.hypot((X - o[0]) * 60, (Y - o[1]) * 60), 0.5);
    P.po1 = [X, Y];
    m.pose(q, X, Y, true, A);
    /* quand elle ouvre la main, il part avec la vitesse que la main avait vraiment */
    const l = P.lance;
    if (!l || l.parti || l.t < l.G.lache) return;
    l.parti = 1;
    /* le même bras : une petite pierre file, une grosse tombe à ses pieds */
    const v = P.vm * cl(1.35 - 0.16 * q.masse, 0.6, 1.25);
    const al = lp(0.6, l.vise > 0 ? 1.05 : 0.06, Math.min(1, Math.abs(l.vise)));
    D.lacherObjet(P.f * Math.cos(al) * v + P.vx * 0.6, -Math.sin(al) * v);
    P.po1 = null;
    m.sons.push('tissu');
    if (l.G.deux) P.recul = 0.35;
  }
}
