import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { isWalkable } from './rpgWalkableMask';

export { isWalkable };

const WORLD_WIDTH = 420;
const WORLD_HEIGHT = 180;

// Coordinates aligned with full 21:9 (2986x1280) public/assets/latar-rpg.jpeg
export const FLOWER_SPOT = { x: 105, y: 150 };
export const NPC_SPOT = { x: 380, y: 94 };
export const PLAYER_START = { x: 44, y: 148 };

const INTERACT_DISTANCE = 36;
const MOVE_SPEED = 0.75;

const SPRITES = {
  male: {
    idle: '/assets/rpg/male-idle.png',
    down: '/assets/rpg/male-walk-down.png',
    side: '/assets/rpg/male-walk-side.png',
    up: '/assets/rpg/male-walk-up.png',
    portrait: '/assets/rpg/male-portrait.png',
  },
  female: {
    idle: '/assets/rpg/female-walk-down.png',
    bouquet: '/assets/rpg/female-bouquet.png',
    portrait: '/assets/rpg/female-portrait.png',
  },
};

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function getMaleSprite(facing, isMoving, walkPhase) {
  if (!isMoving) return SPRITES.male.idle;
  if (facing === 'left' || facing === 'right') return SPRITES.male.side;
  if (facing === 'up') return SPRITES.male.up;
  // 4-phase walk cycle when facing down: stride A -> idle -> stride B -> idle
  return walkPhase % 2 === 1 ? SPRITES.male.idle : SPRITES.male.down;
}

export default function Stage2RpgGame({ onComplete }) {
  // questStep: 1 = Ambil Bunga, 2 = Temui Tuan Putri, 3 = Berikan Bunga / Completed
  const [questStep, setQuestStep] = useState(1);
  const [playerState, setPlayerState] = useState({
    ...PLAYER_START,
    facing: 'right',
    isMoving: false,
    walkPhase: 0,
  });
  const [toastMessage, setToastMessage] = useState(
    'Misi 1: Pergi ke taman bunga di kiri bawah untuk memetik bunga spesial!',
  );
  const [nearTarget, setNearTarget] = useState(false);
  const [dialogueStep, setDialogueStep] = useState(0);
  const [bgmMuted, setBgmMuted] = useState(false);

  const bgmRef = useRef(null);
  const scrollRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const keysRef = useRef({});
  const playerRef = useRef({ ...PLAYER_START, facing: 'right', isMoving: false, walkPhase: 0 });
  const targetPointRef = useRef(null);
  const questStepRef = useRef(questStep);
  questStepRef.current = questStep;

  const petalsRef = useRef(
    Array.from({ length: 14 }, (_, i) => ({
      x: (i * 27) % WORLD_WIDTH,
      y: (i * 19) % WORLD_HEIGHT,
      vx: 0.22 + (i % 3) * 0.08,
      vy: 0.24 + (i % 2) * 0.12,
    })),
  );
  const flowersRef = useRef([]);

  const handleInteract = useCallback(() => {
    const step = questStepRef.current;
    const p = playerRef.current;

    if (step === 1 && dist(p, FLOWER_SPOT) <= INTERACT_DISTANCE) {
      setQuestStep(2);
      setToastMessage('[!] Kamu memetik seikat bunga segar dari taman bunga.');
      targetPointRef.current = null;
      return;
    }

    if (step === 2 && dist(p, NPC_SPOT) <= INTERACT_DISTANCE) {
      const finalPos = {
        x: NPC_SPOT.x - 22,
        y: NPC_SPOT.y + 2,
        facing: 'right',
        isMoving: false,
        walkPhase: 0,
      };
      playerRef.current = finalPos;
      setPlayerState(finalPos);
      setQuestStep(3);
      setDialogueStep(1);
      setToastMessage('+100 AFFECTION / QUEST COMPLETED!');
      targetPointRef.current = null;
      const flowerColors = ['#ff6b9d', '#ffd166', '#f472b6', '#c084fc', '#fb7185'];
      flowersRef.current = Array.from({ length: 10 }, (_, i) => ({
        x: NPC_SPOT.x - 24 + (i % 5) * 11,
        y: NPC_SPOT.y - 14 - Math.floor(i / 5) * 12,
        vy: -0.28 - (i % 3) * 0.08,
        phase: i * 0.8,
        color: flowerColors[i % flowerColors.length],
      }));
    }
  }, []);

  // Background music (SOUND.mp3) autoplay + cleanup
  useEffect(() => {
    const audio = bgmRef.current;
    if (!audio) return undefined;
    audio.volume = 0.45;
    if (!bgmMuted) {
      const playPromise = audio.play?.();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    } else {
      audio.pause?.();
    }
    return undefined;
  }, [bgmMuted]);

  useEffect(() => {
    return () => {
      bgmRef.current?.pause?.();
    };
  }, []);

  const ensureBgmPlaying = useCallback(() => {
    const audio = bgmRef.current;
    if (!audio || bgmMuted || !audio.paused) return;
    const playPromise = audio.play?.();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }, [bgmMuted]);

  // Keyboard listeners for PC / Laptop
  useEffect(() => {
    function onKeyDown(e) {
      ensureBgmPlaying();
      const key = e.key.toLowerCase();
      keysRef.current[key] = true;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }
      if (key === 'e' || key === ' ' || key === 'enter') {
        handleInteract();
      }
    }
    function onKeyUp(e) {
      keysRef.current[e.key.toLowerCase()] = false;
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleInteract]);

  // Main RPG loop
  useEffect(() => {
    let animId;
    let tick = 0;

    function loop() {
      tick += 1;
      const step = questStepRef.current;
      const p = playerRef.current;

      if (step < 3) {
        let dx = 0;
        let dy = 0;
        const k = keysRef.current;

        if (k.arrowleft || k.a) dx -= 1;
        if (k.arrowright || k.d) dx += 1;
        if (k.arrowup || k.w) dy -= 1;
        if (k.arrowdown || k.s) dy += 1;

        if (dx !== 0 || dy !== 0) {
          targetPointRef.current = null;
        } else if (targetPointRef.current) {
          const tdx = targetPointRef.current.x - p.x;
          const tdy = targetPointRef.current.y - p.y;
          const tDist = Math.hypot(tdx, tdy);
          if (tDist > 3) {
            dx = tdx / tDist;
            dy = tdy / tDist;
          } else {
            targetPointRef.current = null;
          }
        }

        const moving = dx !== 0 || dy !== 0;
        let actuallyMoved = false;
        if (moving) {
          const len = Math.hypot(dx, dy) || 1;
          const stepX = (dx / len) * MOVE_SPEED;
          const stepY = (dy / len) * MOVE_SPEED;
          const nextX = clamp(p.x + stepX, 4, WORLD_WIDTH - 4);
          const nextY = clamp(p.y + stepY, 48, 158);

          if (isWalkable(nextX, nextY)) {
            p.x = nextX;
            p.y = nextY;
            actuallyMoved = true;
          } else {
            // Smoothly slide / follow curved red-line paths
            for (const nudge of [2, -2, 4, -4]) {
              if (Math.abs(stepX) > 0.01 && isWalkable(nextX, clamp(p.y + nudge, 48, 158))) {
                p.x = nextX;
                p.y = clamp(p.y + nudge * 0.5, 48, 158);
                actuallyMoved = true;
                break;
              }
              if (Math.abs(stepY) > 0.01 && isWalkable(clamp(p.x + nudge, 4, WORLD_WIDTH - 4), nextY)) {
                p.x = clamp(p.x + nudge * 0.5, 4, WORLD_WIDTH - 4);
                p.y = nextY;
                actuallyMoved = true;
                break;
              }
            }
          }

          if (Math.abs(dx) >= Math.abs(dy)) {
            p.facing = dx < 0 ? 'left' : 'right';
          } else {
            p.facing = dy < 0 ? 'up' : 'down';
          }
          p.isMoving = actuallyMoved;
          if (actuallyMoved && tick % 10 === 0) {
            p.walkPhase = (p.walkPhase + 1) % 4;
          }

          // Keep camera smoothly centered on moving player
          const scrollEl = scrollRef.current;
          if (actuallyMoved && scrollEl && scrollEl.scrollWidth > scrollEl.clientWidth) {
            const targetScroll = (p.x / WORLD_WIDTH) * scrollEl.scrollWidth - scrollEl.clientWidth / 2;
            scrollEl.scrollLeft = clamp(targetScroll, 0, scrollEl.scrollWidth - scrollEl.clientWidth);
          }
        } else {
          p.isMoving = false;
          p.walkPhase = 0;
        }

        const activeTarget = step === 1 ? FLOWER_SPOT : NPC_SPOT;
        setNearTarget(dist(p, activeTarget) <= INTERACT_DISTANCE);
        if (tick % 2 === 0 || actuallyMoved) {
          setPlayerState({ ...p });
        }
      } else {
        setNearTarget(false);
      }

      // Floating sakura petals & celebration flowers on overlay canvas
      petalsRef.current.forEach((pt) => {
        pt.x = (pt.x + pt.vx) % WORLD_WIDTH;
        pt.y = (pt.y + pt.vy) % WORLD_HEIGHT;
      });
      flowersRef.current.forEach((fl) => {
        fl.y += fl.vy;
        fl.phase += 0.08;
        if (fl.y < NPC_SPOT.y - 52) fl.y = NPC_SPOT.y - 12;
      });

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext?.('2d');
      if (ctx && typeof ctx.clearRect === 'function') {
        ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
        ctx.fillStyle = '#ffb7d5';
        petalsRef.current.forEach((pt) => {
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
        });

        if (step === 3) {
          flowersRef.current.forEach((fl) => {
            const fx = Math.round(fl.x + Math.sin(fl.phase) * 2.5);
            const fy = Math.round(fl.y);
            ctx.fillStyle = fl.color;
            ctx.fillRect(fx, fy - 2, 2, 2);
            ctx.fillRect(fx, fy + 2, 2, 2);
            ctx.fillRect(fx - 2, fy, 2, 2);
            ctx.fillRect(fx + 2, fy, 2, 2);
            ctx.fillStyle = '#fff6b3';
            ctx.fillRect(fx, fy, 2, 2);
          });
        }
      }

      animId = window.requestAnimationFrame(loop);
    }

    animId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(animId);
  }, []);

  const handleStageClick = (event) => {
    if (questStep >= 3) return;
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    const clickX = clamp(((event.clientX - rect.left) / rect.width) * WORLD_WIDTH, 4, WORLD_WIDTH - 4);
    const clickY = clamp(((event.clientY - rect.top) / rect.height) * WORLD_HEIGHT, 48, 158);

    const activeTarget = questStep === 1 ? FLOWER_SPOT : NPC_SPOT;
    if (dist({ x: clickX, y: clickY }, activeTarget) < 28 && dist(playerRef.current, activeTarget) <= INTERACT_DISTANCE) {
      handleInteract();
      return;
    }
    targetPointRef.current = { x: clickX, y: clickY };
  };

  const setDpadKey = (key, pressed) => {
    keysRef.current[key] = pressed;
  };

  const distanceToNpcMeters = Math.max(0, Math.round(dist(playerState, NPC_SPOT) / 10));
  const maleSpriteSrc = getMaleSprite(playerState.facing, playerState.isMoving, playerState.walkPhase);
  const femaleSpriteSrc = questStep === 3 ? SPRITES.female.bouquet : SPRITES.female.idle;
  const maleZ = Math.round(playerState.y);
  const femaleZ = Math.round(NPC_SPOT.y);
  // Alternate leg mirror on phase 2 when walking up/down so left & right legs take turns stepping
  const isVerticalMirror =
    playerState.isMoving &&
    (playerState.facing === 'down' || playerState.facing === 'up') &&
    playerState.walkPhase === 2;
  const flipMaleX = playerState.facing === 'left' || isVerticalMirror;
  const walkClass = !playerState.isMoving
    ? ''
    : playerState.walkPhase === 0
      ? 'is-stride-a'
      : playerState.walkPhase === 2
        ? 'is-stride-b'
        : 'is-passing';

  return (
    <main className="rpg-stage" aria-label="Mini Digital World RPG" onPointerDown={ensureBgmPlaying}>
      <audio ref={bgmRef} src="/assets/SOUND.mp3" loop preload="auto" muted={bgmMuted} />
      <div className="rpg-header">
        <p className="rpg-eyebrow">STAGE 02B / MINI RPG QUEST</p>
        <div className="rpg-header-right">
          <p className="rpg-pc-guide" aria-label="Keterangan kontrol PC atau laptop">
            <span className="rpg-guide-badge">PC / LAPTOP:</span>{' '}
            <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> Gerak &bull;{' '}
            <kbd>E</kbd> / <kbd>Spasi</kbd> Aksi &bull; Klik taman untuk jalan
          </p>
          <button
            type="button"
            className="rpg-bgm-toggle"
            onClick={() => setBgmMuted((m) => !m)}
            aria-label={bgmMuted ? 'Nyalakan musik latar' : 'Matikan musik latar'}
          >
            {bgmMuted ? '🔇 BGM OFF' : '🔊 BGM ON'}
          </button>
        </div>
      </div>

      <section className="rpg-viewport">
        <div ref={scrollRef} className="rpg-world-scroll" aria-label="Area geser peta taman RPG">
          <div
            ref={stageRef}
            className="rpg-world"
            onClick={handleStageClick}
            role="application"
            aria-label="Taman bunga RPG pixel"
          >
            <img
              src="/assets/latar-rpg.jpeg"
              alt="Latar taman bunga RPG"
              className="rpg-bg-image"
              draggable={false}
            />

            {/* Quest Marker on Flowerbed (Misi 1) */}
            {questStep === 1 && (
              <button
                type="button"
                className="rpg-world-marker is-flower"
                style={{
                  left: `${(FLOWER_SPOT.x / WORLD_WIDTH) * 100}%`,
                  top: `${((FLOWER_SPOT.y - 16) / WORLD_HEIGHT) * 100}%`,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (nearTarget) handleInteract();
                  else targetPointRef.current = { ...FLOWER_SPOT };
                }}
                aria-label="Lokasi bunga spesial"
              >
                <span>[!]</span>
                <small>PETIK BUNGA</small>
              </button>
            )}

            {/* Quest Marker on Kakak Skripsi (Misi 2) */}
            {questStep === 2 && (
              <div
                className="rpg-world-marker is-npc"
                style={{
                  left: `${(NPC_SPOT.x / WORLD_WIDTH) * 100}%`,
                  top: `${((NPC_SPOT.y - 36) / WORLD_HEIGHT) * 100}%`,
                }}
              >
                <span>[!]</span>
                <small>TUAN PUTRI</small>
              </div>
            )}

            {/* Female Character (160cm) */}
            <div
              className="rpg-actor rpg-actor-female"
              style={{
                left: `${(NPC_SPOT.x / WORLD_WIDTH) * 100}%`,
                top: `${(NPC_SPOT.y / WORLD_HEIGHT) * 100}%`,
                zIndex: femaleZ,
              }}
            >
              <img src={femaleSpriteSrc} alt="Karakter Wanita Kakak Skripsi" draggable={false} />
            </div>

            {/* Male Character (178cm - Player) */}
            <div
              className={`rpg-actor rpg-actor-male ${walkClass}`}
              style={{
                left: `${(playerState.x / WORLD_WIDTH) * 100}%`,
                top: `${(playerState.y / WORLD_HEIGHT) * 100}%`,
                zIndex: maleZ,
              }}
            >
              <img
                src={maleSpriteSrc}
                alt="Karakter Pria"
                className={flipMaleX ? 'is-flipped' : ''}
                draggable={false}
              />
              {questStep === 2 && (
                <span className="rpg-held-bouquet" aria-hidden="true">💐</span>
              )}
            </div>

            <canvas
              ref={canvasRef}
              width={WORLD_WIDTH}
              height={WORLD_HEIGHT}
              className="rpg-fx-canvas"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Top-right Minimap + Quest Box */}
        <aside className="rpg-hud-right">
          <div className="rpg-minimap" aria-label="Peta mini taman">
            <div className="rpg-minimap-fountain" />
            {questStep === 1 && (
              <span
                className="rpg-minimap-dot is-flower"
                style={{ left: `${(FLOWER_SPOT.x / WORLD_WIDTH) * 100}%`, top: `${(FLOWER_SPOT.y / WORLD_HEIGHT) * 100}%` }}
                title="Bunga Spesial"
              />
            )}
            <span
              className="rpg-minimap-dot is-npc"
              style={{ left: `${(NPC_SPOT.x / WORLD_WIDTH) * 100}%`, top: `${(NPC_SPOT.y / WORLD_HEIGHT) * 100}%` }}
              title="Tuan Putri"
            />
            <span
              className="rpg-minimap-dot is-player"
              style={{ left: `${(playerState.x / WORLD_WIDTH) * 100}%`, top: `${(playerState.y / WORLD_HEIGHT) * 100}%` }}
              title="Kamu"
            />
          </div>

          <div className="rpg-quest-box" role="status" aria-live="polite">
            <span className="rpg-quest-title">! QUEST:</span>
            {questStep === 1 && <p>Misi 1: Ambil Bunga dari Taman</p>}
            {questStep === 2 && <p>Misi 2: Antarkan bunga ke Tuan Putri ({distanceToNpcMeters}m)</p>}
            {questStep === 3 && <p>Misi 3: Berikan Bunga ke Tuan Putri! (Selesai)</p>}
          </div>
        </aside>

        {/* Affection Banner */}
        {questStep === 3 && (
          <motion.div
            className="rpg-affection-banner"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
          >
            ✨ +100 AFFECTION / QUEST COMPLETED! ✨
          </motion.div>
        )}

        {/* Separate Sequential Dialogue Boxes when Quest 3 completed */}
        {questStep === 3 && (
          <section
            className="rpg-dialogue-stack"
            aria-label="Dialog penutup RPG"
          >
            {dialogueStep >= 1 && (
              <motion.div
                className="rpg-dialogue-card is-male"
                initial={{ opacity: 0, x: -48 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <img src={SPRITES.male.portrait} alt="Potret Karakter Pria" className="rpg-portrait-img" />
                <p className="rpg-line is-male">
                  <strong>Aku:</strong> &ldquo;Ini untukmu...Selamat ya atas seminarnya!!😁&rdquo;
                </p>
              </motion.div>
            )}

            {dialogueStep === 1 && (
              <motion.button
                type="button"
                className="rpg-continue-button"
                onClick={() => setDialogueStep(2)}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                LANJUTKAN &rarr;
              </motion.button>
            )}

            {dialogueStep >= 2 && (
              <motion.div
                className="rpg-dialogue-card is-female"
                initial={{ opacity: 0, x: 48 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <p className="rpg-line is-female">
                  <strong>Tuan putri:</strong> &ldquo;Wah, terima kasih banyak! Bunganya cantik sekali! 🌸&rdquo;
                </p>
                <img src={SPRITES.female.portrait} alt="Potret Karakter Wanita" className="rpg-portrait-img" />
              </motion.div>
            )}

            {dialogueStep >= 2 && (
              <motion.button
                type="button"
                className="rpg-continue-button"
                onClick={onComplete}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                LANJUTKAN CERITA &rarr;
              </motion.button>
            )}
          </section>
        )}
      </section>

      {/* Bottom Status + Mobile/Touch Control Deck */}
      {questStep < 3 && (
        <section className="rpg-control-deck" aria-label="Status misi dan kontrol layar sentuh">
          <div className="rpg-toast">
            <span>{toastMessage}</span>
            {questStep === 2 && <span className="rpg-bouquet-badge" aria-label="Seikat bunga">💐</span>}
          </div>

          <div className="rpg-mobile-controls">
            <div className="rpg-dpad" aria-label="Tombol arah mobile">
              <button
                type="button"
                className="rpg-dpad-btn is-up"
                aria-label="Gerak ke atas"
                onPointerDown={() => setDpadKey('arrowup', true)}
                onPointerUp={() => setDpadKey('arrowup', false)}
                onPointerLeave={() => setDpadKey('arrowup', false)}
                onPointerCancel={() => setDpadKey('arrowup', false)}
              >▲</button>
              <button
                type="button"
                className="rpg-dpad-btn is-left"
                aria-label="Gerak ke kiri"
                onPointerDown={() => setDpadKey('arrowleft', true)}
                onPointerUp={() => setDpadKey('arrowleft', false)}
                onPointerLeave={() => setDpadKey('arrowleft', false)}
                onPointerCancel={() => setDpadKey('arrowleft', false)}
              >◀</button>
              <div className="rpg-dpad-center" aria-hidden="true" />
              <button
                type="button"
                className="rpg-dpad-btn is-right"
                aria-label="Gerak ke kanan"
                onPointerDown={() => setDpadKey('arrowright', true)}
                onPointerUp={() => setDpadKey('arrowright', false)}
                onPointerLeave={() => setDpadKey('arrowright', false)}
                onPointerCancel={() => setDpadKey('arrowright', false)}
              >▶</button>
              <button
                type="button"
                className="rpg-dpad-btn is-down"
                aria-label="Gerak ke bawah"
                onPointerDown={() => setDpadKey('arrowdown', true)}
                onPointerUp={() => setDpadKey('arrowdown', false)}
                onPointerLeave={() => setDpadKey('arrowdown', false)}
                onPointerCancel={() => setDpadKey('arrowdown', false)}
              >▼</button>
            </div>

            <button
              type="button"
              className={`rpg-action-button ${nearTarget ? 'is-ready' : ''}`}
              onClick={handleInteract}
            >
              {questStep === 1 ? 'PETIK BUNGA' : 'BERIKAN BUNGA'}
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
