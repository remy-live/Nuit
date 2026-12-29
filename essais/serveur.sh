#!/bin/bash
# le dossier du jeu, servi sur le port 8123 pour les essais
cd "$(dirname "$0")/.."; curl -s -o /dev/null http://127.0.0.1:8123/ || (setsid nohup python3 -m http.server 8123 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1
