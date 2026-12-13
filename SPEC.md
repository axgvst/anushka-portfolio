# BUILD SPEC — Anushka Bharadwaj · Dark Gallery Portfolio

You are building a production-quality React 18 + Vite 5 + TypeScript single-page site in THIS folder.
Dependencies are ALREADY installed (react, react-dom, vite, @vitejs/plugin-react, typescript, @types/*). There is NO network: do not npm install anything new. No other libraries — hand-write all animation (requestAnimationFrame, Canvas 2D / WebGL, CSS).

## Hard content rule
ALL copy must come from src/content.ts (already written, verified). Import from it. Do not write any new factual claims, metrics, companies, dates, or testimonials. Short UI labels (e.g. "Enter Exhibition", "Scroll", "Read dossier", "Close", "Prev", "Next", section titles like "Curatorial Note", "Experience", "Selected Work", "Education, Capabilities & Contact", plaque labels "Context", "Challenge", "Approach", "Outcomes") are fine. Never show a phone number or ZIP code.

## Files to create
- index.html (title "Anushka Bharadwaj — Portfolio", meta description using the positioning line, Google Fonts link: Cormorant Garamond (300,400,500,600 + italics), Inter (300,400,500), IBM Plex Mono (400,500); theme-color #090b0f; favicon as inline SVG data URI)
- vite.config.ts with base: './' and react plugin
- tsconfig.json (+ tsconfig.node.json if needed) — strict, noEmit, moduleResolution "bundler", jsx react-jsx. The script "npm run build" = "tsc -b && vite build" must pass with zero errors (simplest: a single non-composite tsconfig.json with include ["src", "vite.config.ts"] and noEmit true; verify tsc -b accepts it, else adjust the build script to "tsc --noEmit && vite build").
- src/main.tsx, src/App.tsx, src/styles.css, src/vite-env.d.ts, components under src/components/, hooks under src/hooks/
- .github/workflows/deploy.yml — GitHub Actions Pages deploy on push to main + workflow_dispatch (actions/checkout@v4, actions/setup-node@v4 node 20 with npm cache, npm ci, npm run build, actions/configure-pages@v5, actions/upload-pages-artifact@v3 path ./dist, actions/deploy-pages@v4; permissions pages: write, id-token: write, contents: read; concurrency group "pages").
- public/.nojekyll (empty file)
- README.md (short: dev/build/deploy instructions)
- All asset URLs relative: reference the portrait as import.meta.env.BASE_URL + "images/anushka-portrait.jpg" (file already exists at public/images/anushka-portrait.jpg, 864x1152, near-black background, woman with long dark hair in a black blazer, pearl studs).

## Design tokens (locked)
--bg #090b0f; --bg-2 #0e1015; --ink #f3efe6 (alabaster); --stone #a49e93; --gold #d4b896; --line rgba(243,239,230,0.12).
Serif display: "Cormorant Garamond". Sans body: "Inter". Indices/labels: "IBM Plex Mono" (uppercase, letter-spacing .2–.35em, 10–12px).
Mood: moody, museum-grade, minimalist yet classical. Generous whitespace, hairline rules, corner crosshair "+" marks at frame corners, subtle film grain overlay (SVG noise, very low opacity), slow eased reveals (cubic-bezier(.16,1,.3,1)). Accessible contrast (secondary text no darker than #a49e93 on #090b0f; main copy uses --ink).

## Sections & behavior

### 0. Opener — Pull-Tag-to-Enter curtain (components/Opener.tsx)
- Full-viewport obsidian curtain (fixed, top z-index), faint vertical velvet folds (CSS gradients), centered name in Cormorant (profile.name) and profile.positioning in mono below it. A tiny mono caption like "A PORTFOLIO EXHIBITION" is fine.
- A refined museum tag (card ~110x170px, alabaster card with gold hairline inner border, punched hole, mono "PULL TO ENTER", serif monogram "A.B.") hangs from the top edge center on an SVG string (quadratic bezier from top edge to the tag hole). The tag sways gently at idle.
- Pointer drag (pointer events + setPointerCapture; touch-action: none on the tag) pulls the tag down. Displayed offset = dy / (1 + dy / 300) where dy = raw drag distance (>= 0). The string stretches; slight horizontal follow of the pointer and tag rotation.
- On release: if displayed offset < 120 → spring back with a damped spring (rAF physics with slight overshoot). If >= 120 → the string snaps: upper string segment recoils upward, the tag falls off-screen with gravity + rotation, then the curtain reveals (two halves part left/right, or lifts with clip-path) over ~1.1s, then the opener unmounts and calls onEnter().
- A single click/tap on the tag (movement < 6px) triggers the same snap-and-reveal. A visible subtle real <button> "Enter Exhibition →" near the bottom does the same (keyboard focusable). Escape and Enter keys also enter.
- URL ?skipIntro=1 skips the opener entirely (no flash). prefers-reduced-motion: no physics, a click just fades the curtain out quickly.
- Lock body scroll while the opener is visible.

### 1. Fixed chrome (components/Chrome.tsx) + custom cursor (components/Cursor.tsx)
- Top-left: "ANUSHKA BHARADWAJ" mono, tracked .32em, small. Top-right nav: "01 About · 02 Experience · 03 Work · 04 Contact" anchor links to #about #experience #work #contact with smooth scroll; active section highlighted gold (IntersectionObserver). A 1px gold scroll-progress hairline across the very top (transform scaleX).
- A thin inset viewport frame hairline (gallery mat) with tiny "+" crosshair marks at the four corners (pointer-events none). Subtle.
- Mobile (<760px): nav shows only compact numbers "01 02 03 04" (or an "Index" toggle). Must never overlap the name.
- Custom cursor only when matchMedia('(hover: hover) and (pointer: fine)') and not reduced motion: hollow 34px ring (1px alabaster ~50%) lerping behind + 5px solid dot that follows exactly; ring scales ~1.8 and turns gold over a, button, [data-cursor] elements. Only then set cursor: none on html. Hide when pointer leaves window.

### 2. Hero (components/Hero.tsx) with ParticlePortrait (components/ParticlePortrait.tsx) — THE CENTERPIECE
- Desktop: asymmetric two columns. Left: mono index "Nº 001 — Portrait of the Candidate", huge Cormorant display name on two lines "Anushka" / "Bharadwaj" (second line italic; ~clamp(64px, 9vw, 150px); light weight), thin gold rule, positioning line "Product · Marketing · Operations — SCU MBA '28", location "San Jose, CA" in mono, and a hairline scroll cue (vertical 1px line with a gold dot travelling down + mono "SCROLL"). Right: the portrait inside a museum frame (hairline border, inner mat padding, corner +) with a small mono plaque under it: "Anushka Bharadwaj — Interactive portrait, canvas, 2026" and a hint "Move across the portrait" (UI). Soft warm gallery spotlight (radial gradient) above the frame.
- Mobile: stacked, portrait first (~86vw wide), then name. Must fit without overflow.
- ParticlePortrait (Canvas 2D with ImageData pixel splatting is recommended for performance; must be bug-free):
  - Load the image. Canvas backing size = CSS size × min(devicePixelRatio, 2). Keep the 3:4 aspect.
  - At rest: draw the actual image crisply so the likeness is sharp and luminous, with a gentle ambient "breathing" warm light (very subtle) and small pointer parallax (few px, lerped). 
  - Sample the image into particles on a grid (step ~3–4 CSS px; skip near-black pixels with luminance < ~14; aim 10k–25k particles). Typed arrays: home x/y, pos x/y, vel x/y, packed RGBA color.
  - Pointer moving over the canvas (pointermove, including touch drag): particles within radius (~110 CSS px, scaled) get an outward impulse proportional to pointer speed and proximity (falloff), plus a tangential swirl component for an organic fluid feel, plus slight randomness. Physics per frame: v += (home - p) * k (~0.04); v *= damping (~0.87); p += v.
  - Rendering: maintain activity (0..1) = rises when particles displaced, decays when settled. When settled → draw crisp image only (and the rAF can idle). When active → draw the base image with the disturbed areas faded out (e.g. draw image at alpha (1 - activity*0.9)) and splat all particles into an ImageData (Uint32Array view) at their current positions with their colors (2x2 px at backing resolution), putImageData to an offscreen canvas, drawImage it on top. Fast-moving particles add warm-gold glints: draw a small number (cap ~300) of tiny gold dots (#d4b896 / #f6e3c4) with globalCompositeOperation 'lighter' at low alpha.
  - Pointer leaves → particles spring back gracefully; when max displacement < 0.35 px for ~20 frames, cross-fade back to crisp image and stop the heavy loop.
  - One-time assembly intro when the hero first becomes visible after entering (prop "start" boolean): particles begin scattered (random offset 60–220 px, drifting) and flow home over ~1.6s, then crisp image fades in. Skip if reduced motion.
  - ResizeObserver, DPR-aware, pause when tab hidden or canvas offscreen (IntersectionObserver).
  - prefers-reduced-motion: static crisp image only.
  - Wrapper exposes data-active="true|false" reflecting activity (for QA), role="img", aria-label="Stylized portrait of Anushka Bharadwaj".

### 3. 01 · Curatorial Note (section#about, components/About.tsx)
- Asymmetric editorial layout: left narrow column mono "01 — Curatorial Note"; right wide column: curatorialNote.lede as large Cormorant italic pull quote, then curatorialNote.paragraphs in Inter at ~62ch measure, first paragraph with a Cormorant drop cap. A "wall label" fact card (hairline border, corner +) listing curatorialNote.facts as label/value rows. profile.summary may appear as a quieter secondary paragraph labeled "In her words" (it is her verified résumé summary).
- Reveal-on-scroll (IntersectionObserver adds .is-in; translateY 24px→0, opacity, staggered). Content must be visible if JS observers fail (e.g. no-JS fallback not needed, but make sure items still reveal when scrolled to quickly; use threshold 0.15 and also reveal anything already above the viewport).

### 4. 02 · Experience — Interactive Timeline Rail (section#experience, components/Experience.tsx)
- Desktop: two panes. Left: vertical rail (1px hairline) with a marker per role from experience[] (dates mono, org serif, title sans). Hover/focus/click selects a role: marker becomes a glowing gold dot, row shifts slightly right, a gold progress segment animates along the rail to that marker. Right: sticky "detail plaque" (hairline frame, corner crosshairs) that cross-fades to show the selected role: org, title, place, dates, em-dash bullet points. Default: first role. Rows are buttons (aria-pressed).
- Floating preview: on row hover (desktop), a small floating monogram disc (org initials) + dates follows the cursor near the row.
- Mobile: accordion rail, no sticky panel.

### 5. 03 · Selected Work — Horizontal Scroll-Driven Exhibition (section#work, components/Work.tsx + components/Dossier.tsx)
- Desktop (>= 900px and not reduced motion): a tall wrapper with a sticky 100vh viewport; vertical scroll progress through the wrapper maps to translateX of a horizontal track of 5 museum-framed case-study plaques (work[]). Lerped rAF for smoothness. Header: "03 — Selected Work", mono counter like "II / V", thin progress bar, Prev/Next buttons (scroll window to matching position smoothly).
- Each plaque (a <button>): tall card (~min(540px, 40vw) wide, ~66vh tall), framed with hairline + inner mat; a generative abstract "artwork" panel (CSS/SVG composition: arcs, gold circle, architectural lines — distinct per plaque, no text claims) in the upper part; below: roman numeral index in Cormorant, title (serif), subtitle, medium (mono stone), dates, "Read dossier →". Hover: frame brightens, artwork shifts subtly.
- Mobile/tablet (< 900px) or reduced motion: native horizontal scroll-snap carousel with swipe + Prev/Next buttons.
- Clicking a plaque opens Dossier: right slide-in drawer (width min(620px, 94vw)), background rgba(14,16,21,0.72) + backdrop-filter: blur(22px) saturate(1.1), hairline left border, scrim behind that closes on click. Content: numeral, title, subtitle, medium, dates, sections Context / Challenge / Approach (list) / Outcomes (list), Prev/Next case nav. Close × button, Escape closes, focus trap, focus returns to the plaque, body scroll locked while open. role="dialog" aria-modal="true" aria-labelledby. translateX(100%)→0 with the signature easing; content staggers in.

### 6. 04 · Education, Capabilities & Contact (section#contact, components/Contact.tsx)
- Education: two wall-label cards from education[].
- Capabilities: three columns — Practice, Tools, Credentials — hairline-separated lists from capabilities.
- Contact: big Cormorant "Let's talk.", email as a large underlined mailto link, LinkedIn link (target _blank rel noopener noreferrer), "San Jose, CA" mono. Footer hairline: "© 2026 Anushka Bharadwaj" + "Back to top ↑".

## Quality bar
- Zero TypeScript errors; zero console errors/warnings at runtime; no failed requests (only external requests are Google Fonts).
- 60fps feel; no horizontal page overflow on mobile (use overflow-x: clip on html/body — NOT hidden — so position: sticky keeps working).
- prefers-reduced-motion respected everywhere.
- Semantic HTML landmarks, focus-visible styles (gold outline), alt/aria.
- Clean organized code with small hooks (useReducedMotion, useInView, etc.).

When done, run "npm run build" and fix until it succeeds with zero errors. Reply with a concise summary.
