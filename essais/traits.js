/* une pointe : la surface monte de plus de `e` px et redescend d'autant en moins de 16 px de large, ou une nappe entière est plus haute que large */
window.POINTE = m => {
  let pire = 0,
    ou = null;
  for (const l of m.contours(-20, m.LW + 20)) {
    if (l.goutte || !l.haut) continue;
    const S = l.slice(0, l.haut);
    for (let i = 0; i < S.length; i++) {
      /* de part et d'autre, à moins de 9 px, l'eau est bien plus basse */
      let g = -1e9,
        d = -1e9;
      for (let j = i; j >= 0 && S[i][0] - S[j][0] < 9; j--) g = Math.max(g, S[j][1]);
      for (let j = i; j < S.length && S[j][0] - S[i][0] < 9; j++) d = Math.max(d, S[j][1]);
      const h = Math.min(g, d) - S[i][1];
      if (h > pire) ((pire = h), (ou = [S[i][0] | 0, S[i][1] | 0]));
    }
    /* une nappe étroite dressée au-dessus du sol voisin */
    const w = l[l.haut - 1][0] - l[0][0];
    const y = Math.min(...S.map(p => p[1]));
    const x = (l[0][0] + l[l.haut - 1][0]) / 2;
    if (w < 16) {
      const libre = Math.min(m.dist(x - 12, y + 2), m.dist(x + 12, y + 2));
      let h = 0;
      while (h < 200 && m.dist(x - w / 2 - 5, y + h) > 0 && m.dist(x + w / 2 + 5, y + h) > 0) h += 2;
      if (libre > 0 && h > pire) ((pire = h), (ou = [x | 0, y | 0]));
    }
  }
  return [pire, ou];
};
window.TRAITS = (s, graine) => {
  let a = graine * 7919 + 13;
  const H = () => ((a = (a * 1664525 + 1013904223) >>> 0), a / 4294967296);
  COMMENCER(s);
  const { P, m } = N;
  const vol = () => m.eau.volume() + m.etats.volume(),
    v0 = vol();
  let pire = 0,
    ou = null,
    image = null,
    quand = 0,
    t = 0,
    mn = 100,
    mx = 100,
    suite = 0,
    dure = 0,
    long = null;
  const journal = [];
  const joue = (k, d) => {
    journal.push(k + d.toFixed(1));
    for (let u = 0; u < d; u += 0.1) {
      J(k, 0.1);
      t += 0.1;
      const [p, o] = POINTE(m);
      const v = (vol() / v0) * 100;
      mn = Math.min(mn, v);
      mx = Math.max(mx, v);
      suite = p > 9 ? suite + 0.1 : 0;
      if (suite > dure) {
        dure = suite;
        if (dure > 0.55) long = VOIR(210);
      }
      if (p > pire) {
        pire = p;
        ou = o;
        quand = t;
        if (p > 12) image = VOIR(210);
      }
    }
  };
  const lev = window.SCENE_LEVIER?.() ?? null;
  const va = x => {
    let n = 0;
    while (Math.abs(P.x - x) > 3 && n++ < 25) joue(P.x < x ? 'r' : 'l', 0.2);
  };
  const L = m.sc?.leviers?.[0]?.x ?? { g0: 90, g1: 156, g2: 176, g3: 80, g4: 74 }[s];
  for (let i = 0; i < 9; i++) {
    const q = H();
    if (q < 0.5) {
      va(L);
      joue('a', 0.1);
      joue('', 0.2 + H() * 3);
    } else if (q < 0.6) joue('a', 0.1);
    else if (q < 0.7) joue('', H() * 3);
    va(20 + H() * (m.LW - 60));
    joue('', 0.3 + H() * 2);
    if (H() < 0.3) joue(H() < 0.5 ? 'ru' : 'lu', 0.6);
    if (H() < 0.2) joue('a', 0.1);
    if (H() < 0.15) joue('A', 0.5);
  }
  return { pire, ou, dure: +dure.toFixed(1), long, t: +quand.toFixed(1), image, vol: [mn, mx], journal: journal.join(' ') };
};
0;
