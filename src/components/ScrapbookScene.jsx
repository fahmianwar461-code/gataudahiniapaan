import { useState } from 'react';
import { motion } from 'framer-motion';

const memories = [
  { title: 'small joys', text: 'caramu menemukan bahagia dari hal-hal kecil', image: '/assets/flower-sticker.png', rotate: '-2deg' },
  { title: 'soft days', text: 'tawa yang membuat hari biasa terasa istimewa', image: '/assets/garden.jpg', rotate: '2deg' },
  { title: 'always you', text: 'tempat pulang yang tak pernah terasa jauh', image: '/assets/cat-sticker.png', rotate: '-1deg' },
];

export default function ScrapbookScene({ onReplay }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <main className="scrapbook-scene">
      <nav className="scrap-nav"><span> digital love scrapbook</span><button type="button" onClick={onReplay}>↶ mulai lagi</button></nav>
      <section className="scrap-hero">
        <p className="kicker">CHAPTER THREE / A PAGE FOR YOU</p>
        <h1>Hal-hal kecil<br /><em>yang kusimpan</em></h1>
        <p className="scrap-lede">Aku mengumpulkan beberapa hal menarik di sini, supaya kapan pun kamu butuh senyum, kamu tahu harus kembali ke mana.</p>
        <div className="scribble-date">hari ini, dan hari hari selanjutnya </div>
        <span className="tape tape-left" aria-hidden="true" />
        <span className="tape tape-right" aria-hidden="true" />
      </section>
      <section className="memory-section">
        <div className="section-label"><span>01</span><p>potongan cerita kecil</p></div>
        <h2>Hal-hal yang menyertai hari baikmu</h2>
        <div className="memory-grid">
          {memories.map((memory, index) => <motion.article key={memory.title} className="memory-card" style={{ '--rotate': memory.rotate }} whileHover={{ y: -8, rotate: 0 }}>
            <img src={memory.image} alt="" />
            <p>{String(index + 1).padStart(2, '0')} / {memory.title}</p>
            <h3>{memory.text}</h3>
          </motion.article>)}
        </div>
      </section>
      <section className="letter-section">
        <div className="letter-card"><p className="section-label">02 / dari dirikuu</p><h2>Untuk manusia lucu sepertimu</h2><p>Selamat atas semua pencapaianmu. Semoga kamu selalu ingat: kamu disayangi, bahkan di hari-hari ketika kamu lupa dengan dirimu sendiri.</p><p className="signoff">Dengan ,<br /><strong>aku </strong></p></div>
        <div className="secret-card"><p className="section-label">03 / pesan rahasia</p>{revealed ? <motion.div initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }}><h2>Kamu adalah rumah.</h2><p>Dan aku selalu menemukan jalan pulang kepadamu.</p></motion.div> : <><div className="secret-placeholder">?</div><button type="button" onClick={() => setRevealed(true)}>buka pesan rahasia</button></>}</div>
      </section>
      <footer className="scrap-footer">dibuat khusus untuk dirimu <span>😊</span></footer>
    </main>
  );
}
