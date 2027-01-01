/* ═════════════ UN LIEU DU MONDE ═════════════
   Tous les lieux tournent de la même façon : un monde, Doriane dedans, ce qui s'y passe tout seul, et parfois un tableau ou un gros plan qui interrompt.
   vivre(dt)  : ce que le lieu fait à chaque pas
   occupe()   : vrai quand elle ne répond plus aux touches ; ou les touches que le lieu tient pour elle, { d: 1 }
   flou       : de 0 à 1, l'image est floue
   roulis     : de combien l'image est penchée, là où elle peut l'être
   montrer(q) : un tableau (dessine) ou un gros plan (main) ; net : on y va et on en revient d'un coup, sans fondu
   passe      : le nom du lieu où elle s'en va ; ou de quoi le faire, quand on n'en revient pas : on y est d'un coup
   ellipse    : du temps a passé entre les deux : une image se fond dans l'autre */
export const RIEN = { l: 0, r: 0, u: 0, d: 0, a: 0, up: 0, ap: 0 };
export function lieu(sc, x, y) {
  const m = Monde(sc),
    P = Oriane(m, x, y);
  m.crabe = m.mouette = null;
  /* au début, elle n'a que ses mains et ses jambes : ni ciré, ni sac, et elle ne sait pas encore se laisser porter par le vent */
  Object.assign(P, { cire: 0, sac: 0, voile: 0 });
  const N = {
    m,
    P,
    cine: null,
    fini: 0,
    passe: null,
    reveil: 0, // elle vient de se réveiller à son dernier endroit sûr
    bruits: [],
    vivre: () => {},
    occupe: () => 0,
    montrer(quoi, fin) {
      N.cine = { ...quoi, t: 0, fin };
    },
    /* la lanterne, dans sa main ou là où elle l'a laissée */
    lanterne(feu) {
      Object.assign(m.lampe, { feu, air: feu, lum: feu });
    },
    pas(I) {
      if (N.fini) return;
      if (N.cine) return tourner();
      for (const c of m.cordes) c.charge.fill(0);
      m.poids.length = 0;
      const tenu = N.occupe(),
        J = (N.touches = tenu ? { ...RIEN, ...tenu } : N.roulis === undefined ? I : orienter(I));
      /* ce que ferait la touche action, et si « haut » ou « bas » mène quelque part ; rien quand le lieu la tient */
      N.but = P.contexte(J);
      N.libre = !tenu;
      N.fleches = tenu ? {} : P.echelles();
      P.pas(J);
      m.pas();
      P.apres();
      N.vivre(1 / 60);
      if (P.reveil) N.reveil = 1;
      P.reveil = 0;
      I.up = I.ap = 0;
      N.bruits.push(...m.sons.map(b => [b].flat()));
      m.sons.length = 0;
    },
    /* les touches qu'il faut pour qu'elle aille à sa lanterne, et la reprenne */
    reprendre() {
      const d = m.lampe.x - P.x;
      if (P.mode !== 'libre' || !P.sol || P.geste) return {};
      return Math.abs(d) < 15 ? { a: 1, ap: 1 } : { [d > 0 ? 'r' : 'l']: 1 };
    },
    /* laisser les choses se poser avant qu'on regarde */
    poser(n = 40) {
      for (let i = 0; i < n; i++) N.pas({ ...RIEN });
      N.bruits.length = 0;
    },
  };
  /* l'image peut se pencher, jusqu'à se retourner (N.roulis) : la droite de l'écran n'est plus celle du monde.
     Une touche garde le sens qu'elle avait quand on l'a pressée : l'image tourne sous ses pieds, et elle continue du même pas. */
  const sens = { l: 0, r: 0 };
  function orienter(I) {
    const envers = Math.cos(N.roulis) < 0,
      J = { ...I, l: 0, r: 0 };
    for (const [k, autre] of [
      ['l', 'r'],
      ['r', 'l'],
    ]) {
      if (!I[k]) sens[k] = 0;
      else J[(sens[k] ||= envers ? autre : k)] = 1;
    }
    return J;
  }
  function tourner() {
    const t0 = N.cine.t;
    N.cine.t += 1 / 60;
    for (const [q, ...b] of N.cine.bruits || []) if (q >= t0 && q < N.cine.t) N.bruits.push(b);
    if (N.cine.t < N.cine.duree) return;
    const { fin } = N.cine;
    N.cine = null;
    fin?.();
  }
  return N;
}
/* un gros plan d'une main : son geste, joué de l'instant de à l'instant a */
export const mur = (x0, y0, x1, y1) => [x0, y0, x1, y0, x1, y1, x0, y1];
