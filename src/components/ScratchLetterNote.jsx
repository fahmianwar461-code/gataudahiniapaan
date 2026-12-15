import { useCallback, useEffect, useRef } from 'react';

function getPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

export default function ScratchLetterNote({ src, alt }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  const eraseAt = useCallback((event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let context;
    try {
      context = canvas.getContext('2d');
    } catch {
      return;
    }
    if (!context) return;
    const point = getPoint(event, canvas);
    const scaleX = canvas.width / (canvas.clientWidth || 1);
    const scaleY = canvas.height / (canvas.clientHeight || 1);
    context.save();
    context.globalCompositeOperation = 'destination-out';
    context.beginPath();
    context.arc(point.x * scaleX, point.y * scaleY, 34 * Math.max(scaleX, scaleY), 0, Math.PI * 2);
    context.fill();
    context.restore();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let context;
    try {
      context = canvas.getContext('2d');
    } catch {
      return undefined;
    }
    if (!context) return undefined;

    function paintFoilLayer() {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width || 640));
      const height = Math.max(1, Math.floor(rect.height || 664));
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.globalCompositeOperation = 'source-over';

      const gradient = context.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#b5b8bf');
      gradient.addColorStop(0.45, '#e6e8ec');
      gradient.addColorStop(1, '#90959e');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);

      for (let index = 0; index < (width * height) / 28; index += 1) {
        context.fillStyle = `rgba(255,255,255,${Math.random() * 0.2})`;
        context.fillRect(Math.random() * width, Math.random() * height, 1.5, 1.5);
      }

      if (typeof context.fillText === 'function') {
        context.fillStyle = '#5a2d3c';
        context.font = `600 ${Math.max(16, Math.round(width * 0.042))}px "Special Elite", monospace`;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText('Gosok surat ini untuk melihat isinya 🌸', width / 2, height / 2);
      }
    }

    paintFoilLayer();
    window.addEventListener('resize', paintFoilLayer);
    return () => window.removeEventListener('resize', paintFoilLayer);
  }, []);

  const startScratch = (event) => {
    drawingRef.current = true;
    eraseAt(event);
  };
  const moveScratch = (event) => {
    if (drawingRef.current || event.pointerType === 'mouse') eraseAt(event);
  };
  const stopScratch = () => {
    drawingRef.current = false;
  };

  return (
    <div className="stage3-letter-scratch-wrap">
      <img
        className="stage3-letter-paper"
        src={src}
        alt={alt}
        data-testid="stage3-letter-paper"
      />
      <canvas
        ref={canvasRef}
        className="stage3-letter-scratch-canvas"
        data-testid="letter-scratch-canvas"
        aria-label="Gosok surat Dear You untuk melihat isinya"
        onPointerDown={startScratch}
        onPointerMove={moveScratch}
        onPointerUp={stopScratch}
        onPointerCancel={stopScratch}
        onPointerLeave={stopScratch}
        onTouchMove={eraseAt}
      />
    </div>
  );
}
