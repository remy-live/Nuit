/* ═════════════ UNE BALEINE, VUE DE PROFIL ═════════════
   Longue de 103, le nez à droite en 50, le bout de la queue en -53 ; le dos vers -17, le ventre vers 14. Le petit et sa mère ont la même forme : seules la taille et la couleur changent.
   Tout le dessin suit l'échine : elle se courbe, et la queue bat de haut en bas. */
import { T, melange, placer, poly } from '../film/dessin.js';

const DOS = [
    ...[50, 2, 48, -6, 41, -12.5, 29, -16, 14, -17, -2, -15, -16, -10.5, -27, -5.5, -37, -3],
    ...[-37, 1.6, -26, 3.6, -12, 8.6, 4, 12.4, 20, 14, 34, 12.6, 45, 8.4],
  ],
  LUNE = [
    ...[48, -6, 41, -12.5, 29, -16, 14, -17, -2, -15, -16, -10.5, -27, -5.5],
    ...[-15, -8.6, 0, -12.4, 15, -14, 29, -13, 41, -9.4],
  ],
  VENTRE = [48, 3.4, 45, 8.4, 34, 12.6, 20, 14, 4, 12.4, -10, 9, 4, 8.4, 20, 7.4, 36, 5.6],
  QUEUE = [-35, -2.6, -43, -5.4, -53, -7.6, -47.5, -1.4, -52, 2.4, -43, 1.6, -35, 1.4],
  AILERON = [-13, -11, -20, -15.5, -22, -14.6, -21, -8],
  PLIS = [0, 1, 2].map(k => [
    ...[45 - k, 5.8 + k * 1.5, 30, 8.4 + k * 1.6, 12, 9.4 + k * 1.4, 0, 9.6 + k],
    ...[0, 9.95 + k, 12, 9.85 + k * 1.4, 30, 8.9 + k * 1.6, 45 - k, 6.2 + k * 1.5],
  ]),
  BOUCHE = [50, 1.4, 42, 2.4, 34, 4.4, 31, 3.2, 31, 3.8, 34, 5.1, 42, 3, 50, 2];
export const EVENT = [22, -16.6]; // par où elle souffle
/* où passe un point de son corps : cambre courbe l'échine (vers le haut quand il est positif), bat balance la queue */
export const echine = ([u, v], { cambre = 0, bat = 0 } = {}) => {
  const q = Math.max(0, -u - 6) / 47,
    a = -cambre * (u / 50) + bat * 0.9 * q;
  return [u * (1 - 0.1 * cambre * cambre) + v * Math.sin(a), 13 * cambre * (u / 50) ** 2 - 13 * bat * q * q + v * Math.cos(a)];
};
/* x, y : son milieu ; s : sa taille ; a : de combien elle pique du nez ; sens : 1 vers la droite, et tout ce qu'il y a entre les deux quand elle se tourne ; oeil : ouvert (1), clos (0) ; nageoire : elle rame */
export function peindre(x, y, s, { a = 0, sens = 1, cambre = 0, bat = 0, oeil = 1, nageoire = 0, robe = '#3d5a80' } = {}) {
  const ombre = melange(robe, '#141433', 0.5),
    clair = melange(robe, '#b9d3e4', 0.42),
    ventre = melange('#b7c3d6', robe, 0.12),
    p = L => {
      const q = [];
      for (let i = 0; i < L.length; i += 2) q.push(...echine([L[i], L[i + 1]], { cambre, bat }));
      return q;
    };
  placer(x, y, s, a * Math.sign(sens), () => {
    T.g.scale(Math.abs(sens) < 0.3 ? 0.3 * (Math.sign(sens) || 1) : sens, 1);
    poly(ombre, p(QUEUE));
    poly(robe, p([-35, -2.8, -43, -5.6, -53, -7.6, -46.5, -2.4, -35, 0.2]));
    poly(robe, p(AILERON));
    poly(robe, p(DOS));
    poly(ventre, p(VENTRE));
    for (const L of PLIS) poly(melange(ventre, ombre, 0.5), p(L), 0.8);
    poly(clair, p(LUNE), 0.7);
    poly(ombre, p(BOUCHE));
    /* la nageoire : attachée à l'épaule, elle bat lentement */
    const n = nageoire * 8;
    poly(ombre, p([26, 9.4, 21, 6.6, 12, 10 - n * 0.3, 2, 19 - n, 5, 20.6 - n, 16, 15.6 - n * 0.4]));
    const [u, v] = echine([32.6, 0.4], { cambre, bat });
    if (oeil > 0.5) {
      poly('#0c0f22', Array.from({ length: 9 }, (_, i) => [u + 1.6 * Math.cos(i * 0.7), v + 1.6 * Math.sin(i * 0.7)]).flat());
      poly('#e8f2f6', [u + 0.1, v - 1, u + 1, v - 0.8, u + 0.8, v, u, v - 0.1]);
    } else poly('#0c0f22', [u - 1.8, v - 0.2, u, v + 0.7, u + 1.8, v - 0.1, u, v + 0.2]);
  });
}
