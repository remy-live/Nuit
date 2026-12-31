/* ═════════════ LE PETIT ET SA MÈRE ═════════════
   Le petit est coincé dans son trou d'eau. Il fait un mètre de haut et pèse une tonne : on ne le porte pas. Il lui faut de l'eau, assez pour y tenir.
     il va vers sa mère : dès qu'une eau plus proche d'elle est à portée d'un bond, et qu'il y a la place, il y saute
     trop peu d'eau, il ne peut plus bondir ; plus du tout, il retombe
     libre, il vient chercher Doriane, et la porte
   Sa mère l'attend au bord. Quand il est là, elle va sous l'autre falaise ; une lampe s'allume là-haut, et elle souffle. */
import { borne, doux, entre, lumiere, poly } from '../film/dessin.js';
import { EVENT, echine, peindre } from './baleine.js';
import { BASSIN, CIME, PLACE } from './plan.js';

const POIDS = 330,
  ELAN = 300, // le plus grand saut dont il est capable, au départ
  PETIT = { s: 0.78, robe: '#4d7096' },
  MERE = { s: 2.5, robe: '#33496f' },
  SELLE = -15.4, // la hauteur du dos, là où il est plat
  RIVE = BASSIN.de + 3.6, // là où il l'attend : la queue au bord
  AUPRES = CIME.x - 5.75, // là où il la dépose : contre le dos de sa mère, elle n'a qu'un pas à faire
  POSTE = CIME.x - 3.6, // sa mère, le nez contre la falaise
  /* un souffle, en secondes : il monte, il tient, il retombe doucement */
  SOUFFLE = [0.8, 6, 10.4],
  REPOS = 2.2,
  LONG = 52, // du milieu au bout du nez
  ELLE = { w: 8, h: 40 }, // la place qu'elle prend, debout
  EAU = '#0f4560'; // la couleur de l'eau, dans l'ombre
export function Baleines(N, { px, py, mats }) {
  const { m, P } = N,
    { eau } = m,
    creature = (o, x, y) => ({
      ...o,
      x,
      y,
      vx: 0,
      vy: 0,
      a: 0,
      tour: 0,
      vire: 0,
      cap: 1,
      nage: 0,
      cambre: 0,
      souffle: 2,
      t: 0,
      l: null,
      ou: 'eau',
    }),
    petit = creature(PETIT, px(15.2), py(-1.2)),
    mere = creature(MERE, px(BASSIN.de + 12.4), py(-3)),
    surface = py(BASSIN.y);
  Object.assign(petit, { etat: 'coince', bond: 0, gene: 0, chez: px(15.4) });
  Object.assign(mere, { etat: 'attend', jet: 0, repos: 0, tour: Math.PI, cap: -1 });
  /* leur dos : une selle plate, de l'épaule aux reins. On s'y tient debout ; elle n'existe que quand il sort de l'eau. */
  const dos = (q, de, a) => {
    const b = m.ajoute({
      ...{ k: 'dos', x: q.x, y: q.y, w: (a - de) * q.s, h: 8, bete: 1, monture: 1, mat: 'bois', mu: 0.9, d: 1 },
    });
    b.B.setType('kinematic');
    b.dessin = () => {};
    q.selle = [((de + a) / 2) * q.s, SELLE * q.s + 4];
    return (q.dos = b);
  };
  dos(petit, -15, 41);
  dos(mere, -7, 37);
  const surLui = q => P.sol?.b === q.dos,
    /* cap : de quel côté il veut aller ; tour : vers où il regarde vraiment. Il se tourne d'abord, il avance ensuite. */
    regarde = (q, cap) => Math.cos(q.tour) * cap,
    elan = (q, v) => v * entre(0.15, 1, borne(regarde(q, Math.sign(v)), 0, 1));
  const suivre = (q, dt) => {
    const { B } = q.dos,
      dehors = q.ou === 'eau' && !!q.offre && (surLui(q) || regarde(q, 1) > 0.95);
    if (B.isActive() !== dehors) B.setActive(dehors);
    if (!dehors) return (q.offert = 0);
    const [x, y] = [q.x + q.selle[0] * Math.cos(q.tour), q.y + q.selle[1]];
    if (!q.offert) B.setTransform(planck.Vec2(x * S, y * S), 0);
    q.offert = 1;
    const p = B.getPosition();
    B.setLinearVelocity(planck.Vec2((x * S - p.x) / dt, (y * S - p.y) / dt));
  };
  /* ── où il est ── */
  const nappeEn = (x, y) => {
    const n = eau.nappe(x, y);
    return n && n.fond - n.haut > 3 ? n : null;
  };
  /* ── le saut ── parmi tous les élans qui y mènent, le plus petit qui ne rencontre rien. Il passe au-dessus d'elle, jamais au travers. */
  const LIBRE = [ELLE.w + 22, ELLE.h + 14];
  const voler = (q, x, y, T) => {
    const [vx, vy] = [(x - q.x) / T, (y - q.y) / T - (POIDS * T) / 2];
    if (vx * vx + vy * vy > ELAN * ELAN) return null;
    for (let i = 1; i < 16; i++) {
      const t = (T * i) / 16,
        [X, Y] = [q.x + vx * t, q.y + vy * t + (POIDS * t * t) / 2];
      if (m.dist(X, Y) < 9) return null;
      if (Math.abs(X - P.x) < LIBRE[0] && Y > P.y - LIBRE[1] && Y < P.y + 14) return null;
    }
    return { vx, vy };
  };
  const lancer = (q, x, y) => {
    const T = Math.sqrt((2 * Math.hypot(x - q.x, y - q.y)) / POIDS); // le temps du plus petit élan
    for (let k = 1; k < 2.4; k += 0.06) {
      const v = voler(q, x, y, T * k);
      if (v) return v;
    }
    return null;
  };
  const viser = q => {
    const C = m
      .cercles()
      .filter(l => l.feu && l !== q.l && l.tient >= PLACE && l.x > (q.l ? q.l.x + 9 : -1))
      .map(l => [l.x, l.y + 0.4 * l.rayon]);
    /* sa mère d'abord ; puis la lampe la plus proche d'elle */
    if (q.l) C.push([px(BASSIN.de + 3.4), surface + 14], [px(BASSIN.de + 5), surface + 14]);
    C.sort((a, b) => b[0] - a[0]);
    for (const [x, y] of C) {
      const v = lancer(q, x, y);
      if (v) return v;
    }
    return null;
  };
  const sauter = (q, v) => {
    Object.assign(q, { ...v, ou: 'air', l: null, bond: 0.35, cap: Math.sign(v.vx) || q.cap });
    m.sons.push(['plouf', 0.8]);
    eclabousser(q, 14);
  };
  const eclabousser = (q, n) => {
    for (let i = 0; i < n; i++)
      m.verse(q.x + (Math.random() - 0.5) * 70 * q.s, q.y, (Math.random() - 0.5) * 120, -60 - 130 * Math.random(), 1.6);
  };
  /* ── dans l'eau que tient une lampe : il est dessous, enroulé autour d'elle ── */
  const enCercle = (q, dt) => {
    const { l } = q,
      large = borne((l.tient - 1500) / (PLACE - 1500), 0, 1),
      tour = 0.35 * Math.sin(q.nage * 0.35),
      R = l.r0 + 13;
    q.gene += (1 - large - q.gene) * Math.min(1, 3 * dt);
    const but = [l.x + R * Math.sin(tour), l.y + R * Math.cos(tour)],
      k = Math.min(1, 6 * dt);
    q.vx += ((but[0] - q.x) * 4 + (l.vx || 0) - q.vx) * k;
    q.vy += ((but[1] - q.y) * 4 + (l.vy || 0) - q.vy) * k;
    q.cap = 1; // il regarde du côté de sa mère
    q.but = { a: -tour * 0.8, cambre: -0.62, bat: 0.35 * Math.sin(q.nage) };
    if (!l.feu || l.tient < 1500) Object.assign(q, { ou: 'air', l: null });
    else if (large >= 1 && (q.attente += dt) > 1.1 && regarde(q, 1) > 0.9) {
      const v = viser(q);
      if (v) sauter(q, v);
    } else if (large < 1) q.attente = 0;
  };
  /* ── dans un bassin ── s'il y a trop peu d'eau, il est couché sur le sable */
  const enBassin = (q, dt, n) => {
    const fond = n.fond - n.haut,
      ventre = 12 * q.s,
      echoue = fond < 26 * q.s;
    q.gene += ((echoue ? 1 : 0) - q.gene) * Math.min(1, 3 * dt);
    const y = echoue ? n.fond - ventre : n.haut + (q.offre ? 17 * q.s - 8 : 15 * q.s) + 1.5 * Math.sin(q.nage * 0.5);
    q.vy += ((Math.min(y, n.fond - ventre) - q.y) * 5 - q.vy) * Math.min(1, 5 * dt);
    let vx = 0;
    if (q.etat === 'coince') {
      /* une lampe tient de l'eau au-dessus de lui : il vient dessous. Sinon il va et vient, et regarde du côté de sa mère. */
      const l = m.cercles().find(l => l.feu && l.tient > 600 && Math.abs(l.x - q.x) < 130 && l.y > q.y - 130),
        x = l ? l.x - 4 : q.chez + 22 * Math.sin(q.t * 0.35);
      vx = echoue ? 0 : borne((x - q.x) * 1.2, -34, 34);
      if (!l && !echoue) q.cap = Math.cos(q.t * 0.35) > -0.55 ? 1 : -1;
      if (l) q.cap = 1;
      if (l && l.tient >= PLACE && (q.attente += dt) > 0.5 && regarde(q, 1) > 0.9) {
        const v = lancer(q, l.x, l.y + 0.3 * l.rayon);
        if (v) return sauter(q, v);
      }
      if (!l) q.attente = 0;
    } else vx = q.vers == null ? 0 : borne((q.vers - q.x) * 1.4, -q.allure, q.allure);
    if (Math.abs(vx) > 14 && q.etat !== 'coince' && !surLui(q)) q.cap = Math.sign(vx);
    q.vx += ((q.etat === 'coince' ? vx : elan(q, vx)) - q.vx) * Math.min(1, (q.etat === 'coince' ? 2 : 1.4) * dt);
    q.but = {
      a: borne(q.vy / 160, -0.3, 0.3),
      cambre: 0.06 * Math.sin(q.nage * 0.5),
      bat: (echoue ? 0.12 : 0.22 + Math.abs(q.vx) / 160) * Math.sin(q.nage),
    };
  };
  const vivrePetit = dt => {
    const q = petit;
    q.t += dt;
    q.bond = Math.max(0, q.bond - dt);
    q.nage += dt * (2.4 + Math.abs(q.vx) * 0.045);
    if (q.ou !== 'air' || !q.bond) {
      /* l'eau d'une lampe d'abord, puis celle d'un bassin */
      const l = q.bond
          ? null
          : m.cercles().find(l => l.feu && l.tient > 1500 && Math.hypot(l.x - q.x, l.y - q.y) < l.rayon + (q.l === l ? 24 : 2)),
        n = l ? null : nappeEn(q.x, q.y - 26),
        avant = q.ou;
      if (l) {
        if (q.l !== l) ((q.attente = 0), avant === 'air' && (m.sons.push(['plouf', 0.6]), eclabousser(q, 8)));
        Object.assign(q, { l, ou: 'lampe' });
        enCercle(q, dt);
      } else if (n && q.y > n.haut - 6) {
        if (avant === 'air') {
          m.sons.push('plouf');
          eclabousser(q, 22);
          if (q.x > px(BASSIN.de) && q.etat === 'coince') Object.assign(q, { etat: 'libre', depuis: 0 });
          Object.assign(q, { attente: 0, chez: q.x });
        }
        Object.assign(q, { l: null, ou: 'eau' });
        q.vx *= avant === 'air' ? 0.5 : 1;
        q.vy *= avant === 'air' ? 0.4 : 1;
        enBassin(q, dt, n);
      } else Object.assign(q, { l: null, ou: 'air' });
    }
    if (q.ou === 'air') {
      q.vy += POIDS * dt;
      q.but = {
        a: borne(Math.atan2(q.vy, Math.abs(q.vx) + 30), -1.1, 1.1),
        cambre: 0.25 * borne(q.vy / 200, -1, 1),
        bat: 0.4 * Math.sin(q.nage * 2),
      };
    }
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    /* le sable l'arrête ; sur une pente, il glisse */
    for (const u of [-26, 0, 28]) {
      const e = 9 - m.dist(q.x + u * q.s * Math.cos(q.tour), q.y + 3);
      if (e <= 0) continue;
      const [a, b] = m.pente(q.x + u * q.s * Math.cos(q.tour), q.y + 3);
      q.x += a * e * 0.6;
      q.y += b * e * 0.6;
      const c = q.vx * a + q.vy * b;
      if (c < 0) ((q.vx -= a * c), (q.vy -= b * c));
      if (q.ou === 'air') q.vx *= Math.exp(-2.5 * dt);
    }
  };
  /* ── libre ── il retrouve sa mère ; puis il vient au bord, et il la porte */
  const conduire = dt => {
    const q = petit;
    if (q.etat === 'coince') return;
    q.depuis += dt;
    q.allure = 95;
    if (q.etat === 'libre') {
      /* il fait le tour de sa mère : par-derrière, et il revient par-devant */
      const passe = q.x > mere.x + LONG * (mere.s + q.s);
      Object.assign(q, { derriere: passe ? 0 : 1, vers: mere.x + LONG * (mere.s + q.s) + 30 });
      if (passe) Object.assign(q, { etat: 'passeur', depuis: 0 });
      return;
    }
    q.offre = 1;
    const u = N.ou().x,
      dansLEau = u > BASSIN.de && P.y > surface - 8 && !surLui(mere);
    if (surLui(q)) {
      q.monte = (q.monte || 0) + dt;
      q.vers = q.monte > 0.5 ? px(AUPRES) : q.x;
      q.allure = 105;
      q.cap = 1;
      return;
    }
    q.monte = 0;
    /* il lui dit au revoir : un grand bond */
    if (N.e.scene === 'adieu' && N.e.fin > 2.2 && !q.salue && Math.abs(q.vers - q.x) < 60) {
      q.salue = 1;
      q.offre = 0;
      return sauter(q, { vx: 60, vy: -235 });
    }
    /* tombée à l'eau, elle le retrouve à côté d'elle, le dos sous sa main */
    q.vers =
      N.e.scene === 'adieu' ? mere.x - 150 : surLui(mere) ? px(AUPRES - 2) : dansLEau ? Math.max(P.x + 22, px(RIVE)) : px(RIVE);
    q.allure = dansLEau ? 70 : 110;
    if (Math.abs(q.vers - q.x) < 16) q.cap = 1;
  };
  const vivreMere = dt => {
    const q = mere;
    q.t += dt;
    q.nage += dt * (0.9 + Math.abs(q.vx) * 0.02);
    q.allure = 62;
    const enLAir = petit.ou !== 'eau' || petit.gene > 0.6;
    if (petit.etat === 'coince')
      /* elle va et vient ; quand il est en l'air, elle vient au bord et elle attend */
      q.vers = enLAir ? px(BASSIN.de + 13) : px(BASSIN.de + 12.4) + 130 * Math.sin(q.t * 0.16);
    else if (petit.etat === 'libre') q.vers = px(BASSIN.de + 13);
    else {
      q.vers = px(POSTE);
      q.offre = Math.abs(q.x - q.vers) < 30 ? 1 : 0;
    }
    if (petit.etat === 'coince' && enLAir && Math.abs(q.x - q.vers) < 40) q.cap = -1;
    else if (petit.etat === 'passeur' && Math.abs(q.x - q.vers) < 40) q.cap = 1;
    const vx = borne((q.vers - q.x) * 0.8, -q.allure, q.allure);
    if (Math.abs(q.x - q.vers) >= 40 && Math.abs(vx) > 9) q.cap = Math.sign(vx);
    q.vx += (elan(q, vx) - q.vx) * Math.min(1, 0.9 * dt);
    const y = surface + (q.offre ? 17 * q.s - 14 : 17 * q.s - 5 + 9 * Math.sin(q.t * 0.5)) - (q.jet ? 2 : 0);
    q.vy += ((y - q.y) * 2.2 - q.vy) * Math.min(1, 2.4 * dt);
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.but = { a: 0, cambre: 0.05 * Math.sin(q.nage * 0.6), bat: (0.12 + Math.abs(q.vx) / 200) * Math.sin(q.nage) };
  };
  /* ── le souffle ── une lampe brille en haut de la falaise : elle souffle, et ce qui est sur l'évent monte avec l'eau */
  const event = q => {
    const [u, v] = echine(EVENT, q);
    return [q.x + u * q.s * Math.cos(q.tour), q.y + v * q.s];
  };
  const HAUTEUR = surface - py(CIME.y + 4);
  const jet = () => {
    const t = mere.jet;
    if (!t) return 0;
    return HAUTEUR * doux(t, 0, SOUFFLE[0]) * (1 - doux(t, SOUFFLE[1], SOUFFLE[2]));
  };
  const souffler = dt => {
    const q = mere,
      { signal } = mats;
    if (!q.jet) {
      q.repos += dt;
      if (signal.feu && signal.k > 0.95 && q.offre && q.repos > REPOS) {
        q.jet = dt;
        q.repos = 0;
        m.sons.push('plouf', ['souffle', 0.5]);
      }
    } else if ((q.jet += dt) > SOUFFLE[2]) q.jet = 0;
    const h = jet();
    if (h < 6) return;
    const [x, y] = event(q),
      dx = P.x - x,
      haut = y - h;
    for (let i = 0; i < 2; i++)
      m.verse(x + (Math.random() - 0.5) * 8, haut + 6, (Math.random() - 0.5) * 150, -30 - 60 * Math.random(), 2);
    /* elle est dans la colonne : l'eau la soulève, et la garde au milieu ; en haut, elle s'en va du côté qu'elle veut */
    if (Math.abs(dx) > 15 || P.y < haut - 14 || P.y > y + 12 || (P.mode !== 'libre' && P.mode !== 'nage')) return;
    const { l, r } = N.touches || {},
      va = P.y < haut + 40 && r !== l;
    P.tenue = P.sol = null;
    P.air = 0.1;
    P.vmax = 0;
    P.poser(P.x, P.y, va ? borne(P.vx + (r ? 9 : -9), -90, 90) : -dx * 3, borne((haut + 4 - P.y) * 5, -430, 90));
  };
  /* ── ils respirent ── un petit nuage, de temps en temps, quand le dos affleure */
  const buees = [];
  const respirer = (q, dt) => {
    q.souffle -= dt;
    const dehors = q.ou !== 'air' && (q === petit || q.y - 17 * q.s < surface + 4);
    if (q.souffle < 0 && dehors && !q.jet) {
      const [x, y] = event(q);
      buees.push({ x, y, t: 0, s: Math.sqrt(q.s) });
      m.sons.push(['souffle', q === mere ? 0.14 : 0.07]);
      /* elle appelle, et il répond */
      if (petit.etat === 'coince' && (q.appels = (q.appels || 0) + 1) % 3 === 1)
        m.sons.push(['chant', q === mere ? 1 : 2.1, q === mere ? 0.13 : 0.07]);
      q.souffle = q === mere ? 6.5 : q.gene > 0.5 ? 2.4 : 4.2;
    }
  };
  const tenir = (q, dt) => {
    const k = Math.min(1, 6 * dt),
      b = q.but || { a: 0, cambre: 0, bat: 0 };
    q.a += (b.a - q.a) * k;
    q.cambre += (b.cambre - q.cambre) * Math.min(1, 3 * dt);
    q.bat = b.bat;
    /* elle se tourne en passant le nez devant nous : lente à partir, lente à s'arrêter */
    const vite = q === mere ? 1 : 2.4;
    q.vire += (borne(((q.cap < 0 ? Math.PI : 0) - q.tour) * 2.6, -vite, vite) - q.vire) * Math.min(1, 4 * dt);
    q.tour = borne(q.tour + q.vire * dt, 0, Math.PI);
    q.virage = (0.6 * q.vire) / vite;
  };
  const montrer = q =>
    peindre(q.x, q.y, q.s, {
      ...{ a: q.a, tour: q.tour, virage: q.virage, cambre: q.cambre, bat: q.bat, robe: q.robe },
      ...{
        oeil: q.gene > 0.6 && Math.sin(q.t * 0.9) > 0.2 ? 0 : (q.t * 0.23) % 1 < 0.965 ? 1 : 0,
        nageoire: Math.sin(q.nage * 0.6),
      },
    });
  /* l'eau est devant eux : ce qui trempe prend sa couleur. Un seul voile pour les deux, quand ils sont l'un devant l'autre. */
  const voiler = () => {
    if (petit.l) {
      const { x, y, rayon } = petit.l;
      poly(
        EAU,
        Array.from({ length: 22 }, (_, i) => [x + rayon * Math.cos(i * 0.2856), y + rayon * Math.sin(i * 0.2856)]).flat(),
        0.3,
      );
    }
    let B = [petit, mere]
      .filter(q => q.ou === 'eau')
      .map(q => ({ de: q.x - 60 * q.s, a: q.x + 60 * q.s, haut: q.y - 60, bas: q.y + 34 * q.s }));
    if (B.length > 1 && B[0].de < B[1].a && B[1].de < B[0].a) {
      const [p, q] = B;
      B = [{ de: Math.min(p.de, q.de), a: Math.max(p.a, q.a), haut: Math.min(p.haut, q.haut), bas: Math.max(p.bas, q.bas) }];
    }
    for (const { de, a, haut, bas } of B) {
      const L = eau.nappes(de, a, haut).filter((n, i) => i % 3 === 0 && n.fond - n.haut > 1);
      if (L.length < 2) continue;
      const dessous = L.flatMap(n => [[n.x, Math.max(n.haut + 1, Math.min(bas, n.fond))]]).reverse();
      poly(EAU, [...L.flatMap(n => [n.x, n.haut + 1]), ...dessous.flat()], 0.42);
    }
  };
  return {
    petit,
    mere,
    surLui,
    jet,
    pas(dt) {
      vivrePetit(dt);
      conduire(dt);
      vivreMere(dt);
      souffler(dt);
      for (const q of [petit, mere]) {
        tenir(q, dt);
        respirer(q, dt);
        suivre(q, dt);
      }
      for (const b of buees) b.t += dt;
      while (buees[0]?.t > 2) buees.shift();
    },
    dessine(r) {
      for (const q of petit.derriere ? [petit, mere] : [mere, petit])
        if (Math.abs(q.x - r.cx - r.vw / 2) < r.vw / 2 + 60 * q.s) montrer(q);
      voiler();
    },
    /* leur souffle, et le grand jet, devant tout */
    souffles() {
      lumiere(() => {
        for (const { x, y, t, s } of buees)
          for (const [u, l] of [
            [-0.32, 0.8],
            [0, 1.1],
            [0.36, 0.75],
          ]) {
            const h = 20 * s * l * doux(t, 0, 0.5),
              w = s * (1 + 3.4 * doux(t, 0, 1.4)),
              [X, Y] = [x + u * h, y - h];
            poly('#bcd6e2', [x - 0.6 * s, y, x + 0.6 * s, y, X + w, Y, X, Y - w * 1.2, X - w, Y], 0.42 * (1 - doux(t, 0.3, 1.8)));
          }
      });
      const h = jet();
      if (h < 6) return;
      const [x, y] = event(mere),
        haut = y - h,
        t = m.t,
        bord = (w, cle) => {
          const L = [];
          for (let i = 0; i <= 12; i++) {
            const q = i / 12;
            L.push(x + w * (0.55 + 0.6 * q) * (1 + 0.16 * Math.sin(q * 11 + t * 13 + cle)), entre(y + 2, haut, q));
          }
          return L;
        },
        colonne = (w, c, o) => {
          const [g, d] = [bord(-w, 0), bord(w, 2)],
            L = [...g];
          for (let i = d.length - 2; i >= 0; i -= 2) L.push(d[i], d[i + 1]);
          poly(c, L, o);
        };
      colonne(10, '#1c6680', 0.85);
      colonne(6.4, '#2b8a9c', 0.9);
      colonne(2.6, '#a8f4ee', 0.85);
      /* en haut, elle s'ouvre et retombe */
      for (const s of [-1, 1])
        for (const [u, l] of [
          [15, 40],
          [25, 62],
        ]) {
          const f = 1 + 0.08 * Math.sin(t * 9 + u + s);
          poly(
            '#7ff0e4',
            [
              ...[x + s * 2, haut + 3, x + s * u * 0.6, haut - 7 * f, x + s * u * f, haut + 6, x + s * (u + 3) * f, haut + l],
              ...[x + s * u * f - s * 2.4, haut + 9, x + s * u * 0.55, haut - 2],
            ],
            0.62,
          );
        }
    },
  };
}
