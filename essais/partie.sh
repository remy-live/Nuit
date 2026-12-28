#!/bin/bash
# la partie d'un bout à l'autre ; $1 : l'image
A="va:150 r:.3 bap va:180 ap _:1.2 va:58 ap _:1.2 ap _:1.2 va:61 u:3.4 _:.6"
B="va:118 ap _:1.1 !vent _:2 va:180 u:3.2 _:.6 !haut va:86 ap _:2.4 !rouge _:.75 !eclair _:.4 !fume _:1.2 va:118 ap _:3.4 !grillee passe va:214 _:.2 _:2.5 !fusee1 _:3 !fusee2 _:3 !fusee3 passe"
C="va:180 d:3.2 _:.4 va:61 d:3.4 _:.4 va:78 !cire0 ap _:1.3 !cire va:61 u:3.4 _:.6 va:118 !porte ap _:2.2 !sort _:1.5 !dehors _:4 !dehors2 _:7 _:1"
python3 $(dirname $0)/jeu.py "$A $B $C" $1 3 2>&1
