#!/bin/sh
# Bundle the 3D scene, then export the standalone HTML (review/Profitia-v12.html).
set -e
cd "$(dirname "$0")"
mkdir -p tmp
npx --yes esbuild@0.25.12 dist/scene.js --bundle --format=iife --minify --outfile=tmp/scene-bundle.js --log-level=warning
python3 export-standalone.py
