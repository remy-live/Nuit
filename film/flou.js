/* ═════════════ LE FLOU ═════════════
   L'image, rapetissée de moitié en moitié, puis agrandie de même : ce qui est petit se perd, le reste s'étale. Aucun filtre du navigateur : tous ne les ont pas.
   Quand la tête tourne, on voit double : la même, un peu à côté, qui se balance. */
const etages = [];
const ETAGES = 6;
/* k : de 0, net, à 1 ; t : l'heure, pour le balancement */
export function flou(toile, k, t = 0) {
  const g = toile.getContext('2d'),
    { width, height } = toile,
    n = k * ETAGES; // combien d'étages on descend ; entre deux, on les fond
  let avant = toile;
  for (let i = 0; i < Math.ceil(n); i++) {
    const c = (etages[i] ??= document.createElement('canvas')),
      [l, h] = [width, height].map(v => Math.max(2, Math.ceil(v / 2 ** (i + 1))));
    if (c.width !== l || c.height !== h) [c.width, c.height] = [l, h];
    poser(c, avant);
    avant = c;
  }
  for (let i = Math.ceil(n) - 1; i > 0; i--) poser(etages[i - 1], etages[i], Math.min(1, n - i));
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  poser(toile, etages[0], Math.min(1, n));
  poser(toile, etages[0], 0.4 * k, 0.026 * k * Math.sin(t * 1.3), 0.012 * k * Math.sin(t * 0.9 + 1));
  g.restore();
}
/* étaler une image sur une autre, décalée de dx, dy (en parts de sa taille) */
function poser(sur, image, a = 1, dx = 0, dy = 0) {
  const g = sur.getContext('2d'),
    { width, height } = sur;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.globalAlpha = a;
  g.drawImage(image, dx * width, dy * height, width, height);
  g.globalAlpha = 1;
}
