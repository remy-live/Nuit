/* ═════════════ SON CORPS, DANS LE MONDE ═════════════
   Une boîte et un disque dans le moteur physique, et rien d'autre. Tout ce qui touche à ce corps passe par ici. */
function CorpsPhysique(D) {
  const { m, P } = D;
  const B = (D.B = m.monde.createBody({
    type: 'dynamic',
    position: V2(P.x * S, (P.y - 15) * S),
    fixedRotation: true,
    bullet: true,
    linearDamping: 0,
  }));
  const fixe = { density: 0.95, friction: 0, filterCategoryBits: 4, filterMaskBits: 3 };
  const pieds = B.createFixture(new planck.Circle(V2(0, 10.5 * S), 4.5 * S), fixe);
  const torse = B.createFixture(new planck.Box(3 * S, 9 * S, V2(0, -2 * S), 0), fixe);
  /* couchée dans l'eau, le torse n'est plus debout : il est là, à plat, et tient dans moins de haut */
  const couche = B.createFixture(new planck.Circle(V2(0, 2.5 * S), 6.5 * S), fixe);

  /* comme les autres objets du monde la voient */
  const b = (P.b = D.b = { B, oriane: 1, w: 7, h: 30, R: 16, c: 1, s: 0, a: 0, x: P.x, y: P.y - 15, masse: 2.6 });
  B.setUserData(b);
  B.setMassData({ mass: b.masse, center: V2(0, 0), I: 0 });

  /* pleine ou traversante ; debout, accroupie (le torse ne cogne plus) ou couchée dans l'eau */
  D.solide = P.solide = (plein, bas, couchee) => {
    const filtre = oui => ({ groupIndex: 0, categoryBits: 4, maskBits: oui ? 3 : 0 });
    pieds.setFilterData(filtre(plein));
    torse.setFilterData(filtre(plein && !bas && !couchee));
    couche.setFilterData(filtre(plein && couchee));
  };

  /* la mettre quelque part, avec une vitesse */
  D.poser = P.poser = (x, y, vx = 0, vy = 0) => {
    P.x = x;
    P.y = y;
    B.setTransform(V2(x * S, (y - 15) * S), 0);
    B.setLinearVelocity(V2(vx * S, vy * S));
    B.setAwake(true);
    b.x = x;
    b.y = y - 15;
  };

  /* sa vitesse voulue. C'est elle qui marche, saute et nage : ses muscles décident, le moteur règle les contacts. */
  D.aller = (vx, vy) => B.setLinearVelocity(V2(vx * S, vy * S));
  D.vitesseY = () => B.getLinearVelocity().y / S;
  D.arreter = () => B.setLinearVelocity(V2(0, B.getLinearVelocity().y));

  /* ses bottes portent-elles vraiment ? Le moteur seul le sait : un contact qui la pousse vers le haut. */
  D.portee = () => {
    for (let e = B.getContactList(); e; e = e.next) {
      const n = e.contact.isTouching() && e.contact.getWorldManifold(null)?.normal;
      if (n && (e.contact.getFixtureA().getBody() === B ? n.y : -n.y) > 0.3) return true;
    }
    return false;
  };

  /* ── agir sur un objet ── la seule façon qu'elle ait de le mettre en mouvement. Elle voudrait qu'il aille à telle vitesse (null : peu importe),
     et n'y met que la force qu'elle a, en newtons. Lourd ou retenu, il résiste ; léger, il suit. Rend l'élan qu'elle lui a donné. */
  D.forcer = (q, vx, vy, force, dt) => {
    const v = q.B.getLinearVelocity();
    const max = force * dt;
    const elan = (but, va) => (but == null ? 0 : cl(q.masse * (but * S - va), -max, max));
    const j = [elan(vx, v.x), elan(vy, v.y)];
    q.B.applyLinearImpulse(V2(...j), q.B.getPosition(), true);
    return j;
  };

  /* relire le moteur après son calcul */
  D.lire = () => {
    const p = B.getPosition();
    const v = B.getLinearVelocity();
    P.x = p.x / S;
    P.y = p.y / S + 15;
    P.vx = v.x / S;
    P.vy = v.y / S;
    b.x = P.x;
    b.y = P.y - 15;
  };

  /* debout sur un objet posé, elle en fait partie : le moteur n'a plus de contact à calculer entre eux */
  m.monde.on('pre-solve', c => {
    if (!P.tenue) return;
    const a = c.getFixtureA().getBody();
    const z = c.getFixtureB().getBody();
    if (a !== B && z !== B) return;
    if ((a === B ? z : a).getUserData() === P.tenue.b) c.setEnabled(false);
  });

  /* de combien un objet penche, quelle que soit la face sur laquelle il est tombé */
  D.penche = q => {
    if (!q || q.rond) return 0;
    const quart = q.w === q.h || (!q.sub && !q.bascule) ? Math.PI / 2 : Math.PI;
    return q.a - Math.round(q.a / quart) * quart;
  };

  /* recevoir : les genoux plient d'un coup, tiennent, puis se redressent.
     D'une petite hauteur, à peine ; de très haut, jusqu'à toucher le sol de la main. */
  D.fleche = a => {
    const u = a.t / a.D;
    return u < 0.16 ? ease(u / 0.16) : u < 0.46 ? 1 : 1 - ease((u - 0.46) / 0.54);
  };
  D.amortir = k => {
    k = cl(k, 0.12, 1);
    if (!P.am || P.am.k * D.fleche(P.am) < k) P.am = { t: 0, k, D: 0.2 + 0.62 * k * k + 0.12 * k };
  };
}
