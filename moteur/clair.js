/* ═════════════ LE CLAIR DE LUNE ═════════════
   La lune éclaire tout, partout pareil : alors rien ne bouge. Mais qu'une ombre tombe sur l'eau, et l'eau la quitte pour la clarté d'à côté.
   sc.clair : { lune:[x, y] (où on la voit : ses rayons partent de là et s'ouvrent), force (de combien de pixels la pleine clarté soulève l'eau, par rapport à l'ombre), montre:[y0, y1] (à l'endroit de la voile, les rayons qu'on voit dans l'air) }
   m.clair.k : ce qu'elle donne, de 0 (un nuage la cache : plus de rayons, plus d'ombre, l'eau est à plat) à 1.
   Ce qui fait de l'ombre : la roche, et les écrans (m.ecrans : { x, y0, y1 }), qui arrêtent la lumière et rien d'autre. Une voile en est un (cables.js).
   L'eau se règle sur la place où elle pourrait monter, pas sur la vague qui passe : sinon elle changerait elle-même ce qui l'éclaire, et tremblerait. */
function Clair(m, sc) {
  m.clair = null;
  if (!sc.clair) return;
  const {
      lune: [X, Y],
      force = 64,
      montre,
    } = sc.clair,
    MAILLE = 6,
    BORD = 7, // la lune n'est pas un point : le bord d'une ombre est doux
    NIVEAUX = 6,
    roche = new Map();
  /* de là, voit-on la lune ? La roche ne bouge pas : on ne le cherche qu'une fois */
  const ciel = (x, y) => {
    const [i, j] = [Math.round(x / MAILLE), Math.round(y / MAILLE)],
      cle = i * 100003 + j;
    let v = roche.get(cle);
    if (v === undefined) {
      const [dx, dy] = [X - i * MAILLE, Y - j * MAILLE],
        d = Math.hypot(dx, dy);
      v = 1;
      for (let e = 3; e < d && v; e += 4) if (m.dist(i * MAILLE + (dx / d) * e, j * MAILLE + (dy / d) * e) < 0) v = 0;
      roche.set(cle, v);
    }
    return v;
  };
  /* ce que les écrans laissent passer jusque là, de 0 à 1 */
  const ecran = (x, y) => {
    let v = 1;
    for (const e of m.ecrans) {
      const t = (e.x - X) / (x - X); // où l'écran coupe ce rayon : 0 à la lune, 1 ici
      if (!(t > 0 && t < 1)) continue;
      const h = Y + (y - Y) * t;
      v *= 1 - cl((h - e.y0) / BORD + 0.5, 0, 1) * cl((e.y1 - h) / BORD + 0.5, 0, 1);
    }
    return v;
  };
  const c = (m.clair = {
    lune: [X, Y],
    k: 1,
    montre,
    force,
    vu: (x, y) => c.k * ciel(x, y) * ecran(x, y),
    /* de combien l'eau d'ici est appelée, si elle est au repos à la hauteur y */
    appel(x, y) {
      let s = 0;
      for (let i = 0; i < NIVEAUX; i++) {
        const h = y - 3 - ((i + 0.5) / NIVEAUX) * force;
        s += ciel(x, h) * ecran(x, h);
      }
      return (c.k * force * s) / NIVEAUX;
    },
  });
}
