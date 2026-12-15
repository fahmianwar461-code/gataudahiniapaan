# Mailbox Stamp Landing Design

## Intent
Perbarui landing page agar pengguna menyusun tiga perangko kucing ke amplop di taman bunga sebelum surat tersegel dan dikirim ke kotak pos menuju Stage 2.

## Goals
- Memakai `taman bunga.jpg` sebagai background penuh halaman awal.
- Menampilkan amplop dan `kotakpos.jpg` sebagai objek terpisah.
- Menyediakan enam pilihan perangko dari folder `Pranko`.
- Mendukung klik maupun drag-and-drop untuk mengisi tepat tiga slot amplop.
- Menjalankan animasi amplop tersegel mengecil, berotasi, dan meluncur ke mulut kotak pos sebelum `onOpen` dipanggil.

## Non-goals
- Tidak mengubah alur Stage 2/Stage 3.
- Tidak mengedit atau memproses file gambar sumber secara destruktif.

## Approach
State dan event tetap lokal di `MailboxScene`: perangko yang dipilih disimpan sebagai array unik berisi maksimal tiga id. Klik memilih perangko berikutnya; pointer drag memindahkan perangko ke slot yang paling dekat saat dilepas. CSS menangani komposisi taman, kotak pos, amplop, slot, dan keyframe pengiriman. Setelah array berisi tiga item, efek seal dan delivery dimainkan lalu callback stage dipanggil.

## Constraints
- Tetap React + Framer Motion yang sudah dipakai proyek.
- Interaksi harus dapat dipakai mouse, touch, keyboard, dan drag HTML5.
- `onOpen` dipanggil sekali setelah animasi selesai.
