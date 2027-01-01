/* ═════════════ NIVEAU 1 · LE PHARE ═════════════
   Les données, et ce qui s'y passe. Le moteur ne connaît pas le niveau : il ne voit que des roches, des échelles, des objets, et des choses à portée de main.
     la boîte d'allumettes est vide · le bâton prend feu au poêle · il allume la lanterne · en haut, la lampe grille · de la galerie, une fusée rouge · le ciré · la porte */
import { T, doux, poly, trait } from '../film/dessin.js';
import { HAUT, PORTE } from '../monde/plan.js';
import { lieu, mur } from '../monde/niveau.js';
import {
  CHA,
  ECHELLES,
  ENT,
  ETAGES,
  LAMPE,
  LAN,
  MANETTE,
  cadrer,
  derriere,
  devant,
  enJeu,
  janteDeLaPorte,
  poigneeDeLaManette,
} from './decor.js';
import { ALLUMETTES, AMPOULE, CIRE, GALERIE } from './tableaux.js';

const trappe = (e, y0, y1, x0, x1) => [mur(x0, y0, e.x - 7.6, y1), mur(e.x + 7.6, y0, x1, y1)];
const HAUTE = LAN.y1; // le plancher de la lanterne
const ROCS = [
  mur(-40, 200, 300, 260),
  mur(-40, 104, CHA.x0, 201),
  mur(CHA.x1, 104, 300, 201),
  ...trappe(ECHELLES[0], 104, 116, -40, 300),
  mur(-40, 14, ENT.x0, 105),
  mur(ENT.x1, 14, 300, 105),
  /* la cage : ses murs se resserrent, ses paliers sont percés */
  ...ETAGES.slice(2, 5).flatMap((q, i) => [
    [-40, q.y0, q.haut[0], q.y0, q.x0, q.y1 + 1, -40, q.y1 + 1],
    [300, q.y0, q.haut[1], q.y0, q.x1, q.y1 + 1, 300, q.y1 + 1],
    ...trappe(ECHELLES[i + 1], q.y1, q.y1 + 10, -40, 300),
  ]),
  ...trappe(ECHELLES[4], HAUTE, HAUTE + 10, LAN.x0, LAN.x1),
  mur(-40, HAUT, LAN.x0, HAUTE + 11),
  mur(LAN.x1, HAUT, 300, HAUTE + 11),
  mur(-40, HAUT, 300, HAUTE - 110),
];
/* chaque trou d'échelle a son abattant : on marche dessus sans y penser, il s'ouvre quand elle grimpe */
const TRAPPES = ECHELLES.map(q => ({
  k: 'trappe',
  x: q.x,
  y: q.y0 + 1.2,
  w: 15.6,
  h: 2.4,
  mat: 'bois',
  fixe: 1,
  anneaux: [],
  echelle: q,
  ouvre: 0,
}));
const TABLE = [enJeu(11, 0)[0], enJeu(0, 152.5)[1] - 5.2];
const TOUR = 1.9; // ce que sa main fait faire à la roue de la porte
const BRULE = 18; // combien de temps le bâton brûle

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
    haut: HAUT,
    lampe: TABLE,
    allure: 0, // chez elle, rien ne presse : elle marche. Après la fusée, elle court
    rocs: ROCS,
    echelles: ECHELLES,
    objets: [{ k: 'baton', x: 168.5, y: 198.6, w: 11, h: 1.8, mat: 'bois', petit: 1, manche: 1, dessin: baton }, ...TRAPPES],
    decor: {
      derriere: (g, r, m, P) => dansT(g, () => derriere(e, r, m, P)),
      devant: (g, r, m, P) => dansT(g, () => devant(e, r, m, P)),
      cadrer,
    },
  };
  const N = lieu(sc, 139, 200),
    { m, P, montrer } = N,
    l = m.lampe,
    bois = m.corps.find(b => b.k === 'baton');
  N.e = e;
  N.lanterne(0);
  P.rendreLampe(...TABLE, 0, 0, true);
  for (const b of m.corps) if (b.k === 'trappe') b.dessin = abattant;
  Object.assign(bois, { feu: 0, brule: 0, bout: [5, 0] });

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
        montrer({ ...ALLUMETTES, lanterne: !P.lampe, cire: P.cire }, () => {
          e.boite = 1;
        }),
    },
    {
      /* le feu est derrière une grille : la lanterne n'y entre pas, un bâton, si */
      nom: 'le poêle',
      signe: 'feu',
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
      signe: 'feu',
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
      signe: 'lanterne',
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
      signe: 'levier',
      ...MANETTE,
      r: 12,
      quand: () => !e.grillee && !e.essai && pres(MANETTE, 12) && P.y < HAUTE + 6,
      tient: () => poigneeDeLaManette(e),
      fini: () => e.levier > 0.98,
      fais() {
        e.essai = { t: 0 };
        m.sons.push(['choc', 0.3, 'fer']);
      },
    },
    {
      /* un panneau de l'optique est une porte : elle l'ouvre, et voit l'ampoule crevée */
      nom: 'ouvrir l’optique',
      signe: 'porte',
      x: LAMPE.x,
      y: HAUTE - 12,
      r: 17,
      duree: 0.8,
      quand: () => e.grillee && !e.ouverte && P.y < HAUTE + 6,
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
      duree: 0.4,
      quand: () => !P.cire,
      /* elle tend la main : on la voit le prendre, et elle l'a sur elle */
      fais() {
        montrer({ ...CIRE, feu: l.feu }, () => (P.geste = null));
        P.cire = 1;
      },
    },
    {
      nom: 'la porte',
      signe: 'porte',
      x: PORTE.x,
      y: PORTE.y - 18,
      r: 13,
      quand: () => !e.rafale && !N.sort,
      /* elle tourne la roue, puis pousse le battant. Sans ciré, le vent le lui reprend des mains. */
      tient: () => janteDeLaPorte(e, -2.2),
      fini: () => e.porte > 0.5 || e.rafale > 1.4,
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
    for (const b of m.corps)
      if (b.k === 'trappe') {
        const ici = (P.mode === 'echelle' || P.mode === 'hisse') && Math.abs(P.x - b.x) < 14 && P.y > b.y - 10 && P.y < b.y + 60;
        b.ouvre += ((ici ? 1 : 0) - b.ouvre) * 0.14;
      }
    /* le bâton se consume ; dans l'eau, il s'éteint */
    if (bois.feu) {
      bois.brule += dt;
      bois.feu = bois.brule > BRULE ? 0 : Math.min(1, (BRULE - bois.brule) / 2.5);
      if (!bois.feu) m.sons.push('eteint');
    }
    /* la manette : la lampe hésite, rougit, et claque. Elle se retourne pour la voir */
    P.voit = e.essai?.t > 0.5 ? [LAMPE.x, LAMPE.y] : null;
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
      e.roue = TOUR * (doux(t, 0, 0.5) - doux(t, 1.7, 2.1));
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
      e.roue = TOUR * doux(t, 0, 0.6);
      e.porte = doux(t, 0.5, 1.3);
      m.vent0 = -7 * doux(t, 0.6, 1.2);
      if (t > 1.5 && !N.cine) {
        m.vent0 = 0;
        const partir = () => {
          N.sort = 0;
          N.passe = 'descente';
        };
        /* si elle n'est pas montée à la galerie, c'est du pas de la porte qu'elle voit la fusée */
        if (e.vu) partir();
        else montrer({ ...GALERIE, seuil: 1 }, partir);
        e.vu = 1;
      }
    }
    /* de la galerie, elle voit */
    if (!e.vu && P.y < HAUTE + 6 && P.x > 208 && P.mode === 'libre' && P.sol) {
      e.vu = 1;
      montrer({ ...GALERIE, cire: P.cire });
    }
  }

  N.occupe = () => e.essai || N.sort || (e.rafale && e.rafale < 1.7);
  N.vivre = vivre;
  /* elle revient de dehors : la porte se referme derrière elle */
  N.arrive = feu => {
    P.poser(PORTE.x, PORTE.y, 0, 0);
    N.lanterne(feu);
    if (!P.lampe) P.prendreLampe();
    e.porte = e.roue = 0;
    m.sons.push(['choc', 0.4, 'fer']);
  };
  N.poser();
  return N;
}

const dansT = (g, f) => {
  const avant = [T.g, T.nuit];
  T.g = g;
  T.nuit = 0;
  f();
  [T.g, T.nuit] = avant;
};

/* l'abattant : quatre planches et deux pentures ; il se lève autour de ses gonds */
function abattant(g, b) {
  dansT(g, () => {
    const s = b.echelle.s,
      x = b.x - s * 7.8,
      a = b.ouvre * 1.75,
      P = (u, v) => [x + s * (Math.cos(a) * u + Math.sin(a) * v), b.y - 1.2 - Math.sin(a) * u + Math.cos(a) * v];
    for (let i = 0; i < 4; i++)
      poly(i % 2 ? '#8d613c' : '#a9764a', [
        ...P(i * 3.9, 0),
        ...P(i * 3.9 + 3.6, 0),
        ...P(i * 3.9 + 3.6, 2.2),
        ...P(i * 3.9, 2.2),
      ]);
    poly('#4b566e', [...P(0, 2.2), ...P(13, 2.2), ...P(13, 3), ...P(0, 3)]);
  });
}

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
/* une larme : ronde en bas, où elle mord le bois, en pointe en haut, où l'air la couche */
function flamme(g, x, y, f, w) {
  for (const [c, k] of [
    ['#ff7a3d', 1],
    ['#ffb43c', 0.68],
    ['#fff0b8', 0.38],
  ]) {
    const q = k * f,
      p = [
        0,
        1.9,
        -1.2,
        1.4,
        -2,
        0.1,
        -2.1,
        -1.5,
        -1.1 + w * 0.3,
        -3.8,
        w,
        -7.4,
        1.2 + w * 0.25,
        -3.5,
        2,
        -1.7,
        1.9,
        0,
        1.2,
        1.4,
      ];
    poly(
      c,
      p.map((v, i) => (i % 2 ? y - 0.6 + v * q : x + v * q)),
    );
  }
}
