import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';

const STARS = Array.from({ length: 18 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 96}%`,
  top: `${8 + ((index * 23) % 78)}%`,
  delay: `${(index % 5) * 0.22}s`,
}));

function randomPosition(button) {
  const padding = 12;
  const buttonWidth = button?.offsetWidth || 120;
  const buttonHeight = button?.offsetHeight || 48;
  const maxLeft = Math.max(padding, window.innerWidth - buttonWidth - padding);
  const maxTop = Math.max(padding, window.innerHeight - buttonHeight - padding);

  return {
    left: `${padding + Math.random() * (maxLeft - padding)}px`,
    top: `${padding + Math.random() * (maxTop - padding)}px`,
  };
}

function PixelFlowerLogo({ className }) {
  return (
    <svg className={className} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true" data-testid="pixel-flower-logo">
      <rect x="6" y="0" width="4" height="4" fill="#f36e9a" />
      <rect x="2" y="4" width="4" height="4" fill="#f36e9a" />
      <rect x="10" y="4" width="4" height="4" fill="#f36e9a" />
      <rect x="6" y="8" width="4" height="3" fill="#f36e9a" />
      <rect x="6" y="4" width="4" height="4" fill="#ffe7a1" />
      <rect x="7" y="10" width="2" height="5" fill="#8fcb83" />
      <rect x="3" y="10" width="4" height="2" fill="#8fcb83" />
      <rect x="9" y="12" width="4" height="2" fill="#8fcb83" />
    </svg>
  );
}

export default function Stage2PixelGame({ onStart }) {
  const [step, setStep] = useState('dialog');
  const [noPosition, setNoPosition] = useState({ left: '61%', top: '58%' });

  const moveNoButton = useCallback((event) => {
    event?.preventDefault?.();
    setNoPosition(randomPosition(event?.currentTarget));
  }, []);

  return (
    <main className={`stage2-pixel-game stage2-step-${step}`}>
      <div className="stage2-stars" aria-hidden="true">
        {STARS.map((star) => <span key={star.id} className="stage2-star" style={{ left: star.left, top: star.top, animationDelay: star.delay }}>✦</span>)}
      </div>
      <div className="stage2-scanlines" aria-hidden="true" />
      <p className="stage2-eyebrow">STAGE 02 / PIXEL QUEST</p>

      {step === 'dialog' && (
        <motion.section className="stage2-panel stage2-dialog-panel" initial={{ opacity: 0, scale: .88 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="stage2-panel-bar"><span className="stage2-window-title"><PixelFlowerLogo className="stage2-flower-logo" />LOVE.EXE</span><span>■ □ ×</span></div>
          <div className="stage2-panel-body">
            <div className="stage2-pixel-flower" aria-hidden="true"><PixelFlowerLogo className="stage2-flower-logo-large" /></div>
            <h1>OPEN THIS GIFT?</h1>
            <p>A tiny surprise is waiting<br />inside...</p>
            <div className="stage2-dialog-actions">
              <button className="stage2-button stage2-yes-button" type="button" onClick={() => setStep('intro')}>YES</button>
              <button
                className="stage2-button stage2-no-button"
                type="button"
                style={noPosition}
                aria-label="NO"
                onMouseEnter={moveNoButton}
                onTouchStart={moveNoButton}
                onClick={moveNoButton}
              >NO</button>
            </div>
          </div>
        </motion.section>
      )}

      {step === 'intro' && (
        <motion.section className="stage2-panel stage2-intro-panel" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
          <div className="stage2-panel-bar"><span className="stage2-window-title"><PixelFlowerLogo className="stage2-flower-logo" />MESSAGE.TXT</span><span>02/03</span></div>
          <div className="stage2-panel-body">
            <div className="stage2-pixel-cat" aria-hidden="true">ฅ^•ﻌ•^ฅ</div>
            <h1>I MADE YOU<br />A PIXEL SITE</h1>
            <p>because you deserve<br />a little magic today <PixelFlowerLogo className="stage2-flower-logo stage2-flower-inline" /></p>
            <button className="stage2-button stage2-next-button" type="button" onClick={() => setStep('title')}>NEXT <span aria-hidden="true">&gt;</span></button>
          </div>
        </motion.section>
      )}

      {step === 'title' && (
        <motion.section className="stage2-title-screen" initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }}>
          <p className="stage2-title-kicker">WELCOME TO</p>
          <h1>MINI DIGITAL<br /><span>WORLD</span></h1>
          <p className="stage2-title-subtitle">a little world made just for you</p>
          <button className="stage2-start-button" type="button" onClick={onStart}>START</button>
        </motion.section>
      )}
    </main>
  );
}
