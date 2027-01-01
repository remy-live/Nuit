/* ═════════════ DORIANE ═════════════
   Pilotée, mais posée sur le vrai sol. P est ce que le reste du jeu voit d'elle ; D est ce que ses fichiers partagent.
     outils.js          les mesures de son corps
     corps_physique.js  sa boîte dans le moteur, sa vitesse
     appuis.js          ce qu'elle sent autour d'elle
     contact_eau.js     ce qui flotte et la touche
     objets.js          ce qu'elle a dans les mains
     actions.js         la touche action
     mouvements/        marcher, se hisser, grimper, nager… un bloc chacun
     postures.js        les poses et leurs retouches
     transition.js      la règle qui enchaîne toutes les poses
   Une image : lire les touches, la garder dans le monde, sentir l'eau, avancer le geste, puis donner la main au mouvement en cours. */
function Oriane(m, x, y) {
  const P = {
    x,
    y,
    f: 1, // le côté où elle regarde
    vx: 0,
    vy: 0,
    mode: 'libre', // le mouvement en cours, et ce qu'il retient
    mt: 0, // depuis combien de temps
    etat: null,
    sol: null,
    t: 0,
    air: 0,
    ph: 0, // où elle en est dans son pas, et l'ampleur du pas
    amp: 0,
    elan: 0,
    acc: 0,
    pente: 0,
    lampe: 1,
    ceint: 0, // 0 la lanterne à la main, 1 à la ceinture
    im: 0, // de combien elle est dans l'eau
    vent: [0, 0], // le vent qu'elle reçoit
    brise: 0, // ce qu'on en voit sur elle
    mouille: 0,
    las: 0,
    geste: null,
    bas: 0,
    pousse: 0,
    voile: 1, // sait-elle se laisser porter par son ciré ? Un niveau peut le lui refuser, tant qu'elle ne l'a pas appris
    pan: 0, // les pans du ciré
    panv: 0,
    voit: null, // [x, y] : ce qui attire son regard, tant que ça dure. Un niveau le dit : une lampe qui s'allume, des pas au-dessus d'elle
    leve: 0, // de combien elle lève la tête pour le voir ; moins, elle la baisse
    sauf: [x, y], // le dernier endroit sûr
    tsauf: 0,
  };
  const D = { m, P, x0: x };
  m.elle = P;
  CorpsPhysique(D);
  ContactEau(D);
  Appuis(D);
  Objets(D);
  Actions(D);
  Transition(D);

  /* ── passer d'un mouvement à l'autre ── */
  const MV = {};
  D.mouvement = () => MV[P.mode];
  D.changer = P.changer = (nom, etat = null) => {
    if (P.mode !== nom) {
      P.mode = nom;
      P.mt = 0;
    }
    P.etat = etat;
  };
  /* elle quitte ce qui la tenait : ses mains se rouvrent, son corps redevient solide */
  D.quitter = () => {
    D.mouvement().sortir?.(P.etat);
    P.etat = null;
    D.degager();
    D.solide(1, P.bas);
  };
  D.quitterDebout = () => {
    D.mouvement().sortir?.(P.etat);
    D.changer('libre');
  };
  /* elle s'accroche : plus de sol, plus de chute, et rien ne la cogne */
  D.accrocher = () => {
    D.solide(0);
    P.sol = null;
    P.airT = 0;
    P.vmax = 0;
  };
  for (const nom in MOUVEMENTS) MV[nom] = MOUVEMENTS[nom](D);
  Postures(D);

  /* ── ce que le joueur veut ── */
  function ecouter(I, dt) {
    /* elle se réveille : la touche qui l'a fait tomber ne compte plus, tant qu'on ne l'a pas lâchée */
    P.sourde &&= I.l || I.r || I.u || I.d || I.a;
    /* engourdie : ses bras ne répondent plus */
    if (P.gourd > 0 || P.sourde) I = { l: 0, r: 0, u: 0, d: 0, a: 0, up: 0, ap: 0 };
    /* « haut » pressé juste avant de toucher terre, ou juste après avoir quitté le bord, compte quand même */
    if (I.up) P.tampon = 0.14;
    else {
      P.tampon = Math.max(0, (P.tampon || 0) - dt);
      if (P.tampon > 0 && P.sol && P.airT === 0 && P.mode === 'libre' && !(P.appel > 0) && P.avL) I = { ...I, up: 1 };
    }
    if (P.appel > 0 || (P.mode !== 'libre' && !I.up)) P.tampon = 0;
    P.avL = P.mode === 'libre';
    let d = (I.r ? 1 : 0) - (I.l ? 1 : 0);
    P.va = d;
    P.dn = I.d && !P.dav;
    P.dav = I.d;
    if ((P.x < 9 && d < 0) || (P.x > m.LW - 9 && d > 0)) d = 0;
    return { I, d, dt };
  }

  /* changer de sens : elle pivote. Si elle change d'avis en route, elle repart d'où elle en est. */
  D.tourner = d => {
    if (!d || d === P.f) return;
    P.f = d;
    /* accroupie, elle pivote sans se relever */
    P.demi = P.bas ? 0 : 1 - (P.demi || 0);
  };

  /* une piqûre : pendant t secondes, elle ne fait plus rien, et part un peu du côté où on la pousse */
  P.engourdir = (t, pousse) => {
    P.gourd = Math.max(P.gourd || 0, t);
    D.poser(P.x, P.y, pousse * 40, Math.min(P.vy, 10));
  };

  /* ce qui attire son regard : dans son dos, le temps de s'en apercevoir, elle se retourne ; puis elle lève la tête d'autant qu'il faut. Tant qu'on la fait marcher, ou que ses mains sont prises, elle reste à ce qu'elle fait. */
  const APERCOIT = 0.2, // en secondes
    YEUX = 39; // à quelle hauteur elle voit
  function regarder(c) {
    const loin = P.voit ? (P.voit[0] - P.x) * P.f : 0,
      debout = P.mode === 'libre' && P.sol && c.libre && !P.prise && !c.d;
    P.averti = debout && loin < -6 ? (P.averti || 0) + c.dt : 0;
    if (P.averti > APERCOIT) D.tourner(-P.f);
    const haut = P.voit && loin >= -6 ? Math.atan2(P.y - YEUX - P.voit[1], Math.max(1, Math.abs(loin))) : 0;
    P.leve += (cl(haut, -0.6, 1) - P.leve) * 0.06;
  }

  /* les compteurs qui courent tout seuls */
  function vieillir(dt) {
    P.demi = Math.max(0, (P.demi || 0) - dt / 0.3);
    P.t += dt;
    P.mt += dt;
    P.lache = Math.max(0, (P.lache || 0) - dt);
    P.lent = Math.max(0, (P.lent || 0) - dt);
    P.pousse = Math.max(0, P.pousse - dt);
    P.gourd = Math.max(0, (P.gourd || 0) - dt);
    /* penchée en l'air, elle se redresse */
    const r = P.tourne || 0;
    P.tv = ((P.tv || 0) - r * 46 * dt) * (1 - 7.5 * dt);
    P.tourne = P.sol ? r * 0.7 : r + P.tv * dt;
  }

  /* tombée de trop haut, ou hors du monde : on ne la voit pas s'écraser. Elle se réveille au dernier endroit sûr, et se relève. reveil le dit au lieu, qui fond une image dans l'autre. */
  D.revenir = P.revenir = () => {
    P.geste = P.arme = P.lance = null;
    if (P.porte) D.lacherObjet(0, 0);
    D.lacherPrise();
    D.lacherCorde();
    D.quitter();
    D.solide(1);
    Object.assign(P, { vit: 0, elan: 0, vmax: 0, airT: 0, saute: 0, tourne: 0, tv: 0, perdue: 0, sourde: 1, reveil: 1 });
    D.poser(...P.sauf, 0, 0);
    D.changer('releve');
  };
  /* rien ne la rattrapera plus : ni sol à temps, ni eau dessous. Inutile de la regarder tomber jusqu'en bas. */
  function tomberSansFin(dt) {
    const sonnee = P.mode === 'sonnee';
    P.perdue = (sonnee || P.mode === 'libre') && !P.sol && P.vy > CHUTE.tue ? (P.perdue || 0) + dt : 0;
    if (P.perdue < (sonnee ? 0.01 : 0.45)) return;
    const fond = m.sonde(P.x, P.y, P.x, P.y + 900)?.y ?? P.y + 900;
    for (let y = P.y; y < fond; y += 12) if (m.dedans(P.x, y)) return;
    D.revenir();
  }

  /* elle ne sort pas du monde, et n'est jamais dans la roche */
  function garder() {
    if (P.y > m.LH + 40) D.revenir();
    if (P.x < 5 || P.x > m.LW - 5) D.poser(cl(P.x, 5, m.LW - 5), P.y, 0, P.vy);
    const e = m.dist(P.x, P.y - 13);
    /* accrochée à quelque chose qui l'entraîne dans la roche : elle lâche */
    if (e < 1.5 && D.mouvement().accroche) {
      D.quitter();
      D.changer('libre');
      P.airT = 0.07;
    }
    if (P.mode !== 'libre' && P.mode !== 'nage') return;
    /* une caisse l'y a poussée : elle en sort par le plus court */
    if (e < -14) D.revenir();
    else if (e < -1.5) {
      const [a, b] = m.pente(P.x, P.y - 13);
      D.poser(P.x + a * (2 - e), P.y + b * (2 - e), 0, 0);
    }
    /* les pieds pris dans la roche (elle a lâché tout contre un mur) : on les en sort */
    const p = m.dist(P.x, P.y - 4.5);
    if (p >= 1.5) return;
    const [a, b] = m.pente(P.x, P.y - 4.5);
    const z = Math.min(3, 3 - p);
    if (p < 0 || (Math.abs(a) > 0.5 && p < 1)) D.poser(P.x + a * z, P.y + b * z, P.vx, Math.min(P.vy, 60));
  }

  /* l'eau autour d'elle : son niveau, de combien elle y est, et la place qu'elle y prend */
  function sentirLEau(dt) {
    D.toucherEau(dt);
    const n1 = m.niveau(P.x - 3, P.y - 3, 4);
    const n2 = m.niveau(P.x + 3, P.y - 3, 4);
    const nv = n1 == null ? n2 : n2 == null ? n1 : Math.max(n1, n2);
    const entouree = P.lampe && (m.dedans(P.x - 27, P.y - 24) || m.dedans(P.x + 27, P.y - 24));
    P.bulle = lp(P.bulle || 0, entouree ? 1 : 0, 0.12);
    P.im += ((nv == null ? 0 : cl((P.y - nv) / 34, 0, 1.5)) - P.im) * 0.25;
    P.mouille = P.im > 0.3 ? Math.min(1, P.mouille + dt * 2) : Math.max(0, P.mouille - dt * 0.12);
    const { b } = D;
    const nage = P.mode === 'nage';
    b.h = nage ? 20 : P.bas ? 16 : 30;
    b.y = nage ? P.y - 18 : P.y - b.h / 2;
    b.vx = P.vx;
    b.vy = P.vy;
    m.presences = P.mode === 'sonnee' ? [] : [b];
    return nv;
  }

  /* ── une image ── */
  P.pas = touches => {
    const tenueAvant = P.tenue;
    P.tenue = null;
    const c = ecouter(touches, 1 / 60);
    c.tenueAvant = tenueAvant;
    vieillir(c.dt);
    D.lire();
    D.separer();
    D.tenirPrise();
    D.tenirBout();
    tomberSansFin(c.dt);
    garder();
    P.vent = m.ventSur(P.x, P.y);
    P.brise = cl(P.vent[0], -12, 12);
    c.nv = sentirLEau(c.dt);
    if (P.mode === 'sonnee') return MV.sonnee.pas(c);
    D.mouvement().avant?.();
    const geste = P.geste;
    D.avancerGeste(c.dt);
    D.avancerLancer(c);
    D.avancerHaler(c);
    /* libre de ses gestes : rien ne l'occupe */
    c.libre = !geste && P.mode !== 'releve' && !P.arme && !P.lance;
    if (c.libre && c.I.ap) D.agir(c.I);
    regarder(c);
    D.mouvement().pas(c);
  };

  /* pendant les petits pas de la physique */
  m.sousPas = () => {
    const t = P.tenue;
    if (!t) D.mouvement().sousPas?.();
    else if (m.corps.includes(t.b)) {
      /* elle en fait partie : elle va là où il va, à la même vitesse */
      const v = t.b.B.getLinearVelocity();
      D.poser(...m.monter(t.b, t.u, t.v), v.x / S, v.y / S);
    }
  };

  /* après le calcul du monde */
  P.apres = () => {
    D.lire();
    P.poseCorps();
    D.suivreMains();
  };

  D.poser(x, y);
  D.prendreLampe();
  P.poseCorps();
  return P;
}
