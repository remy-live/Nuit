/* ═════════════ LES COMPLICES ═════════════ */
/* Le crabe : il marche partout où il y a une surface — rocher, mur, plafond, caisse, corde — et il coupe. */
function Crabe(m, P, x, y) {
  const c = {
    x,
    y,
    nx: 0,
    ny: -1,
    dir: 1,
    v: 0,
    ph: 0,
    s: 0.2,
    mode: 'libre',
    sac: 0,
    cache: 0,
    but: null,
    ch: null,
    sur: null,
    t: 0,
    pince: 0,
    salue: 0,
    vy: 0,
    vx: 0,
  };
  // les points où il peut poser ses pattes, le long des rochers
  const R = [];
  for (const p of m.sc.rocs)
    for (let a = 0; a < p.length; a += 2) {
      const b = (a + 2) % p.length,
        L = Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1]);
      for (let k = 0; k < L; k += 4.5) {
        const X = lp(p[a], p[b], k / L),
          Y = lp(p[a + 1], p[b + 1], k / L);
        if (X < -8 || X > m.LW + 8 || Y > 206 || Y < -60) continue;
        for (let i = 0; i < 8; i++) {
          const h = (i / 8) * 6.283,
            u = X + Math.cos(h) * 2,
            v = Y + Math.sin(h) * 2;
          const d = m.dist(u, v);
          if (d > 1.5 && d < 2.6) {
            const [nx, ny] = m.pente(u, v);
            if (!R.some(q => Math.hypot(q.x - u, q.y - v) < 2.2)) R.push({ x: u, y: v, nx, ny, e: 2.2 });
            break;
          }
        }
      }
    }
  {
    const seg = (x, y, u, v) => {
        const L = Math.hypot(u - x, v - y),
          dx = (u - x) / L,
          dy = (v - y) / L,
          plat = Math.abs(dx) > 0.7;
        for (let k = 0; k <= L; k += 4.5)
          if (plat) R.push({ x: x + dx * k, y: y + dy * k - 1.6, nx: 0, ny: -1 });
          else
            for (const s of [-1, 1]) {
              const X = x + dx * k + s * 1.8,
                Y = y + dy * k;
              if (m.dist(X, Y) > 5.5) R.push({ x: X, y: Y, nx: s, ny: 0, p: 1 });
            }
      },
      s = m.sc;
    for (const p of s.poteaux || []) seg(...p);
    for (const p of s.poutres || []) seg(...p);
    for (const e of s.echelles || []) seg(e.x, e.y1 - 1, e.x, e.y0);
    for (const q of s.barres || []) seg(q.x0, q.y, q.x1, q.y);
    for (const [x, y] of s.anneaux || []) R.push({ x, y: y - 2, nx: 0, ny: -1 }, { x, y: y + 3, nx: 0, ny: -1 });
    for (const [x, y, q] of m.poulies)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.283;
        R.push({ x: x + Math.cos(a) * q, y: y + Math.sin(a) * q, nx: Math.cos(a), ny: Math.sin(a) });
      }
  }
  const noeudDe = (q, k) => ({
    c: q,
    k,
    get x() {
      return q.x[Math.min(k, q.x.length - 1)];
    },
    get y() {
      return q.y[Math.min(k, q.y.length - 1)];
    },
    nx: 0,
    ny: -1,
  });
  const perimetre = b => {
    const N = [],
      /* d'un appui au suivant, moins qu'une demi-enjambée : du sol, il en trouve toujours un à sa portée */
      n = Math.max(2, Math.ceil(b.w / 4)),
      h = Math.max(2, Math.ceil(b.h / 4)),
      aj = (u, v, nx, ny) =>
        N.push({
          b,
          u,
          v,
          get x() {
            return m.monter(b, u, v)[0];
          },
          get y() {
            return m.monter(b, u, v)[1];
          },
          get nx() {
            return nx * b.c - ny * b.s;
          },
          get ny() {
            return nx * b.s + ny * b.c;
          },
        });
    if (b.rond) {
      const q = Math.max(8, Math.ceil((6.283 * b.r) / 4));
      for (let i = 0; i < q; i++) {
        const a = (i / q) * 6.283;
        aj(Math.cos(a) * b.r, Math.sin(a) * b.r, Math.cos(a), Math.sin(a));
      }
      return N;
    }
    for (let i = 0; i <= n; i++) {
      aj(-b.w / 2 + (b.w * i) / n, -b.h / 2, 0, -1);
      aj(-b.w / 2 + (b.w * i) / n, b.h / 2, 0, 1);
    }
    for (let i = 0; i <= h; i++) {
      aj(-b.w / 2, -b.h / 2 + (b.h * i) / h, -1, 0);
      aj(b.w / 2, -b.h / 2 + (b.h * i) / h, 1, 0);
    }
    return N;
  };
  /* sa carapace tient-elle là ? Un endroit pris par la roche ou par un objet n'en est pas un : il fait le tour. */
  const CARAPACE = 4;
  const solide = b => !b.lampe && !b.fantome && !b.bete && b.w > 9;
  const tient = n => {
    if (n.c || n.p) return true;
    const x = n.x + n.nx * CARAPACE;
    const y = n.y + n.ny * CARAPACE;
    if (m.dist(x, y) < 2.2) return false;
    return !m.corps.some(b => b !== n.b && solide(b) && m.contient(b, x, y, 2.5));
  };
  const noeuds = () => {
    const N = R.slice();
    for (const q of m.cordes) for (let k = 0; k < q.x.length; k++) N.push(noeudDe(q, k));
    for (const b of m.corps) if (solide(b)) N.push(...perimetre(b));
    return N.filter(tient);
  };
  const RC = new Map(),
    rc = (x, y) => (((x / 18) | 0) * 999 + (y + 300) / 18) | 0;
  for (const n of R) {
    const k = Math.floor(n.x / 18) * 999 + Math.floor((n.y + 300) / 18);
    RC.has(k) ? RC.get(k).push(n) : RC.set(k, [n]);
  }
  /* ce qu'il a autour de lui. Ses pattes se posent partout ; lui, seulement là où il tient. */
  const placesProches = (x, y, r) => proches(x, y, r).filter(tient);
  const proches = (x, y, r) => {
    const L = [],
      i0 = Math.floor((x - r) / 18),
      i1 = Math.floor((x + r) / 18),
      j0 = Math.floor((y - r + 300) / 18),
      j1 = Math.floor((y + r + 300) / 18),
      ok = n => {
        if (Math.abs(n.x - x) <= r && Math.abs(n.y - y) <= r) L.push(n);
      };
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const n of RC.get(i * 999 + j) || []) ok(n);
    for (const q of m.cordes)
      for (let k = 0; k < q.x.length; k++) if (Math.abs(q.x[k] - x) <= r && Math.abs(q.y[k] - y) <= r) L.push(noeudDe(q, k));
    for (const b of m.corps)
      if (!b.lampe && !b.fantome && b.w > 9 && !b.bete && Math.hypot(b.x - x, b.y - y) < r * 1.5 + b.R)
        for (const n of perimetre(b)) ok(n);
    return L;
  };
  /* y a-t-il de la roche entre deux points ? */
  const mur = (x0, y0, x1, y1) => {
    const d = Math.hypot(x1 - x0, y1 - y0);
    for (let k = 3; k < d - 6; k += 3) if (m.dist(lp(x0, x1, k / d), lp(y0, y1, k / d)) < 0) return true;
    return false;
  };
  /* le chemin vers un point, de surface en surface. Filtre : il lui faut un endroit précis (couper là), ou rien.
     Sinon il va au plus près qu'il puisse, et du même côté du mur. */
  const PAS = 8.5; // l'enjambée la plus longue
  function chemin(tx, ty, filtre) {
    const N = noeuds();
    const n = N.length;
    const X = new Float32Array(n);
    const Y = new Float32Array(n);
    const case_ = v => Math.floor((v + 200) / 10);
    const cle = (a, b) => a * 1000 + b;
    const grille = new Map();
    const loin = i => Math.hypot(X[i] - tx, Y[i] - ty);
    let depart = -1;
    let dd = 20;
    let but = -1;
    let db = 14;
    for (let i = 0; i < n; i++) {
      X[i] = N[i].x;
      Y[i] = N[i].y;
      const k = cle(case_(X[i]), case_(Y[i]));
      if (grille.has(k)) grille.get(k).push(i);
      else grille.set(k, [i]);
      const u = Math.hypot(X[i] - c.x, Y[i] - c.y);
      if (u < dd) {
        dd = u;
        depart = i;
      }
      if (filtre && loin(i) < db && filtre(N[i])) {
        db = loin(i);
        but = i;
      }
    }
    if (depart < 0 || (filtre && but < 0)) return null;

    /* de proche en proche, du moins loin au plus loin (Dijkstra, par paquets) */
    const cout = new Float32Array(n).fill(1e9);
    const avant = new Int32Array(n).fill(-1);
    const paquets = [];
    const noter = (i, q) => (paquets[(q / 3) | 0] ??= []).push(i);
    const atteints = [];
    cout[depart] = 0;
    noter(depart, 0);
    for (let k = 0; k < paquets.length; k++)
      for (let z = 0; paquets[k] && z < paquets[k].length; z++) {
        const i = paquets[k][z];
        if (((cout[i] / 3) | 0) !== k) continue;
        atteints.push(i);
        if (i === but) {
          k = paquets.length;
          break;
        }
        const gx = case_(X[i]);
        const gy = case_(Y[i]);
        for (let u = gx - 1; u <= gx + 1; u++)
          for (let v = gy - 1; v <= gy + 1; v++)
            for (const j of grille.get(cle(u, v)) || []) {
              const e = Math.hypot(X[j] - X[i], Y[j] - Y[i]);
              if (e > PAS || j === i) continue;
              const q = cout[i] + e * (m.dedans(X[j], Y[j]) ? 1.3 : 1) + 0.01;
              if (q >= cout[j] - 1e-3) continue;
              cout[j] = q;
              avant[j] = i;
              noter(j, q);
            }
      }

    if (!filtre) {
      const DERRIERE = 90; // un mur entre eux vaut ce détour
      const PENDU = 28; // et il préfère un sol à une paroi
      let note = 1e9;
      for (const i of atteints.sort((p, q) => loin(p) - loin(q))) {
        if (loin(i) >= note) break;
        const v =
          loin(i) +
          (mur(X[i] + N[i].nx * CARAPACE, Y[i] + N[i].ny * CARAPACE, tx, ty) ? DERRIERE : 0) +
          (N[i].ny > -0.4 ? PENDU : 0);
        if (v < note) {
          note = v;
          but = i;
        }
      }
    }
    if (but < 0 || cout[but] > 1e8) return null;
    const l = [];
    for (let i = but; i >= 0; i = avant[i]) l.unshift(N[i]);
    return l;
  }
  c.va = (x, y, coupe) => {
    c.but = { x, y, coupe, filtre: coupe ? q => q.c && q.k > 0 && q.k < q.c.x.length - 1 : null };
    c.ch = null;
    c.tch = 0;
    if (c.sac) c.sortir(P);
  };
  c.entrer = () => {
    c.saut = { t: 0, x: c.x, y: c.y };
    c.but = null;
    c.ch = null;
  };
  c.sortir = () => {
    c.sac = 0;
    const h = m.pres(P.x + P.f * 3, P.y - 20, 22);
    if (h) {
      c.sur = {
        c: h.c,
        k: h.k,
        get x() {
          return h.c.x[Math.min(h.k, h.c.x.length - 1)];
        },
        get y() {
          return h.c.y[Math.min(h.k, h.c.y.length - 1)];
        },
        nx: 0,
        ny: -1,
      };
      c.x = c.sur.x;
      c.y = c.sur.y;
      c.mode = 'libre';
      c.salue = 0.8;
      m.sons.push('pip');
      return;
    }
    c.x = P.x + P.f * 11;
    c.y = P.y - 12;
    c.vy = -30;
    c.vx = P.f * 22;
    c.mode = 'tombe';
    c.sur = null;
    c.salue = 0.8;
    m.sons.push('pip');
  };
  /* mené par le joueur : les mêmes flèches qu'Oriane. Il suit la surface dans la direction qu'on lui donne et prend les virages tout seul ;
     haut sans rien pour grimper, il saute ; il s'accroche à ce qu'il touche. */
  c.mener = on => {
    c.mene = on ? 1 : 0;
    c.but = c.ch = c.vers = c.der = null;
    c.tch = 0;
    c.vus = [];
    if (on && c.sac) c.sortir();
  };
  const cordeIci = () => {
    const s = c.sur;
    if (s?.c && s.k > 0 && s.k < s.c.x.length - 1) return { c: s.c, k: s.k };
    return m.pres(c.x, c.y, 11, (q, k) => k > 0 && k < q.x.length - 1);
  };
  c.contexte = () =>
    c.sac || c.saut
      ? null
      : cordeIci()
        ? { nom: 'couper la corde' }
        : Math.hypot(P.x - c.x, P.y - 8 - c.y) < 30
          ? { nom: 'rentrer dans le sac' }
          : { nom: 'pincer' };
  const choisir = (ix, iy) => {
    let b = null,
      B = -1e9;
    const l = Math.hypot(ix, iy) || 1;
    for (const n of placesProches(c.x, c.y, 12)) {
      const dx = n.x - c.x,
        dy = n.y - c.y,
        d = Math.hypot(dx, dy);
      if (d < 1.2 || d > (c.sur?.p && !n.p ? 11.5 : 8.8)) continue;
      if (c.vus.some(v => Math.hypot(v[0] - n.x, v[1] - n.y) < 1.6)) continue;
      if ((n.p && !iy) || (n.p && c.sur?.p && n.nx !== c.sur.nx)) continue;
      const a = (dx * ix + dy * iy) / d / l,
        k = c.der ? (dx * c.der[0] + dy * c.der[1]) / d : 0;
      if (k < -0.65) continue;
      let s;
      if (a > 0.5) s = 2 + a + k * 0.4 - d * 0.03;
      else if (c.der && a > -0.45 && k > -0.35 && (ix || Math.abs(c.sur?.ny ?? 0) < 0.7)) s = k + a * 0.6 - d * 0.03;
      else if (!c.der && a > 0.12) s = a - d * 0.03;
      else continue;
      if (s > B) {
        B = s;
        b = n;
        c.aligne = a;
      }
    }
    return b;
  };
  /* un poteau, un mur ou une corde à deux pas : il y va tout seul, puis part dans la direction demandée */
  const branche = (ix, iy, portee) => {
    const N = placesProches(c.x, c.y, portee + 18).filter(n => !n.p || iy),
      n = N.length,
      al = (a, b) => {
        if (a.p && b.p && a.nx !== b.nx) return -1;
        const dx = b.x - a.x,
          dy = b.y - a.y,
          d = Math.hypot(dx, dy);
        return d > 1.2 && d < 8.8 ? (dx * ix + dy * iy) / d : -1;
      };
    let s = -1,
      D = 9;
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(N[i].x - c.x, N[i].y - c.y);
      if (d < D) {
        D = d;
        s = i;
      }
    }
    if (s < 0) return null;
    const C = new Float32Array(n).fill(1e9),
      pr = new Int32Array(n).fill(-1),
      vu = new Uint8Array(n);
    C[s] = 0;
    for (;;) {
      let i = -1;
      for (let k = 0; k < n; k++) if (!vu[k] && C[k] <= portee && (i < 0 || C[k] < C[i])) i = k;
      if (i < 0) return null;
      vu[i] = 1;
      for (let j = 0; j < n; j++)
        if (al(N[i], N[j]) > 0.75)
          for (let k = 0; k < n; k++)
            if (al(N[j], N[k]) > 0.75 && (N[k].x - c.x) * ix + (N[k].y - c.y) * iy > 7) {
              const l = [];
              for (let q = i; q >= 0; q = pr[q]) l.unshift(N[q]);
              l.push(N[j]);
              return l;
            }
      for (let j = 0; j < n; j++)
        if (!vu[j]) {
          const d = N[i].p && N[j].p && N[i].nx !== N[j].nx ? 99 : Math.hypot(N[j].x - N[i].x, N[j].y - N[i].y);
          if (d < (N[i].p !== N[j].p ? 11.5 : 8.8) && C[i] + d < C[j]) {
            C[j] = C[i] + d;
            pr[j] = i;
          }
        }
    }
  };
  const bondir = (vx, vy) => {
    c.sur = null;
    c.mode = 'tombe';
    c.vy = vy;
    c.vx = vx;
    c.bond = 0.12;
    c.vers = c.der = c.br = null;
    m.sons.push('pip');
  };
  function conduire(dt) {
    const J = c.J || {},
      ix = (J.r || 0) - (J.l || 0),
      iy = (J.d || 0) - (J.u || 0);
    if (J.ap) {
      const h = cordeIci();
      if (h) {
        c.sur = noeudDe(h.c, h.k);
        c.mode = 'coupe';
        c.pince = 0;
        c.v = 0;
        return;
      }
      if (Math.hypot(P.x - c.x, P.y - 8 - c.y) < 30) {
        c.entrer();
        return;
      }
      c.salue = 0.5;
      m.sons.push('clac');
      const o = m.ballonPres(c.x, c.y, 9);
      if (o) m.crever(o);
    }
    if (!ix && !iy) {
      c.v = 0;
      c.vers = null;
      c.cle = '';
      return;
    }
    const cle = ix + ',' + iy;
    if (cle !== c.cle) {
      c.cle = cle;
      c.der = null;
      c.vers = null;
      c.vus = [];
      c.br = null;
      const q = choisir(ix, iy);
      if (!q || c.aligne < 0.5) {
        const s = c.sur,
          mur = !s.c && !s.p && Math.abs(s.nx) > 0.6;
        if (iy) {
          c.br = branche(0, iy, 38);
          if (!c.br && iy < 0) {
            bondir(ix * 58, -128);
            return;
          }
        } else if (mur && ix * s.nx < 0) {
          c.br = branche(0, -1, 4);
          if (c.br) c.der = [0, -1];
        } else if (Math.abs(s.nx) > 0.6 || s.c) {
          c.br = branche(ix, 0, 14);
          if (!c.br) {
            bondir(ix * 78, -70);
            return;
          }
        }
      }
    }
    if (c.br) {
      const q = c.br[0];
      if (!q) c.br = null;
      else c.vers = q;
    }
    let av = 66 * dt,
      z = 0;
    while (av > 0 && z++ < 9) {
      if (!c.vers) {
        c.vers = c.br?.length ? c.br[0] : choisir(ix, iy);
        if (!c.vers) {
          if (iy > 0 && m.dist(c.x, c.y + 7) > 5) {
            c.sur = null;
            c.mode = 'tombe';
            c.vy = 15;
            c.vx = 0;
            c.bond = 0.12;
            return;
          }
          break;
        }
      }
      const q = c.vers,
        dx = q.x - c.x,
        dy = q.y - c.y,
        d = Math.hypot(dx, dy);
      if (d > 18) {
        c.vers = null;
        break;
      }
      const sg = -c.ny * dx + c.nx * dy;
      if (Math.abs(sg) > 0.3) c.dir = sg > 0 ? 1 : -1;
      if (d <= av) {
        c.der = d > 0.4 ? [dx / d, dy / d] : c.der;
        c.vus.push([c.sur.x, c.sur.y]);
        if (c.vus.length > 5) c.vus.shift();
        c.x = q.x;
        c.y = q.y;
        c.sur = q;
        av -= Math.max(d, 0.3);
        c.vers = null;
        if (c.br) {
          c.br.shift();
          if (!c.br.length) c.br = null;
        }
      } else {
        c.der = [dx / d, dy / d];
        c.x += (dx / d) * av;
        c.y += (dy / d) * av;
        if (d < 4) c.sur = q;
        av = 0;
      }
    }
    c.v = av >= 66 * dt ? 0 : 1;
    c.ph += dt * 8 * c.v;
  }
  c.th = 0;
  c.pattes = [-34, -14, 14, 34].map(u => ({ u, x: c.x + u * 0.26, y: c.y, k: 1, ax: 0, ay: 0, bx: 0, by: 0 }));
  const tenir = dt => {
    if (c.sac || c.saut) return;
    const but = Math.atan2(c.nx, -c.ny);
    let e = (but - c.th) % 6.2832;
    if (e > 3.1416) e -= 6.2832;
    if (e < -3.1416) e += 6.2832;
    c.th += e * (c.mode === 'tombe' ? 0.1 : 0.24);
    const tx = Math.cos(c.th),
      ty = Math.sin(c.th),
      air = c.mode === 'tombe' || !c.sur,
      N = air ? null : proches(c.x, c.y, 20);
    for (const p of c.pattes) {
      const u = p.u * 0.27 * c.dir,
        v = c.v ? c.dir * 2.6 * Math.cos(c.th - c.th) : 0,
        X = c.x + tx * (u + v),
        Y = c.y + ty * (u + v);
      let b = null,
        D = 13;
      if (N)
        for (const n of N) {
          const d = Math.hypot(n.x - X, n.y - Y) + Math.max(0, -(n.nx * c.nx + n.ny * c.ny)) * 6;
          if (d < D) {
            D = d;
            b = n;
          }
        }
      if (air || !b) {
        p.x = lp(p.x, X - c.nx * -1, 0.4);
        p.y = lp(p.y, Y + 2.5 * Math.cos(c.th), 0.4);
        p.k = 1;
        continue;
      }
      /* le point exact sur la surface, entre deux nœuds */ const e = b.e || 0,
        ux = -b.ny,
        uy = b.nx,
        g0 = b.c ? 0 : cl((X - b.x) * ux + (Y - b.y) * uy, -2.6, 2.6),
        gx = b.x + ux * g0 - b.nx * e,
        gy = b.y + uy * g0 - b.ny * e;
      if (p.k >= 1 && Math.hypot(p.x - gx, p.y - gy) > (c.v ? 4.4 : 2) && c.pattes.filter(q => q.k < 1).length < 2) {
        p.k = 0;
        p.ax = p.x;
        p.ay = p.y;
      }
      if (p.k < 1) {
        p.k = Math.min(1, p.k + dt * 13);
        const k = ease(p.k),
          h = Math.sin(p.k * Math.PI) * 1.9;
        p.x = lp(p.ax, gx, k) + c.nx * h;
        p.y = lp(p.ay, gy, k) + c.ny * h;
      } else if (b.c || b.b) {
        p.x = lp(p.x, gx, 0.5);
        p.y = lp(p.y, gy, 0.5);
      }
      if (Math.hypot(p.x - c.x, p.y - c.y) > 17) {
        p.x = gx;
        p.y = gy;
      }
    }
  };
  /* ce qui lui arrive dessus le pousse, puis il se raccroche où il peut. Coincé, il file au plus près. */
  function subir() {
    if (c.sac || c.saut) return;
    const X = c.x + c.nx * CARAPACE;
    const Y = c.y + c.ny * CARAPACE;
    const dessus = m.corps.find(b => solide(b) && b !== c.sur?.b && m.contient(b, X, Y, 1.5));
    const roche = m.dist(X, Y) < 0.5;
    if (!dessus && !roche) return;
    c.ch = c.vers = c.br = null;
    c.tch = Math.min(c.tch || 0, 0.15);
    let place = null;
    let D = 40;
    const vx = dessus ? dessus.B.getLinearVelocity().x / S : 0;
    for (const n of placesProches(c.x, c.y, 40)) {
      /* il fuit devant ce qui le pousse plutôt que dessous */
      const devant = vx * (n.x - c.x) < 0 ? 8 : 0;
      const d = Math.hypot(n.x - c.x, n.y - c.y) + devant;
      if (d < D && !mur(X, Y, n.x + n.nx * CARAPACE, n.y + n.ny * CARAPACE)) {
        D = d;
        place = n;
      }
    }
    if (!place) return;
    /* vite, mais sans sauter d'un endroit à l'autre */
    const d = Math.hypot(place.x - c.x, place.y - c.y) || 1;
    const k = Math.min(1, 3.2 / d);
    c.x = lp(c.x, place.x, k);
    c.y = lp(c.y, place.y, k);
    c.nx = lp(c.nx, place.nx, 0.35);
    c.ny = lp(c.ny, place.ny, 0.35);
    c.vx = c.vy = 0;
    c.sur = place;
    c.mode = 'libre';
  }
  c.pas = () => {
    avancer();
    subir();
    tenir(1 / 60);
  };
  const avancer = () => {
    const dt = 1 / 60;
    c.t += dt;
    c.salue = Math.max(0, c.salue - dt);
    c.non = Math.max(0, (c.non || 0) - dt);
    if (c.saut) {
      const s = c.saut;
      s.t += dt / 0.38;
      const k = ease(s.t);
      c.x = lp(s.x, P.x - P.f * 6, k);
      c.y = lp(s.y, P.y - 22, k) - Math.sin(k * 3.14) * 16;
      c.nx = 0;
      c.ny = -1;
      if (s.t >= 1) {
        c.saut = null;
        c.sac = 1;
        c.sur = null;
        m.sons.push('pip');
      }
      return;
    }
    if (c.sac) {
      c.x = P.x - P.f * 6;
      c.y = P.y - 22;
      return;
    }
    if (c.mode === 'tombe') {
      c.vy += GRAV * dt;
      /* lâché, il ne pèse rien : le vent l'emporte */
      const [wx, wy] = m.ventEn(c.x, c.y);
      c.vx += wx * 9 * dt;
      c.vy += wy * 9 * dt;
      c.bond = Math.max(0, (c.bond || 0) - dt);
      if (c.mene) {
        const J = c.J || {},
          ix = (J.r || 0) - (J.l || 0);
        c.vx = lp(c.vx, ix * 62, 0.1);
        if (ix) c.dir = ix;
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.nx = lp(c.nx, 0, 0.1);
      c.ny = lp(c.ny, -1, 0.1);
      if (m.dedans(c.x, c.y)) {
        c.vy *= 0.9;
        c.vx *= 0.95;
      }
      let q = null,
        D = c.vy > 0 ? 6 : c.mene ? 5 : 3;
      if (!c.bond)
        for (const n of placesProches(c.x, c.y, 7)) {
          const d = Math.hypot(n.x - c.x, n.y - c.y);
          if (d < D && (n.ny < -0.3 || n.c || (c.mene && c.t % 1 >= 0 && (c.vy > 0 || n.nx)))) {
            D = d;
            q = n;
          }
        }
      if (q) {
        c.sur = q;
        c.mode = 'libre';
        m.sons.push('clac');
        c.vx = 0;
        c.vers = c.der = null;
        c.vus = [];
      } else if (m.dist(c.x, c.y) < 1) {
        const [a, b] = m.pente(c.x, c.y);
        c.x += a * 2;
        c.y += b * 2;
        c.vx *= 0.5;
        c.vy = Math.min(c.vy, 40);
      }
      if (c.y > 230) {
        c.x = P.x;
        c.y = P.y - 20;
        c.vy = 0;
      }
      return;
    }
    const g = m.mouette,
      peur = g && !g.loin && g.mode !== 'porte' && Math.hypot(g.x - c.x, g.y - c.y) < 75 && Math.hypot(P.x - c.x, P.y - c.y) > 70;
    c.cache = lp(c.cache, peur ? 1 : 0, 0.15);
    const s = c.sur;
    if (s) {
      if ((s.c && (!m.cordes.includes(s.c) || s.k >= s.c.x.length)) || (s.b && !m.corps.includes(s.b))) {
        c.sur = null;
        c.mode = 'tombe';
        c.vy = 0;
        return;
      }
      if (!c.ch && !(c.mene && c.v)) {
        c.x = lp(c.x, s.x, 0.5);
        c.y = lp(c.y, s.y, 0.5);
      }
      if (s.c) {
        const q = s.c,
          i = Math.min(s.k, q.charge.length - 1);
        q.charge[i] += 0.35;
        const a = cl(s.k - 1, 0, q.x.length - 1),
          b = cl(s.k + 1, 0, q.x.length - 1),
          dx = q.x[b] - q.x[a],
          dy = q.y[b] - q.y[a],
          l = Math.hypot(dx, dy) || 1,
          sg = dx >= 0 ? 1 : -1;
        c.nx = lp(c.nx, (dy / l) * sg, 0.2);
        c.ny = lp(c.ny, (-dx / l) * sg, 0.2);
      } else {
        /* il commence à tourner avant d'arriver */ const z = c.vers || c.ch?.[c.i] || s,
          f = z === s || z.c ? 0 : cl(1 - Math.hypot(z.x - c.x, z.y - c.y) / 9, 0, 1) * 0.5 + 0.25;
        c.nx = lp(c.nx, lp(s.nx, z.nx, f), 0.3);
        c.ny = lp(c.ny, lp(s.ny, z.ny, f), 0.3);
      }
      if (s.b && !s.b.fixe) m.poids.push({ b: s.b, x: c.x, y: c.y, q: 0.35 });
    } else {
      c.mode = 'tombe';
      return;
    }
    if (c.cache > 0.4 && !c.mene) {
      c.v = 0;
      return;
    }
    if (c.mode === 'coupe') {
      c.pince += dt;
      c.v = 0;
      if (((c.pince * 3) | 0) !== (((c.pince - dt) * 3) | 0)) m.sons.push('clac');
      if (c.pince > (c.mene ? 0.6 : 1.05)) {
        c.mode = 'libre';
        c.pince = 0;
        if (s.c && s.k > 0 && s.k < s.c.x.length - 1) {
          m.coupe(s.c, s.k);
        }
        c.but = null;
        c.salue = 1;
      }
      return;
    }
    if (c.mene && ((c.J && (c.J.l || c.J.r || c.J.u || c.J.d || c.J.ap)) || !c.but)) {
      c.but = null;
      c.ch = null;
      conduire(dt);
      return;
    }
    // suivre Oriane, sauf si on lui a demandé autre chose
    let but = c.but;
    if (!but && P.mode !== 'sonnee') {
      const [x, y] = [P.x - P.f * 16, P.y - 2];
      const d = Math.hypot(x - c.x, y - c.y);
      /* il se pose près d'elle, sur ses pattes ; pas pendu à un mur, ni de l'autre côté */
      if (d > 36 || (d > 12 && (c.ch || c.ny > -0.4 || mur(c.x + c.nx * CARAPACE, c.y + c.ny * CARAPACE, x, y - 4))))
        but = { x, y };
    }
    c.tch = (c.tch || 0) - dt;
    if (but && c.tch < 0) {
      c.tch = but === c.but ? 0.6 : 0.9;
      const l = chemin(but.x, but.y, but.filtre);
      if (l) {
        c.ch = l;
        c.i = 0;
        c.perdu = 0;
      } else {
        c.ch = null;
        c.perdu = 1;
        if (c.but) {
          c.salue = 1;
          c.non = 1.2;
          if (!but.essais) but.essais = 1;
          else if (++but.essais > 5) c.but = null;
        }
      }
    }
    if (!but) {
      c.ch = null;
      c.v = 0;
      return;
    }
    if (c.ch) {
      let av = (but === c.but ? 52 : lp(38, 74, cl(Math.hypot(P.x - c.x, P.y - c.y) / 140, 0, 1))) * dt;
      c.v = 1;
      while (av > 0 && c.i < c.ch.length) {
        const q = c.ch[c.i],
          dx = q.x - c.x,
          dy = q.y - c.y,
          d = Math.hypot(dx, dy);
        if (d > 16) {
          c.ch = null;
          c.tch = 0;
          break;
        }
        const tx = -c.ny,
          sg = dx * tx + dy * c.nx;
        if (Math.abs(sg) > 0.3) c.dir = sg > 0 ? 1 : -1;
        if (d <= av) {
          c.x = q.x;
          c.y = q.y;
          c.sur = q;
          av -= d;
          c.i++;
        } else {
          c.x += (dx / d) * av;
          c.y += (dy / d) * av;
          if (d < 4) c.sur = q;
          av = 0;
        }
      }
      c.ph += dt * 8;
      if (c.ch && c.i >= c.ch.length) {
        c.ch = null;
        c.v = 0;
        if (c.but) {
          if (c.but.coupe && c.sur?.c) {
            c.mode = 'coupe';
            c.pince = 0;
          } else c.but = null;
        }
      }
    } else c.v = 0;
  };
  return c;
}
function dessineCrabe(c, lit, t) {
  if (c.sac) return;
  const ang = c.saut ? 0 : c.th,
    cs = Math.cos(ang),
    sn = Math.sin(ang),
    sol = p => {
      const dx = (p.x - c.x) / c.s,
        dy = (p.y - c.y) / c.s;
      return [(dx * cs + dy * sn) * c.dir, -dx * sn + dy * cs];
    },
    k = lit ? i => i : i => ({ 7: 6, 5: 9, 2: 1, 13: 12, 15: 7, 1: 0 })[i] ?? i;
  at(
    c.x,
    c.y,
    c.s,
    ang,
    () => {
      const h = c.cache;
      /* le corps */ for (const i of [0, 3, 1, 2]) {
        const o = [-34, -14, 14, 34][i],
          T = c.saut ? [o, 0] : sol(c.pattes[i]),
          q = ik(o * 0.4, -26 + h * 14, lp(T[0], o * 0.6, h), lp(T[1], -h * 4, h), 23, 27, o > 0 ? -1 : 1);
        limb(k(i % 3 ? 7 : 1), o * 0.4, -26 + h * 14, 4, q[0], q[1], 3.5);
        limb(k(i % 3 ? 7 : 1), q[0], q[1], 3.5, q[2], q[3], 1.5);
      }
      at(0, h * 18, 1, 0, () => {
        poly(k(7), [-22, -24, -10, -14, 20, -14, 30, -24, 20, -34, -18, -34]);
        at(-6, -30, 1, -0.16 * (1 - h), () => {
          poly(k(5), [-26, 4 + h * 8, -20, -44, 20, -44, 26, 4 + h * 8]);
          poly(k(2), [-26, 4 + h * 8, -20, -44, -8, -44, -10, 4 + h * 8]);
          poly(1, [-22, -28, 22, -28, 23, -22, -23, -22]);
          poly(k(2), [-21, -48, 21, -48, 20, -42, -20, -42]);
          poly(k(15), [-25, -9, 25, -9, 26, -2, -26, -2]);
          poly(k(7), [-25.5, -4, 25.5, -4, 26, -1, -26, -1]);
          const w = Math.sin(t * 7) * 4 - c.v * 4;
          poly(k(15), [-24, -8, -19, -3, -36 + w, 12, -45 + w, 8]);
          poly(k(7), [-26, -7, -21, -2, -32 + w, 20, -40 + w, 17]);
        });
      });
      if (h < 0.7) {
        const co = c.mode === 'coupe',
          up = c.salue > 0 ? Math.sin(t * 12) * 9 - 22 : co ? 14 : 0,
          ou = co ? Math.abs(Math.sin(c.pince * 9.42)) * 11 : c.salue > 0 ? 6 : 0;
        limb(k(7), 22, -24, 3.5, 37, -30 + up, 3);
        poly(k(7), [34, -28 + up, 38, -42 + up - ou * 0.4, 48, -46 + up - ou, 46, -36 + up - ou * 0.4, 42, -32 + up]);
        poly(k(15), [36, -26 + up, 44, -31 + up, 52, -34 + up + ou, 48, -25 + up + ou * 0.6, 40, -22 + up]);
        for (const [u, w] of [
          [22, -50],
          [32, -46],
        ]) {
          limb(k(7), u - 4, -30, 2, u, w, 1.8);
          disc(13, u, w, 5.5, 5.5, 7);
          if ((t * 0.27 + u * 0.1) % 1 < 0.95) rect(0, u + 0.5, w - 2, 2.6, 4);
        }
      }
    },
    c.dir,
  );
}
/* La mouette : la lumière levée l'appelle. Elle se pose, elle pèse, elle porte. Un crabe seul lui fait envie. */
function Mouette(m, P) {
  const g = {
    x: m.LW * 0.5,
    y: -90,
    vx: 0,
    vy: 0,
    f: 1,
    mode: 'loin',
    loin: 1,
    t: 0,
    ph: 0,
    pli: 0,
    but: null,
    s: 0.5,
    cri: 0,
    bec: 0,
    per: null,
    porte: null,
    tp: 0,
    tete: 0,
    ailes: 0,
    freine: 0,
  };
  g.appel = (x, y) => {
    if (g.loin) {
      g.loin = 0;
      g.x = x - P.f * 190;
      g.y = -40;
      m.sons.push('mouette');
    }
    g.but = { x, y: y - 3, lum: 1 };
    g.mode = 'vole';
    g.patience = 9;
  };
  g.va = (x, y) => {
    if (g.loin) {
      g.loin = 0;
      g.x = x - 170;
      g.y = -40;
      m.sons.push('mouette');
    }
    g.patience = 30;
    // un bout de corde libre sous le doigt : elle ira le prendre
    if (!g.porte) {
      let b = null,
        q = 18;
      for (const c of m.cordes)
        for (const e of [0, 1]) {
          const k = e ? c.x.length - 1 : 0;
          if (c.att[k]) continue;
          const d = Math.hypot(c.x[k] - x, c.y[k] - y);
          if (d < q) {
            q = d;
            b = { c, e };
          }
        }
      if (b) {
        g.but = {
          corde: b,
          get x() {
            return b.c.x[b.e ? b.c.x.length - 1 : 0];
          },
          get y() {
            return b.c.y[b.e ? b.c.x.length - 1 : 0] - 5;
          },
        };
        g.mode = 'vole';
        g.per = null;
        return;
      }
    }
    g.but = g.perchoir(x, y) || { x, y, air: 1 };
    g.mode = 'vole';
    g.per = null;
  };
  /* le meilleur endroit où se poser près du doigt : une corde, un objet, un anneau, un rocher */
  g.perchoir = (x, y) => {
    for (const [u, v] of m.sc.anneaux || []) if (Math.hypot(u - x, v - y) < 16) return { x: u, y: v - 2, anneau: [u, v] };
    const h = m.pres(x, y, 12);
    if (h) {
      const c = h.c;
      let k = h.k;
      return {
        c,
        k,
        get x() {
          return c.x[Math.min(k, c.x.length - 1)];
        },
        get y() {
          return c.y[Math.min(k, c.y.length - 1)];
        },
      };
    }
    const r = m.sonde(x, y - 10, x, y + 80);
    if (r && r.ny < -0.5) {
      if (r.b) {
        const b = r.b,
          dx = r.x - b.x,
          dy = r.y - b.y,
          u = dx * b.c + dy * b.s,
          v = -dx * b.s + dy * b.c;
        return {
          b,
          get x() {
            return m.monter(b, u, v)[0];
          },
          get y() {
            return m.monter(b, u, v)[1];
          },
        };
      }
      return { x: r.x, y: r.y };
    }
    return null;
  };
  const lacher = () => {
    if (g.porte) {
      const { c, e } = g.porte;
      c.att[e ? c.att.length - 1 : 0] = null;
      g.porte = null;
    }
  };
  g.partir = () => {
    lacher();
    g.per = null;
    g.but = { x: g.x + (g.x < m.LW / 2 ? -1 : 1) * 320, y: -90, part: 1 };
    g.mode = 'vole';
  };
  g.pas = () => {
    if (g.loin) return;
    const dt = 1 / 60;
    g.t += dt;
    g.cri = Math.max(0, g.cri - dt);
    g.patience -= dt;
    const c = m.crabe,
      vent = Math.abs(m.vent);
    if (vent > 9 && !g.but?.part) g.partir();
    if (g.mode === 'pose') {
      const p = g.per;
      if ((p.c && !m.cordes.includes(p.c)) || (p.b && !m.corps.includes(p.b))) {
        g.mode = 'vole';
        g.but = { x: g.x, y: g.y - 40, air: 1 };
        g.per = null;
        return;
      }
      g.x = p.x;
      g.y = p.y;
      g.pli = lp(g.pli, 1, 0.12);
      g.freine = 0;
      if (p.c) p.c.charge[Math.min(p.k, p.c.x.length - 1)] += 0.5;
      if (p.b && !p.b.fixe) m.poids.push({ b: p.b, x: g.x, y: g.y, q: 0.5 });
      const v = p.b ? m.vitesse(p.b) : p.c ? [p.c.vx[p.k] || 0, p.c.vy[p.k] || 0] : [0, 0];
      g.pre = (g.pre || 0) - dt;
      if (Math.hypot(...v) > 95) {
        g.mode = 'vole';
        g.per = null;
        g.but = { x: g.x + g.f * 20, y: g.y - 46, air: 1 };
        m.sons.push('mouette');
        g.cri = 0.5;
        return;
      }
      if (
        c &&
        !c.sac &&
        !c.saut &&
        Math.hypot(P.x - c.x, P.y - c.y) > 90 &&
        Math.hypot(c.x - g.x, c.y - g.y) < 170 &&
        g.t > g.tp
      ) {
        g.mode = 'vole';
        g.per = null;
        g.but = {
          proie: 1,
          get x() {
            return c.x;
          },
          get y() {
            return c.y - 9;
          },
        };
        m.sons.push('mouette');
        g.cri = 0.6;
        return;
      }
      if (g.patience < 0 && !P.appelle) {
        g.partir();
      }
      return;
    }
    const b = g.but;
    if (!b) {
      g.partir();
      return;
    }
    let dx = b.x - g.x,
      dy = b.y - 4 - g.y;
    const d = Math.hypot(dx, dy),
      V = b.proie ? 150 : b.part ? 130 : 118,
      arr = cl(d / 46, 0, 1),
      w = lp(18, V, arr);
    let hx = (dx / (d || 1)) * w,
      hy = (dy / (d || 1)) * w;
    if (d > 60) hy -= 12 + Math.min(30, d * 0.1);
    const k = 1 - Math.exp(-dt * (d < 40 ? 7 : 3.2));
    g.vx += (hx - g.vx) * k + m.vent * 2 * dt;
    g.vy += (hy - g.vy) * k;
    g.x += g.vx * dt;
    g.y += g.vy * dt;
    if (Math.abs(g.vx) > 8) g.f = Math.sign(g.vx);
    g.pli = lp(g.pli, 0, 0.2);
    g.freine = lp(g.freine, !b.air && !b.part && d < 34 ? 1 : 0, 0.15);
    const eff = cl((-g.vy + 20) / 70 + (g.porte ? 0.6 : 0) + g.freine, 0.12, 1.3);
    g.eff = lp(g.eff || 0, eff, 0.08);
    g.ph += dt * lp(5, 15, cl(g.eff, 0, 1));
    if (b.part && g.y < -60) {
      g.loin = 1;
      g.mode = 'loin';
      return;
    }
    if (b.air && d < 9) {
      g.tp2 = (g.tp2 || 0) + dt;
      if (g.tp2 > 1.5) {
        g.tp2 = 0;
        if (g.porte) {
          lacher();
          g.but = g.perchoir(g.x, g.y + 20) || b;
        } else {
          const p = g.perchoir(g.x, g.y);
          g.but = p || b;
          if (!p) g.partir();
        }
      }
      return;
    }
    if (b.lum) {
      if (P.appelle && d < 30) {
        b.x = P.main[0] - P.f * 18;
        b.y = P.main[1] - 12;
      } else if (!P.appelle) {
        const p = g.perchoir(P.x + P.f * 30, P.y - 20);
        g.but = p || b;
        if (!p) g.partir();
      }
      return;
    }
    if (d < 5.5) {
      if (b.corde) {
        const { c, e } = b.corde;
        if (m.cordes.includes(c)) {
          g.porte = { c, e };
          c.att[e ? c.att.length - 1 : 0] = { main: () => [g.x + g.f * 1.5, g.y + 4] };
          g.but = { x: g.x, y: g.y - 34, air: 1 };
          g.tp2 = -6;
          m.sons.push('mouette');
          g.cri = 0.4;
        } else g.but = null;
        return;
      }
      if (b.proie) {
        g.bec = (g.bec || 0) + dt;
        if (((g.bec * 4) | 0) !== (((g.bec - dt) * 4) | 0)) m.sons.push('clac');
        if (g.bec > 1.6 || c.sac || Math.hypot(P.x - c.x, P.y - c.y) < 60) {
          g.bec = 0;
          g.tp = g.t + 7;
          g.but = g.perchoir(g.x + g.f * 50, g.y - 50) || { x: g.x + g.f * 40, y: g.y - 50, air: 1 };
          g.cri = 0.6;
          m.sons.push('mouette');
        }
        return;
      }
      if (g.porte && b.anneau) {
        const { c, e } = g.porte;
        c.att[e ? c.att.length - 1 : 0] = { fixe: b.anneau };
        g.porte = null;
        m.sons.push('noue');
      } else if (g.porte) lacher();
      g.mode = 'pose';
      g.per = b;
      g.but = null;
      g.vx = g.vy = 0;
    }
  };
  return g;
}
function dessineMouette(g, lit, t) {
  if (g.loin) return;
  const B1 = lit ? '#f4f1e6' : '#7d93ad',
    B2 = lit ? '#c3ccd6' : '#56698a',
    G1 = lit ? '#8b9bb0' : '#3c4f70',
    N = '#10192a',
    J = lit ? '#f2a531' : '#8a6a35',
    pose = g.mode === 'pose',
    p = g.pli,
    v = Math.hypot(g.vx, g.vy),
    tan = pose ? 0 : cl(Math.atan2(g.vy, Math.abs(g.vx) + 30) * 0.7 - g.freine * 0.75, -1, 0.7),
    bat = Math.sin(g.ph) * lp(0.18, 1, cl(g.eff || 0, 0, 1)),
    plume = (t * 0.21 + 0.3) % 1,
    pic = g.bec > 0 && g.mode !== 'pose' ? Math.abs(Math.sin(g.bec * 12.6)) * 0.6 : 0;
  at(
    g.x,
    g.y,
    g.s,
    tan,
    () => {
      const aile = (o, c, c2) => {
        if (p > 0.6) return;
        const a = -bat * 1.05 - 0.12 + o * 0.12,
          l1 = 15,
          l2 = 19,
          e = [-1 + Math.cos(a - 1.1) * l1 * 0.55 + o * 2, -9 + Math.sin(a - 1.1) * l1],
          w = a * 1.35 + (bat < 0 ? 0.55 : -0.1),
          f = [e[0] - 7 + Math.cos(w) * 2, e[1] + Math.sin(w - 0.9) * l2];
        poly(c, [4 + o * 2, -9, -7 + o * 2, -8, e[0] - 6, e[1] + 2, e[0] + 3, e[1] - 1]);
        poly(c2, [e[0] - 6, e[1] + 2, e[0] + 3, e[1] - 1, f[0] - 1, f[1], f[0] - 6, f[1] + 3]);
        poly(N, [
          f[0] - 1,
          f[1],
          f[0] - 6,
          f[1] + 3,
          lp(f[0] - 6, e[0] - 6, 0.32),
          lp(f[1] + 3, e[1] + 2, 0.32),
          lp(f[0] - 1, e[0] + 3, 0.25),
          lp(f[1], e[1] - 1, 0.25),
        ]);
      };
      aile(-1, B2, G1);
      // pattes
      if (pose || g.freine > 0.3 || g.porte) {
        for (const o of [-1.5, 1.5]) {
          limb(J, o, -4, 0.6, o + (pose ? 0 : 2), pose ? -0.3 : 3, 0.5);
          poly(J, [o - 1, 0 + (pose ? 0 : 3), o + 2.6, 0 + (pose ? 0 : 3), o + 0.4, -1 + (pose ? 0 : 3)]);
        }
      } else limb(J, -5, -5, 0.5, -11, -5, 0.4);
      // queue, corps
      poly(B2, [-9, -9, -19, -8, -20, -5.5, -9, -5.5]);
      poly(N, [-17, -8.3, -20.5, -7.8, -20, -5.5, -16.5, -5.5]);
      poly(B1, [-11, -8, -5, -12, 4, -13, 9, -10, 8, -5.5, 2, -3, -6, -4]);
      poly(B2, [-11, -8, -6, -4, 2, -3, 8, -5.5, 2, -5.5, -5, -6.5]);
      if (p > 0.4) {
        const u = plume < 0.12 && pose ? Math.sin((plume / 0.12) * 3.14) * 3 : 0;
        poly(G1, [4, -11.5 - u, -5, -11.5 - u, -15, -8, -19, -5.5, -9, -5.5, 2, -6.5]);
        poly(N, [-13, -8, -22, -5, -19, -4.3, -11, -6]);
      }
      // cou, tête, bec : elle hoche, elle crie, elle picore
      const h = pose ? Math.sin(t * 1.7) * 0.6 : 0,
        X = 11 + pic * 7,
        Y = -15.5 + h + pic * 12 + (pose ? -1.5 : 0),
        cr = g.cri > 0 ? 2.6 : 0.3;
      poly(B1, [4, -12.5, 9, -7.5, X + 2, Y + 3, X - 3, Y - 1]);
      poly(B1, [X - 3.5, Y - 1, X - 1, Y - 4, X + 2.5, Y - 3.8, X + 4.2, Y - 1, X + 3, Y + 2.2, X - 1.5, Y + 3]);
      poly(J, [X + 3.8, Y - 1.8, X + 11, Y - 0.4 - cr * 0.5, X + 10.5, Y + 1.4 - cr * 0.4, X + 3.6, Y + 0.6]);
      if (cr > 1) poly(J, [X + 3.6, Y + 0.8, X + 9.5, Y + 2 + cr, X + 3, Y + 2.2]);
      poly('#c8412f', [X + 9, Y + 0.1, X + 10.6, Y + 0.3, X + 10, Y + 1.6]);
      disc(N, X + 1.2, Y - 1.4, 0.85, 0.85, 6);
      aile(1, lit ? '#dfe5ea' : B2, G1);
    },
    g.f,
  );
}
