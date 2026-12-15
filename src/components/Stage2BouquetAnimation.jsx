import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BOUQUET_COLS, BOUQUET_GRID, BOUQUET_PALETTE, BOUQUET_ROWS } from './bouquetPixelData';

const CAPTION_TEXT = 'F O R   Y O U   ✿';

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function buildBouquetParticles() {
  const particles = [];
  for (let row = 0; row < BOUQUET_ROWS; row += 1) {
    const line = BOUQUET_GRID[row];
    for (let col = 0; col < BOUQUET_COLS; col += 1) {
      const ch = line[col];
      if (ch === '.') continue;
      const paletteIdx = ch.charCodeAt(0) - 65;
      const color = BOUQUET_PALETTE[paletteIdx];
      // Bottom rows start rising first; upper rows follow smoothly
      const fromBottom = 1 - row / BOUQUET_ROWS;
      const jitter = ((col * 17 + row * 31) % 13) * 0.009;
      const startAt = Math.min(0.62, fromBottom * 0.52 + jitter);
      particles.push({
        col,
        row,
        color,
        startAt,
        duration: 0.34,
        swayAmp: (((col * 13 + row * 7) % 9) - 4) * 3.5,
        shimmer: (col * 7 + row * 11) % 23 === 0,
      });
    }
  }
  return particles;
}

export default function Stage2BouquetAnimation({ onContinue }) {
  const canvasRef = useRef(null);
  const [captionCount, setCaptionCount] = useState(0);
  const [readyToContinue, setReadyToContinue] = useState(false);

  const bouquetParticles = useMemo(buildBouquetParticles, []);
  const stars = useMemo(
    () =>
      Array.from({ length: 220 }, (_, i) => ({
        rx: ((i * 73 + 19) % 1000) / 1000,
        ry: ((i * 47 + 31) % 1000) / 1000,
        size: i % 10 === 0 ? 2.4 : 1.5,
        sparkle: i % 18 === 0,
        tint: i % 3 === 0 ? '186, 230, 253' : i % 11 === 0 ? '253, 230, 138' : '255, 255, 255',
        phase: i * 0.7,
      })),
    [],
  );

  const shootingStarsRef = useRef([
    { rx: 0.12, ry: 0.12, vx: 5.2, vy: 2.6, len: 68, life: 0, maxLife: 60, delay: 16 },
    { rx: 0.82, ry: 0.08, vx: -4.8, vy: 2.8, len: 74, life: 0, maxLife: 65, delay: 75 },
    { rx: 0.35, ry: 0.06, vx: 5.5, vy: 2.3, len: 62, life: 0, maxLife: 55, delay: 140 },
    { rx: 0.68, ry: 0.16, vx: -5.0, vy: 2.5, len: 66, life: 0, maxLife: 58, delay: 205 },
  ]);

  useEffect(() => {
    let intervalId;
    const startCaptionTimer = window.setTimeout(() => {
      let typed = 0;
      intervalId = window.setInterval(() => {
        typed += 1;
        setCaptionCount(typed);
        if (typed >= CAPTION_TEXT.length) {
          setReadyToContinue(true);
          window.clearInterval(intervalId);
        }
      }, 65);
    }, 3600);

    return () => {
      window.clearTimeout(startCaptionTimer);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    let animId;
    const startTime = performance.now();
    const BLOOM_DURATION_MS = 4200;

    function syncCanvasSize() {
      const canvas = canvasRef.current;
      if (!canvas) return { w: 1024, h: 768 };
      const w = Math.max(320, window.innerWidth || 1024);
      const h = Math.max(480, window.innerHeight || 768);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      return { w, h };
    }

    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize);

    function renderFrame(now) {
      const elapsed = Math.max(0, (now || performance.now()) - startTime);
      const progress = Math.min(1, elapsed / BLOOM_DURATION_MS);

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext?.('2d');
      if (ctx && typeof ctx.clearRect === 'function') {
        const w = canvas.width || 1024;
        const h = canvas.height || 768;
        ctx.imageSmoothingEnabled = false;

        // Full-page deep space nebula background
        const spaceGrad = ctx.createRadialGradient(w * 0.5, h * 0.42, 24, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        spaceGrad.addColorStop(0, '#090e24');
        spaceGrad.addColorStop(0.55, '#03050e');
        spaceGrad.addColorStop(1, '#010104');
        ctx.fillStyle = spaceGrad;
        ctx.fillRect(0, 0, w, h);

        // Full-page twinkling icy-blue & white pixel stars
        stars.forEach((st) => {
          const sx = Math.round(st.rx * w);
          const sy = Math.round(st.ry * h);
          const alpha = 0.25 + 0.72 * Math.abs(Math.sin(elapsed * 0.0022 + st.phase));
          ctx.fillStyle = `rgba(${st.tint}, ${alpha.toFixed(2)})`;
          ctx.fillRect(sx, sy, st.size, st.size);
          if (st.sparkle) {
            ctx.fillRect(sx - 3, sy, 7, 1);
            ctx.fillRect(sx, sy - 3, 1, 7);
          }
        });

        // Full-page shooting stars (bintang jatuh)
        shootingStarsRef.current.forEach((ss, idx) => {
          if (ss.delay > 0) {
            ss.delay -= 1;
            return;
          }
          if (ss.life === 0) {
            ss.x = ss.rx * w;
            ss.y = ss.ry * h;
          }
          ss.x += ss.vx;
          ss.y += ss.vy;
          ss.life += 1;

          const norm = Math.hypot(ss.vx, ss.vy) || 1;
          const tailX = ss.x - (ss.vx / norm) * ss.len;
          const tailY = ss.y - (ss.vy / norm) * ss.len;
          const fade = Math.sin((ss.life / ss.maxLife) * Math.PI);
          if (typeof ctx.moveTo === 'function') {
            const grad = ctx.createLinearGradient(tailX, tailY, ss.x, ss.y);
            grad.addColorStop(0, 'rgba(186, 230, 253, 0)');
            grad.addColorStop(1, `rgba(255, 255, 255, ${Math.max(0, fade).toFixed(2)})`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(ss.x, ss.y);
            ctx.stroke();
          }

          if (ss.life >= ss.maxLife) {
            ss.life = 0;
            ss.delay = 45 + idx * 32;
            ss.rx = idx % 2 === 0 ? 0.08 + ((elapsed * 0.0001) % 0.35) : 0.62 + ((elapsed * 0.0001) % 0.3);
            ss.ry = 0.04 + ((idx * 0.06) % 0.22);
          }
        });

        // Responsive pixel size for desktop & mobile
        const pixelSize = Math.max(2.5, Math.min((w * 0.86) / BOUQUET_COLS, (h * 0.68) / BOUQUET_ROWS));
        const bouquetW = BOUQUET_COLS * pixelSize;
        const bouquetH = BOUQUET_ROWS * pixelSize;
        const offsetX = (w - bouquetW) / 2;
        const offsetY = Math.max(18, (h - bouquetH) * 0.36);
        const ceilSize = Math.ceil(pixelSize);

        // Bouquet particles rising from the bottom of the screen to their final position
        bouquetParticles.forEach((p) => {
          if (progress < p.startAt) return;
          const localT = Math.min(1, (progress - p.startAt) / p.duration);
          const eased = easeOutCubic(localT);
          const targetX = offsetX + p.col * pixelSize;
          const targetY = offsetY + p.row * pixelSize;
          const startY = h + 16;

          const curX = Math.round(targetX + (1 - eased) * p.swayAmp);
          const curY = Math.round(startY + (targetY - startY) * eased);

          if (localT < 1) {
            ctx.globalAlpha = 0.35 + eased * 0.65;
          }
          ctx.fillStyle = p.color;
          ctx.fillRect(curX, curY, ceilSize, ceilSize);
          ctx.globalAlpha = 1;

          if (p.shimmer && localT >= 1 && Math.sin(elapsed * 0.005 + p.col) > 0.88) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.fillRect(curX, curY, ceilSize, ceilSize);
          }
        });
      }

      animId = window.requestAnimationFrame(renderFrame);
    }

    animId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.removeEventListener('resize', syncCanvasSize);
      window.cancelAnimationFrame(animId);
    };
  }, [bouquetParticles, stars]);

  return (
    <motion.main
      className="bouquet-anim-stage"
      aria-label="Animasi Buket Bunga"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.85, ease: 'easeOut' }}
    >
      <canvas
        ref={canvasRef}
        width={1024}
        height={768}
        className="bouquet-anim-canvas"
        aria-label="Animasi buket bunga kode ASCII"
      />

      <div className="bouquet-anim-overlay">
        <p className="bouquet-anim-caption" aria-live="polite">
          {CAPTION_TEXT.slice(0, captionCount)}
        </p>

        {readyToContinue && (
          <motion.button
            type="button"
            className="bouquet-anim-continue"
            onClick={onContinue}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            LANJUTKAN &rarr;
          </motion.button>
        )}
      </div>
    </motion.main>
  );
}
