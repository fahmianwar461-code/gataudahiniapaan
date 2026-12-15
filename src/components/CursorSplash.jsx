import { useEffect, useRef, useState } from 'react';

const PETALS = Array.from({ length: 6 }, (_, index) => index);

export default function CursorSplash() {
  const [splashes, setSplashes] = useState([]);
  const nextId = useRef(0);
  const lastPointer = useRef(null);
  const timers = useRef(new Map());

  useEffect(() => {
    const addSplash = (event) => {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      if (event.pointerType === 'mouse' && event.button !== undefined && event.button !== 0) return;

      const now = performance.now();
      const previous = lastPointer.current;
      const isMove = event.type === 'pointermove';
      if (isMove && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      if (isMove && previous && (Math.hypot(event.clientX - previous.x, event.clientY - previous.y) < 38 || now - previous.time < 100)) return;
      if (!isMove && previous && now - previous.time < 70) return;

      lastPointer.current = { x: event.clientX, y: event.clientY, time: now };
      const id = nextId.current++;
      setSplashes((current) => [...current.slice(-7), { id, x: event.clientX, y: event.clientY }]);

      const timer = window.setTimeout(() => {
        setSplashes((current) => current.filter((splash) => splash.id !== id));
        timers.current.delete(id);
      }, 700);
      timers.current.set(id, timer);
    };

    window.addEventListener('pointermove', addSplash);
    window.addEventListener('pointerdown', addSplash);
    return () => {
      window.removeEventListener('pointermove', addSplash);
      window.removeEventListener('pointerdown', addSplash);
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current.clear();
    };
  }, []);

  return (
    <div className="cursor-splash-layer" aria-hidden="true">
      {splashes.map(({ id, x, y }) => (
        <span className="cursor-splash" key={id} style={{ left: x, top: y }}>
          <span className="cursor-splash-ring" />
          {PETALS.map((petal) => (
            <span className="cursor-splash-petal" key={petal} style={{ '--petal-angle': `${petal * 60}deg` }} />
          ))}
          <span className="cursor-splash-center">✦</span>
        </span>
      ))}
    </div>
  );
}
