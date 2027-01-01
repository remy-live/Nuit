/* ═════════════ SAISIR ═════════════ le même geste pour tout ce qu'elle prend en gros plan. Sa main, son bras et le chemin qu'ils suivent viennent du moteur (moteur/main.js) ; ici, on les regarde.
   Tout est en volume, en centimètres : (0, 0, 0) là où porte le regard, x à droite, y en haut, z vers nous. Ce qui vient vers nous grandit, ce qui passe derrière se cache : rien n'est rangé à la main. */
import { T, borne } from './film/dessin.js';

const FINESSE = 2e6;
const OEIL = 120; // on regarde d'un peu plus loin que son bras : rien ne gonfle
/* ce qui est à z de là où porte le regard paraît plus grand, d'autant */
export const loupe = z => OEIL / Math.max(30, OEIL - z);

/* une étoffe peinte ailleurs, que ses doigts pincent par le bord, en d : ici, elle cache ce qui est derrière. contours : [à droite, en haut…], depuis d.
   Elle couvre juste ce qui est peint ; on ne dit que sa profondeur. Elle passe entre le pouce et les doigts, à plat ; passé le bord pincé, elle retombe par-dessus ses doigts, et vient vers nous. */
const RETOMBE = 1.2,
  BORD = 0.35;
export function etoffe(contours, { R, d }) {
  const F = { mat: 'vide', id: 40, P: [], T: [] },
    face = loupe(d[2]),
    poser = ([x, y]) => {
      const z = d[2] - (R[1] * x + R[4] * y) / R[7] + RETOMBE * Math.max(0, x - BORD),
        k = face / loupe(z);
      return F.P.push([(d[0] + x) * k, (d[1] + y) * k, z]) - 1;
    },
    milieu = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    /* en petits morceaux là où elle plie ; d'un seul tenant ailleurs */
    couper = (a, b, c, n) => {
      if (!n || Math.max(a[0], b[0], c[0]) < BORD) return F.T.push([poser(a), poser(b), poser(c)]);
      const [p, q, r] = [milieu(a, b), milieu(b, c), milieu(c, a)];
      for (const t of [
        [a, p, r],
        [p, b, q],
        [r, q, c],
        [p, q, r],
      ])
        couper(...t, n - 1);
    };
  for (const L of contours) {
    const P = Array.from({ length: L.length / 2 }, (_, i) => [L[i * 2], L[i * 2 + 1]]),
      c = [0, 1].map(k => P.reduce((s, q) => s + q[k], 0) / P.length);
    P.forEach((q, i) => couper(c, q, P[(i + 1) % P.length], 4));
  }
  return F;
}

/* son bras et les choses autour, peints d'un coup, pour que chacun passe devant ou derrière l'autre comme il faut.
   vue : { x, y : où est (0, 0, 0) dans l'image · s : points par centimètre } · main : ce que rend VraieMain.geste() · choses : en volume, là où elles sont
   gauche : c'est son bras gauche, dans un miroir · jusquAu : 'revers', quand sa manche est peinte ailleurs · cadre : [de, à, de, à], où l'on peint, si ce n'est pas toute l'image
   cire : elle a mis son ciré · teinte : la lumière du lieu sur elle · tons : { matière : [au clair, à l'ombre] }, pour les choses */
export function peindre(
  { x, y, s },
  { main, gauche, jusquAu, choses = [], cire, teinte = c => c, tons = {}, cadre = [0, T.W, 0, 200] },
) {
  const manche = cire ? 'cire' : 'chemise',
    bras = main ? VraieMain.bras(main, { manche, gauche, chair: -0.085 }) : [],
    L = [...(jusquAu === 'revers' ? bras.filter(F => F.mat !== manche) : bras), ...choses].map(F => ({
      ...F,
      P: F.P.map(([a, b, c]) => {
        const k = loupe(c);
        return [a * k, b * k, c];
      }),
    }));
  /* seulement le morceau d'image où il y a quelque chose, par carreaux : la carte graphique ne refait pas ses toiles à chaque image */
  const CARREAU = 50;
  let [x0, x1, y0, y1] = [1e9, -1e9, 1e9, -1e9];
  for (const F of L)
    if (F.mat !== 'vide')
      for (const [a, b] of F.P) {
        x0 = Math.min(x0, x + a * s);
        x1 = Math.max(x1, x + a * s);
        y0 = Math.min(y0, y - b * s);
        y1 = Math.max(y1, y - b * s);
      }
  const carreau = (v, sens, de, a) =>
    borne((sens < 0 ? Math.floor((v - 2) / CARREAU) : Math.ceil((v + 2) / CARREAU)) * CARREAU, de, a);
  x0 = carreau(x0, -1, cadre[0], cadre[1]);
  x1 = carreau(x1, 1, cadre[0], cadre[1]);
  y0 = carreau(y0, -1, cadre[2], cadre[3]);
  y1 = carreau(y1, 1, cadre[2], cadre[3]);
  const [w, h] = [x1 - x0, y1 - y0];
  if (w < 2 || h < 2) return;
  const M = T.g.getTransform(),
    deux = ([clair, ombre]) => [clair, clair, ombre],
    elle = Object.fromEntries(['peau', 'chemise', 'revers', 'cire'].map(m => [m, TONS[m].map(teinte)])),
    img = Aplat.dessiner(L, {
      R: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      centre: [((x0 + x1) / 2 - x) / s, (y - (y0 + y1) / 2) / s, 0],
      echelle: s,
      w,
      h,
      /* aussi fin que l'écran, sans jamais demander plus de points que toute l'image */
      ss: Math.min(Math.hypot(M.a, M.b) * 1.5, Math.sqrt(FINESSE / (w * h))),
      vide: 'vide',
      tons: {
        ...elle,
        creux: deux(['#1d3346', '#152636']),
        vide: deux(['#000000', '#000000']),
        ...Object.fromEntries(Object.entries(tons).map(([m, q]) => [m, deux(q)])),
      },
      soleil: [-0.5, 0.66, 0.56],
      rayon: 46,
      prof: 90,
      trait: 0.5,
      seuil: [2, 0.14],
    });
  if (img) T.g.drawImage(img, x0, y0, w, h);
}
