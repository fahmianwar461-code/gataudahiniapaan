import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const BARS = [16, 28, 21, 38, 25, 44, 32, 20, 42, 29, 48, 24, 36, 18, 31, 23, 40, 17];

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safeSeconds / 60)}:${String(safeSeconds % 60).padStart(2, '0')}`;
}

export default function VoiceNotePlayer({ audioSrc = '', durationSeconds = 74 }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [remaining, setRemaining] = useState(durationSeconds);

  useEffect(() => {
    if (!playing) return undefined;
    const interval = window.setInterval(() => setRemaining((time) => time <= 1 ? (setPlaying(false), 0) : time - 1), 1000);
    return () => window.clearInterval(interval);
  }, [playing]);

  async function togglePlayback() {
    const audio = audioRef.current;
    if (playing) { audio?.pause(); setPlaying(false); return; }
    if (audioSrc && audio) { try { await audio.play(); } catch { return; } }
    setPlaying(true);
  }

  return (
    <section className="voice-note-section" aria-labelledby="voice-note-title">
      <p className="stage3-section-label">06 / satu pesan suara</p>
      <h2 id="voice-note-title">Pesan suara untukmu</h2>
      <div className={`voice-note-player ${playing ? 'is-playing' : ''}`}>
        <button className="voice-note-play" type="button" aria-label={`${playing ? 'Pause' : 'Play'} voice note`} onClick={togglePlayback}>{playing ? 'Ⅱ' : '▶'}</button>
        <div className="voice-note-copy"><strong>ucapan spesial sempro</strong><span>selamat berjuang ke tahap berikutnya</span></div>
        <div className="voice-note-waveform" aria-label="Voice note waveform">{BARS.map((height, index) => <motion.span key={index} data-testid="waveform-bar" style={{ height }} animate={playing ? { scaleY: [1, .45, 1.2, .8, 1] } : { scaleY: 1 }} transition={playing ? { repeat: Infinity, duration: .8 + index * .02, delay: index * .03 } : { duration: .1 }} />)}</div>
        <time>{formatTime(remaining)}</time>
        {audioSrc && <audio ref={audioRef} src={audioSrc} onEnded={() => setPlaying(false)} onLoadedMetadata={(event) => setRemaining(Math.floor(event.currentTarget.duration))} />}
      </div>
    </section>
  );
}
