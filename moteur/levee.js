/* ═════════════ L'EAU EN L'AIR ═════════════
   L'eau va à la lumière. D'ordinaire elle se bombe, et son poids la retient. Mais il y a des eaux si vieilles, dans le noir, qu'elles quittent leur lit : la lumière les lève, et les porte.
   Une seule règle : une lumière porte autant d'eau qu'elle est grande. La lanterne, une goutte ; une lampe, une flaque ; une très grande lampe, un lac.
   porte : ce qu'elle peut tenir, en pixels carrés d'eau (porte d'une torche ou d'une lampe ; sc.porte pour la lanterne). De là viennent aussi sa portée, et la bulle d'air qu'elle garde autour d'elle.
   Deux lumières qui se voient se partagent l'eau, à parts égales : rien d'autre à savoir. Que la roche passe entre elles, et chacune garde ce qu'elle a. Qu'une des deux s'éteigne, et tout va à celle qui reste.
   L'eau levée est faite de billes qui se serrent et se retiennent, comme un vrai liquide : elle fait le tour de la lampe, la suit si on la déplace, s'écrase contre la roche. Rien ne se perd : ce qui quitte un bassin est dans l'air, ce que la lumière lâche redevient des gouttes. */
function Levee(m, sc) {
  const { dist, eau } = m,
    billes = (m.billes = []),
    PORTEUSES = new Map(),
    TIRE = 620, // comme elle attire
    PEND = 0.045, // ce qui reste du poids : beaucoup d'eau pend un peu ; une goutte tourne autour de la flamme
    CEDE = 0.075, // la part de sa charge qu'une lumière cède à une autre, par seconde (s.cede, si elle a la sienne)
    LIEN = 1.6, // jusqu'où deux billes se retiennent, en diamètres
    PRESSE = 500, // l'eau cherche son niveau : là où il y en a trop autour de la lampe, elle en fait le tour
    PARTS = 18; // en combien de parts on regarde ce tour
  const large = a => 1.0746 * Math.sqrt(a); // le diamètre d'une bille : serrées, elles occupent juste leur eau
  /* la roche ne laisse pas passer la lumière */
  const clair = (l, x, y) => {
    const n = Math.ceil(Math.hypot(x - l.x, y - l.y) / 5);
    for (let i = 1; i < n; i++) if (dist(lp(l.x, x, i / n), lp(l.y, y, i / n)) < 0) return false;
    return true;
  };
  m.clair = clair;
  function regarder(dt) {
    for (const l of PORTEUSES.values()) l.feu = 0;
    for (const s of [m.lampe, ...m.torches, ...m.fanaux]) {
      const porte = (s === m.lampe ? sc.porte : s.porte) || 0;
      if (!porte) continue;
      let l = PORTEUSES.get(s);
      if (!l) PORTEUSES.set(s, (l = { s, x: s.x, y: s.y, vx: 0, vy: 0, du: 0, depuis: 0 }));
      l.vx = lp(l.vx, (s.x - l.x) / dt, 0.3);
      l.vy = lp(l.vy, (s.y - l.y) / dt, 0.3);
      l.x = s.x;
      l.y = s.y;
      l.porte = porte;
      l.R = s.portee || 60 + 2.2 * Math.sqrt(porte);
      l.part = s.cede || CEDE;
      l.r0 = 8 + 0.1 * Math.sqrt(porte);
      l.grain = s.grain || cl(porte / 200, 12, 70);
      l.feu = s.feu;
      l.lien = s.lien || l.R + l.r0 + 0.6 * Math.sqrt(porte);
      l.depuis = s.feu ? l.depuis + dt : 0;
      l.tient = 0;
    }
    for (const q of billes) q.l.tient += q.a;
    /* jusqu'où va son eau : la bulle d'air, et tout ce qu'elle tient autour */
    for (const l of PORTEUSES.values()) l.rayon = Math.sqrt(l.r0 * l.r0 + (l.tient * 1.12) / Math.PI);
  }
  /* celles qui se voient : assez près, et rien entre elles. On n'y regarde pas à chaque pas. */
  let paires = [];
  function relier() {
    const L = [...PORTEUSES.values()].filter(l => l.feu && l.depuis > 0.3);
    paires = L.flatMap((a, i) =>
      L.slice(i + 1)
        .filter(b => Math.hypot(a.x - b.x, a.y - b.y) < Math.min(a.lien, b.lien) && clair(a, b.x, b.y))
        .map(b => [a, b]),
    );
  }
  m.liens = () => paires;
  /* b peut-elle prendre cette eau ? Elle la voit, et il lui reste de la place. */
  const prendrait = (b, q) =>
    b.feu && b.depuis > 0.3 && b.tient + q.a <= b.porte && Math.hypot(q.x - b.x, q.y - b.y) < b.R && clair(b, q.x, q.y);
  const passer = (q, b) => {
    q.l.tient -= q.a;
    b.tient += q.a;
    q.l = b;
    q.cache = 0;
  };
  /* de l'eau de a, la plus proche de b s'en va la première */
  const premiere = (a, b) => {
    let p = null,
      d = Infinity;
    for (const q of billes) {
      const e = q.l === a && !q.vole ? Math.hypot(q.x - b.x, q.y - b.y) : Infinity;
      if (e < d) [p, d] = [q, e];
    }
    return p;
  };
  /* de : la lampe qu'elle quitte */
  const envoyer = (q, b) => {
    q.de = q.l;
    passer(q, b);
    q.vole = 1;
  };
  /* en chemin, elle rencontre l'eau d'une autre lampe : elle s'y fond, et celle-ci en rend autant de l'autre côté. La flamme garde son air. */
  const relayer = q => {
    for (const o of PORTEUSES.values()) {
      if (!o.feu || o === q.l || o === q.de || Math.hypot(q.x - o.x, q.y - o.y) > Math.max(o.rayon, o.r0 + q.d)) continue;
      const { l } = q,
        p = premiere(o, l);
      passer(q, o);
      q.vole = 0;
      if (p) envoyer(p, l);
      return;
    }
  };
  /* de la plus pleine à l'autre, un filet, jusqu'à ce qu'elles soient égales */
  function partager(dt) {
    if (tour % 8 === 0) relier();
    for (const c of paires) {
      const [a, b] = c[0].tient / c[0].porte >= c[1].tient / c[1].porte ? c : [c[1], c[0]];
      if (!a.feu || !b.feu || a.tient / a.porte - b.tient / b.porte < (1.5 * b.grain) / b.porte) {
        c.du = 0;
        continue;
      }
      c.du = Math.min((c.du || 0) + b.porte * b.part * dt, 2 * b.grain);
      while (c.du >= b.grain) {
        const p = premiere(a, b);
        c.du -= b.grain;
        if (!p || b.tient + p.a > b.porte) break;
        envoyer(p, b);
      }
    }
  }
  /* un filet monte de la surface, d'abord maigre, puis plus fort */
  function lever(l, dt) {
    const reste = l.porte - l.tient;
    if (l.depuis < 0.6 || reste < 4) return;
    l.du = Math.min(l.du + l.porte * 0.6 * cl((l.depuis - 0.6) / 1.4, 0.1, 1) * dt, 4 * l.grain);
    if (l.du < Math.min(l.grain, reste)) return;
    const L = eau
      .nappes(l.x - l.R, l.x + l.R, l.y)
      .filter(q => q.fond - q.haut > 0.3 && Math.hypot(q.x - l.x, q.haut - l.y) < l.R);
    while (l.du >= Math.min(l.grain, l.porte - l.tient) && l.porte - l.tient >= 4 && L.length) {
      /* là où elle en est le plus près */
      const x = l.x + (Math.random() + Math.random() - 1) * (6 + 0.12 * l.R),
        i = L.reduce((b, q, k) => (Math.abs(q.x - x) < Math.abs(L[b].x - x) ? k : b), 0),
        q = L[i];
      if (!clair(l, q.x, q.haut - 3)) {
        L.splice(i, 1);
        continue;
      }
      const veut = Math.min(l.grain, l.porte - l.tient),
        autour = L.filter(o => Math.abs(o.x - q.x) < 14 && Math.abs(o.haut - q.haut) < 14);
      let a = 0;
      for (const o of autour) a += eau.oter(o.k, veut / autour.length);
      l.du -= veut;
      if (a < 0.8) {
        eau.remettre(q.k, a);
        L.splice(i, 1);
        continue;
      }
      tenir(l, { x: q.x + (Math.random() - 0.5) * 3, y: q.haut - large(a) / 2, vx: 0, vy: -70, a });
    }
  }
  const tenir = (l, { x, y, vx, vy, a }) => {
    billes.push({ x, y, vx, vy, a, l, d: large(a), cache: 0, seul: 0 });
    l.tient += a;
  };
  /* une goutte se fond dans l'eau qu'elle touche ; seule, elle fait sa bille */
  const recevoir = (l, q) => {
    const b = billes.find(b => b.l === l && b.a < 1.5 * l.grain && q.a < 0.3 * b.a && Math.hypot(b.x - q.x, b.y - q.y) < b.d);
    if (!b) return tenir(l, q);
    const k = q.a / (b.a + q.a);
    Object.assign(b, { a: b.a + q.a, vx: lp(b.vx, q.vx, k), vy: lp(b.vy, q.vy, k) });
    b.d = large(b.a);
    l.tient += q.a;
  };
  /* une goutte qui tombe à sa portée change de route. Dans l'eau qu'une lumière tient déjà, elle s'y mêle, même s'il n'y a plus de place : la flamme garde son air. */
  function cueillir() {
    const G = eau.gouttes;
    for (let i = G.length - 1; i >= 0; i--) {
      const q = G[i];
      if (q.lache > 0) q.lache -= 1 / 60;
      for (const l of PORTEUSES.values()) {
        if (!l.feu || l.depuis < 0.3) continue;
        const loin = Math.hypot(q.x - l.x, q.y - l.y),
          mele = l.tient > 60 && loin < l.rayon * 0.9;
        if (!mele && (q.lache > 0 || q.a > l.porte - l.tient || loin > l.R)) continue;
        if (!clair(l, q.x, q.y)) continue;
        G.splice(i, 1);
        recevoir(l, q);
        break;
      }
    }
  }
  const lacher = i => {
    const [q] = billes.splice(i, 1);
    q.l.tient -= q.a;
    eau.lacher(q);
  };
  /* ce qu'elle a de trop goutte par-dessous */
  const deborder = l => {
    if (l.tient < l.porte + 2 * l.grain) return;
    const i = billes.reduce((k, q, j) => (q.l === l && !q.vole && (k < 0 || q.y > billes[k].y) ? j : k), -1);
    if (i >= 0) lacher(i);
  };
  /* combien il y en a tout autour de chaque lampe, part par part */
  const repartir = () => {
    for (const l of PORTEUSES.values()) (l.tour ??= new Float32Array(PARTS)).fill(0);
    for (const q of billes) {
      if (q.vole) continue;
      const k = ((Math.atan2(q.y - q.l.y, q.x - q.l.x) / 6.2832 + 1) % 1) * PARTS;
      q.k = k;
      q.l.tour[Math.floor(k) % PARTS] += q.a;
    }
  };
  /* ce que chaque lumière fait à l'eau qu'elle porte */
  function porter(dt) {
    repartir();
    for (const q of billes) {
      const { l } = q,
        dx = l.x - q.x,
        dy = l.y - q.y,
        d = Math.hypot(dx, dy) || 1,
        e = d - l.r0 - q.d / 2,
        f = TIRE * cl(e / 26, 0, 1),
        [c, s] = [dx / d, dy / d],
        /* de quel côté il y en a le moins : elle y glisse, le long de la lampe */
        T = l.tour,
        k = Math.floor(q.k || 0),
        P = i => T[(k + i + PARTS) % PARTS],
        pousse = q.vole ? 0 : (PRESSE * cl(((P(-2) + P(-1) - P(1) - P(2)) * PARTS) / (l.tient + 1), -2, 2)) / 2,
        frein = Math.min(1, 3.4 * dt);
      q.vx += (c * f + s * (pousse - 9)) * dt + (l.vx - q.vx) * frein;
      q.vy += (s * f - c * (pousse - 9) + GRAV * PEND * Math.min(1, l.tient / 900)) * dt + (l.vy - q.vy) * frein;
      q.ax = q.x;
      q.ay = q.y;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
    }
  }
  /* les billes se serrent sans se recouvrir, et se retiennent un peu */
  function serrer() {
    const C = LIEN * billes.reduce((d, q) => Math.max(d, q.d), 0),
      T = new Map(),
      cle = (i, j) => i * 4096 + j;
    billes.forEach((q, i) => {
      q.i = Math.floor(q.x / C);
      q.j = Math.floor(q.y / C);
      const k = cle(q.i, q.j);
      T.has(k) ? T.get(k).push(i) : T.set(k, [i]);
    });
    for (let i = 0; i < billes.length; i++) {
      const p = billes[i];
      for (let u = -1; u < 2; u++)
        for (let v = -1; v < 2; v++)
          for (const j of T.get(cle(p.i + u, p.j + v)) || []) {
            if (j <= i) continue;
            const q = billes[j],
              D = (p.d + q.d) / 2,
              dx = q.x - p.x,
              dy = q.y - p.y,
              d = Math.hypot(dx, dy) || 0.01;
            if (d > LIEN * D) continue;
            const f = ((d < D ? 0.5 : 0.012) * (d - D)) / d,
              k = q.a / (p.a + q.a);
            p.x += dx * f * k;
            p.y += dy * f * k;
            q.x -= dx * f * (1 - k);
            q.y -= dy * f * (1 - k);
          }
    }
    for (const q of billes) {
      /* jusqu'au verre, elle ne vient pas : la flamme garde son air */
      const dx = q.x - q.l.x,
        dy = q.y - q.l.y,
        d = Math.hypot(dx, dy) || 1,
        k = Math.max(0, q.l.r0 + q.d / 2 - d) / d;
      q.x += dx * k;
      q.y += dy * k;
      const e = 0.45 * q.d - dist(q.x, q.y);
      if (e <= 0) continue;
      const [a, b] = m.pente(q.x, q.y);
      q.x += a * e;
      q.y += b * e;
    }
  }
  let tour = 0;
  /* les cercles d'eau : { x, y, s (la lumière), feu, porte, tient, rayon } */
  m.cercles = () => [...PORTEUSES.values()];
  m.levee = dt => {
    if (!billes.length && !sc.porte && ![...m.torches, ...m.fanaux].some(t => t.porte)) return;
    tour++;
    regarder(dt);
    cueillir();
    for (const l of PORTEUSES.values()) if (l.feu) (lever(l, dt), deborder(l));
    if (!billes.length) return;
    partager(dt);
    for (const q of billes) if (q.vole) relayer(q);
    for (let t = 0; t < 2; t++) {
      porter(dt / 2);
      serrer();
      serrer();
      for (const q of billes) {
        q.vx = ((q.x - q.ax) / dt) * 2;
        q.vy = ((q.y - q.ay) / dt) * 2;
      }
    }
    /* éteinte, trop loin, ou derrière la roche : elle ne tient plus rien. Une autre lumière prend ce qu'elle voit ; le reste tombe. */
    for (let i = billes.length - 1; i >= 0; i--) {
      const q = billes[i],
        { l } = q;
      if ((i + tour) % 12 === 0) q.cache = clair(l, q.x, q.y) ? 0 : q.cache + 0.2;
      const loin = Math.hypot(q.x - l.x, q.y - l.y);
      if (q.vole && loin < Math.max(l.rayon, l.r0 + q.d * 4)) q.vole = 0;
      if (l.feu && q.cache <= 0.5 && (q.vole || loin <= l.R * 1.3)) continue;
      const b = [...PORTEUSES.values()].find(o => o !== l && prendrait(o, q));
      if (b) passer(q, b);
      else lacher(i);
    }
  };
  /* est-on dans l'eau que porte une autre lumière ? Une goutte n'y suffit pas : ce n'est de l'eau que s'il y en a. */
  m.enLair = (x, y, sauf) => billes.some(q => q.l.s !== sauf && q.l.tient > 60 && Math.hypot(q.x - x, q.y - y) < q.d * 0.6 + 2);
}
