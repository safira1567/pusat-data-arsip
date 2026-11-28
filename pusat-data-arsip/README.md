# Pusat Data Arsip – Pusat Halal Universitas Airlangga

Dashboard arsip berbasis HTML tunggal. Data dibaca dari Google Sheets, dilengkapi login, tabel arsip, dan pembuat surat resmi (.docx) memakai template kop Pusat Halal.

## Isi folder
| File | Fungsi |
|---|---|
| `index.html` | Aplikasi utama (semua kode, data cadangan, dan template surat sudah tertanam) |
| `Template_KOP_Surat.docx` | Salinan template kop surat asli (arsip, tidak dibaca aplikasi) |
| `404.html` | Mengarahkan alamat yang salah kembali ke halaman utama |
| `.nojekyll` | Menyuruh GitHub Pages menyajikan file apa adanya |
| `.gitignore` | Daftar file yang tidak ikut diunggah |

## Akun login awal
- Pengguna: `admin`
- Kata sandi: `pushal2026`

## Menghubungkan Google Sheets
Buka spreadsheet, klik **Bagikan**, ubah akses umum menjadi **Siapa saja yang memiliki link: Pelihat**. Lalu di dashboard tekan **Segarkan**.
ID spreadsheet ada di `index.html` pada baris `const CFG={id:'...'}`.
Nama tab di Google Sheets harus sama persis dengan nama sheet di file xlsx.

## Catatan keamanan
Login hanya pembatas tampilan karena situs ini statis. Jangan menaruh data rahasia di spreadsheet yang dibagikan publik.
