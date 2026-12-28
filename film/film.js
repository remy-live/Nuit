/* ═════════════ LE FILM ═════════════ les tableaux l'un après l'autre. Chacun se fond dans le suivant. */
import { heure } from './ciel.js';
import { T, borne, doux, entre, rect } from './dessin.js';
export const TABLEAUX = [];
const ORDRE = ['approche', 'hublot', 'chambre', 'lampe', 'vide', 'reflux', 'yeux', 'vitre'];
export const noir = a => rect('#050310', -40, -40, T.W + 80, 280, a);
/* la nuit tombe une seule fois, du premier tableau au dernier : 0 le soir, 1 la brune, 2 la nuit. Chaque tableau dit d'où il part et où il arrive. */
export const heureDuFilm = (tableau, t) => {
  const k = entre(...tableau.heure, borne(t / tableau.duree, 0, 1));
  return k < 1 ? heure('soir', 'brune', k) : heure('brune', 'nuit', k - 1);
};
export const Film = {
  /* quand commence chaque tableau, et la durée de l'ensemble */
  monter() {
    TABLEAUX.sort((a, b) => ORDRE.indexOf(a.cle) - ORDRE.indexOf(b.cle));
    let t = 0;
    for (const p of TABLEAUX) {
      p.debut = t;
      t += p.duree - p.fondu;
    }
    Film.duree = t;
  },
  /* qui est à l'image à cet instant : le tableau, son temps à lui, et celui qui arrive avec sa part */
  a(t) {
    let i = TABLEAUX.length - 1;
    while (i > 0 && TABLEAUX[i].debut > t) i--;
    const ici = { i, t: Math.min(t - TABLEAUX[i].debut, TABLEAUX[i].duree) },
      av = TABLEAUX[i - 1];
    /* pendant le fondu, celui d'avant est encore là */
    if (av && t < av.debut + av.duree)
      return { fond: { i: i - 1, t: t - av.debut }, dessus: ici, part: doux(ici.t, 0, av.fondu) };
    return { fond: ici, dessus: null, part: 0 };
  },
  peindreUn({ i, t }, c, W) {
    T.g = c.getContext('2d');
    T.W = W;
    T.nuit = 0;
    const q = c.width / W;
    T.g.setTransform(q, 0, 0, q, 0, 0);
    T.g.globalAlpha = 1;
    T.g.globalCompositeOperation = 'source-over';
    TABLEAUX[i].dessine(t);
  },
  peindre(t, c, W) {
    const { fond, dessus, part } = Film.a(t);
    if (part < 1) Film.peindreUn(fond, c, W);
    if (!dessus || part <= 0) return;
    const d = (Film.calque ??= document.createElement('canvas'));
    if (d.width !== c.width || d.height !== c.height) {
      d.width = c.width;
      d.height = c.height;
    }
    Film.peindreUn(dessus, d, W);
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = part;
    g.drawImage(d, 0, 0);
    g.globalAlpha = 1;
  },
};
