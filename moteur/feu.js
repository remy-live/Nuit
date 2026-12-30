/* ═════════════ LE FEU ═════════════
   Une seule règle : il court sur ce qui est sec. Une flamme passe à sa voisine, consume ce qu'elle tient, et s'éteint dès que c'est mouillé.
   Deux cordes, et on les distingue d'un coup d'œil :
     la corde (blonde) porte : elle brûle lentement, et quand elle cède, ce qu'elle tenait tombe ;
     la mèche (rouge, fine) ne porte rien : l'étincelle y file, jusqu'à ce qui est au bout.
   La pluie mouille ce qui n'a pas de toit au-dessus. Il faut du temps pour que ça sèche, ou la flamme tenue tout près.
   sc.cordes : { …, seche: 1 } une corde qui peut brûler ; { …, meche: 1 } une mèche · un objet { k: 'dynamite' } · sc.pluie : de 0 à 1 */
const FEUX = {
    corde: { duree: 1.5, passe: 0.3 }, // le temps qu'un brin met à se consumer ; à quel moment il donne le feu au suivant
    meche: { duree: 0.16, passe: 0.4 },
  },
  SECHE = 26, // le temps que met une chose trempée à sécher toute seule
  HUMIDE = 0.3; // au-delà, rien ne prend
function Feu(m, sc) {
  m.pluie = sc.pluie || 0;
  m.flammes = [];
  m.braises = []; // ce que l'étincelle d'une mèche jette derrière elle
  m.secousse = 0;
  const seches = () => m.cordes.filter(c => c.seche || c.meche),
    batons = () => m.corps.filter(b => b.k === 'dynamite');
  /* y a-t-il un toit au-dessus ? */
  const abri = (x, y) => {
    const h = m.sonde(x, y - 4, x, m.HT + 4);
    return h ? 1 : 0;
  };
  const mouiller = (h, x, y, toit, dt) => {
    if (m.dedans(x, y)) return 1;
    if (m.pluie > 0.02 && !toit) return Math.min(1, h + dt * 1.6 * m.pluie);
    return Math.max(0, h - dt / SECHE);
  };
  const vapeur = (x, y) => {
    m.eclats.push({ x, y, t: 0, vapeur: 1 });
    m.sons.push('eteint');
  };
  /* donner le feu à un brin. Mouillé, il fume, et sèche un peu : en insistant, il finit par prendre. */
  m.allumer = (c, k) => {
    if (c.eau[k] > HUMIDE) {
      for (let i = Math.max(0, k - 3); i <= Math.min(c.eau.length - 1, k + 3); i++) c.eau[i] = Math.max(0, c.eau[i] - 0.45);
      vapeur(c.x[k], c.y[k]);
      return 0;
    }
    if (!c.brule[k]) c.brule[k] = 0.001;
    m.sons.push('feu');
    return 1;
  };
  function courir(c, dt) {
    const { duree, passe } = c.meche ? FEUX.meche : FEUX.corde;
    c.passe = passe;
    c.tour = ((c.tour || 0) + 1) % 12;
    let vif = 0;
    for (let i = 0; i < c.x.length; i++) {
      if (i % 12 === c.tour) c.toit[i] = abri(c.x[i], c.y[i]);
      c.eau[i] = mouiller(c.eau[i], c.x[i], c.y[i], c.toit[i], dt);
      if (!c.brule[i]) continue;
      if (c.eau[i] > HUMIDE) {
        if (c.brule[i] < 1 && Math.random() < 0.5) vapeur(c.x[i], c.y[i]);
        c.brule[i] = 0;
        continue;
      }
      vif = 1;
      c.brule[i] += dt / duree;
    }
    if (!vif) return;
    c.dort = 0;
    /* de proche en proche : le feu monte bien plus vite qu'il ne descend */
    const donne = c.brule.map(b => b > passe);
    const prend = [];
    c.brule.forEach((b, i) => {
      if (!b) return;
      for (const j of [i - 1, i + 1]) {
        if (j < 0 || j >= c.x.length || c.brule[j] || c.eau[j] > HUMIDE) continue;
        const monte = (c.y[i] - c.y[j]) / (Math.hypot(c.x[i] - c.x[j], c.y[i] - c.y[j]) || 1);
        if (b > passe * (c.meche ? 1 : monte > 0 ? 1 - 0.6 * monte : 1 - 0.7 * monte)) prend.push(j);
      }
    });
    for (const j of prend) c.brule[j] = 0.001;
    /* ce qui est au bout de la mèche */
    for (const k of [0, c.x.length - 1]) if (donne[k] && c.att[k]?.b?.k === 'dynamite') armer(c.att[k].b, 0.06);
    /* ce qui est consumé n'est plus là : la corde casse, puis ses bouts raccourcissent */
    const oter = k => {
      if (c.att[k]?.b) c.att[k].b.B.setAwake(true);
      for (const q of ['x', 'y', 'vx', 'vy', 'att', 'charge', 'brule', 'eau', 'toit']) c[q].splice(k, 1);
      c.nx = c.ny = c.px = c.py = null;
    };
    while (c.x.length && c.brule[0] >= 1) oter(0);
    while (c.x.length && c.brule.at(-1) >= 1) oter(c.x.length - 1);
    if (c.x.length < 3) {
      for (const a of c.att) a?.b?.B.setAwake(true);
      m.cordes.splice(m.cordes.indexOf(c), 1);
      return;
    }
    const k = c.brule.findIndex((b, i) => b >= 1 && i > 0 && i < c.x.length - 1);
    if (k > 0) m.coupe(c, k);
  }
  /* où en est l'étincelle d'une mèche : entre le brin qui brûle et son voisin encore sec, elle avance sans s'arrêter aux nœuds. sens : vers où elle court */
  function fronts(c) {
    const F = [];
    c.brule.forEach((b, i) => {
      if (!b || b >= 1) return;
      for (const s of [-1, 1]) {
        const j = i + s;
        if (j < 0 || j >= c.x.length || c.brule[j] || c.eau[j] > HUMIDE) continue;
        const k = Math.min(1, b / c.passe);
        const l = Math.hypot(c.x[j] - c.x[i], c.y[j] - c.y[i]) || 1;
        F.push({ x: lp(c.x[i], c.x[j], k), y: lp(c.y[i], c.y[j], k), u: (c.x[j] - c.x[i]) / l, v: (c.y[j] - c.y[i]) / l });
      }
    });
    /* le dernier brin finit sur place */
    const i = F.length ? -1 : c.brule.findLastIndex(b => b > 0 && b < 1);
    if (i >= 0) F.push({ x: c.x[i], y: c.y[i], u: 0, v: 0 });
    return F;
  }
  /* un feu qui touche une chose sèche la prend aussi */
  function gagner() {
    const L = seches();
    for (const f of m.flammes)
      for (const c of L) {
        if (c === f.c) continue;
        for (let k = 0; k < c.x.length; k += 1)
          if (!c.brule[k] && c.eau[k] <= HUMIDE && Math.hypot(c.x[k] - f.x, c.y[k] - f.y) < f.r) {
            c.brule[k] = 0.001;
            break;
          }
      }
    for (const b of batons()) if (m.flammes.some(f => Math.hypot(f.x - b.x, f.y - b.y) < 9)) armer(b, 0.3);
  }
  const armer = (b, d) => {
    if ((b.eau || 0) > HUMIDE || b.part != null) return;
    b.part = d;
  };
  m.armer = armer;

  /* ── L'EXPLOSION ── un souffle. Il défait les murs, pousse ce qui est posé, met le feu aux cordes sèches ; et l'éclair attire l'eau, comme toute lumière. Elle, il la renverse. */
  m.sauter = (x, y, R = 66) => {
    const voit = (u, v) => {
        const h = m.sonde(x, y - 3, u, v);
        return !h || Math.hypot(h.x - u, h.y - v) < 12;
      },
      souffle = (u, v, force) => {
        const d = Math.hypot(u - x, v - y) || 1,
          k = Math.max(0, 1 - d / R);
        return [((u - x) / d) * k * force, ((v - y) / d) * k * force - k * force * 0.45, k];
      };
    for (const mur of m.murs)
      for (const b of [...mur.blocs]) {
        const [vx, vy, k] = souffle(b.x, b.y, 300);
        if (k <= 0.12) continue;
        m.desceller(b, vx, vy);
        /* de près, les pierres ne partent pas entières */
        if (k > 0.3) for (const q of m.briser(b, 60)) if (k > 0.55) m.briser(q, 60);
      }
    for (const b of [...m.corps]) {
      if (b.fixe || b.fantome || b.B.getType() !== 'dynamic') continue;
      const [vx, vy, k] = souffle(b.x, b.y, 330 / (1 + b.masse * 0.25));
      if (k <= 0 || !voit(b.x, b.y)) continue;
      if (b.k === 'dynamite') armer(b, 0.1);
      const v = b.B.getLinearVelocity();
      b.B.setLinearVelocity(V2(v.x + vx * S, v.y + vy * S));
      b.B.setAwake(true);
    }
    for (const c of m.cordes)
      for (let i = 0; i < c.x.length; i++) {
        const [vx, vy, k] = souffle(c.x[i], c.y[i], 420);
        if (k <= 0) continue;
        c.dort = 0;
        c.vx[i] += vx;
        c.vy[i] += vy;
        if (k > 0.45 && c.brule && !c.brule[i] && c.eau[i] <= HUMIDE) c.brule[i] = 0.001;
      }
    const P = m.elle;
    if (P) {
      const [, , k] = souffle(P.x, P.y - 16, 1);
      if (k > 0.1 && voit(P.x, P.y - 16)) P.assommer(Math.sign(P.x - x) || 1);
    }
    m.onde(x, 150);
    m.appels.push([x, y - 26, 1500]);
    m.eclair = 0.5;
    m.secousse = 1;
    m.eclats.push({ x, y, t: 0, boum: R, duree: 1.5 });
    m.sons.push('boum');
  };
  m.flamber = dt => {
    m.flammes = [];
    for (const c of seches()) courir(c, dt);
    for (const q of m.braises) {
      q.t += dt;
      q.vy += 170 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (m.dist(q.x, q.y) < 0.4) {
        q.vy = -Math.abs(q.vy) * 0.25;
        q.vx *= 0.6;
        q.y -= 0.5;
      }
    }
    m.braises = m.braises.filter(q => q.t < q.d);
    for (const c of seches()) {
      if (c.meche) {
        c.brule.forEach((k, i) => k > 0 && k < 1 && m.flammes.push({ x: c.x[i], y: c.y[i], r: 6, c, k, meche: 1 }));
        for (const { x, y, u, v } of fronts(c)) {
          m.flammes.push({ x, y, r: 6, c, k: 0.5, meche: 1, tete: 1 });
          const [e, w] = [20 + Math.random() * 40, (Math.random() - 0.5) * 34];
          m.braises.push({ x, y, vx: -u * e + w, vy: -v * e - 14 - Math.random() * 38, t: 0, d: 0.2 + Math.random() * 0.34 });
        }
        continue;
      }
      let vu = -9;
      for (let i = 0; i < c.x.length; i++)
        if (c.brule[i] > 0 && c.brule[i] < 1) {
          m.flammes.push({ x: c.x[i], y: c.y[i], r: 6, c, k: c.brule[i], tete: i - vu > 6 });
          if (i - vu > 6) vu = i;
        }
    }
    for (const t of m.torches) if (t.feu) m.flammes.push({ x: t.x, y: t.y, r: 9, torche: 1 });
    gagner();
    m.flammes = m.flammes.filter(f => !f.torche);
    for (const b of batons()) {
      b.eau = mouiller(b.eau || 0, b.x, b.y, abri(b.x, b.y - b.h), dt);
      if (b.eau > HUMIDE && b.part != null) {
        b.part = null;
        vapeur(b.x, b.y - 4);
      }
      if (b.part == null || (b.part -= dt) > 0) continue;
      const { x, y } = b;
      m.retire(b);
      m.sauter(x, y, b.souffle);
    }
    if (m.eclair > 0 && (m.eclair -= dt) <= 0) m.appels.pop();
    m.secousse = Math.max(0, m.secousse - dt * 2.2);
  };
}
