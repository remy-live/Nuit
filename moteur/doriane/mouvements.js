/* ═════════════ LES MOUVEMENTS ═════════════
   Un mouvement = un bloc. À chaque instant elle est dans un seul, P.mode ; ce qu'il a à retenir est dans P.etat, et disparaît avec lui.
     ceinture      les deux mains sont prises : la lanterne passe à la ceinture
     accroche      c'est l'objet qui la porte, pas ses pieds : s'il l'entraîne dans la roche, elle lâche
     prises        les mains tiennent vraiment quelque chose : elles n'en bougent pas, le bras peut se tendre
     pas(c)        une image : c = { I les touches, d gauche/droite, dt, nv le niveau de l'eau }
     sousPas()     pendant les petits pas de la physique, pour suivre ce qui la porte
     sortir()      ce qu'il faut défaire en le quittant
     action(I)     ce que fait la touche action pendant ce mouvement (sinon : actions.js)
     pose(z)       la pose voulue. Le passage d'une pose à l'autre n'est jamais son affaire : posture.js s'en charge, pour tous. */
const MOUVEMENTS = {};
