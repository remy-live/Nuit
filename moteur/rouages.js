/* ═════════════ LES ROUES À AUBES ═════════════
   L'eau qui passe pousse les pales, et la roue prend la vitesse de l'eau. Celle qui lui tombe dessus la fait tourner aussi : par son élan, puis par son poids.
   Dans les deux cas l'eau perd ce que la roue gagne. La roue entraîne ce qu'on lui attelle : un ventilateur (voir vent.js), une porte.
   sc.roues    : { x, y, r, n, porte, tire } — porte : le numéro d'un vantail qu'elle lève tant qu'elle tourne ; tire : de combien, à chaque radian
   sc.courants : { de:[x,y], a:[x,y], q, v } — une rivière : ce qui sort d'un côté (de) revient de l'autre (a), à l'allure v */
function Rouages(m, sc) {
  const roues = (m.roues = (sc.roues || []).map(o => {
      const w = { r: 28, n: 10, tire: 0.16, om: 0, a: 0, charge: 0, ...o };
      /* l'inertie d'une roue de bois, en eau déplacée */ w.I = 0.55 * w.r * w.r * (w.r * w.r * 0.5);
      return w;
    })),
    courants = (m.courants = (sc.courants || []).map(o => ({ reste: 0, debit: 0, v: 60, ...o })));
  function pales(w, dt) {
    let C = 0;
    for (let i = 0; i < w.n; i++) {
      const a = w.a + (i / w.n) * 6.2832,
        c = Math.cos(a),
        s = Math.sin(a);
      for (const k of [0.6, 0.78, 0.94]) {
        const q = k * w.r,
          x = w.x + c * q,
          y = w.y + s * q,
          e = m.eau.vitesse(x, y);
        if (e == null) continue;
        /* dans le sens de la pale : ce que l'eau va plus vite qu'elle */
        const d = e * -s - w.om * q,
          F = 0.7 * 0.17 * w.r * Math.abs(d) * d;
        C += F * q;
        m.eau.freiner(x, y, F * s * dt, Math.abs(d) * 0.5);
      }
    }
    return C;
  }
  /* l'eau en vol : la goutte prend la vitesse de la pale qui l'arrête, et lui laisse la différence. Portée, elle pèse encore. */
  function gouttes(w, dt) {
    let C = 0;
    const k = 1 - Math.exp(-dt * 11);
    for (const q of m.eau.gouttes) {
      const x = q.x - w.x,
        y = q.y - w.y,
        d = Math.hypot(x, y);
      if (d > w.r * 1.05 || d < w.r * 0.3) continue;
      const ux = (-w.om * y - q.vx) * k,
        uy = (w.om * x - q.vy) * k;
      q.vx += ux;
      q.vy += uy;
      C -= (q.a * (x * uy - y * ux)) / dt;
    }
    return C;
  }
  m.tourner = dt => {
    for (const c of courants) {
      /* la pente de la rivière, trop douce pour se voir : c'est elle qui l'entraîne */
      m.brasser(Math.min(c.de[0], c.a[0]), Math.max(c.de[0], c.a[0]), Math.sign(c.de[0] - c.a[0]) * c.v * 0.9 * c.debit * dt);
      const pris = m.eau.puiser(...c.de, c.q);
      c.debit += (pris / c.q - c.debit) * dt * 2;
      c.reste += pris;
      const q = Math.min(c.reste, c.q * 1.5);
      c.reste -= q;
      m.eau.verserA(...c.a, q, c.v);
    }
    for (const w of roues) {
      const C = pales(w, dt) + gouttes(w, dt);
      /* ce qu'elle entraîne la retient, d'autant plus qu'elle va vite */
      let f = 0.12;
      for (const s of m.souffles) if (s.roue === roues.indexOf(w)) f += 0.35 * Math.abs(w.om);
      if (w.porte != null) f += 0.35;
      w.om = (w.om + (C / w.I) * dt) / (1 + f * dt);
      w.om = cl(w.om, -9, 9);
      if (Math.abs(w.om) < 0.02) w.om *= 0.9;
      w.a += w.om * dt;
      if (w.porte != null) {
        const v = m.vantaux[w.porte];
        v.but = cl(v.but + dt * (Math.abs(w.om) * w.tire - 0.09), 0, 1);
      }
    }
  };
}
