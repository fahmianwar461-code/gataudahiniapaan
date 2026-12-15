# Gift Scrapbook Implementation Plan

**Goal:** Build a responsive gift website that opens an illustrated envelope and reveals a romantic interactive scrapbook.

**Architecture:** Use static HTML, CSS, and JavaScript with no build tool or backend. Keep replaceable gift copy and media IDs together in the JavaScript, reuse local project art, and document the one credited stock image and the official YouTube soundtrack.

**Tech Stack:** HTML, CSS, vanilla JavaScript; local JPEG/PNG assets; optional remote Unsplash image and YouTube embed.

**Spec:** `docs/superpowers/specs/2026-12-06-gift-web-design.md`

## Global Constraints

- Support narrow mobile screens and pointer or touch input.
- Keep the envelope, scrapbook, and decorative art usable with keyboard controls and reduced-motion preferences.
- Do not require a backend or framework.
- Personal photos and message were not supplied; clearly mark sample copy and stock imagery as replaceable.
- Do not start the YouTube player until the visitor chooses to play it.

## Review Focus

- Opening and replaying the envelope must not strand the visitor between the cover and scrapbook.
- The scratch reveal must have a keyboard-accessible reveal button as well as pointer/touch scratching.
- The optional YouTube player must remain consent-driven and have an understandable fallback link.
- A remote Unsplash image failure must fall back to a local project image.
- Layout and controls must remain legible on a narrow screen and with reduced motion.

## Files

- Create `index.html` for the cover, scrapbook sections, controls, and accessible interaction labels.
- Create `styles.css` for the illustrated envelope, burgundy scrapbook, responsive cards, and reduced-motion styles.
- Create `script.js` for the gift content configuration, envelope navigation, on-demand YouTube embed, and scratch reveal.
- Create `ASSETS.md` for the source inventory, photo credit, media reference, and personalization instructions.

## Tasks

### Task 1: Create the static page and content configuration

**Files:** Create `index.html`, `script.js`, and `ASSETS.md`.

- [x] Add semantic cover and scrapbook sections with a button for opening the gift and an accessible replay control.
- [x] Add the scrapbook message, replaceable photo cards, one optional music section, and a scratch reveal with a non-canvas button fallback.
- [x] Put recipient label, message, reveal copy, YouTube video ID, local sticker paths, and stock photo URL in one clearly labeled configuration block.
- [x] Document that `1.jpg` and `Stiker transparan/{Bunga,kucing}` are project assets; credit the Unsplash image and link the official YouTube video.
- [x] Fetch the page, CSS, JavaScript, garden image, and representative stickers from a local static server.

### Task 2: Style the envelope and scrapbook

**Files:** Create `styles.css`; modify `index.html` to link it.

- [x] Create an illustrated envelope cover over the local garden image, with a clear call to open it.
- [x] Create a burgundy scrapbook stage with layered paper cards, floral and cat stickers, and photo-card framing inspired by the video.
- [x] Add responsive layouts for mobile and desktop, visible focus styles, and a reduced-motion mode.
- [ ] Inspect both cover and scrapbook at desktop and narrow viewport sizes. Browser preview could not be started in this environment.

### Task 3: Add gift interactions

**Files:** Modify `script.js`, `index.html`, and `styles.css`.

- [x] Make the envelope button reveal the scrapbook and make replay return to the cover.
- [x] Load the YouTube iframe only after the visitor presses the play button; keep a direct video link available.
- [x] Implement pointer/touch scratch-to-reveal and a keyboard-accessible reveal button.
- [ ] Confirm the reveal can complete by scratching, by the button, and after replaying the gift. Browser preview could not be started in this environment.

### Task 4: Review and handoff

**Files:** Review all created files.

- [x] Start a local static server and verify the page, CSS, JavaScript, garden image, and representative sticker requests.
- [ ] Check a narrow viewport, keyboard navigation, reduced motion, and fallback behavior when the remote photo is unavailable. Browser preview could not be started in this environment.
- [x] Summarize which sample copy and external media the user can replace in `ASSETS.md`.

