/**
 * Backend Pusat Data Arsip (Google Apps Script)
 * Pasang dari dalam Google Sheets: Ekstensi > Apps Script.
 */
const TOKEN = 'pushal-2026';              // ganti, lalu samakan di menu Pengaturan dashboard
const FOLDER_NAME = 'Arsip Pusat Halal - Berkas';

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return out_({ ok: true, msg: 'API Pusat Data Arsip aktif' }); }

function header_(sh) {
  const lc = Math.max(1, sh.getLastColumn()), n = Math.min(4, Math.max(1, sh.getLastRow()));
  const v = sh.getRange(1, 1, n, lc).getValues();
  let hi = 0, best = 0;
  v.forEach((r, i) => { const c = r.filter(x => String(x).trim() !== '').length; if (c > best) { best = c; hi = i; } });
  return { row: hi + 1, head: v[hi].map(x => String(x).trim()), cols: lc };
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const p = JSON.parse(e.postData.contents);
    if (p.token !== TOKEN) return out_({ ok: false, error: 'Token salah' });
    if (p.action === 'ping') return out_({ ok: true });

    if (p.action === 'upload') {
      const it = DriveApp.getFoldersByName(FOLDER_NAME);
      const root = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
      const sub = root.getFoldersByName(p.sheet);
      const folder = sub.hasNext() ? sub.next() : root.createFolder(p.sheet);  // satu subfolder per kategori
      const blob = Utilities.newBlob(Utilities.base64Decode(p.b64), p.mime, p.name);
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return out_({ ok: true, url: file.getUrl() });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (p.action === 'addCategory') {
      if (!ss.getSheetByName(p.sheet)) {
        const ns = ss.insertSheet(p.sheet);
        ns.getRange(1, 1, 1, p.cols.length).setValues([p.cols]).setFontWeight('bold');
        ns.setFrozenRows(1);
      }
      let reg = ss.getSheetByName('_Kategori');
      if (!reg) {
        reg = ss.insertSheet('_Kategori');
        reg.getRange(1, 1, 1, 5).setValues([['Grup', 'Nama', 'Sheet', 'Deskripsi', 'Kolom']]).setFontWeight('bold');
      }
      reg.appendRow(p.meta);
      return out_({ ok: true });
    }
    if (p.action === 'delCategory') {            // hanya melepas dari menu, tab data tidak dihapus
      const reg = ss.getSheetByName('_Kategori');
      if (reg) {
        const v = reg.getDataRange().getValues();
        for (let i = v.length - 1; i >= 1; i--) if (String(v[i][2]) === p.sheet) reg.deleteRow(i + 1);
      }
      return out_({ ok: true });
    }

    const sh = ss.getSheetByName(p.sheet);
    if (!sh) return out_({ ok: false, error: 'Sheet "' + p.sheet + '" tidak ditemukan' });
    if (p.action === 'add' && sh.getLastRow() === 0) {   // tab kosong: tulis header dari kolom formulir
      const keys = Object.keys(p.data);
      sh.getRange(1, 1, 1, keys.length).setValues([keys]).setFontWeight('bold');
    }
    const h = header_(sh);

    if (p.action === 'add' || p.action === 'edit') {
      let r;
      if (p.action === 'add') {
        r = Math.max(sh.getLastRow(), h.row) + 1;
      } else {
        r = Number(p.row);
        if (!r || r <= h.row) return out_({ ok: false, error: 'Baris tidak valid' });
      }
      const cur = sh.getRange(r, 1, 1, h.cols).getValues()[0];
      h.head.forEach((name, i) => {
        if (name && Object.prototype.hasOwnProperty.call(p.data, name)) cur[i] = p.data[name];
      });
      sh.getRange(r, 1, 1, h.cols).setValues([cur]);
      return out_({ ok: true, row: r });
    }

    if (p.action === 'delete') {
      const r = Number(p.row);
      if (!r || r <= h.row) return out_({ ok: false, error: 'Baris tidak valid' });
      sh.deleteRow(r);
      return out_({ ok: true });
    }
    return out_({ ok: false, error: 'Aksi tidak dikenal' });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
