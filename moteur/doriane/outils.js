/* ═════════════ OUTILS DE DORIANE ═════════════
   Les mesures de son corps, et trois petites mathématiques qui servent partout.
   Unités du corps : 1 = EO pixel. Elle regarde vers +x, les pieds en 0,0 ; y monte vers le négatif. */
const EO = 0.62;
const CUISSE = 12.9;
const TIBIA = 12.9;
const TAU = Math.PI * 2;
/* la vitesse qu'on a, un pas de temps avant le choc, quand on tombe de h pixels. 11 mètres l'assomment, 14 la tuent. */
const vitesseDeChute = h => Math.sqrt(2 * GRAV * h) - GRAV / 60;
const CHUTE = { assomme: vitesseDeChute(110), tue: vitesseDeChute(140) };

/* le treuil : le rayon de la manivelle, et où se trouve sa poignée */
const MANI = 4.8;
const poignee = t => [t.x + Math.cos(t.a * 2.5) * MANI, t.y + Math.sin(t.a * 2.5) * MANI];

/* un départ et une arrivée en douceur */
const ease = t => {
  t = cl(t, 0, 1);
  return t * t * (3 - 2 * t);
};

/* une phase, toujours entre 0 et 1 */
const cycle = u => ((u % 1) + 1) % 1;
/* sous quel angle on la voit : 0, elle regarde où elle va ; pi/2, elle nous regarde ; -pi/2, elle nous tourne le dos. P.demi : elle fait demi-tour. P.large : elle marche vers nous, ou vers le fond (corps.js, enjambee). */
const azimut = P => (P.large ? P.large.f : (P.demi || 0) * Math.PI);
const FLANC = 9.4; // à quelle distance de son flanc est la main qui porte

/* deux points à mi-chemin l'un de l'autre */
const mele = (a, b, k) => a.map((v, i) => lp(v, b[i], k));

/* un membre à deux os : de a vers b, où est l'articulation, et où s'arrête le bout s'il est trop loin */
function ik(ax, ay, bx, by, a, b, s) {
  let x = bx - ax;
  let y = by - ay;
  let d = Math.hypot(x, y) || 0.01;
  const m = a + b - 0.05;
  if (d > m) {
    bx = ax + (x / d) * m;
    by = ay + (y / d) * m;
    x = bx - ax;
    y = by - ay;
    d = m;
  }
  const c = cl((a * a + d * d - b * b) / (2 * a * d), -1, 1);
  const t = Math.atan2(y, x) + s * Math.acos(c);
  return [ax + Math.cos(t) * a, ay + Math.sin(t) * a, bx, by];
}

/* un pied, sur un cycle de marche : il attaque du talon, se pose, roule et pousse de la pointe.
   p la phase, s la demi-foulée, v l'allure (0 marche, 1 course), las la fatigue. Rend [x, y, angle]. */
function piedMarche(p, s, v, las = 0) {
  p = cycle(p);
  const A = lp(0.6, 0.4, v);
  const tourne = (X, Y, a) => [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a)];
  const auSol = q => {
    const u = q / A;
    const x = lp(s, -s, u);
    const t = 0.62;
    if (u < 0.16) {
      const a = -(1 - u / 0.16) * lp(0.34, 0.12, v) * (1 - las * 0.7);
      const [X, Y] = tourne(3.5, -4, a);
      return [x - 3.5 + X, Y, a];
    }
    if (u > t) {
      const a = (u - t) / (1 - t);
      const b = a * a * lp(0.95, 1.15, v) * (1 - las * 0.45);
      const [X, Y] = tourne(-6, -4, b);
      return [x + 6 + X, Y, b];
    }
    return [x, -4, 0];
  };
  if (p < A) return auSol(p);
  const u = (p - A) / (1 - A);
  const a = auSol(A - 1e-4);
  const b = auSol(0);
  const L = lp(3.2, 13, v) * (1 - las * 0.6);
  const e = ease(u);
  const leve = lp(0.25, 0.7, v);
  return [
    lp(a[0], b[0], lp(u, e, 0.65)),
    lp(a[1], b[1], e) - Math.sin(Math.PI * Math.min(1, u * 1.15)) * L * (1 - u * 0.35),
    u < 0.55 ? lp(a[2], leve, u / 0.55) : lp(leve, b[2], ease((u - 0.55) / 0.45)),
  ];
}
