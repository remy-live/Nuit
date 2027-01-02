/* ═════════════ CE QU'ELLE SENT AUTOUR D'ELLE ═════════════
   Le sol sous un pied, un plafond, un rebord, une échelle, une corde : elle regarde, elle ne change rien. */
function Appuis(D) {
  const { m, P } = D;
  /* ce qui l'arrête. Une petite pierre, la lanterne : elle passe à côté, elles ne ferment pas un passage */
  const plein = q => !q.fantome && !q.lampe && !q.menu;
  const CORPS = 12; // l'épaisseur qu'elle prend, pendue contre une paroi

  /* le dessus de ce qui est là, cherché de haut en bas. Un départ dans l'épaisseur d'un mur ne compte pas :
     on y prendrait le joint entre deux pierres pour une marche. */
  const dessusDe = (x, y0, y1, sauf) =>
    m.corps.some(q => q.fixe && plein(q) && m.contient(q, x, y0)) ? null : m.sonde(x, y0, x, y1, sauf);

  /* sous un point : la hauteur du sol, et ce qui la fait */
  const sousPied = (x, y, haut = 11, bas = 9) => {
    const h = dessusDe(x, y - haut, y + bas);
    return h?.b?.mou && !D.porteBien(h.b) ? dessusDe(x, y - haut, y + bas, h.b) : h;
  };

  /* ce qu'un pied trouve sous lui : dans un escalier, une marche, à plat */
  D.sousLeTalon = (x, y) => {
    const q = !P.sol?.b && m.marche(x, y);
    return q ? { x, y: q.y, nx: 0, ny: -1 } : sousPied(x, y, 13, 12);
  };

  /* une chose qui bouge et qui la porterait : un radeau, une caisse. La roche n'en est pas une. */
  D.porteurSous = (x, y, haut, bas) => {
    const h = sousPied(x, y, haut, bas);
    return h?.b && !h.b.fixe ? h : null;
  };
  /* elle descend en se tenant, et quelque chose arrive sous ses bottes : elle s'y pose. Vrai si c'est fait. */
  D.seRecevoir = sauf => {
    const h = D.porteurSous(P.x, P.y, 14, 1);
    if (!h || h.b === sauf) return false;
    D.solide(1);
    D.changer('libre');
    D.poser(P.x, h.y - 0.2, 0, 0);
    P.vit = 0;
    return true;
  };

  /* si elle lâche ici, elle se reçoit sur ses jambes : sous ses bottes, assez près, le roc ou une chose qui ne bouge pas. Une barque qui tombe ne la recevrait pas. */
  const SANS_MAL = 90;
  D.recue = () => {
    const sol = m.sonde(P.x, P.y - 12, P.x, P.y + SANS_MAL);
    return !!sol && !(sol.b && !sol.b.fixe && sol.b.B.isAwake());
  };

  /* la hauteur libre au-dessus d'elle, en x */
  const plafond = x => {
    /* derrière un mur, il n'y a pas de plafond */
    if (m.dist(x, P.y - 8) < 1 || (x !== P.x && m.sonde(P.x, P.y - 9, x, P.y - 9))) return 99;
    const h = m.sonde(x, P.y - 7, x, P.y - 34);
    /* ce qui flotte ou pend à une corde s'écarte quand elle passe : ce n'est pas un plafond */
    if (h?.b?.mou) return 99;
    /* une roue contre son épaule non plus */
    return h && !(h.b?.rond && Math.abs(h.b.x - P.x) > h.b.r * 0.7) ? P.y - h.y : 99;
  };

  /* le chemin des mains, de sa poitrine à un bord : tout droit en l'air, puis devant. On n'attrape rien à travers la pierre,
     ni le dessus d'une planche quand on est dessous. */
  const voieLibre = (x, y, b) => {
    const enHaut = m.sonde(P.x, P.y - 20, P.x, y);
    const devant = m.sonde(P.x, y, x, y);
    return (!enHaut || enHaut.b?.mou) && (!devant || devant.b?.mou || (b && devant.b === b));
  };

  /* un rebord devant elle : rocher, caisse, bateau, tout ce qui a un dessus. Un tonneau, non : il roule. */
  const rebord = (d, hmax = 50, hmin = 9) => {
    /* une paroi penchée l'éloigne de son bord : si elle est contre, elle tend le bras plus loin */
    const w = hmax > 40 && m.sonde(P.x, P.y - 12, P.x + d * 13, P.y - 12);
    const penchee = w && !w.b && Math.abs(w.nx) > 0.75 && w.ny < -0.05;
    for (const dx of penchee ? [6, 9, 12.5, 15, 19, 23, 27, 31, 35] : [6, 9, 12.5, 15]) {
      const X = P.x + d * dx;
      const Y0 = P.y - hmax - 3;
      if (m.dist(X, Y0) < 1 || m.corps.some(q => plein(q) && m.contient(q, X, Y0))) continue;
      const h = m.sonde(X, Y0, X, P.y - hmin);
      if (!h || h.ny > -0.75 || h.b?.rond) continue;
      const X2 = X + d * 4;
      if (m.dist(X2, h.y - 12) < 3) continue;
      if (m.corps.some(q => plein(q) && q !== h.b && m.contient(q, X2, h.y - 14))) continue;
      if (h.b?.mou || !voieLibre(X, h.y - 4, h.b)) continue;
      return { x: X, y: h.y, b: h.b, h: P.y - h.y, d };
    }
    return null;
  };

  /* le coin exact du rebord : on revient vers elle jusqu'à ce que le dessus s'arrête */
  const coin = r => {
    let x = r.x;
    for (let k = 0; k < 34; k++) {
      const X = x - r.d * 0.5;
      const h = m.sonde(X, r.y - 5, X, r.y + 3);
      if (!h || Math.abs(h.y - r.y) > 2.5 || h.b !== r.b) break;
      x = X;
    }
    return x;
  };

  /* de quel angle la paroi s'écarte sous ce bord : 0 si elle est droite, ou en surplomb */
  const fruit = ({ x, y, d, b }) => {
    let a = 0;
    if (!b)
      for (const v of [10, 20, 30, 38]) {
        let u = 0;
        while (u < 40 && m.dist(x - d * u, y + v) < 0.5) u += 1;
        a = Math.max(a, Math.atan2(u - 1.5, v));
      }
    return a < 0.08 ? 0 : Math.min(a, 0.8);
  };

  /* un rebord devient une prise : si l'objet bouge, la prise bouge avec lui */
  const prise = r => {
    if (r.coin) {
      r.penche ??= fruit(r);
      return r;
    }
    const e = { ...r, x: coin(r), u: 0, v: 0, coin: 1 };
    e.penche = fruit(e);
    const q = e.b;
    if (q) {
      const dx = e.x - q.x;
      const dy = e.y - q.y;
      e.u = dx * q.c + dy * q.s;
      e.v = -dx * q.s + dy * q.c;
    }
    return e;
  };
  const lieu = e => (e.b ? m.monter(e.b, e.u, e.v) : [e.x, e.y]);

  /* le bord d'où descendre : le sol s'arrête à deux pas, et la paroi tombe droit */
  const aPic = () => {
    const s = P.sol;
    const porte = x => {
      const h = m.sonde(x, P.y - 5, x, P.y + 4);
      return h && h.ny <= -0.75 && Math.abs(h.y - P.y) <= 3 && h.b === s.b;
    };
    for (const d of [P.f, -P.f]) {
      /* on part de derrière elle : au ras du vide, le milieu de son corps a déjà passé le bord */
      let x = P.x - d * 5;
      while (!porte(x) && (x - P.x) * d < 0) x += d * 0.5;
      if (!porte(x)) continue;
      while (porte(x + d * 0.5) && (x - P.x) * d < 12) x += d * 0.5;
      if ((x - P.x) * d >= 12) continue;
      const y = s.b ? s.y : P.y;
      const fond = m.sonde(x + d * 5, y - 2, x + d * 5, y + 60);
      if ((fond && fond.y - y < 22) || m.dist(x + d * 3, y + 14) < 1 || (m.dist(x + d * 3, y + 34) < 1 && !fond)) continue;
      if (m.sonde(x + d * 1.5, y + 12, x - d * 2.5, y + 12) == null) continue;
      /* il lui faut la place de son corps : dans une fente, elle ne passe pas */
      if ([12, 26].some(v => (!fond || v < fond.y - y - 3) && m.sonde(x + d * 1.5, y + v, x + d * CORPS, y + v))) continue;
      return { x, y, b: s.b, d: -d, vide: fond ? fond.y - y : 99 };
    }
    return null;
  };

  /* ce qui la porte. Trois sondes sous ses bottes ; la plus haute gagne. */
  const solDessous = coller => {
    if (P.air > 0) {
      P.sol = null;
      return;
    }
    const d = P.va;
    const H = [];
    let r = null;
    for (const o of [-3, 0, 3]) {
      const h = sousPied(P.x + o, P.y, 10, coller && P.sol ? 6.5 : 3);
      if (!h || h.ny >= -0.35 || (h.b && !h.b.fixe && h.y - P.y > 3.2)) continue;
      H.push([o, h]);
      if (!r || h.y < r.y - 0.01) r = h;
    }
    if (r && d) {
      /* au creux d'une pente, son talon touche encore la descente : c'est le sol devant elle qui dit où aller */
      const montee = h => (d * h.nx) / h.ny;
      let q = null;
      for (const [o, h] of H) if (o * d >= 0 && montee(h) > montee(q || r) + 0.05) q = h;
      if (q) r = { ...r, nx: q.nx, ny: q.ny };
    } else if (r) {
      /* immobile : c'est ce qu'elle a sous elle qui compte */
      const h = H.find(h => h[0] === 0);
      if (h) r = { ...r, nx: h[1].nx, ny: h[1].ny };
    }
    /* on ne prend pas appui sur ce qui vole ou tombe */
    const q = r?.b;
    if (q && !q.fixe && !q.sub && !q.bete && q.masse < 4 && Math.abs(q.B.getLinearVelocity().y) > 2.6) r = null;
    P.sol = r;
  };

  /* ── les cordes ── k : où, entre deux nœuds ── */
  const entre = (c, k) => {
    const i = cl(k | 0, 0, c.x.length - 2);
    return [i, cl(k - i, 0, 1)];
  };
  const point = (c, k) => {
    const [i, u] = entre(c, k);
    return [c.x, c.y, c.vx, c.vy].map(a => lp(a[i], a[i + 1], u));
  };
  const charger = (c, k, q) => {
    const [i, u] = entre(c, k);
    c.charge[i] += q * (1 - u);
    c.charge[i + 1] += q * u;
    return [i, u];
  };
  /* tendue et presque à plat : on peut y marcher, ou s'y pendre et avancer */
  const tendue = (c, k) => {
    const i = cl((k - 2) | 0, 0, c.x.length - 1);
    const j = cl((k + 2) | 0, 0, c.x.length - 1);
    const dx = c.x[j] - c.x[i];
    const dy = c.y[j] - c.y[i];
    return Math.hypot(dx, dy) > (j - i) * c.l * 0.93 && Math.abs(dy) < Math.abs(dx) * 0.75 && c.ten > 12;
  };
  /* un fil où marcher est tendu au-dessus du vide ; couché sur le rocher, ce n'est qu'une corde par terre */
  const filSous = (dx = 0) =>
    m.pres(P.x + dx, P.y, 8, (c, k) => !c.fil && tendue(c, k) && !(P.bout && P.bout.c === c) && m.dist(c.x[k], c.y[k] + 5) > 2);
  /* la corde ou l'échelle qu'elle vient de lâcher ne la reprend pas tout de suite */
  const vientDeLacher = c => c === P.lc && P.t < P.lcT;
  const oublierCorde = (c, s) => {
    P.lc = c;
    P.lcT = P.t + s;
  };

  /* ── les échelles : droites, ou couchées au-dessus du vide ── */
  /* haut : elle la prend dans ses mains, donc il faut un barreau à leur hauteur. Sinon, celle qui part à ses pieds : sous elle, ou au bord tout proche. */
  const echelleIci = haut =>
    (m.sc.echelles || []).find(e => {
      const dx = Math.abs(P.x - e.x);
      if (vientDeLacher(e)) return false;
      if (haut) return dx < 13 && P.y > Math.min(e.y0 + AU_BORD - 4, e.y1 - 3) && P.y < e.y1 + 7;
      return e.face ? dx < 13 && Math.abs(P.y - e.y0) < 4 : dx < 22 && Math.abs(P.y - e.y0) < 11;
    }) ?? null;
  /* celle que ses mains levées touchent, même si ses pieds sont encore dessous */
  const echelleEnMain = () =>
    (m.sc.echelles || []).find(e => !vientDeLacher(e) && Math.abs(P.x - e.x) < 13 && P.y - 31 > e.y0 && P.y - 31 < e.y1 + 10) ??
    null;
  const barreIci = () => {
    const h = P.y - 32;
    const h0 = P.hm ?? h;
    for (const b of m.sc.barres || [])
      if (P.x > b.x0 - 7 && P.x < b.x1 + 7 && (Math.abs(h - b.y) < 8 || (h - b.y) * (h0 - b.y) < 0)) return b;
    return null;
  };

  /* là où elle est, « haut » ou « bas » la mettrait sur une échelle */
  P.echelles = () => (P.mode === 'libre' && P.sol ? { u: !!echelleIci(1), d: !!echelleIci(0) } : {});
  P.point = point;
  Object.assign(D, { dessusDe, sousPied, plafond, rebord, coin, prise, lieu, aPic, solDessous, point, charger, tendue, filSous });
  Object.assign(D, { vientDeLacher, oublierCorde, echelleIci, echelleEnMain, barreIci });
}
