# Gift Web Design

## Intent

Create a personal, romantic gift website inspired by the attached video. The experience should feel like opening a handmade digital scrapbook and work well on phones and desktop browsers. The user approved the single-page scrapbook direction and asked us to proceed with available project materials, supplementing from public sources if useful.

## Goals

- Open with an envelope that the visitor can tap to reveal the gift.
- Present a scrapbook with photo cards, a personal message, music controls, and at least one surprise reveal interaction inspired by the video's scratch cards.
- Use the existing floral background and transparent flower and cat stickers as decoration where they fit.
- Keep content easy to replace so the recipient's name, photos, song, and message can be personalized.

## Non-goals

- Recreate the full flower catching game or every transition shown in the video.
- Upload or publish the site to an external service.
- Invent personal photos or claim generic stock imagery depicts the recipient. Use clearly replaceable sample content because no personal photos or message were supplied.

## Constraints

- The project currently contains image assets but no web application or framework.
- Deliver a static web experience that can be opened locally, with no backend requirement. Public stock media and the optional YouTube player require internet access; the core page and project images remain local.
- Support narrow mobile screens and pointer or touch input.

## Approaches

1. **Single-page interactive scrapbook (recommended default):** an envelope opening leads into a scrapbook page with music, photo cards, a message, and a scratch reveal. This keeps the video's most personal portion and is straightforward to navigate.
2. **Multi-stage experience:** envelope, flower mini-game, then scrapbook. This follows more of the video's sequence but adds a separate game and more screens.

The user selected the recommended single-page scrapbook direction. The flower catching mini-game is out of scope.

## Proposed behavior and visual direction

- Use the existing illustrated garden background (`1.jpg`) and transparent flower and cat stickers for a soft, handmade look.
- Show a centered envelope with a short invitation. Opening it reveals the scrapbook without a page reload.
- Arrange photos as overlapping paper cards with captions, a personal message, an optional music player, and a scratch-to-reveal card.
- Provide a visible way to replay or revisit the opened gift, and keep all interactions usable by touch.
- Store replaceable copy, photo references, and the song video ID in a small, clearly labeled content area so personalization does not require editing interaction logic.
- Supplement the missing photo texture with a credited flower photograph from Unsplash. Use the official Ed Sheeran “Perfect” YouTube video as the optional soundtrack because it appears in the reference; start playback only after a visitor presses play.

## Builder discretion

- Choose the lightest implementation compatible with the current repository; there is no existing framework to preserve. A static HTML, CSS, and JavaScript site is the default.
- Use replaceable sample text and project or stock imagery where personal assets are missing; identify them in an asset note.
- Choose responsive scrapbook layout details and animation timing to fit the supplied assets.
