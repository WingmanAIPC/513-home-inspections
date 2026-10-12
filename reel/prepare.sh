#!/usr/bin/env bash
# Crops and converts the raw captures into the images the stage loads.
set -euo pipefail
cd "$(dirname "$0")/captures"
mkdir -p prep
S=shots
jpg() { ffmpeg -v error -y -i "$1" ${3:-} -q:v 2 "prep/$2.jpg"; }
# Desktop home page: the first 3800 CSS px is all the scroll beat needs.
jpg $S/d_home.png home_strip "-vf crop=2880:7600:0:0"
jpg $S/d_home_top.png home_top
cp $S/d_header.png prep/header.png
for f in $S/city_*.png; do n=$(basename "$f" .png); jpg "$f" "$n"; done
for f in $S/h_*.png $S/hm_*.png; do n=$(basename "$f" .png); case $n in *_full) continue;; esac; jpg "$f" "$n"; done
# Connections map and the AI Academy for the montage (top of the full page).
jpg $S/h_connections_full.png h_connections_map "-vf crop=2880:1800:0:0"
jpg $S/h_academy_full.png h_academy_tall "-vf crop=2880:2400:0:0"
jpg $S/d_area.png area "-vf crop=2880:1800:0:0"
jpg $S/d_services.png services "-vf crop=2880:1800:0:0"
jpg seq/sign/after_full.png signed "-vf crop=1668:2388:0:0"
ls prep | wc -l
