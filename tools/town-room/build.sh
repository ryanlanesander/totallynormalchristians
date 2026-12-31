#!/bin/sh
# Gathers the writers' room page and the game files it reads into one folder. Usage: tools/town-room/build.sh OUT
set -e; cd "$(dirname "$0")/../.."; mkdir -p "$1"
cp tools/town-room/index.html tools/town-room/bios.js bingsoo-town-art.js bingsoo-town-hearts.js bingsoo-town-friends.js "$1"
