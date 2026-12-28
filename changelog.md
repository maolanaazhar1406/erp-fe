# Changelog

Semua perubahan penting pada frontend ini dicatat di sini. Perubahan berikutnya dicatat pada bagian `[Unreleased]` dan dikelompokkan menurut jenis perubahan.

## [Unreleased]

### Added

- Menambahkan `agents.md` berisi ringkasan arsitektur, perintah kerja, aturan perubahan, dan kewajiban memperbarui changelog.
- Menambahkan unit test untuk utilitas format tanggal menggunakan `node:test`, tanpa dependency tambahan.
- Menambahkan perintah `npm test` dan dokumentasi cara menjalankan test.
- Menetralkan awalan formula spreadsheet pada nilai ekspor CSV, menambahkan tes regresi, dan menyimpan access token hanya di memori browser.
- Menambahkan `.dockerignore` untuk mencegah `.env`, `.git`, dan dependency lokal masuk ke Docker build context.
- Memperbarui dokumentasi autentikasi dan keamanan deployment berdasarkan hasil security audit.
- Memperbaiki form saldo awal agar menampilkan dua baris akun sejak awal dan tidak menunjukkan status seimbang untuk satu baris debit/kredit.
- Membuat input debit/kredit saldo awal saling eksklusif per baris dan menambahkan petunjuk pengisian.
- Merapikan baris saldo awal menjadi kartu akun dengan layout responsif, judul baris, dan kontrol hapus yang lebih jelas.
- Memperbaiki parameter laporan neraca agar memakai tanggal `as_of_date` dan menampilkan filter tanggal yang sesuai.
