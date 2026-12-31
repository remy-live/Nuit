/* ═════════════ LES POISSONS ═════════════
   Trois choses, et rien d'autre : ils vont à la lumière, ils préfèrent l'eau, et l'eau les porte.
   Au sec, ils sautillent vers la lumière la plus proche ; un cercle d'eau à leur portée, et ils y bondissent. Dans un cercle, chacun prend sa place : quand l'eau manque, le plus au bord retombe. Quand l'eau passe d'une lumière à l'autre, ils passent avec elle.
   Le petit orange, lui, suit sa lanterne. */
import { T, borne, entre, hasard, placer, poly } from '../film/dessin.js';
import { CHENAL, PLACE, POISSONS, hauteur } from './plan.js';

const R = 4, // son demi-corps
  POIDS = 330,
  BOND = 118, // un cercle est à sa portée à cette distance, de côté
  VUE = [330, 95], // de si loin il voit une lanterne de mât ; la sienne, à elle
  VUE_PETIT = [330, 260],
  VOIT_L_EAU = 210;
export function Poissons(N, { px, py }) {
  const { m, P } = N,
    { eau } = m,
    L = POISSONS.map((o, i) => ({
      ...{ i, petit: o.petit || 0, x: px(o.x), y: py(o.v ?? hauteur(o.x)) - R, vx: 0, vy: 0, a: 0, sens: i % 2 ? 1 : -1 },
      ...{
        t: 0.4 + hasard(i, 3),
        nage: hasard(i, 5) * 6,
        rang: 0.35 + 0.6 * hasard(i, 9),
        libre: 0,
        seul: 0,
        cercle: null,
        ou: 'sable',
      },
    }));
  /* l'eau en l'air autour de lui : combien, à quelle vitesse, et qui la porte */
  const enLAir = q => {
    let [s, vx, vy, l, d0] = [0, 0, 0, null, 1e9];
    for (const b of m.billes) {
      const d = Math.hypot(b.x - q.x, b.y - q.y);
      if (d > 15) continue;
      s += b.a;
      vx += b.a * b.vx;
      vy += b.a * b.vy;
      if (d < d0) [d0, l] = [d, b.l];
    }
    return s > 75 ? { vx: vx / s, vy: vy / s, l } : null;
  };
  const dedans = l => L.reduce((n, q) => n + (q.cercle === l ? 1 : 0), 0);
  const placeDans = l => l.tient >= PLACE * (dedans(l) + 1);
  /* l'eau profonde la plus proche qu'il voit d'où il est : pas celle qu'une dune lui cache */
  const eauPres = q => {
    const L = eau
      .nappes(q.x - VOIT_L_EAU, q.x + VOIT_L_EAU, q.y - 60)
      .filter((n, i) => i % 4 === 0 && n.fond - n.haut > 12)
      .sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x));
    const oeil = { x: q.x, y: q.y - 5 };
    return L.find(n => m.clair(oeil, n.x, n.haut - 3));
  };
  const lumierePres = q => {
    const [loin, sienne] = q.petit ? VUE_PETIT : VUE;
    let [b, d] = [null, 1e9];
    for (const t of m.torches) {
      const e = Math.hypot(t.x - q.x, t.y - q.y);
      if (t.feu && e < loin && e < d && m.clair(t, q.x, q.y - 6)) [b, d] = [t, e];
    }
    const l = m.lampe,
      e = Math.hypot(l.x - q.x, l.y - q.y) * (q.petit ? 0.4 : 1);
    if (l.feu && e < sienne * (q.petit ? 0.4 : 1) && e < d) b = l;
    return b;
  };
  /* un bond jusque dans un cercle : l'arc passe un peu au-dessus de son bord, et rien ne doit être en travers */
  const bondir = q => {
    for (const l of m.cercles()) {
      if (!l.feu || Math.abs(l.x - q.x) > BOND || !placeDans(l)) continue;
      const bas = l.y + l.rayon * 0.45,
        x = l.x + borne(q.x - l.x, -0.4 * l.rayon, 0.4 * l.rayon),
        h = Math.max(10, q.y - bas + 12),
        vy = Math.sqrt(2 * POIDS * h),
        t = vy / POIDS + Math.sqrt(24 / POIDS),
        vx = (x - q.x) / t;
      let libre = 1;
      for (let i = 1; i < 9 && libre; i++) {
        const u = (t * i) / 9;
        libre = m.dist(q.x + vx * u, q.y - vy * u + 0.5 * POIDS * u * u) > 1;
      }
      if (!libre) continue;
      Object.assign(q, { vx, vy: -vy, saut: 1, ou: 'air', sens: Math.sign(vx) || q.sens });
      m.sons.push(['goutte', 0.5]);
      return true;
    }
  };
  /* à bout de souffle : à peine un sursaut */
  const fremir = q => Object.assign(q, { vy: -18 - 14 * Math.random(), t: 0.9 + 1.8 * Math.random() });
  const sautiller = q => {
    const w = eauPres(q),
      l = w || lumierePres(q),
      d = l ? l.x - q.x : 0,
      /* il ne vient pas jusque dessous : chacun garde sa place, un peu autour */
      va = l && Math.abs(d) > (w ? 6 : 18 + 14 * hasard(q.i, 17));
    q.vise = l;
    q.sens = va ? Math.sign(d) : Math.random() < 0.4 ? -q.sens : q.sens;
    const f = q.petit && va ? 1.12 : 1;
    q.vy = -(va ? 78 + 34 * Math.random() : 26 + 30 * Math.random()) * f;
    q.vx = va ? q.sens * (46 + 22 * Math.random()) * f : (Math.random() - 0.5) * 16;
    q.ou = 'air';
    q.t = va ? 0.16 + 0.4 * Math.random() : 0.7 + 1.6 * Math.random();
  };
  /* dans l'eau : il y tourne autour de la lumière, ou il va et vient */
  const nager = (q, dt, w) => {
    const l = w.l;
    let [vx, vy] = [w.vx, w.vy];
    if (l) {
      const dx = q.x - l.x,
        dy = q.y - l.y,
        d = Math.hypot(dx, dy) || 1,
        ou = entre(l.r0 + 8, Math.max(l.r0 + 9, l.rayon - 5), q.rang),
        s = q.i % 2 ? 1 : -1,
        v = 26 + 8 * hasard(q.i, 13);
      vx += (-dy / d) * s * v + (dx / d) * borne(ou - d, -10, 10) * 5;
      vy += (dx / d) * s * v + (dy / d) * borne(ou - d, -10, 10) * 5;
    } else {
      const f = Math.min(w.haut + 0.55 * (w.fond - w.haut), w.fond - 6);
      /* le petit ne s'éloigne pas du bord, tant qu'il ne lui a pas dit au revoir */
      if (q.chenal && !q.libre && Math.abs(q.x - px(CHENAL.de + 3.4)) > 26) q.sens = Math.sign(px(CHENAL.de + 3.4) - q.x);
      if (q.libre) q.sens = 1;
      vx += q.sens * (q.libre ? 58 : 20);
      vy += borne(f - q.y + 4 * Math.sin(q.nage * 0.4 + q.i), -9, 9) * 2.4;
    }
    const k = Math.min(1, (l ? 7 : 3) * dt);
    q.vx += (vx - q.vx) * k;
    q.vy += (vy - q.vy) * k;
    if (Math.abs(q.vx) > 5) q.sens = Math.sign(q.vx);
  };
  const vivre = (q, dt) => {
    q.nage += dt * (4 + 0.09 * Math.hypot(q.vx, q.vy));
    q.exclu = Math.max(0, (q.exclu || 0) - dt);
    if (q.salue) q.salue += dt;
    if (q.salue > 0.6 && q.saute) {
      Object.assign(q, { saute: 0, vy: -215, vx: -26, exclu: 0.45, sens: -1 });
      m.sons.push(['goutte', 0.8]);
    }
    const air = q.exclu ? null : enLAir(q),
      n = !air && m.dedans(q.x, q.y) ? eau.nappe(q.x, q.y - 30) : null,
      lit = n && n.fond - n.haut > 9 ? { l: null, vx: 0, vy: 0, haut: n.haut, fond: n.fond } : null,
      w = air || lit,
      avant = q.ou;
    q.cercle = air?.l || null;
    q.ou = w ? 'eau' : avant === 'eau' ? 'air' : avant;
    if (w) {
      if (avant !== 'eau') m.sons.push(['goutte', 0.35]);
      nager(q, dt, w);
      q.saut = 0;
      if (lit && q.x > px(CHENAL.de) + 14) {
        /* le petit attend les autres */
        q.chenal = 1;
        if (!q.petit || q.salue > 1.2) q.libre = 1;
      }
    } else q.vy += POIDS * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    /* le sable */
    const e = R - m.dist(q.x, q.y);
    if (e > 0) {
      const [a, b] = m.pente(q.x, q.y);
      q.x += a * e;
      q.y += b * e;
      const c = q.vx * a + q.vy * b;
      if (c < 0) {
        q.vx -= a * c;
        q.vy -= b * c;
      }
      if (lit && Math.abs(a) > 0.4) q.sens = Math.sign(a);
      if (!w) {
        q.ou = 'sable';
        /* sur une pente raide, il glisse */
        const f = Math.abs(a) > 0.42 ? 1.2 : 9;
        q.vx *= Math.exp(-f * dt);
        q.t -= dt;
        q.pente = Math.atan2(a, -b);
        if (q.t <= 0) q.calme ? fremir(q) : bondir(q) || sautiller(q);
      }
    }
    /* comment il se tient : dans l'eau et en l'air, dans le sens où il va ; au sec, couché, et sa queue bat */
    const v = Math.hypot(q.vx, q.vy),
      but =
        q.ou === 'sable'
          ? (q.pente || 0) * q.sens + 0.12 * Math.sin(q.nage * 3) * (q.t < 0.25 ? 1 : 0.15)
          : v > 12
            ? borne(Math.atan2(q.vy, Math.abs(q.vx) + 6), -1.2, q.ou === 'air' ? 0.7 : 1.2)
            : 0;
    q.a += (but - q.a) * Math.min(1, 9 * dt);
    q.couche = (q.couche ?? 1) + ((q.ou === 'sable' ? 1 : 0) - (q.couche ?? 1)) * Math.min(1, 8 * dt);
  };
  /* un petit bond sur place, vers elle ; et, dans le chenal, un grand, hors de l'eau */
  const sauter = (q, s) => Object.assign(q, { vy: -92, vx: 18 * s, sens: s, ou: 'air', t: 0.9 });
  const saluer = q => Object.assign(q, { salue: 0.001, saute: 1 });
  /* un cercle trop petit pour ceux qu'il tient : le plus au bord n'a plus d'eau */
  const serrer = dt => {
    for (const l of m.cercles()) {
      const D = L.filter(q => q.cercle === l);
      l.manque = D.length * PLACE > l.tient + 60 ? (l.manque || 0) + dt : 0;
      if (l.manque < 0.5) continue;
      l.manque = 0;
      const q = D.reduce((b, p) => (Math.hypot(p.x - l.x, p.y - l.y) > Math.hypot(b.x - l.x, b.y - l.y) ? p : b));
      Object.assign(q, { exclu: 1, cercle: null });
    }
  };
  /* couchés côte à côte, pas l'un sur l'autre */
  const ecarter = dt => {
    for (const p of L)
      for (const q of L) {
        const d = q.x - p.x;
        if (p.i >= q.i || p.ou !== 'sable' || q.ou !== 'sable' || Math.abs(d) > 15 || Math.abs(q.y - p.y) > 9) continue;
        const e = (15 - Math.abs(d)) * 2.4 * dt * (d < 0 ? -1 : 1);
        if (!q.calme) q.x += e;
        if (!p.calme) p.x -= e;
      }
  };
  return {
    L,
    sauter,
    saluer,
    pas(dt) {
      for (const q of L) vivre(q, dt);
      serrer(dt);
      ecarter(dt);
    },
    dessine: (r, c) => {
      for (const q of L) if (q.x > r.cx - 20 && q.x < r.cx + r.vw + 20) peindre(q, c);
    },
  };
}
/* vu de profil dans l'eau, un peu de dessus quand il est couché */
const ROBES = [
  ['#8fc4cc', '#c2e2e0', '#5d93a4'],
  ['#ffb070', '#ffd9a4', '#d9784a'],
];
export function peindre(q, taille = 0.94) {
  const [c, clair, ombre] = ROBES[q.petit],
    b = Math.sin(q.nage * 2) * (q.ou === 'sable' ? 1.6 : 1.1),
    e = entre(1, 0.78, q.couche || 0);
  placer(q.x, q.y + (q.ou === 'sable' ? 1.4 : 0), taille * (q.petit ? 0.86 : 1), q.a * q.sens, () => {
    T.g.scale(q.sens, e);
    poly(ombre, [-5.4, 0, -10.4, -3.8 + b, -9.2, b * 0.6, -10.2, 3.6 + b]);
    poly(ombre, [1, -3.2, -2.4, -5.4, -4.4, -1.6]);
    poly(c, [8, 0.2, 5.6, -2, 1.6, -3.3, -2.6, -2.5, -6, -0.5, -6, 0.6, -2.6, 2.4, 2, 3, 5.8, 1.9]);
    poly(clair, [8, 0.2, 5.8, 1.9, 2, 3, -2.6, 2.4, -6, 0.6, -1, 0.9, 4, 0.7]);
    poly(ombre, [2, 0.6, -0.8, 2.6 + b * 0.3, -1.6, 0.6]);
    poly('#10142a', [5.2, -1.1, 5.9, -0.5, 5.2, 0.1, 4.5, -0.5]);
  });
}
