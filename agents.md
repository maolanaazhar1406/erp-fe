# Panduan Agen

## Ringkasan proyek

Small ERP adalah frontend SPA berbahasa Indonesia untuk aplikasi ERP. Frontend dibuat dengan React 18, Vite 5, dan Material UI (MUI) v6 bergaya template Mantis (`codedthemes/mantis-free-react-admin-template`), menggunakan `@ant-design/icons`, font `Public Sans`, `react-apexcharts`, React Router 6, dan Axios untuk REST API backend Go pada `/api/v1`. Hasil produksi disajikan sebagai file statis oleh Nginx.

## Peta kode

- `src/main.jsx`: memasang font `Public Sans`, provider preferensi, tema MUI Mantis, router, feedback, autentikasi, dan CSS global minimal.
- `src/themes/`: sistem tema Mantis (palette light/dark & aksen dinamis, typography, shadows, component overrides).
- `src/App.jsx`: deklarasi route publik dan route yang membutuhkan autentikasi.
- `src/api/`: Axios client, penanganan token/refresh, dan progress request.
- `src/config/resources.js`: konfigurasi endpoint, field form, dan kapabilitas CRUD modul.
- `src/context/`: state autentikasi, preferensi tampilan, toast, dan konfirmasi berbasis MUI.
- `src/components/`: komponen UI bersama berbasis MUI (`Layout` drawer, `Topbar` app bar, `MainCard`, `AnalyticEcommerce`, `Logo`, tabel, form modal, dan detail).
- `src/pages/`: dashboard (dengan grafik ApexCharts), login, halaman resource, laporan, profil, pengaturan, audit, dan cetak.
- `src/utils/`: utilitas format tanggal, form, laporan, dan ekspor.
- `src/index.css`: stylesheet global minimal (preferensi motion, scrollbar, dan stylesheet cetak dokumen A4); diimpor hanya dari `src/main.jsx`.

Sebagian besar modul ERP menggunakan halaman resource generik dan konfigurasi pada `src/config/resources.js`; jangan membuat implementasi khusus jika pola yang sudah ada mencukupi.

## Cara kerja

- Token akses hanya disimpan di memori browser; cookie refresh dipakai untuk memulihkan sesi saat aplikasi dibuka dan Axios menangani refresh setelah respons 401.
- API memakai format respons backend dengan payload di `data` dan metadata paginasi opsional di `meta`.
- Konfigurasi `VITE_API_BASE_URL` ditanam ke bundle saat build. Default-nya `http://localhost:8080`.
- Produksi menggunakan multi-stage Docker build dan konfigurasi Nginx untuk fallback SPA.

## Perintah kerja

- `npm run dev`: menjalankan server pengembangan Vite.
- `npm test`: menjalankan unit test dengan test runner bawaan Node.js (`node:test`).
- `npm run build`: memverifikasi aplikasi dapat dibangun untuk produksi; jalankan setelah perubahan yang memengaruhi aplikasi.
- `npm run preview`: menyajikan hasil build lokal.

Test unit diletakkan di `tests/` dengan nama `*.test.js`. Uji perilaku yang dapat diamati dan edge case yang relevan; hindari menguji detail implementasi internal.

## Aturan perubahan

- Ikuti pola, penamaan, dan gaya yang sudah digunakan di file terkait; pertahankan perubahan sekecil mungkin.
- Jangan menambahkan dependency untuk test sederhana yang bisa dijalankan dengan Node.js bawaan.
- Pertahankan dukungan browser dan pola React yang sudah digunakan. Perubahan API harus tetap konsisten dengan backend dan bentuk respons yang didokumentasikan.
- Jangan mencatat rahasia, token, atau nilai `.env` ke source control.
- Perbarui `changelog.md` untuk setiap perubahan yang dilakukan, termasuk perubahan dokumentasi dan test. Catat ringkasan serta dampak yang dapat dilihat pengguna/pengembang di bagian `[Unreleased]`.
- Perbarui dokumentasi yang terdampak langsung oleh perubahan.
