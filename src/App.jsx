import { useState } from 'react';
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

export default function App({ transitionDuration = 520 }) {
  const [stage, setStage] = useState(STAGES.MAILBOX);
  const [transitioning, setTransitioning] = useState(false);
  const [fadingToBouquet, setFadingToBouquet] = useState(false);
  const [nextStage, setNextStage] = useState(null);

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
    {stage === STAGES.MAILBOX && <MailboxScene onOpen={() => goTo(STAGES.PIXEL_GAME)} deliveryDuration={transitionDuration === 0 ? 0 : undefined} />}
    {stage === STAGES.PIXEL_GAME && <Stage2PixelGame onStart={() => goTo(STAGES.RPG_GAME)} />}
    {stage === STAGES.RPG_GAME && <Stage2RpgGame onComplete={() => goToFade(STAGES.BOUQUET_ANIMATION)} />}
    {stage === STAGES.BOUQUET_ANIMATION && <Stage2BouquetAnimation onContinue={() => goTo(STAGES.SCRAPBOOK)} />}
    {stage === STAGES.SCRAPBOOK && <Stage3Scrapbook onReplay={() => setStage(STAGES.MAILBOX)} />}
    {fadingToBouquet && <div className="app-fade-overlay" aria-hidden="true" />}
    <FlowerWipeTransition isActive={transitioning} onComplete={() => finishTransition()} reducedMotion={transitionDuration === 0} />
  </div>;
}
