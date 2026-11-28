# Pusat Data Arsip – Pusat Halal Universitas Airlangga

Dashboard arsip berbasis HTML statis (tanpa server dan tanpa Apps Script). Data dibaca langsung dari Google Sheets, dengan login, tabel arsip, pencarian global, dan pembuat surat resmi (.docx) memakai kop Pusat Halal. Tampilan menyesuaikan HP, tablet, dan PC.

## Struktur folder
| File | Fungsi |
|---|---|
| `index.html` | Aplikasi utama (HTML, CSS, dan JavaScript, mudah dibaca dan diedit) |
| `assets/data-cadangan.enc.js` | Data cadangan dari xlsx, **terenkripsi** (AES-GCM), baru terbuka setelah login berhasil |
| `assets/auth.js` | Hash akun login (bukan sandi asli) |
| `assets/logo.png` | Logo Universitas Airlangga untuk header |
| `tools/ganti-sandi.mjs` | Skrip Node untuk mengganti username/sandi |
| `assets/template-kop.js` | Template kop surat (.docx) dalam format base64 |
| `Template_KOP_Surat.docx` | Salinan template asli (arsip, tidak dibaca aplikasi) |
| `404.html` | Mengarahkan alamat yang salah ke halaman utama |
| `.nojekyll`, `.gitignore` | Pengaturan GitHub Pages dan Git |
| `PANDUAN_UPLOAD.md` | Panduan upload dan pemasangan lengkap |

Seluruh folder, termasuk `assets/`, harus ikut diunggah ke GitHub.

## Mengubah data
Edit langsung di Google Sheets (tombol **Edit di Google Sheets**), lalu tekan **Segarkan** di dashboard. Menu baru: buat tab baru di spreadsheet dan daftarkan satu baris di tab `_Kategori` (kolom Grup, Nama, Sheet, Deskripsi).

## Login
Seluruh halaman dan data cadangan terkunci sampai login benar. Sandi disimpan sebagai hash PBKDF2 (200.000 putaran), salah sandi tidak membuka apa pun, dan 5 kali salah mengunci login 30 detik. Sandi awal diberikan langsung oleh pembuat. Segera ganti:
```
node tools/ganti-sandi.mjs <username> <sandi-baru> <sandi-lama>
```
Lalu `git add . && git commit -m "Ganti sandi" && git push`. Simpan file `data-cadangan.ASLI.js` (tidak diunggah, ada di `.gitignore`) di komputer sendiri.

## Sumber data
Spreadsheet: `1T8tCIZgkJepqbEFH8n8xFjviI8TFfwY9uYuPNd-4-dc`.
Agar terbaca langsung: Bagikan, akses umum **Siapa saja yang memiliki link: Pelihat**, lalu tekan **Segarkan** di dashboard.
Nama tab harus sama persis dengan yang ada di `index.html` (konstanta `DIV` dan `ORG`). Data cadangan lama tidak dipakai (`USE_SNAP=false`).

## Catatan keamanan
Situs ini statis, jadi login dijalankan di browser. Data cadangan terenkripsi, tetapi spreadsheet yang dibagikan publik (Siapa saja dengan link) tetap bisa dibaca siapa pun yang tahu ID-nya. Jangan menaruh data rahasia di spreadsheet yang dibagikan publik, dan ganti token di `Code.gs`.
