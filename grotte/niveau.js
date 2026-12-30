/* ═════════════ SOUS LA VILLE ═════════════
   La dalle du quai cède sous elle. Elle tombe avec les pavés dans l'eau d'une grotte, et sa lanterne se noie : il ne reste que le trou, là-haut, la pluie qui y passe, et le fanal du quai, qui a basculé et pend dans le vide, encore allumé.
     le lac éteint ; la rive est à droite ; des corniches montent en lacet jusqu'au fanal, qui rend le feu
     avec la flamme, la galerie : l'eau d'ici est si vieille que la lumière la lève. Une goutte dévie, et suit la lanterne
     une fosse pleine d'eau barre le chemin ; elle allume la lampe du câble, qui roule au-dessus : toute l'eau monte autour d'elle, et on passe dessous
   Rien ne presse et rien ne bloque : on ressort toujours de l'eau du côté de la rive. */
import { borne } from '../film/dessin.js';
import { enX, enY } from '../monde/plan.js';
import { lieu } from '../monde/niveau.js';
import { QUAI, X, Y } from '../quartier/plan.js';
import { Decor } from './decor.js';
import {
  CABLE,
  CORNICHES,
  EAU,
  EPAIS,
  FANAL,
  FOND,
  FOSSE,
  GAUCHE,
  GOUTTES,
  GOUTTIERE,
  LARGE,
  TROU,
  VOUTE,
  corniche,
  surLeCable,
} from './plan.js';

const DX = 80 - enX(X + LARGE[0]), // le moteur compte depuis le bord du monde
  px = u => enX(X + u) + DX,
  py = v => enY(-(Y + v)),
  points = p => p.map((v, k) => (k % 2 ? py(v) : px(v)));
const POTENCE = [9.6, -41], // du pied du fanal au bout de son bras, quand il est droit
  PENCHE = 3.2, // là où le mât bute contre la roche
  /* ce que la lanterne porte d'eau : deux gouttes */
  PORTE = 26,
  PESE = 330 / 56; // comme il tombe : la pesanteur, sur sa longueur

/* x : où elle est sur le quai, quand la dalle cède ; ou depart : 'eau', 'corniche' ou 'galerie', quand on commence plus loin */
export function Grotte({ x = 46.9, sens = 1, depart = null } = {}) {
  const debut = { eau: [47.2, EAU - 0.4], corniche: [53, -0.3], galerie: [54.4, -7.4] }[depart] || [
      borne(x, TROU[0] + 0.35, 47.6),
      QUAI,
    ],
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
        [px(FOSSE.de), py(FOSSE.y), px(FOSSE.a), py(FOSSE.fond), 1],
      ],
      porte: PORTE,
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
        [px(CABLE.depart), py(surLeCable(CABLE.depart) - CABLE.pend)],
      ],
    },
    N = lieu(sc, px(debut[0]), py(debut[1]) - 0.3),
    { m, P } = N,
    [feu, lampe] = m.torches,
    pied = [feu.x - 9.2, feu.y + 30],
    /* t : depuis que la dalle cède ; penche : de combien le fanal a basculé */
    e = (N.e = { t: 0, casse: 0, tombee: 0, fin: 0, carte: 0, penche: 0, vite: 0, pied });
  Object.assign(lampe, { feu: 0, porte: CABLE.porte });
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

  /* la lampe du câble : allumée, elle quitte le mât, roule, et s'arrête au plus bas */
  const roule = { x: CABLE.depart, v: 0, t: 0 };
  const rouler = dt => {
    if (lampe.feu) roule.t += dt;
    if (roule.t < 0.5) return;
    const pente = (surLeCable(roule.x + 0.05) - surLeCable(roule.x - 0.05)) / 0.1;
    roule.v += (-14 * pente - 1.3 * roule.v) * dt;
    roule.x += roule.v * dt;
    lampe.x = px(roule.x);
    lampe.y = py(surLeCable(roule.x) - CABLE.pend);
  };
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
    if (toutesLes(1.6, dt)) m.verse(px(GOUTTES[0]), py(GOUTTES[1]), 0, 0, 11);
    rouler(dt);
    const lac = m.eau.nappe(px(44), py(EAU - 2));
    if (lac && lac.haut < py(EAU) - 2) m.vider(px(36), px(53.6), 0.002);
    if (!P.lampe && P.mode === 'releve') P.prendreLampe();
    /* au bout de la galerie, avec la flamme : on recule, et on voit la ville, et tout ce qu'elle a dessous */
    if (e.fin || (P.x > px(73) && l.feu && P.sol)) {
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
