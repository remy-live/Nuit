#!/bin/bash
# la partie d'un bout à l'autre, du lit à la vague ; $1 : l'image. $2 : « phare » ou « descente » pour n'en jouer qu'une moitié
MONTER="va:180 u:3.4 _:.6 va:152 u:3.6 _:.6 va:90 u:3.6 _:.6 va:160 u:3.6 _:.6"
DESCENDRE="va:166 _:.2 !trappe va:160 d:3.2 _:.4 va:90 d:3.2 _:.4 va:152 d:3.2 _:.4 va:180 d:3.2 _:.4"
A="va:150 r:.3 bap va:180 ap _:1.2 va:58 ap _:1.2 ap _:1.2 va:61 u:3.4 _:.6"
B="va:118 ap _:1.1 !vent _:2 $MONTER !haut va:86 ap _:2.4 !rouge _:.75 !eclair _:.4 !fume _:1.2 va:118 ap _:3.4 !grillee passe va:214 _:.2 _:2.5 !fusee1 _:6 !fusee2 passe"
C="$DESCENDRE va:61 d:3.4 _:.4 va:78 !cire0 ap _:1.3 !cire va:61 u:3.4 _:.6 va:118 !porte ap _:2.2 !dehors"
D="_:1 !!tout va:300 _:.5 !escalier va:584 !bord d:3 !corde d:3 _:.2 ap _:.6 va:606 !grotte l:.8 lu:.25 l:.4 _:.8 !radeau va:590 l:.35 lu:.3 l:.25 _:.7 va:455 lu:.2 l:.3 u:1 _:.6 va:388 l:.6 _:.6 !glisse _:.7 !vite _:2.6 va:804 !flaque d:3 _:.4 va:845 ru:.5 _:.3 !contrepoids _:1.5 d:1.4 _:1 !descend d:3 _:.5 va:1000 _:.3 !gradins va:1112 r:.8 _:1 !voile _:2 r:.8 _:.5 r:.6 _:.5 !poupe va:1556 _:.3 !bord d:5 _:.3 ap _:1 va:1685 _:1 !lagune _:5 !vague _:3.5 !penche _:4 !!fin _:5"
case "$2" in phare) S="$A $B $C";; descente) S="@descente $D";; *) S="$A $B $C $D";; esac
python3 $(dirname $0)/jeu.py "$S" $1 4 2>&1
