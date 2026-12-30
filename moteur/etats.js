/* ═════════════ LES TROIS ÉTATS DE L'EAU ═════════════
   L'eau reste celle d'eau.js. Ici, elle change d'état, et rien ne se perd : ce qui gèle, ce qui s'envole et ce qui flotte autour d'une lampe est compté.
   glace   : une lumière froide fige l'eau qu'elle éclaire, dans la forme qu'elle avait. Tant qu'elle brille, la nappe tient d'un bloc ; éteinte, il reste des glaçons.
             Un glaçon flotte, se pousse et se porte. Près d'une flamme il fond, et rend son eau là où il est.
             sc.froids : { x, y, R (portée), pas (largeur d'un glaçon), ep (épaisseur), but }
   vapeur  : une plaque chaude fait bouillir l'eau posée dessus. La vapeur monte, longe les plafonds, entre dans les tuyaux ; au froid, ou lasse, elle redevient pluie.
             sc.chauds : { x0, x1, y (le dessus de la plaque), debit, but } · sc.tuyaux : [[x, y, x, y…]…], d'un bout à l'autre
   grande lampe : une lumière si forte que l'eau quitte son lit et s'enroule autour. Éteinte, tout retombe.
             sc.grandes : { x, y, portee, max (ce qu'elle peut tenir), debit, but }
   Un levier les commande comme le reste : agit: [['froids', 0]], [['chauds', 0]], [['grandes', 0]]. */
const GLACE = 0.92; // ce que pèse la glace : elle flotte, à peine
MATIERE.glace = { mu: 0.16, v: 1 };
function Etats(m, sc) {
  const { eau } = m;
  const vers = (k, but, pas) => (k < but ? Math.min(but, k + pas) : Math.max(but, k - pas));
  const aire = r => Math.PI * r * r;
  const froids = (m.froids = (sc.froids || []).map(o => ({ R: 44, pas: 14, ep: 12, but: 0, k: 0, pris: [], ...o })));
  const chauds = (m.chauds = (sc.chauds || []).map(o => ({ debit: 190, but: 0, k: 0, reste: 0, ...o })));
  const grandes = (m.grandes = (sc.grandes || []).map(o => ({
    portee: 150,
    max: 5000,
    debit: 900,
    but: 0,
    k: 0,
    V: 0,
    brins: [],
    ...o,
  })));
  const vapeurs = (m.vapeurs = []);
  const tuyaux = (m.tuyaux = (sc.tuyaux || []).map(p => {
    const S = [0];
    for (let i = 2; i < p.length; i += 2) S.push(S.at(-1) + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]));
    return { p, S, l: S.at(-1) };
  }));

  /* ── LA GLACE ── */
  /* de quoi remplir ses bras, pas plus */
  const portable = b => b.w < 19 && b.h < 24;
  /* un glaçon est taillé dans la nappe : son dessus garde la pente de l'eau */
  function habiller(b) {
    b.glacon = 1;
    b.eau0 ??= b.w * b.h * GLACE;
    b.reste = b.eau0;
    b.givre = 0;
    b.taille = 1;
    b.forme = b.contour;
    b.fondu = 0;
    b.dessin = peindreGlacon;
    b.F.setFriction(0.1);
    b.petit = !b.fixe && portable(b) ? 1 : 0;
  }
  /* l'eau libre sous la lampe, nappe par nappe : ni prise, ni occupée par quelqu'un ou quelque chose */
  function nappesLibres(f) {
    const gene = [...m.corps.filter(b => !b.lampe && !b.menu && !b.fantome && !f.pris.includes(b)), ...(m.presences || [])];
    const occupee = q =>
      gene.some(b => Math.abs(b.x - q.x) < b.w / 2 + 1 && Math.abs(b.y - q.haut - f.ep / 2) < (b.h * 0.9 + f.ep * 0.9) / 2);
    /* un film sur la pierre et l'eau du bassin sont deux nappes : l'un ne compte pas dans les glaçons de l'autre */
    const mince = q => q.fond - q.haut < 5;
    const L = [];
    for (const q of eau.nappes(f.x - f.R, f.x + f.R, f.y - 6)) {
      if (
        q.haut > f.y + f.R * 1.1 ||
        m.dist(q.x, Math.min(q.haut + 2, (q.haut + q.fond) / 2)) <= 0 ||
        eau.gelee(q.k) ||
        occupee(q)
      )
        continue;
      const p = L.at(-1)?.at(-1);
      if (p && q.x - p.x < 4 && Math.abs(q.calme - p.calme) < 6 && mince(p) === mince(q)) L.at(-1).push(q);
      else L.push([q]);
    }
    return L;
  }
  /* où finit cette nappe du côté s : à l'arête du glaçon voisin, au rocher, ou là où elle est prise par autre chose → [x, y, voisin] */
  function rive(f, C, s) {
    const q = s > 0 ? C.at(-1) : C[0];
    const i = s > 0 ? 0 : 1;
    const bout = q.x + s * 1.5;
    for (const b of f.pris) {
      const [x, y] = m.monter(b, ...b.contour[i]);
      if (Math.abs(x - bout) < 3 && Math.abs(y - q.haut) < f.ep * 1.5) return [x, y, b];
    }
    for (let u = 0; u < 4; u += 0.25)
      if (m.dist(q.x + s * u, q.calme + 2) <= 0) return [q.x + s * u, quai(q.x + s * (u + 1), q.calme)];
    return [bout, q.calme];
  }
  /* contre un quai, la glace n'en dépasse pas : on y monte de plain-pied */
  function quai(x, y) {
    for (let q = y; q < y + 9; q += 0.5) if (m.dist(x, q) < 0.4 && m.dist(x, q - 1.5) > 0.4) return Math.max(y, q);
    return y;
  }
  /* la glace remplace l'eau de ces colonnes, sur l'épaisseur e */
  const prendre = (C, S) => C.reduce((v, q) => v + eau.oter(q.k, (S * GLACE) / C.length), 0);
  /* l'eau qui déborde sur la glace gèle avec elle : ce givre retourne au bassin quand la lampe s'éteint */
  function givrer(C, [, yg, bg], [, yd, bd]) {
    if (!bg && !bd) return;
    const bord = Math.max(bg ? yg : -1e9, bd ? yd : -1e9);
    const film = C[0].fond - C[0].haut < 5;
    for (const q of C) {
      const trop = film ? 1e9 : (bord - q.haut) * 1.5;
      if (trop > 0.4) (bg || bd).givre += eau.oter(q.k, trop);
    }
    return film;
  }
  /* un glaçon, d'une arête à l'autre */
  function tailler(f, C, [g, yg], [d, yd]) {
    const haut = Math.min(yg, yd);
    const creux = Math.max(yg, yd);
    const bas = Math.min(creux + f.ep, ...C.map(q => q.fond - 0.4));
    if (bas - creux < 3) return;
    const [cx, cy] = [(g + d) / 2, (haut + bas) / 2];
    const cases = C.map(q => q.k);
    const eau0 = prendre(C, (d - g) * (bas - (yg + yd) / 2));
    eau.couvrir(cases, bas, creux);
    const b = m.ajoute({
      k: 'glacon',
      mat: 'glace',
      d: GLACE,
      x: cx,
      y: cy,
      fixe: 1,
      anneaux: [],
      eau0,
      cases,
      contour: [
        [g - cx, yg - cy],
        [d - cx, yd - cy],
        [d - cx, bas - cy],
        [g - cx, bas - cy],
      ],
    });
    habiller(b);
    f.pris.push(b);
    m.sons.push(['choc', 0.16, 'pierre']);
  }
  /* une fente trop mince pour un glaçon : le voisin s'étire jusqu'à l'autre bord */
  function etirer(b, C, s, [x, y]) {
    const [i, k] = s > 0 ? [1, 2] : [0, 3];
    const l = x - b.x - b.contour[i][0];
    const contour = b.contour.map(p => [...p]);
    contour[i] = [contour[i][0] + l, y - b.y];
    contour[k] = [contour[k][0] + l, contour[k][1]];
    const q = prendre(C, Math.abs(l) * (contour[k][1] - contour[i][1]));
    b.eau0 += q;
    b.reste += q;
    b.cases.push(...C.map(q => q.k));
    eau.couvrir(b.cases, b.y + contour[k][1], b.y + Math.max(contour[0][1], contour[1][1]));
    m.pose(b, b.x + l / 2, b.y, 1);
    m.reforme(
      b,
      contour.map(([u, v]) => [u - l / 2, v]),
    );
    b.forme = b.contour;
    b.fendu = 0;
  }
  /* pris, un glaçon tient toute la profondeur du bassin ; libre, l'eau passe aussi derrière lui. Cette eau-là gèle avec lui, et retourne au bassin quand il se détache. */
  function epaissir(b, C) {
    const q = prendre(C, (b.reste / eau.PLACE - b.reste) / GLACE);
    b.eau0 *= 1 + q / b.reste;
    b.reste += q;
  }
  function amincir(b) {
    const q = b.reste * (1 - eau.PLACE);
    for (const k of b.cases) eau.remettre(k, (q + b.givre) / b.cases.length);
    b.givre = 0;
    b.eau0 *= eau.PLACE;
    b.reste -= q;
  }
  /* la glace se fend entre les glaçons : sans ce jeu, taillés bord à bord, ils resteraient coincés entre les murs */
  const JEU = 1;
  function detacher(b) {
    eau.couvrir(b.cases);
    amincir(b);
    b.fixe = 0;
    b.B.setType('dynamic');
    if (!b.fendu && b.w > 3) {
      const k = 1 - JEU / b.w;
      m.reforme(
        b,
        b.contour.map(([x, y]) => [x * k, y]),
      );
      b.forme = b.forme.map(([x, y]) => [x * k, y]);
    }
    b.fendu = 1;
    b.B.setAwake(true);
    b.masse = b.B.getMass();
    b.petit = portable(b) ? 1 : 0;
  }
  /* les glaçons qui flottent sous la lampe sont repris comme ils sont, un peu penchés s'ils l'étaient, et tous ensemble : l'un après l'autre, les premiers chasseraient l'eau sous les derniers. Renversé, un glaçon reste libre. */
  function reprendre(f) {
    for (const b of m.corps) {
      if (!b.glacon || b.fixe || b.fantome || !(b.sub?.part > 0.3) || b.c < 0.88 || Math.hypot(...m.vitesse(b)) > 20) continue;
      if (Math.abs(b.x - f.x) > f.R || b.y > f.y + f.R * 1.2 || !m.corps.includes(b)) continue;
      const C = eau.nappes(b.x - b.w / 2, b.x + b.w / 2, f.y - 6).filter(q => !eau.gelee(q.k));
      if (C.length * 3 < b.w * 0.5) continue;
      b.fixe = 1;
      b.petit = 0;
      b.cases = C.map(q => q.k);
      epaissir(b, C);
      m.pose(b, b.x, b.y, 1, Math.asin(b.s));
      eau.couvrir(b.cases, b.y + b.h / 2, b.y + Math.max(b.contour[0][1], b.contour[1][1]));
      f.pris.push(b);
    }
  }
  function geler(f, dt) {
    f.k = vers(f.k, f.but, dt / 1.2);
    f.pris = f.pris.filter(b => m.corps.includes(b) || eau.couvrir(b.cases));
    if (f.k <= 0) {
      if (f.pris.length) m.sons.push(['choc', 0.4, 'pierre']);
      f.pris.forEach(detacher);
      f.pris = [];
      return;
    }
    if (!f.but || (f.att = (f.att || 0) - dt) > 0) return;
    f.att = 0.1;
    reprendre(f);
    /* chaque nappe libre se partage en glaçons égaux, bord à bord ; le givre gagne de proche en proche */
    for (const C of nappesLibres(f)) {
      const [G, D] = [rive(f, C, -1), rive(f, C, 1)];
      const l = D[0] - G[0];
      const n = Math.max(1, Math.ceil(l / f.pas - 0.2));
      if (givrer(C, G, D)) continue;
      const droit = b => b && Math.abs(b.s) < 0.02;
      if (l < f.pas * 0.45 && (droit(G[2]) || droit(D[2]))) {
        droit(G[2]) ? etirer(G[2], C, 1, D) : etirer(D[2], C, -1, G);
        continue;
      }
      if (l < 2) continue;
      const arete = i => {
        if (!i || i === n) return i ? D : G;
        const x = lp(G[0], D[0], i / n);
        const p = C.filter(q => Math.abs(q.x - x) < 3.1);
        return [x, p.reduce((v, q) => v + q.calme, 0) / p.length];
      };
      const A = Array.from({ length: n + 1 }, (_, i) => arete(i));
      for (let i = 0; i < n; i++)
        if (Math.abs((A[i][0] + A[i + 1][0]) / 2 - f.x) < f.R * f.k)
          tailler(
            f,
            C.filter(q => (!i || q.x >= A[i][0]) && (i === n - 1 || q.x < A[i + 1][0])),
            A[i],
            A[i + 1],
          );
    }
  }
  const auFroid = (x, y) => froids.some(f => f.k > 0.3 && Math.hypot(x - f.x, y - f.y) < f.R * 1.2);
  /* la chaleur qui touche un glaçon : les flammes toutes proches, et la plaque s'il est posé dessus */
  function chaleur(b) {
    let q = 0;
    const loin = (x, y) => Math.hypot(Math.max(0, Math.abs(x - b.x) - b.w / 2), Math.max(0, Math.abs(y - b.y) - b.h / 2));
    for (const l of m.lumieres)
      if ((l.lampe || l.torche) && !l.grande) q += Math.max(0, 1 - loin(l.x, l.y) / (l.torche ? 44 : 26));
    for (const c of chauds) if (b.x > c.x0 && b.x < c.x1 && Math.abs(b.y + b.h / 2 - c.y) < 7) q += 2.4 * c.k;
    return Math.min(3, q);
  }
  const FONTE = 9; // ce qu'une flamme fond en une seconde
  function fondre(b, dt) {
    if (auFroid(b.x, b.y)) return;
    const q = Math.min(b.reste, chaleur(b) * FONTE * dt);
    if (!q || (b.fantome && b.taille < 0.45)) return;
    b.reste -= q;
    b.fondu += q;
    const fini = b.reste / b.eau0 < 0.09;
    if (fini) b.fondu += b.reste + b.givre;
    if (b.fondu > 3 || fini) {
      if (b.sub) eau.verserA(b.x, b.y, b.fondu, 0);
      else m.verse(b.x + (Math.random() - 0.5) * b.w * 0.8, b.y + b.h / 2 + 1, 0, 8, b.fondu);
      b.fondu = 0;
    }
    if (fini) return m.retire(b);
    const k = Math.sqrt(b.reste / b.eau0);
    if (k < b.taille - 0.05) {
      b.taille = k;
      m.reforme(
        b,
        b.forme.map(([x, y]) => [x * k, y * k]),
      );
    }
  }
  for (const b of m.corps) if (b.k === 'glacon') habiller(b);

  /* ── LA VAPEUR ── */
  const BOUFFEE = 24;
  const souffler = (x, y, a, vx, vy) =>
    vapeurs.push({ x, y, vx, vy, a, t: 0, mur: 0, g: Math.random() * 6.3, r: 5 + Math.random() * 3 });
  function bouillir(c, dt) {
    c.k = vers(c.k, c.but, dt / 2);
    if (c.k <= 0) return;
    const L = eau.nappes(c.x0, c.x1, c.y - 120).filter(q => Math.abs(q.fond - c.y) < 6 && q.fond - q.haut > 0.6);
    if (!L.length) return;
    for (const q of L) c.reste += eau.oter(q.k, Math.min((c.debit * c.k * dt) / L.length, (q.fond - q.haut) * 1.5));
    if (Math.random() < 0.25 * c.k) {
      const q = L[(Math.random() * L.length) | 0];
      m.onde(q.x, -3 - Math.random() * 6);
    }
    while (c.reste > BOUFFEE && vapeurs.length < 170) {
      const q = L[(Math.random() * L.length) | 0];
      souffler(q.x, q.haut - 2, BOUFFEE, (Math.random() - 0.5) * 12, -16);
      c.reste -= BOUFFEE;
    }
  }
  /* un point du tuyau, à la distance s de son premier bout */
  const lelong = (T, s) => {
    let i = 1;
    while (i < T.S.length - 1 && T.S[i] < s) i++;
    const k = cl((s - T.S[i - 1]) / (T.S[i] - T.S[i - 1]), 0, 1);
    const [x, y, u, v] = T.p.slice(i * 2 - 2, i * 2 + 2);
    return [lp(x, u, k), lp(y, v, k), (u - x) / (T.S[i] - T.S[i - 1]), (v - y) / (T.S[i] - T.S[i - 1])];
  };
  const pleuvoir = q => m.verse(q.x, q.y, q.vx * 0.3, 6, q.a);
  function monter(q, dt) {
    q.t += dt;
    if (q.T) {
      /* dans le tuyau : la pression la pousse vers l'autre bout */
      q.s += 105 * dt;
      const sort = q.s >= q.T.l;
      const [x, y, u, v] = lelong(q.T, q.sens > 0 ? q.s : q.T.l - q.s);
      [q.x, q.y] = [x, y];
      if (sort) Object.assign(q, { T: null, sorti: q.T, vx: u * q.sens * 46, vy: v * q.sens * 46, t: Math.min(q.t, 4), mur: 0 });
      return 1;
    }
    let ax = Math.sin(q.t * 1.7 + q.g) * 9 + m.vent * 5;
    let ay = -30;
    for (const T of tuyaux) {
      if (T === q.sorti) continue;
      for (const sens of [1, -1]) {
        const [x, y] = sens > 0 ? T.p : T.p.slice(-2);
        const d = Math.hypot(x - q.x, y - q.y);
        if (d < 8) {
          Object.assign(q, { T, sens, s: 0 });
          return 1;
        }
        if (d < 46 && m.dist((x + q.x) / 2, (y + q.y) / 2) > 0) {
          ax += ((x - q.x) / d) * 60;
          ay += ((y - q.y) / d) * 60;
        }
      }
    }
    /* c'est encore de l'eau : une lumière l'attire un peu */
    for (const l of m.lumieres)
      if (l.lampe || l.torche) {
        const d = Math.hypot(l.x - q.x, l.y - q.y);
        if (d > 12 && d < 80) {
          ax += ((l.x - q.x) / d) * 14;
          ay += ((l.y - q.y) / d) * 10;
        }
      }
    q.vx += (ax - q.vx) * dt * 2.2;
    q.vy += (ay - q.vy) * dt * 2.2;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    const d = m.dist(q.x, q.y);
    if (d < q.r * 0.7) {
      const [a, b] = m.pente(q.x, q.y);
      q.x += a * (q.r * 0.7 - d);
      q.y += b * (q.r * 0.7 - d);
      const v = q.vx * a + q.vy * b;
      if (v < 0) {
        q.vx -= a * v;
        q.vy -= b * v;
      }
      /* contre la pierre elle s'étale, puis elle perle */
      q.mur += dt;
      q.vx += Math.sign(q.vx || q.g - 3) * 14 * dt;
    }
    if (auFroid(q.x, q.y) || q.mur > 4 || q.t > 15 || q.y < m.HT + 6) {
      pleuvoir(q);
      return 0;
    }
    return 1;
  }

  /* ── LA GRANDE LAMPE ── */
  const COEUR = 5; // la place de l'ampoule
  const rayon = g => (g.V > 1 ? Math.sqrt(g.V / Math.PI + COEUR * COEUR) : 0);
  /* la peau de la boule : quelques ondes qui tournent, et que chaque arrivée d'eau relance. Là où un filet la rejoint, elle est tranquille : la jointure ne tremble pas. */
  const MODES = [2, 3, 4, 5];
  const ecart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const peau = (g, a) => {
    let e = 0;
    for (const n of MODES) e += g.onde[n] * Math.cos(n * a - m.t * (1.2 - n * 0.1) + n * n);
    for (const q of g.brins) e *= 1 - Math.min(1, q.f) * Math.exp(-((ecart(a, versLaNappe(g, q)) / 0.7) ** 2));
    return rayon(g) * (1 + e);
  };
  const versLaNappe = (g, q) => Math.atan2(q.y - g.y, q.x - g.x);
  for (const g of grandes) g.onde = Object.fromEntries(MODES.map(n => [n, 0.02]));
  function aimanter(g, dt) {
    g.k = vers(g.k, g.but, dt / 0.7);
    for (const n of MODES) g.onde[n] = lp(g.onde[n], 0.035 / n, dt * 0.8);
    for (const q of g.brins) q.f = lp(q.f, 0, dt * 5);
    if (!g.but) {
      if (g.V > 1 && g.k < 0.6) lacher(g);
      g.brins = g.brins.filter(q => q.f > 0.03);
      return;
    }
    /* ce qu'elle voyait à l'image d'avant */
    const oeil = g.vu;
    if (g.k < 1 || !oeil?.vue) return;
    /* de chaque côté, la nappe la plus proche ; juste dessous, un seul tronc. Pleine, elle n'en prend plus, mais l'eau continue d'y monter et d'en redescendre. */
    const sources = [-1, 1].map(s => {
      let best = null;
      let n0 = g.portee;
      for (let x = g.x + s * 2; Math.abs(x - g.x) < g.portee; x += s * 6) {
        const q = eau.nappe(x, g.y - 20);
        if (!q || q.fond - q.haut < 2.5) continue;
        const d = Math.hypot(x - g.x, q.haut - g.y);
        if (d < n0 && m.voit(oeil, x, q.haut - 3)) {
          n0 = d;
          best = { s, d, ...q };
        }
      }
      return best;
    });
    /* juste sous elle, le filet monte droit ; sinon, du plus près */
    const droit = eau.nappe(g.x, g.y - 20);
    if (droit && droit.fond - droit.haut >= 2.5 && m.voit(oeil, g.x, droit.haut - 3))
      sources.push({ s: 0, d: 0, ...droit, x: g.x });
    const dessous = sources.filter(q => q && Math.abs(q.x - g.x) < 26).sort((a, b) => a.d - b.d)[0];
    for (const q of dessous ? [{ ...dessous, s: 0 }] : sources) {
      if (!q) continue;
      const pris = eau.puiser(q.x, q.haut + 2, Math.min((g.debit / (q.s ? 2 : 1)) * dt, g.max - g.V));
      g.V += pris;
      if (pris > 0) for (const n of MODES) g.onde[n] = Math.min(0.045 / Math.sqrt(n), g.onde[n] + dt * 0.06);
      let b = g.brins.find(o => o.s === q.s);
      if (!b) g.brins.push((b = { s: q.s, x: q.x, y: q.haut, f: 0 }));
      b.x = lp(b.x, q.x, 0.1);
      b.y = lp(b.y, q.calme, 0.1);
      b.f = lp(b.f, q.s ? 1 : 1.5, dt * 9);
    }
  }
  /* elle s'éteint : l'eau garde un instant la forme de la boule, et tombe */
  function lacher(g) {
    const R = rayon(g);
    const n = cl(Math.round(g.V / 70), 6, 70);
    for (let i = 0; i < n; i++) {
      const u = Math.sqrt((i + 0.5) / n) * R * 0.9;
      const a = i * 2.399;
      m.verse(g.x + Math.cos(a) * u, g.y + Math.sin(a) * u, Math.cos(a) * u * 0.5, Math.sin(a) * u * 0.7, g.V / n);
    }
    g.V = 0;
    m.sons.push('plouf');
  }
  /* la boule est de l'eau comme une autre : on y nage, elle éteint une flamme, elle se dessine avec le reste */
  const dans = (x, y, e = 0) =>
    grandes.find(g => g.V > 1 && Math.hypot(x - g.x, y - g.y) < peau(g, Math.atan2(y - g.y, x - g.x)) + e);
  const { dedans, niveau, contours } = m;
  m.dedans = (x, y) => dedans(x, y) || !!dans(x, y) || grandes.some(g => dansUnFilet(g, x, y));
  m.niveau = (x, y, h = 8) => {
    for (const g of grandes) {
      if (dansUnFilet(g, x, y)) return g.y - rayon(g);
      const z = rayon(g) ** 2 - (x - g.x) ** 2;
      if (z <= 0) continue;
      const e = Math.sqrt(z);
      if (y + h >= g.y - e && y <= g.y + e) return g.y - e;
    }
    return niveau(x, y, h);
  };
  m.contours = (xa, xb) => {
    const L = contours(xa, xb);
    for (const g of grandes) {
      if (g.V <= 1) continue;
      L.push(silhouette(g, L));
    }
    return L;
  };
  /* une courbe entre deux points, qui part et arrive dans la direction voulue. n points, sans les bouts. */
  function courbe([x, y], [ux, uy], [X, Y], [vx, vy], n, raide = 0.55) {
    const l = Math.hypot(X - x, Y - y) * raide;
    return Array.from({ length: n }, (_, i) => {
      const k = (i + 1) / (n + 1);
      const [a, b, c, d] = [(1 - k) ** 3, 3 * k * (1 - k) ** 2, 3 * k * k * (1 - k), k ** 3];
      return [a * x + b * (x + ux * l) + c * (X - vx * l) + d * X, a * y + b * (y + uy * l) + c * (Y - vy * l) + d * Y];
    });
  }
  /* le filet d'eau qui monte d'une nappe à la boule : il quitte la nappe tout droit, il entre droit dans la boule. Il ondule au milieu, jamais aux bouts. k : 0 à la nappe, 1 à la boule → [x, y, demi-largeur] */
  const MAILLES = 16;
  function filet(g, q) {
    const a = versLaNappe(g, q);
    const [c, s, R] = [Math.cos(a), Math.sin(a), rayon(g)];
    const bout = [g.x + c * R, g.y + s * R];
    const axe = [[q.x, q.y], ...courbe([q.x, q.y], [0, -1], bout, [-c, -s], MAILLES - 1, 0.4), bout];
    return axe.map(([x, y], i) => {
      const k = i / MAILLES;
      const v = Math.sin(k * Math.PI) ** 2;
      return [
        x + Math.sin(k * 5 - m.t * 3.4) * 1.1 * v * s,
        y - Math.sin(k * 5 - m.t * 3.4) * 1.1 * v * c,
        5 * q.f * (1 + 0.07 * v * Math.sin(k * 8 - m.t * 4.6)),
      ];
    });
  }
  /* la surface d'une nappe, telle qu'elle est dessinée */
  function dessus(nappes, x, y) {
    for (const l of nappes)
      for (let i = 1; i < (l.haut || 0); i++) {
        const [[u, v], [U, W]] = [l[i - 1], l[i]];
        if (x >= u && x < U && Math.abs(v - y) < 12) return lp(v, W, (x - u) / (U - u));
      }
    return y;
  }
  /* la boule et ses filets sont une seule eau : un seul contour. Chaque filet s'évase dans la nappe d'un côté, dans la boule de l'autre. */
  function silhouette(g, nappes) {
    const R = rayon(g);
    const surLaPeau = a => {
      const r = peau(g, a);
      return [g.x + Math.cos(a) * r, g.y + Math.sin(a) * r];
    };
    const F = g.brins
      .filter(q => q.f > 0.05)
      .map(q => ({ q, a: versLaNappe(g, q), o: Math.min(0.95, (5 * q.f + 9) / R) }))
      .sort((u, v) => u.a - v.a);
    const tour = (a, b) => {
      const n = Math.max(1, Math.round((b - a) / 0.11));
      return Array.from({ length: n + 1 }, (_, i) => surLaPeau(lp(a, b, i / n)));
    };
    if (!F.length) return Object.assign(tour(0, 6.2832), { goutte: 1 });
    const l = [];
    F.forEach(({ q, a, o }, i) => {
      const A = filet(g, q);
      const long = Math.hypot(A[0][0] - A[MAILLES][0], A[0][1] - A[MAILLES][1]);
      const [bas, haut] = [cl(9 / long, 0.12, 0.45), 1 - cl(8 / long, 0.12, 0.45)].map(k => Math.round(k * MAILLES));
      /* un bord du filet, du côté s : de la boule à la nappe */
      const bord = s => {
        const J = surLaPeau(a - s * o);
        const cote = A.map(([x, y, w], k) => {
          const [u, v] = [A[Math.max(0, k - 1)], A[Math.min(MAILLES, k + 1)]];
          const d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
          return [x - (s * w * (v[1] - u[1])) / d, y + (s * w * (v[0] - u[0])) / d, (u[0] - v[0]) / d, (u[1] - v[1]) / d];
        });
        const [H, B] = [cote[haut], cote[bas]];
        const x = A[0][0] + s * (5 * q.f + 13);
        const pied = [x, dessus(nappes, x, q.y)];
        return [
          J,
          ...courbe(J, [-Math.sin(a - s * o) * s, Math.cos(a - s * o) * s], H, H.slice(2), 5),
          ...cote.slice(bas, haut + 1).reverse(),
          ...courbe(B, B.slice(2), pied, [s, 0], 5),
          pied,
        ];
      };
      const p = F[(i || F.length) - 1];
      l.push(...tour(p.a + p.o - (i ? 0 : 6.2832), a - o).slice(1, -1), ...bord(1));
      /* sous la nappe, on ne voit rien : le contour s'y referme */
      l.push([A[0][0] + 5 * q.f + 13, q.y + 6], [A[0][0] - 5 * q.f - 13, q.y + 6], ...bord(-1).reverse());
    });
    return Object.assign(
      l.map(p => p.slice(0, 2)),
      { goutte: 1 },
    );
  }
  /* un point pris dans un filet : il fait partie de la boule, et l'eau l'y emporte ; dessous aussi, là où l'eau se rassemble avant de monter */
  const dansUnFilet = (g, x, y) =>
    g.V > 1 &&
    g.brins.some(q => {
      if (q.f < 0.5) return false;
      if (y > q.y) return y < q.y + 40 && Math.abs(x - q.x) < 12 * q.f + 2;
      return filet(g, q).some(([u, v, w]) => Math.hypot(x - u, y - v) < w + 4);
    });

  /* ── tout ce qui se passe en une image ── */
  m.etats = {
    pas(dt) {
      for (const f of froids) geler(f, dt);
      for (const c of chauds) bouillir(c, dt);
      for (const g of grandes) aimanter(g, dt);
      for (const b of [...m.corps]) if (b.glacon) fondre(b, dt);
      for (let i = vapeurs.length - 1; i >= 0; i--) if (!monter(vapeurs[i], dt)) vapeurs.splice(i, 1);
    },
    lumieres: () =>
      grandes
        .filter(g => g.k > 0.3)
        .map(g => ((g.vu = g.lueur), (g.lueur = { x: g.x, y: g.y, R: 96, F: 1500 * g.k, r0: 16, lampe: 1, grande: 1, src: g }))),
    /* toute l'eau qui n'est pas dans une nappe */
    volume: () =>
      m.corps.reduce((v, b) => v + (b.glacon ? b.reste + b.fondu + b.givre : 0), 0) +
      vapeurs.reduce((v, q) => v + q.a, 0) +
      chauds.reduce((v, c) => v + c.reste, 0) +
      grandes.reduce((v, g) => v + g.V, 0),
    dessiner,
    voiler,
  };

  /* ── le dessin ── */
  const [ACIER, ACIER2, ACIER3] = ['#2b3550', '#46536f', '#1a2138'];
  function peindreGlacon(_, b) {
    const pres = Math.max(
      0,
      ...m.lumieres.map(l => 1 - Math.hypot(l.x - b.x, l.y - b.y) / 90),
      ...froids.map(f => f.k * (1 - Math.hypot(f.x - b.x, f.y - b.y) / 100)),
    );
    const c = pres > 0.45 ? ['#9fd6e4', '#c8f0f4', '#6fb0c8', '#effdff'] : ['#6fa9c0', '#96cad8', '#4a86a4', '#c4e8ee'];
    const C = b.contour;
    const P = C.map(([x, y]) => m.monter(b, x, y));
    const en = (u, v) => {
      const [h0, h1] = [lp(P[0][0], P[1][0], u), lp(P[0][1], P[1][1], u)];
      const [b0, b1] = [lp(P[3][0], P[2][0], u), lp(P[3][1], P[2][1], u)];
      return [lp(h0, b0, v), lp(h1, b1, v)];
    };
    poly(c[0], P.flat(), 0.93);
    poly(c[2], [...en(1, 0.16), ...P[2], ...P[3], ...en(0.3, 0.72), ...en(0.72, 0.6)], 0.75);
    poly(c[1], [...en(0.1, 0.24), ...en(0.42, 0.2), ...en(0.2, 0.62), ...en(0.08, 0.7)], 0.8);
    /* le givre du dessus */
    poly(c[3], [...P[0], ...P[1], ...en(1, 0.13), ...en(0.7, 0.2), ...en(0.4, 0.12), ...en(0, 0.18)]);
    if (b.fondu > 0.4 || b.taille < 0.98) {
      const [x, y] = en(0.3 + 0.4 * ((b.eau0 * 7) % 1), 1);
      poly('#bff0f0', [x - 0.7, y, x + 0.7, y, x + 0.5, y + 1.6, x, y + 2.2, x - 0.5, y + 1.6]);
    }
  }
  function dessiner() {
    for (const T of tuyaux) {
      const { p } = T;
      const suivre = (c, w, e = 0) => {
        for (let i = 0; i + 3 < p.length; i += 2) limb(c, p[i] + e, p[i + 1] + e, w, p[i + 2] + e, p[i + 3] + e, w);
      };
      suivre(ACIER3, 5);
      suivre(ACIER, 4.2);
      suivre(ACIER2, 1.1, -1.7);
      /* la vapeur se devine au passage : le métal se couvre de buée */
      for (const q of vapeurs) if (q.T === T) disc('#5f7890', q.x, q.y, 3.4, 3.4, 8);
      for (const s of [0, T.l]) {
        const [x, y, u, v] = lelong(T, s);
        const e = s ? 1 : -1;
        limb(ACIER2, x - u * e * 5, y - v * e * 5, 5.4, x + u * e * 2, y + v * e * 2, 7.4);
        limb(ACIER3, x + u * e * 1.4, y + v * e * 1.4, 6, x + u * e * 2.4, y + v * e * 2.4, 6);
      }
    }
    for (const c of chauds) {
      const { x0, x1, y, k } = c;
      poly(ACIER3, [x0 - 3, y - 1, x1 + 3, y - 1, x1, y + 9, x0, y + 9]);
      const n = Math.round((x1 - x0) / 9);
      for (let i = 0; i < n; i++) {
        const x = lp(x0, x1, (i + 0.5) / n);
        const f = k * (0.8 + 0.2 * Math.sin(m.t * 6 + i * 2));
        poly(ACIER2, [x - 3, y + 1.4, x + 3, y + 1.4, x + 3, y + 6, x - 3, y + 6]);
        if (f > 0.05)
          poly(
            f > 0.55 ? '#ff9a4a' : '#b8482e',
            [x - 2.4, y + 2, x + 2.4, y + 2, x + 2.4, y + 5.4, x - 2.4, y + 5.4],
            Math.min(1, f * 1.4),
          );
      }
    }
    for (const f of froids) {
      const { x, y, k } = f;
      limb(ACIER3, x, y - (f.tige ?? 26), 0.9, x, y - 7, 0.9);
      poly(ACIER, [x - 6, y - 4, x - 3, y - 8, x + 3, y - 8, x + 6, y - 4]);
      poly(ACIER2, [x - 6, y - 4, x + 6, y - 4, x + 5, y - 2.6, x - 5, y - 2.6]);
      const c = k > 0.5 ? ['#7fd0ff', '#e8fbff'] : ['#3a5a80', '#5a80a0'];
      poly(c[0], [x - 3.6, y - 2.6, x + 3.6, y - 2.6, x + 2.4, y + 3, x, y + 6.4, x - 2.4, y + 3]);
      poly(c[1], [x - 1.4, y - 2.6, x + 1, y - 2.6, x + 0.2, y + 3.4, x - 0.8, y + 1.6]);
      /* des paillettes de givre, là où il fait froid */
      for (let i = 0; i < 22 * k; i++) {
        const a = i * 2.4 + m.t * 0.16;
        const q = f.R * Math.sqrt(((i * 0.618 + m.t * 0.05) % 1) * 0.9);
        const [u, v] = [x + Math.cos(a) * q, y + Math.abs(Math.sin(a)) * q * 0.9];
        const e = 0.5 + 0.5 * Math.sin(m.t * 3 + i);
        poly('#d8f6ff', [u - 0.9 * e, v, u, v - 1.5 * e, u + 0.9 * e, v, u, v + 1.5 * e], 0.8 * k);
      }
    }
    for (const g of grandes) {
      const { x, y, k } = g;
      for (const [u, v] of g.mat || [[x, y - 60]]) limb(ACIER3, u, v, 1.7, x, y, 1.4);
      const o = k > 0.3 ? ['#bfeaff', '#ffffff'] : ['#33415e', '#4a5c7c'];
      const T = Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.6283) * 6.4, y + Math.sin(i * 0.6283) * 6.4]);
      poly(o[0], T.flat());
      poly(o[1], T.map(([u, v]) => [lp(x - 0.8, u, 0.6), lp(y - 0.8, v, 0.6)]).flat());
      for (const a of [0.5, 1.57, 2.64]) limb(ACIER3, x + Math.cos(a) * 7.2, y - 6.6, 0.5, x + Math.cos(a) * 7.2, y + 6.6, 0.5);
      for (const v of [-6.6, 6.6]) limb(ACIER2, x - 7, y + v, 0.9, x + 7, y + v, 0.9);
      if (k > 0.05)
        for (let i = 0; i < 8; i++) {
          const a = i * 0.785 + m.t * 0.12;
          const l = (13 + 4 * Math.sin(m.t * 5 + i * 1.9)) * k;
          const [c, s] = [Math.cos(a), Math.sin(a)];
          poly(
            '#e8fbff',
            [
              x + c * 8 - s * 1.1,
              y + s * 8 + c * 1.1,
              x + c * (8 + l),
              y + s * (8 + l),
              x + c * 8 + s * 1.1,
              y + s * 8 - c * 1.1,
            ],
            0.7,
          );
        }
    }
  }
  /* la vapeur passe devant tout : des volutes à facettes, qui se fondent */
  function voiler() {
    for (const q of vapeurs) {
      if (q.T) continue;
      const k = Math.min(1, q.t * 2.5);
      const r = q.r * (0.8 + 0.9 * Math.min(1, q.t / 3)) * 1.35;
      const L = Array.from({ length: 9 }, (_, i) => {
        const a = i * 0.698 + q.g + q.t * 0.4;
        const e = r * (0.88 + 0.14 * Math.sin(i * 2.3 + q.g * 5 + q.t));
        return [Math.cos(a) * e * 1.15, Math.sin(a) * e];
      });
      for (const [e, h, c, o] of [
        [1.25, 0, '#8fb0c8', 0.1],
        [0.9, 0.12, '#b8d2de', 0.13],
        [0.55, 0.3, '#e2f2f4', 0.16],
      ])
        poly(
          c,
          L.flatMap(([x, y]) => [q.x + x * e - r * h * 0.7, q.y + y * e - r * h]),
          o * k,
        );
    }
  }
}
