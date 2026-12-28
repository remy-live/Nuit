/* ═════════════ D'UNE POSE À L'AUTRE ═════════════
   Une seule règle pour tout enchaîner. Quand la pose voulue saute, d'un geste à l'autre ou d'un appui à l'autre, l'écart n'est pas montré :
   il est mis de côté, avec l'élan qu'avait le corps, et il fond comme un ressort bien amorti.
   Chaque passage est donc continu, en place et en vitesse, sans qu'aucun mouvement ait à connaître le précédent. */
function Transition(D) {
  const { P } = D;

  /* la pose en 14 nombres : bassin x y · buste · tête · pied x y angle · l'autre pied x y angle · main x y · l'autre main x y */
  const EN_X = [0, 4, 7, 10, 12];
  const EN_Y = [1, 5, 8, 11, 13];
  const ANGLES = [2, 3, 6, 9];
  /* ce qui bouge ensemble, et le bond à partir duquel on parle d'un saut */
  const GROUPES = [
    [[0, 1], 2.4],
    [[2], 0.14],
    [[3], 0.2],
    [[4, 5], 5],
    [[6], 0.5],
    [[7, 8], 5],
    [[9], 0.5],
    [[10, 11], 5.5],
    [[12, 13], 5.5],
  ];

  /* la même pose, sans rotation d'ensemble : chaque point là où il est vraiment */
  const aPlat = ({ hx, hy, ln, na, A, Q, m1, m2, rot: r, ox, oy }) => {
    const c = Math.cos(r);
    const n = Math.sin(r);
    const W = ([x, y]) => [(x - ox) * c - (y - oy) * n + ox, (x - ox) * n + (y - oy) * c + oy];
    return [...W([hx, hy]), ln + r, na + r * 0.45, ...W(A), A[2] + r, ...W(Q), Q[2] + r, ...W(m1), ...W(m2)];
  };

  let brut = null; // la pose voulue, la dernière fois
  let vitesse; // sa vitesse
  let ecart; // ce qu'il reste à rattraper, et à quelle vitesse
  let elan;
  let avant = {}; // où elle était, et de quel côté elle regardait
  let pasDuCorps;

  D.oublierPose = () => {
    brut = null;
  };

  /* elle a changé de sens sans pivoter : ce qui était devant est derrière */
  function retourner() {
    for (const L of [brut, ecart, elan, vitesse]) {
      for (const i of EN_X) L[i] = -L[i];
      for (const i of ANGLES) L[i] = -L[i];
    }
    P.pan = -P.pan;
    P.panv = -P.panv;
  }

  /* de combien la pose a changé, une fois retiré ce qui vient d'un déplacement du corps entier. Null : elle est ailleurs. */
  function changement(R) {
    const dx = P.x - avant.x;
    const dy = P.y - avant.y;
    const sx = dx - pasDuCorps[0];
    const sy = dy - pasDuCorps[1];
    const attendu = Math.hypot(P.vx, P.vy) / 60 + 1.5;
    const bond = Math.hypot(dx, dy) > attendu && Math.hypot(sx, sy) > 1.5;
    pasDuCorps = bond ? [P.vx / 60, P.vy / 60] : [dx, dy];
    if (bond && Math.hypot(sx, sy) > 70) return null;
    const C = R.map((q, i) => q - brut[i]);
    if (bond) {
      /* pendant qu'elle pivote, son avant n'est pas encore du côté où elle va */
      const face = P.f * (P.demi > 0 ? Math.cos(P.demi * Math.PI) : 1);
      for (const i of EN_X) C[i] += (sx * face) / EO;
      for (const i of EN_Y) C[i] += sy / EO;
    }
    for (const i of ANGLES) C[i] -= Math.round(C[i] / TAU) * TAU;
    return C;
  }

  D.fondre = z => {
    const R = aPlat(z);
    const n = R.length;
    const zeros = () => new Array(n).fill(0);
    if (!brut) {
      brut = R;
      vitesse = zeros();
      ecart = zeros();
      elan = zeros();
      pasDuCorps = [0, 0];
    } else {
      if (P.f !== avant.f && !(P.demi > 0)) retourner();
      const C = changement(R);
      if (!C) {
        vitesse = zeros();
        ecart = zeros();
        elan = zeros();
      } else
        for (const [G, bond] of GROUPES) {
          let q = 0;
          for (const i of G) q = Math.hypot(q, C[i] - vitesse[i]);
          for (const i of G)
            if (q > bond) {
              ecart[i] -= C[i] - vitesse[i];
              elan[i] += vitesse[i] * 30;
              vitesse[i] *= 0.5;
            } else vitesse[i] = C[i];
        }
      /* l'écart fond */
      const w = P.lache > 0 || P.lent > 0 ? 10.5 : 14.5;
      const dt = 1 / 60;
      const k = Math.exp(-w * dt);
      for (let i = 0; i < n; i++) {
        const e = ecart[i];
        const b = elan[i] + w * e;
        ecart[i] = (e + b * dt) * k;
        elan[i] = (elan[i] - b * w * dt) * k;
        brut[i] = R[i];
      }
    }
    avant = { x: P.x, y: P.y, f: P.f };
    const r = R.map((q, i) => q + ecart[i]);
    return [r[0], r[1], r[2], r[3], r.slice(4, 7), r.slice(7, 10), r.slice(10, 12), r.slice(12, 14), 0, 0, 0];
  };
}
