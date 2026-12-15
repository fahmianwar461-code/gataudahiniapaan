import { useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

function getPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

export default function ScratchPolaroid({ src, alt, rotation = 0, caption = 'Scratch me!', stickerSrc, stickerSide = 'left', flowerStickerSrc, flowerStickerSide = 'right', isCustom = false }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  const eraseAt = useCallback((event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let context;
    try { context = canvas.getContext('2d'); } catch { return; }
    if (!context) return;
    const point = getPoint(event, canvas);
    const scaleX = canvas.width / (canvas.clientWidth || 1);
    const scaleY = canvas.height / (canvas.clientHeight || 1);
    context.save();
    context.globalCompositeOperation = 'destination-out';
    context.beginPath();
    context.arc(point.x * scaleX, point.y * scaleY, 24 * Math.max(scaleX, scaleY), 0, Math.PI * 2);
    context.fill();
    context.restore();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let context;
    try { context = canvas.getContext('2d'); } catch { return undefined; }
    if (!context) return undefined;

    function paintSilverLayer() {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width || 280));
      const height = Math.max(1, Math.floor(rect.height || 230));
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.globalCompositeOperation = 'source-over';
      const gradient = context.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#aeb2b8');
      gradient.addColorStop(.45, '#e2e4e6');
      gradient.addColorStop(1, '#8b9098');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
      for (let index = 0; index < width * height / 18; index += 1) {
        context.fillStyle = `rgba(255,255,255,${Math.random() * .18})`;
        context.fillRect(Math.random() * width, Math.random() * height, 1.5, 1.5);
      }
    }

    paintSilverLayer();
    window.addEventListener('resize', paintSilverLayer);
    return () => window.removeEventListener('resize', paintSilverLayer);
  }, []);

  const startScratch = (event) => { drawingRef.current = true; eraseAt(event); };
  const moveScratch = (event) => { if (drawingRef.current || event.pointerType === 'mouse') eraseAt(event); };
  const stopScratch = () => { drawingRef.current = false; };

  return (
    <motion.figure className="scratch-polaroid" data-testid="scratch-polaroid" style={{ '--polaroid-rotation': `${rotation}deg` }} whileHover={{ y: -10, rotate: 0 }}>
      {flowerStickerSrc && <img
        className={`scratch-flower-sticker scratch-flower-sticker--${flowerStickerSide}`}
        data-testid="polaroid-flower-sticker"
        src={flowerStickerSrc}
        alt=""
        aria-hidden="true"
      />}
      <div className="scratch-photo-wrap">
        {src ? (
          <>
            <img src={src} alt={alt} />
            {!isCustom && (
              <canvas
                ref={canvasRef}
                className="scratch-canvas"
                data-testid="scratch-canvas"
                aria-label={`Scratch to reveal ${alt}`}
                onPointerDown={startScratch}
                onPointerMove={moveScratch}
                onPointerUp={stopScratch}
                onPointerCancel={stopScratch}
                onPointerLeave={stopScratch}
                onTouchMove={eraseAt}
              />
            )}
          </>
        ) : (
          <div className="scratch-empty-slot" aria-label={`Bingkai kosong ${alt}`}>
            <span aria-hidden="true">📷</span>
            <small>Isi lewat Photobooth</small>
          </div>
        )}
      </div>
      <figcaption>{caption}</figcaption>
      {stickerSrc && <img
        className={`scratch-cat-sticker scratch-cat-sticker--${stickerSide}`}
        data-testid="polaroid-cat-sticker"
        src={stickerSrc}
        alt=""
        aria-hidden="true"
      />}
    </motion.figure>
  );
}
