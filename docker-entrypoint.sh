#!/bin/sh
set -e

# Hinweis: llama-server wird NICHT mehr beim Container-Start dauerhaft gestartet.
# Der Node-Server weckt das lokale Gemma-Modell bei Bedarf (on-demand) mit
# niedriger CPU-Priorität (nice +15, --poll 0, begrenzten Threads) und legt es
# nach Leerlauf automatisch wieder schlafen (0% CPU / 0 MB RAM im Ruhezustand).

exec ./node_modules/.bin/tsx server.ts
