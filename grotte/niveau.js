/* ═════════════ SOUS LA VILLE ═════════════
   La dalle du quai cède sous elle. Elle tombe avec les pavés dans l'eau d'une grotte, et sa lanterne se noie : il ne reste que le trou, là-haut, la pluie qui y passe, et le fanal du quai, qui a basculé et pend dans le vide, encore allumé.
     le lac éteint ; la rive est à droite ; des corniches montent en lacet jusqu'au fanal, qui rend le feu
     avec la flamme, la galerie. L'eau la suit : elle marche sur une passerelle, l'eau marche dessous, passe le mur avec elle, et tourne la roue qui lève la herse ; il faut courir
     l'eau monte : elle allume la lampe d'un puits ; l'eau y grimpe, et lui apporte un plateau
     l'eau se balance : une lanterne pend au bout d'une corde. Elle la pousse, ou s'y pend ; l'eau va et vient avec elle, et passe le mur
   Rien ne presse et rien ne bloque : on ressort toujours de l'eau du côté de la rive. */
import { borne } from '../film/dessin.js';
import { K, enX, enY } from '../monde/plan.js';
import { lieu } from '../monde/niveau.js';
import { QUAI, X, Y } from '../quartier/plan.js';
import { Decor } from './decor.js';
import {
  BALANCE,
  BOUT,
  CORDE,
  CORNICHES,
  EAU,
  EPAIS,
  FANAL,
  FOND,
  GAUCHE,
  GOUTTIERE,
  HERSES,
  LARGE,
  PASSERELLE,
  PONTON,
  PUITS,
  PLATEAU,
  RESERVE,
  SUIT,
  TROU,
  VEILLEUR,
  VOUTE,
  corniche,
} from './plan.js';

const DX = 80 - enX(X + LARGE[0]), // le moteur compte depuis le bord du monde
  px = u => enX(X + u) + DX,
  py = v => enY(-(Y + v)),
  points = p => p.map((v, k) => (k % 2 ? py(v) : px(v)));
const POTENCE = [9.6, -41], // du pied du fanal au bout de son bras, quand il est droit
  PENCHE = 3.2, // là où le mât bute contre la roche
  /* une poussée : ce qu'elle donne d'élan à la lanterne */
  POUSSEE = 46,
  PESE = 330 / 56; // comme il tombe : la pesanteur, sur sa longueur

const MOULINS = [SUIT, BALANCE],
  plancher = ({ de, a, y, e }) => ({
    k: 'planche',
    x: px((de + a) / 2),
    y: py(y - e / 2),
    w: (a - de) * K,
    h: e * K,
    mat: 'bois',
    fixe: 1,
  });

/* x : où elle est sur le quai, quand la dalle cède ; ou depart : 'eau', 'corniche', 'galerie', 'puits' ou 'corde', quand on commence plus loin */
export function Grotte({ x = 46.9, sens = 1, depart = null } = {}) {
  const debut = { eau: [47.2, EAU - 0.4], corniche: [53, -0.3], galerie: [54.4, -7.4], puits: [70.2, -8], corde: [79.6, -7.05] }[
      depart
    ] || [borne(x, TROU[0] + 0.35, 47.6), QUAI],
    sc = {
      nom: 'Sous la ville',
      L: px(LARGE[1]),
      haut: py(QUAI + 9),
      bas: py(FOND),
      allure: 1,
      gardeLampe: 1,
      lampe: [px(debut[0]), py(debut[1]) - 6],
      rocs: [
        [...GAUCHE, LARGE[1], FOND, LARGE[0], FOND, LARGE[0], QUAI],
        [...VOUTE, LARGE[1], QUAI],
        ...CORNICHES.map(corniche),
      ].map(points),
      eaux: [
        [px(36), py(EAU), px(53.6), py(-12.7), 1],
        ...MOULINS.map(q => [px(q.de - 0.1), py(q.y), px(q.a), py(q.fond), 1]),
        [px(RESERVE.de - 0.1), py(PUITS.eau), px(PUITS.a), py(PUITS.fond - 0.1), 1],
      ],
      murs: [
        {
          x0: px(TROU[0]),
          y0: py(QUAI),
          x1: px(TROU[1]),
          y1: py(QUAI - EPAIS),
          rangs: 1,
          cols: 4,
          mat: 'pierre',
          scelle: 1,
          joint: 1e4,
        },
      ],
      /* ce qui tombe à côté du trou part dans les caniveaux */
      recoltes: [
        [0, px(TROU[0]), 0],
        [px(TROU[1]), px(LARGE[1]), 0],
      ],
      torches: [
        [px(FANAL.x), py(FANAL.y) - 30],
        [px(VEILLEUR.x), py(VEILLEUR.y) - 30],
        [px(PUITS.lampe[0]), py(PUITS.lampe[1])],
      ],
      echelles: [{ x: px(PUITS.de) + 6, y0: py(PUITS.bord), y1: py(PUITS.fond + 1), s: -1 }],
      objets: [
        plancher(PASSERELLE),
        plancher(PONTON),
        { k: 'caisse', x: px(PLATEAU.x), y: py(PUITS.eau), w: PLATEAU.l * K, h: PLATEAU.h * K, d: 0.26, mu: 0.6, rails: 1 },
        { k: 'crochet', x: px(CORDE.x), y: py(CORDE.bas), w: 7, h: 13, d: 1.8, mat: 'fer', anneaux: [[0, -7]] },
      ],
      cordes: [
        {
          pts: [
            [px(CORDE.x), py(CORDE.haut)],
            [px(CORDE.x), py(CORDE.bas) - 7],
          ],
          de: [px(CORDE.x), py(CORDE.haut)],
          a: { o: 3, u: 0, v: -7 },
        },
      ],
      roues: MOULINS.map(({ roue: q }, porte) => ({ x: px(q.x), y: py(q.y), r: q.r * K, n: 10, porte, tire: q.tire })),
      vantaux: HERSES.map(q => ({ x: px(q.x), y0: py(q.haut), y1: py(q.bas), barreaux: 1 })),
    },
    N = lieu(sc, px(debut[0]), py(debut[1]) - 0.3),
    { m, P } = N,
    [feu, , lampeDuPuits] = m.torches,
    pendue = m.corps.find(b => b.k === 'crochet'),
    lampe = { x: pendue.x, y: pendue.y, feu: 0, b: pendue, u: 0, v: 0, R: 130 },
    pied = [feu.x - 9.2, feu.y + 30],
    /* t : depuis que la dalle cède ; penche : de combien le fanal a basculé */
    e = (N.e = { t: 0, casse: 0, tombee: 0, fin: 0, carte: 0, penche: 0, vite: 0, pied });
  m.torches.push(lampe);
  Object.assign(lampeDuPuits, { feu: 0, R: PUITS.porte });
  /* la passerelle est à claire-voie : la lumière passe entre ses planches, et l'eau la voit */
  m.corps.find(b => b.k === 'planche').clair = 1;
  /* elle passe devant elle, elle ne la cogne pas */
  pendue.menu = 1;
  pendue.F.setFilterData({ groupIndex: 0, categoryBits: 2, maskBits: 0xffff & ~4 });
  P.cire = 1;
  P.f = sens;
  m.vent0 = 0;
  sc.decor = Decor(N, { px, py, DX });
  N.lanterne(1);
  P.prendreLampe();

  /* les pavés partent, tous, et elle avec */
  const casser = () => {
    e.casse = 1;
    for (const [i, b] of [...m.murs[0].blocs].entries()) {
      m.desceller(b, (i - 1.5) * 9, 40 + 12 * (i % 2));
      /* ils tombent avec elle, pas sur elle */
      b.menu = 1;
      b.F.setFilterData({ groupIndex: 0, categoryBits: 2, maskBits: 0xffff & ~4 });
    }
    m.secousse = 0.9;
    m.sons.push('casse', ['choc', 1, 'pierre']);
    e.vite = 1.1;
  };
  /* le fanal tourne autour de son pied, comme tout ce qui bascule ; sa lanterne pend au bout du bras */
  const basculer = dt => {
    e.vite += (PESE * Math.sin(Math.max(0.12, e.penche)) - 0.9 * e.vite) * dt;
    e.penche += e.vite * dt;
    if (e.penche > PENCHE) {
      e.penche = PENCHE;
      if (e.vite > 0.4) m.sons.push(['choc', Math.min(0.6, e.vite * 0.2), 'fer']);
      e.vite *= -0.32;
    }
    placer();
  };
  const placer = () => {
    const [c, s] = [Math.cos(e.penche), Math.sin(e.penche)],
      [u, v] = POTENCE;
    e.bras = [pied[0] + u * c + v * s, pied[1] - u * s + v * c];
    feu.x = e.bras[0];
    feu.y = e.bras[1] + 11;
  };
  placer();
  if (depart) {
    casser();
    for (const b of m.corps.filter(b => b.k === 'moellon')) m.retire(b);
    m.sons.length = m.eclats.length = m.secousse = 0;
    Object.assign(e, { t: 9, tombee: 9, penche: PENCHE, vite: 0 });
    placer();
    if (depart === 'eau') N.lanterne(0);
  }

  /* la pousser : elle part comme part ce qui est pendu. Au bon moment, elle va plus loin ; à contretemps, on l'arrête. */
  m.usages.push({
    nom: 'pousser la lanterne',
    get x() {
      return lampe.x;
    },
    get y() {
      return lampe.y;
    },
    r: 27,
    duree: 0.42,
    a: 0.45,
    geste: 'pousse',
    quand: () => lampe.feu && m.lampe.feu,
    fais() {
      m.pousser(pendue, P.f * POUSSEE);
      m.sons.push(['choc', 0.18, 'fer']);
    },
  });
  const toutesLes = (s, dt) => Math.floor(e.t / s) !== Math.floor((e.t - dt) / s);
  N.vivre = dt => {
    const l = m.lampe;
    e.t += dt;
    if (!e.casse && e.t > 0.12) casser();
    if (e.casse) basculer(dt);
    sc.decor.paver();
    if (e.tombee || P.im > 0.3) e.tombee += dt;
    /* il pleut dans le trou ; la citerne fuit, goutte à goutte ; le trop-plein s'en va par le fond, on ne sait où */
    m.pluie = 0.5;
    m.averse = [px(47.2) - 130, px(47.2) + 130, py(QUAI + 8)];
    if (toutesLes(0.9, dt)) m.verse(px(GOUTTIERE[0]), py(GOUTTIERE[1]), 0, 0, 2.4);
    /* les bassins se remplissent de ce qui leur manque : l'eau sourd de la roche, par le fond. Celle qui a passé le mur s'en va par la grille. */
    for (const q of MOULINS) {
      const manque = m.eau.nappes(px(q.de), px(q.a), py(q.y + 1.6)).reduce((v, n) => v + (n.haut - py(q.y)) * m.eau.DX, 0);
      if (manque > 0) m.eau.verserA(px(q.source[0]), py(q.source[1]), Math.min(manque * 0.05, q.debit), 0);
      m.vider(px(q.fosse.de) + 2, px(q.fosse.a) - 2, 0.04);
    }
    const lac = m.eau.nappe(px(44), py(EAU - 2));
    if (lac && lac.haut < py(EAU) - 2) m.vider(px(36), px(53.6), 0.002);
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    /* passé la herse : on recule, et on voit la ville, et tout ce qu'elle a dessous */
    if (e.fin || (P.x > px(BOUT) && P.sol)) {
      e.fin += dt;
      e.carte = e.fin > 0.6 ? 1 : 0;
      if (e.fin > 8.5) N.fini = 1;
    }
  };
  /* tant qu'elle tombe, elle ne peut rien */
  N.occupe = () => (e.fin ? 1 : e.t < 0.12 ? { d: 1 } : e.tombee < 0.5 && e.t < 4);
  N.essai = 1;
  /* où elle est, dans les mesures du quartier (pour les essais) */
  N.ou = () => ({ x: (P.x - DX - enX(0)) / (enX(1) - enX(0)) - X, y: -(P.y - enY(0)) / (enY(1) - enY(0)) - Y });
  /* elle est accroupie sur la fente, telle qu'on vient de la laisser */
  if (!depart) e.t = -0.4;
  N.poser(depart ? 40 : 24);
  return N;
}
