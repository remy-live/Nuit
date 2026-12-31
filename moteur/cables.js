/* ═════════════ CE QUI PEND À UN FIL ═════════════
   Un fil d'acier, et un crochet au bout. On y accroche la lanterne : elle brûle là comme posée. Sa force ne change jamais, c'est l'endroit qui change.
   câble : tendu entre deux poulies ; un chariot y roule, un crochet pend dessous. La manivelle le mène d'un bout à l'autre. Il a de l'élan : plus on tourne longtemps, plus il va vite ; et ce qui pend se balance.
           sc.cables : { de:[x,y], a:[x,y], fleche (de combien il pend au milieu), pend (la longueur sous le chariot), x (où il est), bornes:[x0,x1], treuil:{ x, y, mx, my, cote } }
   fil     : il passe sur une poulie ; de l'autre côté, un contrepoids. Le crochet vide remonte jusqu'au nœud. La lanterne pèse plus que le contrepoids : elle descend toute seule, sans hâte.
             La manivelle le remonte plus haut que le nœud : là, un cliquet le tient.
           sc.fils   : { x, y (la poulie), noeud, haut, bas (où va le crochet), treuil }
   voile   : elle pend de sa vergue, et la vergue monte au mât. La manivelle la hisse ; lâchée, elle redescend de son poids, sans hâte. Elle arrête la lune (clair.js).
           sc.voiles : { x, haut, bas (la toile, quand elle est en bas), course (de combien elle monte), demi (sa demi-largeur, à l'œil), poulie:[x, y] (en haut du mât), treuil }
   Le crochet est un point où l'on accroche, comme les autres (m.crocs) ; mais il bouge, et ce qu'il porte avec lui. */
function Cables(m, sc) {
  const TIRAGE = 60, // ce que la manivelle retient dans sa main
    CHARIOT = { rapport: 1.9, elan: 0.014 },
    CHUTE = 11, // la lanterne descend : tant de pixels par seconde, pas plus
    REMONTE = 34,
    VOILE = { rapport: 1.5, chute: 11 };
  const treuil = (o, ...plus) => {
    const t = Object.assign({ sens: 1, r: 7, a: 0, om: 0, T: TIRAGE, cote: 1, ...o }, ...plus);
    m.treuils.push(t);
    return t;
  };
  const porte = c => m.lampe.croc === c.croc;
  const accompagner = c => {
    if (porte(c)) m.pose(m.lampe, c.croc[0], c.croc[1] + 9, true);
  };

  m.cables = (sc.cables || []).map(o => {
    const c = { fleche: 20, pend: 80, v: 0, th: 0, om: 0, ...o };
    c.bornes ??= [c.de[0] + 20, c.a[0] - 20];
    c.x ??= c.bornes[0];
    /* la hauteur du câble : il pend entre ses poulies */
    c.haut = x => {
      const k = (x - c.de[0]) / (c.a[0] - c.de[0]);
      return lp(c.de[1], c.a[1], k) + c.fleche * 4 * k * (1 - k);
    };
    c.placer = () => {
      c.croc[0] = c.x + Math.sin(c.th) * c.pend;
      c.croc[1] = c.haut(c.x) + Math.cos(c.th) * c.pend;
    };
    c.croc = [0, 0];
    c.placer();
    m.crocs.push(c.croc);
    c.treuil = treuil(o.treuil, {
      elan: CHARIOT.elan,
      mene(dl) {
        const x = c.x + dl * CHARIOT.rapport;
        c.x = cl(x, ...c.bornes);
        if (c.x !== x) c.treuil.om = 0;
      },
    });
    return c;
  });
  m.fils = (sc.fils || []).map(o => {
    const f = { v: 0, ...o };
    f.croc = [f.x, f.noeud];
    m.crocs.push(f.croc);
    f.treuil = treuil(o.treuil, {
      mene(dl) {
        f.croc[1] = cl(f.croc[1] - dl, f.haut, f.bas);
        f.v = 0;
      },
    });
    return f;
  });

  m.voiles = (sc.voiles || []).map(o => {
    const q = { k: 0, v: 0, ...o };
    m.ecrans.push((q.ecran = { x: q.x, y0: q.haut, y1: q.bas }));
    q.treuil = treuil(o.treuil, {
      mene(dl) {
        q.k = cl(q.k + dl * VOILE.rapport, 0, q.course);
        q.v = 0;
      },
    });
    return q;
  });

  m.mouvoirLesFils = dt => {
    for (const c of m.cables) {
      /* le chariot part, s'arrête : ce qui pend reste en arrière, puis se balance */
      const v = (c.x - (c.x1 ?? c.x)) / dt,
        a = (v - c.v) / dt;
      c.x1 = c.x;
      c.v = v;
      c.om += ((-GRAV * Math.sin(c.th) - cl(a, -400, 400) * Math.cos(c.th)) / c.pend - 0.9 * c.om) * dt;
      c.th += c.om * dt;
      c.placer();
      accompagner(c);
    }
    for (const f of m.fils) {
      const plein = porte(f),
        libre = !f.treuil.main && f.croc[1] >= f.noeud - 0.5,
        but = libre ? (plein ? CHUTE : -REMONTE) : 0;
      f.treuil.main = 0;
      f.v += (but - f.v) * Math.min(1, dt * 3);
      const y = f.croc[1] + f.v * dt;
      if (libre) {
        f.croc[1] = cl(y, f.noeud, f.bas);
        if (f.croc[1] !== y) f.v = 0;
        /* le tambour tourne avec le fil */
        f.treuil.a -= (f.v * dt) / f.treuil.r;
      }
      accompagner(f);
    }
    for (const q of m.voiles) {
      if (!q.treuil.main && q.k > 0) {
        q.v += (VOILE.chute - q.v) * Math.min(1, dt * 1.5);
        q.k = Math.max(0, q.k - q.v * dt);
        q.treuil.a -= (q.v * dt) / q.treuil.r;
      } else q.v = 0;
      q.treuil.main = 0;
      q.ecran.y0 = q.haut - q.k;
      q.ecran.y1 = q.bas - q.k;
    }
  };
}
