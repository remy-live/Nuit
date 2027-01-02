/* ── À PIED ── debout, accroupie, en l'air. Ses pieds cherchent le vrai sol ; sa force est celle que ce sol lui permet ;
   elle pèse sur ce qui la porte.
   Une image au sol se lit de haut en bas : atterrir, lire le terrain, l'effort, l'allure, l'appui, la marche d'escalier, les ordres. ── */
MOUVEMENTS.libre = D => {
  const { m, P, B, b } = D;

  /* ce que ses jambes peuvent donner à un objet, quand le sol tient sous ses pieds */
  const FORCE = 260;
  /* le bord le plus haut qu'elle attrape : son saut, plus ses bras tendus. Un peu plus d'une fois et demie sa taille. */
  const PORTEE = 66;
  /* et le trou le plus bas où elle rampe */
  const A_QUATRE_PATTES = 15;

  /* commun à la marche et au moment où elle se relève */
  D.marcher = c => {
    const { dt } = c;
    if (P.im > 0.68 && !P.sol?.b?.mou) {
      D.mettreALEau();
      m.sons.push('plouf');
      D.nager(c);
      return;
    }
    P.marche = Math.max(0, (P.marche || 0) - dt);
    P.lestonneau = Math.max(0, (P.lestonneau || 0) - dt);
    D.solDessous(1);
    if (P.sol) auSol(c);
    else enLAir(c);
  };

  /* elle part vers le haut */
  const bondir = (vx, vy) => {
    D.aller(vx, vy);
    P.saute = 1;
    /* c'est l'élan qui fait la longueur : en l'air, elle ne va guère plus vite qu'en quittant le sol */
    P.portee = lp(60, 98, cl(Math.abs(vx) / 98, 0, 1));
    P.air = 0.18;
    P.airT = 0.001;
    m.sons.push('saut');
  };
  D.bondir = bondir;
  const detente = () => SAUT[P.porte ? P.classe : 'rien'];

  /* ce que la main levée peut prendre : une échelle (en sautant, son dernier barreau), une barre, une corde. d : où elle va ; l'échelle qu'elle laisse derrière elle n'est pas ce qu'elle veut. */
  D.attraper = P.attraper = (d = 0) => {
    const e = D.echelleIci(1) ?? (P.sol ? null : D.echelleEnMain());
    if (e && (e.x - P.x) * d > -2) {
      D.monterEchelle(e);
      return true;
    }
    const q = D.barreIci();
    if (q) {
      D.prendreBarre(q);
      return true;
    }
    return D.prendreCordeVolante();
  };

  /* lâcher prise : elle part d'où elle est, penchée comme elle l'est, avec la vitesse qu'elle a, puis elle se redresse en l'air */
  D.detacher = (vx, vy, om = 0) => {
    const [r, ox, oy] = P.Z ? P.Z.slice(8) : [0, 0, 0];
    const c = Math.cos(r);
    const n = Math.sin(r);
    const X = -ox;
    const Y = -28 - oy;
    const dx = (X * c - Y * n + ox) * P.f * EO;
    const dy = (X * n + Y * c + oy + 28) * EO;
    D.quitter();
    D.solide(1);
    let { x, y } = P;
    if (m.dist(x + dx, y + dy - 13) > 4 && m.dist(x + dx, y + dy - 2) > 1) {
      x += dx;
      y += dy;
    }
    D.changer('libre');
    D.poser(x, y, vx, vy);
    P.tourne = r;
    P.tv = om * P.f;
    P.lache = 0.5;
    P.saute = 1;
    P.ysol = null;
    P.air = 0.14;
    P.airT = 0.07;
    P.vmax = 0;
    P.sol = null;
  };

  /* ═══ EN L'AIR ═══ */

  function enLAir(c) {
    const { d, dt, libre } = c;
    const avant = P.airT || 0;
    P.nxa = P.pl = null;
    if (libre && d && P.vy > -20 && !P.prise) poserLePied(d);
    P.airT = avant + dt;
    P.vmax = Math.max(P.vmax || 0, P.vy);
    P.air = Math.max(0, P.air - dt);
    if (libre && piloterEnLAir(c)) return;
    P.pente *= 0.9;
  }

  /* un rebord juste sous le pied : elle y pose le pied sans s'arrêter */
  function poserLePied(d) {
    const X = P.x + d * 8;
    const e = D.dessusDe(X, P.y - 13, P.y + 2);
    if (!e || e.b?.mou || e.ny >= -0.6 || P.y - e.y <= -1 || P.y - e.y >= 13) return;
    if (m.sonde(X, P.y - 14, X, P.y - 36) != null) return;
    P.marche = 0.3;
    D.poser(P.x + d * 1.3, P.y - Math.min(3, Math.max(0, P.y - e.y) + 0.6), Math.max(60, Math.abs(P.vx)) * d, Math.min(P.vy, 8));
    P.vmax = Math.min(P.vmax || 0, 60);
  }

  /* vrai si elle a attrapé quelque chose, ou sauté */
  function piloterEnLAir({ I, d, dt }) {
    if (d && d !== P.f) {
      P.f = d;
      P.tourne = -(P.tourne || 0);
      P.tv = -(P.tv || 0);
    }
    let { vx, vy } = P;
    /* un saut porte loin ; si elle a seulement quitté le bord, elle tombe à l'allure où elle marchait */
    const allure = P.saute ? P.portee || 84 : P.lache > 0 ? 84 : cl(Math.abs(P.vit || 0), 34, 84);
    vx += cl(d * allure - vx, -300 * dt, 300 * dt) * (d ? 1 : 0.25) + P.vent[0] * 9 * dt;
    vy += P.vent[1] * 9 * dt;
    /* l'eau la freine dès les bottes */
    if (P.im > 0.05) {
      const k = Math.min(0.25, P.im * 0.5);
      vx = lp(vx, cl(vx, -40, 40), k);
      vy = lp(vy, Math.min(vy, 40), k);
    }
    /* haut tenu dans une longue chute : le ciré fait voile. Il tombe à 58 dans l'air calme ; si l'air monte plus vite que ça, il monte avec lui. Un vent qui monte l'ouvre tout seul ; bas le referme. */
    P.plane = P.voile && !P.tends && ((I.u && vy > 30 && P.airT > 0.3) || (!I.d && P.vent[1] < -5 && P.airT > 0.06));
    if (P.plane) {
      vy = lp(vy, 58 + P.vent[1] * AIR, 0.1);
      vx += P.vent[0] * 34 * dt + d * 110 * dt;
      P.vmax = Math.min(P.vmax, vy + 20);
    }
    D.aller(vx, vy);
    if (attraperUnBord(I, d) || viserUnBord(dt)) return true;
    /* juste après avoir quitté le bord, elle peut encore sauter */
    if (I.up && !P.saute && P.airT < 0.1 && !P.prise && !(P.lache > 0)) {
      bondir(vx + d * 8, -detente());
      P.vmax = 0;
      return true;
    }
    if (attraperEnVol(I, d)) return true;
    const q = D.filSous();
    if (!q || P.vy <= 10 || D.vientDeLacher(q.c)) return false;
    D.monterSurFil(q);
    return true;
  }

  /* un bord : si on tient haut, ou au bout d'un saut qu'on a voulu. Tomber n'est pas grimper. */
  function attraperUnBord(I, d) {
    if (P.porte || !(I.up || (I.u && P.airT > 0.1) || (d && P.saute && P.airT > 0.12))) return false;
    /* les mains arrivent un peu bas : un appui du pied sur la paroi, et elle attrape */
    const r = D.rebord(P.f, 54, 14);
    if (!r || P.vy <= (I.u ? -60 : -30) || !aPorteeDeSaut(r)) return false;
    if (P.y - r.y > 27) D.suspendre(r, P.vx, P.vy);
    else D.hisser(r);
    return true;
  }
  /* pas plus haut qu'un saut, sauf si c'est le vent qui l'y a portée */
  const aPorteeDeSaut = r => P.plane || P.ysol == null || r.y > P.ysol - PORTEE;

  /* elle a sauté pour ce bord-là : elle s'y porte pendant qu'elle monte, et l'attrape au sommet */
  function viserUnBord(dt) {
    if (!P.vise || P.plane) return false;
    P.vise -= dt;
    if (P.vise <= 0) {
      P.vise = null;
      return false;
    }
    /* une paroi penchée ne la lance pas vers le haut : elle ne monte que de son élan */
    const monte = Math.max(D.vitesseY(), P.montee ?? -1e3);
    P.montee = monte < 0 ? monte + GRAV * dt : -1e3;
    D.aller(cl((P.visee[0] - P.f * 5.5 - P.x) * 7, -90, 90), monte);
    if (P.vy <= -75) return false;
    const r = D.rebord(P.f, 45, 26);
    if (!r || !(r.y > P.ysol - PORTEE)) return false;
    D.suspendre(r, P.vx, P.vy);
    return true;
  }

  function attraperEnVol(I, d) {
    const hm = P.y - 32;
    if (I.u && !P.prise && P.lache <= 0) {
      const q = D.barreIci();
      if (q) {
        P.hm = null;
        D.prendreBarre(q);
        return true;
      }
    }
    P.hm = hm;
    /* elle voit une barre, un bord : elle tend les bras */
    P.tends = null;
    if (I.u)
      for (const q of m.sc.barres || [])
        if (P.x > q.x0 - 16 && P.x < q.x1 + 16 && q.y < P.y - 20 && q.y > P.y - 58) {
          P.tends = [cl(P.x + P.f * 3, q.x0, q.x1), q.y];
          break;
        }
    if (P.vise) P.tends = P.visee;
    /* une échelle à portée de main : « bas » ou « haut » la prend. Sinon, elle tombe. */
    if (I.d) {
      const e = D.echelleIci(1);
      if (e && P.y < e.y1 - 8) {
        D.monterEchelle(e);
        return true;
      }
    }
    if (P.prise) return false;
    if (I.up || (I.u && P.vy > -60)) return D.attraper(d);
    /* en l'air, qu'elle ait sauté ou qu'elle tombe, une corde passe à portée de main : elle la prend. « Bas » tenu, elle la laisse. */
    return !I.d && !P.porte && P.airT > 0.12 && D.prendreCordeVolante(1);
  }

  /* ═══ AU SOL ═══ */

  function auSol(c) {
    if (P.airT > 0 && atterrir()) return;
    if (D.monterSurTonneau(c)) return;
    lireLeTerrain(c);
    lireLeMur(c);
    if (faireEffort(c)) return;
    choisirLAllure(c);
    prendreAppui(c);
    tenirSurPlace(c);
    avancerLePas(c);
    resterSurLaRoche(c);
    monterUneMarche(c);
    seSouvenir(c);
    if (c.libre) obeir(c);
  }

  /* vrai si le choc l'assomme */
  function atterrir() {
    const q = P.sol.b;
    /* ce qui flotte s'enfonce sous elle : c'est l'eau qui l'arrête, plus doucement */
    const v = (P.vmax || 0) * (q?.sub && !q.fixe && q.d < 1 ? 0.7 : 1);
    if (q?.k === 'ballon' && v > 105) q.perce = 1;
    if (q?.mou) D.atterrirSur(q, v);
    if (q?.mur) m.heurter(q, 0, D.b.masse * v * S);
    P.saute = 0;
    P.airT = 0;
    P.vmax = 0;
    P.plane = 0;
    P.lc = null;
    if (P.im >= 0.3) return false;
    /* tomber de haut : elle est sonnée, ou pire */
    if (v > CHUTE.assomme) {
      m.sons.push('corps');
      v > CHUTE.tue ? D.revenir() : D.assommer();
      return true;
    }
    if (v > 60) {
      D.amortir((v - 60) / 200);
      m.sons.push(v > 215 ? 'corps' : 'pas');
    }
    return false;
  }

  function lireLeTerrain(c) {
    const { I, d, dt } = c;
    const s = (c.s = P.sol);
    c.objet = s.b && !s.b.fixe ? s.b : null;
    P.mal = Math.max(0, (P.mal || 0) - dt);
    P.ysol = P.y;
    if (P.am && (P.am.t += dt) > P.am.D) P.am = null;
    const sol = s.b ? (s.b.mat === 'pierre' ? 'roc' : s.b.mat) : m.matiere(P.x, P.y);
    c.M = P.mat = MATIERE[sol] || MATIERE.roc;
    P.nomMat = s.b ? s.b.mat : sol;
    /* le sens de la pente. Sur ce qui flotte, ses chevilles la rattrapent. */
    let tx = -s.ny;
    let ty = s.nx;
    if (tx < 0) {
      tx = -tx;
      ty = -ty;
    }
    if (s.b?.mou) {
      tx = 1;
      ty = 0;
    }
    c.tx = tx;
    c.ty = ty;
    c.montee = -ty * (d || P.f);
    P.pente = lp(P.pente, Math.atan2(ty, tx), 0.2);
    /* accroupie si on le demande, ou si le plafond l'impose */
    const pf = D.plafond;
    const ici = pf(P.x);
    const devant = d ? pf(P.x + d * 8) : 99;
    const large = P.bas ? Math.min(pf(P.x - 7), pf(P.x + 7)) : 99;
    const autour = Math.min(pf(P.x - 3.5), pf(P.x + 3.5), large);
    /* le plafond descend plus vite que le sol : à quatre pattes non plus, elle ne passe pas. Elle s'arrête avant d'être coincée. */
    c.etroit = d && devant - (c.montee * 8) / Math.max(0.3, tx) < A_QUATRE_PATTES;
    c.bas = !!(I.d && !P.arme) || !!P.geste?.bas || !!P.attend || ici < 34 || autour < 34 || (devant < 34 && devant > 15);
    if (c.bas !== !!P.bas) {
      P.bas = c.bas ? 1 : 0;
      D.solide(1, c.bas);
    }
    /* elle part en marchant. La touche tenue, elle finit par courir ; un lieu peut dire que rien ne presse (allure : 0 elle marche, 1 elle court) */
    const presse = d === P.f && !c.bas && !P.prise && !P.porte;
    P.tenu = d === P.f ? (P.tenu || 0) + dt : 0;
    if (!presse) P.elan = Math.max(0, P.elan - dt * 4);
    else if (P.tenu > 0.7) P.elan = Math.min(Math.max(P.elan, m.sc.allure ?? 1), P.elan + dt * 1.1);
  }

  /* un mur plein devant elle : elle s'arrête à une longueur de bras et pose la main dessus */
  function lireLeMur({ d, libre, bas }) {
    const sonde = y => m.sonde(P.x, P.y - y, P.x + d * 19, P.y - y);
    const plein = h => h && Math.abs(h.nx) > 0.8 && (!h.b || h.b.fixe);
    const w = d && libre && !bas && !P.prise && !P.porte ? sonde(20) : null;
    const z = w && sonde(8);
    P.mur = plein(w) && plein(z) && Math.abs(w.x - z.x) < 4 ? (w.x * d < z.x * d ? w.x : z.x) : null;
    P.loin = P.mur == null ? 99 : (P.mur - P.x) * d;
    if (P.loin > 10) P.mur = null;
  }

  /* pousser, tirer : le poids décide de l'allure. Lourd, ça résiste puis ça cède, par à-coups ;
     trop lourd, ses pieds dérapent et elle souffle. Vrai si elle renonce. */
  function faireEffort(c) {
    const { d, dt, libre } = c;
    const h = d && !P.prise ? m.sonde(P.x, P.y - 11, P.x + d * 8.5, P.y - 11) : null;
    if (h?.b && !h.b.fixe && !h.b.mou && Math.abs(h.nx) > 0.6 && libre) {
      P.pousse = 0.14;
      P.ph0 = h;
    }
    const q = P.prise ? P.prise.b : P.pousse > 0 ? P.ph0.b : null;
    const ef = q && d && libre ? resistance(m, q) : null;
    P.dur = q ? (ef ? ef.classe : P.dur || 0) : 0;
    c.va = null;
    P.derape = 0;
    if (!ef) {
      P.eff = 0;
      P.peine = Math.max(0, (P.peine || 0) - dt);
      return false;
    }
    P.eff = (P.eff || 0) + dt;
    const tire = P.prise && d !== P.f;
    const { classe } = ef;
    if (classe === 0) c.va = tire ? 38 : 58;
    else if (classe === 1) c.va = (tire ? 26 : 36) * ease(P.eff / 0.35);
    else if (classe === 2) {
      const u = P.eff - 0.75;
      c.va = u < 0 ? 0 : (tire ? 20 : 26) * Math.max(0, Math.sin((u * TAU) / 1.05)) ** 0.7;
    } else {
      c.va = 0;
      P.derape = ease((P.eff - 0.3) / 0.4);
      P.peine = (P.peine || 0) + dt;
      if (P.peine > 2.3) {
        D.lacherPrise();
        P.eff = 0;
        D.changer('souffle');
        return true;
      }
    }
    /* trop lourd, ses pieds partent avant l'objet : elle ne lui transmet rien */
    if (classe < 3) D.forcer(q, d * c.va, null, FORCE, dt);
    return false;
  }

  /* la vitesse qu'elle veut : son élan, puis tout ce qui la freine */
  function choisirLAllure(c) {
    const { d, dt, s, M, montee, bas, va, libre } = c;
    let vm = lp(52, 94, ease(P.elan)) * M.v;
    vm *= 1 - cl(P.im, 0, 0.8) * 0.34;
    vm *= 1 - cl(montee, 0, 0.8) * (c.objet ? 0.45 : 0.84);
    /* contre le vent, elle peine ; passé une certaine force, debout, elle n'avance plus. Accroupie, elle lui offre moins de prise. */
    vm *= 1 - cl(P.vent[0] * -d * 0.05, -0.2, 0.97);
    if (bas) vm = 27;
    if (va != null) vm = va;
    else if (P.prise) vm = 34;
    if (P.porte) vm = Math.min(vm, { lourd: 34, moyen: 66 }[P.classe] || 88);
    if (s.b && (s.b.sub || s.b.bascule)) vm = Math.min(vm, 62);
    /* dans un escalier, elle regarde où elle met les pieds */
    c.marche = !s.b && libre && !P.prise && !P.porte && !(P.pousse > 0) ? m.marche(P.x, P.y) : null;
    if (c.marche && !bas)
      vm = Math.min(vm, ((lp(3, 4.4, ease(P.elan)) * D.enjambee(c.marche).pas) / Math.max(0.3, c.tx)) * (montee > 0 ? 0.8 : 1));
    if (P.mal > 0) vm = Math.min(vm, 44);
    if (!libre || c.etroit || P.hale?.t > 0.24) vm = 0;
    else if (P.loin < 19) vm = Math.min(vm, cl((P.loin - 8.2) * 8, -14, 99));
    if (P.recul > 0) P.recul -= dt;
    if (P.am) vm *= 1 - Math.min(1, P.am.k * 1.15) * D.fleche(P.am);
    if (P.appel > 0) vm *= 0.9;
    c.dd = P.recul > 0 ? -P.f : d;
    if (P.recul > 0) vm = 26;
    if (P.demi > 0.25) vm *= 0.3;
    if (libre && !P.prise) D.tourner(d);
    c.vm = vm;
  }

  /* ses pieds : ils ne donnent que la force que le sol permet, et l'objet qui la porte reçoit la même en sens contraire */
  function prendreAppui(c) {
    const { dt, s, M, tx, ty, montee, dd, vm, libre, objet, bas } = c;
    const vb = (c.vb = [0, 0]);
    if (objet) {
      /* une caisse qui file ne l'emporte pas avec elle */
      const v = objet.B.getLinearVelocityFromWorldPoint(V2(s.x * S, s.y * S));
      const l = objet.sub || objet.bascule || objet.monture || objet.masse > 5 ? 200 : 60;
      vb[0] = cl(v.x / S, -l, l);
      vb[1] = v.y / S;
    }
    /* accroupie sur ce qui glisse, elle s'agrippe des deux mains : elle freine, puis elle tient */
    P.agrippe = lp(P.agrippe || 0, bas && M.mu < 0.5 ? 1 : 0, 0.06);
    const prise = (c.prise = lp(M.mu, Math.max(M.mu, 1), ease(P.agrippe)));
    const vt0 = (P.vx - vb[0]) * tx + (P.vy - vb[1]) * ty;
    /* d'un pan de sol à l'autre, elle garde son allure */
    const casse = P.nxa != null && Math.abs(s.nx - P.nxa) > 0.12;
    const garde = casse && P.vit * vt0 > 0 && P.vit * dd > 0 && Math.abs(P.vit) > Math.abs(vt0);
    const vt = garde ? P.vit * 0.97 : vt0;
    const amax = prise * GRAV * tx * (dd ? 1.25 : P.porte || bas || P.hale ? 1.9 : 0.62) * dt;
    const dv = cl(dd * vm - vt, -amax, amax);
    let nvt = vt + dv;
    const glissant = prise < 0.5;
    const rampe = !!dd && libre && glissant && montee > 0.28 && !P.prise;
    const glisse = !rampe && glissant && Math.abs(vt0) > 14;
    P.glisse = glisse ? 1 : 0;
    P.rampe = lp(P.rampe || 0, rampe ? 1 : 0, rampe ? 0.16 : 0.12);
    if (rampe) {
      /* elle s'agrippe : une main, un pied, et chaque prise glisse un peu */
      P.rp = (P.rp || 0) + dt * 1.55;
      const u = (P.rp * 2) % 1;
      const v = u < 0.62 ? Math.sin((u / 0.62) * Math.PI) * 98 : -Math.sin(((u - 0.62) / 0.38) * Math.PI) * 13;
      nvt = lp(vt0, dd * v, 0.35);
    } else P.rp = 0;
    /* elle glisse à reculons : elle finit par se retourner */
    P.recule = glisse && P.vx * P.f < -22 && !P.demi ? (P.recule || 0) + dt : 0;
    if (P.recule > 0.22) {
      D.tourner(-P.f);
      P.recule = 0;
    }
    P.acc = lp(P.acc, rampe ? 0 : dv / dt / GRAV, 0.15);
    P.nxa = s.nx;
    c.vt = vt;
    c.nvt = nvt;
    c.rampe = rampe;
    c.glisse = glisse;

    const ancre = garderSaPlace(c);
    /* ce qui la portait s'est dérobé : elle tombe pour de bon */
    const vide = objet && P.y < s.y - 1.4;
    /* elle reste collée au sol ; sur un objet mobile, elle ne pèse que son poids */
    const colle = objet ? -0.4 : P.y < s.y - 0.4 ? -34 : -6;
    const tient = prise * tx > Math.abs(ty) ? GRAV * ty * dt * 0.62 : 0;
    const v = nvt - (P.an && !dd ? 0 : tient) + ancre;
    /* sur une arête, l'autre versant est trop raide pour qu'on y tienne : elle ne s'y colle pas, elle fait le pas, et elle tombe */
    const saute = !objet && !glissant && dd * ty > 0.8 && Math.abs(vt) < 60;
    if (saute) D.aller(dd * Math.max(Math.abs(P.vx), 36), P.vy);
    else if (s.b?.mou) D.aller(vb[0] + v, vide ? P.vy : vb[1] + cl((s.y - P.y) * 9, -40, 40));
    else D.aller(vb[0] + tx * v + s.nx * colle, vide ? P.vy : vb[1] + ty * v + s.ny * colle);

    /* ses pas repoussent la caisse, mais elle ne la lance pas comme un tapis roulant */
    if (objet && !objet.mou && !(-tx * dv * vb[0] > 0 && Math.abs(vb[0]) > 38))
      objet.B.applyLinearImpulse(V2(-tx * dv * S * b.masse, -ty * dv * S * b.masse), V2(s.x * S, s.y * S), Math.abs(dv) > 0.4);
    if (s.b?.fixe && (s.b.fragile || s.b.mur)) Object.assign(s.b, { charge: 1, pese: P.x });
    /* sur ce qui flotte, elle joue des genoux et des hanches : presque tout son poids passe au milieu */
    if (s.b?.mou) s.b.B.applyLinearImpulse(V2(-tx * dv * S * b.masse * 0.35, 0), s.b.B.getPosition(), true);
  }

  /* arrêtée sur une planche ou un radeau, elle y garde sa place : il peut pencher et dériver, elle va avec lui */
  function garderSaPlace({ dd, libre, objet, vt, ty }) {
    if (dd || !libre || !objet || P.prise || Math.abs(vt) >= 30 || Math.abs(ty) >= 0.6) {
      P.an = null;
      return 0;
    }
    const q = objet;
    const u = (P.x - q.x) * q.c + (P.y - q.y) * q.s;
    if (P.an?.b !== q) P.an = { b: q, u };
    /* au ras du bord, elle ramène doucement ses pieds : à cheval sur l'arête, elle ferait trembler ce qui la porte */
    const de = (Math.abs(q.c) > 0.7 ? q.w : q.h) / 2 - 3.5;
    if (!q.rond && de > 1 && Math.abs(q.c) > 0.9) P.an.u += cl(cl(P.an.u, -de, de) - P.an.u, -0.1, 0.1);
    return cl((P.an.u - u) * 9, -26, 26);
  }

  /* debout, sans bouger, sur une chose posée : elle en fait partie. Elle y garde sa place et y met son poids, sans choc ;
     rien ne se renvoie la balle, donc rien ne tremble. */
  function tenirSurPlace({ dd, libre, objet: q, vt, ty, tenueAvant }) {
    if (dd || !libre || !q || q.mou || q.bascule || (q.bete && !q.monture) || q.rond || P.prise || P.appel > 0) return;
    if (Math.abs(vt) >= 20 || Math.abs(ty) >= 0.42 || Math.abs(q.c) <= 0.9) return;
    const dx = P.x - q.x;
    const dy = P.y - q.y;
    const h = q.w / 2 - 3.5;
    const t = tenueAvant?.b === q ? tenueAvant : { b: q, u: dx * q.c + dy * q.s, v: -dx * q.s + dy * q.c };
    P.tenue = t;
    /* si ça bascule sous elle, elle passe son poids du côté qui monte. Au ras du bord, elle ramène doucement ses pieds. */
    t.p = lp(t.p || 0, D.penche(q), 0.1);
    const u = t.u - cl(t.p * 9, -1, 1) * (Math.abs(t.p) > 0.02 ? 1 : 0);
    t.u += cl(cl(u, -h, h) - t.u, -0.16, 0.16);
    t.v += cl(-q.h / 2 - t.v, -0.05, 0.05);
    m.poids.push({ b: q, x: P.x, y: q.y - q.h / 2, q: b.masse });
    D.aller(0, 0);
    P.an = null;
  }

  /* où elle en est dans son pas : la foulée s'allonge avec l'allure, et se raccourcit quand ça monte. Elle avance de ce que son pied recule : dans une pente aussi, il reste où il s'est posé */
  function avancerLePas({ d, dt, M, montee, nvt, tx, rampe, glisse, marche }) {
    const raide = cl(Math.max(montee, P.marche > 0 ? 0.32 : 0) * 2.3, 0, 0.9),
      vx = nvt * tx;
    let v = cl((Math.abs(nvt) - 52) / 38, 0, 1) * (1 - raide),
      foulee = (lp(11.6, 15, v) + raide * 2.6) * (M.mou ? 0.7 : 1) * (P.pousse > 0 ? 0.72 : 1);
    /* dans un escalier, un pied par marche : D.enjambee dit de combien elle avance pendant qu'un pied reste posé, et où il se pose devant elle */
    P.monte = marche ? (montee > 0 ? 1 : -1) : 0;
    if (marche) {
      v = 0;
      foulee = D.enjambee(marche).pose / 2 / EO;
    }
    P.v = v;
    P.foul = foulee;
    if (!glisse && !rampe) P.ph += (vx * dt * P.f) / (((2 * foulee) / lp(0.6, 0.4, v)) * EO);
    if (marche && vx * P.f > 5) P.ph += seCaler(marche) * 0.16;
    P.amp = lp(P.amp, Math.abs(nvt) > 5 && !glisse ? 1 : P.pousse > 0 && d ? 0.8 : 0, 0.16);
    if (P.derape) P.ph += dt * 1.1 * P.derape * (P.prise && d !== P.f ? -1 : 1);
    P.vit = nvt;
  }
  /* de combien décaler son pas pour que le prochain pied se pose au milieu d'une marche */
  function seCaler(marche) {
    const { pas, devant } = D.enjambee(marche),
      reste = 0.5 - (((P.ph % 0.5) + 0.5) % 0.5),
      u = (P.x + P.f * (2 * reste * pas + devant) - marche.x) / marche.giron;
    return (P.f * (u - Math.round(u)) * marche.giron) / (2 * pas);
  }

  /* arrêtée sur la roche, elle ne glisse pas d'un cheveu, même sur une arête ou au creux d'une pente */
  function resterSurLaRoche({ dd, dt, libre, s, vt, tx, ty, M, prise }) {
    if (dd || !libre || s.b || P.prise || P.esc || Math.abs(vt) >= 16 || prise <= Math.abs(ty / tx) || M.mou) {
      P.pl = null;
      return;
    }
    /* elle finit d'abord de se poser : on ne garde pas sa place en l'air */
    if (!P.pl && !D.portee()) return;
    P.pl ??= [P.x, P.y];
    if (Math.hypot(P.x - P.pl[0], P.y - P.pl[1]) > 2) P.pl = [P.x, P.y];
    D.aller((P.pl[0] - P.x) * 8, (P.pl[1] - P.y) * 8 - GRAV * dt);
  }

  /* une marche : elle la monte sans y penser. Une fois le pied levé, elle la finit, même si on lâche la touche.
     Tout se compte à partir de ce qui la porte : dans une barque qui avance, un banc est une marche comme une autre. */
  function monterUneMarche({ d, dt, libre, tx, nvt, vm, vb }) {
    /* où est la marche, à cet instant : elle a pu avancer */
    const ou = q => (q.b && !q.b.fixe ? [q.b.x, q.b.y] : [0, 0]);
    if (!libre || (P.esc && (P.esc.t += dt) > 0.6)) P.esc = null;
    if (d && libre && !P.esc) {
      const X = P.x + d * 6.5;
      const h = D.dessusDe(X, P.y - 12, P.y + 1);
      const e = h?.b?.mou ? null : h;
      const v = e?.b && !e.b.fixe ? m.vitesse(e.b) : [0, 0];
      const haut = e ? P.y - e.y : 0;
      /* une pente n'est pas une marche : ce qui monte peu à peu, elle le suit */
      if (
        e &&
        e.ny < -0.7 &&
        haut > Math.max(1.2, 6.5 * Math.abs(e.nx / e.ny) + 0.7) &&
        haut < 11 &&
        Math.hypot(v[0] - vb[0], v[1] - vb[1]) < 25
      ) {
        const [x, y] = ou(e);
        P.esc = { d, y: e.y - y, t: 0, x: P.x - x, b: e.b };
      }
    }
    const e = P.esc;
    if (!e) return;
    if (d === -e.d || (e.b && !m.corps.includes(e.b))) {
      P.esc = null;
      return;
    }
    P.marche = 0.45;
    const [x0, y0] = ou(e);
    const y = y0 + e.y;
    if (P.y > y + 0.4)
      D.poser(P.x + e.d * 0.25 + vb[0] * dt, P.y - Math.min(1.7, P.y - y), vb[0] + cl(tx * (d ? nvt : e.d * 30), -vm, vm), vb[1]);
    else if ((P.x - x0 - e.x) * e.d < 8)
      D.aller(vb[0] + e.d * cl(Math.abs(P.vx - vb[0]), 42, Math.max(42, vm)), cl(vb[1], -20, 30));
    else P.esc = null;
  }

  /* le dernier endroit sûr, pour y revenir si elle tombe : du roc où elle tient, assez large pour s'y relever, et au milieu, loin des bords */
  const LARGE = 30;
  const solJusque = sens => {
    let y = P.y;
    for (let u = 5; u <= LARGE; u += 5) {
      const q = m.sonde(P.x + sens * u, y - 9, P.x + sens * u, y + 7);
      if (!q || q.b) return u - 5;
      y = q.y;
    }
    return LARGE;
  };
  function seSouvenir({ s, M }) {
    if (P.t <= P.tsauf) return;
    P.tsauf = P.t + 0.4;
    if (Math.hypot(P.vx, P.vy) >= 120 || P.im >= 0.4 || s.b || M.mu <= 0.5 || Math.abs(s.nx) > 0.5) return;
    const g = solJusque(-1);
    const d = solJusque(1);
    if (g + d < LARGE) return;
    const x = P.x + (d - g) / 2;
    const q = m.sonde(x, P.y - 16, x, P.y + 14);
    if (q) P.sauf = [x, q.y];
  }

  /* ── les ordres ── */
  function obeir(c) {
    if (descendre(c) || monterLeRebord(c) || demanderLeSaut(c)) return;
    /* elle plie les genoux, puis elle pousse */
    if (P.appel > 0 && (P.appel -= c.dt) <= 0) {
      P.appel = 0;
      bondir(P.vx + c.d * 8, c.vb[1] - detente());
      P.sol = null;
    }
    /* un fil tendu prolonge le bord : elle y pose le pied */
    if (c.d && !P.prise && !D.sousPied(P.x + c.d * 7, P.y, 6, 16)) {
      const q = D.filSous(c.d * 7);
      if (q) D.monterSurFil(q);
    }
    recevoirUneCaisse(c);
  }

  /* bas : l'échelle sous ses pieds, ou le bord du vide */
  function descendre({ I }) {
    if (!I.d || P.attend || P.mt <= 0.1) return false;
    const e = D.echelleIci(0);
    if (e && D.passeParLEchelle(e)) {
      D.descendreEchelle(e);
      return true;
    }
    if (!P.dn || P.porte || P.prise) return false;
    /* s'il y a quelque chose à ramasser, elle se baisse, elle ne descend pas */
    const aRamasser = /^baisse/.test(P.contexte({ ...I, d: 0 })?.nom || '');
    const r = aRamasser ? null : D.aPic();
    if (!r) return false;
    const q = r.b;
    const dx = q && r.x - q.x;
    const dy = q && r.y - q.y;
    D.hisser({ ...r, coin: 1, u: q ? dx * q.c + dy * q.s : 0, v: q ? -dx * q.s + dy * q.c : 0 }, 'pend', -1);
    return true;
  }

  /* un rebord à la taille ou plus bas : elle y monte sans qu'on demande. Une caisse, elle, se pousse. */
  function monterLeRebord({ d, dt, bas }) {
    let r = null;
    if (d && !P.porte && !P.prise && !bas) {
      const w = m.sonde(P.x, P.y - 7, P.x + d * 8.5, P.y - 7);
      if (w && (!w.b || w.b.fixe) && Math.abs(w.nx) > 0.75) r = D.rebord(d, 20.5, 10);
    }
    P.taille = r && (!r.b || r.b.fixe) ? (P.taille || 0) + dt : 0;
    if (P.taille <= 0.05) return false;
    P.taille = 0;
    D.hisser(r);
    P.etat.duree *= 0.86;
    P.etat.suit = 1;
    return true;
  }

  function demanderLeSaut({ I, d, bas }) {
    if (!I.up) return false;
    if (D.attraper(d)) return true;
    /* dans l'eau jusqu'à la taille, une caisse à portée : elle y monte */
    if (P.im > 0.22 && !P.porte && D.monterSurCaisse()) return true;
    /* les bras chargés, elle saute mais ne grimpe pas */
    const r = P.porte ? null : D.rebord(P.f, PORTEE);
    if (r && r.h <= 38) {
      D.hisser(r);
      return true;
    }
    if (r) {
      P.vise = 0.7;
      P.visee = [D.coin(r) + r.d * 1.5, r.y];
      P.montee = null;
    }
    const accroupie = P.am && P.am.k > 0.6 && P.am.t < P.am.D * 0.5;
    if (!bas && !(P.appel > 0) && !accroupie) {
      D.lacherPrise();
      P.appel = 0.085;
    }
    return false;
  }

  function recevoirUneCaisse({ s }) {
    for (const q of m.corps) {
      if (q.fixe || q.fantome || q.lampe || q.masse <= 1.2 || q === s.b || (q.vy0 || 0) <= 105) continue;
      if (Math.abs(q.x - P.x) >= q.w / 2 + 4 || q.y + q.h / 2 <= P.y - 40 || q.y >= P.y - 24) continue;
      /* elle l'envoie sur le côté : personne ne reste dessous */
      D.assommer(Math.sign(P.x - q.x) || -P.f);
      return;
    }
  }

  return { pas: D.marcher, pose: z => D.poseAPied(z) };
};
