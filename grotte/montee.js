/* ═════════════ L'EAU DU GRAND PUITS ═════════════
   Elle va à la lumière : elle monte jusque sous la plus haute lampe allumée. Quand plus rien ne l'appelle, elle redescend d'elle-même, moins vite, jusqu'où elle dormait.
   Elle vient et s'en va par le fond, de partout à la fois, sans à-coup. */
import { borne, entre } from '../film/dessin.js';
import { K } from '../monde/plan.js';

const APPEL = 0.6, // en mètres par seconde
  RETOUR = 0.24,
  BOUCHES = 9;
/* g, d, haut, fond : le puits, sur la carte ; prendre(q), rendre(q) : l'eau d'à côté. La fonction rendue est jouée à chaque pas : vers est la hauteur où l'eau doit être. */
export function Montee(m, { g, d, haut, fond, prendre, rendre }) {
  const { eau } = m,
    bouche = i => entre(g, d, (i + 0.5) / BOUCHES);
  let debit = 0;
  return vers => {
    const manque = (eau.nappes(g, d, haut).reduce((v, n) => v + n.haut - vers, 0) * eau.DX) / (d - g) / K;
    debit += (borne(manque, -1, 1) * (manque > 0 ? APPEL : RETOUR) - debit) * 0.025;
    const q = (Math.abs(debit) * K * (d - g)) / 60;
    if (debit > 0.004) {
      const pris = prendre(q);
      for (let i = 0; i < BOUCHES; i++) eau.verserA(bouche(i), fond, pris / BOUCHES, 0);
    }
    if (debit < -0.004) {
      let pris = 0;
      for (let i = 0; i < BOUCHES; i++) pris += eau.puiser(bouche(i), fond, q / BOUCHES);
      rendre(pris);
    }
  };
}
