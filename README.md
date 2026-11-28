# Pusat Data Arsip – Pusat Halal Universitas Airlangga

Dashboard arsip berbasis HTML statis. Data dibaca dari Google Sheets.

## Fitur
- **Dokumen:** tambah, lihat, edit, gandakan, hapus (satu atau banyak sekaligus), urungkan hapus.
- **Kolom:** tambah, ubah nama, hapus, tampil/sembunyi.
- **Kategori dan folder:** buat folder baru atau kategori baru, edit, hapus (khusus buatan sendiri).
- **Kembali ke data asli:** per dokumen, per kategori, atau semuanya (mode lokal).
- **Tabel:** cari dengan sorotan, saring per kolom, urutkan, atur jumlah per halaman, impor CSV, ekspor Excel/CSV, cetak.
- **Lainnya:** favorit, grafik ringkas, riwayat aktivitas, pencarian semua arsip, mode gelap, tampilan HP, pembuat surat .docx. Tekan `/` atau `Ctrl+K` untuk mencari.

## Dua mode penyimpanan
- **Lokal (bawaan):** perubahan hanya tersimpan di browser itu. Google Sheets tidak diubah.
- **Online:** perubahan tersimpan ke Google Sheets. Lihat `PANDUAN_MODE_ONLINE.md`.

## Struktur folder
| File | Fungsi |
|---|---|
| `index.html` | Kerangka halaman |
| `assets/style.css` | Tampilan |
| `assets/config.js` | ID spreadsheet dan URL Apps Script (opsional) |
| `assets/data.js` | Pembacaan data, penyimpanan perubahan, kategori |
| `assets/ui.js` | Dialog, form, impor dan ekspor |
| `assets/app.js` | Menu dan halaman |
| `assets/surat.js` | Pembuat surat |
| `assets/auth.js`, `assets/auth-ui.js` | Login |
| `assets/template-kop.js` | Template kop surat |
| `assets/logo.png` | Logo |
| `apps-script/Code.gs` | Skrip mode online |
| `tools/ganti-sandi.mjs` | Ganti username/sandi |

## Login
Akun login tidak berubah dari versi sebelumnya. Untuk mengganti:
```
node tools/ganti-sandi.mjs <username> <sandi-baru>
```

## Sumber data
ID spreadsheet ada di `assets/config.js`. Untuk mode lokal: Bagikan → **Siapa saja yang memiliki link: Pelihat**. Nama tab harus sama persis dengan daftar di `assets/data.js` (`DIV0`, `ORG0`).

## Catatan keamanan
Login berjalan di browser, jadi hanya membatasi tampilan. Spreadsheet yang dibagikan publik tetap bisa dibaca siapa pun yang tahu ID-nya, dan ID tersebut ada di kode situs. Jangan menaruh data sensitif (data pegawai, NIK, keuangan) di spreadsheet publik. Gunakan mode online dengan spreadsheet **Dibatasi**.
