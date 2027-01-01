/* ═════════════ LA TOUCHE ACTION ═════════════
   Une seule touche. On essaie les actions dans l'ordre ; la première qui a un sens ici et maintenant gagne.
   Une action : { nom, signe (le dessin qui la dit : main, feu, levier, roue, corde, lanterne, tirer, pousser, lacher, lancer, porte, oeil ; rien : une main), discret (elle peut le faire partout : on n'y invite pas), x, y (où montrer), fais() }. Accrochée quelque part, c'est le mouvement en cours qui répond. */
function Actions(D) {
  const { m, P } = D;
  const lampe = m.lampe;
  const { geste, gesteATerre } = D;
  const libreDeLampe = a => a && !a.main && !a.tr && a.b !== lampe;

  /* ce qui est devant elle, ou juste où elle est. Dans son dos, il faut d'abord qu'elle se retourne : sa main ne la fait jamais pivoter toute seule. */
  const devantElle = x => (x - P.x) * P.f > -5;

  /* ce qu'un niveau met à portée de sa main : une manette, une porte, un poêle. Il dit où, quand, et ce que ça fait ; si c'est une pièce qu'elle manœuvre, tient() dit où est la prise, et fini() quand la lâcher. */
  const user = () => {
    for (const u of m.usages) {
      const h = P.y - u.y;
      if (Math.abs(u.x - P.x) >= (u.r || 12) || !devantElle(u.x) || h < -4 || h > 46 || (u.quand && !u.quand())) continue;
      return {
        nom: u.nom,
        signe: u.signe,
        x: u.x,
        y: u.y,
        fais() {
          if (u.tient) D.manoeuvre(u.tient, u.fais, u.fini);
          else geste(u.geste || 'leve', u.duree || 0.7, u.a || 0.5, [u.x, u.y], u.fais);
        },
      };
    }
  };

  /* ce qu'elle porte */
  const lancer = c =>
    P.porte && {
      nom: P.porte.creux
        ? 'garder pour verser, un coup pour poser'
        : P.arme
          ? 'relâche : elle lance'
          : 'garder pour lancer, un coup pour poser',
      signe: 'lancer',
      discret: 1,
      x: c.mx,
      y: c.my,
      fais() {
        if (!P.arme && !P.lance) P.arme = { t: 0, k: 0 };
      },
    };

  /* ce qui est par terre devant elle : le plus près de sa main */
  const ramasser = c => {
    /* un bâton se prend n'importe où sur sa longueur ; le reste, par le milieu */
    const prise = o => {
      const demi = o.manche ? Math.abs(Math.cos(o.a) * o.w) / 2 - 1 : 0;
      return cl(c.mx, o.x - demi, o.x + demi);
    };
    /* une grosse chose s'attrape par le haut */
    const loin = o => Math.hypot(prise(o) - c.mx, o.y - Math.max(0, o.h / 2 - 4) - (P.y - 6));
    const [o] = m.corps
      .filter(q => q.petit && !q.fantome && devantElle(prise(q)) && loin(q) < 19)
      .sort((a, b) => loin(a) - loin(b));
    if (o) {
      const x = prise(o);
      return {
        nom: 'ramasser',
        x,
        y: o.y,
        fais() {
          P.classe = poids3(o);
          const l = P.classe === 'lourd';
          const prendre = o.y > P.y - 16 && !o.sub ? gesteATerre : geste;
          prendre(l ? 'souleve' : 'ramasse', l ? 0.95 : 0.6, l ? 0.42 : 0.5, [x, o.y], () => D.porter(o));
        },
      };
    }
  };
  /* accroupie, c'est à ça qu'elle pense d'abord : la lanterne, ce qui est à ses pieds, un bout de corde. Le crabe vient après. */
  const aSesPieds = c => P.bas && !P.prise && !P.bout && (reprendre(c) || ramasser(c));
  const cordeASesPieds = c => P.bas && !P.prise && !P.bout && prendreCorde(c);

  const lacher = () =>
    P.prise && { nom: 'lâcher', signe: 'lacher', discret: 1, x: P.prise.b.x, y: P.prise.b.y, fais: D.lacherPrise };

  /* un bout de corde dans la main : le nouer à un anneau ; sinon tirer dessus, tant qu'on garde la touche, ou le laisser, d'un coup bref */
  const nouer = c => {
    if (!P.bout) return;
    let best = null;
    let q = 17;
    for (const o of m.corps) {
      if (o.fantome || o.bascule) continue;
      for (const [u, v] of o.anneaux) {
        const [x, y] = m.monter(o, u, v);
        const d = Math.hypot(x - c.mx, y - (P.y - 13));
        if (d < q) {
          q = d;
          best = { o, u, v, x, y };
        }
      }
    }
    for (const [x, y] of m.sc.anneaux || []) {
      const d = Math.hypot(x - c.mx, y - c.my);
      if (d < 24 && d < q + 7) {
        q = d;
        best = { fixe: [x, y], x, y };
      }
    }
    if (!best || P.hale)
      return {
        nom: 'garder pour tirer, un coup pour lâcher',
        signe: 'tirer',
        discret: 1,
        x: c.mx,
        y: c.my,
        fais() {
          P.hale ||= { t: 0, u: 0 };
        },
      };
    return {
      nom: best.o ? 'nouer la corde' : 'attacher la corde à l’anneau',
      signe: 'corde',
      x: best.x,
      y: best.y,
      fais() {
        const { c, k } = P.bout;
        geste('noue', 0.8, 0.7, [best.x, best.y], () => {
          c.att[k === 'fin' ? c.att.length - 1 : 0] = best.o ? { b: best.o, u: best.u, v: best.v } : { fixe: best.fixe };
          P.bout = null;
          m.sons.push('noue');
        });
      },
    };
  };

  /* bas tenu : dénouer */
  const denouer = c => {
    if (!c.I.d) return;
    for (const corde of m.cordes)
      for (let k = 0; k < corde.att.length; k++) {
        const a = corde.att[k];
        if (!libreDeLampe(a)) continue;
        const [x, y] = m.ancre(a, corde, k);
        if (Math.hypot(x - c.mx, y - (P.y - 10)) >= 16) continue;
        return {
          nom: 'dénouer',
          signe: 'corde',
          x,
          y,
          fais() {
            geste('noue', 0.6, 0.7, [x, y], () => {
              corde.att[k] = null;
              a.b?.B.setAwake(true);
              m.sons.push('noue');
            });
          },
        };
      }
  };
  /* bas tenu : le crabe, dans le sac ou dehors */
  const crabe = c => {
    const q = m.crabe;
    if (!c.I.d || !q || !(q.sac || (devantElle(q.x) && Math.hypot(q.x - P.x, q.y - P.y) < 34))) return;
    return {
      nom: q.sac ? 'sortir le crabe du sac' : 'mettre le crabe dans le sac',
      x: q.sac ? P.x - P.f * 6 : q.x,
      y: q.sac ? P.y - 20 : q.y,
      fais() {
        geste('sac', 0.6, 0.55, q.sac ? null : [q.x, q.y], () => {
          if (q.sac) {
            q.sortir(P);
            q.mener(1);
          } else q.entrer(P);
        });
      },
    };
  };

  const manivelle = () => {
    for (const t of m.treuils)
      if (!t.bob && Math.abs(t.mx - P.x) < 13 && Math.abs(P.y - t.my) < 16)
        return {
          nom: 'prendre la manivelle',
          signe: 'roue',
          x: t.mx,
          y: t.my - 18,
          fais() {
            D.tourner(t.cote || -1);
            D.changer('mani', t);
          },
        };
  };

  /* ── la lanterne ── */
  /* le feu passe de l'un à l'autre : d'un fanal à la lanterne, ou de la lanterne à un fanal éteint */
  const aPortee = t => devantElle(t.x) && Math.abs(t.x - P.x) < 28 && Math.abs(t.y - P.y) < 52;
  const donnerLeFeu = () => {
    if (!P.lampe) return;
    const prend = !lampe.feu;
    const t = m.torches.find(q => aPortee(q) && !q.volet && !!q.feu === prend && !(prend && q.froid) && !m.dedans(q.x, q.y));
    return (
      t && {
        nom: prend ? 'lever la lanterne jusqu’à la flamme' : 'allumer le fanal',
        signe: 'feu',
        x: t.x,
        y: t.y,
        fais() {
          geste('leve', 1, 0.6, [t.x, t.y - 2], () => {
            /* le temps du geste, l'une des deux a pu s'éteindre */
            if (!(prend ? t.feu : lampe.feu)) return;
            if (prend) Object.assign(lampe, { feu: 1, air: 1 });
            else t.feu = 1;
            m.sons.push('feu');
          });
        },
      }
    );
  };
  /* s'en séparer : la nouer à une corde, la poser. Là où tout dépend d'elle, elle la garde ; à un crochet, elle peut toujours la laisser : il est là pour ça. */
  const peutLaLaisser = () => P.lampe && !m.sc.gardeLampe;
  const accrocher = c => {
    if (!P.lampe) return;
    for (const croc of m.crocs) {
      const [x, y] = croc;
      if (Math.abs(x - c.mx) < 13 && P.y - y > 10 && P.y - y < 54)
        return {
          nom: 'accrocher la lanterne',
          signe: 'lanterne',
          x,
          y,
          fais() {
            geste('leve', 0.6, 0.6, [x, y], () => {
              D.rendreLampe(croc[0], croc[1] + 9, 0, 0, true);
              lampe.croc = croc;
            });
          },
        };
    }
  };
  const reprendre = c => {
    if (P.lampe || Math.hypot(lampe.x - c.mx, lampe.y - (P.y - 12)) >= 22) return;
    const { x, y } = lampe;
    return {
      nom: 'reprendre la lanterne',
      signe: 'lanterne',
      x,
      y,
      fais() {
        const aTerre = lampe.y > P.y - 14;
        const prendre = aTerre && !lampe.sub ? gesteATerre : geste;
        prendre(aTerre ? 'ramasse' : 'leve', 0.45, 0.5, [lampe.x, lampe.y], D.prendreLampe);
      },
    };
  };
  /* le feu : la lanterne ouverte, la flamme contre une corde sèche ou une mèche. Son bout, de préférence : on vise la fin, elle court toute seule */
  const allumer = c => {
    if (!P.lampe || !lampe.feu) return;
    /* rien ne doit être entre la flamme et elle */
    const libre = (q, k) => !q.brule[k] && !m.sonde(P.x, P.y - 14, q.x[k], q.y[k] - 1.5),
      h =
        m.pres(c.mx, P.y - 4, 15, (q, k) => q.meche && libre(q, k)) ||
        m.pres(c.mx, P.y - 20, 17, (q, k) => q.seche && libre(q, k));
    if (!h || h.c.brule.some(b => b > 0)) return;
    const { c: corde, k } = h,
      [x, y] = [corde.x[k], corde.y[k]];
    return {
      nom: corde.eau[k] > 0.3 ? 'sécher à la flamme' : corde.meche ? 'allumer la mèche' : 'mettre le feu à la corde',
      signe: 'feu',
      x,
      y,
      fais() {
        geste(y > P.y - 12 ? 'ramasse' : 'leve', 0.8, 0.6, [x, y], () => {
          const q = m.pres(x, y, 12, r => r === corde);
          if (q && lampe.feu) m.allumer(corde, q.k);
        });
      },
    };
  };
  const accrocherCorde = c => {
    if (!peutLaLaisser()) return;
    const h = m.pres(c.mx, P.y - 22, 11, (q, k) => !q.att[k] && k > 0 && k < q.x.length - 1);
    if (!h) return;
    const { c: corde, k } = h;
    return {
      nom: 'accrocher la lanterne à la corde',
      signe: 'lanterne',
      x: corde.x[k],
      y: corde.y[k],
      fais() {
        geste('leve', 0.6, 0.6, [corde.x[k], corde.y[k]], () => {
          D.rendreLampe(corde.x[k], corde.y[k] + 7);
          corde.att[k] = { b: lampe, u: 0, v: -7 };
        });
      },
    };
  };
  /* m.socle : là où le lieu attend sa lanterne, quand elle en est tout près ; x, où la poser ; y, où le dire. Le bouton s'allume, et sa main va droit dessus */
  const poserLampe = () =>
    peutLaLaisser() &&
    P.sol && {
      nom: 'poser la lanterne',
      signe: 'lanterne',
      discret: m.socle ? 0 : 1,
      x: m.socle?.x ?? P.x + P.f * 10,
      y: m.socle?.y ?? P.y - 4,
      fais() {
        const X = m.socle?.x ?? P.x + P.f * 9;
        if ((X - P.x) * P.f < 0) D.tourner(-P.f);
        const h = D.sousPied(X, P.y, 20, 14);
        const bas = () => h?.y ?? P.y;
        geste('ramasse', 0.45, 0.5, [X, bas() - 5], () => D.rendreLampe(X, bas() - 6));
      },
    };

  /* le bout libre d'une corde, à ses pieds ou à hauteur de main */
  const prendreCorde = c => {
    let best = null;
    let q = 17;
    for (const corde of m.cordes)
      for (const fin of [0, 1]) {
        const i = fin ? corde.x.length - 1 : 0;
        if (corde.att[i] || corde.fil) continue;
        const X = P.x + P.f * 5 - corde.x[i];
        const d = Math.min(Math.hypot(X, corde.y[i] - (P.y - 4)), Math.hypot(X, corde.y[i] - (P.y - 18)));
        if (d < q) {
          q = d;
          best = { corde, k: fin ? 'fin' : 'debut', i };
        }
      }
    if (!best) return;
    const { corde, k, i } = best;
    const x = corde.x[i];
    const y = corde.y[i];
    return {
      nom: 'prendre la corde',
      signe: 'corde',
      x,
      y,
      fais() {
        const prendre = y > P.y - 9 ? gesteATerre : geste;
        prendre('ramasse', 0.5, 0.5, [corde.x[i], corde.y[i]], () => {
          const a = { main: () => [P.x + P.f * 9, P.y - 15], corps: D.b };
          /* elle la tient toujours par le premier nœud, pour pouvoir la ramener */
          const cote = k === 'fin' && m.retourner(corde) ? 'debut' : k;
          P.bout = { c: corde, k: cote, a, ramene: 0 };
          corde.att[cote === 'fin' ? corde.att.length - 1 : 0] = a;
        });
      },
    };
  };

  const miroir = () => {
    if (P.bas) return;
    for (const q of m.miroirs)
      if (devantElle(q.x) && Math.abs(q.x - P.x) < 20 && P.y - q.y > 8 && P.y - q.y < 64)
        return {
          nom: 'orienter le miroir',
          x: q.x,
          y: q.y,
          fais() {
            D.changer('miroir', q);
          },
        };
  };
  /* une roue de vanne, un levier : la main s'y pose, et ça s'ouvre ou ça se ferme. Le bras d'un levier, elle l'accompagne ; une roue, elle la tourne, revient, et la reprend. */
  const BRASSEE = 1.1,
    REPRISE = 0.5; // ce que sa main tourne d'un coup, et ce que la roue fait pendant qu'elle revient
  const tourner = (v, fait) => {
    const t0 = v.tour(),
      [x, y] = v.prise,
      a0 = Math.atan2(P.y - 30 - y, P.x + P.f * 6 - x);
    let avant = t0;
    D.manoeuvre(
      () => {
        if (v.boule) return v.boule();
        const d = v.tour() - t0,
          k = Math.abs(d) % (BRASSEE + REPRISE),
          a = a0 + Math.sign(d) * (k < BRASSEE ? k : BRASSEE * (1 - (k - BRASSEE) / REPRISE));
        return [x + Math.cos(a) * 5, y + Math.sin(a) * 5];
      },
      fait,
      dt => {
        const d = Math.abs(v.tour() - t0),
          vite = Math.abs(v.tour() - avant) / dt;
        avant = v.tour();
        return d > 0.3 && (vite < 0.5 || d > 6);
      },
    );
  };
  const vanne = () => {
    for (const v of [...m.vantaux, ...m.robinets, ...m.sabliers, ...m.souffles, ...m.leviers]) {
      if (!v.prise) continue;
      const [x, y] = v.prise;
      if (Math.abs(x - P.x) >= 15 || !devantElle(x) || P.y - y <= 4 || P.y - y >= 44) continue;
      return {
        nom: v.agit
          ? 'basculer le levier'
          : v.verre
            ? 'renverser le sablier'
            : v.brins
              ? v.but
                ? 'arrêter'
                : 'mettre en marche'
              : v.but
                ? 'fermer la vanne'
                : 'ouvrir la vanne',
        signe: v.agit || v.brins ? 'levier' : v.verre ? 'main' : 'roue',
        x: v.boule ? v.boule()[0] : x,
        y,
        fais() {
          tourner(v, () => {
            v.but = v.but ? 0 : 1;
            m.sons.push(['choc', 0.35, 'fer']);
          });
        },
      };
    }
  };
  const creverBallon = () => {
    const o = m.ballonPres(P.x + P.f * 10, P.y - 18, 11);
    if (!o || o.petit) return;
    return {
      nom: 'crever le ballon',
      signe: 'pousser',
      x: o.x,
      y: o.y,
      fais() {
        const d = Math.hypot(o.x - P.x, o.y - P.y + 18) || 1;
        const but = [o.x - ((o.x - P.x) / d) * o.r * 0.8, o.y - ((o.y - P.y + 18) / d) * o.r * 0.8];
        geste('pousse', 0.42, 0.6, but, () => {
          if (m.corps.includes(o)) m.crever(o);
        });
      },
    };
  };
  /* une pierre d'un vieux mur : elle gratte le joint. Trois coups, et la pierre vient ; si l'eau pousse derrière, un seul suffit, le reste s'use tout seul */
  const desceller = () => {
    if (!P.sol) return;
    const voir = y => m.sonde(P.x, P.y - y, P.x + P.f * 12, P.y - y);
    const h = (P.bas ? [voir(5), voir(9)] : [voir(15), voir(9), voir(22)]).find(q => q?.b?.mur);
    if (!h || h.b.mat !== 'pierre' || h.b.mur.scelle) return;
    const q = h.b;
    return {
      nom: 'desceller la pierre',
      signe: 'pousser',
      x: h.x,
      y: h.y,
      fais() {
        geste('pousse', 0.42, 0.55, [h.x, h.y], () => q.mur && m.gratter(q, 0.36));
      },
    };
  };
  /* debout, ce qui est devant ses mains ; à la nage, ce qui flotte devant elle : c'est comme ça qu'on ramène un radeau */
  const tirer = () => {
    if (P.mode === 'nage') {
      const h = D.flottantDevant();
      return h && { nom: 'saisir pour tirer', signe: 'tirer', x: h.x, y: h.y, fais: () => D.saisir(h, P.y - h.y) };
    }
    const devant = y => m.sonde(P.x, P.y - y, P.x + P.f * 11, P.y - y);
    const h = devant(12) || devant(7);
    const q = h?.b;
    if (!q || q.fixe || q.bascule || q.bete || !P.sol || q === P.sol.b) return;
    return { nom: 'saisir pour tirer', signe: 'tirer', x: h.x, y: h.y, fais: () => D.saisir(h) };
  };

  const ORDRE = [
    user,
    lancer,
    aSesPieds,
    lacher,
    nouer,
    denouer,
    cordeASesPieds,
    crabe,
    manivelle,
    donnerLeFeu,
    accrocher,
    allumer,
    prendreCorde,
    miroir,
    vanne,
    reprendre,
    ramasser,
    creverBallon,
    desceller,
    tirer,
    accrocherCorde,
    poserLampe,
  ];

  /* ce que fera la touche action, ici et maintenant */
  P.contexte = I => {
    const mv = D.mouvement();
    if (mv.action) return mv.action(I);
    if (P.attend) return null;
    const c = { I, mx: P.x + P.f * 8, my: P.y - 17 };
    for (const essai of ORDRE) {
      const a = essai(c);
      if (a) return a;
    }
    return null;
  };
  D.agir = I => P.contexte(I)?.fais();
}
