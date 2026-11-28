// Membuat/mengganti akun login. Pemakaian:
//   node tools/ganti-sandi.mjs <username> <sandi-baru>
// Menghasilkan assets/auth.js (hash sandi, bukan sandi asli).
import fs from 'node:fs'; import c from 'node:crypto';
const [,, user, pass] = process.argv;
if (!user || !pass || pass.length < 8) { console.error('Pakai: node tools/ganti-sandi.mjs <username> <sandi-baru (min 8 karakter)>'); process.exit(1); }
const ITER = 200000, salt = c.randomBytes(16).toString('hex');
const h1 = c.pbkdf2Sync(pass, salt, ITER, 32, 'sha256');
const v = c.createHash('sha256').update(h1).digest('hex');
fs.writeFileSync('assets/auth.js', '// Dibuat oleh tools/ganti-sandi.mjs. Hanya berisi hash, bukan sandi.\nwindow.__AUTH=' + JSON.stringify({ user: user.toLowerCase(), salt, iter: ITER, v }) + ';\n');
console.log('Selesai. Akun:', user.toLowerCase());
