import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import CursorSplash from './CursorSplash';
import CursorStickerTrail from './CursorStickerTrail';

const STAMPS = [
  { id: '11', src: '/assets/stamps/11.png', label: 'kucing selimut' },
  { id: '22', src: '/assets/stamps/22.png', label: 'kucing pink' },
  { id: '33', src: '/assets/stamps/33.png', label: 'kucing manis' },
  { id: '44', src: '/assets/stamps/44.png', label: 'kucing kecil' },
  { id: '55', src: '/assets/stamps/55.png', label: 'kucing bunga' },
  { id: '66', src: '/assets/stamps/66.png', label: 'kucing pita' },
];

export default function MailboxScene({ onOpen, deliveryDuration = 1450 }) {
  const [selectedStamps, setSelectedStamps] = useState([null, null, null]);
  const [isSealed, setIsSealed] = useState(false);
  const [isMailboxMoving, setIsMailboxMoving] = useState(false);
  const [draggedStamp, setDraggedStamp] = useState(null);
  const [bgmMuted, setBgmMuted] = useState(false);
  const bgmRef = useRef(null);
  const slotRefs = useRef([]);
  const envelopeRef = useRef(null);
  const openedRef = useRef(false);
  const onOpenRef = useRef(onOpen);

  useEffect(() => {
    const audio = bgmRef.current;
    if (!audio) return undefined;
    audio.volume = 0.45;
    if (!bgmMuted) {
      const p = audio.play?.();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else {
      audio.pause?.();
    }
    return undefined;
  }, [bgmMuted]);

  useEffect(() => () => {
    bgmRef.current?.pause?.();
  }, []);

  const ensureBgmPlaying = useCallback(() => {
    const audio = bgmRef.current;
    if (!audio || bgmMuted || !audio.paused) return;
    const p = audio.play?.();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }, [bgmMuted]);

  useEffect(() => {
    onOpenRef.current = onOpen;
  }, [onOpen]);

  useEffect(() => {
    if (!isSealed || openedRef.current) return undefined;
    let transitionTimer;
    const timer = window.setTimeout(() => {
      setIsMailboxMoving(true);
      transitionTimer = window.setTimeout(() => {
        if (openedRef.current) return;
        openedRef.current = true;
        onOpenRef.current?.();
      }, 650);
    }, deliveryDuration);
    return () => {
      window.clearTimeout(timer);
      if (transitionTimer) window.clearTimeout(transitionTimer);
    };
  }, [deliveryDuration, isSealed]);

  const attachStamp = (stampId, slotIndex) => {
    if (!STAMPS.some(({ id }) => id === stampId) || isSealed || selectedStamps.includes(stampId) || selectedStamps[slotIndex]) return;
    const nextStamps = [...selectedStamps];
    nextStamps[slotIndex] = stampId;
    setSelectedStamps(nextStamps);
    if (nextStamps.every(Boolean)) setIsSealed(true);
  };

  const handleDrop = (event, slotIndex) => {
    event.preventDefault();
    event.stopPropagation();
    const stampId = event.dataTransfer?.getData('text/plain') || event.dataTransfer?.getData('text/stamp') || draggedStamp;
    if (stampId) {
      const targetSlot = slotIndex ?? (Number.isFinite(event.clientX) && Number.isFinite(event.clientY)
        ? slotRefs.current.reduce((nearest, slot, index) => {
          if (!slot || selectedStamps[index]) return nearest;
          const bounds = slot.getBoundingClientRect();
          const distance = Math.hypot(event.clientX - (bounds.left + bounds.width / 2), event.clientY - (bounds.top + bounds.height / 2));
          return distance < nearest.distance ? { index, distance } : nearest;
        }, { index: -1, distance: Infinity }).index
        : selectedStamps.findIndex((selectedStamp) => !selectedStamp));
      if (targetSlot >= 0) attachStamp(stampId, targetSlot);
    }
    setDraggedStamp(null);
  };

  const isDropInsideEnvelope = (event) => {
    const bounds = envelopeRef.current?.getBoundingClientRect();
    return bounds
      && event.clientX >= bounds.left
      && event.clientX <= bounds.right
      && event.clientY >= bounds.top
      && event.clientY <= bounds.bottom;
  };

  const handleStageDragOver = (event) => {
    if (isDropInsideEnvelope(event)) event.preventDefault();
  };

  const handleStageDrop = (event) => {
    if (isDropInsideEnvelope(event)) handleDrop(event);
  };

  return (
    <main className="mailbox-scene scene-shell" onPointerDown={ensureBgmPlaying} onKeyDown={ensureBgmPlaying}>
      <audio ref={bgmRef} src="/assets/SOUNDPAGE.mpeg" loop autoPlay preload="auto" muted={bgmMuted} />
      <button
        type="button"
        className="mailbox-bgm-toggle"
        onClick={() => setBgmMuted((m) => !m)}
        aria-label={bgmMuted ? 'Nyalakan musik latar' : 'Matikan musik latar'}
      >
        {bgmMuted ? '🔇 Backsound OFF' : '🔊 Backsound ON'}
      </button>
      <CursorSplash />
      <CursorStickerTrail />
      <div className="mailbox-garden-wash" aria-hidden="true" />
      <header className="mailbox-copy">
        <p className="kicker">A LITTLE SOMETHING FOR YOU</p>
        <h1>Persembahan kecil<br /><em>untukmu</em></h1>
        <p className="scene-description">Seret tiga perangko kucing ke kotak pada amplop, lalu kirimkan ke kotak pos.</p>
      </header>

      <div className="mailbox-puzzle-layout">
        <section className="mailbox-stage-art" aria-label="Taman bunga dengan amplop dan kotak pos" onDragOver={handleStageDragOver} onDrop={handleStageDrop}>
          <div className="mailbox-flower-glow" aria-hidden="true" />
          <img className="mailbox-background-art" src="/assets/taman bunga.jpg" alt="Taman bunga" />
          <motion.div
            ref={envelopeRef}
            className={`mailbox-envelope ${draggedStamp ? 'is-dragging' : ''} ${isSealed ? 'is-sealed' : ''}`}
            animate={isSealed ? { x: '-32vw', y: '-70px', scale: 0.2, rotate: -18 } : draggedStamp ? { y: 0 } : { y: [12, 0, 5, 0] }}
            transition={isSealed ? { duration: Math.max(deliveryDuration / 1000, 0.2), ease: [0.22, 0.8, 0.3, 1] } : draggedStamp ? { duration: 0.12, ease: 'easeOut' } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
          >
            <img src="/assets/amplop2.png" alt="Amplop surat" draggable="false" />
            <div className="mailbox-envelope-slots" aria-label="Kotak penempelan perangko">
              {selectedStamps.map((stampId, slotIndex) => {
                const stamp = STAMPS.find(({ id }) => id === stampId);
                return (
                  <div
                    className={`mailbox-stamp-slot ${stamp ? 'has-stamp' : ''}`}
                    key={slotIndex}
                    ref={(element) => { slotRefs.current[slotIndex] = element; }}
                    role="listitem"
                    aria-label={`Kotak perangko ${slotIndex + 1} ${stamp ? `berisi ${stamp.label}` : 'kosong'}`}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => handleDrop(event, slotIndex)}
                  >
                    {stamp ? <img src={stamp.src} alt={stamp.label} draggable="false" /> : <span>{slotIndex + 1}</span>}
                  </div>
                );
              })}
            </div>
            {isSealed && <span className="mailbox-seal" aria-label="Amplop tersegel">♥</span>}
          </motion.div>
          <img className={`mailbox-object ${isMailboxMoving ? 'is-moving' : ''}`} src="/assets/kotakpos2.png" alt="Kotak pos merah muda" />
          {isSealed && <span className="mailbox-delivery-trail" aria-hidden="true">✦ · ✦ · ✦</span>}
        </section>

        <aside className="mailbox-stamp-panel" aria-label="Pilihan perangko kucing">
          <p className="mailbox-panel-label">01 / CHOOSE YOUR STAMPS</p>
          <h2>Pick 3 little friends</h2>
          <p className="mailbox-panel-copy">Seret tiga perangko kucing ke salah satu kotak di amplop.</p>
          <div className="mailbox-stamp-options">
            {STAMPS.map((stamp, index) => {
              const isPlaced = selectedStamps.includes(stamp.id);
              return (
                <button
                  className={`mailbox-stamp-choice ${isPlaced ? 'is-selected' : ''}`}
                  key={stamp.id}
                  type="button"
                  draggable={!isPlaced && !isSealed}
                  disabled={isPlaced || isSealed}
                  aria-label={`Perangko ${index + 1}: ${stamp.label}`}
                  onDragStart={(event) => {
                    event.dataTransfer.setData('text/plain', stamp.id);
                    event.dataTransfer.effectAllowed = 'copy';
                    setDraggedStamp(stamp.id);
                  }}
                  onDragEnd={() => setDraggedStamp(null)}
                >
                  <img src={stamp.src} alt="" />
                  <span>{isPlaced ? 'attached' : `0${index + 1}`}</span>
                </button>
              );
            })}
          </div>
          <p className="mailbox-progress" role="status">
            {isMailboxMoving ? 'Kotak pos menerima surat...' : isSealed ? 'Surat masuk ke lubang kotak pos...' : `${selectedStamps.filter(Boolean).length} / 3 perangko ditempel`}
          </p>
        </aside>
      </div>

      <p className="scene-hint">Setiap perangko memperlihatkan dirimu yang lucu</p>
      <span className="mailbox-stamp-note" aria-hidden="true">♡<br /><small>made with care</small></span>
    </main>
  );
}
