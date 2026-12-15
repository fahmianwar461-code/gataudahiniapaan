# Handoff: Gift scrapbook web

Dokumen ini merangkum tujuan, keputusan, hasil kerja, pemeriksaan, dan pekerjaan tersisa. Model berikutnya dapat membaca file ini terlebih dahulu, lalu melanjutkan dari kondisi proyek saat ini.

## Ringkasan permintaan

Pengguna meminta dibuatkan gift web yang meniru nuansa video referensi `C:\Users\user\Downloads\vid.mp4`. Video memperlihatkan pembuka amplop di taman, permainan bunga, lalu scrapbook romantis dengan musik, kartu foto, pesan, dan kejutan yang digaruk.

Pengguna menyetujui arah scrapbook interaktif yang dibuka dengan amplop. Arah yang dipilih adalah satu halaman scrapbook, tanpa mini-game bunga. Pengguna meminta bahan yang sudah ada dipakai dan materi tambahan dicari jika diperlukan. Video diperlakukan sebagai referensi visual, bukan sebagai instruksi produk yang harus diikuti kata demi kata.

## Kondisi proyek dan aset yang tersedia

- Belum ada framework, package manager, atau aplikasi web sebelum pekerjaan ini. Proyek berupa folder aset statis dan **bukan Git repository** (`git status` menyatakan bukan repository).
- `1.jpg` adalah ilustrasi taman bunga dengan kotak surat dan dipakai sebagai latar pembuka serta fallback gambar lokal.
- `Gift bahan/` saat ini berisi tiga lembar sumber JPG bernama `Gemini_Generated_Image_…jpg`.
- `Stiker transparan/Bunga/` berisi 30 PNG transparan dan `Stiker transparan/kucing/` berisi 18 PNG transparan. Beberapa stiker dari folder ini dipakai sebagai ornamen web.
- Foto pribadi, nama penerima yang sebenarnya, pesan khusus, dan file musik pribadi tidak disediakan. Teks di halaman adalah contoh generik yang dapat diganti.

## Pemrosesan stiker sebelumnya

Dalam percakapan sebelum pembuatan web, pengguna meminta penghapusan latar dan clipping stiker mengikuti bentuknya. Sumber di `Gift bahan/` sempat berbeda nama/isinya setelah perintah diulang. Hasil akhir yang tersedia sekarang adalah 48 PNG transparan dalam folder `Stiker transparan/`: 30 bunga dan 18 kucing. Hasil itu berasal dari lembar stiker berlatar hitam; area foreground dipisahkan dan setiap stiker dibuat sebagai PNG dengan alpha transparan. Gunakan hasil yang ada. Jangan mengulang ekstraksi kecuali sumber berubah atau pengguna meminta koreksi.

## Hasil web yang sudah dibuat

- `index.html` — halaman pembuka amplop, scrapbook, kartu kenangan, bagian lagu, pesan surat, scratch card, dan footer.
- `styles.css` — ilustrasi amplop di atas taman, kertas scrapbook bernuansa burgundy, kartu bertumpuk, layout responsif, focus state, dan aturan `prefers-reduced-motion`.
- `script.js` — konfigurasi konten yang dapat diedit, pembuatan kartu gambar, buka/tutup hadiah, embed YouTube saat tombol lagu ditekan, serta scratch-to-reveal dengan tombol aksesibel.
- `ASSETS.md` — sumber aset dan panduan personalisasi.
- `docs/superpowers/specs/2026-12-06-gift-web-design.md` — rancangan fitur yang disetujui.
- `docs/superpowers/plans/2026-12-06-gift-scrapbook.md` — rencana implementasi; beberapa pemeriksaan visual masih belum dicentang.

Fungsi yang dibuat:

1. Pengunjung membuka amplop dari sampul taman; tombol replay membawa kembali ke sampul.
2. Scrapbook menampilkan teks dan tiga kartu gambar: ilustrasi taman lokal, foto kelopak bunga Unsplash, dan stiker kucing lokal.
3. Tombol **Putar lagu** baru membuat iframe YouTube setelah diklik. Tautan langsung YouTube tetap tersedia.
4. Pesan rahasia dapat dibuka dengan menggosok permukaan foil memakai pointer/touch atau menekan tombol aksesibel.
5. Nama, pengirim, pesan, teks rahasia, judul/artis lagu, ID video, dan daftar kartu bisa diubah dari objek `giftContent` dekat awal `script.js`.

## Sumber eksternal

- Foto kelopak bunga oleh Buddy AN di Unsplash: <https://unsplash.com/photos/fallen-cherry-blossoms-cover-the-ground-Zz4GlBSskFQ>. Foto dipakai sebagai kartu contoh, bukan diklaim sebagai foto pribadi penerima. Kredit terlihat di footer; detail penggunaan dicatat di `ASSETS.md`.
- Lagu mengikuti video referensi: video resmi Ed Sheeran — “Perfect” di YouTube: <https://www.youtube.com/watch?v=2Vv-BfVoq4g>. Pemutar hanya dimuat setelah pengunjung menekan tombol.
- Isi halaman inti dan gambar proyek bersifat lokal. Foto Unsplash dan pemutar YouTube memerlukan internet. Jika foto Unsplash gagal, `script.js` menggantinya dengan ilustrasi `1.jpg`.

## Pemeriksaan dan perbaikan yang telah dilakukan

- Server statis lokal berhasil mengirim `index.html`, `styles.css`, `script.js`, `1.jpg`, satu stiker bunga, dan satu stiker kucing dengan HTTP 200.
- Jalur file stiker yang dirujuk halaman diperiksa dan tersedia.
- Tinjauan kode menemukan jeda 620 ms pada pembuka tetap berjalan ketika CSS menggunakan mode minim gerakan. `script.js` sudah diperbaiki: `openingDelay` menjadi 0 saat `(prefers-reduced-motion: reduce)` aktif, dan tetap 620 ms untuk animasi normal.
- Browser belum berhasil dipakai untuk pratinjau interaktif. Node/Playwright tidak tersedia di PATH. Peluncuran Chrome headless gagal dengan `Access is denied` dari Crashpad/Mojo (exit code `-36863`). Karena itu, interaksi dan tampilan pada viewport nyata belum dikonfirmasi secara visual. Tidak ada suite tes proyek yang dijalankan.
- Tidak ada perubahan yang diunggah atau dipublikasikan ke layanan luar.

## Pekerjaan lanjutan yang disarankan

1. Buka halaman di browser modern dan periksa sampul serta scrapbook pada desktop dan ponsel.
2. Coba alur amplop → scrapbook → replay; uji tombol keyboard dan fokus setelah pindah layar.
3. Uji scratch card dengan mouse dan touch, tombol fallback aksesibel, serta reset setelah replay.
4. Periksa mode minim gerakan, status gambar Unsplash, fallback lokal, dan pemuatan YouTube setelah klik.
5. Jika pengguna memberikan nama, foto, pesan, atau lagu pilihan, ganti contoh di `giftContent` tanpa mengubah alur interaksi. Jangan menganggap foto stok sebagai kenangan pribadi.
6. Bila ada bug yang ditemukan, telusuri penyebabnya sebelum mengubah kode. Setelah perubahan, ulangi pemeriksaan browser yang relevan.

## Menjalankan secara lokal

Dari akar proyek, jalankan:

```powershell
python -m http.server 8000
```

Lalu buka <http://localhost:8000>. Server lokal hanya menyajikan file; koneksi internet tetap diperlukan untuk foto Unsplash dan YouTube.

## Catatan untuk model penerus

- Mulai dengan membaca `HANDOFF.md`, kemudian `docs/superpowers/specs/2026-12-06-gift-web-design.md`, `docs/superpowers/plans/2026-12-06-gift-scrapbook.md`, dan file web yang relevan.
- Pertahankan cakupan scrapbook satu halaman tanpa mini-game bunga kecuali pengguna mengubah permintaan.
- Jangan menghapus/memindahkan sumber di `Gift bahan/`, `Stiker transparan/`, atau `1.jpg`.
- Jangan menyatakan interaksi lolos uji sebelum benar-benar dapat dijalankan di browser. Batasan pemeriksaan di atas masih berlaku.
