/* ═════════════ MOLLE ═════════════ le même corps, livré à la physique : dix os et des articulations */
function Poupee(m, P) {
  const W = m.monde;
  const Z = P.Z;
  const { f } = P;
  const corps = [];

  const os = (ax, ay, bx, by, epais, d = 0.9) => {
    const l = Math.hypot(bx - ax, by - ay) / 2;
    const b = W.createBody({
      type: 'dynamic',
      position: V2(((ax + bx) / 2) * S, ((ay + by) / 2) * S),
      angle: Math.atan2(by - ay, bx - ax),
      angularDamping: 1.2,
      linearDamping: 0.1,
    });
    b.createFixture(new planck.Box(Math.max(0.05, l * S), epais * S), {
      density: d,
      friction: 0.6,
      filterCategoryBits: 4,
      filterMaskBits: 3,
      filterGroupIndex: -7,
    });
    b.setLinearVelocity(V2(P.vx * S * 0.8, Math.min(P.vy, 60) * S * 0.4));
    b.l = l;
    corps.push(b);
    return b;
  };
  /* de son repère au monde */
  const g = (x, y) => {
    const c = Math.cos(Z[8]);
    const n = Math.sin(Z[8]);
    const X = x - Z[9];
    const Y = y - Z[10];
    return [P.x + f * (X * c - Y * n + Z[9]) * EO, P.y - 1 + (X * n + Y * c + Z[10]) * EO];
  };
  const pt = (u, w) => [Z[0] + Math.cos(Z[2]) * u + Math.sin(Z[2]) * w, Z[1] + Math.sin(Z[2]) * u - Math.cos(Z[2]) * w];
  const lier = (a, b, p, lo, hi) =>
    W.createJoint(
      new planck.RevoluteJoint(
        {
          enableLimit: lo != null,
          lowerAngle: lo || 0,
          upperAngle: hi || 0,
          enableMotor: true,
          maxMotorTorque: 0.25,
          motorSpeed: 0,
        },
        a,
        b,
        V2(p[0] * S, p[1] * S),
      ),
    );

  const bassin = g(...pt(0, 0));
  const nuque = g(...pt(0, 16));
  const front = g(...pt(1, 30));
  const tronc = os(...bassin, ...nuque, 3.2);
  const tete = os(...nuque, ...front, 3.6, 0.7);
  lier(tronc, tete, nuque, -0.6, 0.6);

  /* un membre : de l'épaule ou de la hanche o jusqu'au bout q */
  const membre = (o, q, a, b, sens) => {
    const O = g(...o);
    const i = ik(o[0], o[1], q[0], q[1], a, b, sens);
    const milieu = g(i[0], i[1]);
    const haut = os(...O, ...milieu, 1.7);
    const bas = os(...milieu, ...g(i[2], i[3]), 1.4);
    lier(tronc, haut, O);
    const plie = f * sens > 0;
    lier(haut, bas, milieu, plie ? -2.3 : -0.1, plie ? 0.1 : 2.3);
    return [haut, bas];
  };
  const M1 = membre(pt(1.2, 15.3), Z[6], 9.6, 9.4, 1);
  const M2 = membre(pt(-1.2, 15.3), Z[7], 9.6, 9.4, 1);
  const J1 = membre([Z[0] + 0.4, Z[1]], Z[4], CUISSE, TIBIA, -1);
  const J2 = membre([Z[0] - 0.4, Z[1]], Z[5], CUISSE, TIBIA, -1);

  const bout = (b, s = 1) => {
    const p = b.getWorldPoint(V2(b.l * s * S, 0));
    return [p.x / S, p.y / S];
  };
  const bouts = M => [bout(M[0]), bout(M[1])];
  return {
    t: 0,
    tronc,
    f,
    fin() {
      for (const b of corps) W.destroyBody(b);
    },
    points: () => ({
      H: bout(tronc, -1),
      C: bout(tronc),
      T: bout(tete),
      m1: bouts(M1),
      m2: bouts(M2),
      j1: bouts(J1),
      j2: bouts(J2),
    }),
  };
}
