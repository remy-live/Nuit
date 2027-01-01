/* ═════════════ LE BOUTON D'ACTION ═════════════
   Un seul bouton, toujours au même endroit ; il dit ce qu'il ferait maintenant. Quand il y a quelque chose à faire, il s'allume, avec le dessin du geste. Ce qu'elle peut faire partout (poser sa lanterne, lâcher ce qu'elle tient) n'est qu'un dessin pâle.
   Une action dit son signe, et discret si elle n'invite à rien. Les signes tiennent dans 24 × 24 ; chacun est fait de polygones. */
const TAU = Math.PI * 2;
const rond = (x, y, r, n = 8) =>
  'M' +
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * TAU;
    return `${(x + r * Math.cos(a)).toFixed(2)} ${(y + r * Math.sin(a)).toFixed(2)}`;
  }).join('L') +
  'z';
const SIGNES = {
  rien: ['M12 4 17.500 12 12 20 6.500 12z'],
  main: [
    'M5.200 13.200 3.600 10.800 5.300 9.700 8 12.500V4.300H10V10.500H10.700V2.800H12.700V10.500H13.400V3.600H15.400V10.800H16.100V5.800H18V15.200L15.800 19V22H8.800V19.300z',
  ],
  lanterne: [
    'M11 1.500H13V4H11z',
    'M12 3.500 17 8.500H7z',
    'M7.800 9.500H10.300V18H7.800zM10.900 9.500H13.100V18H10.900zM13.700 9.500H16.200V18H13.700z',
    'M6.500 19H17.500V21.500H6.500z',
  ],
  feu: [
    'M12 1.500 14.800 7.200 18 10.400 18.600 15.200 16.200 19.800 12 22.500 7.800 19.800 5.400 15.200 6.400 11 8.600 12.600 9.200 7.400zM12 12.500 9.800 16.400 12 19.700 14.200 16.400z',
  ],
  levier: [
    'M3 18.500H21V22H3z',
    'M5.500 17.500 6.600 14 9 12.300H15L17.400 14 18.500 17.500z',
    'M10.200 12.800 15.300 5.800 17.200 7.200 12.300 13.900z',
    'M15.200 2.300H19.400L20.700 4.400 19.400 7.600H16L14.300 5.400z',
  ],
  roue: [rond(12, 12, 10.4) + rond(12, 12, 7.6), 'M10.900 4H13.100V20H10.900z', 'M4 10.900H20V13.100H4z', rond(12, 12, 3)],
  tirer: [
    'M6.500 2.500H17.500V13.500H6.500zM8.500 4.500V9.600L13.600 4.500zM15.500 6.400V11.500H10.400z',
    'M1.500 18.500 6 14.800V17.200H18V14.800L22.500 18.500 18 22.200V19.800H6V22.200z',
  ],
  pousser: ['M17.500 3H21.500V21H17.500z', 'M2.500 9.800H9V5.500L15.800 12 9 18.500V14.200H2.500z'],
  corde: [
    'M10.700 1H13.300V9H10.700z',
    rond(12, 12.5, 6) + rond(12, 12.5, 3.1),
    'M8.600 16.600 11 18 8 23H5z',
    'M15.400 16.600 13 18 16 23H19z',
  ],
  lacher: ['M4.500 2.500H19.500V5.500H4.500z', 'M10.400 8H13.600V14H18.500L12 21.500 5.500 14H10.400z'],
  lancer: [rond(6.2, 17.8, 4.2), 'M9.500 12.200 15 6.700 12.200 3.900H20.100V11.800L17.300 9 11.800 14.500z'],
  porte: [
    'M4 22V9L6.500 4.500 12 2 17.500 4.500 20 9V22H17V9.800L15.300 6.800 12 5.300 8.700 6.800 7 9.800V22z',
    'M8.500 10.500 14.500 12.500V22H8.500zM12 16.300V18.300H13.300V16.300z',
  ],
  oeil: ['M1.500 12 6.500 7 12 5 17.500 7 22.500 12 17.500 17 12 19 6.500 17z' + rond(12, 12, 4.6), rond(12, 12, 2.5)],
  passer: ['M3 4 12 12 3 20z', 'M12 4 21 12 12 20z'],
};
const dessin = signe => (SIGNES[signe] || SIGNES.main).map(d => `<path fill-rule="evenodd" d="${d}"/>`).join('');

/* b : le bouton de la page. Il ne change que si ce qu'on peut faire change. */
export function Bouton(b) {
  const svg = b.querySelector('svg');
  let avant = '';
  return action => {
    const signe = action ? action.signe || 'main' : 'rien',
      etat = !action ? 'rien' : action.discret ? 'discret' : 'allume',
      tout = `${etat} ${signe} ${action?.nom || ''}`;
    if (tout === avant) return;
    if (!avant.includes(` ${signe} `)) svg.innerHTML = dessin(signe);
    b.dataset.etat = etat;
    b.setAttribute('aria-label', action?.nom || 'Agir');
    avant = tout;
  };
}
export const signes = Object.keys(SIGNES);
