# Profitia — V11 landing page

Cinematic frontend prototype with eight client-side pages, interactive trading dashboards, scroll-driven 3D scenes, funded-account demos, token staking demos and a card concept.

## Open the standalone version

Download [`review/Profitia-v11.html`](review/Profitia-v11.html) and open it in a modern browser. Fonts, images, libraries and scripts are embedded; no installation or internet connection is required.

V11 uses **Clash Display** for headings and **General Sans** for interface and body text, with the latest readability improvements. V10 is preserved unchanged in `review/Profitia-v10.html`. V11 adds real captured Profitia interfaces: Discover, Trade and Multiscreen, plus the separate funded preview.

## Edit and preview

Editable files are in `dist/`:

```sh
python3 -m http.server 4173 --directory dist
```

Open http://localhost:4173 in your browser.

## Rebuild the standalone HTML

Requires Node.js/npm and Python 3:

```sh
mkdir -p tmp
npx --yes esbuild@0.25.12 dist/scene.js --bundle --format=iife --minify --outfile=tmp/scene-bundle.js
python3 export-standalone.py
```

## Checks

```sh
node --test tests/*.test.cjs
```

Third-party notices are retained in the source files and embedded HTML. Fonts: Clash Display and General Sans by Indian Type Foundry via Fontshare. Animation libraries: GSAP/ScrollTrigger, Lenis and Three.js. Card model: MOTION/LAB, CC0. Studio HDRI: Poly Haven, CC0. Photograph: lonely blue via Unsplash.

This is a frontend concept with dated product captures and illustrative simulations. It does not execute trades, connect wallets or process payments. Funded accounts and card availability are concepts; commercial terms remain subject to confirmation. No public deployment is configured.
