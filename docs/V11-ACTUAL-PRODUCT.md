# V11 — Actual Profitia product previews

Reference: https://profitia-sepia.vercel.app/, inspected 1 December 2026 while signed out.

- Perpetual terminal and funded coming-soon preview use captured rendered DOM and original CSS. Native HTML text and vector icons remain sharp.
- TradingView runs inside a blob iframe and renders its chart on canvas. Its chart is preserved from a real desktop screenshot, cropped with CSS, rather than fabricated candles or a copied live trading SDK.
- Token discovery uses a real 1920px-wide screenshot. This avoids depending on third-party token-icon gateways (one blocked asset retrieval).
- Original product fonts are embedded inside isolated previews; landing-page Clash Display / General Sans remains unchanged.
- The snapshot frames are sandboxed without scripts and labelled with their capture date. They do not execute orders or connect wallets. The expanded viewer links to the real app.
- Hero, home scroll chapters, Platform, Funded and About reuse the same source previews. Existing token-staking/card concepts remain concepts.
- V10 standalone HTML is unchanged. Current export is review/Profitia-v11.html.

Checks: original choreography and simulation tests pass; all exported inline scripts parse; desktop Platform route mounts four captured views; mobile at 390px has no horizontal page overflow and the expanded interface can pan. Desktop expansion, closing and Trade chapter navigation were verified in Chrome.

Capture compiler: scripts/build-product-captures.py (BeautifulSoup4). Raw captures are local in tmp/product-reference. Compiled self-contained preview documents are dist/assets/product/*.html and their runtime bundle is dist/product-captures.js. Normal standalone export uses the compiled bundle and does not fetch remote assets.

## Multiscreen and scroll verification — 1 December 2026

The home walkthrough is Discover → Trade → Multiscreen. Multiscreen uses an actual 1920 × 1080 capture of BTC, SOL, ETH and XAU charts. The separate funded page retains its funded capture.

Scroll-driven rotation reads the current page position directly; an independent speed limiter was removed because it allowed the page to outrun the animation. The home sequence spans 640vh. Chapter changes occur edge-on with matching translation, depth and scale. The final screen remains flat before the section unpins. Mobile and reduced-motion layouts retain their stacked, unrotated views.

Browser checks used paced and rapid wheel gestures in both directions. 312 sampled positions had no mismatch between scroll progress and active chapter. All three chapters appeared in both directions at both speeds; no sampled pinned dashboard was outside the viewport. Slow passes showed all three flat reading positions. This verifies sequencing and pinning, not a universal frame-rate guarantee on every device.

A finer rapid-scroll repeat (25ms between DOM samples) captured all three flat reading positions in both directions, with zero active-chapter mismatches and zero offscreen pinned dashboards.

## Latest visual updates

- Text-only navbar wordmark; extruded blue P in the hero with an opaque silver orbital crystal that keeps its center clear.
- Platform-matched black surfaces, white text and blue gradient buttons, defined in `dist/platform-theme.css`.
- Shared space background across routes with 340 independently twinkling stars on desktop and 170 on narrow screens. Stars start at staggered illuminated phases and relocate only after fading out.
- Star animations pause with the page motion control and when the tab is hidden. The transient star field is hidden for reduced-motion preferences.
- Updated source and standalone V11 export; V10 unchanged.
