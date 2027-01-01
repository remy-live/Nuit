/* ═════════════ RÉGLER ═════════════
   Des curseurs, et l'objet du moteur dont ils changent les valeurs : on glisse, tout suit, ici et dans le jeu. Ce qu'on a changé reste d'une visite à l'autre, et s'écrit en clair, pour le recopier.
   panneau : sa boîte, avec .regler (les curseurs), .ecrit, .copier, et .revenir si l'on veut · nom : comment on l'appelle dans ce qu'on recopie
   groupes : [nom, [[clé, mot, de, à, ou bien : unité, ou les mots des deux bouts [moins, plus]]…]] · valeurs : l'objet qu'on règle · cle : où on garde · appliquer() : tout repeindre */
const lire = cle => {
  try {
    return JSON.parse(localStorage.getItem(cle)) || {};
  } catch {
    return {};
  }
};
const garder = (cle, r) => {
  try {
    localStorage.setItem(cle, JSON.stringify(r));
  } catch {
    /* la page n'a pas le droit de garder : tant pis, on recopiera les réglages */
  }
};
const chiffre = v => String(Math.round(v * 100) / 100).replace('.', ',');

export function Reglages(panneau, { nom, groupes, valeurs, cle, appliquer }) {
  const $ = q => panneau.querySelector(q),
    origine = { ...valeurs },
    curseurs = new Map(),
    fiches = new Map(groupes.flatMap(([, L]) => L.map(q => [q[0], q])));
  let prevu = 0;
  $('.regler').innerHTML = groupes
    .map(
      ([titre, L]) =>
        `<fieldset><legend>${titre}</legend>${L.map(([k, mot, de, a, bouts]) => {
          const pas = a - de > 4 ? 0.5 : 0.01,
            curseur = aria =>
              `<input type="range" data-r="${k}" min="${de}" max="${a}" step="${pas}" aria-label="${titre}, ${mot}${aria}">`;
          return Array.isArray(bouts)
            ? `<label><span>${mot}</span><i>${bouts[0]}</i>${curseur(` : de ${bouts[0]} à ${bouts[1]}`)}<i>${bouts[1]}</i></label>`
            : `<label class="mesure"><span>${mot}</span>${curseur('')}<output></output></label>`;
        }).join('')}</fieldset>`,
    )
    .join('');
  for (const c of panneau.querySelectorAll('[data-r]')) curseurs.set(c.dataset.r, c);

  const change = () => Object.entries(valeurs).filter(([k, v]) => Math.abs(v - origine[k]) > 0.004);
  const montrer = () => {
    for (const [k, c] of curseurs) {
      const [, , de, , unite] = fiches.get(k);
      c.value = valeurs[k];
      if (!Array.isArray(unite)) c.nextElementSibling.textContent = mesurer(valeurs[k], unite, de < 0);
    }
    const L = change();
    $('.ecrit').value = `${nom} : ${L.length ? L.map(([k, v]) => `${k} ${chiffre(v)}`).join(' · ') : 'aujourd’hui'}`;
  };
  /* un doigt qui glisse demande plus d'images qu'il n'y en a : on n'en refait qu'une à la fois */
  const changer = r => {
    Object.assign(valeurs, r);
    prevu ||= requestAnimationFrame(() => {
      prevu = 0;
      garder(cle, Object.fromEntries(change()));
      appliquer();
      montrer();
    });
  };
  panneau.addEventListener('input', e => e.target.dataset.r && changer({ [e.target.dataset.r]: +e.target.value }));
  /* deux clics sur un réglage : il revient où il était */
  panneau.addEventListener('dblclick', e => {
    const k = e.target.closest('label')?.querySelector('[data-r]')?.dataset.r;
    if (k) changer({ [k]: origine[k] });
  });
  $('.revenir')?.addEventListener('click', () => changer(origine));
  $('.copier').addEventListener('click', async ({ currentTarget: b }) => {
    const mot = b.textContent;
    $('.ecrit').select();
    try {
      await navigator.clipboard.writeText($('.ecrit').value);
    } catch {
      document.execCommand('copy');
    }
    b.textContent = 'Copié';
    setTimeout(() => (b.textContent = mot), 1400);
  });
  /* ce qu'on avait réglé la dernière fois */
  const avant = Object.entries(lire(cle)).filter(([k, v]) => k in origine && Number.isFinite(v));
  Object.assign(valeurs, Object.fromEntries(avant));
  return { origine, changer, montrer, retrouve: avant.length > 0 };
}
