/* ===== Data, penyimpanan perubahan, dan koneksi ===== */
const CFG={id:window.APP_CONFIG.sheetId};
const SHEET_URL=`https://docs.google.com/spreadsheets/d/${CFG.id}/edit`;
const TPL=window.__TPL||'';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nice=n=>n.replace(/_/g,' · ');
function toast(m,action,fn){const t=$('#toast');t.textContent=m;t.classList.toggle('act',!!action);if(action){const b=document.createElement('button');b.textContent=action;b.onclick=()=>{t.classList.remove('show');fn()};t.appendChild(b)}t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),action?8000:2800)}
const LS={
 get(k,d){try{const v=localStorage.getItem('pda_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){try{localStorage.setItem('pda_'+k,JSON.stringify(v));return true}catch(e){return false}},
 del(k){try{localStorage.removeItem('pda_'+k)}catch(e){}}
};
const store={get:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}},del:k=>{try{sessionStorage.removeItem(k)}catch(e){}}};

/* ---------- daftar kategori ---------- */
const DIV0=[['Branding','Branding','Arsip divisi'],['Jurnal','Jurnal','Arsip divisi'],['Pengmas','Pengmas','Arsip divisi'],['EO','EO','Arsip divisi'],['Konsultasi','Konsultasi','Arsip divisi'],['Pusat Halal Umum','Pusat Halal Umum','Arsip divisi']];
const ORG0=[
{k:'lph',n:'LPH',d:'Lembaga Pemeriksa Halal',s:[['Inventaris','LPH_Inventaris'],['Keuangan','LPH_Keuangan'],['Persuratan','LPH_Persuratan'],['Agenda','LPH_Agenda'],['Dokumen Internal','LPH_Dokumen Internal'],['Audit','LPH_Audit'],['Presensi','LPH_Presensi'],['Sertifikasi','LPH_Sertifikasi']]},
{k:'lp3h',n:'LP3H',d:'Lembaga Pendamping Proses Produk Halal',s:[['Inventaris','LP3H_Inventaris'],['Data Pendampingan','LP3H_Data'],['Materi','LP3H_Materi'],['Fasilitas','LP3H_Fasilitas'],['Keuangan','LP3H_Keuangan'],['Persuratan','LP3H_Persuratan'],['Presensi','LP3H_Presensi'],['Agenda Bulanan','LP3H_Agenda Bulanan']]},
{k:'lpk',n:'LPK',d:'Lembaga Pelatihan Kerja',s:[['Keuangan','LPK_keuangan'],['Sertifikat','LPK_Sertifikat'],['Dokumen Internal','LPK_Dokumen Internal'],['Presensi','LPK_Presensi'],['Surat','LPK_Surat']]},
{k:'dok',n:'Dokumen Pendukung',d:'SOP, data pegawai, sertifikat',s:[['SOP Akuntansi','SOP Akuntansi'],['SOP Keuangan','SOP Keuangan'],['SOP Kesekretariatan','SOP Keseketariatan'],['Data Pegawai','DATA PEGAWAI'],['Sertifikat Pusat Halal','Link Sertifikat Pusat Halal']]}];
const DEFCOLS=['Kode Arsip','Tanggal','Nama Dokumen','Kategori','PIC','Link File','Keterangan'];
const DIV=[],ORG=[],ALL=[];
let CATS=[]; // dari tab _Kategori
const localCats=()=>LS.get('cats',[]);
const slug=s=>'c_'+encodeURIComponent(s.toLowerCase().trim()).replace(/%/g,'-');
const catList=()=>online()?CATS:[...CATS,...localCats().map(c=>({...c,local:true}))];
const catOf=sheet=>catList().find(c=>c.sheet===sheet);
const isDiv=g=>g.trim().toLowerCase()==='divisi';
function applyCats(){
 DIV.length=0;DIV0.forEach(x=>DIV.push([...x]));ORG.length=0;ORG0.forEach(o=>ORG.push({...o,s:o.s.map(x=>[...x])}));
 const seen=new Set([...DIV0.map(d=>d[1]),...ORG0.flatMap(o=>o.s.map(s=>s[1]))]);
 catList().forEach(c=>{if(seen.has(c.sheet))return;seen.add(c.sheet);
  if(isDiv(c.grup))DIV.push([c.nama,c.sheet,c.desc||'Arsip divisi']);
  else{let o=ORG.find(x=>x.n.toLowerCase()===c.grup.toLowerCase());if(!o){o={k:slug(c.grup),n:c.grup,d:c.desc||'Folder tambahan',s:[]};ORG.push(o)}o.s.push([c.nama,c.sheet])}});
 ALL.length=0;ALL.push(...DIV.map(d=>d[1]),...ORG.flatMap(o=>o.s.map(x=>x[1])));
}

/* ---------- koneksi online (Apps Script) ---------- */
const apiCfg=()=>{const c=LS.get('api',{});return{url:c.url||window.APP_CONFIG.apiUrl||'',token:c.token||''}};
const online=()=>{const c=apiCfg();return!!(c.url&&c.token)};
const validApiUrl=u=>/^https:\/\/script\.google\.com\/(a\/macros\/[^/]+\/|macros\/)s\/[\w-]+\/exec$/.test(u);
async function api(action,data={},cfg=apiCfg()){
 if(!validApiUrl(cfg.url))throw new Error('URL Web App tidak valid');
 const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),90000);let j;
 try{const r=await fetch(cfg.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...data,action,token:cfg.token}),signal:ctl.signal});j=await r.json()}
 catch(e){throw new Error(e.name==='AbortError'?'Waktu habis. Segarkan dulu dan periksa apakah perubahan sudah masuk.':'Tidak bisa menghubungi Apps Script. Periksa URL dan pengaturan akses deployment.')}
 finally{clearTimeout(to)}
 if(!j.ok)throw new Error(j.error||'Permintaan ditolak');return j.data;
}

applyCats();

/* ---------- baca data asli ---------- */
function parseCSV(t){const R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}else if(ch=='"')q=true;else if(ch==','){r.push(c);c=''}else if(ch=='\n'){r.push(c);R.push(r);r=[];c=''}else if(ch!='\r')c+=ch}if(c||r.length){r.push(c);R.push(r)}return R}
const uniq=(name,used)=>{let n=name,i=2;while(used.has(n.toLowerCase()))n=name+' ('+i++ +')';used.add(n.toLowerCase());return n};
function norm(rows){rows=rows.map(r=>r.map(x=>String(x??'').trim()));let hi=0,best=0;for(let i=0;i<Math.min(4,rows.length);i++){const n=rows[i].filter(Boolean).length;if(n>best){best=n;hi=i}}
 const head=rows[hi]||[],keep=head.map((h,i)=>h?i:-1).filter(i=>i>=0),used=new Set(),cols=keep.map(i=>uniq(head[i],used)),body=[];
 rows.forEach((r,i)=>{if(i>hi&&r.filter(Boolean).length>=Math.min(2,keep.length)){const v={};keep.forEach((k,j)=>v[cols[j]]=r[k]||'');body.push({v,r:i+1})}});
 return{cols,rows:body}}
const gv=n=>`https://docs.google.com/spreadsheets/d/${CFG.id}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(n)}`;
async function getText(url,ms){const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),ms);try{const r=await fetch(url,{signal:ctl.signal,cache:'no-store'});return{ok:r.ok,t:await r.text()}}finally{clearTimeout(to)}}
let FB;const fb=()=>FB||(FB=getText(gv('__tidak_ada__'),15000).then(r=>r.ok?r.t:null).catch(()=>null));
const FIRST_TAB='Branding'; // tab pertama spreadsheet: Google mengembalikannya untuk nama tab yang tidak ada
const cache={},why={};let lastSync=null;
const failed=m=>({cols:[],rows:[],missing:true,why:m});
async function loadCsv(name){
 try{const r=await getText(gv(name),45000);if(!r.ok||/^\s*</.test(r.t))return failed('tidak boleh dibaca (cek menu Bagikan)');
  const f=await fb();if(f&&r.t===f&&name!==FIRST_TAB)return failed('tab tidak ditemukan');return norm(parseCSV(r.t))}
 catch(e){return failed(e.name==='AbortError'?'waktu habis':'gagal dimuat')}}
const pending={};
async function loadMany(names,force){
 const need=names.filter(n=>force||!cache[n]);
 if(!need.length)return;
 if(online()){
  try{const res=await api('read',{sheets:need});need.forEach(n=>{const x=res[n];cache[n]=x?norm2(x):failed('tab tidak ditemukan')})}
  catch(e){need.forEach(n=>cache[n]=failed(e.message))}
 }else await Promise.all(need.map(n=>pending[n]||(pending[n]=loadCsv(n).then(d=>{cache[n]=d;delete pending[n]}))));
 lastSync=new Date();
}
const norm2=x=>({cols:x.cols,rows:x.rows.map(a=>({r:a.r,v:Object.fromEntries(x.cols.map((c,i)=>[c,a.v[i]??'']))}))});
async function loadCats(){
 let list=[];
 const row=([g,n,sh,d,k])=>{if(g&&n&&sh)list.push({grup:g,nama:n,sheet:sh,desc:d||'',cols:String(k||'').split(/\s*[|;]\s*/).filter(Boolean)})};
 try{if(online())(await api('cats')).forEach(row);
  else{const r=await getText(gv('_Kategori'),8000),f=await fb();if(r.ok&&!/^\s*</.test(r.t)&&r.t!==f)parseCSV(r.t).slice(1).forEach(a=>row(a.map(x=>(x||'').trim())))}
  CATS=list}catch(e){if(online())toast('Gagal terhubung: '+e.message)}
 applyCats();
}
async function refreshData(){FB=null;Object.keys(cache).forEach(k=>delete cache[k]);await loadCats();await loadMany(ALL,true)}

/* ---------- perubahan lokal (data asli tidak pernah disentuh) ---------- */
function hash(s){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return String(4294967296*(2097151&h2)+(h1>>>0))}
const emptyOv=()=>({add:[],edit:{},del:{},cadd:[],cren:{},cdel:[]});
const allOv=()=>LS.get('ov',{});
const getOv=n=>Object.assign(emptyOv(),allOv()[n]||{});
const ovCount=o=>o.add.length+Object.keys(o.edit).length+Object.keys(o.del).length+o.cadd.length+Object.keys(o.cren).length+o.cdel.length;
const totalChanges=()=>Object.keys(allOv()).reduce((a,n)=>a+ovCount(getOv(n)),0);
function putOv(n,o){const a=allOv();if(ovCount(o))a[n]=o;else delete a[n];if(!LS.set('ov',a))throw new Error('Penyimpanan browser penuh atau diblokir. Perubahan tidak tersimpan.')}
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function keyed(rows){const seen={};return rows.map(x=>{const h=hash(JSON.stringify(Object.entries(x.v).filter(e=>e[1]).sort()));seen[h]=(seen[h]||0)+1;return{...x,key:h+'.'+seen[h]}})}
function baseOf(name){
 const b=cache[name],c=catOf(name),def=()=>c&&c.cols&&c.cols.length?c.cols:DEFCOLS;
 if(!online()&&c&&c.local&&(!b||b.missing))return{cols:def(),rows:[],localOnly:true};
 if(b&&!b.missing&&!b.cols.length)return{cols:def(),rows:[]};
 return b||failed('belum dimuat');
}
/* gabungan data asli + perubahan lokal */
function view(name){
 const b=baseOf(name);if(b.missing)return{cols:[],rows:[],missing:true,why:b.why,orphans:[]};
 if(online())return{cols:b.cols.map(c=>({id:c,name:c})),rows:b.rows.map(x=>({key:'r'+x.r,r:x.r,v:x.v,state:''})),orphans:[]};
 const o=getOv(name),cols=[...b.cols.map(c=>({id:c,name:o.cren[c]||c})),...o.cadd.map(c=>({id:c.id,name:o.cren[c.id]||c.name,added:true}))].filter(c=>!o.cdel.includes(c.id));
 const base=keyed(b.rows),keys=new Set(base.map(x=>x.key));
 const rows=base.filter(x=>!o.del[x.key]).map(x=>{const e=o.edit[x.key];return{key:x.key,r:x.r,v:e?{...x.v,...e.ch}:x.v,orig:x.v,state:e?'edit':''}});
 const added=o.add.map(a=>({key:a.id,v:a.v,state:'new'}));
 const orphans=[...Object.keys(o.edit),...Object.keys(o.del)].filter(k=>!keys.has(k));
 return{cols,rows:[...rows,...added],orphans,localOnly:b.localOnly};
}
const count=n=>{if(!cache[n]&&!(catOf(n)||{}).local)return null;const v=view(n);return v.missing?null:v.rows.length};
const rowTitle=(cols,v)=>{const c=cols.find(c=>/nama|judul|perihal|\bhal\b|uraian|kegiatan/i.test(c.name)&&v[c.id])||cols.find(c=>!/^no\.?$/i.test(c.name)&&v[c.id]);return String(c?v[c.id]:'(tanpa judul)').slice(0,80)};
function log(type,sheet,text){const l=LS.get('log',[]);l.unshift({t:Date.now(),type,sheet,text,on:online()});LS.set('log',l.slice(0,150))}

/* ---------- operasi (otomatis memilih lokal atau online) ---------- */
const reload=n=>loadMany([n],true);
async function write(action,name,data){try{await api(action,{sheet:name,...data})}finally{await reload(name)}}
const ops={
 async add(name,list){
  if(online())await write('append',name,{rows:list});
  else{const o=getOv(name);list.forEach(v=>o.add.push({id:newId('n'),v}));putOv(name,o)}
  const cols=view(name).cols;log('tambah',name,list.length>1?list.length+' dokumen':rowTitle(cols,list[0]));
 },
 async edit(name,row,v){
  const ch={};Object.keys(v).forEach(k=>{if((v[k]??'')!==(row.v[k]??''))ch[k]=v[k]});
  if(!Object.keys(ch).length)return false;
  if(online())await write('update',name,{row:row.r,old:row.v,changes:ch});
  else{const o=getOv(name);
   if(row.state==='new'){const a=o.add.find(a=>a.id===row.key);if(!a)throw new Error('Dokumen sudah tidak ada');Object.assign(a.v,ch)}
   else{const prev=(o.edit[row.key]||{}).ch||{},next={...prev,...ch};Object.keys(next).forEach(k=>{if(next[k]===(row.orig[k]??''))delete next[k]});
    if(Object.keys(next).length)o.edit[row.key]={ch:next,orig:row.orig};else delete o.edit[row.key]}
   putOv(name,o)}
  log('edit',name,rowTitle(view(name).cols,{...row.v,...ch}));return true;
 },
 async remove(name,rows){
  const cols=view(name).cols,label=rows.length>1?rows.length+' dokumen':rowTitle(cols,rows[0].v);let undo=null;
  if(online())await write('delete',name,{items:rows.map(x=>({row:x.r,old:x.v}))});
  else{const before=getOv(name),o=getOv(name);rows.forEach(x=>{if(x.state==='new')o.add=o.add.filter(a=>a.id!==x.key);else{o.del[x.key]={orig:x.orig};delete o.edit[x.key]}});putOv(name,o);undo=()=>{putOv(name,before);log('pulih',name,'Batal hapus '+label)}}
  log('hapus',name,label);return undo;
 },
 async colAdd(name,col){
  if(online())await write('addColumn',name,{name:col});
  else{const o=getOv(name);o.cadd.push({id:newId('+'),name:col});putOv(name,o)}
  log('kolom',name,'Tambah kolom '+col);
 },
 async colRename(name,col,to){
  if(online())await write('renameColumn',name,{name:col.id,to});
  else{const o=getOv(name),a=o.cadd.find(c=>c.id===col.id);if(a){a.name=to;delete o.cren[col.id]}else if(to===col.id)delete o.cren[col.id];else o.cren[col.id]=to;putOv(name,o)}
  log('kolom',name,'Ubah kolom '+col.name+' menjadi '+to);
 },
 async colDelete(name,col){
  if(online())await write('deleteColumn',name,{name:col.id});
  else{const o=getOv(name);if(o.cadd.some(c=>c.id===col.id)){o.cadd=o.cadd.filter(c=>c.id!==col.id);delete o.cren[col.id];o.add.forEach(a=>delete a.v[col.id]);Object.entries(o.edit).forEach(([k,e])=>{delete e.ch[col.id];if(!Object.keys(e.ch).length)delete o.edit[k]})}else o.cdel.push(col.id);putOv(name,o)}
  log('kolom',name,'Hapus kolom '+col.name);
 }
};
/* ---------- kategori & folder ---------- */
const cleanName=s=>String(s).replace(/[\[\]\*\?\/\\:'"#]/g,' ').replace(/\s+/g,' ').trim();
async function createCategory({grup,nama,desc,cols}){
 grup=cleanName(grup);nama=cleanName(nama);if(!grup||!nama)throw new Error('Nama folder dan kategori wajib diisi');
 const sheet=(isDiv(grup)?nama:grup+'_'+nama).slice(0,95);
 if(sheet.startsWith('_')||ALL.some(s=>s.toLowerCase()===sheet.toLowerCase()))throw new Error('Nama "'+sheet+'" sudah dipakai atau tidak diizinkan');
 const used=new Set();cols=cols.map(c=>c.trim()).filter(Boolean).map(c=>uniq(c,used));if(!cols.length)cols=[...DEFCOLS];
 const c={grup,nama,sheet,desc:desc.trim(),cols};
 if(online()){await api('createCategory',c);await loadCats();await reload(sheet)}
 else{if(!LS.set('cats',[...localCats(),c]))throw new Error('Penyimpanan browser penuh');applyCats()}
 log('kategori',sheet,'Kategori baru '+nama);return sheet;
}
async function updateCategory(sheet,nama,desc){
 nama=cleanName(nama);if(!nama)throw new Error('Nama wajib diisi');
 if(online()){await api('updateCategory',{sheet,nama,desc});await loadCats()}
 else{LS.set('cats',localCats().map(c=>c.sheet===sheet?{...c,nama,desc}:c));applyCats()}
 log('kategori',sheet,'Ubah kategori '+nama);
}
async function removeCategory(sheet){
 if(online()){await api('removeCategory',{sheet});await loadCats()}
 else{LS.set('cats',localCats().filter(c=>c.sheet!==sheet));const a=allOv();delete a[sheet];LS.set('ov',a);applyCats()}
 delete cache[sheet];LS.set('fav',LS.get('fav',[]).filter(x=>x!==sheet));log('kategori',sheet,'Hapus kategori '+nice(sheet));
}
const canManage=sheet=>{const c=catOf(sheet);return!!c&&(online()||!!c.local)&&![...DIV0.map(d=>d[1]),...ORG0.flatMap(o=>o.s.map(s=>s[1]))].includes(sheet)};
