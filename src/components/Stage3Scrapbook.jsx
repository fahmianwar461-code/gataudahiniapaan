import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ScratchPolaroid from './ScratchPolaroid';
import ScratchLetterNote from './ScratchLetterNote';
import PolaroidPhotobooth from './PolaroidPhotobooth';
import PhotostripBuilder from './PhotostripBuilder';
import MemoryMap from './MemoryMap';
import CursorSplash from './CursorSplash';
import CursorStickerTrail from './CursorStickerTrail';
import letterPaper from '../../Dear You.png';
import kuningVideo from '../../KUNINGVID.mp4';
import footerFlower from '../../flow123.png';
import footerFlowerAccent from '../../Stiker Bunga/flow.png';
import footerRoseAccent from '../../Stiker Bunga/flow1.png';

const photos = [
  { src: '', alt: 'Kenangan pertama', caption: 'Polaroid #1 🌸', rotation: -4 },
  { src: '', alt: 'Kenangan kedua', caption: 'Polaroid #2 🌸', rotation: 3 },
  { src: '', alt: 'Kenangan ketiga', caption: 'Polaroid #3 🌸', rotation: -2 },
  { src: '', alt: 'Kenangan keempat', caption: 'Polaroid #4 🌸', rotation: 5 },
  { src: '', alt: 'Kenangan kelima', caption: 'Polaroid #5 🌸', rotation: -5 },
];

const stickers = [
  { src: '/assets/cat-sticker.png', alt: 'Stiker kucing lucu', className: 'stage3-cat-sticker' },
  { src: '/assets/flower-sticker.png', alt: 'Stiker bunga', className: 'stage3-flower-sticker stage3-flower-one' },
  { src: '/assets/flower-sticker.png', alt: 'Stiker bunga kecil', className: 'stage3-flower-sticker stage3-flower-two' },
];

const catStickerImages = Object.entries(import.meta.glob('../../kucing3/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
}))
  .sort(([first], [second]) => first.localeCompare(second))
  .map(([, src]) => src);

const backgroundCatStickerImages = Object.entries(import.meta.glob('../../Stiker transparan/kucing/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
}))
  .sort(([first], [second]) => first.localeCompare(second))
  .map(([, src]) => src);

const mediaFlowerStickers = Object.entries(import.meta.glob('../../Stiker Bunga/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
}))
  .sort(([first], [second]) => first.localeCompare(second))
  .map(([path, src]) => ({ path, src }));

const polaroidFlowerImages = mediaFlowerStickers.map((item) => item.src);

const backgroundCatStickerPlacements = [
  { id: 'header', className: 'stage3-bg-cat--header' },
  { id: 'media', className: 'stage3-bg-cat--media' },
  { id: 'memories', className: 'stage3-bg-cat--memories' },
  { id: 'letter', className: 'stage3-bg-cat--letter' },
  { id: 'map', className: 'stage3-bg-cat--map' },
];

function getRandomPolaroidStickers() {
  const shuffledStickers = [...catStickerImages];
  for (let index = shuffledStickers.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffledStickers[index], shuffledStickers[randomIndex]] = [shuffledStickers[randomIndex], shuffledStickers[index]];
  }

  return photos.map((_, index) => ({
    src: shuffledStickers[index],
    side: Math.random() < .5 ? 'left' : 'right',
  }));
}

function getRandomPolaroidFlowerStickers() {
  const shuffled = [...polaroidFlowerImages];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return photos.map((_, index) => ({
    src: shuffled[index],
    side: Math.random() < 0.5 ? 'left' : 'right',
  }));
}

function getRandomBackgroundCatStickers() {
  const shuffledStickers = [...backgroundCatStickerImages];
  for (let index = shuffledStickers.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffledStickers[index], shuffledStickers[randomIndex]] = [shuffledStickers[randomIndex], shuffledStickers[index]];
  }

  return backgroundCatStickerPlacements.map((placement, index) => ({
    ...placement,
    src: shuffledStickers[index],
  }));
}

const SPOTIFY_TRACK_ID = '6ne24uxM9G8RtBlPy4fPRd';
const SPOTIFY_START_SECONDS = 56;
const SPOTIFY_EMBED_URL = `https://open.spotify.com/embed/track/${SPOTIFY_TRACK_ID}?utm_source=generator&t=${SPOTIFY_START_SECONDS}`;

function SpotifyTrackEmbed() {
  const containerRef = useRef(null);
  const hasSeekedOnPlayRef = useRef(false);

  useEffect(() => {
    const targetEl = containerRef.current;
    if (!targetEl) return undefined;

    let cancelled = false;
    let controllerRef = null;

    function initController(IFrameAPI) {
      if (cancelled || !containerRef.current || !IFrameAPI?.createController) return;
      IFrameAPI.createController(
        containerRef.current,
        {
          uri: `spotify:track:${SPOTIFY_TRACK_ID}`,
          width: '100%',
          height: 80,
        },
        (EmbedController) => {
          if (cancelled) return;
          controllerRef = EmbedController;
          EmbedController.addListener?.('playback_update', (event) => {
            const data = event?.data;
            if (!data || data.isPaused || hasSeekedOnPlayRef.current) return;
            hasSeekedOnPlayRef.current = true;
            if (typeof data.position === 'number' && data.position < (SPOTIFY_START_SECONDS - 1) * 1000) {
              EmbedController.seek?.(SPOTIFY_START_SECONDS);
              EmbedController.play?.();
            }
          });
        },
      );
    }

    if (window.SpotifyIframeApi) {
      initController(window.SpotifyIframeApi);
    } else {
      const prevReady = window.onSpotifyIframeApiReady;
      window.onSpotifyIframeApiReady = (IFrameAPI) => {
        window.SpotifyIframeApi = IFrameAPI;
        prevReady?.(IFrameAPI);
        initController(IFrameAPI);
      };
      if (!document.querySelector('script[src="https://open.spotify.com/embed/iframe-api/v1"]')) {
        const script = document.createElement('script');
        script.src = 'https://open.spotify.com/embed/iframe-api/v1';
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      controllerRef?.destroy?.();
    };
  }, []);

  return (
    <div ref={containerRef} className="stage3-spotify-embed-wrap">
      <iframe
        title="Spotify compact player"
        src={SPOTIFY_EMBED_URL}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
    </div>
  );
}

function Stage3BackgroundCat({ sticker }) {
  return <img className={`stage3-background-cat ${sticker.className}`} src={sticker.src} alt="" aria-hidden="true" data-testid="stage3-background-cat-sticker" loading="lazy" decoding="async" />;
}

export default function Stage3Scrapbook({ onReplay }) {
  const polaroidStickers = useMemo(getRandomPolaroidStickers, []);
  const polaroidFlowerStickers = useMemo(getRandomPolaroidFlowerStickers, []);
  const backgroundCatStickers = useMemo(getRandomBackgroundCatStickers, []);
  const [polaroidPhotos, setPolaroidPhotos] = useState(photos);

  const handleCapturePhoto = useCallback((slotIndex, { src, caption }) => {
    setPolaroidPhotos((prev) =>
      prev.map((item, idx) => (idx === slotIndex ? { ...item, src, caption, isCustom: true } : item)),
    );
  }, []);

  const handleResetPhoto = useCallback((slotIndex) => {
    setPolaroidPhotos((prev) =>
      prev.map((item, idx) => (idx === slotIndex ? photos[slotIndex] : item)),
    );
  }, []);

  return (
    <main className="stage3-scrapbook">
      <CursorSplash />
      <CursorStickerTrail />
      <nav className="stage3-nav"><span>🌸 SEMPRO CELEBRATION SCRAPBOOK</span><button type="button" onClick={onReplay}>↶ mulai lagi</button></nav>
      <section className="stage3-collage-header">
        <p className="stage3-eyebrow">CHAPTER 03 / SELAMAT SEMPRO PIII</p>
        <h1><span>SELAMAT MENYELESAIKAN</span><strong>SEMPRONYA PIII!!!😁</strong></h1>
        <p className="stage3-hand-note">langkah pertama menuju gelar sarjana yang diimpikan 🌸</p>
        {stickers.map((sticker) => <motion.img key={sticker.className} className={`stage3-sticker ${sticker.className}`} src={sticker.src} alt={sticker.alt} whileHover={{ scale: 1.14, rotate: 0, y: -8 }} />)}
        <Stage3BackgroundCat sticker={backgroundCatStickers[0]} />
      </section>

      <section className="stage3-media-section" aria-labelledby="stage3-media-title">
        <Stage3BackgroundCat sticker={backgroundCatStickers[1]} />
        <p className="stage3-section-label">01 / soundtrack perayaan</p>
        <h2 id="stage3-media-title">Selamat Liburan yee😌</h2>
        <div className="stage3-video-frame">
          <span className="stage3-washi stage3-washi-left" aria-hidden="true" />
          <span className="stage3-washi stage3-washi-right" aria-hidden="true" />
          <img className="stage3-media-flower stage3-media-flower--youtube-top" src={mediaFlowerStickers[0].src} alt="" aria-hidden="true" data-testid="media-frame-flower" />
          <img className="stage3-media-flower stage3-media-flower--youtube-top-accent" src={mediaFlowerStickers[1].src} alt="" aria-hidden="true" data-testid="media-frame-flower" />
          <img className="stage3-media-flower stage3-media-flower--youtube-bottom" src={mediaFlowerStickers[2].src} alt="" aria-hidden="true" data-testid="media-frame-flower" />
          <div className="stage3-video-inner"><video src={kuningVideo} title="Video Digital" controls playsInline preload="metadata" /></div>
          <p>putar &amp; nikmati momen hari ini 🌸</p>
        </div>
        <div className="stage3-spotify-card"><img className="stage3-media-flower stage3-media-flower--spotify-top" src={mediaFlowerStickers[3].src} alt="" aria-hidden="true" data-testid="media-frame-flower" /><img className="stage3-media-flower stage3-media-flower--spotify-bottom" src={mediaFlowerStickers[4].src} alt="" aria-hidden="true" data-testid="media-frame-flower" /><span className="stage3-vinyl" aria-hidden="true">♫</span><div><p className="stage3-section-label">02 / Satu lagu untuk hari ini</p><h3>Putar musik  ini 🌸</h3></div><SpotifyTrackEmbed /></div>
      </section>

      <section className="stage3-memory-section" aria-labelledby="stage3-memory-title">
        <Stage3BackgroundCat sticker={backgroundCatStickers[2]} />
        <p className="stage3-section-label">03 / jejak perjalanan</p>
        <h2 id="stage3-memory-title">Sudah waktunya tutup itu laptop</h2>
        <p className="stage3-memory-intro">Gosok pelan-pelan permukaan perak di setiap foto, atau pakai photobooth di bawah untuk mengisinya dengan fotomu.</p>
        <PolaroidPhotobooth
          photos={polaroidPhotos}
          onCapture={handleCapturePhoto}
          onResetSlot={handleResetPhoto}
        />
        <div className="stage3-polaroid-grid">{polaroidPhotos.map((photo, index) => <ScratchPolaroid key={`${photo.alt}-${index}`} {...photo} stickerSrc={polaroidStickers[index].src} stickerSide={polaroidStickers[index].side} flowerStickerSrc={polaroidFlowerStickers[index].src} flowerStickerSide={polaroidFlowerStickers[index].side} />)}</div>
        <PhotostripBuilder photos={polaroidPhotos} />
      </section>
      <section className="stage3-letter-note" aria-label="Surat Dear You">
        <ScratchLetterNote src={letterPaper} alt="Dear You, surat berisi pesan dan ilustrasi kucing" />
        <Stage3BackgroundCat sticker={backgroundCatStickers[3]} />
      </section>
      <div className="stage3-map-wrap">
        <MemoryMap />
        <Stage3BackgroundCat sticker={backgroundCatStickers[4]} />
      </div>
      <div className="stage3-footer-flower-arrangement" role="group" aria-label="Hiasan bunga">
        <img className="stage3-footer-flower-accent" data-testid="stage3-footer-flower-accent" src={footerFlowerAccent} alt="" aria-hidden="true" />
        <img className="stage3-bouquet" src={footerFlower} alt="Buket bunga pastel" data-testid="stage3-footer-flower" />
        <img className="stage3-footer-flower-accent stage3-footer-rose-accent" data-testid="stage3-footer-flower-accent" src={footerRoseAccent} alt="" aria-hidden="true" />
      </div>
      <footer className="stage3-footer">dirayakan dengan sepenuh... <span>🌸</span></footer>
    </main>
  );
}
