# Gift web assets

## Project assets

- `1.jpg` — illustrated garden and mailbox cover art.
- `Stiker transparan/Bunga/` — transparent flower stickers used in the envelope and scrapbook.
- `Stiker transparan/kucing/` — transparent cat stickers used as scrapbook decoration.

## External media

- Cherry blossom petals photo: [Buddy AN on Unsplash](https://unsplash.com/photos/fallen-cherry-blossoms-cover-the-ground-Zz4GlBSskFQ). Used as a replaceable scrapbook card image. The [Unsplash license](https://unsplash.com/license) allows free use; attribution is not required, but a visible credit is included on the page.
- Optional song player: [Ed Sheeran — Perfect (official YouTube video)](https://www.youtube.com/watch?v=2Vv-BfVoq4g), shown in the attached reference video. It loads only after the visitor selects “Putar lagu.”

## Personalization

Change the `giftContent` object near the top of `script.js` to replace the recipient name, sender name, letter, secret message, song title, YouTube video ID, and photo cards. Replace sample cards with your own photos when you have them.

The page itself is static and local, but the Unsplash photo and YouTube player need an internet connection. If the photo cannot load, the scrapbook uses the local garden illustration instead.
