// Membuat/mengganti akun login. Pemakaian:
//   node tools/ganti-sandi.mjs <username> <sandi-baru> [sandi-lama]
// Menghasilkan assets/auth.js (hash sandi) dan assets/data-cadangan.enc.js (data cadangan terenkripsi AES-GCM).
// Pertama kali: butuh assets/data-cadangan.js (teks asli). Setelah itu, sandi-lama dipakai untuk membuka data terenkripsi.
import fs from 'node:fs';import c from 'node:crypto';
const [,, user, pass, old] = process.argv;
if (!user || !pass || pass.length < 8) { console.error('Pakai: node tools/ganti-sandi.mjs <username> <sandi-baru (min 8 huruf)> [sandi-lama]'); process.exit(1); }
const ITER = 200000, sha = b => c.createHash('sha256').update(b).digest();
const keys = (p, salt) => { const h1 = c.pbkdf2Sync(p, salt, ITER, 32, 'sha256'); return { h1, v: sha(h1).toString('hex'), aes: sha(Buffer.concat([h1, Buffer.from(':enc')])) } };
let plain;
if (fs.existsSync('assets/data-cadangan.js')) { const t = fs.readFileSync('assets/data-cadangan.js', 'utf8'); plain = t.slice(t.indexOf('=') + 1).replace(/;\s*$/, ''); }
else {
  if (!old) { console.error('Data asli tidak ada. Sertakan sandi-lama.'); process.exit(1); }
  const a = fs.readFileSync('assets/auth.js', 'utf8'), e = fs.readFileSync('assets/data-cadangan.enc.js', 'utf8');
  const A = JSON.parse(a.slice(a.indexOf('=') + 1).replace(/;\s*$/, '')), E = JSON.parse(e.slice(e.indexOf('=') + 1).replace(/;\s*$/, ''));
  const k = keys(old, A.salt); if (k.v !== A.v) { console.error('Sandi lama salah.'); process.exit(1); }
  const ct = Buffer.from(E.ct, 'base64'), d = c.createDecipheriv('aes-256-gcm', k.aes, Buffer.from(E.iv, 'base64')); d.setAuthTag(ct.subarray(ct.length - 16));
  plain = Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]).toString('utf8');
}
JSON.parse(plain);
const salt = c.randomBytes(16).toString('hex'), k = keys(pass, salt), iv = c.randomBytes(12);
const ci = c.createCipheriv('aes-256-gcm', k.aes, iv), ct = Buffer.concat([ci.update(plain, 'utf8'), ci.final(), ci.getAuthTag()]);
fs.writeFileSync('assets/auth.js', '// Dibuat oleh tools/ganti-sandi.mjs. Hanya berisi hash, bukan sandi.\nwindow.__AUTH=' + JSON.stringify({ user: user.toLowerCase(), salt, iter: ITER, v: k.v }) + ';\n');
fs.writeFileSync('assets/data-cadangan.enc.js', '// Data cadangan terenkripsi (AES-GCM). Dibuka otomatis setelah login berhasil.\nwindow.__SNAPENC=' + JSON.stringify({ iv: iv.toString('base64'), ct: ct.toString('base64') }) + ';\n');
if (fs.existsSync('assets/data-cadangan.js')) fs.renameSync('assets/data-cadangan.js', 'data-cadangan.ASLI.js');
console.log('Selesai. Akun:', user.toLowerCase());
