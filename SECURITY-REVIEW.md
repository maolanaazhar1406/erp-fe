# Laporan Security Audit

- **Tanggal:** 28 Desember 2026
- **Cakupan:** Audit statis frontend, konfigurasi deployment yang tersedia, serta pemeriksaan dependency offline.
- **Batasan:** Backend tidak tersedia di repository. Tidak ada endpoint backend/layanan eksternal yang diuji, tidak ada eksploitasi aktif, dan tidak ada perubahan kode atau konfigurasi selama audit awal.
- **Status:** Temuan awal telah dicatat sebelum perubahan perbaikan. Belum ada temuan yang diperbaiki; pengujian ulang pascaperbaikan masih menunggu keputusan dan implementasi.

## Ringkasan risiko

**Risiko keseluruhan: Moderat.** Kelemahan CSV dan paparan build context telah diperbaiki dan diuji di frontend ini. Otorisasi server dan TLS masih menjadi risiko bersyarat yang membutuhkan verifikasi backend atau lingkungan deployment sebelum dapat dipastikan sebagai celah yang dapat dieksploitasi.

## Temuan

### 1. Formula injection pada ekspor CSV

- **Severity:** Medium — terkonfirmasi.
- **Lokasi:** `src/utils/export.js:14-18,32-44`; data sumber antara lain `src/config/resources.js:61-79` dan `src/pages/ReportPage.jsx:103-125`.
- **Jenis:** CSV/spreadsheet formula injection.
- **Bukti dan skenario:** Ekspor CSV mengutip nilai dan menggandakan tanda kutip, tetapi tidak menetralkan nilai yang diawali `=`, `+`, `-`, `@`, atau karakter kontrol. Pengguna yang dapat memasukkan nilai ke record dapat membuat sel yang ditafsirkan sebagai formula saat CSV dibuka oleh pengguna lain di aplikasi spreadsheet. Dampaknya bergantung pada aplikasi spreadsheet, pengaturan, dan interaksi pengguna; dapat menampilkan konten menyesatkan atau memicu permintaan eksternal.
- **Rekomendasi:** Netralisasi awalan formula pada setiap nilai sebelum serialisasi CSV, termasuk awalan yang didahului whitespace atau karakter kontrol. Pertahankan escaping CSV yang ada.
- **Verifikasi setelah perbaikan:** Tambahkan unit test untuk setiap awalan berbahaya, whitespace/karakter kontrol di awal nilai, dan kutip. Periksa file CSV sebagai teks atau dengan impor lokal yang aman; jangan aktifkan formula atau tautan eksternal.

### 2. Kontrol otorisasi di sisi klien dan token yang dapat dibaca JavaScript

- **Severity:** High jika backend mempercayai klaim atau kontrol UI klien; belum terkonfirmasi di backend.
- **Lokasi:** `src/context/AuthContext.jsx:7-10,24-28,55-58`; `src/api/client.js:7-8`; proteksi route pada `src/App.jsx:15-18`; endpoint API menggunakan `/api/v1`.
- **Jenis:** Risiko broken access control dan pencurian token jika terjadi XSS.
- **Bukti dan skenario:** Aplikasi mendekode klaim JWT tanpa verifikasi tanda tangan di browser dan route guard menguji keberadaan token. Token disimpan di `localStorage`. Pengguna dapat memodifikasi state/browser storage atau memanggil endpoint API secara langsung. Jika backend tidak memverifikasi tanda tangan dan otorisasi setiap endpoint, ini dapat menjadi bypass akses. Jika XSS terjadi, JavaScript yang berjalan pada origin aplikasi dapat membaca token.
- **Rekomendasi:** Backend harus selalu memverifikasi tanda tangan, expiry, dan izin untuk setiap endpoint; jangan mengandalkan route guard atau klaim yang diperiksa UI. Pertimbangkan access token berumur pendek yang tidak disimpan di `localStorage`, atau cookie `HttpOnly`, `Secure`, dan `SameSite` dengan rancangan CSRF yang sesuai.
- **Verifikasi setelah perbaikan:** Dengan backend/test account lokal, panggil langsung API yang tidak diizinkan meskipun klaim/UI diubah dan pastikan server menolak. Jika strategi token diubah, pastikan JavaScript halaman tidak dapat membaca token dan uji refresh, logout, serta expiry.

### 3. Tidak ada TLS yang dikonfigurasi di repository

- **Severity:** Medium — bersyarat pada deployment.
- **Lokasi:** `nginx.conf:1-3`; `docker-compose.yml:7-10`; default API URL pada `src/api/client.js:5`.
- **Jenis:** Transport security.
- **Bukti dan skenario:** Nginx yang disertakan hanya mendengarkan port 80, Compose mempublikasikan layanan tersebut, dan default URL backend menggunakan HTTP. Jika aplikasi dan API dipublikasikan di jaringan tidak tepercaya tanpa TLS reverse proxy, penyerang jaringan dapat menyadap atau mengubah lalu lintas, termasuk kredensial login atau bearer token. Ini bukan temuan untuk localhost atau deployment yang sudah dilindungi TLS di ingress lain.
- **Rekomendasi:** Wajibkan HTTPS untuk aplikasi dan API di produksi, terminasi TLS di ingress/reverse proxy, redirect HTTP ke HTTPS, dan pasang HSTS pada ingress. Pertimbangkan pemeriksaan build produksi agar tidak memakai API HTTP non-local.
- **Verifikasi setelah perbaikan:** Di staging lokal, verifikasi redirect HTTPS, sertifikat dan header keamanan ingress, serta pastikan request API di browser menggunakan HTTPS.

### 4. Docker build context mencakup file repository

- **Severity:** Low — risiko bersyarat, tidak terkonfirmasi sebagai kebocoran saat ini.
- **Lokasi:** `.dockerignore` tidak ditemukan; `Dockerfile:9` menjalankan `COPY . .`. README menyebut `.dockerignore`, namun file tersebut tidak ada.
- **Jenis:** Paparan build context.
- **Bukti dan skenario:** Semua file yang tidak dikecualikan dapat dikirim ke Docker builder, termasuk `.env`, `.git`, dan `node_modules`. `.env` yang diperiksa hanya memuat URL API, bukan kredensial. Tahap runtime hanya menyalin `dist`, sehingga temuan ini tidak membuktikan file tersebut ada di image akhir. Jika rahasia kelak dimasukkan ke file dalam build context, rahasia dapat terekspos ke builder/cache atau pipeline build.
- **Rekomendasi:** Tambahkan `.dockerignore` yang mengecualikan `.env`, `.git`, `node_modules`, hasil build lokal, serta file lokal yang tidak dibutuhkan. Jangan menaruh rahasia build-time pada nilai yang dapat disematkan ke bundle `VITE_*`.
- **Verifikasi setelah perbaikan:** Periksa build context secara lokal, pastikan pengecualian berlaku, lalu periksa image runtime untuk memastikan tidak ada file `.env`/repository. Jangan mencetak atau mempublikasikan nilai rahasia saat memeriksa.

## Pemeriksaan area lain

- **XSS:** Tidak ditemukan penggunaan `dangerouslySetInnerHTML`, `innerHTML`, atau eksekusi script dinamis pada tinjauan frontend. React menampilkan nilai dinamis sebagai teks. Ini tidak meniadakan risiko XSS dari dependency, ekstensi browser, atau kode yang tidak ditinjau.
- **Validasi input:** UI memiliki metadata field/form, tetapi validasi server dan seluruh aturan bisnis tidak dapat dipastikan dari frontend. Backend tetap harus memvalidasi setiap input secara independen.
- **SQL injection:** Frontend tidak mengakses database atau menyusun query SQL. Risiko SQL injection pada REST API tidak dapat dinilai tanpa source/backend.
- **CSRF dan cookie refresh:** Axios mengirim request dengan `withCredentials: true` dan memanggil endpoint refresh. Atribut cookie `HttpOnly`, `Secure`, `SameSite`, kebijakan CORS, dan perlindungan CSRF ditentukan backend/deployment dan belum dapat diverifikasi.
- **Kebocoran data/API:** Respons backend dan redaksi field sensitif tidak dapat dinilai tanpa backend. URL API di `.env` bukan rahasia; nilai `VITE_*` masuk ke bundle browser dan tidak boleh berisi secret.
- **Dependency:** `npm audit --offline --json` selesai dengan status sukses dan melaporkan **0 vulnerabilities** dari data advisory lokal untuk 148 dependency (46 production, 103 development, 50 optional; kategori dapat tumpang tindih). Pemeriksaan offline ini tidak membuktikan status terkini terhadap advisory registry. Tidak ada pemeriksaan advisory online.

## Kontrol positif yang ditemukan

- Lockfile tersedia dan Docker build menjalankan `npm ci`.
- Request API menambahkan bearer token melalui Axios interceptor.
- Nginx menetapkan `X-Content-Type-Options: nosniff` dan `X-Frame-Options: SAMEORIGIN`.
- Image runtime Nginx hanya menyalin hasil build statis dari build stage.

## Status pengujian ulang

Audit awal tidak mengubah kode atau konfigurasi. Setelah temuan awal dicatat dan tindakan perbaikan dipilih, hasil tindak lanjutnya:

- **Temuan 1 — CSV formula injection: diperbaiki.** Serialisasi CSV sekarang menambahkan apostrof untuk nilai yang diawali awalan formula spreadsheet, termasuk yang didahului whitespace/karakter kontrol; quoting dan escaping kutip tetap berlaku. Tes regresi mencakup awalan `=`, `+`, `-`, `@`, tab, newline, carriage return, dan whitespace.
- **Temuan 2 — token di `localStorage`: diperbaiki sebagian.** Access token kini hanya disimpan di memori dan sesi dipulihkan melalui endpoint refresh saat aplikasi dibuka. Tes unit memverifikasi lifecycle token in-memory. Klaim permission di UI tetap bukan batas keamanan; validasi JWT dan otorisasi setiap endpoint backend masih perlu diverifikasi. Access token di memori tetap dapat dijangkau JavaScript yang berjalan pada origin aplikasi.
- **Temuan 3 — TLS: belum diperbaiki di repository.** Sertifikat, terminasi TLS, redirect HTTPS, dan HSTS harus dikonfigurasi pada ingress/deployment yang menyajikan aplikasi dan API. Repository ini hanya menyediakan Nginx HTTP dan tidak memiliki sertifikat atau konfigurasi deployment TLS.
- **Temuan 4 — Docker build context: diperbaiki.** `.dockerignore` mengecualikan `.env`, `.git`, dependency lokal, dan hasil build lokal; `.env.example` tetap tersedia.
- **Verifikasi lokal:** `npm test` lulus 6/6 test; `npm run build` berhasil; `git diff --check` bersih; pencarian source tidak menemukan lagi persistensi access token ke `localStorage`.
- **Belum dapat diuji:** Otorisasi backend, atribut cookie refresh, CSRF, CORS, TLS ingress, dan redaksi data API memerlukan backend/staging yang berwenang. Dependency audit hanya memakai advisory cache offline lokal dan tidak mewakili advisory terkini.

Rekomendasi awal untuk masing-masing temuan tetap tercantum pada bagian temuan. Jangan anggap pengujian frontend sebagai bukti bahwa backend atau deployment aman.
