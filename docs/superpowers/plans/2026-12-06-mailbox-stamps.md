# Mailbox Stamps Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the first landing stage as a flower-garden stamp puzzle that sends the sealed envelope to the mailbox after three stamps are attached.

**Architecture:** Keep the stage contract unchanged (`MailboxScene({ onOpen })`). Copy source images into public assets, make `MailboxScene` own selected-stamp and delivery state, and use CSS/Framer Motion for the visual layout and final flight animation.

**Tech Stack:** React, Framer Motion, CSS, Vitest, Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-06-mailbox-stamp-design.md`

## Global Constraints

- Use `taman bunga.jpg` for the landing background.
- Provide six cat-stamp choices and require exactly three attached stamps.
- Support click and drag-and-drop, with keyboard activation retained.
- Call `onOpen` once only after the delivery animation completes.
- Preserve Stage 2 and Stage 3 behavior.

## Review Focus

- Duplicate click/drag selection must not fill multiple slots: covered by the component test.
- A fourth choice must be disabled/ignored: covered by the component test.
- Delivery must not start before three stamps: covered by the component test.
- Touch/pointer interaction must not rely only on native HTML5 drag: covered by the pointer handler implementation and browser smoke check.
- Reduced-motion users still need a completed flow: covered by the CSS reduced-motion rule and callback timer path.

### Task 1: Stage assets and failing interaction tests

**Files:**
- Create: `public/assets/mailbox.jpg`
- Create: `public/assets/stamps/11.png` through `66.png`
- Modify: `src/components/MailboxScene.test.jsx`

- [ ] Copy the source mailbox and six stamp images into public paths used by the component.
- [ ] Add tests for initial six choices, click selection, duplicate prevention, and `onOpen` after the third stamp.
- [ ] Run the focused test and confirm the new behavior fails before implementation.

### Task 2: Implement the stamp puzzle and delivery animation

**Files:**
- Modify: `src/components/MailboxScene.jsx`
- Modify: `src/index.css`

- [ ] Render the garden background, separate envelope, mailbox, three slots, and six stamp options.
- [ ] Implement click, keyboard, HTML drag/drop, and pointer/touch drop selection using a unique three-item selection array.
- [ ] Mark the envelope sealed at three stamps and call `onOpen` once after the Framer Motion/CSS delivery duration.
- [ ] Add responsive layout, blending for the supplied mailbox image, and delivery keyframes.

### Task 3: Verify the complete story

**Files:**
- Modify: `src/components/MailboxScene.test.jsx` only if assertions need stabilization.

- [ ] Run the full Vitest suite.
- [ ] Run the production build.
- [ ] Open the Vite URL and smoke-test the landing flow through Stage 2.
