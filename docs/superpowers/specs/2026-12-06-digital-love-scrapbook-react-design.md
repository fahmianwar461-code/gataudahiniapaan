# Digital Love Scrapbook — React Design

## Intent

Mengubah gift web statis menjadi pengalaman cerita interaktif bertema **Digital Love Scrapbook** yang mengikuti referensi video: pengguna membuka kotak pos di taman, menyelesaikan mini-game pixel sederhana, lalu masuk ke scrapbook romantis yang dapat di-scroll.

## Goals

- Menggunakan React + Vite, Tailwind CSS, dan Framer Motion.
- Memusatkan alur pada state `stage` di `App.jsx` dengan tiga nilai: `mailbox`, `pixel-game`, `scrapbook`.
- Menyediakan transisi `FlowerWipeTransition` saat pindah dari stage 1 → 2 dan 2 → 3.
- Memakai aset lokal yang sudah ada tanpa menghapus sumber lama.
- Menyediakan pengalaman responsif dan tetap usable dengan keyboard serta `prefers-reduced-motion`.
- Menyiapkan folder `src/components/` dan `public/assets/` untuk aset dan komponen lanjutan.

## Non-goals

- Tidak meniru video frame-by-frame atau menyalin materi berhak cipta.
- Tidak membuat backend, login, database, atau CMS.
- Musik eksternal tidak diputar otomatis; jika dipertahankan, harus dimulai lewat interaksi pengguna.

## User flow

1. **Mailbox**: latar taman, kotak pos/amplop, judul romantis, tombol “Buka surat”.
2. **Pixel game**: layar retro dengan karakter kucing pixel, bunga yang perlu dikumpulkan; ketika target tercapai, tombol lanjut terbuka.
3. **Scrapbook**: halaman kertas panjang berisi hero, kartu memori, surat, pesan rahasia, dan ornamen bunga/kucing yang bisa di-scroll.

## Approaches

1. **Migrasi penuh React/Vite + Tailwind + Framer Motion (dipilih)** — struktur komponen dan state paling jelas, mudah dikembangkan, dan paling sesuai prompt. Memerlukan scaffold dependency dan migrasi visual dari halaman statis.
2. **Wrapper React atas halaman statis** — lebih cepat, tetapi state tiga stage dan animasi akan bergantung pada DOM lama sehingga rawan konflik dan sulit dirawat.
3. **Bangun ulang minimal tanpa aset lama** — struktur bersih, tetapi mengorbankan ilustrasi dan stiker yang sudah tersedia serta hasil scrapbook sebelumnya.

## Technical design

- `src/App.jsx` memiliki `stage`, `transitioning`, dan state mini-game (`collectedFlowers`, `gameWon`).
- `src/components/MailboxScene.jsx` menangani pembuka taman dan event lanjut.
- `src/components/PixelGameScene.jsx` menangani grid pixel, kontrol klik/touch/keyboard, skor, dan kondisi menang.
- `src/components/FlowerWipeTransition.jsx` menampilkan lapisan kelopak/buket menggunakan Framer Motion; callback selesai mengubah stage.
- `src/components/ScrapbookScene.jsx` menampilkan konten scrollable dan memakai aset lokal di `public/assets/`.
- `src/index.css` memuat token warna, tekstur, utility Tailwind, dan fallback motion.
- `index.html` memuat Google Fonts: Cormorant Garamond, Press Start 2P, Special Elite, dan Caveat.
- Aset yang ada disalin/ditata ke `public/assets/` memakai nama yang aman untuk URL; file sumber lama tetap dipertahankan.

## Content defaults

Nama penerima dan pesan memakai placeholder romantis yang mudah diganti di konfigurasi konten. Mini-game memakai target kecil agar alur cerita tetap singkat, bukan game kompetitif.

## Open builder calls

- Detail pixel-art dibuat dengan CSS/emoji/shape lokal supaya tidak memerlukan aset eksternal tambahan.
- Audio/video pribadi belum tersedia; area musik dibuat sebagai kontrol opsional yang tidak menghalangi alur.
- Karena project belum memiliki package manager, scaffold dibuat minimal dengan Vite dan script `dev`, `build`, serta `preview`.
