# Panduan Upload ke GitHub lewat VS Code

## A. Persiapan satu kali
1. Pasang **VS Code**: https://code.visualstudio.com
2. Pasang **Git**: https://git-scm.com/downloads (centang opsi bawaan saat instalasi).
3. Punya akun GitHub (akun Anda: `safira1567`).

## B. Buat repository di GitHub
1. Buka https://github.com/new
2. Repository name: `pusat-data-arsip`
3. Pilih **Public** (wajib agar GitHub Pages gratis dan semua orang bisa akses).
4. **Jangan** centang Add README / .gitignore / license.
5. Klik **Create repository**.

## C. Upload dari VS Code
1. Ekstrak `pusat-data-arsip.zip`, lalu di VS Code pilih **File → Open Folder** dan buka folder `pusat-data-arsip`.
2. Buka terminal: menu **Terminal → New Terminal**.
3. Jalankan satu per satu (ganti nama/email dengan milik Anda, hanya sekali di komputer ini):
```
git config --global user.name "safira1567"
git config --global user.email "email-github-anda@contoh.com"
```
4. Lalu:
```
git init
git add .
git commit -m "Pusat Data Arsip pertama"
git branch -M main
git remote add origin https://github.com/safira1567/pusat-data-arsip.git
git push -u origin main
```
5. Jika muncul jendela login GitHub, pilih **Sign in with browser** lalu setujui.
   Jika diminta password, gunakan **Personal Access Token** (GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → centang `repo`).

## D. Aktifkan GitHub Pages
1. Buka https://github.com/safira1567/pusat-data-arsip/settings/pages
2. Di **Build and deployment**, Source: **Deploy from a branch**.
3. Branch: **main**, folder: **/ (root)**, klik **Save**.
4. Tunggu 1 sampai 3 menit. Alamat situs:
   **https://safira1567.github.io/pusat-data-arsip/**

## E. Mengubah sesuatu lalu memperbarui situs
Edit file di VS Code, simpan, lalu di terminal:
```
git add .
git commit -m "Perbarui dashboard"
git push
```
Situs ikut berubah dalam 1 sampai 3 menit. Tekan Ctrl+F5 untuk memuat ulang tanpa cache.

## F. Mengganti kata sandi atau akun
Jalankan di terminal VS Code (butuh Node.js):
```
node tools/ganti-sandi.mjs <username> <sandi-baru>
```
Skrip memperbarui `assets/auth.js`. Lalu `git add .`, `git commit -m "Ganti sandi"`, `git push`.

## G. Jika bermasalah
| Masalah | Solusi |
|---|---|
| `git` tidak dikenali | Tutup dan buka ulang VS Code setelah memasang Git |
| `remote origin already exists` | Jalankan `git remote set-url origin https://github.com/safira1567/pusat-data-arsip.git` |
| Push ditolak (rejected) | Jalankan `git pull origin main --allow-unrelated-histories` lalu `git push` |
| Halaman 404 | Pastikan Pages aktif dan `index.html` ada di root, bukan di dalam subfolder |
| Kategori "belum terbaca" | Periksa akses berbagi spreadsheet dan nama tab, lihat README |
| Tombol unduh surat gagal | Periksa koneksi internet lalu muat ulang |

---

# I. Melengkapi dua tab besar di Google Sheets

Tab `LP3H_Data` (11.451 baris) dan `LPH_Persuratan` (514 baris) belum terisi otomatis. Cara mengisinya tanpa menimpa tab lain:
1. Unggah `New_Dashboard_Pushal.xlsx` ke Google Drive, lalu buka dengan Google Sheets.
2. Klik kanan tab `LP3H_Data` → **Salin ke → Spreadsheet yang ada** → pilih spreadsheet arsip Anda.
3. Ulangi untuk `LPH_Persuratan`.
4. Di spreadsheet arsip, ubah nama tab hasil salinan dengan menghapus kata "Copy of" agar sama persis.
5. Jangan memakai File → Impor dengan opsi "Ganti spreadsheet", karena akan menghapus tab yang sudah ada.

# J. Memperbarui dari versi lama
Salin semua file versi baru ke folder repository, lalu **hapus** file data lama di folder `assets` yang tidak ada di versi baru:
```
git rm --ignore-unmatch assets/data-cadangan.enc.js
git add -A
git commit -m "Versi baru: edit data lewat web"
git push
```
Seluruh isi folder, termasuk `assets/`, harus ikut diunggah.

---

# L. Aturan huruf besar/kecil pada surat
Saat kotak "Rapikan huruf besar dan kecil otomatis" aktif:
- Kata hubung dan depan tidak kapital di tengah judul atau nama: dan, di, ke, dari, yang, untuk, pada, dengan, atas, serta, atau, dalam, oleh, kepada.
- Singkatan baku ditulis kapital: ASEEC, UNAIR, BPJPH, LPH, LP3H, LPK, PT, CV, WIB, NIP, dan sejenisnya. Angka Romawi ditulis kapital (Wakil Dekan I).
- Gelar dirapikan: Prof., Dr., M.Si., Ph.D, S.Gz.
- Isi dan penutup: awal kalimat berhuruf kapital. Setelah singkatan seperti s.d., dll., dsb., dan no. huruf tidak dikapitalkan. Setelah tanda titik dua huruf tidak dikapitalkan.
- Nama hari, bulan, Surabaya, Indonesia, dan Bapak/Ibu dikapitalkan.
Jika ada istilah khusus yang belum terdaftar, tambahkan ke daftar `ACR` di `assets/surat.js`.
