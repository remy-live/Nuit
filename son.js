/* ═════════════ LE SON ═════════════
   Les bruits sont fabriqués ici : la mer et le vent sont du souffle filtré. Quand aucun morceau ne joue (voir musique.js), des accords très lents tiennent la note dans un grand écho.
   Comme l'image, le film se lit à partir de son temps : FILM dit, tableau par tableau, combien on entend de chaque chose et ce qui sonne. Le phare et la descente, eux, se lisent à partir de ce qui s'y passe : PARTITIONS dit quel accord pour quel moment (le premier qui convient), et combien on entend de chaque chose. */
import { borne, cloche, doux } from './film/dessin.js';
import { TABLEAUX } from './film/film.js';
import { CASSE } from './film/tableaux/4-lampe.js';
import { PORTE } from './monde/plan.js';
import { Musique, musiqueDuFilm, musiqueDuLieu } from './musique.js';
import { enJeu } from './phare/decor.js';

const la = n => 440 * Math.pow(2, (n - 69) / 12);

/* ── LA PARTITION DU FILM ── les instants sont ceux du tableau. accords : quand, et quelles notes (ré mineur, qui s'ouvre, se vide avec la mer, revient à peine) ; notes : quand, laquelle, sa force ;
   le reste : combien on entend de chaque chose, qui monte de a à b et redescend de c à d */
const FILM = {
  approche: {
    accords: [
      [0, [38, 50, 57, 64, 65]],
      [9, [34, 50, 53, 60, 65]],
      [17.5, [41, 48, 57, 60, 67]],
    ],
    notes: [
      [4.6, 81, 0.5],
      [6.2, 76, 0.35],
      [10, 77, 0.5],
      [11.6, 72, 0.3],
      [16.4, 79, 0.45],
      [20, 81, 0.5],
      [21.6, 84, 0.3],
    ],
    mer: [0.85, 0, 4, 40, 41],
    vent: [0.12, 2, 8, 24, 27],
  },
  hublot: {
    accords: [[0, [36, 48, 55, 62, 64]]],
    notes: [
      [1.5, 79, 0.4],
      [5.6, 76, 0.4],
      [9.4, 74, 0.35],
    ],
    mer: [0.85, -4, -1, 3, 10],
    creux: [0.12, 5, 11, 12, 13],
  },
  chambre: {
    accords: [
      [-0.8, [38, 50, 57, 60, 65]],
      [8, [34, 46, 53, 62, 65]],
      [15, [41, 53, 57, 64, 67]],
    ],
    notes: [
      [3.6, 77, 0.4],
      [7.4, 81, 0.35],
      [11, 74, 0.4],
      [14.6, 72, 0.3],
      [18, 76, 0.35],
    ],
    mer: [0.28, -1, 2, 19, 22],
    creux: [0.4, -2, 3, 19, 22],
    lampe: [0.07, 1, 5, 20, 22],
    feu: [0.3, 5, 12, 20, 22],
  },
  lampe: {
    accords: [
      [0, [43, 50, 58, 62, 65]],
      [CASSE, [38, 45]],
    ],
    mer: [0.1, 0, 2, 11, 13.5],
    lampe: [0.5, -1, 2, CASSE - 0.05, CASSE + 0.02],
  },
  vide: {
    accords: [
      [1.5, [38, 57, 64]],
      [7.6, [34, 53, 60, 65]],
    ],
    gouttes: [3.6, 6.4, 8.2, 10.6],
    mer: [0.26, 0, 2, 3, 12],
    creux: [0.55, 1, 4, 7, 12],
    vent: [0.1, 0, 5, 12, 14],
    feu: [0.22, 1, 5, 11, 13],
  },
  reflux: {
    accords: [
      [1, [38, 45, 57, 64]],
      [10.5, [34, 45, 53, 64]],
      [18, [31, 50, 57, 62]],
    ],
    notes: [
      [7, 69, 0.4],
      [12.4, 74, 0.35],
      [17.4, 76, 0.35],
      [21, 81, 0.3],
    ],
    mer: [0.8, 0, 3, 5, 20],
    creux: [0.75, 0, 6, 13, 21],
    vent: [0.34, 8, 18, 22, 25],
  },
  yeux: {
    accords: [
      [1, [34, 53, 57, 65]],
      [7.2, [36, 55, 64, 67]],
    ],
    notes: [
      [7.2, 79, 0.5],
      [9, 76, 0.35],
      [10.8, 72, 0.3],
    ],
    gouttes: [2.6, 5.3],
    feu: [0.16, 1, 4, 11, 13],
  },
  vitre: {
    accords: [
      [1, [38, 50, 57, 65, 69]],
      [8.6, [38, 45, 57, 64]],
    ],
    notes: [
      [3, 77, 0.45],
      [6.4, 76, 0.4],
      [9.8, 69, 0.4],
    ],
    vent: [0.16, 1, 5, 40, 41],
    feu: [0.12, 1, 3, 40, 41],
  },
};
const CHOSES = ['mer', 'creux', 'vent', 'lampe', 'feu'];
/* la partition mise bout à bout, au temps du film */
let suite = null;
const derouler = quoi =>
  TABLEAUX.flatMap(p => (FILM[p.cle][quoi] || []).map(q => (Array.isArray(q) ? [p.debut + q[0], ...q.slice(1)] : [p.debut + q])));
export const partition = () =>
  (suite ??= { accords: derouler('accords'), notes: derouler('notes'), gouttes: derouler('gouttes') });
export const niveauxDuFilm = t => {
  const N = { nappe: 0.9 * doux(t, 0, 5) };
  for (const c of CHOSES) {
    N[c] = 0;
    for (const p of TABLEAUX) {
      const q = FILM[p.cle][c];
      if (q) N[c] = Math.max(N[c], q[0] * cloche(t - p.debut, ...q.slice(1)));
    }
  }
  return N;
};

/* ── LE PHARE ── un accord par moment de l'histoire ; le feu s'entend de près, le vent en haut */
const DANS_LE_PHARE = [
  [N => N.sort, [38, 50, 57, 65, 69]],
  [N => N.P.cire, [36, 48, 55, 62, 64]],
  [N => N.cine?.cle === 'galerie', [34, 41, 53, 57, 64]],
  [N => N.e.vu, [34, 46, 53, 60, 65]],
  [N => N.e.grillee || N.e.essai?.claque, [38, 45]],
  [N => N.e.essai, [43, 50, 58, 62, 65]],
  [N => N.m.lampe.feu, [41, 48, 57, 60, 67]],
  [() => true, [38, 45, 57, 64]],
];
const POELE = [enJeu(296, 0)[0], enJeu(0, 154)[1]];
const niveauxDuPhare = N => {
  const { P, e, m, cine } = N,
    haut = borne((60 - P.y) / 400, 0, 1),
    pres = P.y > 110 ? borne(1.15 - Math.hypot(P.x - POELE[0], P.y - POELE[1]) / 150, 0.12, 1) : 0,
    dehors = cine?.dessine ? 1 : 0;
  return {
    mer: 0,
    creux: 0.1,
    vent:
      Math.max(
        dehors ? 0.34 : 0,
        haut * 0.24,
        0.05,
        Math.abs(m.vent0) * 0.05 * (1 - Math.min(1, Math.abs(P.x - PORTE.x) / 160)),
      ) * (cine?.cle === 'allumettes' ? 0.4 : 1),
    lampe: e.filament * 0.6,
    feu: dehors ? 0 : Math.max(0.3 * pres, ...m.corps.map(b => (b.lampe ? 0 : 0.25 * (b.feu || 0)))),
    nappe: 0.9,
  };
};

/* la descente : plus elle descend, plus l'accord est grave et ouvert. Le premier accord majeur du jeu attend le bout du chemin. */
const EN_DESCENDANT = [
  [N => N.e.suite.e.fin > 5 || N.fini, [38, 50, 57, 62, 66, 69]],
  [N => N.e.suite.e.fin, [43, 50, 55, 59, 62, 66]],
  [N => N.e.suite.maree.t && !N.e.suite.maree.parti, [41, 48, 57, 60, 64, 69]],
  [N => N.P.x > 5860 && N.P.y < 300, [43, 50, 55, 59, 62]],
  [N => N.P.x > 5860 && N.P.y < 800, [40, 47, 55, 59, 62]],
  [N => N.P.y > 1960, [36, 48, 55, 60, 64]],
  [N => N.P.x > 1130, [41, 53, 57, 60, 64]],
  [N => N.P.y > 1200, [34, 46, 53, 58, 62]],
  [N => N.P.x < 700 && N.P.y > 640 && Math.hypot(N.P.vx, N.P.vy) > 130, [45, 57, 60, 64, 71]],
  [N => N.P.y > 700, [40, 47, 55, 59, 62]],
  [N => N.P.y > 590 && N.P.x < 600, [38, 45, 53, 56]],
  [N => N.P.y > 300, [36, 43, 55, 58, 62]],
  [() => true, [38, 50, 57, 60, 65]],
];
const SILENCE = { mer: 0, creux: 0, vent: 0, lampe: 0, feu: 0, nappe: 0 };
const niveauxDeLaDescente = N => {
  if (N.fini) return SILENCE;
  const { P, e } = N,
    grotte = P.x < 570 && P.y > 560 && P.y < 860 ? 1 : 0,
    vite = borne((Math.hypot(P.vx, P.vy) - 80) / 300, 0, 1),
    fond = borne((P.y - 1500) / 700, 0, 1),
    rive = borne((P.x - 1480) / 220, 0, 1) * fond,
    large = borne(e.suite.e.fin / 6, 0, 1),
    maree = e.suite.maree.y == null ? 0 : 1;
  return {
    mer: 0.1 * rive + 0.4 * large + 0.5 * maree,
    creux: 0.12 + 0.3 * grotte + 0.3 * large,
    vent: grotte ? 0.06 + 0.3 * vite : (0.3 - 0.2 * fond) * (1 - 0.6 * large) + 0.5 * vite,
    lampe: 0,
    feu: 0.05 * P.lampe * N.m.lampe.feu,
    nappe: 0.95,
  };
};
/* autour du phare : le vent mène, la mer monte derrière */
const EN_TOURNANT = [
  [N => N.fini || N.e.fin, [38, 50, 57, 62, 66, 69]],
  [N => N.P.y < -280, [43, 50, 58, 62, 67]],
  [N => N.P.y < -100, [41, 48, 56, 60, 65]],
  [() => true, [38, 45, 53, 57, 62]],
];
const niveauxDeLaTour = ({ e }) => ({ mer: 0.4, creux: 0.2, vent: 0.16 + 0.42 * e.vent, lampe: 0, feu: 0, nappe: 0.9 });
/* ailleurs : presque rien, pour entendre ce qu'on fait */
const PARTOUT = [[() => true, [38, 50, 57, 62]]];
const niveauxPartout = () => ({ mer: 0, creux: 0.14, vent: 0.12, lampe: 0, feu: 0, nappe: 0.7 });
/* sous la ville : presque rien, et tout résonne. L'accord s'ouvre quand elle a repris du feu. */
const DANS_LA_GROTTE = [
  [N => N.e.fin, [43, 50, 55, 59, 62]],
  [N => N.e.tombee && N.m.lampe.feu, [38, 45, 53, 57, 62]],
  [() => true, [36, 43, 51, 58]],
];
const niveauxDeLaGrotte = ({ e }) => {
  const dessous = borne(e.tombee, 0, 1);
  return { mer: 0, creux: 0.14 + 0.3 * dessous, vent: 0.12 - 0.07 * dessous, lampe: 0, feu: 0, nappe: 0.75 };
};
/* le miroir : de ce côté, presque rien ; de l'autre, la mer. Au dernier demi-tour elle se réveille : la mer n'y est plus */
const niveauxDuMiroir = N => {
  const la = N.e.roulis < 6.3 ? (1 - Math.cos(N.e.roulis)) / 2 : 0;
  return { ...niveauxPartout(), mer: 0.95 * la ** 1.5, creux: 0.14 + 0.1 * la, vent: 0.12 * (1 - 0.6 * la) };
};
const PARTITIONS = {
  'Le miroir': [PARTOUT, niveauxDuMiroir],
  'Sous la ville': [DANS_LA_GROTTE, niveauxDeLaGrotte],
  'Le phare': [DANS_LE_PHARE, niveauxDuPhare],
  'La descente': [EN_DESCENDANT, niveauxDeLaDescente],
  'Autour du phare': [EN_TOURNANT, niveauxDeLaTour],
};

export const Son = (() => {
  let ac = null,
    v = null,
    dernier = -1,
    accord = null,
    musique = null,
    mene = false, // un morceau joue : à lui les notes, au jeu les bruits
    muet = false,
    rose = null,
    blanc = null;

  function bruit(sec, doux) {
    const n = Math.round(ac.sampleRate * sec),
      b = ac.createBuffer(1, n, ac.sampleRate),
      d = b.getChannelData(0);
    let p = 0;
    for (let i = 0; i < n; i++) {
      const x = Math.random() * 2 - 1;
      p = doux ? 0.985 * p + 0.1 * x : x;
      d[i] = p;
    }
    /* la fin rejoint le début : la boucle ne s'entend pas */
    const f = Math.floor(Math.min(ac.sampleRate * 0.5, n / 3));
    for (let i = 0; i < f; i++) d[i] = d[i] * (i / f) + d[n - f + i] * (1 - i / f);
    return b;
  }
  const souffle = (tampon, type, freq, q, sortie) => {
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = tampon;
    s.loop = true;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.value = 0;
    s.connect(f).connect(g).connect(sortie);
    s.start();
    return { f, g };
  };
  /* chez, facultatif : un contexte qui calcule le son d'avance, pour les essais */
  function demarrer(chez) {
    if (ac) {
      ac.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!chez && !AC) return;
    ac = chez || new AC();
    const porte = ac.createGain(), // tout passe par elle : la pause, le silence
      maitre = ac.createGain(),
      doucir = ac.createDynamicsCompressor(),
      echo = ac.createConvolver(),
      mouille = ac.createGain();
    porte.gain.value = 0;
    porte.connect(ac.destination);
    if (!chez) musique = Musique(ac, porte);
    maitre.gain.value = 0.8;
    /* rien sous 45 hertz : on ne l'entendrait pas, et ça ferait souffrir les petits haut-parleurs */
    const grave = ac.createBiquadFilter();
    grave.type = 'highpass';
    grave.frequency.value = 45;
    maitre.connect(grave).connect(doucir).connect(porte);
    const n = ac.sampleRate * 5,
      r = ac.createBuffer(2, n, ac.sampleRate);
    for (const c of [0, 1]) {
      const d = r.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6) * Math.min(1, i / 900);
    }
    echo.buffer = r;
    mouille.gain.value = 0.55;
    echo.connect(mouille).connect(maitre);
    rose = bruit(9, 1);
    blanc = bruit(7, 0);
    const nap = ac.createGain(),
      fil = ac.createBiquadFilter();
    nap.gain.value = 0;
    fil.type = 'lowpass';
    fil.frequency.value = 900;
    nap.connect(fil);
    fil.connect(maitre);
    fil.connect(echo);
    const ronron = ac.createOscillator(),
      ro = ac.createGain(),
      rf = ac.createBiquadFilter();
    ronron.type = 'sawtooth';
    ronron.frequency.value = 73.4;
    rf.type = 'lowpass';
    rf.frequency.value = 260;
    ro.gain.value = 0;
    ronron.connect(rf).connect(ro).connect(maitre);
    ronron.start();
    v = {
      porte,
      maitre,
      echo,
      nap,
      fil,
      vague: souffle(rose, 'lowpass', 620, 0.4, maitre),
      ecume: souffle(blanc, 'bandpass', 2300, 0.6, maitre),
      creux: souffle(rose, 'lowpass', 150, 0.9, maitre),
      vent: souffle(rose, 'bandpass', 480, 3.2, maitre),
      feu: souffle(blanc, 'bandpass', 1500, 1.5, maitre),
      /* la pluie : ce qui tombe sur les pavés, tout près, et la rumeur des toits, plus loin */
      paves: souffle(blanc, 'bandpass', 4200, 0.5, maitre),
      toits: souffle(rose, 'bandpass', 950, 0.6, maitre),
      ronron: ro,
      voix: [],
    };
  }
  /* un accord : chaque note est faite de trois sons presque pareils, qui battent lentement. Il arrive en quatre secondes, et le précédent s'en va en six. */
  function jouerAccord(L) {
    if (accord === L) return;
    accord = L;
    const t = ac.currentTime;
    for (const o of v.voix) {
      o.g.gain.cancelScheduledValues(t);
      o.g.gain.setTargetAtTime(0, t, 1.9);
      for (const x of o.s) x.stop(t + 9);
    }
    v.voix = L.map((n, i) => {
      const g = ac.createGain(),
        s = [];
      g.gain.value = 0;
      g.gain.setTargetAtTime((i ? 0.052 : 0.1) / Math.sqrt(L.length / 4), t, 1.5);
      for (const [k, d] of [
        ['triangle', -5],
        ['sine', 0],
        ['triangle', 6],
      ]) {
        const o = ac.createOscillator();
        o.type = k;
        o.frequency.value = la(n);
        o.detune.value = d + (i % 2 ? 2 : -2);
        o.connect(g);
        o.start();
        s.push(o);
      }
      g.connect(v.nap);
      return { g, s };
    });
  }
  function sonner(n, f, dur = 3.4, retard = 0) {
    const t = ac.currentTime + retard,
      g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.2 * f, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0002, t + dur);
    for (const [k, a] of [
      [1, 1],
      [2.001, 0.22],
      [3.01, 0.06],
    ]) {
      const o = ac.createOscillator(),
        h = ac.createGain();
      o.frequency.value = la(n) * k;
      h.gain.value = a;
      o.connect(h).connect(g);
      o.start(t);
      o.stop(t + dur);
    }
    g.connect(v.echo);
    g.connect(v.maitre);
  }
  /* une note du jeu : elle se tait quand un morceau joue */
  const chanter = (...a) => mene || sonner(...a);
  /* les deux gestes de tous les bruits : une hauteur qui glisse, un souffle qui claque. loin : la part qui part dans l'écho */
  function glisser(type, de, a, dur, force, loin = 0.25, retard = 0) {
    const t = ac.currentTime + retard,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(de, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, a), t + dur);
    g.gain.setValueAtTime(force, t);
    g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    sortir(o.connect(g), loin);
    o.start(t);
    o.stop(t + dur);
  }
  function claquer(freq, dur, force, type = 'lowpass', loin = 0.25) {
    const t = ac.currentTime,
      s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = blanc;
    f.type = type;
    f.frequency.value = freq;
    g.gain.setValueAtTime(force, t);
    g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    sortir(s.connect(f).connect(g), loin);
    s.start(t, Math.random() * 5);
    s.stop(t + dur);
  }
  function sortir(n, loin) {
    const w = ac.createGain();
    w.gain.value = loin;
    n.connect(v.maitre);
    n.connect(w).connect(v.echo);
  }
  const goutte = () => glisser('sine', 620, 1500, 0.16, 0.2, 1);
  function casser() {
    claquer(3200, 0.22, 0.3, 'highpass', 0.9);
    for (const n of [98, 103, 106]) sonner(n, 0.35, 0.9);
  }
  /* ce que le moteur dit entendre : un nom, une force, une matière */
  const BRUITS = {
    pas: () => claquer(420, 0.09, 0.3, 'lowpass', 0.4),
    corps() {
      glisser('sine', 95, 45, 0.2, 0.3);
      claquer(500, 0.16, 0.3);
    },
    saut: () => claquer(1200, 0.07, 0.05),
    tissu: () => claquer(2200, 0.16, 0.05, 'highpass'),
    choc(f = 1, mat) {
      if (mat === 'fer') {
        glisser('triangle', 420, 300, 0.4 + f * 0.5, 0.14 * f, 0.8);
        if (f > 0.7) glisser('sine', 70, 38, 0.7, 0.5 * f, 0.8);
      } else glisser('sine', mat === 'pierre' ? 90 : 150, 50, 0.14, 0.3 * f);
      claquer(mat === 'pierre' ? 500 : 900, 0.09, 0.25 * f);
    },
    casse: casser,
    /* une charge qui saute : un coup sourd, l'air qui roule, puis des pierres */
    boum() {
      glisser('sine', 120, 26, 1.5, 0.95, 0.9);
      claquer(420, 1.3, 0.7, 'lowpass', 0.4);
      claquer(1700, 0.3, 0.3);
      claquer(240, 2.2, 0.35, 'lowpass', 0.3);
    },
    feu: () => claquer(1800, 0.4, 0.16),
    plouf() {
      claquer(900, 0.5, 0.22, 'lowpass', 0.5);
      claquer(2600, 0.35, 0.07);
      glisser('sine', 180, 60, 0.22, 0.12);
    },
    /* un pied dans un doigt d'eau */
    flaque(f = 1) {
      claquer(1500, 0.11, 0.075 * f, 'bandpass', 0.35);
      glisser('sine', 520 + 160 * Math.random(), 880, 0.07, 0.022 * f, 0.7);
    },
    /* une baleine respire ; et de loin en loin elle appelle. h : plus haut pour le petit */
    souffle: (f = 0.15) => claquer(1100, 1.2, f, 'bandpass', 0.35),
    chant(h = 1, f = 0.12) {
      glisser('sine', 118 * h, 164 * h, 1.7, f, 0.9);
      glisser('sine', 164 * h, 92 * h, 2.8, f * 0.6, 0.9);
    },
    noue: () => claquer(1500, 0.14, 0.06),
    coupe: () => claquer(2600, 0.08, 0.12),
    /* la mer répond : un souffle très long, qui monte */
    vague() {
      glisser('sine', 55, 82, 6, 0.16, 0.9);
      for (const [n, r] of [
        [69, 1],
        [74, 3.2],
        [78, 5.6],
        [81, 8],
      ])
        chanter(n, 0.3, 5, r);
    },
    eteint: () => claquer(5000, 0.4, 0.1, 'highpass'),
    /* un corail qui se rallume : une petite cloche, chacun la sienne */
    corail(i) {
      const n = [74, 78, 81, 83, 86, 88, 90, 93][(i * 5) % 8];
      sonner(n, 0.1, 2.6);
      sonner(n + 12, 0.03, 1.4, 0.04);
    },
    /* la lumière qu'elle donne monte jusqu'au visage de celle qui dort : une note de plus à chaque pas */
    lumiere(i) {
      const n = [62, 66, 69, 74, 78, 81, 86][i];
      sonner(n, 0.16, 5);
      sonner(n + 12, 0.03, 2.4, 0.05);
    },
    /* le rayon part : il file vers le ciel, et un accord s'ouvre derrière lui */
    rayon() {
      glisser('sine', 110, 880, 1.6, 0.12, 0.9);
      for (const [n, r] of [
        [57, 0.6],
        [64, 2],
        [69, 3.4],
        [76, 5],
      ])
        sonner(n, 0.12, 6, r);
    },
    /* la mer arrive : un grondement, de très loin et de très bas */
    maree() {
      glisser('sine', 34, 62, 9, 0.24, 0.9);
      claquer(260, 9, 0.4, 'lowpass', 0.8);
    },
    clac: () => glisser('square', 900, 500, 0.03, 0.035),
    /* la fusée est à plus d'un kilomètre : on la voit d'abord, le coup n'arrive que quatre secondes après, sourd */
    fusee() {
      chanter(74, 0.45, 5, 0.2);
      glisser('sine', 78, 38, 1.6, 0.34, 1, 3.9);
      glisser('triangle', 120, 46, 0.5, 0.06, 1, 3.9);
    },
  };
  const entendre = ([n, ...a]) => ac && !muet && BRUITS[n]?.(...a);

  /* règle toutes les sources à la fois. h : une horloge, pour que rien ne reste fixe */
  function regler(N, h, marche) {
    const c = ac.currentTime,
      vers = (g, x) => g.gain.setTargetAtTime(x, c, 0.12),
      houle = 0.55 + 0.45 * Math.sin(h * 0.62) * Math.sin(h * 0.21 + 1);
    v.porte.gain.setTargetAtTime(marche && !muet ? 1 : 0, c, 0.25);
    vers(v.vague.g, N.mer * 0.56 * (0.45 + 0.55 * houle));
    vers(v.ecume.g, N.mer * 0.036 * houle ** 2);
    vers(v.paves.g, (N.pluie || 0) * 0.03 * (0.85 + 0.15 * Math.sin(h * 0.9)));
    vers(v.toits.g, (N.pluie || 0) * 0.5 * (0.8 + 0.2 * Math.sin(h * 0.37)));
    vers(v.creux.g, N.creux * 1.5 * (0.75 + 0.25 * Math.sin(h * 0.4)));
    vers(v.vent.g, N.vent * 2 * (0.7 + 0.3 * Math.sin(h * 0.31) * Math.sin(h * 0.83)));
    v.vent.f.frequency.setTargetAtTime(430 + 150 * Math.sin(h * 0.27) + 60 * Math.sin(h * 0.71), c, 0.3);
    vers(v.feu.g, N.feu * 0.16 * (0.4 + 1.2 * Math.max(0, Math.sin(h * 13.1) * Math.sin(h * 7.7) * Math.sin(h * 3.3))));
    vers(v.ronron, N.lampe * 0.1);
    v.nap.gain.setTargetAtTime(mene ? 0 : N.nappe, c, 1.2);
    v.fil.frequency.setTargetAtTime(620 + 420 * Math.sin(h * 0.09) ** 2, c, 0.5);
  }
  /* le film, à chaque image. t : son temps ; marche : il avance */
  function film(t, marche) {
    if (!ac) return;
    mene = !!musique?.suivre(musiqueDuFilm(t), marche);
    regler(niveauxDuFilm(t), t, marche);
    /* ce qui sonne : tout ce qu'on a franchi depuis l'image d'avant. Après un saut dans le film, seulement l'accord en cours. */
    const saut = t < dernier || t - dernier > 0.6,
      franchi = q => !saut && q > dernier && q <= t,
      { accords, notes, gouttes } = partition();
    if (marche) {
      jouerAccord((accords.findLast(q => q[0] <= t) || accords[0])[1]);
      for (const [q, n, f] of notes) if (franchi(q)) chanter(n, f);
      for (const [q] of gouttes) if (franchi(q)) goutte();
      if (franchi(TABLEAUX.find(p => p.cle === 'lampe').debut + CASSE)) casser();
    }
    dernier = t;
  }
  /* le jeu, à chaque image. N : le lieu où elle est ; h : l'heure qu'il est ; choix : un autre morceau que celui du lieu, ou null pour aucun */
  function jeu(N, h, marche, choix) {
    if (!ac) return;
    dernier = -1;
    mene = !!musique?.suivre(choix === undefined ? musiqueDuLieu(N) : [choix], marche);
    N.entendre?.(musique?.endroit() ?? null);
    const [moments, niveaux] = PARTITIONS[N.m.sc.nom] || [PARTOUT, niveauxPartout];
    regler({ ...niveaux(N), pluie: N.m.pluie }, h, marche);
    if (marche) {
      const L = moments.find(q => q[0](N))[1];
      /* chaque moment nouveau commence par une note seule */
      if (accord && accord !== L) chanter(L.at(-1) + 12, 0.35);
      jouerAccord(L);
      for (const b of N.bruits) entendre(b);
    }
    N.bruits.length = 0;
  }
  /* la page qu'on ne regarde plus se tait tout de suite */
  function dormir(oui) {
    if (!ac) return;
    if (oui) {
      musique?.suspendre();
      ac.suspend();
    } else ac.resume();
  }
  return {
    demarrer,
    dormir,
    film,
    jeu,
    get muet() {
      return muet;
    },
    set muet(x) {
      muet = x;
    },
  };
})();
