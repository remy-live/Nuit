/* ═════════════ LE SABLE EN COUPE ═════════════ sous ses pieds, ses couches, de moins en moins claires. Le même partout où la mer était. */
import { hasard, poly } from '../film/dessin.js';
import { K } from './plan.js';

const COUPE = ['#5d5070', '#4d4263', '#3d3556', '#2e2948', '#211f3a', '#17172d'];
/* g : le mètre où commence la carte ; py : des mètres à la carte ; lit(u) : de combien les couches montent sous une dune, ou descendent sous un bassin */
export function strates(r, { g, py, lit = () => 0 }) {
  const px = u => (u - g) * K,
    [u0, u1] = [g + r.cx / K - 2, g + (r.cx + r.vw) / K + 2];
  /* le haut de chaque couche ; elle s'arrête sous le haut de la suivante */
  const haut = i => {
    if (!i) return [r.cx - 60, r.cy, r.cx + r.vw + 60, r.cy];
    if (i === COUPE.length) return [r.cx - 60, r.cy + r.vh + 9, r.cx + r.vw + 60, r.cy + r.vh + 9];
    const p = [],
      v0 = 0.5 - i * 1.15 - i * i * 0.16;
    for (let u = Math.floor(u0 / 2) * 2; u <= u1 + 2; u += 2)
      p.push(px(u), py(v0 + lit(u) + 0.24 * Math.sin(u * 0.37 + i * 1.9) + 0.3 * (hasard(u, i) - 0.5)));
    return p;
  };
  COUPE.forEach((c, i) => {
    const dessous = haut(i + 1),
      p = haut(i);
    for (let k = dessous.length - 2; k >= 0; k -= 2) p.push(dessous[k], dessous[k + 1] + 2);
    poly(c, p);
  });
}
/* la peau du sable, plus claire : sol, des mètres */
export function peau(sol, points, c = '#8b7c9c') {
  const L = [],
    bas = [];
  for (let i = 0; i < sol.length; i += 2) {
    L.push(sol[i], sol[i + 1]);
    bas.unshift(sol[i], sol[i + 1] - 0.1 - 0.06 * hasard(i, 2));
  }
  poly(c, points([...L, ...bas]));
}
