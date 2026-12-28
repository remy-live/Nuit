/* ═════════════ NIVEAU 1 · LE PHARE ═════════════
   Les données, et ce qui s'y passe. Le moteur ne connaît pas le niveau : il ne voit que des roches, des échelles, des objets, et des choses à portée de main.
     la boîte d'allumettes est vide · le bâton prend feu au poêle · il allume la lanterne · en haut, la lampe grille · de la galerie, une fusée rouge · le ciré · la porte */
import { T, doux, trait } from '../film/dessin.js';
import { ECHELLES, ETAGES, LAMPE, MANETTE, PORTE, derriere, devant, enJeu } from './decor.js';
import { AMPOULE, GALERIE, SORTIE } from './tableaux.js';

const [CH, EN, LA] = ETAGES;
const mur = (x0, y0, x1, y1) => [x0, y0, x1, y0, x1, y1, x0, y1];
const trappe = (e, y0, y1, x0, x1) => [mur(x0, y0, e.x - 7.6, y1), mur(e.x + 7.6, y0, x1, y1)];
const ROCS = [
  mur(-40, 200, 300, 260),
  mur(-40, 104, CH.x0, 201),
  mur(CH.x1, 104, 300, 201),
  ...trappe(ECHELLES[0], 104, 116, -40, 300),
  mur(-40, 14, EN.x0, 105),
  mur(EN.x1, 14, 300, 105),
  ...trappe(ECHELLES[1], 14, 24, -40, 300),
  mur(-40, -120, LA.x0, 15),
  mur(LA.x1, -120, 300, 15),
  mur(-40, -120, 300, -96),
];
const TABLE = [enJeu(11, 0)[0], enJeu(0, 152.5)[1] - 5.2];
const BRULE = 18; // combien de temps le bâton brûle
const geste = nom => GESTES.findIndex(g => g.nom.startsWith(nom));

export function Phare() {
  /* ce que le niveau retient */
  const e = {
    boite: 0,
    grillee: 0,
    ouverte: 0,
    vu: 0,
    filament: 0,
    eclair: 0,
    fumee: 0,
    levier: 0,
    porte: 0,
    roue: 0,
    tire: 0,
    vers: 0,
    essai: null,
    rafale: 0,
    r: null,
  };
  const sc = {
    nom: 'Le phare',
    L: 245,
    lampe: TABLE,
    allure: 0, // chez elle, rien ne presse : elle marche. Après la fusée, elle court
    rocs: ROCS,
    echelles: ECHELLES,
    objets: [{ k: 'baton', x: 168.5, y: 198.6, w: 11, h: 1.8, mat: 'bois', petit: 1, manche: 1, dessin: baton }],
    decor: {
      derriere: (g, r, m, P) => dansT(g, () => derriere(e, r, m, P)),
      devant: (g, r, m, P) => dansT(g, () => devant(e, r, m, P)),
      cadrer,
    },
  };
  const m = Monde(sc),
    P = Oriane(m, 139, 200),
    l = m.lampe,
    bois = m.corps.find(b => b.k === 'baton');
  Object.assign(P, { cire: 0, sac: 0 });
  Object.assign(bois, { feu: 0, brule: 0, bout: [5, 0] });
  P.rendreLampe(...TABLE, 0, 0, true);
  Object.assign(l, { feu: 0, air: 0, lum: 0 });
  m.crabe = m.mouette = null;

  const N = { m, P, e, cine: null, fini: 0, bruits: [] };
  const montrer = (quoi, fin) => {
    N.cine = { ...quoi, t: 0, fin };
  };
  const gros = (nom, duree, de, a) => ({
    duree,
    main: geste(nom),
    nuit: '#bac5e6',
    temps: t => de + (a - de) * doux(t, 0.35, duree - 0.7),
  });

  /* ── ce que sa main peut faire ici ── */
  const pres = (q, r) => Math.abs(q.x - P.x) < r;
  m.usages.push(
    {
      nom: 'la boîte d’allumettes',
      x: enJeu(20.5, 0)[0],
      y: enJeu(0, 151)[1],
      r: 13,
      quand: () => !e.boite && !l.feu && !(P.porte === bois && bois.feu > 0.3),
      fais: () =>
        montrer(gros('La boîte', 3.4, -1.1, 1.3), () => {
          e.boite = 1;
        }),
    },
    {
      /* le feu est derrière une grille : la lanterne n'y entre pas, un bâton, si */
      nom: 'le poêle',
      x: enJeu(296, 0)[0] - 4,
      y: enJeu(0, 156)[1],
      r: 14,
      duree: 1,
      geste: 'ramasse',
      quand: () => P.porte === bois && !(bois.feu > 0.3),
      fais() {
        bois.feu = 1;
        bois.brule = 0;
        m.sons.push('feu');
      },
    },
    {
      nom: 'allumer la lanterne',
      get x() {
        return P.lampe ? P.x : l.x;
      },
      get y() {
        return P.lampe ? P.y - 12 : l.y;
      },
      r: 25,
      duree: 0.8,
      quand: () => P.porte === bois && bois.feu > 0.3 && !l.feu,
      fais() {
        l.feu = l.air = 1;
        m.sons.push('feu');
      },
    },
    {
      /* la lanterne brûle : elle laisse le bâton et la prend */
      nom: 'prendre la lanterne',
      get x() {
        return l.x;
      },
      get y() {
        return l.y;
      },
      r: 25,
      duree: 0.7,
      quand: () => P.porte === bois && l.feu && !P.lampe,
      fais() {
        P.lacherObjet(P.f * -20, 0);
        P.prendreLampe();
      },
    },
    {
      nom: 'la manette',
      ...MANETTE,
      r: 12,
      quand: () => !e.grillee && !e.essai && pres(MANETTE, 12) && P.y < 20,
      fais() {
        e.essai = { t: 0 };
        m.sons.push(['choc', 0.3, 'fer']);
      },
    },
    {
      /* un panneau de l'optique est une porte : elle l'ouvre, et voit l'ampoule crevée */
      nom: 'ouvrir l’optique',
      x: LAMPE.x,
      y: 2,
      r: 17,
      duree: 0.8,
      quand: () => e.grillee && !e.ouverte && P.y < 20,
      fais() {
        e.ouverte = 1;
        montrer({ ...AMPOULE, cire: P.cire, feu: P.lampe && l.feu });
      },
    },
    {
      nom: 'le ciré',
      x: enJeu(75, 0)[0],
      y: enJeu(0, 100)[1],
      r: 11,
      duree: 1,
      quand: () => !P.cire,
      fais() {
        P.cire = 1;
        m.sons.push('tissu');
      },
    },
    {
      nom: 'la porte',
      x: PORTE.x,
      y: PORTE.y - 18,
      r: 13,
      duree: 0.9,
      quand: () => !e.rafale && !N.sort,
      fais() {
        m.sons.push(['choc', 0.4, 'fer']);
        if (P.cire && l.feu && P.lampe) N.sort = 0.001;
        else e.rafale = 0.001;
        /* le ciré la protège du vent ; mais sans lumière, elle referme */
        e.souffle = P.cire ? 0 : 1;
      },
    },
  );

  /* ── ce qui se passe tout seul ── */
  function vivre(dt) {
    sc.allure = e.vu ? 1 : 0;
    bois.leve = bois.feu ? 1 : 0;
    /* le bâton se consume ; dans l'eau, il s'éteint */
    if (bois.feu) {
      bois.brule += dt;
      bois.feu = bois.brule > BRULE ? 0 : Math.min(1, (BRULE - bois.brule) / 2.5);
      if (!bois.feu) m.sons.push('eteint');
    }
    /* la manette : la lampe hésite, rougit, et claque */
    if (e.essai) {
      const t = (e.essai.t += dt);
      e.levier = doux(t, 0, 0.25);
      e.filament = 0.22 * doux(t, 0.5, 0.9) + 0.5 * doux(t, 1.5, 2.3) * (0.75 + 0.25 * Math.sin(t * 13));
      if (t > 2.9 && !e.essai.claque) {
        e.essai.claque = 1;
        e.eclair = 1;
        e.fumee = 1;
        m.sons.push('casse');
        m.eclats.push({ x: LAMPE.x, y: LAMPE.y, t: 0, c: '#ffe9b8' });
      }
      if (e.essai.claque) e.filament = 0;
      if (t > 4.4) {
        e.essai = null;
        e.grillee = 1;
      }
    }
    e.eclair = Math.max(0, e.eclair - dt * 4);
    if (e.grillee) e.fumee = Math.max(0, e.fumee - dt * 0.05);
    /* la porte sans ciré : le vent la lui reprend des mains */
    if (e.rafale) {
      const t = (e.rafale += dt);
      e.roue = 2.2 * doux(t, 0, 0.5) - 2.2 * doux(t, 1.7, 2.1);
      e.porte = 0.42 * doux(t, 0.5, 0.8) * (1 - doux(t, 1.35, 1.6));
      m.vent0 = -14 * e.souffle * doux(t, 0.55, 0.8) * (1 - doux(t, 1.4, 1.7));
      if (t > 1.6 && !e.claquee) {
        e.claquee = 1;
        m.sons.push(['choc', e.souffle ? 1 : 0.4, 'fer']);
      }
      if (t > 2.4) {
        e.rafale = e.claquee = 0;
        m.vent0 = 0;
      }
    }
    if (N.sort) {
      const t = (N.sort += dt);
      e.roue = 3 * doux(t, 0, 0.6);
      e.porte = doux(t, 0.5, 1.3);
      m.vent0 = -7 * doux(t, 0.6, 1.2);
      if (t > 1.7 && !N.cine) {
        m.vent0 = 0;
        const partir = () =>
          montrer(SORTIE, () => {
            N.fini = 1;
          });
        /* si elle n'est pas montée à la galerie, c'est du pas de la porte qu'elle voit la fusée */
        if (e.vu) partir();
        else montrer({ ...GALERIE, seuil: 1 }, partir);
        e.vu = 1;
      }
    }
    /* de la galerie, elle voit */
    if (!e.vu && P.y < 20 && P.x > 208 && P.mode === 'libre' && P.sol) {
      e.vu = 1;
      montrer({ ...GALERIE, cire: P.cire });
    }
  }

  N.pas = I => {
    if (N.fini) return;
    if (N.cine) {
      const t0 = N.cine.t;
      N.cine.t += 1 / 60;
      for (const [q, ...b] of N.cine.bruits || []) if (q >= t0 && q < N.cine.t) N.bruits.push(b);
      if (N.cine.t >= N.cine.duree) {
        const { fin } = N.cine;
        N.cine = null;
        fin?.();
      }
      return;
    }
    for (const c of m.cordes) c.charge.fill(0);
    m.poids.length = 0;
    const occupee = e.essai || N.sort || (e.rafale && e.rafale < 1.7),
      J = occupee ? { l: 0, r: 0, u: 0, d: 0, a: 0, up: 0, ap: 0 } : I;
    N.but = P.contexte(J);
    P.pas(J);
    m.pas();
    P.apres();
    vivre(1 / 60);
    I.up = I.ap = 0;
    N.bruits.push(...m.sons.map(b => [b].flat()));
    m.sons.length = 0;
  };
  for (let i = 0; i < 40; i++) N.pas({ l: 0, r: 0, u: 0, d: 0, a: 0, up: 0, ap: 0 });
  N.bruits.length = 0;
  return N;
}

const dansT = (g, f) => {
  const avant = [T.g, T.nuit];
  T.g = g;
  T.nuit = 0;
  f();
  [T.g, T.nuit] = avant;
};

/* le bâton : du bois ; et, quand il brûle, une flamme au bout, toujours dressée. Sa main tient l'autre bout. */
function baton(g, b) {
  dansT(g, () => {
    const c = Math.cos(b.a),
      s = Math.sin(b.a),
      L = b.w / 2,
      [x, y] = [b.x + c * L, b.y + s * L];
    trait('#4a2f22', b.x - c * L, b.y - s * L, 0.9, x, y, 0.75);
    trait('#a9714a', b.x - c * L, b.y - s * L - 0.3, 0.5, x, y - 0.3, 0.4);
    b.bout = [c * L, s * L];
    if (!b.feu) return;
    trait('#1d120e', b.x + c * L * 0.5, b.y + s * L * 0.5, 0.8, x, y, 0.8);
    flamme(g, x, y, 0.55 + 0.45 * b.feu, Math.sin(b.brule * 15) * 0.5);
  });
}
function flamme(g, x, y, f, w) {
  for (const [c, k] of [
    ['#ff7a3d', 1],
    ['#ffb43c', 0.66],
    ['#fff0b8', 0.36],
  ]) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - 1.9 * k * f, y + 0.6);
    g.lineTo(x - 2.1 * k * f, y - 1.6 * k * f);
    g.lineTo(x - 0.9 * k * f + w * 0.4, y - 3.6 * k * f);
    g.lineTo(x + w * k, y - 7 * k * f);
    g.lineTo(x + 1.2 * k * f + w * 0.3, y - 3.2 * k * f);
    g.lineTo(x + 2 * k * f, y - 1.3 * k * f);
    g.lineTo(x + 1.7 * k * f, y + 0.6);
    g.fill();
  }
}

/* ce qu'on voit : le même cadre que dans le film. La vue la suit, et monte avec elle. */
function cadrer(r, P, m, k) {
  const aspect = r.vw0 / r.vh0;
  r.vh = 104;
  r.vw = r.vh * aspect;
  const etage = P.y > 108 ? CH : P.y > 18 ? EN : LA,
    x0 = etage.x0 - 4,
    x1 = etage.x1 + 4,
    x = x1 - x0 < r.vw ? (x0 + x1 - r.vw) / 2 : cl(P.x + P.f * 9 - r.vw / 2, x0, x1 - r.vw),
    y = P.y - 88.5,
    a = k >= 1 && r.saut ? 1 : 0.05 * k;
  r.cx = lp(r.cx, x, a);
  r.cy = lp(r.cy, y, r.saut ? 1 : 0.07 * k);
}
