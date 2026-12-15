# Digital Love Scrapbook React Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a Vite React gift web with three interactive story stages, animated flower wipes, and a scrollable digital scrapbook.

**Architecture:** `App.jsx` owns the stage state and transition handoff. Each scene is a focused component under `src/components/`; shared content and asset paths stay local and reusable. Tailwind handles layout/tokens while Framer Motion handles scene entrance, flower wipe, and micro-interactions.

**Tech Stack:** React, Vite, Tailwind CSS, Framer Motion, Vitest, React Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-06-digital-love-scrapbook-react-design.md`

## Global Constraints

- Stage values are exactly `mailbox`, `pixel-game`, and `scrapbook`.
- Google Fonts in `index.html`: Cormorant Garamond, Press Start 2P, Special Elite, and Caveat.
- Transition component is named `FlowerWipeTransition`.
- Existing source assets remain intact; reusable web copies live under `public/assets/`.
- Reduced motion must shorten/disable decorative animation without blocking stage changes.

## Review Focus

- A keyboard user must be able to open the mailbox, collect game flowers, and continue without pointer-only controls; test in scene component tests.
- A reduced-motion user must still reach the next stage immediately; test transition callback behavior.
- A user clicking a collected flower twice must not inflate the score; test pixel-game state.
- A narrow viewport must keep primary controls reachable; verify with build plus browser smoke check.
- Missing optional media must not block scrapbook rendering; test scrapbook rendering without media playback.

### Task 1: Scaffold Vite, Tailwind, test runner, and asset layout

**Files:**
- Create: `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`
- Create: `src/main.jsx`, `src/index.css`, `src/test/setup.js`
- Create: `public/assets/README.md`
- Modify: `index.html`
- Test: `src/App.test.jsx` (initial failing render contract)

**Interfaces:** Produces the runnable React entry point, test command, and CSS/font foundation used by all later tasks.

- [ ] Write a failing test that imports `App` and expects the mailbox scene label and a button to exist.
- [ ] Run `npm test -- --run src/App.test.jsx`; expect failure because `App.jsx` is not implemented.
- [ ] Add the minimal Vite/Tailwind/Vitest configuration, Google Fonts, and asset README. Keep existing static files untouched.
- [ ] Re-run the test to confirm the harness loads and fails for the missing app contract.

### Task 2: Implement stage state and mailbox scene

**Files:**
- Create: `src/App.jsx`
- Create: `src/components/MailboxScene.jsx`
- Modify: `src/App.test.jsx`

**Interfaces:** `MailboxScene({ onOpen: () => void })`; `App` renders stage-specific scene and starts at `mailbox`.

- [ ] Add tests for initial mailbox render and clicking “Buka surat” initiating a transition request.
- [ ] Verify the tests fail before implementation.
- [ ] Implement `App` stage state and mailbox scene using the existing garden/mailbox asset.
- [ ] Verify focused tests pass.

### Task 3: Add reusable flower wipe transition

**Files:**
- Create: `src/components/FlowerWipeTransition.jsx`
- Modify: `src/App.jsx`, `src/App.test.jsx`

**Interfaces:** `FlowerWipeTransition({ isActive: boolean, onComplete: () => void, reducedMotion?: boolean })`.

- [ ] Test that an active transition calls `onComplete` once and that reduced-motion completes without a long delay.
- [ ] Run the test to observe the expected failure.
- [ ] Implement the Framer Motion overlay with CSS flower petals and a completion callback; connect it to the App stage handoff.
- [ ] Verify mailbox → pixel-game passes.

### Task 4: Implement pixel-game scene and win condition

**Files:**
- Create: `src/components/PixelGameScene.jsx`
- Modify: `src/App.jsx`, `src/App.test.jsx`

**Interfaces:** `PixelGameScene({ onWin: () => void })`; collection target is three unique flowers.

- [ ] Test keyboard/click collection, duplicate protection, score text, and disabled/hidden continue control before winning.
- [ ] Run tests and confirm red state.
- [ ] Implement a small responsive pixel-art board using CSS grid, Press Start 2P typography, and deterministic flower positions.
- [ ] Verify pixel-game tests pass and connect win → flower wipe → scrapbook.

### Task 5: Port the scrapbook scene and local assets

**Files:**
- Create: `src/components/ScrapbookScene.jsx`
- Create: `public/assets/mailbox.jpg` and selected normalized copies from existing stickers/photos
- Modify: `src/index.css`, `src/App.test.jsx`

**Interfaces:** `ScrapbookScene()` renders a scrollable scrapbook with hero, memory cards, letter, secret reveal, and optional media control.

- [ ] Test scrapbook headings, memory cards, reveal button, and safe rendering when media is not available.
- [ ] Run tests to confirm missing component behavior.
- [ ] Implement the scrapbook using Caveat/Special Elite typography, local assets, responsive Tailwind layout, and an accessible reveal interaction.
- [ ] Verify tests pass and remove dependency on the old static DOM.

### Task 6: Responsive polish, accessibility, and full verification

**Files:**
- Modify: `src/index.css`, `src/components/*.jsx`, `index.html`
- Test: `src/App.test.jsx`, component tests as needed

- [ ] Add tests for keyboard activation, reduced motion, and replay/reset from scrapbook to mailbox if replay is included.
- [ ] Run the full test suite and fix failures.
- [ ] Run `npm run build` and inspect output for compilation errors.
- [ ] Run `npm run dev` or preview and perform a browser smoke check across all three stages and a narrow viewport.
- [ ] Run diagnostics on changed files and record any environment limitations honestly.
