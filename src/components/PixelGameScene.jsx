import { motion } from 'framer-motion';

const FLOWERS = [
  { id: 'sun', emoji: '🌻', top: '24%', left: '22%' },
  { id: 'tulip', emoji: '🌷', top: '58%', left: '48%' },
  { id: 'rose', emoji: '🌹', top: '32%', left: '75%' },
];

export default function PixelGameScene({ collected, onCollect, onWin }) {
  const won = collected.length === FLOWERS.length;

  function collect(id) {
    if (collected.includes(id)) return;
    onCollect(id);
  }

  return (
    <main className="pixel-scene scene-shell">
      <div className="pixel-stars" aria-hidden="true">✦　·　✧　　·　✦　　·　✧</div>
      <p className="pixel-kicker">STAGE 02 / GAME QUEST</p>
      <h1>Petik bunga</h1>
      <p className="pixel-intro">Bantu si kecil mengumpulkan bunga untuk membuka halaman berikutnya.</p>
      <div className="pixel-hud"><span> BUNGA TERKUMPUL: {collected.length}/3</span><span>♥ HEARTS: 099</span></div>
      <div className="pixel-board" aria-label="Taman pixel tempat mengumpulkan bunga">
        <div className="pixel-cloud cloud-one" aria-hidden="true">▰▰▰</div>
        <motion.div className="pixel-cat" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>🐈</motion.div>
        {FLOWERS.map((flower) => (
          <button
            key={flower.id}
            className={`pixel-flower ${collected.includes(flower.id) ? 'is-collected' : ''}`}
            style={{ top: flower.top, left: flower.left }}
            aria-label={`Petik bunga ${flower.id}`}
            type="button"
            onClick={() => collect(flower.id)}
          >{collected.includes(flower.id) ? '✦' : flower.emoji}</button>
        ))}
        <div className="pixel-ground" aria-hidden="true" />
      </div>
      <p className="pixel-status" aria-live="polite">{won ? 'Semua bunga sudah mekar — halaman rahasia terbuka!' : 'Cari tiga bunga yang tersembunyi di taman.'}</p>
      <button className="pixel-continue" type="button" disabled={!won} onClick={onWin}>{won ? 'LANJUTKAN CERITANYA →' : 'KUMPULKAN SEMUANYA'}</button>
    </main>
  );
}
