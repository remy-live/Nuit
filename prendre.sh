#!/bin/bash
# Le moteur vient du banc, tel quel. À relancer quand le banc change ; ne rien retoucher dans moteur/.
B=/home/claude/w/banc2; cd /home/claude/w/jeu; rm -rf moteur; mkdir moteur
cp $B/{planck.min,monde,eau,levee,reserves,etats,maconnerie,cables,clair,vent,feu,rouages,lumiere,gestes,corps,betes,ennemis-eau,rendu,aplat,coiffures,tete,portrait,mains,modele-main,main}.js moteur/; cp -r $B/doriane moteur/
