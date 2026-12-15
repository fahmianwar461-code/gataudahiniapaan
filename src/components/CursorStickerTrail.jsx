import { useEffect, useRef, useState } from 'react';
import flowerStickerOne from '../../Stiker transparan/Bunga/Gemini_Generated_Image_1yxzta1yxzta1yxz_stiker_03.png';
import flowerStickerTwo from '../../Stiker transparan/Bunga/Gemini_Generated_Image_bibd6abibd6abibd_stiker_15.png';
import catStickerOne from '../../Stiker transparan/kucing/Gemini_Generated_Image_b7e93cb7e93cb7e9_stiker_03.png';
import catStickerTwo from '../../Stiker transparan/kucing/Gemini_Generated_Image_b7e93cb7e93cb7e9_stiker_15.png';

const TRAIL_STICKERS = [flowerStickerOne, flowerStickerTwo, catStickerOne, catStickerTwo];
const MIN_DISTANCE = 22;
const MIN_INTERVAL = 50;
const PARTICLE_DURATION = 950;

export default function CursorStickerTrail() {
  const [particles, setParticles] = useState([]);
  const nextId = useRef(0);
  const lastPointer = useRef(null);
  const timers = useRef(new Map());

  useEffect(() => {
    const handlePointerMove = (event) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

      const now = performance.now();
      const previous = lastPointer.current;
      if (previous && (Math.hypot(event.clientX - previous.x, event.clientY - previous.y) < MIN_DISTANCE || now - previous.time < MIN_INTERVAL)) return;

      lastPointer.current = { x: event.clientX, y: event.clientY, time: now };
      const id = nextId.current++;
      const particle = {
        id,
        src: TRAIL_STICKERS[Math.floor(Math.random() * TRAIL_STICKERS.length)],
        x: event.clientX,
        y: event.clientY,
        size: 30 + Math.random() * 10,
        rotation: `${Math.round(Math.random() * 50 - 25)}deg`,
      };
      setParticles((current) => [...current.slice(-17), particle]);

      const timer = window.setTimeout(() => {
        setParticles((current) => current.filter((item) => item.id !== id));
        timers.current.delete(id);
      }, PARTICLE_DURATION);
      timers.current.set(id, timer);
    };

    window.addEventListener('pointermove', handlePointerMove);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current.clear();
    };
  }, []);

  return (
    <div className="cursor-sticker-trail" aria-hidden="true">
      {particles.map(({ id, src, x, y, size, rotation }) => (
        <img
          className="cursor-sticker-particle"
          key={id}
          src={src}
          alt=""
          style={{ left: x, top: y, width: size, '--particle-rotation': rotation }}
        />
      ))}
    </div>
  );
}
