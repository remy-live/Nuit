/* ═════════════ LE CIMETIÈRE DES BATEAUX, OÙ SONT LES CHOSES ═════════════
   De l'autre côté de la falaise. La mer n'est pas revenue, et tous les bateaux sont restés là. En mètres : u depuis le haut de la falaise, v vers le haut, depuis le sable.
   Une dune descend jusqu'à la poupe du premier. Son pont est fait de caillebotis : la lumière passe à travers. Dessous, la cale, de l'eau, et ce qu'il transportait. Puis l'entrepont, que plus rien ne couvre ; et le gaillard d'avant, trop haut pour elle.
     l'eau va à la lumière : la vague la suit, sous ses pieds, et pousse devant elle tout ce qui flotte
     elle est assez haute pour passer la marche de l'entrepont ; quand la lumière s'en va, l'eau retombe dans la cale, et ce qu'elle a porté reste */
export const X = 618, // sur la carte du monde
  Y = -76.5,
  LARGE = [-14, 72],
  HAUT = 26,
  FOND = -9,
  /* le bateau : d'où à où va sa cale, où est son fond, son pont, son entrepont, son gaillard */
  POUPE = 14,
  CALE = { de: 17.6, a: 34.4, fond: 1.6 },
  PONT = 6,
  ENTREPONT = { a: 41.6, v: 3.65 },
  /* trop haut pour elle de l'entrepont, à sa portée du dessus d'une caisse */
  GAILLARD = { a: 49, v: 7.35 },
  QUILLE = 0.9,
  /* ce qu'il y a d'eau : assez pour une vague, pas pour noyer l'entrepont */
  EAU = 3.16,
  /* le caillebotis va un peu plus loin que la cale : de là, la vague passe la marche */
  BOUT = 35.2;
/* ce que sa lanterne sait faire de l'eau, à présent (moteur/eau.js) */
export const VAGUE = { haut: 90, pose: 110, loin: 190, vif: 110 };
/* la dune, de la falaise à la poupe ; puis la plaine, au-delà de la proue */
export const DUNE = [LARGE[0], 9.6, 0, 9.5, 3.4, 9.3, 6.4, 8.6, 9, 7.6, 11.4, 6.7, 13.2, 6.12, POUPE, PONT];
export const PLAINE = [47.4, 0.9, 50, 0.8, 54, 0.4, 58, 0.55, 63, 0.3, LARGE[1], 0.5];
/* sa cargaison : [où, large, haut, ce qu'elle pèse] */
export const CAISSES = [
  [21.4, 1.1, 1.1, 0.3],
  [25, 1.6, 1.45, 0.42],
  [29.2, 1.1, 1.1, 0.3],
];
/* une lampe que quelqu'un a laissée sur le pont : elle y rallume la sienne en passant */
export const LAISSEE = [15.1, PONT + 0.36];
