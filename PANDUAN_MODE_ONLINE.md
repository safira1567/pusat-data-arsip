# Mode Online: simpan perubahan ke Google Sheets

| | Mode Lokal (bawaan) | Mode Online |
|---|---|---|
| Perlu pemasangan | Tidak | Ya, sekitar 10 menit |
| Perubahan tersimpan di | Browser perangkat itu saja | Google Sheets |
| Terlihat pengelola lain | Tidak | Ya |
| Unggah berkas ke Drive | Tidak | Ya |
| Kembali ke data asli | Tombol di web | Google Sheets: File → Histori versi |

**Penting:** di mode lokal, perubahan hilang bila data situs di browser dihapus, dan tidak muncul di HP atau komputer lain. Untuk dipakai bersama, aktifkan mode online.

## Pemasangan
1. Buka spreadsheet arsip, lalu **Ekstensi → Apps Script**.
2. Hapus isi `Code.gs` yang ada, tempel seluruh isi `apps-script/Code.gs`, lalu **Simpan**. Jika dulu pernah ada skrip lama dengan token, hapus deployment lamanya.
3. Klik ikon roda gigi **Setelan proyek → Properti skrip → Tambahkan properti**. Nama: `TOKEN`. Nilai: teks acak minimal 24 karakter (pakai pembuat sandi).
4. **Terapkan → Deployment baru → jenis: Aplikasi web**.
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja**
5. Klik **Terapkan**, setujui izin (Spreadsheet dan Drive), lalu salin URL yang berakhiran `/exec`.
6. Di web: menu **Pengaturan**, tempel URL dan token, lalu **Tes dan sambungkan**.

Setiap perangkat pengelola perlu mengisi token sekali. URL boleh diisikan di `assets/config.js` (`apiUrl`). Token **jangan** ditaruh di file mana pun yang diunggah ke GitHub.

## Keamanan
- Siapa pun yang punya URL dan token bisa membaca dan mengubah data. Bagikan token hanya ke pengelola. Bila bocor, ganti nilai `TOKEN` (langsung berlaku).
- Setelah mode online aktif di semua perangkat, spreadsheet boleh dikembalikan ke **Dibatasi**, karena data dibaca lewat Apps Script. Perangkat yang belum mengisi token tidak akan bisa membaca data.
- Berkas unggahan masuk folder Drive `Arsip Pusat Halal (unggahan web)` milik akun pemasang. Izin berbaginya tidak diubah. Bagikan folder itu ke pengelola agar tautannya bisa dibuka.
- Akun yang terlihat di Histori versi Google Sheets adalah akun pemasang skrip.

## Memperbarui skrip
Setelah mengubah `Code.gs`: **Terapkan → Kelola deployment → Edit → Versi: Versi baru → Terapkan**, agar URL tetap sama.
