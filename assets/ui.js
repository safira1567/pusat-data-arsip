/* ===== Dialog, form, dan ekspor ===== */
const SKEL='<div class="wrap skel-wrap"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>';
const I=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={plus:I('<path d="M12 5v14M5 12h14"/>'),edit:I('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),trash:I('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>'),eye:I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),copy:I('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4V5a1 1 0 0 1 1-1h10v1"/>'),undo:I('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),cols:I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>'),down:I('<path d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16"/>'),up:I('<path d="M12 21V9m0 0 5 5m-5-5-5 5M4 3h16"/>'),print:I('<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><path d="M6 14h12v7H6Z"/>'),folder:I('<path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>'),doc:I('<path d="M6 3h8l5 5v13H6Z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>'),clock:I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),mail:I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),alert:I('<path d="M12 8v5M12 17h.01"/><path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>')};
const star=on=>`<svg viewBox="0 0 24 24" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/></svg>`;

let modalBusy=false,lastFocus=null;
function closeModal(){if(modalBusy)return;const m=$('#modal');m.hidden=true;m.innerHTML='';if(m._done){const d=m._done;m._done=null;d()}if(lastFocus&&lastFocus.isConnected)lastFocus.focus()}
/* onOk boleh async. Kembalikan false agar dialog tetap terbuka. */
function openModal({title,body,ok,onOk,danger,cancel='Batal',wide,onClose}){
 modalBusy=false;const m=$('#modal');if(m.hidden)lastFocus=document.activeElement;m._done=onClose||null;
 m.innerHTML=`<form class="mb${wide?' wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}" novalidate><div class="mh"><h3>${esc(title)}</h3><button type="button" class="x" aria-label="Tutup">×</button></div><div class="mc">${body}</div><div class="err" role="alert"></div><div class="ma"><button type="button" class="btn ghost c">${ok?cancel:'Tutup'}</button>${ok?`<button type="submit" class="btn ${danger?'danger':'gold'}">${esc(ok)}</button>`:''}</div></form>`;
 m.hidden=false;const f=m.firstElementChild;f.querySelector('.x').onclick=f.querySelector('.c').onclick=closeModal;
 f.onsubmit=async e=>{e.preventDefault();if(modalBusy||!onOk)return;const b=f.querySelector('[type=submit]'),er=f.querySelector('.err');er.textContent='';modalBusy=true;b.disabled=true;b.textContent='Memproses…';
  let keep=false;try{keep=(await onOk(f))===false}catch(x){keep=true;er.textContent=x.message||String(x)}
  modalBusy=false;if(f.isConnected){b.disabled=false;b.textContent=ok;if(!keep)closeModal()}};
 const first=f.querySelector('.mc input:not([type=checkbox]):not([type=file]),.mc textarea,.mc select')||f.querySelector('.ma .btn');if(first)first.focus();return f;
}
const ask=(title,html,ok='Ya, lanjutkan',danger=true)=>new Promise(res=>{let yes=false;openModal({title,body:`<p class="msg">${html}</p>`,ok,danger,onOk:()=>{yes=true},onClose:()=>res(yes)})});
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('#modal').hidden)return closeModal();
 if(e.key==='Tab'&&!$('#modal').hidden){const f=$$('#modal button,#modal input,#modal select,#modal textarea,#modal a[href]').filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
 if(AUTHED&&$('#modal').hidden&&(e.key==='/'||(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey)))&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();const q=$('#q')||($('#gs').offsetParent?$('#gs'):null);if(q)q.focus()}
});

const isLinkCol=n=>/link|tautan|url|file|berkas|lampiran|drive/i.test(n);
const isLongCol=n=>/keterangan|deskripsi|catatan|uraian|alamat|isi|ringkasan/i.test(n);
const isDateCol=n=>/tanggal|\btgl\b|date/i.test(n);
const todayText=()=>new Date().toLocaleDateString('id-ID',{day:'2-digit',month:'2-digit',year:'numeric'});
const fileB64=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(new Error('Berkas gagal dibaca'));r.readAsDataURL(f)});

/* form tambah / edit dokumen */
function docForm(name,row,preset,after){
 const d=view(name),vals=row?row.v:(preset||{}),on=online();
 const fields=d.cols.map((c,i)=>{const v=vals[c.id]??'',id='f_'+i,long=isLongCol(c.name)||v.length>80||v.includes('\n');
  const opts=[...new Set(d.rows.map(r=>r.v[c.id]).filter(x=>x&&x.length<60))],list=!long&&!isLinkCol(c.name)&&opts.length&&opts.length<=30;
  return`<label class="fld${long||isLinkCol(c.name)?' w':''}"><span>${esc(c.name)}</span>${long?`<textarea class="inp" id="${id}">${esc(v)}</textarea>`:`<input class="inp" id="${id}" value="${esc(v)}"${list?` list="dl_${i}"`:''}${isLinkCol(c.name)?' placeholder="https://drive.google.com/…"':''}>`}${list?`<datalist id="dl_${i}">${opts.map(o=>`<option value="${esc(o)}">`).join('')}</datalist>`:''}
  ${isDateCol(c.name)?`<button type="button" class="mini" data-today="${id}">Isi tanggal hari ini</button>`:''}
  ${isLinkCol(c.name)?(on?`<span class="up">Atau unggah berkas ke Google Drive (maks. 10 MB): <input type="file" data-up="${id}"></span>`:'<span class="hint">Unggah berkas ke Google Drive, lalu tempel tautannya di sini.</span>'):''}</label>`}).join('');
 const f=openModal({title:(row?'Edit dokumen':'Tambah dokumen')+' · '+nice(name),wide:true,ok:row?'Simpan perubahan':'Tambah dokumen',
  body:`${on?'<p class="hint">Mode online: disimpan langsung ke Google Sheets.</p>':'<p class="hint">Mode lokal: tersimpan di browser ini saja. Data asli tetap aman.</p>'}<div class="mf">${fields}</div>`,
  onOk:async f=>{const v={};d.cols.forEach((c,i)=>v[c.id]=f.querySelector('#f_'+i).value.trim());
   if(!row&&!Object.values(v).some(Boolean))throw new Error('Isi minimal satu kolom.');
   if(row){const changed=await ops.edit(name,row,v);toast(changed?'Perubahan disimpan':'Tidak ada yang diubah')}else{await ops.add(name,[v]);toast('Dokumen ditambahkan')}
   after&&after()}});
 f.querySelectorAll('[data-today]').forEach(b=>b.onclick=()=>f.querySelector('#'+b.dataset.today).value=todayText());
 f.querySelectorAll('[data-up]').forEach(inp=>inp.onchange=async()=>{const file=inp.files[0];if(!file)return;const er=f.querySelector('.err'),sub=f.querySelector('[type=submit]');er.textContent='';
  if(file.size>10*1024*1024){er.textContent='Berkas lebih dari 10 MB.';inp.value='';return}
  sub.disabled=true;inp.disabled=true;toast('Mengunggah '+file.name+'…');
  try{const r=await api('upload',{name:file.name,mime:file.type||'application/octet-stream',data:await fileB64(file)});f.querySelector('#'+inp.dataset.up).value=r.url;toast('Berkas terunggah. Tekan simpan.')}
  catch(e){er.textContent=e.message}sub.disabled=false;inp.disabled=false});
}
function detailModal(name,row){
 const d=view(name);
 const f=openModal({title:rowTitle(d.cols,row.v),wide:true,ok:'Edit dokumen',onOk:()=>{setTimeout(()=>docForm(name,row,null,route),0)},
  body:`<dl class="dl">${d.cols.map(c=>`<dt>${esc(c.name)}</dt><dd>${row.v[c.id]?(safeUrl(row.v[c.id])?`<a href="${esc(row.v[c.id])}" target="_blank" rel="noopener noreferrer">${esc(row.v[c.id])}</a>`:esc(row.v[c.id])):'<i>kosong</i>'}</dd>`).join('')}</dl><button type="button" class="btn ghost sm" id="cpd">Salin isi dokumen</button>`});
 f.querySelector('#cpd').onclick=()=>navigator.clipboard.writeText(d.cols.map(c=>c.name+': '+(row.v[c.id]||'-')).join('\n')).then(()=>toast('Disalin'),()=>toast('Browser menolak menyalin'));
}
const safeUrl=s=>/^https?:\/\/\S+$/i.test(s);

/* pilih kategori lalu tambah dokumen */
function quickAdd(){
 const f=openModal({title:'Tambah dokumen',ok:'Lanjut',body:`<label class="fld"><span>Simpan di kategori</span><select class="inp" id="qa"><optgroup label="Divisi">${DIV.map(d=>`<option value="${esc(d[1])}">${esc(d[0])}</option>`).join('')}</optgroup>${ORG.map(o=>`<optgroup label="${esc(o.n)}">${o.s.map(s=>`<option value="${esc(s[1])}">${esc(s[0])}</option>`).join('')}</optgroup>`).join('')}</select></label>`,
  onOk:async f=>{const n=f.querySelector('#qa').value;await loadMany([n]);const d=view(n);if(d.missing)throw new Error('Kategori ini belum bisa dibaca: '+d.why);setTimeout(()=>docForm(n,null,null,()=>{if(location.hash==='#/s/'+encodeURIComponent(n))route();else location.hash='#/s/'+encodeURIComponent(n)}),0)}});
}

/* kategori / folder baru */
function categoryForm(group){
 const groups=['Divisi',...ORG.map(o=>o.n)],NEW='__baru';
 const f=openModal({title:'Kategori atau folder baru',wide:true,ok:'Buat',
  body:`<div class="mf"><label class="fld"><span>Letakkan di</span><select class="inp" id="cg">${groups.map(g=>`<option${g===group?' selected':''} value="${esc(g)}">${esc(g)}</option>`).join('')}<option value="${NEW}"${group===NEW?' selected':''}>+ Folder baru…</option></select></label>
  <label class="fld" id="cgw"><span>Nama folder baru</span><input class="inp" id="cgn" maxlength="40" placeholder="mis. Kerja Sama"></label>
  <label class="fld"><span>Nama kategori</span><input class="inp" id="cn" maxlength="50" placeholder="mis. MoU dan PKS"></label>
  <label class="fld"><span>Deskripsi singkat</span><input class="inp" id="cd" maxlength="100"></label>
  <label class="fld w"><span>Kolom (pisahkan dengan koma)</span><textarea class="inp" id="cc">${esc(DEFCOLS.join(', '))}</textarea></label></div>
  <p class="hint">${online()?'Tab baru akan dibuat di Google Sheets.':'Mode lokal: kategori hanya muncul di browser ini.'}</p>`,
  onOk:async f=>{const g=f.querySelector('#cg').value;const sheet=await createCategory({grup:g===NEW?f.querySelector('#cgn').value:g,nama:f.querySelector('#cn').value,desc:f.querySelector('#cd').value,cols:f.querySelector('#cc').value.split(/[,\n|;]+/)});toast('Kategori dibuat');location.hash='#/s/'+encodeURIComponent(sheet)}});
 const s=f.querySelector('#cg'),sync=()=>f.querySelector('#cgw').hidden=s.value!==NEW;s.onchange=sync;sync();
}
function categoryEdit(sheet){
 const c=catOf(sheet);
 openModal({title:'Edit kategori',ok:'Simpan',body:`<label class="fld"><span>Nama tampilan</span><input class="inp" id="en" value="${esc(c.nama)}" maxlength="50"></label><label class="fld"><span>Deskripsi</span><input class="inp" id="ed" value="${esc(c.desc||'')}" maxlength="100"></label>`,
  onOk:async f=>{await updateCategory(sheet,f.querySelector('#en').value,f.querySelector('#ed').value.trim());toast('Kategori diperbarui');route()}});
}
async function categoryDelete(sheet){
 const yes=await ask('Hapus kategori',online()?`Kategori <b>${esc(nice(sheet))}</b> akan dihapus dari menu. Tab-nya <b>disembunyikan</b> di Google Sheets, isinya tidak dibuang.`:`Kategori <b>${esc(nice(sheet))}</b> beserta dokumen yang Anda tambahkan di dalamnya akan <b>dihapus permanen</b> dari browser ini.`,'Hapus kategori');
 if(!yes)return;try{await removeCategory(sheet);toast('Kategori dihapus');if(location.hash.startsWith('#/s/'))location.hash='#/kelola';else route()}catch(e){toast(e.message)}
}

/* kelola kolom */
function columnModal(name){
 const d=view(name),hidden=LS.get('hide',{})[name]||[];
 const taken=(n,except)=>view(name).cols.some(c=>c.id!==except&&(c.name.toLowerCase()===n.toLowerCase()||c.id.toLowerCase()===n.toLowerCase()));
 const f=openModal({title:'Kelola kolom',wide:true,
  body:`<p class="hint">Centang untuk menampilkan. Ubah nama lalu tekan Simpan. ${online()?'<b>Mode online:</b> perubahan berlaku di Google Sheets.':'Mode lokal: bisa dikembalikan ke data asli.'}</p>
  <div class="collist">${d.cols.map((c,i)=>`<div class="colrow"><label title="Tampilkan"><input type="checkbox" data-vis="${i}" ${hidden.includes(c.id)?'':'checked'}></label><input class="inp" data-nm="${i}" value="${esc(c.name)}" aria-label="Nama kolom"><button type="button" class="btn ghost sm" data-sv="${i}">Simpan</button><button type="button" class="btn ghost sm del" data-rm="${i}" aria-label="Hapus kolom">${IC.trash}</button></div>`).join('')}</div>
  <div class="colrow add"><input class="inp" id="newcol" placeholder="Nama kolom baru"><button type="button" class="btn gold sm" id="addcol">${IC.plus} Tambah kolom</button></div>`});
 const er=f.querySelector('.err');
 const run=async(fn,msg)=>{er.textContent='';modalBusy=true;f.querySelectorAll('button').forEach(b=>b.disabled=true);let ok=false;try{await fn();ok=true}catch(e){er.textContent=e.message}modalBusy=false;f.querySelectorAll('button').forEach(b=>b.disabled=false);if(ok){toast(msg);route();columnModal(name)}};
 f.querySelectorAll('[data-vis]').forEach(x=>x.onchange=()=>{const all=LS.get('hide',{}),id=d.cols[+x.dataset.vis].id,s=new Set(all[name]||[]);x.checked?s.delete(id):s.add(id);all[name]=[...s];LS.set('hide',all);route()});
 f.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>{const i=+b.dataset.sv,c=d.cols[i],to=f.querySelector(`[data-nm="${i}"]`).value.trim();if(!to||to===c.name)return;if(taken(to,c.id))return er.textContent='Nama kolom sudah dipakai.';run(()=>ops.colRename(name,c,to),'Nama kolom diubah')});
 f.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{const c=d.cols[+b.dataset.rm];if(d.cols.length<2)return er.textContent='Minimal harus ada satu kolom.';
  if(await ask('Hapus kolom',`Hapus kolom <b>${esc(c.name)}</b> beserta isinya?${online()?' Ini menghapus kolom di Google Sheets. Pemulihan hanya lewat Riwayat versi Google Sheets.':''}`,'Hapus kolom')){try{await ops.colDelete(name,c);toast('Kolom dihapus');route()}catch(e){toast(e.message)}}columnModal(name)});
 const add=()=>{const n=f.querySelector('#newcol').value.trim();if(!n)return er.textContent='Isi nama kolom.';if(taken(n))return er.textContent='Nama kolom sudah dipakai.';run(()=>ops.colAdd(name,n),'Kolom ditambahkan')};
 f.querySelector('#addcol').onclick=add;
 f.querySelectorAll('.colrow input.inp').forEach(x=>x.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();x.id==='newcol'?add():x.parentElement.querySelector('[data-sv]').click()}});
}

/* ekspor & impor */
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
const fileName=n=>n.replace(/[^\w\- ]+/g,'_');
function exportCSV(name,cols,rows){const safe=s=>/^[=@\t\r]|^[+\-](?![\d\s.,]*$)/.test(s)?"'"+s:s;
 const t=[cols.map(c=>c.name),...rows.map(r=>cols.map(c=>r.v[c.id]||''))].map(r=>r.map(c=>'"'+safe(String(c)).replace(/"/g,'""')+'"').join(',')).join('\r\n');save(new Blob(['\ufeff'+t],{type:'text/csv;charset=utf-8'}),fileName(name)+'.csv')}
async function exportXLSX(name,cols,rows){
 if(!window.JSZip)return toast('Pustaka Excel belum termuat. Periksa koneksi internet.');
 const x=s=>String(s).replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const colRef=i=>{let s='';i++;while(i){s=String.fromCharCode(65+(i-1)%26)+s;i=Math.floor((i-1)/26)}return s};
 const line=(a,n,st)=>`<row r="${n}">${a.map((v,i)=>`<c r="${colRef(i)}${n}" t="inlineStr"${st?' s="1"':''}><is><t xml:space="preserve">${x(v)}</t></is></c>`).join('')}</row>`;
 const z=new JSZip(),H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',CT='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 z.file('[Content_Types].xml',`${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CT}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${CT}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}styles+xml"/></Types>`);
 z.file('_rels/.rels',`${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
 z.file('xl/workbook.xml',`${H}<workbook xmlns="${NS}" xmlns:r="${R}"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets></workbook>`);
 z.file('xl/_rels/workbook.xml.rels',`${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`);
 z.file('xl/styles.xml',`${H}<styleSheet xmlns="${NS}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`);
 z.file('xl/worksheets/sheet1.xml',`${H}<worksheet xmlns="${NS}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="${cols.length||1}" width="24" customWidth="1"/></cols><sheetData>${line(cols.map(c=>c.name),1,true)}${rows.map((r,i)=>line(cols.map(c=>r.v[c.id]||''),i+2)).join('')}</sheetData></worksheet>`);
 save(await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),fileName(name)+'.xlsx');
}
function importCSV(name){
 const f=openModal({title:'Impor dokumen dari CSV',ok:'Impor',body:`<p class="hint">Baris pertama harus berisi nama kolom yang sama dengan tabel. Dokumen ditambahkan, tidak menimpa yang sudah ada.</p><input type="file" id="imf" accept=".csv,text/csv"><p class="msg" id="imi"></p>`,
  onOk:async()=>{if(!rows.length)throw new Error('Pilih berkas CSV yang berisi data.');if(rows.length>2000)throw new Error('Maksimal 2.000 baris sekali impor.');await ops.add(name,rows);toast(rows.length+' dokumen diimpor');route()}});
 let rows=[];
 f.querySelector('#imf').onchange=async e=>{rows=[];const info=f.querySelector('#imi'),file=e.target.files[0];if(!file)return;
  let text=(await file.text()).replace(/^\ufeff/,'');const first=text.split('\n')[0];
  if(!first.includes(',')&&first.includes(';'))text=toComma(text);
  const t=parseCSV(text),d=view(name),map=(t[0]||[]).map(h=>d.cols.find(c=>c.name.trim().toLowerCase()===h.trim().toLowerCase()));
  rows=t.slice(1).map(r=>{const v={};d.cols.forEach(c=>v[c.id]='');map.forEach((c,i)=>{if(c)v[c.id]=(r[i]||'').trim()});return v}).filter(v=>Object.values(v).some(Boolean));
  const skip=(t[0]||[]).filter((h,i)=>!map[i]&&h.trim());
  info.innerHTML=`<b>${rows.length}</b> baris siap diimpor.${skip.length?' Kolom yang dilewati: '+esc(skip.join(', ')):''}`};
}
/* CSV bertanda titik koma (Excel berbahasa Indonesia) diubah ke format koma */
function toComma(t){let o='',q=false;for(const ch of t){if(ch==='"')q=!q;o+=!q&&ch===';'?',':!q&&ch===','?'\u0001':ch}return parseCSV(o).map(r=>r.map(c=>'"'+c.replace(/\u0001/g,',').replace(/"/g,'""')+'"').join(',')).join('\n')}
