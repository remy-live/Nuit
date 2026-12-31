/* ═════════════ SOUS LA VILLE ═════════════
   La dalle du quai cède sous elle. Elle tombe avec les pavés dans l'eau d'une grotte, et sa lanterne se noie : il ne reste que le trou, là-haut, la pluie qui y passe, et le fanal du quai, qui a basculé et pend dans le vide, encore allumé.
     le lac éteint ; la rive est à droite ; des corniches montent en lacet jusqu'au fanal, qui rend le feu
     avec la flamme, la galerie. Un creux noyé barre le chemin : une lampe allumée au-dessus d'une vasque en tire toute l'eau, et elle passe à pied sec. À la nage, elle perd sa flamme
     l'eau monte : elle allume la lampe d'un puits ; l'eau y grimpe, et lui apporte un plateau
     l'eau se balance : une lanterne pend au bout d'une corde. Elle la pousse, ou s'y pend ; l'eau va et vient avec elle, et passe le mur
     le grand puits : de niche en niche, elle appelle l'eau, et l'eau la porte jusque sous la rue. Là-haut, une trappe, fermée. Quelqu'un l'ouvre (rempart/)
   Rien ne presse et rien ne bloque : on ressort toujours de l'eau du côté de la rive. */
import { borne, entre } from '../film/dessin.js';
import { K, enX, enY } from '../monde/plan.js';
import { lieu } from '../monde/niveau.js';
import { QUAI, X, Y } from '../quartier/plan.js';
import { Rempart } from '../rempart/niveau.js';
import { Decor } from './decor.js';
import { Montee } from './montee.js';
import {
  BALANCE,
  BLOC,
  CORDE,
  CORNICHES,
  EAU,
  EPAIS,
  FANAL,
  FOND,
  GAUCHE,
  GOUTTIERE,
  GRAND,
  GRILLE,
  HERSE,
  LARGE,
  NOYE,
  PASSERELLE,
  PONTON,
  PUITS,
  PLATEAU,
  PLATEAU_HAUT,
  RESERVE,
  TROU,
  VEILLEUSE,
  VOUTE,
  corniche,
  lampeDeNiche,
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

const plancher = ({ de, a, y, e }) => ({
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
  const debut = {
      eau: [47.2, EAU - 0.4],
      corniche: [53, -0.3],
      galerie: [54.4, -7.4],
      puits: [72, -8],
      corde: [79.6, -7.05],
      grand: [92.6, -7.05],
    }[depart] || [borne(x, TROU[0] + 0.35, 47.6), QUAI],
    sc = {
      nom: 'Sous la ville',
      L: px(LARGE[1]),
      haut: py(QUAI + 9),
      bas: py(FOND),
      allure: 1,
      gardeLampe: 1,
      lampe: [px(debut[0]), py(debut[1]) - 6],
      rocs: [
        [...GAUCHE, LARGE[1], GRAND.trappe.y, LARGE[1], FOND, LARGE[0], FOND, LARGE[0], QUAI],
        VOUTE,
        BLOC,
        ...CORNICHES.map(corniche),
      ].map(points),
      eaux: [
        [px(36), py(EAU), px(53.6), py(-12.7), 1],
        [px(NOYE.vasque.de - 0.1), py(NOYE.eau), px(NOYE.creux.a + 0.1), py(NOYE.fond - 0.1), 1],
        [px(BALANCE.de - 0.1), py(BALANCE.y), px(BALANCE.a), py(BALANCE.fond), 1],
        [px(RESERVE.de - 0.1), py(PUITS.eau), px(PUITS.a), py(PUITS.fond - 0.1), 1],
        [px(GRAND.de - 0.1), py(GRAND.eau), px(GRAND.a + 0.1), py(GRAND.fond - 0.1), 1],
        [px(GRAND.lac.de - 0.1), py(GRAND.eau), px(GRAND.lac.a + 0.1), py(GRAND.lac.fond - 0.1), 1],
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
        [px(NOYE.lampe[0]), py(NOYE.lampe[1])],
        [px(PUITS.lampe[0]), py(PUITS.lampe[1])],
        ...[...GRAND.niches.map(q => lampeDeNiche(q)), VEILLEUSE].map(([x, y]) => [px(x), py(y)]),
      ],
      echelles: [
        { x: px(NOYE.creux.de) + 6, y0: py(NOYE.creux.bord), y1: py(NOYE.creux.sol), s: -1 },
        { x: px(PUITS.de) + 6, y0: py(PUITS.bord), y1: py(PUITS.fond + 1), s: -1 },
      ],
      objets: [
        /* à claire-voie : la lumière passe entre leurs barreaux, et l'eau la voit */
        { ...plancher(PASSERELLE), clair: 1 },
        { ...plancher(GRILLE), mat: 'fer', clair: 1 },
        plancher(PONTON),
        { k: 'caisse', x: px(PLATEAU.x), y: py(PUITS.eau), w: PLATEAU.l * K, h: PLATEAU.h * K, d: 0.26, mu: 0.6, rails: 1 },
        { k: 'crochet', x: px(CORDE.x), y: py(CORDE.bas), w: 7, h: 13, d: 1.8, mat: 'fer', anneaux: [[0, -7]] },
        {
          ...{ k: 'caisse', x: px(PLATEAU_HAUT.x), y: py(GRAND.eau - 0.1), w: PLATEAU_HAUT.l * K, h: PLATEAU_HAUT.h * K },
          ...{ d: 0.26, mu: 0.6, rails: 1 },
        },
        { ...plancher(GRAND.trappe), trappe: 1 },
      ],
      cordes: [
        {
          pts: [
            [px(CORDE.x), py(CORDE.haut)],
            [px(CORDE.x), py(CORDE.bas) - 7],
          ],
          de: [px(CORDE.x), py(CORDE.haut)],
          a: { o: 4, u: 0, v: -7 },
        },
      ],
      roues: [{ x: px(BALANCE.roue.x), y: py(BALANCE.roue.y), r: BALANCE.roue.r * K, n: 10, porte: 0, tire: BALANCE.roue.tire }],
      vantaux: [
        { x: px(HERSE.x), y0: py(HERSE.haut), y1: py(HERSE.bas), barreaux: 1 },
        { x: px(GRAND.porte.x), y0: py(GRAND.porte.haut), y1: py(GRAND.bord), battant: 1 },
      ],
    },
    N = lieu(sc, px(debut[0]), py(debut[1]) - 0.3),
    { m, P } = N,
    [feu, lampeDuCreux, lampeDuPuits, ...reste] = m.torches,
    lampesDesNiches = reste.slice(0, GRAND.niches.length),
    veilleuse = reste.at(-1),
    pendue = m.corps.find(b => b.k === 'crochet'),
    lampe = { x: pendue.x, y: pendue.y, feu: 0, b: pendue, u: 0, v: 0, R: 130 },
    pied = [feu.x - 9.2, feu.y + 30],
    porte = m.vantaux[1],
    /* t : depuis que la dalle cède ; penche : de combien le fanal a basculé */
    e = (N.e = {
      t: 0,
      casse: 0,
      tombee: 0,
      fin: 0,
      carte: 0,
      penche: 0,
      vite: 0,
      pied,
      attend: 0,
      vient: 0,
      noir: 0,
      lueur: 1,
    });
  m.torches.push(lampe);
  /* commencer plus loin, c'est avoir allumé ce qu'il y a avant */
  const passe = ['puits', 'corde', 'grand'].indexOf(depart);
  Object.assign(lampeDuCreux, { feu: passe >= 0 ? 1 : 0, R: NOYE.porte });
  Object.assign(lampeDuPuits, { feu: passe >= 1 ? 1 : 0, R: PUITS.porte });
  lampe.feu = passe >= 2 ? 1 : 0;
  for (const t of lampesDesNiches) t.feu = 0;
  veilleuse.R = 90; // elle n'éclaire que la galerie, et n'appelle aucune eau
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

  const { lac: reserve } = GRAND,
    milieuDuLac = px((reserve.de + reserve.a) / 2),
    niveauDuLac = () => m.eau.nappe(milieuDuLac, py(reserve.fond + 1))?.haut ?? py(GRAND.eau),
    monter = Montee(m, {
      ...{ g: px(GRAND.de), d: px(GRAND.a), haut: py(QUAI), fond: py(GRAND.fond + 0.3) },
      prendre: q => m.eau.puiser(milieuDuLac, py(reserve.fond + 0.4), q),
      rendre: q => m.eau.verserA(milieuDuLac, py(reserve.fond + 0.4), q, 0),
    });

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
  /* ── LA TRAPPE ── sur le plateau, elle ne peut pas l'atteindre. Quelqu'un marche là-haut, et chaque pas fait tomber l'eau qui dormait dans les pierres : le premier éteint la lampe de la niche, les autres la sienne.
     Il fait noir : la suite se passe au bout de la ville (rempart/), où l'on arrive dans la même obscurité. */
  const milieuDuTrou = (GRAND.trappe.de + GRAND.trappe.a) / 2,
    milieu = px(milieuDuTrou),
    derniere = lampesDesNiches.at(-1),
    plateau = m.corps.filter(b => b.rails).at(-1),
    /* [quand, où], et d'où l'eau tombe ; de l'un à l'autre, il approche */
    PAS_LOURDS = [
      [0.35, 104.4],
      [0.95, 103.1],
      [1.55, GRAND.a - 0.75, 2.8],
      [2.15, GRAND.trappe.a - 0.2, GRAND.trappe.y - GRAND.trappe.e - 0.1],
      [2.75, milieuDuTrou, GRAND.trappe.y - GRAND.trappe.e - 0.1],
    ];
  const surLePlateau = () =>
    derniere.feu &&
    P.mode === 'libre' &&
    P.y < py(GRAND.niches.at(-1)[1] - 0.2) &&
    Math.abs(P.y - (plateau.y - plateau.h / 2)) < 3 &&
    Math.abs(P.x - plateau.x) < plateau.w / 2;
  const appeler = dt => {
    if (!e.vient) {
      e.attend = surLePlateau() ? e.attend + dt : 0;
      if (e.attend > 0.5) e.vient = dt;
      return;
    }
    const avant = e.vient;
    e.vient += dt;
    for (const [k, [quand, u, v]] of PAS_LOURDS.entries()) {
      if (avant < quand && e.vient >= quand) {
        m.sons.push(['choc', 0.16 + 0.07 * k, v > 3 ? 'bois' : 'pierre']);
        m.secousse = Math.max(m.secousse, 0.2);
      }
      /* il en tombe un moment ; et tant qu'il marche sur les planches, il en tombe entre elles */
      const flamme = k < PAS_LOURDS.length - 1 ? derniere : m.lampe,
        dure = flamme.feu && k > 1 ? 4 : 0.45;
      if (!v || e.vient < quand || e.vient > quand + dure) continue;
      /* des planches, elle goutte sur toute la largeur du trou ; de la voûte, juste sous son pied */
      const [large, gouttes] = v > 3 ? [0.74, 3] : [0.2, 2];
      for (let i = 0; i < gouttes; i++)
        m.verse(px((v > 3 ? milieuDuTrou : u) + (Math.random() * 2 - 1) * large), py(v), 0, 0, 0.9);
    }
    /* plus une flamme : le temps que l'œil s'y fasse, et on est de l'autre côté */
    e.lueur += (derniere.feu - e.lueur) * 0.15;
    e.noir = m.lampe.feu || derniere.feu ? 0 : e.noir + dt;
    if (e.noir > 0.7) N.passe = () => Rempart({ suite: { t: m.t, x: N.ou().x } });
  };
  const toutesLes = (s, dt) => Math.floor(e.t / s) !== Math.floor((e.t - dt) / s);
  N.vivre = dt => {
    const l = m.lampe;
    e.t += dt;
    if (!e.casse && e.t > 0.12) casser();
    if (e.casse) basculer(dt);
    sc.decor.paver();
    if (e.tombee || P.im > 0.3) e.tombee += dt;
    /* il pleut dans le trou, et sur la rue quand elle est tout près ; la citerne fuit, goutte à goutte ; le trop-plein s'en va par le fond, on ne sait où */
    m.pluie = 0.5;
    m.averse = [px(47.2) - 130, px(47.2) + 130, py(QUAI + 8)];
    if (P.x > px(GRAND.de)) m.averse = [P.x - 420, P.x + 420, py(QUAI + 9)];
    if (toutesLes(0.9, dt)) m.verse(px(GOUTTIERE[0]), py(GOUTTIERE[1]), 0, 0, 2.4);
    /* le bassin se remplit de ce qui lui manque : l'eau sourd de la roche, par le fond. Celle qui a passé le mur s'en va par la grille. */
    const { de, a, y, source, debit, fosse } = BALANCE,
      manque = m.eau.nappes(px(de), px(a), py(y + 1.6)).reduce((v, n) => v + (n.haut - py(y)) * m.eau.DX, 0);
    if (manque > 0) m.eau.verserA(px(source[0]), py(source[1]), Math.min(manque * 0.05, debit), 0);
    m.vider(px(fosse.de) + 2, px(fosse.a) - 2, 0.04);
    /* elle pousse la porte du grand puits, et la porte se referme derrière elle ; quand l'eau est dessus, on ne l'ouvre plus */
    const dx = Math.abs(P.x - porte.x) / K,
      dessus = m.eau.nappe(px(GRAND.de + 0.6), py(GRAND.bord + 0.6)),
      libre = !dessus || dessus.haut > py(GRAND.bord) - 1;
    if (libre && dx < 1.05 && !porte.but) m.sons.push(['choc', 0.3, 'bois']);
    porte.but = libre && dx < (porte.but ? 1.5 : 1.05) ? 1 : dx < 0.5 ? porte.but : 0;
    /* la plus haute lampe allumée du grand puits appelle l'eau du lac */
    monter(lampesDesNiches.reduce((y, t) => (t.feu ? Math.min(y, t.y + GRAND.sous * K) : y), niveauDuLac()));
    const lac = m.eau.nappe(px(44), py(EAU - 2));
    if (lac && lac.haut < py(EAU) - 2) m.vider(px(36), px(53.6), 0.002);
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    appeler(dt);
    P.leve += ((e.vient > 0.4 ? 1 : 0) - P.leve) * 0.06;
  };
  /* tant qu'elle tombe, elle ne peut rien ; quand on marche là-haut, elle vient sous la trappe, et elle écoute */
  const ecouter = () => (Math.abs(P.x - milieu) > 3 && P.mode === 'libre' ? { [P.x < milieu ? 'r' : 'l']: 1 } : 1);
  N.occupe = () => (e.vient ? ecouter() : e.t < 0.12 ? { d: 1 } : e.tombee < 0.5 && e.t < 4);
  N.essai = 1;
  /* où elle est, dans les mesures du quartier (pour les essais) */
  N.ou = () => ({ x: (P.x - DX - enX(0)) / (enX(1) - enX(0)) - X, y: -(P.y - enY(0)) / (enY(1) - enY(0)) - Y });
  /* elle est accroupie sur la fente, telle qu'on vient de la laisser */
  if (!depart) e.t = -0.4;
  N.poser(depart ? 40 : 24);
  return N;
}
