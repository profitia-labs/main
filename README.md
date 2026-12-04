# Profitia — V12 landing page

Cinematic frontend prototype with eight client-side pages, interactive trading dashboards, scroll-driven 3D scenes, funded-account demos, token staking demos and a card concept.

## Open the standalone version

Download [`review/Profitia-v12.html`](review/Profitia-v12.html) and open it in a modern browser. Fonts, images, libraries and scripts are embedded; no installation or internet connection is required.

V12 sets headings in **Profitia Display** (Michroma) with **General Sans** for interface and body text. It adds the crystal P as a 3D cut-gem hero, a platinum token with neon engraving, engraved card artwork and refreshed product captures. See [`docs/V12.md`](docs/V12.md). V11 and V10 are preserved in `review/`.

## Edit and preview

Editable files are in `dist/`:

```sh
python3 -m http.server 4173 --directory dist
```

Open http://localhost:4173 in your browser.

## Rebuild the standalone HTML

Requires Node.js/npm and Python 3:

```sh
./rebuild.sh
```

This writes `review/Profitia-v12.html` (committed) and `review/Profitia.html` (unversioned current copy, gitignored). Previous versioned standalones in `review/` are left unchanged.

Product previews are compiled from screenshots by `python3 scripts/build-product-captures.py` (needs Pillow).

## Checks

```sh
node --test tests/*.test.cjs
```

Third-party notices are retained in the source files and embedded HTML. Fonts: Michroma (SIL OFL 1.1) for headings; Clash Display and General Sans by Indian Type Foundry via Fontshare. Animation libraries: GSAP/ScrollTrigger, Lenis and Three.js. Card model: MOTION/LAB, CC0. Studio HDRI: Poly Haven, CC0. Photograph: lonely blue via Unsplash.

This is a frontend concept with dated product captures and illustrative simulations. It does not execute trades, connect wallets or process payments. Funded accounts and card availability are concepts; commercial terms remain subject to confirmation. No public deployment is configured.
