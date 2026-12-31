/* ═════════════ LE CLAIR DE LUNE ═════════════
   La lune éclaire tout, partout pareil : alors rien ne bouge. Mais qu'une ombre tombe sur l'eau, et l'eau la quitte pour la clarté d'à côté.
   sc.clair : { vers:[x, y] (où vont ses rayons), force (de combien de pixels la pleine clarté soulève l'eau, par rapport à l'ombre), montre:[y0, y1] (à l'endroit de la voile, les rayons qu'on voit dans l'air) }
   Ce qui fait de l'ombre : la roche, et les écrans (m.ecrans : { x, y0, y1 }), qui arrêtent la lumière et rien d'autre. Une voile en est un (cables.js).
   L'eau se règle sur la place où elle pourrait monter, pas sur la vague qui passe : sinon elle changerait elle-même ce qui l'éclaire, et tremblerait. */
function Clair(m, sc) {
  m.clair = null;
  if (!sc.clair) return;
  const { vers, force = 64 } = sc.clair,
    d = Math.hypot(...vers),
    [ux, uy] = [vers[0] / d, vers[1] / d],
    MAILLE = 6,
    LOIN = 900,
    BORD = 7, // la lune n'est pas un point : le bord d'une ombre est doux
    NIVEAUX = 6,
    roche = new Map();
  /* de là, voit-on le ciel du côté de la lune ? La roche ne bouge pas : on ne le cherche qu'une fois */
  const ciel = (x, y) => {
    const [i, j] = [Math.round(x / MAILLE), Math.round(y / MAILLE)],
      cle = i * 100003 + j;
    let v = roche.get(cle);
    if (v === undefined) {
      v = 1;
      for (let e = 3; e < LOIN && v; e += 4) if (m.dist(i * MAILLE - ux * e, j * MAILLE - uy * e) < 0) v = 0;
      roche.set(cle, v);
    }
    return v;
  };
  /* ce que les écrans laissent passer jusque là, de 0 à 1 */
  const ecran = (x, y) => {
    let v = 1;
    for (const e of m.ecrans) {
      const t = (x - e.x) / ux;
      if (t <= 0) continue;
      const h = y - uy * t;
      v *= 1 - cl((h - e.y0) / BORD + 0.5, 0, 1) * cl((e.y1 - h) / BORD + 0.5, 0, 1);
    }
    return v;
  };
  m.clair = {
    montre: sc.clair.montre,
    vers: [ux, uy],
    force,
    vu: (x, y) => ciel(x, y) * ecran(x, y),
    /* de combien l'eau d'ici est appelée, si elle est au repos à la hauteur y */
    appel(x, y) {
      let s = 0;
      for (let i = 0; i < NIVEAUX; i++) {
        const h = y - 3 - ((i + 0.5) / NIVEAUX) * force;
        s += ciel(x, h) * ecran(x, h);
      }
      return (force * s) / NIVEAUX;
    },
  };
}
