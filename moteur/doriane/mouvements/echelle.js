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
    /* haut : depuis quand on a appuyé ; d : de quel côté on appuyait déjà */
    D.changer('echelle', { e, u: 0, l: 0, haut: 0, d: P.va });
    m.sons.push('tissu');
  };
  /* où est son corps, quand elle y grimpe : de dos si on la voit de face, sinon à une longueur de bras */
  const devant = (e, f) => (e.face ? e.x : e.x - f * 6.3);
  /* le bord où l'échelle arrive */
  /* de combien elle pend sous l'échelle : 0, un pied sur le dernier barreau ; 1, au bout de ses bras */
  const pend = e => cl((P.y - e.y1 + 4) / (PENDUE + 4), 0, 1);
  const bord = (e, s) => ({ x: e.x + s * 9, y: e.y0, b: null, h: 12, d: s });
  /* du bord, elle ne descend que si ses jambes ont la place de passer */
  D.passeParLEchelle = e => !D.porteurSous(devant(e, e.s || Math.sign(P.x - e.x) || P.f), e.y0, 14, AU_BORD + 8);
  /* de là-haut : dos au vide, un genou, un pied qui cherche le barreau. C'est monter, à l'envers. */
  D.descendreEchelle = e => {
    const s = e.s || Math.sign(P.x - e.x) || P.f;
    const r = bord(e, s);
    D.hisser({ ...r, coin: 1, vide: 1e3 }, 'pend', -1);
    P.etat.echelle = e;
    P.etat.x0 = devant(e, s) - r.x;
  };

  /* rien ne la gêne de ce côté : elle peut s'y pencher, et y sauter */
  const degage = d => m.dist(P.x + d * 16, P.y - 22) > 7;
  const lacher = () => {
    D.oublierCorde(P.etat.e, 0.45);
    D.detacher(0, 0);
  };
  /* elle pousse sur le barreau, et part de côté */
  const sauter = d => {
    D.oublierCorde(P.etat.e, 0.45);
    D.quitter();
    D.changer('libre');
    D.tourner(d);
    D.bondir(d * 98, -SAUT.rien * 0.9);
  };

  return {
    ceinture: 1,
    accroche: 1,
    prises: 1,
    action: () => ({ nom: 'lâcher l’échelle', signe: 'lacher', discret: 1, x: P.x, y: P.y - 30, fais: lacher }),
    pas({ I, d, dt }) {
      const q = P.etat;
      const { e } = q;
      const v = (I.u ? 1 : 0) - (I.d ? 1 : 0);
      const k = pend(e);
      q.k = k;
      const dy = v > 0 ? -44 : v < 0 ? lp(62, 26, k) : 0;
      q.u += (Math.abs(dy) * dt) / (RG * 2);
      /* elle tient bon : sa hauteur est la sienne, son poids ne la fait pas glisser */
      let Y = (q.y ?? P.y) + dy * dt;
      /* attrapée tout en haut : elle glisse jusqu'à ce que ses mains tiennent le dernier barreau */
      if (v <= 0 && Y < e.y0 + AU_BORD) Y = Math.min(e.y0 + AU_BORD, Y + 110 * dt);
      q.y = Y;
      /* jusqu'où elle peut descendre : le sol, s'il est à portée de ses pieds ; sinon, le bout de ses bras */
      const sol = m.sonde(P.x, e.y1 - 14, P.x, e.y1 + PENDUE + 2);
      const bas = sol ? sol.y : e.y1 + PENDUE;
      /* suspendue, elle balance un peu */
      q.bv = ((q.bv || 0) - (q.bal || 0) * 22 * dt) * (1 - 1.3 * dt) + (Math.abs(dy) * k * dt * (q.u % 1 < 0.5 ? 1 : -1)) / 9;
      q.bal = (q.bal || 0) + q.bv * dt;
      /* une échelle vue de face : elle y grimpe de dos */
      const X = lp(P.x, lp(devant(e, P.f), e.x - (e.face ? 0 : P.f * 1.6), ease(k)), 0.25);
      /* une échelle vivante peut se dérober : trop courte, elle ne la tient plus */
      if (e.y1 - e.y0 < 20) {
        lacher();
        return;
      }
      if (Y <= e.y0 + AU_BORD && v > 0) {
        /* pas encore dressée jusqu'au bord, elle ne mène nulle part : elle s'y tient, et monte avec elle */
        if (e.mene === false) q.y = Y = e.y0 + AU_BORD;
        else {
          D.hisser(bord(e, e.s || P.f), 'pend');
          return;
        }
      }
      if (v <= 0 && D.seRecevoir()) return;
      if (Y >= bas - 0.5 && v < 0) {
        q.y = bas;
        if (sol) {
          D.solide(1);
          D.poser(X, bas - 0.2);
          D.changer('libre');
          return;
        }
        /* le vide : elle attrape une corde qui pend là. Sinon, elle continue si elle peut se recevoir sur ses jambes ; de plus haut, elle s'arrête au dernier barreau, et lâcher, c'est redemander à descendre. */
        if (D.prendreCordeVolante()) return;
        if (P.dn || D.recue()) {
          lacher();
          return;
        }
      }
      /* une direction et « haut », dans cet ordre ou presque ensemble : elle saute */
      q.haut = I.up ? 0 : q.haut + dt;
      const veut = d && (I.up || (q.haut < 0.15 && d !== q.d));
      q.d = d;
      if (veut && degage(d)) {
        sauter(d);
        return;
      }
      /* une direction seule : s'il y a un sol de ce côté, elle y descend ; sinon elle se penche vers le vide, prête à sauter */
      q.l = d && !v ? q.l + dt : 0;
      q.pen = lp(q.pen || 0, q.l && degage(d) ? d : 0, 0.16);
      if (q.l > 0.28 && degage(d) && m.sonde(P.x + d * 13, P.y - 12, P.x + d * 13, P.y + 9)) {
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
      /* penchée du côté où elle veut sauter : une main et un pied tiennent, le reste est déjà dehors */
      const c = (P.etat.pen || 0) * P.f;
      const o = Math.abs(c);
      if (o > 0.02) {
        z.hx += c * 6.5;
        z.hy += o * 1.5;
        z.ln += c * 0.34;
        z.m2 = mele(z.m2, [c * 19, -45], o);
        z.Q = mele(z.Q, [c * 10, -11, c < 0 ? 0.5 : -0.1], o);
      }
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

/* ── À L'ÉCHELLE COUCHÉE ── suspendue sous les barreaux. Une main lâche, passe devant l'autre et reprend deux barreaux plus loin ; le corps suit, et balance dessous ── */
const SOUS_LA_BARRE = 36.5;
const BOUT = 3; // où est le premier barreau
const UNE_MAIN = 0.52; // le temps qu'elle met à passer devant l'autre

MOUVEMENTS.barre = D => {
  const { m, P } = D;
  /* le barreau le plus proche */
  const barreau = (b, x) => {
    const n = Math.ceil((b.x1 - b.x0 - BOUT) / RG) - 1;
    return b.x0 + BOUT + cl(Math.round((x - b.x0 - BOUT) / RG), 0, n) * RG;
  };

  D.prendreBarre = b => {
    const X = cl(P.x, b.x0 + 3, b.x1 - 3);
    const q = {
      b,
      mains: [barreau(b, X - 3), barreau(b, X + 3.5)], // où elles tiennent
      va: null, // celle qui passe devant : { i, de, vers, t }
      cote: 1, // d'une main à l'autre, elle penche d'un côté puis de l'autre
      pen: 0,
      v: 0,
      X,
      bal: 0, // le balancement, sa vitesse
      bv: cl(P.vx / 34, -2.6, 2.6),
      ex: P.x - X, // d'où elle arrive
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

  /* la main de derrière part ; au dernier barreau, elle rejoint l'autre. Faux s'il n'y a plus rien devant. */
  const avancer = (q, d) => {
    const i = (q.mains[0] - q.mains[1]) * d < 0 ? 0 : 1;
    const vers = barreau(q.b, q.mains[1 - i] + d * RG * 2);
    if ((vers - q.mains[i]) * d < 1) return false;
    q.va = { i, de: q.mains[i], vers, t: 0 };
    q.cote = -q.cote;
    return true;
  };
  const enVol = ({ de, vers, t }) => lp(de, vers, ease(cl(t, 0, 1)));

  return {
    ceinture: 1,
    accroche: 1,
    prises: 1,
    action: () => ({
      nom: 'lâcher la barre',
      signe: 'lacher',
      discret: 1,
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
      if (d && P.mt > 0.2 && !q.va) {
        P.f = d;
        q.bout = !avancer(q, d);
      }
      if (q.va && (q.va.t += dt / UNE_MAIN) >= 1) {
        q.mains[q.va.i] = q.va.vers;
        q.va = null;
      }
      /* le corps pend au milieu de ses deux mains */
      const M = q.mains.map((x, i) => (q.va?.i === i ? enVol(q.va) : x));
      const v0 = q.v;
      const milieu = (M[0] + M[1]) / 2;
      q.v = lp(q.v, cl((milieu - q.X) * 9, -60, 60), 0.16);
      q.X += q.v * dt;
      q.ex *= 0.86;
      /* le poids tombe au bout des bras, comme sur un ressort, puis se calme */
      q.vy += (-q.ey * 150 - q.vy * 15 + (q.ey < -1 ? GRAV * 0.6 : 0)) * dt;
      q.ey += q.vy * dt;
      const X = q.X + q.ex;
      /* un pendule : son élan le retarde, puis le ramène */
      q.bv += (-q.bal * 11 - q.bv * 1.7) * dt - (q.v - v0) * 0.012;
      q.bal = cl(q.bal + q.bv * dt, -0.8, 0.8);
      q.jv += ((q.bal - q.jb) * 32 - q.jv * 6) * dt;
      q.jb += q.jv * dt;
      q.pen = lp(q.pen, q.va ? q.cote : 0, 0.05);
      if (I.up || (I.u && q.bout)) {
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
      /* au dernier barreau, continuer, c'est prendre son élan et se laisser partir devant ; bas : elle lâche */
      q.fin = q.bout && d ? (q.fin || 0) + dt : 0;
      if (q.fin) q.bv += d * (q.fin < 0.18 ? -5 : 13) * dt;
      if (q.fin > 0.45) {
        D.detacher(d * 95, -30, -d);
        return;
      }
      if (I.d && P.mt > 0.25) {
        D.detacher(q.v + q.bv * 24, 0, -q.bv);
        return;
      }
      D.poser(X, b.y + SOUS_LA_BARRE + q.ey, 0, 0);
    },
    /* les mains tiennent leur barreau, quoi que fasse le corps */
    pose(z) {
      const q = P.etat;
      const mh = -(SOUS_LA_BARRE + q.ey) / EO - 1;
      const ex = (-q.ex * P.f) / EO;
      z.rot = -q.bal * P.f;
      z.ox = ex;
      z.oy = mh;
      const main = i => {
        const vol = q.va?.i === i;
        const x = vol ? enVol(q.va) : q.mains[i];
        const leve = vol ? Math.sin(cl(q.va.t, 0, 1) * Math.PI) : 0;
        /* en passant, elle descend d'abord un peu du barreau, puis remonte le chercher */
        return [((x - q.X) * P.f) / EO + ex, mh + leve * 5];
      };
      [z.m1, z.m2] = P.f > 0 ? [main(1), main(0)] : [main(0), main(1)];
      z.hx = q.pen * 0.8;
      z.hy = -25;
      z.ln = 0.02 + cl(-q.ey * 0.012, -0.1, 0.3);
      /* les jambes pendent : elles suivent avec du retard, l'une un peu devant l'autre */
      const jb = (q.bal - q.jb) * -P.f * 20 + q.bv * P.f * 1.2 + q.pen * 1.6;
      const plie = cl(-q.ey * 0.5, 0, 9);
      z.A = [3.4 + jb, -3 - plie - Math.abs(jb) * 0.2, 0.6];
      z.Q = [-2 + jb * 0.75, -4 - plie * 0.7, 0.75];
      z.na = -0.16 - cl(-q.ey * 0.02, 0, 0.3);
    },
  };
};
