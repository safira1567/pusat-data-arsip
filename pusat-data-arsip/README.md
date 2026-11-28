# Pusat Data Arsip – Pusat Halal Universitas Airlangga

Dashboard arsip berbasis HTML statis (tanpa server). Data dibaca dari Google Sheets, dengan login, tabel arsip, tambah/edit/hapus/unggah file, pencarian global, dan pembuat surat resmi (.docx) memakai kop Pusat Halal.

## Struktur folder
| File | Fungsi |
|---|---|
| `index.html` | Aplikasi utama (HTML, CSS, dan JavaScript, mudah dibaca dan diedit) |
| `assets/data-cadangan.js` | Data cadangan dari xlsx, dipakai bila Google Sheets belum bisa dibaca |
| `assets/template-kop.js` | Template kop surat (.docx) dalam format base64 |
| `Template_KOP_Surat.docx` | Salinan template asli (arsip, tidak dibaca aplikasi) |
| `Code.gs` | Backend Google Apps Script: simpan ke Sheets dan unggah ke Drive |
| `404.html` | Mengarahkan alamat yang salah ke halaman utama |
| `.nojekyll`, `.gitignore` | Pengaturan GitHub Pages dan Git |
| `PANDUAN_UPLOAD.md` | Panduan upload dan pemasangan lengkap |

Seluruh folder, termasuk `assets/`, harus ikut diunggah ke GitHub.

## Menambah menu atau folder baru
Buka menu **Kelola kategori** di sidebar. Pilih lokasi (Divisi, LPH, LP3H, LPK, Dokumen Pendukung, atau Folder baru), isi nama kategori dan kolom tabelnya, lalu klik **Buat kategori**. Menu baru langsung muncul di sidebar.
- Mode terhubung (Apps Script): tab baru otomatis dibuat di Google Sheets, daftar kategori tersimpan di tab `_Kategori`, dan file unggahan masuk ke subfolder Drive per kategori. Semua pengguna melihat menu yang sama.
- Mode lokal: kategori hanya tersimpan di browser itu.
- Cara manual: tambahkan satu baris di tab `_Kategori` (kolom Grup, Nama, Sheet, Deskripsi, Kolom) dan buat tab sesuai nama Sheet.

## Akun login awal
Pengguna `admin`, kata sandi `pushal2026`.

## Sumber data
Spreadsheet: `1z2V66UgLlOMbXH7MSnKtSY6LP72c6MTVhGw1eY1LCDk` (DB E-ARSIP Pusat Halal UNAIR).
Agar terbaca langsung: Bagikan, akses umum **Siapa saja yang memiliki link: Pelihat**, lalu tekan **Segarkan** di dashboard.
Nama tab harus sama persis dengan yang ada di `index.html` (konstanta `DIV` dan `ORG`).

## Catatan keamanan
Login hanya pembatas tampilan karena situs statis. Jangan menaruh data rahasia di spreadsheet yang dibagikan publik, dan ganti token di `Code.gs`.
