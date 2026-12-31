/* ═════════════ AUTOUR DU PHARE, LE CHEMIN ═════════════
   Doriane monte en tournant autour de la tour. Pour le moteur, le chemin est déroulé : elle va vers la droite, comme partout. Pour l'œil, la tour tourne sous elle.
   Une place se dit en degrés depuis la porte ; un tour en fait 360, et le chemin en compte trois. Le phare est celui de la carte : mêmes murs, mêmes hauteurs. */
import { K, PHARE, PARVIS, Y0, demiPhare } from '../monde/plan.js';
const RAD = Math.PI / 180;

/* le mur, à cette hauteur : sa distance à l'axe */
export const mur = y => demiPhare(Math.max(PHARE.tour[2] + 0.01, (y - Y0) / K)) * K;
export const SOCLE = Y0 + PHARE.socle[2] * K; // le dessus du granit
export const GALERIE = Y0 + PHARE.tour[2] * K;
export const BORD_GALERIE = PHARE.galerie * K;

/* ── LES PAS ── [de, à, hauteur au départ, à l'arrivée, matière]. Entre deux, il n'y a rien. */
export const PAS = [
  [-70, 60, PARVIS.y, PARVIS.y, 'roche'],
  [60, 88, PARVIS.y, SOCLE, 'granit'],
  [88, 128, SOCLE, SOCLE, 'granit'],
  [143, 206, SOCLE, SOCLE, 'granit'],
  [240, 300, SOCLE, SOCLE, 'granit'],
  [294, 350, -6, -6, 'bois'],
  [350, 398, -6, -52, 'fer'],
  [398, 428, -52, -52, 'fer'],
  [464, 500, -52, -52, 'fer'],
  [500, 540, -52, -84, 'fer'],
  [612, 664, -88, -88, 'bois'],
  [659, 700, -152, -152, 'bois'],
  [700, 752, -152, -200, 'fer'],
  [752, 764, -200, -200, 'fer'],
  [786, 800, -206, -206, 'pierre'],
  [822, 836, -214, -214, 'pierre'],
  [856, 892, -222, -222, 'pierre'],
  [922, 960, -298, -298, 'bois'],
  [960, 1006, -298, -352, 'fer'],
  [1006, 1016, -352, -352, 'fer'],
  [1066, 1096, -352, -352, 'fer'],
  [1101, 1330, GALERIE, GALERIE, 'galerie'],
];
/* là où ça monte, c'est un escalier : ses marches, de tant de degrés chacune. [où elle commence, sa hauteur au départ, où elle finit, à l'arrivée] ; chacune est à plat, au milieu de sa part de pente */
export const marches = ([a, b, y0, y1]) => {
  const n = y0 === y1 ? 0 : Math.round((b - a) / 3.4);
  return Array.from({ length: n }, (_, i) => [
    a + ((b - a) * i) / n,
    y0 + ((y1 - y0) * i) / n,
    a + ((b - a) * (i + 1)) / n,
    y0 + ((y1 - y0) * (i + 1)) / n,
  ]);
};
/* des planches usées : elles tiennent le temps qu'on passe */
export const PLANCHES = [
  [428, 440, -52],
  [440, 452, -52],
  [452, 464, -52],
  [1016, 1026, -352],
  [1026, 1036, -352],
  [1036, 1046, -352],
  [1046, 1056, -352],
  [1056, 1066, -352],
];
/* les échelles : le bord qu'elles rejoignent, d'où à où elles vont */
export const ECHELLES = [
  [294, -6, SOCLE],
  [659, -152, -88],
  [1101, GALERIE, -352],
];
/* la corde d'un palan, au-dessus du vide */
export const CORDE = [577, -196, -112];
/* des manches à air : on y lit le vent avant de sauter */
export const MANCHES = [
  [122, SOCLE],
  [200, SOCLE],
  [424, -52],
  [534, -80],
  [762, -200],
  [886, -222],
];
export const LUNE = 215, // d'où vient sa clarté
  AU_VENT = 180; // et d'où vient le vent : de derrière la porte

/* ── DU DÉROULÉ À LA TOUR ── à quelle distance de l'axe elle marche, degré par degré. Le mur rentre à mesure qu'on monte : les pas aussi. */
const DEBUT = -110,
  FIN = 1360;
const hauteur = d => {
  const q = PAS.find(p => d <= p[1]) || PAS.at(-1);
  return d <= q[0] ? q[2] : q[2] + ((q[3] - q[2]) * (d - q[0])) / (q[1] - q[0]);
};
const brut = d => {
  const y = hauteur(d);
  return y > SOCLE + 1 ? 168 : y === SOCLE ? mur(y - 2) + 15 : y <= GALERIE ? BORD_GALERIE - 9 : mur(y) + 15;
};
const rayons = [];
for (let d = DEBUT; d <= FIN; d++) {
  let s = 0;
  for (let i = -14; i <= 14; i++) s += brut(d + i);
  rayons.push(s / 29);
}
const lire = (T, d) => {
  const u = Math.max(0, Math.min(T.length - 1.001, d - DEBUT)),
    i = Math.floor(u);
  return T[i] + (T[i + 1] - T[i]) * (u - i);
};
export const rayon = d => lire(rayons, d);
const places = [0];
for (let i = 1; i < rayons.length; i++) places.push(places[i - 1] + ((rayons[i] + rayons[i - 1]) / 2) * RAD);
/* des degrés à la place dans le monde déroulé, et retour */
export const ou = d => lire(places, d);
export const cap = x => {
  let a = 0,
    b = places.length - 1;
  while (b - a > 1) {
    const c = (a + b) >> 1;
    if (places[c] <= x) a = c;
    else b = c;
  }
  return DEBUT + a + (x - places[a]) / (places[b] - places[a]);
};
export const LONGUEUR = places.at(-1);
/* où sont leurs barreaux : juste avant le bord */
export const BARREAUX = ECHELLES.map(([d, y0, y1]) => [cap(ou(d) - 9), y0, y1]);
