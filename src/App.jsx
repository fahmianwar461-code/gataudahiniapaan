import { useCallback, useEffect, useRef, useState } from 'react';
import MailboxScene from './components/MailboxScene';
import Stage2PixelGame from './components/Stage2PixelGame';
import Stage2RpgGame from './components/Stage2RpgGame';
import Stage2BouquetAnimation from './components/Stage2BouquetAnimation';
import Stage3Scrapbook from './components/Stage3Scrapbook';
import FlowerWipeTransition from './components/FlowerWipeTransition';

export const STAGES = {
  MAILBOX: 'mailbox',
  PIXEL_GAME: 'pixel-game',
  RPG_GAME: 'rpg-game',
  BOUQUET_ANIMATION: 'bouquet-animation',
  SCRAPBOOK: 'scrapbook',
};

const INTRO_BGM_STAGES = new Set([STAGES.MAILBOX, STAGES.PIXEL_GAME]);

export default function App({ transitionDuration = 520 }) {
  const [stage, setStage] = useState(STAGES.MAILBOX);
  const [transitioning, setTransitioning] = useState(false);
  const [fadingToBouquet, setFadingToBouquet] = useState(false);
  const [nextStage, setNextStage] = useState(null);
  const [introBgmMuted, setIntroBgmMuted] = useState(false);

  const introBgmRef = useRef(null);
  const isIntroBgmActive = INTRO_BGM_STAGES.has(stage);

  const tryPlayIntroBgm = useCallback(() => {
    const audio = introBgmRef.current;
    if (!audio || !isIntroBgmActive || introBgmMuted) return;
    audio.volume = 0.45;
    audio.muted = false;
    const p = audio.play?.();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }, [introBgmMuted, isIntroBgmActive]);

  useEffect(() => {
    const audio = introBgmRef.current;
    if (!audio) return undefined;
    if (!isIntroBgmActive) {
      audio.pause?.();
      audio.currentTime = 0;
      return undefined;
    }
    if (introBgmMuted) {
      audio.pause?.();
      return undefined;
    }
    tryPlayIntroBgm();
    return undefined;
  }, [introBgmMuted, isIntroBgmActive, tryPlayIntroBgm]);

  // Mobile browsers (iOS Safari / Android Chrome) require a direct user gesture
  // (touchstart / touchend / pointerdown / click / keydown) to unlock audio playback.
  useEffect(() => {
    if (!isIntroBgmActive || introBgmMuted) return undefined;
    const handleGesture = () => {
      const audio = introBgmRef.current;
      if (audio && audio.paused) {
        tryPlayIntroBgm();
      }
    };
    const events = ['touchstart', 'touchend', 'pointerdown', 'click', 'keydown'];
    events.forEach((evt) => window.addEventListener(evt, handleGesture, { capture: true, passive: true }));
    return () => {
      events.forEach((evt) => window.removeEventListener(evt, handleGesture, { capture: true }));
    };
  }, [introBgmMuted, isIntroBgmActive, tryPlayIntroBgm]);

  function goTo(target) {
    setNextStage(target);
    setTransitioning(true);
    if (transitionDuration === 0) finishTransition(target);
  }

  function goToFade(target) {
    if (transitionDuration === 0) {
      setStage(target);
      return;
    }
    setFadingToBouquet(true);
    window.setTimeout(() => {
      setStage(target);
      setFadingToBouquet(false);
    }, transitionDuration);
  }

  function finishTransition(target = nextStage) {
    setStage(target);
    setNextStage(null);
    setTransitioning(false);
  }

  return <div className={`app-root stage-${stage}`}>
    <audio
      ref={introBgmRef}
      src="/assets/SOUNDPAGE.mpeg"
      loop
      autoPlay
      playsInline
      preload="auto"
      muted={introBgmMuted}
      data-testid="intro-bgm-audio"
    />
    {isIntroBgmActive && (
      <button
        type="button"
        className="mailbox-bgm-toggle"
        onClick={() => setIntroBgmMuted((m) => !m)}
        aria-label={introBgmMuted ? 'Nyalakan musik latar' : 'Matikan musik latar'}
      >
        {introBgmMuted ? '🔇 Backsound OFF' : '🔊 Backsound ON'}
      </button>
    )}
    {stage === STAGES.MAILBOX && <MailboxScene onOpen={() => goTo(STAGES.PIXEL_GAME)} deliveryDuration={transitionDuration === 0 ? 0 : undefined} />}
    {stage === STAGES.PIXEL_GAME && <Stage2PixelGame onStart={() => goTo(STAGES.RPG_GAME)} />}
    {stage === STAGES.RPG_GAME && <Stage2RpgGame onComplete={() => goToFade(STAGES.BOUQUET_ANIMATION)} />}
    {stage === STAGES.BOUQUET_ANIMATION && <Stage2BouquetAnimation onContinue={() => goTo(STAGES.SCRAPBOOK)} />}
    {stage === STAGES.SCRAPBOOK && <Stage3Scrapbook onReplay={() => setStage(STAGES.MAILBOX)} />}
    {fadingToBouquet && <div className="app-fade-overlay" aria-hidden="true" />}
    <FlowerWipeTransition isActive={transitioning} onComplete={() => finishTransition()} reducedMotion={transitionDuration === 0} />
  </div>;
}
