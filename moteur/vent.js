/* ═════════════ LE VENT ═════════════
   Il souffle partout (m.vent), ou d'un ventilateur : un jet qui s'élargit et s'essouffle, et que la première chose rencontrée arrête. Derrière une caisse, on est à l'abri.
   Tout le monde demande la même chose, m.ventEn(x, y) : les objets, les cordes, l'eau, les gouttes, la flamme, le ciré de Doriane.
   Une unité de vent vaut 9 pixels par seconde.
   sc.ventilateurs : { x, y, dir:[dx,dy], r, V, P, moteur, prise, roue, gain } */
const AIR = 9,
  EVASE = 0.17,
  BRINS = 9;
/* ses pales sont en cage. Posé par terre ou au mur, on marche sur sa grille ; sur pied, on passe devant. Le contour, de profil : */
const carter = ({ x, y, dir: [dx, dy] = [1, 0], r = 14 }) =>
  [-9, -r, 2, -r - 1.5, 6, -r * 0.72, 6, r * 0.72, 2, r + 1.5, -9, r].flatMap((u, i, P) =>
    i % 2 ? [] : [x + dx * u - dy * P[i + 1], y + dy * u + dx * P[i + 1]],
  );
function Vent(m, sc) {
  const souffles = (m.souffles = (sc.ventilateurs || []).map(o => {
    const f = {
      r: 14,
      V: 24,
      P: 230,
      v: 0,
      a: 0,
      but: o.arret ? 0 : 1,
      dir: [1, 0],
      brins: new Float32Array(BRINS),
      ...o,
    };
    f.cran = f.but; // où en est sa roue
    f.tour = () => f.cran * 1.4;
    return f;
  }));
  const large = (f, u) => f.r + EVASE * u;
  /* le vent au point (x, y) */
  m.ventEn = (x, y) => {
    let vx = m.vent,
      vy = 0;
    for (const f of souffles) {
      if (f.v < 0.3) continue;
      const [dx, dy] = f.dir,
        u = (x - f.x) * dx + (y - f.y) * dy;
      if (u < -2 || u > f.P) continue;
      const s = ((y - f.y) * dx - (x - f.x) * dy) / large(f, Math.max(0, u));
      if (Math.abs(s) >= 1 || u > f.brins[Math.round(((s + 1) / 2) * (BRINS - 1))] + 2) continue;
      const k = f.v * Math.sqrt(f.r / large(f, Math.max(0, u))) * (1 - (u / f.P) ** 2) * (1 - s ** 4);
      vx += dx * k;
      vy += dy * k;
    }
    return [vx, vy];
  };
  /* celui que reçoit un corps debout, des bottes à la tête */
  m.ventSur = (x, y) => {
    const a = m.ventEn(x, y - 7),
      b = m.ventEn(x, y - 17),
      c = m.ventEn(x, y - 26);
    return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  };
  m.brise = (x, y) => (souffles.length ? cl(m.ventEn(x, y)[0], -12, 12) : m.vent);

  /* jusqu'où va chaque brin du jet */
  function lancer(f) {
    const [dx, dy] = f.dir,
      pres = m.corps.filter(b => !b.lampe && !b.fantome && !b.bete && Math.hypot(b.x - f.x, b.y - f.y) < f.P + b.R);
    for (let i = 0; i < BRINS; i++) {
      const s = (i / (BRINS - 1)) * 2 - 1,
        t = s * 0.92;
      let u = 1;
      for (; u < f.P; u += 3) {
        const w = large(f, u) * t,
          x = f.x + dx * u - dy * w,
          y = f.y + dy * u + dx * w;
        if (u > 6 && m.dist(x, y) < 0) break;
        if (pres.some(b => m.contient(b, x, y, 0))) break;
        const n = m.niveau(x, y, 0);
        if (n != null && y > n) break;
      }
      f.brins[i] = u;
    }
  }
  /* ce que le vent fait à un objet : une pression sur chaque morceau de la face qu'il lui présente. Elle suit le carré de la vitesse, comptée depuis l'objet : emporté par le vent, il ne le sent plus. */
  const PRISE = 0.007;
  m.souffler = b => {
    const B = b.B;
    if (m.vent && !b.abri) B.applyForceToCenter(V2(m.vent * b.h * 0.05, 0), Math.abs(m.vent) > 0.5);
    if (!b.brises) return;
    for (const q of b.brises) B.applyForce(V2(q.fx, q.fy), V2(q.x * S, q.y * S), true);
  };
  m.ventiler = dt => {
    for (const f of souffles) {
      const but = f.roue != null ? Math.min(f.V, Math.abs(m.roues[f.roue].om) * f.gain) : f.but * f.V;
      f.v += (but - f.v) * Math.min(1, dt * 1.6);
      f.a += f.v * dt * 0.9;
      f.cran += (f.but - f.cran) * Math.min(1, dt * 6);
      if (f.v > 0.3) lancer(f);
    }
    if (!souffles.length) return;
    for (const b of m.corps) {
      b.brises = null;
      if (b.fixe || b.fantome) continue;
      for (const f of souffles) {
        if (f.v < 1 || Math.hypot(b.x - f.x, b.y - f.y) > f.P + b.R) continue;
        const [dx, dy] = f.dir,
          c = b.rond ? 1 : Math.abs(b.c),
          s = b.rond ? 1 : Math.abs(b.s),
          ex = b.rond ? b.r : (b.w * c + b.h * s) / 2,
          ey = b.rond ? b.r : (b.w * s + b.h * c) / 2,
          long = Math.abs(dx) * ex + Math.abs(dy) * ey,
          haut = Math.abs(dy) * ex + Math.abs(dx) * ey,
          v = m.vitesse(b),
          va = (v[0] * dx + v[1] * dy) / AIR;
        for (const t of [-0.8, -0.4, 0, 0.4, 0.8]) {
          const x = b.x - dy * haut * t,
            y = b.y + dx * haut * t,
            w = m.ventEn(x - dx * (long + 2), y - dy * (long + 2)),
            q = w[0] * dx + w[1] * dy - va;
          if (q < 0.5) continue;
          const F = PRISE * q * q * haut * 0.4 * (b.rond ? 0.7 : 1);
          (b.brises ??= []).push({ x: x - dx * long, y: y - dy * long, fx: F * dx, fy: F * dy });
        }
      }
    }
  };
}
