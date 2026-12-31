# Changelog

Semua perubahan penting pada frontend ini dicatat di sini. Perubahan berikutnya dicatat pada bagian `[Unreleased]` dan dikelompokkan menurut jenis perubahan.

## [Unreleased]

### 2026-12-31 — HRIS web, ESS, multi-company switcher

#### Added
- **Company Switcher** di `Topbar.jsx` (memakai klaim `companies` dari JWT) dan `switchCompany` di `AuthContext.jsx` yang memanggil `POST /api/v1/auth/switch-company`, mengganti token/role/permission, lalu kembali ke dashboard.
- Menu HRIS (`Pengguna > HRIS`, `Penggajian`) dan menu operasional khusus (`customMenu`): **ESS Saya** (`/ess`, selalu tampil untuk semua role), **Timesheet & Absensi** (`/hr/attendance`, `hr:attendance:read`), **Persetujuan Cuti** (`/hr/leave`, `hr:leave:read`), **Proses Payroll** (`/hr/payroll`, `hr:payroll:read`), **Perusahaan** (`/companies`, `companies:read`). Menu/search/ikon dan breadcrumb diperbarui di `Layout.jsx`/`Topbar.jsx`.
- Resource HR generik di `resources.js`: departemen, jabatan, lokasi kerja, shift, karyawan, jenis cuti, komponen gaji, kompensasi, slip gaji — dengan pemetaan permission granular `hr:*` melalui `perms` dan fallback `permFor`; penambahan akses menu HR untuk role `hr`/`manager`/`finance`.
- Halaman **`EssPage.jsx`** (`/ess`): ringkasan (absensi hari ini, saldo cuti, slip terakhir, notifikasi), absensi web clock-in/out tanpa GPS/QR/fingerprint, ajukan/batalkan cuti, saldo cuti, riwayat cuti, daftar & detail slip gaji, notifikasi (tandai dibaca/semua), edit profil.
- Halaman **`AttendancePage.jsx`** (`/hr/attendance`): daftar timesheet + filter status/tanggal, aksi finalisasi (permission `hr:attendance:manage`), tab raw time event.
- Halaman **`LeavePage.jsx`** (`/hr/leave`): daftar pengajuan cuti dengan filter status, aksi setujui/tolak (dialog alasan)/batalkan sesuai permission `hr:leave:approve`/`hr:leave:manage`.
- Halaman **`PayrollPage.jsx`** (`/hr/payroll`): buat payroll run, aksi hitung/setujui/bayar sesuai status & permission, dialog detail item, unduh ulang CSV **SIMULASI**, tab pengaturan BPJS/PTKP/biaya jabatan (JSON PTKP), tab bracket PPh 21 (lihat & ubah JSON), peringatan jelas bahwa bank export adalah dummy/tidak dikirim ke bank.
- Halaman **`CompaniesPage.jsx`** (`/companies`): daftar perusahaan (modus admin `/companies/all` atau daftar akses), tambah/ubah perusahaan, tambah anggota user+role per perusahaan; penanda perusahaan aktif.
- Utilitas `src/utils/hr.js` (format menit/jam, jam/tanggal, rupiah, label status, state machine aksi payroll, unduh file teks/CSV) dan test `tests/hr.test.js` (format, aksi payroll, label status, pemetaan permission HR).

#### Changed
- `App.jsx` menambahkan route `/ess`, `/hr/attendance`, `/hr/leave`, `/hr/payroll`, `/companies`.
- `resources.js`: `permFor` menghormati override `resource.perms`; `ROLE_SIDEBAR` finance mendapat grup `Penggajian`, `hr` mendapat `HRIS`+`Penggajian`, `manager` mendapat akses terbatas `HRIS`, dan role tak terdaftar (mis. `employee`) tetap memakai filter permission (menu ESS selalu tampil).
- `Topbar.jsx` menampilkan nama perusahaan aktif + dropdown pilihan perusahaan; `AuthContext.jsx` mengekspos `switchCompany`.

#### Validation
- `npm run build` lulus; `npm test` lulus (50 test). Backend E2E smoke untuk ESS/absensi/cuti/payroll/slip/CSV simulasi lulus.

### 2026-12-30 (lanjutan) — Sidebar berdasarkan role

#### Changed

- Sidebar (`src/components/Layout.jsx`) kini menampilkan menu sesuai role pengguna, bukan hanya berdasarkan permission generik.
- Konfigurasi sidebar per role dibuat dinamis/terpusat di `src/config/resources.js` (`ROLE_SIDEBAR`) sehingga role baru bisa ditambahkan tanpa mengubah logika sidebar.
- Pemetaan default:
  - **Finance** (`finance`): hanya menu **Keuangan** + **Laporan** + **Audit log**.
  - **Gudang/SCM** (`scm`): hanya menu terkait gudang/procurement (**Master Data** produk-kategori-satuan-supplier, **Pengadaan**, **Inventori**) + **Laporan**.
  - **Sales** (`sales`): hanya menu terkait penjualan (**Master Data** produk-pelanggan, **Penjualan**) + **Laporan**.
  - **HR** (`hr`): hanya menu terkait SDM (**Pengguna**) + **Laporan** + **Audit log**.
  - **Role lain / role baru yang belum dikonfigurasi**: tetap memakai filter permission bawaan (fallback aman).
- Menu **Dashboard** tetap tampil untuk semua role. Filter role diterapkan bersamaan dengan pengecekan permission sebagai pengaman.
- Pengaturan sidebar juga bisa dioverride dari halaman **Pengaturan** (JSON, disimpan di localStorage) untuk penyesuaian cepat tanpa rebuild.

### 2026-12-30 — Kelengkapan CRUD transaksi, approval retur, dan cetak dokumen

#### Added

- Menambahkan helper approval `src/utils/approval.js` (label status berbahasa Indonesia, status terminal, dialog konfirmasi approve/reject retur) yang dipakai `StatusControl.jsx` dan `ResourcePage.jsx`.
- Menambahkan dukungan cetak PDF untuk dokumen **Goods Receipt**, **Retur Pembelian**, **Retur Penjualan**, **Jurnal Umum**, **Saldo Awal**, dan **Pengembalian Dana Retur** di `PrintDocument.jsx`, termasuk tabel baris jurnal (akun, debit, kredit) dan total debit.
- Menambahkan unit test `tests/resource-permissions.test.js` untuk flag CRUD/printable, gating status edit/hapus, permission approval retur, field terkunci saat edit, dan helper approval.

#### Changed

- `src/config/resources.js`: mengaktifkan `update`/`remove`/`printable` pada resource transaksi, menambahkan `editableStatuses`/`deletableStatuses`, `canEditRow`/`canDeleteRow`, `lockOnEdit` pada field identitas dokumen/pembayaran/refund, `editLabel` agar label referensi tetap tampil saat terkunci, serta helper `STATUS_ACTION`, `statusPermFor`, `canEditResourceRow`, dan `canDeleteResourceRow`.
- `ResourcePage.jsx`: tombol edit/hapus/status memakai helper gating status dan permission (`purchases:approve`/`sales:approve` untuk retur, permission delete baru), tombol cetak mengikuti flag `printable`, halaman detail kini memiliki tombol **Hapus** dengan navigasi kembali ke daftar setelah berhasil.
- `FormModal.jsx`: `lockOnEdit` kini berlaku untuk field non-baris (select/text/number/checkbox/textarea) dan baris item; hint `lockOnEditHint` dapat disesuaikan per resource (Goods Receipt mengunci item & gudang, retur hanya mengunci produk).
- `StatusControl.jsx`: status non-final memakai dialog konfirmasi dan label yang sesuai, sedangkan status final (`approved`, `rejected`, `received`, `delivered`, `cancelled`) dinonaktifkan.
- Tampilan status read-only pada daftar/detail memakai label status yang ramah pengguna; `rowLabel` mendukung nomor retur, refund, jurnal, dan saldo awal.

#### Fixed

- Memperbaiki tampilan opsi referensi pada form edit ketika data referensi sudah tidak muncul di dropdown (PO/SO/retur/pembayaran) dengan fallback `editLabel`.
- Memastikan form edit **Pembayaran** dan **Pengembalian Dana Retur** mengunci field identitas yang tidak boleh diubah backend, sementara field metadata/tanggal/metode/catatan tetap dapat disesuaikan.

#### Validation

- `npm test` (46 test) dan `npm run build` lulus.

### 2026-12-30 (lanjutan) — Approval pembayaran & perlindungan bukti pembayaran

#### Added

- Pembayaran (`/payments`) kini mendukung workflow status `pending` → `approved` (`finance:approve`), dengan gating edit/hapus hanya saat `pending`.

#### Changed

- `ResourcePage.jsx`/`StatusControl.jsx` menampilkan aksi approval pembayaran; pesan konfirmasi approval dibuat generik untuk dokumen non-retur.
- Konfigurasi resource pembayaran menambahkan `statuses`, `editableStatuses`, `deletableStatuses`, dan pemetaan permission approval.

#### Fixed

- UX pencegahan penghapusan tidak sengaja: pembayaran approved tidak bisa diedit/dihapus; goods receipt/sales order yang sudah memiliki bukti pembayaran ditolak backend dengan pesan konflik.

### 2026-12-30 (lanjutan) — Sidebar, saldo awal stok, dan HPP produk

#### Added

- Menu/resource **Saldo Awal Stok** (`/r/opening-stock`) untuk input bulk saldo awal migrasi per produk+gudang (qty + harga pokok), dengan daftar riwayat dan aksi hapus.
- Field HPP di form Produk: Harga Beli, Biaya Overhead/Lain per Unit, HPP Final, Margin %, Harga Jual (patokan harga jual dan nilai persediaan).

#### Changed

- Sidebar diubah ke perilaku accordion: hanya satu grup menu terbuka; grup mengikuti menu aktif; jika tidak ada grup aktif (Dashboard) grup tertutup (`Layout.jsx`).
- Resource Produk menampilkan kolom HPP (harga beli, overhead, HPP, margin, harga jual).

#### Fixed

- Perbaikan UX saldo awal stok: data yang sudah tersimpan kini tampil di daftar (sebelumnya halaman create-only sehingga terlihat kosong) dan bisa dihapus bila salah input (dengan reversal stok/jurnal).

### 2026-12-30 (lanjutan) — Format mata uang & validasi nominal pembayaran

#### Changed

- Input nominal pembayaran dan pengembalian dana retur (`payments`, `return-refunds`) memakai format mata uang Rupiah dengan pemisah ribuan dan 2 desimal (`Rp x.xxx.xxx,xx`) agar lebih mudah dibaca.
- Saat memilih referensi tagihan/retur, nominal otomatis terisi sisa tagihan dan menampilkan info sisa.

#### Fixed

- Validasi frontend mencegah nominal pembayaran/refund <= 0 atau melebihi sisa tagihan, dengan pesan peringatan langsung pada field sebelum submit (backend tetap memvalidasi sebagai lapisan akhir).

### Added

- Menambahkan tombol **Kembali ke landing page** pada halaman login untuk memudahkan navigasi kembali ke `/`.
- Menambahkan landing page publik responsif di `/` yang menjelaskan modul dan laporan Small ERP sesuai konfigurasi aplikasi, dengan pratinjau dashboard ilustratif dan tautan masuk `/login`.
- Menjaga dashboard internal di `/` untuk sesi yang sudah terautentikasi melalui route root yang memilih antara landing publik dan shell aplikasi.

### Changed

- Memperbarui `Dashboard.jsx` dan `src/utils/report.js` agar periode laporan penjualan di dashboard bersifat dinamis (filter `Tanggal mulai`, `Tanggal akhir`, dan tombol reset `Bulan ini`) dengan default awal bulan berjalan sampai hari ini (`getDefaultDashboardPeriod`), serta grafik otomatis menyesuaikan mode harian (rentang <= 45 hari) atau bulanan (`buildSalesChartSeries`).
- Merapikan seluruh opsi dropdown statis (`FormModal.jsx`, `src/config/resources.js`) agar mendukung pasangan `{ value, label }` berbahasa Indonesia yang jelas (`Jenis retur`, `Metode`, `Jenis pembayaran`, `Tipe akun`, dan `Berlaku untuk` pada Tarif Pajak) menggantikan kode mentah seperti `purchase_return` atau `bank_transfer`.
- Menyembunyikan seluruh field ID teknis (`id`, `*_id`, `*_by`, `#id`) dari tampilan pengguna di `DetailView`, `DataView`, `ResourcePage`, `AuditLog`, `Dashboard`, `PrintDocument`, serta field `po_item_id` di form `Goods Receipt` menggunakan helper baru `src/utils/display.js`.
- Memperbaiki urutan `HERO_TITLE_KEYS` di `DetailView.jsx` agar `gr_number` diprioritaskan menjadi judul utama pada halaman detail `Goods Receipt`.
- Mengganti template frontend ke gaya **Mantis Free React Admin Template** (`codedthemes/mantis-free-react-admin-template`) berbasis Material UI (MUI) v6, `@ant-design/icons`, font `Public Sans`, dan `react-apexcharts` sambil mempertahankan React 18, Vite 5, React Router 6, serta seluruh fitur ERP.
- Menambahkan sistem tema `src/themes/` (`palette.js`, `typography.js`, `shadows.js`, `overrides.js`, `index.jsx`) dengan dukungan penuh preferensi mode terang/gelap/sistem, warna aksen dinamis (default biru Mantis `#1677ff`), kepadatan tabel nyaman/ringkas, dan pengaturan animasi.
- Memigrasikan shell navigasi (`Layout` dengan mini-drawer & drawer mobile, `Topbar` dengan pencarian `Ctrl+K`, `Logo`, `MainCard`, `AnalyticEcommerce`), semua komponen bersama (`FeedbackContext`, `DataView`, `DetailView`, `FormModal`, `StatusControl`, `ExportMenu`, `Loading`, `ErrorBoundary`, `Forbidden`, `Avatar`), serta seluruh halaman (`Login`, `Dashboard` dengan grafik ApexCharts, `ResourcePage`, `ReportPage`, `AuditLog`, `Profile`, `Settings`, `PrintDocument`) ke MUI.
- Memperbaiki import `notifyError` yang hilang pada `src/components/StatusControl.jsx`.
- Menambahkan entri `Audit log` ke pencarian menu dan breadcrumb pada `Topbar`.
- Menyederhanakan `src/index.css` menjadi stylesheet global minimal (preferensi motion, scrollbar, dan gaya cetak A4).
- Memperbarui `agents.md` dan `README.md` agar mencerminkan arsitektur MUI/Mantis terbaru.

### Fixed

- Memperbaiki form edit **Sales Order** dan **Purchase Order** (`FormModal.jsx`, `src/config/resources.js`): saat dibuka dari halaman daftar, detail transaksi (termasuk `items`) otomatis dimuat dari API terlebih dahulu sehingga item sebelumnya langsung terisi; produk pada baris item dikunci (`lockOnEdit: true`) agar tidak bisa diganti/ditambah/dihapus, sementara kuantiti dan harga tetap dapat diubah.
- Memperbaiki dropdown **Referensi** pada form **Pembayaran** (`src/config/resources.js`, `FormModal.jsx`): sumber data kini mengambil dari `accounts-payable` (`payable`) dan `accounts-receivable` (`receivable`) sesuai ID referensi yang diharapkan backend, menyembunyikan tagihan/hutang yang sudah lunas (`status === 'paid'`), dan menampilkan sisa nominal yang belum dibayar.
- Menyaring dropdown **Purchase Order** pada form **Goods Receipt** (`src/config/resources.js`, `FormModal.jsx`, `src/utils/form.js`) agar hanya menampilkan PO berstatus `confirmed` dan menyembunyikan PO yang sudah diterima (`received`), masih `draft`, atau `cancelled`.
- Memperbaiki validasi stok saat mengedit **Sales Order** (misalnya saat menambahkan/mengubah pajak): `FormModal` dan `src/utils/form.js` kini mengembalikan porsi stok yang direservasi oleh order yang sedang diedit (`getEffectiveInventoryForOrder`) serta tidak memblokir input kuantitas bila item & gudang tidak berubah (`areOrderItemsUnchanged`). Tombol **Edit** untuk order berstatus non-`draft` juga disembunyikan di `ResourcePage.jsx` sesuai aturan workflow backend.
- Memperbaiki form **Penyesuaian Stok** agar mengizinkan input angka negatif (`allowNegative: true` pada `FormModal.jsx`) dan menyelaraskan field alasan penyesuaian ke `notes` sesuai API backend.

### Added

- Menambahkan menu terpisah **Pengembalian Dana Retur** (`/api/v1/return-refunds`) di grup **Keuangan** (`src/config/resources.js`, `Layout.jsx`, `DetailView.jsx`) dengan pilihan akun Kas/Bank dan filter otomatis hanya menampilkan retur `approved` yang masih memiliki sisa refund, serta menambahkan **Laporan Retur** (`/reports/returns`) di `ReportPage.jsx`.
- Menambahkan fitur **Retur Pembelian** (`/api/v1/purchase-returns`) dan **Retur Penjualan** (`/api/v1/sales-returns`) di grup menu **Pengadaan** dan **Penjualan** (`src/config/resources.js`, `FormModal.jsx`, `DetailView.jsx`, `StatusControl.jsx`, `Layout.jsx`):
  - Dropdown otomatis menyaring PO berstatus `received` untuk retur pembelian dan SO berstatus `delivered` untuk retur penjualan, lalu mengisi `warehouse_id` dan daftar item secara otomatis.
  - Menambahkan validasi kuantiti retur di frontend (`validateReturnLineQuantities`, batas `maxFrom`) agar tidak dapat melebihi kuantiti PO/SO.
  - Menambahkan workflow **Approval** (`pending` -> `approved` / `rejected`) lewat `StatusControl` dan menonaktifkan pengubahan ulang status setelah final.
  - Mendukung filter gudang (`filterByWarehouse: true`) dan menampilkan rincian subtotal, pajak, serta total retur.
- Menambahkan pilihan **Akun Kas / Bank (`account_id`)** serta pilihan **Metode Pembayaran** (`bank_transfer`, `cash`, `qris`, `edc`, `giro`) pada form **Pembayaran** (`src/config/resources.js`, `PrintDocument.jsx`), serta menampilkan kolom `Akun Kas / Bank` pada daftar dan cetak bukti pembayaran.
- Menambahkan dukungan **Pajak Dinamis (PPN Masukan & PPN Keluaran)** yang dapat dikonfigurasi per tahun/periode dan masuk ke Neraca:
  - Menambahkan modul CRUD **Tarif Pajak** (`/api/v1/taxes`) di grup menu **Keuangan** dengan field `tax_type`, `rate`, `effective_from`, `effective_to`, `is_default`, dan `is_active`.
  - Menambahkan pilihan `tax_id` (opsional, default otomatis mengikuti tanggal order) serta ringkasan real-time **Subtotal + Pajak + Estimasi Total** pada form **Purchase Order** dan **Sales Order** (`FormModal.jsx`, `src/utils/form.js`).
  - Menambahkan kolom `subtotal` dan `tax_amount` pada daftar PO/SO dan detail pajak pada cetak PDF (`PrintDocument.jsx`).
  - Menambahkan unit test perhitungan pajak di `tests/tax.test.js`.
- Menambahkan dukungan **Gudang (Warehouses)** untuk stok, penerimaan barang, penyesuaian stok, dan penjualan:
  - Menambahkan modul CRUD master **Gudang** (`/api/v1/warehouses`) di grup menu **Inventori** dengan permission `inventory:*` dan ikon khusus di sidebar.
  - Menambahkan field wajib **Gudang** (`warehouse_id`) pada form **Goods Receipt** (gudang tujuan), **Sales Order** (gudang asal), dan **Penyesuaian Stok**.
  - Memperbarui perhitungan dan validasi stok tersedia pada **Sales Order** (`src/utils/form.js` & `FormModal.jsx`) agar terisolasi per gudang yang dipilih.
  - Menambahkan kolom **Gudang** (`warehouse_name`) pada daftar **Saldo Stok**, **Goods Receipt**, **Sales Order**, serta info gudang pada cetak PDF **Sales Order**.
  - Menambahkan filter dropdown **Gudang** di toolbar daftar **Saldo Stok**, **Pergerakan Stok**, **Goods Receipt**, dan **Sales Order** (diteruskan sebagai parameter `warehouse_id` ke list dan ekspor).
  - Menambahkan unit test isolasi stok per gudang di `tests/warehouse-stock.test.js` dan memperbarui dokumentasi endpoint di `README.md`.
- Menambahkan manajemen sesi otomatis logout di `AuthContext` dengan utilitas `src/utils/session.js`:
  - **Idle timeout** (default 15 menit, dapat dikonfigurasi via `VITE_SESSION_IDLE_MINUTES` pada `.env.example` / `.env`).
  - **Dialog peringatan hitung mundur 60 detik** (`SessionWarningDialog.jsx`) sebelum otomatis logout dengan tombol **Tetap masuk** dan **Keluar sekarang**.
  - **Pemantauan masa berlaku JWT (`exp`)**: memperpanjang access token secara senyap saat pengguna aktif dan otomatis logout saat token kedaluwarsa atau gagal di-refresh.
  - **Sinkronisasi antar tab**: aktivitas memperpanjang sesi di tab lain dan logout (manual atau otomatis) langsung mengeluarkan seluruh tab yang terbuka (hanya menyimpan timestamp di `localStorage`, access token tetap di memori).
  - Menampilkan batas auto-logout tidak aktif di halaman `Profile`.
- Menambahkan unit test untuk utilitas sesi di `tests/session.test.js`.
- Memperbarui `README.md` bagian konfigurasi dengan variabel `VITE_SESSION_IDLE_MINUTES`.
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
- Menampilkan stok tersedia pada pilihan produk Sales Order, membatasi qty per baris, dan menolak total qty melebihi stok saat submit; `npm test` lulus 17/17 dan production build berhasil.
