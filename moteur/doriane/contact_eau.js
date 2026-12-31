/* ═════════════ DORIANE ET CE QUI FLOTTE ═════════════
   Trois règles, valables pour tout objet qui flotte ou qui pend.
   1. Le contact. Son corps, tel qu'il est dessiné, est fait de quelques disques. Un objet n'est repoussé que s'ils le touchent,
      et elle l'est d'autant : même force, sens contraire.
   2. Porter. Une caisse ou un radeau la portent ; un tonneau, une planche, une bouée s'écartent, qu'elle arrive dessus ou dessous.
   3. L'aplomb. Ce qui la porte, elle le tient d'aplomb : des mains quand elle y grimpe, des genoux quand elle est dessus. */
function ContactEau(D) {
  const { m, P, B, b } = D;
  const POIDS = 1.9;

  /* l'eau que l'objet entraîne avec lui */
  const inertie = (D.inertie = q => q.masse * 1.6);
  const flanc = (D.flanc = q => (q.rond ? q.r : Math.abs((q.w / 2) * q.c) + Math.abs((q.h / 2) * q.s)));
  const dessus = (D.dessus = q => (q.rond ? q.r : Math.abs((q.w / 2) * q.s) + Math.abs((q.h / 2) * q.c)));
  const quart = (D.quart = q => q.a - Math.round(q.a / (Math.PI / 2)) * (Math.PI / 2));

  /* est-ce que ça la porterait ? Assez large pour ses pieds, et assez de flottaison pour son poids. */
  const porteBien = (D.porteBien = q => {
    if (q.rond) return false;
    if (!q.sub && q.mou) return q.w >= 12 && P.y < q.y - Math.abs((q.h / 2) * q.c) - Math.abs((q.w / 2) * q.s) + 5;
    return Math.min(q.w, q.h) >= 12 && q.w * q.h * 0.01 - q.masse > POIDS * 1.06;
  });

  /* flottant ou pendu à une corde : le contact est doux. Il redevient dur, une fois échoué, dès qu'elle n'est plus dedans.
     Ce qui est plus lourd que l'eau est au fond, posé : c'est dur, mouillé ou non.
     Un bloc de glace non plus n'est pas doux : presque aussi lourd que l'eau, il ne s'écarte pas, il s'enfonce sous elle.
     Ce qui coulisse entre deux rails (`rails`) non plus : on ne passe pas à travers.
     Assommée, elle ne sait plus se tenir dessus : ce qui peut la porter l'arrête, comme un sol. */
  m.monde.on('pre-solve', c => {
    const a = c.getFixtureA().getBody();
    const z = c.getFixtureB().getBody();
    if (a !== B && z !== B) return;
    const q = (a === B ? z : a).getUserData();
    if (q?.mou && !(P.mode === 'sonnee' && porteBien(q))) c.setEnabled(false);
  });
  const SON_CORPS = [5, 9, 16, 23]; // à ces hauteurs, est-elle dedans ?
  function trier() {
    const pendu = new Set();
    for (const c of m.cordes) for (const a of c.att) if (a?.b && !a.b.fixe && c.ten > a.b.masse * GRAV * S * 0.3) pendu.add(a.b);
    for (const q of m.corps) {
      if (q.fixe || q.fantome || q.lampe || q.bete || (q.glacon && !q.menu) || q.rails) q.mou = 0;
      else if ((q.sub && q.sub.part > 0.12 && q.d < 1) || pendu.has(q)) q.mou = 1;
      else if (q.mou && !SON_CORPS.some(h => bord(q, P.x, P.y - h)[0] < 2.8)) q.mou = 0;
    }
  }

  /* la distance d'un point au bord d'un objet, et la direction qui en sort */
  function bord(q, x, y) {
    const dx = x - q.x;
    const dy = y - q.y;
    if (q.rond) {
      const l = Math.hypot(dx, dy) || 0.01;
      return [l - q.r, dx / l, dy / l];
    }
    const u = dx * q.c + dy * q.s;
    const v = -dx * q.s + dy * q.c;
    const a = Math.abs(u) - q.w / 2;
    const z = Math.abs(v) - q.h / 2;
    let nu;
    let nv;
    let d;
    if (a > 0 && z > 0) {
      d = Math.hypot(a, z);
      nu = (a / d) * Math.sign(u);
      nv = (z / d) * Math.sign(v);
    } else if (a > z) {
      d = a;
      nu = Math.sign(u) || 1;
      nv = 0;
    } else {
      d = z;
      nu = 0;
      nv = Math.sign(v) || 1;
    }
    return [d, nu * q.c - nv * q.s, nu * q.s + nv * q.c];
  }

  /* son corps dessiné : genoux, bassin, poitrine, tête ; et les bottes, quand elle tombe dessus */
  function disques() {
    const Z = P.Z;
    if (!Z) return [];
    const [hx, hy, ln, , A, Q, , , rot, ox, oy] = Z;
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    const sl = Math.sin(ln);
    const kl = Math.cos(ln);
    const W = (x, y, r) => {
      const X = x - ox;
      const Y = y - oy;
      return [P.x + P.f * (X * c - Y * s + ox) * EO, P.y + (X * s + Y * c + oy) * EO, r];
    };
    const pieds = P.mode === 'libre' && !P.sol ? [W(A[0], A[1], 2.5), W(Q[0], Q[1], 2.5)] : [];
    return [
      ...pieds,
      W((hx * 2 + A[0] + Q[0]) / 4, (hy * 2 + A[1] + Q[1]) / 4, 2.5),
      W(hx, hy, 4),
      W(hx + sl * 13, hy - kl * 13, 4),
      W(hx + sl * 26, hy - kl * 26, 4.5),
    ];
  }

  function aplomb(q, dt) {
    if (!q.rond) q.B.setAngularVelocity(q.B.getAngularVelocity() * Math.exp(-dt * 9) - quart(q) * dt * 46);
  }

  /* un même choc des deux côtés, étalé sur quelques images : rien ne saute */
  function choc(q, nx, ny, jeu) {
    const v = q.B.getLinearVelocity();
    const vr = (P.vx - v.x / S) * nx + (P.vy - v.y / S) * ny;
    const manque = Math.min(26, jeu * 5) - vr;
    if (manque <= 0) return;
    const wo = 1 / inertie(q);
    const wp = 1 / b.masse;
    const j = (manque / (wo + wp)) * 0.3;
    q.B.setLinearVelocity(V2(v.x - nx * j * wo * S, v.y - ny * j * wo * S * 0.5));
    q.B.setAwake(true);
    P.vx += nx * j * wp;
    P.vy += ny * j * wp * 0.6;
  }

  /* à chaque image, avant qu'elle ne bouge */
  D.toucherEau = dt => {
    trier();
    const s = P.sol?.b;
    if (s?.mou) {
      /* debout dessus : son poids, là où sont ses pieds ; sur une caisse étroite, plus près du milieu */
      const large = s.w >= 40;
      m.poids.push({ b: s, x: large ? P.x : s.x + (P.x - s.x) * 0.25, y: s.y, q: POIDS });
      if (large) m.aplomb = { b: s, x: P.x, q: POIDS };
      else aplomb(s, dt);
    }
    if (P.mode !== 'nage' && P.mode !== 'libre') return;
    const C = disques();
    const x0 = P.vx;
    const y0 = P.vy;
    for (const q of m.corps) {
      if (!q.mou || q === s || q === D.enPassage()) continue;
      if (Math.abs(q.x - P.x) > q.R + 26 || Math.abs(q.y - P.y + 18) > q.R + 30) continue;
      /* ce qui est sous ses pieds ne la gêne pas */
      if (P.mode === 'libre' && porteBien(q) && q.y - q.h * 0.3 > P.y - 8) continue;
      let best = null;
      for (const [x, y, r] of C) {
        const [d, nx, ny] = bord(q, x, y);
        const e = r - d;
        if (e > 0 && (!best || e > best[0])) best = [e, nx, ny];
      }
      if (!best) continue;
      choc(q, best[1], best[2], best[0]);
      /* elle remonte dessous : ce qui est léger glisse de côté et lui laisse la place */
      if (best[2] > 0.6 && !porteBien(q)) {
        const cote = (q.cote = q.cote || Math.sign(q.x - P.x) || P.f);
        D.forcer(q, cote * 46, null, 30, dt);
      }
    }
    /* les pieds au sol, un objet la pousse de côté, il ne la soulève pas */
    if (P.mode === 'libre' && P.sol) P.vy = y0;
    if (P.vx !== x0 || P.vy !== y0) D.aller(P.vx, P.vy);
  };

  /* elle s'y hisse : son poids arrive peu à peu */
  D.peserSur = (q, part, dt) => {
    aplomb(q, dt);
    m.poids.push({ b: q, x: q.x + (P.x - q.x) * 0.15, y: q.y, q: POIDS * part });
    const v = q.B.getLinearVelocity();
    q.B.setLinearVelocity(V2(v.x * Math.exp(-dt * 2.5), v.y));
  };

  /* elle y tombe : la caisse prend le coup et s'enfonce, elle plie les genoux */
  D.atterrirSur = (q, v) => {
    const w = q.B.getLinearVelocity();
    q.B.setLinearVelocity(V2(w.x, w.y + ((Math.min(150, v) * b.masse) / (b.masse + inertie(q))) * 0.55 * S));
    q.B.setAwake(true);
    if (v > 60) D.amortir((v - 60) / 200);
  };
}
