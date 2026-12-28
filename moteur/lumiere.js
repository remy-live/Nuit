/* ═════════════ LA LUMIÈRE ═════════════
   Un miroir ne renvoie pas une flèche mais une nappe : NB brins côte à côte. Une caisse, un rocher ou un second miroir peut n'en prendre que
   quelques-uns ; la lumière baisse alors peu à peu, jamais d'un coup.
   L'eau n'arrête pas la lumière : elle la boit. Un brin s'y affaiblit à chaque pixel (loi de Beer), ressort s'il lui en reste, et repart plus pâle.
   m.rais    : les brins, à dessiner. Chacun est une suite de points [x, y, force].
   m.aimants : les morceaux de brins proches de l'eau ou dedans : c'est vers eux qu'elle est attirée.
   m.taches  : là où la lumière se pose (mur, objet, eau), regroupé et adouci dans le temps. */
const NB_BRINS = 7,
  PROFIL = [0.32, 0.72, 1, 1.12, 1, 0.72, 0.32],
  SOMME = PROFIL.reduce((a, b) => a + b);
function Lumiere(m) {
  const LUNE = (m.lune = [-0.34, 0.94]),
    BOIT = 34,
    PAS = 3,
    { dist } = m;
  let posees = [];
  const opaque = (x, y) => m.corps.some(b => !b.lampe && !b.fantome && !b.bete && m.contient(b, x, y));
  const libre = (x0, y0, x1, y1) => {
    const d = Math.hypot(x1 - x0, y1 - y0);
    for (let k = 8; k < d - 4; k += 4) {
      const x = lp(x0, x1, k / d),
        y = lp(y0, y1, k / d);
      if (dist(x, y) < 0 || opaque(x, y)) return false;
    }
    return true;
  };
  /* un brin, de proche en proche. Il se réfléchit sur l'endroit exact du miroir qu'il touche. */
  function brin(x, y, rx, ry, f, lune, depart, rang) {
    const source = m.miroirs.indexOf(depart) * 2 + (lune ? 1 : 0),
      /* il part du verre lui-même ; le calcul, lui, commence un peu devant */
      P = [
        [x - rx * 4, y - ry * 4, f],
        [x, y, f],
      ],
      f0 = f;
    let e = 0,
      de = depart,
      saut = 0,
      mouille = false,
      entree = null,
      bu = 0,
      fin = null,
      dernier = 0;
    for (let k = 0; k < 150; k++) {
      const X = x + rx * PAS,
        Y = y + ry * PAS;
      e += PAS;
      let q = null;
      if (saut < 3)
        for (const o of m.miroirs) {
          if (o === de) continue;
          const nx = Math.cos(o.a),
            ny = Math.sin(o.a),
            a = (x - o.x) * nx + (y - o.y) * ny,
            b = (X - o.x) * nx + (Y - o.y) * ny;
          if (a * b > 0 || a === b) continue;
          const u = a / (a - b),
            px = lp(x, X, u),
            py = lp(y, Y, u);
          if (Math.abs((px - o.x) * -ny + (py - o.y) * nx) > 13) continue;
          q = { o, px, py, nx, ny, face: rx * nx + ry * ny };
        }
      if (q) {
        P.push([q.px, q.py, f]);
        if (q.face > -0.04) {
          fin = 'dos';
          break;
        }
        /* le dos est en bois */ q.o.on = Math.max(q.o.on, f / f0);
        x = q.px;
        y = q.py;
        const c = 2 * q.face;
        rx -= c * q.nx;
        ry -= c * q.ny;
        f *= 0.93;
        de = q.o;
        saut++;
        P.push([x, y, f]);
        continue;
      }
      const eau = m.dedans(X, Y);
      if (eau !== mouille) {
        let a = 0,
          b = PAS;
        for (let i = 0; i < 5; i++) {
          const z = (a + b) / 2;
          if (m.dedans(x + rx * z, y + ry * z) === mouille) a = z;
          else b = z;
        }
        P.push([x + rx * b, y + ry * b, f]);
        if (eau && !entree) entree = [x + rx * b, y + ry * b, f];
        mouille = eau;
      }
      x = X;
      y = Y;
      if (y < -90 || k === 149) {
        P.push([x, y, 0]);
        fin = 'perdu';
        break;
      }
      if (dist(x, y) < 0.8 || opaque(x, y)) {
        P.push([x, y, f]);
        fin = 'mur';
        break;
      }
      if (mouille) {
        const g = f * (1 - Math.exp(-PAS / BOIT));
        f -= g;
        bu += g;
        if (e - dernier >= 6) {
          dernier = e;
          P.push([x, y, f]);
        }
        m.aimants.push([x, y, f / 0.16, source]);
        if (f < f0 * 0.05) {
          P.push([x, y, 0]);
          fin = 'bu';
          break;
        }
      } else if (k % 2 === 0) m.aimants.push([x, y, f / 0.16, source]);
    }
    m.rais.push({ P, lune, rang, f0, q: depart });
    /* où ce brin se pose : sur l'eau où il entre, pour ce qu'elle boit ; sur le mur, pour ce qui reste */
    const S = [];
    if (entree && bu > 0.002) S.push([entree[0] - rx * 2, entree[1] - ry * 2, bu]);
    if (fin === 'mur' && f > 0.004) S.push([x - rx * 3, y - ry * 3, f]);
    return S;
  }
  function nappe(q, ix, iy, force, lune, vu) {
    const nx = Math.cos(q.a),
      ny = Math.sin(q.a),
      k = ix * nx + iy * ny;
    if (k > -0.06) return;
    const rx = ix - 2 * k * nx,
      ry = iy - 2 * k * ny,
      S = [];
    for (let i = 0; i < NB_BRINS; i++) {
      const o = ((i / (NB_BRINS - 1)) * 2 - 1) * 9,
        x = q.x - ny * o,
        y = q.y + nx * o,
        v = vu(x, y);
      if (!v) continue;
      const f = (PROFIL[i] / SOMME) * force;
      q.on = 1;
      S.push(...brin(x + rx * 4, y + ry * 4, rx, ry, f, lune, q, i));
    }
    /* les brins qui tombent au même endroit font une seule tache */
    const G = [];
    for (const s of S) {
      const g = G.find(g => Math.hypot(g.x - s[0], g.y - s[1]) < 24);
      if (g) {
        const w = g.w + s[2];
        g.x = lp(g.x, s[0], s[2] / w);
        g.y = lp(g.y, s[1], s[2] / w);
        g.w = w;
      } else G.push({ x: s[0], y: s[1], w: s[2], lune });
    }
    return G;
  }
  return {
    refleter(l) {
      m.rais = [];
      m.aimants = [];
      const N = [];
      for (const q of m.miroirs) {
        q.on = 0;
        q.f = null;
      }
      for (const q of m.miroirs) {
        const h = (q.y + 70) / LUNE[1];
        let ciel = 0;
        const g = nappe(q, LUNE[0], LUNE[1], 1, 1, (x, y) => {
          const v = libre(x, y, x - LUNE[0] * h, y - LUNE[1] * h);
          if (v) ciel++;
          return v;
        });
        q.ciel = ciel / NB_BRINS;
        if (!ciel) {
          const v = libre(q.x, q.y, q.x - LUNE[0] * h, q.y - LUNE[1] * h);
          q.ciel = v ? 0.6 : 0;
        }
        let s = null,
          D = 100;
        for (const o of [...(l.feu ? [l] : []), ...m.fanaux, ...m.torches].filter(t => t.feu)) {
          const d = Math.hypot(o.x - q.x, o.y - q.y);
          if (d < D && d > 6) {
            D = d;
            s = o;
          }
        }
        let g2 = null;
        if (s)
          g2 = nappe(q, (q.x - s.x) / D, (q.y - s.y) / D, 1.2 * cl(1 - (D - 10) / 90, 0, 1), 0, (x, y) => libre(x, y, s.x, s.y));
        for (const t of [...(g || []), ...(g2 || [])]) {
          N.push(t);
          if (!q.f || t.w > q.f[2]) q.f = [t.x, t.y, t.w];
        }
      }
      /* une tache naît, glisse et s'éteint en douceur */
      for (const t of posees) t.vu = 0;
      for (const n of N) {
        let b = null,
          D = 30;
        for (const t of posees) {
          const d = Math.hypot(t.x - n.x, t.y - n.y);
          if (!t.vu && !!t.lune === !!n.lune && d < D) {
            D = d;
            b = t;
          }
        }
        if (!b) posees.push((b = { x: n.x, y: n.y, w: 0, lune: n.lune }));
        b.vu = 1;
        b.x = lp(b.x, n.x, 0.3);
        b.y = lp(b.y, n.y, 0.3);
        b.w += (n.w - b.w) * 0.14;
      }
      for (const t of posees) if (!t.vu) t.w *= 0.88;
      posees = posees.filter(t => t.vu || t.w > 0.02);
      m.taches = posees
        .filter(t => t.w > 0.1)
        .map(t => ({
          x: t.x,
          y: t.y,
          R: lp(30, 54, Math.min(1, t.w)),
          F: 560 * Math.min(1.2, t.w),
          w: t.w,
          r0: 0,
          lune: t.lune,
        }));
      m.posees = posees;
    },
  };
}
