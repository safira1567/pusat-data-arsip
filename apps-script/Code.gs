/**
 * Pusat Data Arsip - API tulis untuk Google Sheets.
 * Pasang dari spreadsheet: Ekstensi > Apps Script. Lihat PANDUAN_MODE_ONLINE.md.
 *
 * Token TIDAK ditulis di kode. Simpan di: Setelan proyek > Properti skrip
 *   Properti: TOKEN   Nilai: sandi acak minimal 24 karakter
 */
const CAT_SHEET = '_Kategori';
const UPLOAD_FOLDER = 'Arsip Pusat Halal (unggahan web)';
const MAX_ROWS = 2000;

function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents);
    const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!token || token.length < 24) throw new Error('TOKEN belum diatur di Properti skrip (minimal 24 karakter).');
    if (q.token !== token) { Utilities.sleep(1500); throw new Error('Token salah.'); }

    const readers = { ping: () => 'ok', cats: listCats, read: () => readSheets(q.sheets) };
    const writers = {
      append: () => appendRows(q), update: () => updateRow(q), delete: () => deleteRows(q),
      addColumn: () => addColumn(q), renameColumn: () => renameColumn(q), deleteColumn: () => deleteColumn(q),
      createCategory: () => createCategory(q), updateCategory: () => updateCategory(q), removeCategory: () => removeCategory(q),
      upload: () => upload(q)
    };
    if (Object.prototype.hasOwnProperty.call(readers, q.action)) return reply({ ok: true, data: readers[q.action]() });
    if (!Object.prototype.hasOwnProperty.call(writers, q.action)) throw new Error('Aksi tidak dikenal.');
    const lock = LockService.getScriptLock();
    lock.waitLock(30000);
    try { const data = writers[q.action](); SpreadsheetApp.flush(); return reply({ ok: true, data: data === undefined ? null : data }); }
    finally { lock.releaseLock(); }
  } catch (err) {
    return reply({ ok: false, error: String(err && err.message || err) });
  }
}
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
const book = () => SpreadsheetApp.getActiveSpreadsheet();

function getSheet(name) {
  if (!name || String(name).charAt(0) === '_') throw new Error('Tab tidak diizinkan.');
  const s = book().getSheetByName(name);
  if (!s) throw new Error('Tab "' + name + '" tidak ditemukan.');
  return s;
}
/** Baca tab: tentukan baris judul (baris terisi terbanyak di 4 baris pertama). */
function table(sheet) {
  const values = sheet.getDataRange().getDisplayValues().map(r => r.map(x => String(x).trim()));
  let hi = 0, best = 0;
  for (let i = 0; i < Math.min(4, values.length); i++) {
    const n = values[i].filter(Boolean).length;
    if (n > best) { best = n; hi = i; }
  }
  const head = values[hi] || [], used = {}, cols = [], pos = [];
  head.forEach((h, i) => {
    if (!h) return;
    let name = h, n = 2;
    while (used['$' + name.toLowerCase()]) name = h + ' (' + n++ + ')';
    used['$' + name.toLowerCase()] = true;
    cols.push(name); pos.push(i);
  });
  return { values: values, headRow: hi + 1, cols: cols, pos: pos };
}
function readSheets(names) {
  const out = {};
  (names || []).forEach(name => {
    const s = String(name).charAt(0) === '_' ? null : book().getSheetByName(name);
    if (!s) { out[name] = null; return; }
    const t = table(s), rows = [];
    for (let i = t.headRow; i < t.values.length; i++) {
      const v = t.pos.map(p => t.values[i][p] || '');
      if (v.some((x, j) => x && !/^no\.?$/i.test(t.cols[j]))) rows.push({ r: i + 1, v: v });
    }
    out[name] = { cols: t.cols, rows: rows };
  });
  return out;
}
/** Cegah teks dianggap rumus, dan jaga angka panjang (NIP, NIK) serta angka berawalan nol. */
function safe(v) {
  const s = String(v === undefined || v === null ? '' : v).slice(0, 49000);
  return /^[=+@]/.test(s) || /^-(?![\d.,]+$)/.test(s) || /^0\d+$/.test(s) || /^\d{12,}$/.test(s) ? "'" + s : s;
}
function colIndex(t, name) {
  const i = t.cols.indexOf(name);
  if (i < 0) throw new Error('Kolom "' + name + '" tidak ditemukan. Tekan Segarkan.');
  return t.pos[i] + 1;
}
/** Pastikan baris belum berubah sejak dibaca di web, agar tidak menimpa baris yang salah. */
function checkRow(t, row, old) {
  const line = t.values[row - 1];
  const same = row > t.headRow && line && t.cols.every((c, i) => String(old[c] || '') === (line[t.pos[i]] || ''));
  if (!same) throw new Error('Data di Google Sheets sudah berubah. Daftar sudah dimuat ulang, silakan ulangi.');
}
function appendRows(q) {
  const s = getSheet(q.sheet), t = table(s), rows = q.rows || [];
  if (!rows.length || rows.length > MAX_ROWS) throw new Error('Jumlah baris harus 1 sampai ' + MAX_ROWS + '.');
  if (!t.cols.length) throw new Error('Tab belum punya baris judul kolom.');
  const width = t.pos[t.pos.length - 1] + 1;
  const data = rows.map(obj => {
    const line = new Array(width).fill('');
    t.cols.forEach((c, i) => line[t.pos[i]] = safe(obj[c]));
    return line;
  });
  const start = Math.max(s.getLastRow(), t.headRow) + 1;
  const need = start + data.length - 1 - s.getMaxRows();
  if (need > 0) s.insertRowsAfter(s.getMaxRows(), need);
  s.getRange(start, 1, data.length, width).setValues(data);
}
/** Hanya sel yang berubah yang ditulis, sehingga rumus dan tautan di sel lain tetap utuh. */
function updateRow(q) {
  const s = getSheet(q.sheet), t = table(s);
  checkRow(t, q.row, q.old);
  const list = Object.keys(q.changes).map(c => [colIndex(t, c), q.changes[c]]);
  list.forEach(x => s.getRange(q.row, x[0]).setValue(safe(x[1])));
}
function deleteRows(q) {
  const s = getSheet(q.sheet), t = table(s);
  const items = (q.items || []).slice().sort((a, b) => b.row - a.row);
  if (!items.length || items.length > MAX_ROWS) throw new Error('Tidak ada baris yang dipilih.');
  items.forEach(x => checkRow(t, x.row, x.old)); // periksa semua dulu, baru hapus
  items.forEach(x => {
    // Sheets menolak menghapus seluruh baris yang tidak dibekukan
    if (s.getMaxRows() - s.getFrozenRows() <= 1) s.insertRowAfter(s.getMaxRows());
    s.deleteRow(x.row);
  });
}
function freeName(t, name) {
  const n = String(name || '').trim();
  if (!n) throw new Error('Nama kolom kosong.');
  if (t.cols.some(c => c.toLowerCase() === n.toLowerCase())) throw new Error('Nama kolom sudah dipakai.');
  return n;
}
function addColumn(q) {
  const s = getSheet(q.sheet), t = table(s), name = freeName(t, q.name);
  const last = s.getLastColumn();
  if (last >= s.getMaxColumns()) s.insertColumnAfter(s.getMaxColumns());
  s.getRange(t.headRow, last + 1).setValue(safe(name)).setFontWeight('bold');
}
function renameColumn(q) {
  const s = getSheet(q.sheet), t = table(s), col = colIndex(t, q.name);
  const to = String(q.to || '').trim();
  if (to.toLowerCase() !== q.name.toLowerCase()) freeName(t, to);
  s.getRange(t.headRow, col).setValue(safe(to));
}
function deleteColumn(q) {
  const s = getSheet(q.sheet), t = table(s), col = colIndex(t, q.name);
  if (t.cols.length < 2) throw new Error('Minimal harus ada satu kolom.');
  if (s.getMaxColumns() - s.getFrozenColumns() <= 1) s.insertColumnAfter(s.getMaxColumns());
  s.deleteColumn(col);
}

/* ---------- kategori ---------- */
function catSheet() {
  let s = book().getSheetByName(CAT_SHEET);
  if (!s) {
    s = book().insertSheet(CAT_SHEET, book().getNumSheets());
    s.appendRow(['Grup', 'Nama', 'Sheet', 'Deskripsi', 'Kolom']);
  }
  return s;
}
function listCats() {
  const s = book().getSheetByName(CAT_SHEET);
  if (!s) return [];
  return s.getDataRange().getDisplayValues().slice(1).map(r => [0, 1, 2, 3, 4].map(i => String(r[i] || '').trim()));
}
function catRow(sheetName) {
  const i = listCats().findIndex(r => r[2] === sheetName);
  if (i < 0) throw new Error('Kategori tidak terdaftar di tab _Kategori.');
  return i + 2;
}
function createCategory(q) {
  const name = String(q.sheet || '').trim();
  if (!name || name.charAt(0) === '_' || name.length > 95 || /[\[\]*?\/\\:]/.test(name)) throw new Error('Nama tab tidak valid.');
  if (book().getSheetByName(name)) throw new Error('Tab "' + name + '" sudah ada.');
  const cols = (q.cols || []).map(c => String(c).trim()).filter(Boolean).slice(0, 40);
  if (!cols.length) throw new Error('Kolom kosong.');
  const registry = catSheet();
  const s = book().insertSheet(name, book().getNumSheets());
  if (cols.length > s.getMaxColumns()) s.insertColumnsAfter(s.getMaxColumns(), cols.length - s.getMaxColumns());
  s.getRange(1, 1, 1, cols.length).setValues([cols.map(safe)]).setFontWeight('bold').setBackground('#0b2a5b').setFontColor('#ffffff');
  s.setFrozenRows(1);
  registry.appendRow([q.grup, q.nama, name, q.desc || '', cols.join(' | ')].map(safe));
}
function updateCategory(q) {
  const row = catRow(q.sheet), s = catSheet();
  s.getRange(row, 2).setValue(safe(q.nama));
  s.getRange(row, 4).setValue(safe(q.desc));
}
/** Hanya mencabut dari menu dan menyembunyikan tab. Isi tidak dihapus. */
function removeCategory(q) {
  catSheet().deleteRow(catRow(q.sheet));
  const s = book().getSheetByName(q.sheet);
  if (s) s.hideSheet();
}

/* ---------- unggah berkas ke Drive pemilik skrip ---------- */
function upload(q) {
  const bytes = Utilities.base64Decode(q.data);
  if (bytes.length > 10 * 1024 * 1024) throw new Error('Berkas lebih dari 10 MB.');
  const found = DriveApp.getFoldersByName(UPLOAD_FOLDER);
  const folder = found.hasNext() ? found.next() : DriveApp.createFolder(UPLOAD_FOLDER);
  const file = folder.createFile(Utilities.newBlob(bytes, q.mime, String(q.name).slice(0, 150)));
  return { url: file.getUrl() }; // izin berbagi tidak diubah otomatis
}
