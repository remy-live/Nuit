#!/bin/bash
# index.html : la page, avec les fichiers du moteur dans l'ordre, puis le jeu
cd "$(dirname "$0")"
python3 - <<'P'
p=open('page.html').read();m=open('moteur.txt').read().strip()
open('index.html','w').write(p.replace('<!-- le moteur, puis le jeu -->',m+'\n<script type="module" src="jeu.js"></script>'))
P
