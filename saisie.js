/* ═════════════ SAISIR ═════════════ le même geste pour tout ce qu'elle prend en gros plan : on voit son bras droit de ses yeux.
   Tout est en volume, en centimètres, et vu en perspective : ce qui vient vers nous grandit, ce qui passe derrière se cache. Rien n'est rangé à la main.
   Repère : (0, 0, 0) là où porte son regard, x à droite, y en haut, z vers elle ; ses yeux sont en (0, 0, oeil).

   Un geste, toujours dans cet ordre : sa main part d'elle et s'ouvre ; elle arrive par le côté, les doigts derrière, le pouce devant ; elle se ferme jusqu'au contact ; dès lors la chose la suit, et elle suit la chose. */
import { T, borne, doux, entre } from './film/dessin.js';

/* ── ses prises ── ou : là où passe ce qu'elle tient, dans le repère de sa main · entre : par où ça entre dans sa main quand elle avance
   poignee : une barre, dans le creux des doigts · tissu : une étoffe, entre le pouce et les doigts · boite : posée dans sa main, qui la montre */
const PRISES = {
  poignee: { ou: [0.2, 6.5, 3.1], entre: [0, 13, 5], serre: [92, 104, 72], pouce: { d: [0.5, 0.55, 0.68], serre: [44, 58, 46] } },
  boite: { ou: BOITE },
  tissu: { ou: [0.6, 10.6, 2.1], entre: [0, 12, 6], serre: [46, 40, 26], pouce: { d: [0.02, 0.86, 0.5], serre: [26, 22, 16] } },
};
const BRAS = 27,
  AVANT = 25; // de l'épaule au coude, du coude au poignet
/* son épaule droite, sous ses yeux et un peu de côté */
const EPAULE = oeil => [17, -21, oeil - 4];

/* ── sa main ── o : 0 au repos, 1 grande ouverte ; s : 1, refermée jusqu'au contact */
const doigts = (o, s, prise) => ({
  s,
  manche: 0,
  doigts: [5, 1.5, -2.5, -7].map((e, i) => [
    [entre(26, 6, o) + i * 2, entre(30, 9, o) + i * 2, entre(18, 6, o)],
    prise.serre,
    e * (1 + 0.5 * o),
  ]),
  pouce: {
    d: v3.l(v3.l([0.5, 0.72, 0.46], [0.5, 0.55, 0.68], o), prise.pouce.d, s),
    n: [-0.86, 0.14, -0.24],
    ouvert: [entre(4, -20, o), entre(10, 0, o), 6],
    serre: prise.pouce.serre,
  },
});

/* son coude : à bonne distance de l'épaule et du poignet, et plutôt vers le bas et dehors */
function coude(E, P) {
  const d = v3.s(P, E),
    l = Math.min(Math.hypot(...d), BRAS + AVANT - 0.01),
    u = v3.n(d),
    a = (BRAS * BRAS - AVANT * AVANT + l * l) / (2 * l),
    bas = [0.55, -0.83, 0],
    w = v3.n(v3.s(bas, v3.m(u, v3.d(bas, u))));
  return v3.a(E, v3.a(v3.m(u, a), v3.m(w, Math.sqrt(Math.max(0, BRAS * BRAS - a * a)))));
}

/* ── le geste ── où en est sa main à l'instant t.
   cible(t) : { ou, vers, pouce }, là où se tient la chose, où vont ses doigts, où va son pouce · vient : [départ, contact] · lache : l'instant où elle rouvre la main, si elle la rouvre */
const FERME = [-0.09, 0.13], // elle commence à se fermer juste avant de toucher
  LOIN = { ou: [21, -33, 30], vers: [-0.35, 0.72, -0.6], pouce: [-0.7, 0.5, 0.5] }; // sa main au repos, près d'elle, hors de vue
export function saisie(t, { prise, cible, vient: [part, touche], lache = 1e9 }) {
  const q = cible(t),
    p = PRISES[prise],
    R = repere(q.vers, q.pouce);
  /* elle est en chemin : elle part vite, et ralentit en approchant ; les derniers centimètres se font dans le sens de ses doigts */
  const chemin = (u, tourne) => {
    const recul = v3.s(q.ou, M3.v(R, p.entre)),
      C = v3.a(LOIN.ou, [-3, 17, -22]),
      w = 1 - u;
    return {
      ou: [0, 1, 2].map(i => w * w * w * LOIN.ou[i] + 3 * w * w * u * C[i] + 3 * w * u * u * recul[i] + u * u * u * q.ou[i]),
      vers: v3.l(LOIN.vers, q.vers, tourne),
      pouce: v3.l(LOIN.pouce, q.pouce, tourne),
    };
  };
  const ferme = doux(t, touche + FERME[0], touche + FERME[1]);
  if (t < touche) {
    const k = borne((t - part) / (touche - part), 0, 1),
      u = 1 - (1 - k * k * (3 - 2 * k)) ** 1.2;
    return { prise, ...chemin(u, doux(u, 0.1, 0.66)), ouverte: doux(u, 0.2, 0.72), serre: ferme };
  }
  if (t < lache) return { prise, ...q, ouverte: 1, serre: ferme };
  const u = doux(t, lache + 0.1, lache + 1) ** 1.3;
  return {
    prise,
    ...chemin(1 - u, 1 - doux(u, 0.3, 0.9)),
    ouverte: 1 - doux(t, lache + 0.35, lache + 0.9),
    serre: 1 - doux(t, lache, lache + 0.2),
  };
}
const repere = (vers, pouce) => {
  const Y = v3.n(vers),
    Z = v3.n(v3.x(pouce, Y));
  return M3.col(v3.x(Y, Z), Y, Z);
};

/* ── son bras droit, et les choses autour ── peints d'un coup.
   vue : { x, y : où est (0, 0, 0) dans l'image · s : points par centimètre · oeil } · main : ce que rend saisie()
   cire : elle a mis son ciré · teinte : la lumière du lieu sur sa peau et sa manche · tons : ceux des choses qui n'ont pas une matière connue
   tenu : { g, o, deco }, ce qui est déjà dans sa main et comment elle le tient, dans son repère
   choses : en volume, là où elles sont ; celles qui ont touche : 1 arrêtent ses doigts ; celles en matière 'vide' ne se voient pas, elles cachent ce qui est derrière */
export function sonBras(vue, { prise, ou, vers, pouce, ouverte, serre }, { tenu, choses = [], cire, ...lumiere }) {
  const R = repere(vers, pouce),
    Y = [R[1], R[4], R[7]],
    poignet = v3.s(ou, M3.v(R, PRISES[prise].ou)),
    E = EPAULE(vue.oeil),
    C = coude(E, poignet),
    bras = v3.n(v3.s(C, poignet)),
    /* un point de sa main ; sous le poignet, la peau suit le bras, et s'amincit dans la manche */
    pose = ([x, y, z]) => {
      const dans = Math.max(0, -y),
        q = Math.max(0.5, 1 - 0.3 * dans);
      return v3.a(poignet, v3.a(M3.v(R, [x * q, y + dans, z * q]), v3.m(bras, dans)));
    },
    /* la manchette suit à moitié la main, à moitié l'avant-bras */
    cou = v3.n(v3.a(v3.m(Y, -1), bras)),
    le = k => v3.a(v3.a(poignet, v3.m(cou, 3)), v3.m(bras, k)),
    poser = F => ({ ...F, P: F.P.map(pose) }),
    contre = tenu ? tenu.o : serre > 0 ? choses.filter(F => F.touche).map(F => ({ sdf: p => F.sdf(pose(p)) })) : [],
    main = mainPosee(tenu ? { ...tenu.g, manche: 0 } : doigts(ouverte, serre, PRISES[prise]), contre).L,
    o = { n: 8, ey: 0.9 };
  const manche = [
    tuyau(
      cire ? 'cire' : 'chemise',
      [le(0), le(3.4), le(4.8), le(8), le(9.4), le(14), v3.a(C, v3.m(bras, -2.5)), C, v3.l(C, E, 0.12), v3.l(C, E, 0.6)],
      [3.5, 3.85, 3.6, 4, 3.75, 4, 4.5, 4.6, 4.5, 4.6],
      { ...o, id: 30 },
    ),
    tuyau(cire ? 'cire' : 'revers', [le(-1.6), le(-1.3), le(1.2), le(1.5)], [3.5, 3.95, 4.05, 3.6], { ...o, id: 31 }),
    tuyau('creux', [le(-1.7), le(-1.5)], [3.3, 3.3], { ...o, id: 32, dur: 1 }),
  ];
  peindre([...[...main, ...(tenu ? [...tenu.o, ...tenu.deco] : [])].map(poser), ...manche, ...choses], vue, lumiere);
}
/* une étoffe tendue dans le plan z, faite de plusieurs contours [x, y, x, y…] : elle est peinte ailleurs ; ici, elle cache et elle résiste */
export function etoffe(contours, z) {
  const F = { mat: 'vide', id: 40, touche: 1, P: [], T: [] };
  for (const L of contours) {
    const n = L.length / 2,
      o = F.P.length;
    let [mx, my] = [0, 0];
    for (let i = 0; i < n; i++) {
      F.P.push([L[i * 2], L[i * 2 + 1], z]);
      mx += L[i * 2] / n;
      my += L[i * 2 + 1] / n;
      F.T.push([o + n, o + i, o + ((i + 1) % n)]);
    }
    F.P.push([mx, my, z]);
  }
  F.sdf = p => Math.max(Math.abs(p[2] - z) - 0.3, Math.min(...contours.map(L => auBord(L, p))));
  return F;
}
/* à quelle distance du bord : négatif dedans */
function auBord(L, [x, y]) {
  let [d, dedans] = [1e9, 1];
  for (let i = 0, j = L.length - 2; i < L.length; j = i, i += 2) {
    const [ex, ey, wx, wy] = [L[j] - L[i], L[j + 1] - L[i + 1], x - L[i], y - L[i + 1]],
      k = borne((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1);
    d = Math.min(d, Math.hypot(wx - ex * k, wy - ey * k));
    if (L[i + 1] > y !== L[j + 1] > y && x < ((L[j] - L[i]) * (y - L[i + 1])) / (L[j + 1] - L[i + 1]) + L[i]) dedans = -dedans;
  }
  return d * dedans;
}
/* ce qui est à z de son regard paraît plus grand, d'autant */
export const loupe = (oeil, z) => oeil / Math.max(6, oeil - z);

/* des formes en volume, vues de ses yeux, posées dans l'image */
function peindre(formes, { x, y, s, oeil }, { teinte = c => c, tons, soleil = [-0.5, 0.62, 0.6] }) {
  const L = formes.map(F => ({
    ...F,
    P: F.P.map(([a, b, c]) => [a * loupe(oeil, c), b * loupe(oeil, c), c]),
  }));
  /* seulement le morceau d'image où il y a quelque chose */
  let [x0, x1, y0, y1] = [1e9, -1e9, 1e9, -1e9];
  for (const F of L)
    if (F.mat !== 'vide')
      for (const [a, b] of F.P) {
        x0 = Math.min(x0, x + a * s);
        x1 = Math.max(x1, x + a * s);
        y0 = Math.min(y0, y - b * s);
        y1 = Math.max(y1, y - b * s);
      }
  /* par carreaux : la carte graphique ne refait pas ses toiles à chaque image */
  const C = 50;
  x0 = borne(Math.floor((x0 - 2) / C) * C, 0, T.W);
  x1 = borne(Math.ceil((x1 + 2) / C) * C, 0, T.W);
  y0 = borne(Math.floor((y0 - 2) / C) * C, 0, 200);
  y1 = borne(Math.ceil((y1 + 2) / C) * C, 0, 200);
  const [w, h] = [x1 - x0, y1 - y0];
  if (w < 2 || h < 2) return;
  const M = T.g.getTransform(),
    img = Aplat.dessiner(L, {
      R: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      centre: [((x0 + x1) / 2 - x) / s, (y - (y0 + y1) / 2) / s, 0],
      echelle: s,
      w,
      h,
      ss: Math.min(8, Math.hypot(M.a, M.b) * 1.5),
      vide: 'vide',
      tons: { ...Object.fromEntries(MATS.map(m => [m, TONS[m].map(teinte)])), vide: ['#000000', '#000000', '#000000'], ...tons },
      soleil,
      rayon: 50,
      trait: 0.55,
      bord: 0.55,
      seuil: [2, 0.12],
    });
  if (img) T.g.drawImage(img, x0, y0, w, h);
}
