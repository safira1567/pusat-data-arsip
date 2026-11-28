/* ===== Menu, halaman, dan router ===== */
const CH=I('<path d="m6 9 6 6 6-6"/>');
const sh=s=>'#/s/'+encodeURIComponent(s);
const labelOf=sheet=>{const d=DIV.find(x=>x[1]===sheet);if(d)return[d[0],'Divisi'];for(const o of ORG){const s=o.s.find(x=>x[1]===sheet);if(s)return[s[0],o.n]}return[nice(sheet),'']};
const ini=n=>n.split(/\s+/).filter(Boolean).map(w=>w[0]).join('').slice(0,2).toUpperCase();
const favs=()=>LS.get('fav',[]).filter(x=>ALL.includes(x));
const num=n=>n.toLocaleString('id-ID');
const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'baru saja':m<60?m+' menit lalu':m<1440?Math.round(m/60)+' jam lalu':new Date(t).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})};
let SEQ=0; // mencegah hasil muat lama menimpa halaman baru
const stale=s=>s!==SEQ;

function buildMenu(){
 const h=location.hash||'#/',dd=(l,inner,c='')=>`<div class="dd ${c}"><button class="nl" type="button" aria-haspopup="true">${l}${CH}</button><div class="dm">${inner}</div></div>`,item=s=>`<a href="${sh(s[1])}"><span>${esc(s[0])}</span><small>${count(s[1])??''}</small></a>`,on=x=>h===x?' on':'',n=online()?0:totalChanges();
 $('#menu').innerHTML=`<a class="nl${h==='#/'||h==='#'?' on':''}" href="#/">Beranda</a>`
 +dd('Divisi',DIV.map(item).join(''))
 +dd('Folder',`<div class="mega">${ORG.map(o=>`<div><h6>${esc(o.n)}</h6>${o.s.map(item).join('')}<a class="all" href="#/g/${o.k}">Ringkasan →</a></div>`).join('')}</div>`,'wide')
 +`<a class="nl${on('#/kelola')}" href="#/kelola">Kelola</a><a class="nl${on('#/riwayat')}" href="#/riwayat">Perubahan${n?`<span class="badge">${n}</span>`:''}</a><a class="nl${on('#/surat')}" href="#/surat">Buat Surat</a><a class="nl${on('#/atur')}" href="#/atur">Pengaturan</a>`;
 $('#menu').classList.remove('open');$('#mode').textContent=online()?'Online':'Lokal';$('#mode').className='mode'+(online()?' on':'');
}
function countUp(el,to){if(matchMedia('(prefers-reduced-motion:reduce)').matches||!to){el.textContent=num(to);return}const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/700);el.textContent=num(Math.round(to*(1-Math.pow(1-Math.max(0,k),3))));if(k<1)requestAnimationFrame(f)})(t0)}
function tagOf(n){const d=view(n);if(d.missing)return['Belum terbaca',''];if(!online()&&ovCount(getOv(n)))return['Ada perubahan','w'];if(d.localOnly)return['Lokal','n'];return d.rows.length?['Terhubung','ok']:['Masih kosong','w']}
function cardHTML(href,title,desc,tag,n,i){return`<a class="card ac" href="${href}" style="animation-delay:${Math.min(i,10)*40}ms"><div class="r"><div class="ico">${esc(ini(title))}</div><span class="tag ${tag[1]}">${tag[0]}</span></div><h5>${esc(title)}</h5><p>${esc(desc)}</p><div class="num">${num(n)} <small>dokumen</small></div></a>`}
const addCard=g=>`<button type="button" class="card ac addc" data-newcat="${esc(g)}">${IC.plus}<b>${g==='__baru'?'Folder baru':'Kategori baru'}</b></button>`;
const sheetCard=(s,label,desc,i)=>cardHTML(sh(s),label,desc,tagOf(s),count(s)||0,i);
const LOGIC={tambah:['Tambah','ok'],edit:['Edit','n'],hapus:['Hapus',''],kolom:['Kolom','w'],kategori:['Kategori','n'],pulih:['Pulihkan','ok']};
const actList=l=>l.length?`<ul class="act-list">${l.map(a=>`<li><span class="tag ${(LOGIC[a.type]||['', 'n'])[1]}">${(LOGIC[a.type]||[a.type])[0]}</span><div><b>${esc(a.text)}</b><small>${esc(nice(a.sheet))} · ${ago(a.t)} · ${a.on?'online':'lokal'}</small></div></li>`).join('')}</ul>`:'<p class="empty sm">Belum ada aktivitas di browser ini.</p>';

async function viewDash(seq){
 const v=$('#view');v.innerHTML=SKEL;await loadMany(ALL);if(stale(seq))return;buildMenu();
 const total=ALL.reduce((a,n)=>a+(count(n)||0),0),bad=ALL.filter(n=>view(n).missing),empty=ALL.filter(n=>count(n)===0).length,chg=online()?0:totalChanges();
 const top=ALL.map(n=>[n,count(n)||0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,7),mx=top.length?top[0][1]:1,fv=favs();
 const note=!bad.length?'':bad.length===ALL.length?`<div class="note"><b>Belum ada data yang terbaca.</b> Alasan: ${esc(view(bad[0]).why)}. ${online()?'Periksa menu Pengaturan.':'Di Google Sheets klik Bagikan, atur "Siapa saja yang memiliki link: Pelihat", lalu tekan Segarkan.'}</div>`:`<details class="note"><summary><b>${bad.length} kategori belum terbaca.</b> Klik untuk rincian.</summary>${bad.map(n=>esc(nice(n))+' ('+esc(view(n).why)+')').join(', ')}</details>`;
 const quick=[['plus','Tambah dokumen','data-quick'],['folder','Kategori / folder baru','data-newcat="Divisi"'],['mail','Buat surat resmi','data-go="#/surat"'],['clock','Lihat perubahan','data-go="#/riwayat"']];
 v.innerHTML=`<section class="hero"><div class="wrap hero-in"><div><div class="eyebrow"><i></i>Arsip digital Pusat Halal</div>
  <h2>MENJAMIN <em>KEHALALAN,</em> MEMASTIKAN KEBAIKAN.</h2><p class="lead">Cari, tambah, dan rapikan arsip setiap divisi dan lembaga dari satu tempat.</p>
  <form class="hsearch" id="hs"><input id="hsq" placeholder="Cari dokumen di semua arsip…" aria-label="Cari di semua arsip"><button class="btn gold">Cari</button></form></div>
  <div class="orbit"><span class="o2"></span><span class="d1"></span><span class="d2"></span><div class="core"><b data-n="${total}">0</b><small>total dokumen</small></div></div></div></section>
 <div class="wrap dash">
 <div class="quick">${quick.map(q=>`<button type="button" class="card qbtn" ${q[2]}><span class="ico">${IC[q[0]]}</span>${q[1]}</button>`).join('')}</div>
 ${note}
 <div class="stats">${[[ALL.length,'Kategori arsip','blue','folder'],[chg,online()?'Mode online aktif':'Perubahan lokal','green','edit'],[empty,'Kategori kosong','yellow','doc'],[bad.length,'Belum terbaca','red','alert']].map(s=>`<div class="stat"><div class="ico ${s[2]}">${IC[s[3]]}</div><div><b data-n="${s[0]}">0</b><small>${s[1]}</small></div></div>`).join('')}</div>
 <div class="two"><div class="card pad"><h4>Kategori dengan dokumen terbanyak</h4>${top.length?top.map(([n,c])=>`<a class="bar" href="${sh(n)}"><span>${esc(nice(n))}</span><i><u style="width:${Math.max(2,c/mx*100)}%"></u></i><b>${num(c)}</b></a>`).join(''):'<p class="empty sm">Belum ada data.</p>'}</div>
  <div class="card pad"><h4>Aktivitas terbaru</h4>${actList(LS.get('log',[]).slice(0,5))}</div></div>
 ${fv.length?`<div class="sec"><h4>Favorit</h4></div><div class="grid">${fv.map((s,i)=>sheetCard(s,...labelOf(s),i)).join('')}</div>`:''}
 <div class="sec"><h4>Arsip per divisi</h4><small>Klik kartu untuk membuka</small></div>
 <div class="grid">${DIV.map((d,i)=>sheetCard(d[1],d[0],d[2],i)).join('')}${addCard('Divisi')}</div>
 <div class="sec"><h4>Folder lembaga dan dokumen</h4></div>
 <div class="grid">${ORG.map((o,i)=>cardHTML('#/g/'+o.k,o.n,o.d,[o.s.length+' kategori','n'],o.s.reduce((a,s)=>a+(count(s[1])||0),0),i)).join('')}${addCard('__baru')}</div></div>`;
 v.querySelectorAll('[data-n]').forEach(e=>countUp(e,+e.dataset.n));
 $('#hs').onsubmit=e=>{e.preventDefault();const q=$('#hsq').value.trim();if(q)location.hash='#/cari/'+encodeURIComponent(q)};
}
async function viewGroup(k,seq){
 const o=ORG.find(x=>x.k===k);if(!o){location.hash='#/';return}
 $('#ttl').textContent=o.n;const v=$('#view');v.innerHTML=SKEL;await loadMany(o.s.map(s=>s[1]));if(stale(seq))return;buildMenu();
 v.innerHTML=`<div class="sec"><h4>${esc(o.n)}</h4><small>${esc(o.d)}</small></div><div class="grid">${o.s.map((s,i)=>sheetCard(s[1],s[0],o.n,i)).join('')}${addCard(o.n)}</div>`;
}

/* ---------- halaman tabel ---------- */
const T={name:'',q:'',col:null,dir:1,page:0,fcol:'',fval:'',sel:new Set()};
function filtered(d){
 const q=T.q.toLowerCase();let r=d.rows;
 if(q)r=r.filter(x=>d.cols.some(c=>String(x.v[c.id]||'').toLowerCase().includes(q)));
 if(T.fcol&&T.fval)r=r.filter(x=>(x.v[T.fcol]||'')===T.fval);
 if(T.col){const key=s=>{const m=String(s).match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);return m?m[3]+m[2].padStart(2,'0')+m[1].padStart(2,'0'):String(s)};r=[...r].sort((a,b)=>T.dir*key(a.v[T.col]||'').localeCompare(key(b.v[T.col]||''),'id',{numeric:true}))}
 return r;
}
async function viewSheet(name,seq){
 if(!ALL.includes(name)){location.hash='#/';return}
 const v=$('#view'),[label,group]=labelOf(name);$('#ttl').textContent=nice(name);v.innerHTML=SKEL;await loadMany([name]);if(stale(seq))return;buildMenu();
 if(T.name!==name)Object.assign(T,{name,q:'',col:null,dir:1,page:0,fcol:'',fval:'',sel:new Set()});
 const d=view(name);
 if(d.missing){v.innerHTML=`<div class="card empty"><b>"${esc(nice(name))}" belum bisa dibaca.</b><br>Alasan: ${esc(d.why)}.<br>Periksa nama tab dan akses spreadsheet.<p><button class="btn gold" id="retry">Coba lagi</button> ${canManage(name)?`<button class="btn ghost" data-catdel="${esc(name)}">Hapus kategori</button>`:''}</p></div>`;$('#retry').onclick=async()=>{await loadMany([name],true);route()};return}
 if(T.col&&!d.cols.some(c=>c.id===T.col))T.col=null;if(T.fcol&&!d.cols.some(c=>c.id===T.fcol)){T.fcol='';T.fval=''}
 const n=online()?0:ovCount(getOv(name)),isFav=favs().includes(name);
 v.innerHTML=`<div class="shead"><div class="crumb"><a href="#/">Beranda</a> / ${esc(group)} / <b>${esc(label)}</b></div>
  <div class="hbtns"><button class="btn ghost sm fav${isFav?' on':''}" id="fav" aria-pressed="${isFav}">${star(isFav)} Favorit</button>${canManage(name)?`<button class="btn ghost sm" data-catedit="${esc(name)}">${IC.edit} Edit kategori</button><button class="btn ghost sm del" data-catdel="${esc(name)}">${IC.trash} Hapus kategori</button>`:''}</div></div>
 ${n?`<div class="note flex"><span><b>${n} perubahan lokal</b> di kategori ini. Hanya terlihat di browser ini.</span><span><button class="btn ghost sm" data-go="#/riwayat">Lihat rincian</button> <button class="btn danger sm" id="reset">${IC.undo} Kembalikan ke data asli</button></span></div>`:''}
 ${d.orphans.length?`<div class="note"><b>${d.orphans.length} perubahan tidak cocok lagi</b> karena data asli di Google Sheets sudah berubah. Cek di menu Perubahan.</div>`:''}
 <div class="card toolbar">
  <div class="tools"><input class="inp" id="q" type="search" placeholder="Cari di ${num(d.rows.length)} dokumen…" value="${esc(T.q)}" aria-label="Cari">
   <select class="inp sel" id="fcol" aria-label="Saring kolom"><option value="">Saring kolom…</option>${d.cols.map(c=>`<option value="${esc(c.id)}"${T.fcol===c.id?' selected':''}>${esc(c.name)}</option>`).join('')}</select>
   <select class="inp sel" id="fval" aria-label="Nilai saringan" ${T.fcol?'':'hidden'}></select></div>
  <div class="tools"><button class="btn gold" id="add">${IC.plus} Tambah dokumen</button><button class="btn ghost" id="colb">${IC.cols} Kolom</button><button class="btn ghost" id="imp">${IC.up} Impor</button><button class="btn ghost" id="xlsx">${IC.down} Excel</button><button class="btn ghost" id="csv">${IC.down} CSV</button><button class="btn ghost" id="prn">${IC.print} Cetak</button><a class="btn ghost" href="${SHEET_URL}" target="_blank" rel="noopener">Google Sheets</a></div></div>
 <div id="bulk"></div><div id="tb"></div>`;
 const fill=()=>{const s=$('#fval');s.hidden=!T.fcol;if(!T.fcol)return;const vals=[...new Set(view(name).rows.map(r=>r.v[T.fcol]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'id',{numeric:true})).slice(0,300);s.innerHTML='<option value="">Semua nilai</option>'+vals.map(x=>`<option value="${esc(x)}"${T.fval===x?' selected':''}>${esc(x.slice(0,60))}</option>`).join('')};
 fill();const redraw=()=>{T.page=0;T.sel.clear();drawTable(name)};
 $('#q').oninput=e=>{T.q=e.target.value;redraw()};
 $('#fcol').onchange=e=>{T.fcol=e.target.value;T.fval='';fill();redraw()};
 $('#fval').onchange=e=>{T.fval=e.target.value;redraw()};
 $('#add').onclick=()=>{const preset={};if(T.fcol&&T.fval)preset[T.fcol]=T.fval;docForm(name,null,preset,route)};
 $('#colb').onclick=()=>columnModal(name);$('#imp').onclick=()=>importCSV(name);
 const shown=()=>{const d=view(name),h=LS.get('hide',{})[name]||[];return[d.cols.filter(c=>!h.includes(c.id)),filtered(d)]};
 $('#csv').onclick=()=>exportCSV(name,...shown());$('#xlsx').onclick=()=>exportXLSX(name,...shown());
 $('#prn').onclick=()=>{T.printAll=true;drawTable(name);window.print();T.printAll=false;drawTable(name)};
 $('#fav').onclick=()=>{const f=favs();LS.set('fav',isFav?f.filter(x=>x!==name):[...f,name]);route()};
 if($('#reset'))$('#reset').onclick=()=>resetSheet(name);
 drawTable(name);
}
async function resetSheet(name){
 if(!await ask('Kembalikan ke data asli',`Semua perubahan lokal di <b>${esc(nice(name))}</b> (dokumen ditambah, diedit, dihapus, dan perubahan kolom) akan dibuang. Tindakan ini tidak bisa dibatalkan.`,'Ya, kembalikan'))return;
 const a=allOv();delete a[name];LS.set('ov',a);log('pulih',name,'Kembali ke data asli');T.sel.clear();toast('Sudah kembali ke data asli');route();
}
function cell(c){c=String(c??'');if(safeUrl(c))return`<a class="lnk" href="${esc(c)}" target="_blank" rel="noopener noreferrer">Buka tautan ↗</a>`;
 let h=esc(c);if(T.q){const q=esc(T.q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');h=h.split(/(&#?\w+;)/).map((p,i)=>i%2?p:p.replace(new RegExp(q,'gi'),m=>`<mark>${m}</mark>`)).join('')}
 return c?`<div class="cl">${h}</div>`:'<span class="nil">–</span>'}
async function removeRows(name,rows){
 const d=view(name),what=rows.length>1?`<b>${rows.length} dokumen</b>`:`<b>${esc(rowTitle(d.cols,rows[0].v))}</b>`;
 if(!await ask('Hapus dokumen',`Hapus ${what}?`+(online()?' Baris akan dihapus dari Google Sheets.':' Data asli tetap aman dan bisa dipulihkan.'),'Hapus'))return;
 try{toast('Menghapus…');const undo=await ops.remove(name,rows);T.sel.clear();route();toast('Dokumen dihapus',undo?'Urungkan':null,undo&&(()=>{undo();route()}))}catch(e){T.sel.clear();route();toast(e.message)}
}
function drawTable(name){
 const d=view(name),hidden=LS.get('hide',{})[name]||[],cols=d.cols.filter(c=>!hidden.includes(c.id)),r=filtered(d),P=T.printAll?r.length||1:LS.get('psize',25),pages=Math.max(1,Math.ceil(r.length/P));
 T.page=Math.max(0,Math.min(T.page,pages-1));const page=T.printAll?0:T.page,rows=r.slice(page*P,page*P+P),allSel=rows.length&&rows.every(x=>T.sel.has(x.key));
 const bulk=()=>{const s=d.rows.filter(x=>T.sel.has(x.key));$('#bulk').innerHTML=s.length?`<div class="bulk"><b>${s.length} dipilih</b><button class="btn ghost sm" id="bx">${IC.down} Ekspor Excel</button><button class="btn danger sm" id="bd">${IC.trash} Hapus</button><button class="btn ghost sm" id="bc">Batal pilih</button></div>`:'';if(!s.length)return;$('#bd').onclick=()=>removeRows(name,s);$('#bx').onclick=()=>exportXLSX(name,cols,s);$('#bc').onclick=()=>{T.sel.clear();drawTable(name)}};
 $('#tb').innerHTML=r.length?`<div class="card tw"><table class="rt"><thead><tr><th class="ck"><input type="checkbox" id="all" aria-label="Pilih semua di halaman ini" ${allSel?'checked':''}></th><th class="no">#</th>${cols.map((c,i)=>`<th data-c="${i}" tabindex="0" aria-sort="${T.col===c.id?(T.dir>0?'ascending':'descending'):'none'}">${esc(c.name)}${T.col===c.id?(T.dir>0?' ▲':' ▼'):''}</th>`).join('')}<th class="aksi">Aksi</th></tr></thead><tbody>${rows.map((x,j)=>`<tr class="${x.state?'s-'+x.state:''}${T.sel.has(x.key)?' picked':''}" data-i="${j}"><td class="ck" data-l="Pilih"><input type="checkbox" data-pick aria-label="Pilih dokumen" ${T.sel.has(x.key)?'checked':''}></td><td class="no" data-l="Urutan">${page*P+j+1}${x.state?`<span class="tag ${x.state==='new'?'ok':'w'}">${x.state==='new'?'Baru':'Diubah'}</span>`:''}</td>${cols.map(c=>`<td data-l="${esc(c.name)}">${cell(x.v[c.id])}</td>`).join('')}<td class="aksi" data-l="Aksi"><div class="acts"><button class="mi" data-a="view" title="Lihat" aria-label="Lihat">${IC.eye}</button><button class="mi" data-a="edit" title="Edit" aria-label="Edit">${IC.edit}</button><button class="mi" data-a="dup" title="Gandakan" aria-label="Gandakan">${IC.copy}</button>${x.state==='edit'?`<button class="mi" data-a="back" title="Kembalikan ke asli" aria-label="Kembalikan ke asli">${IC.undo}</button>`:''}<button class="mi red" data-a="del" title="Hapus" aria-label="Hapus">${IC.trash}</button></div></td></tr>`).join('')}</tbody></table></div>
 <div class="pg"><span>${num(r.length)} dokumen</span><label>Per halaman <select class="inp sel sm" id="ps">${[10,25,50,100].map(n=>`<option${n===P?' selected':''}>${n}</option>`).join('')}</select></label><button class="btn ghost sm" id="pv" ${page?'':'disabled'}>Sebelumnya</button><span>${page+1} / ${pages}</span><button class="btn ghost sm" id="nx" ${page<pages-1?'':'disabled'}>Berikutnya</button></div>`
 :`<div class="card empty">${d.rows.length?'Tidak ada dokumen yang cocok. Ubah kata pencarian atau saringan.':'Belum ada dokumen. Tekan <b>Tambah dokumen</b> untuk mulai.'}</div>`;
 bulk();if(!r.length)return;
 $$('th[data-c]').forEach(h=>{h.onclick=()=>{const id=cols[+h.dataset.c].id;if(T.col!==id){T.col=id;T.dir=1}else if(T.dir>0)T.dir=-1;else T.col=null;drawTable(name)};h.onkeydown=e=>{if(e.key==='Enter')h.click()}});
 $('#all').onchange=e=>{rows.forEach(x=>e.target.checked?T.sel.add(x.key):T.sel.delete(x.key));drawTable(name)};
 $$('#tb tbody tr').forEach(tr=>{const x=rows[+tr.dataset.i];
  tr.querySelector('[data-pick]').onchange=e=>{e.target.checked?T.sel.add(x.key):T.sel.delete(x.key);tr.classList.toggle('picked',e.target.checked);$('#all').checked=rows.every(y=>T.sel.has(y.key));bulk()};
  tr.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;
   if(a==='view')detailModal(name,x);else if(a==='edit')docForm(name,x,null,route);else if(a==='dup')docForm(name,null,{...x.v},route);else if(a==='del')removeRows(name,[x]);
   else restoreOne(name,x.key)})});
 $('#ps').onchange=e=>{LS.set('psize',+e.target.value);T.page=0;drawTable(name)};$('#pv').onclick=()=>{T.page--;drawTable(name)};$('#nx').onclick=()=>{T.page++;drawTable(name)};
}
function restoreOne(name,key){
 const o=getOv(name);
 if(o.edit[key])delete o.edit[key];
 else if(o.del[key]){delete o.del[key]}
 else o.add=o.add.filter(a=>a.id!==key);
 putOv(name,o);log('pulih',name,'Satu perubahan dikembalikan');toast('Dikembalikan');route();
}

/* ---------- kelola kategori ---------- */
async function viewKelola(seq){
 $('#ttl').textContent='Kelola kategori';const v=$('#view');v.innerHTML=SKEL;await loadMany(ALL);if(stale(seq))return;buildMenu();
 const block=(title,key,items)=>`<div class="card pad klist"><div class="khead"><h4>${IC.folder} ${esc(title)}</h4><button class="btn ghost sm" data-newcat="${esc(key)}">${IC.plus} Kategori</button></div>${items.map(s=>`<div class="krow"><a href="${sh(s[1])}">${esc(s[0])}</a><small>${count(s[1])===null?'belum terbaca':num(count(s[1]))+' dokumen'}</small>${canManage(s[1])?`<span><button class="mi" data-catedit="${esc(s[1])}" aria-label="Edit kategori">${IC.edit}</button><button class="mi red" data-catdel="${esc(s[1])}" aria-label="Hapus kategori">${IC.trash}</button></span>`:'<span class="tag n">Bawaan</span>'}</div>`).join('')}</div>`;
 v.innerHTML=`<div class="tools"><button class="btn gold" data-newcat="__baru">${IC.plus} Folder baru</button><button class="btn ghost" data-newcat="Divisi">${IC.plus} Kategori divisi</button></div><p class="hint">Kategori yang Anda buat bisa diedit dan dihapus. Kategori bawaan terkunci.</p><div class="kgrid">${block('Divisi','Divisi',DIV)}${ORG.map(o=>block(o.n,o.n,o.s)).join('')}</div>`;
}

/* ---------- perubahan & data asli ---------- */
async function viewRiwayat(seq){
 $('#ttl').textContent='Perubahan';const v=$('#view');v.innerHTML=SKEL;
 const ov=allOv(),names=Object.keys(ov).filter(n=>ALL.includes(n));if(!online())await loadMany(names);if(stale(seq))return;buildMenu();
 const line=(n,tag,cls,text,key,label)=>`<div class="krow"><span class="tag ${cls}">${tag}</span><div class="grow">${text}</div><button class="btn ghost sm" data-restore="${esc(key)}" data-sheet="${esc(n)}">${IC.undo} ${label}</button></div>`;
 const blocks=names.map(n=>{const o=getOv(n),d=view(n),cols=d.cols,orph=new Set(d.orphans),nm=id=>(cols.find(c=>c.id===id)||{}).name||o.cren[id]||(o.cadd.find(c=>c.id===id)||{}).name||id;
  const rows=[...o.add.map(a=>line(n,'Baru','ok',esc(rowTitle(cols,a.v)),a.id,'Batalkan')),
   ...Object.entries(o.edit).map(([k,e])=>line(n,orph.has(k)?'Tidak cocok':'Diubah','w',`${esc(rowTitle(cols,{...e.orig,...e.ch}))}<ul class="diff">${Object.entries(e.ch).map(([c,val])=>`<li>${esc(nm(c))}: <del>${esc(e.orig[c]||'kosong')}</del> → <ins>${esc(val||'kosong')}</ins></li>`).join('')}</ul>`,k,orph.has(k)?'Buang':'Kembalikan')),
   ...Object.entries(o.del).map(([k,x])=>line(n,orph.has(k)?'Tidak cocok':'Dihapus','',esc(rowTitle(cols,x.orig)),k,orph.has(k)?'Buang':'Pulihkan'))];
  const colInfo=[...o.cadd.map(c=>'tambah "'+nm(c.id)+'"'),...Object.entries(o.cren).map(([a,b])=>'ubah "'+a+'" menjadi "'+b+'"'),...o.cdel.map(c=>'hapus "'+c+'"')];
  return`<div class="card pad klist"><div class="khead"><h4><a href="${sh(n)}">${esc(nice(n))}</a></h4><button class="btn danger sm" data-resetsheet="${esc(n)}">Kembalikan ke data asli</button></div>${colInfo.length?`<p class="hint">Perubahan kolom: ${esc(colInfo.join(', '))}</p>`:''}${rows.join('')}</div>`}).join('');
 v.innerHTML=(online()?'<div class="note">Mode online: perubahan langsung masuk ke Google Sheets. Untuk kembali ke versi sebelumnya, buka Google Sheets lalu <b>File → Histori versi</b>.'+(totalChanges()?' Perubahan lokal yang lama disimpan dan muncul lagi bila mode online diputus.':'')+'</div>'
  :names.length?`<div class="note flex"><span><b>${totalChanges()} perubahan lokal.</b> Data asli di Google Sheets tidak berubah.</span><button class="btn danger sm" id="resetall">${IC.undo} Kembalikan SEMUA ke data asli</button></div>${blocks}`:'<div class="card empty"><b>Semua data sesuai aslinya.</b><br>Belum ada perubahan lokal.</div>')
  +`<div class="card pad klist"><div class="khead"><h4>Riwayat aktivitas</h4>${LS.get('log',[]).length?'<button class="btn ghost sm" id="clearlog">Bersihkan riwayat</button>':''}</div>${actList(LS.get('log',[]).slice(0,60))}</div>`;
 if($('#resetall'))$('#resetall').onclick=async()=>{if(await ask('Kembalikan semua ke data asli',`<b>${totalChanges()} perubahan</b> pada dokumen dan kolom akan dibuang. Kategori buatan Anda tetap ada, tetapi isinya dikosongkan. Tindakan ini tidak bisa dibatalkan.`,'Ya, kembalikan semua')){LS.del('ov');log('pulih','Semua kategori','Semua kembali ke data asli');toast('Semua sudah kembali ke data asli');route()}};
 if($('#clearlog'))$('#clearlog').onclick=()=>{LS.del('log');route()};
 $$('[data-restore]').forEach(b=>b.onclick=()=>restoreOne(b.dataset.sheet,b.dataset.restore));
 $$('[data-resetsheet]').forEach(b=>b.onclick=()=>resetSheet(b.dataset.resetsheet));
}

/* ---------- pencarian ---------- */
async function viewCari(q,seq){
 $('#ttl').textContent='Hasil pencarian';const v=$('#view');v.innerHTML=SKEL;await loadMany(ALL);if(stale(seq))return;buildMenu();
 const k=q.toLowerCase();let out='',n=0;
 ALL.forEach(s=>{const d=view(s);if(d.missing)return;const m=d.rows.filter(r=>d.cols.some(c=>String(r.v[c.id]||'').toLowerCase().includes(k)));if(!m.length)return;n+=m.length;const cols=d.cols.slice(0,5);
  out+=`<div class="sec"><h4>${esc(nice(s))}</h4><small>${m.length} cocok</small></div><div class="card tw mini-t"><table><thead><tr>${cols.map(c=>`<th>${esc(c.name)}</th>`).join('')}</tr></thead><tbody>${m.slice(0,5).map(r=>`<tr>${cols.map(c=>`<td>${cell(r.v[c.id])}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="more"><button class="btn ghost sm" data-open="${esc(s)}">Buka ${m.length} hasil →</button></p>`});
 T.q=q;v.innerHTML=`<div class="sec"><h4>"${esc(q)}"</h4><small>${n} hasil</small></div>`+(out||'<div class="card empty">Tidak ada dokumen yang cocok. Coba kata kunci lain.</div>');
 T.name=''; // tabel kategori diatur ulang saat dibuka
 v.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{Object.assign(T,{name:b.dataset.open,q,col:null,dir:1,page:0,fcol:'',fval:'',sel:new Set()});location.hash=sh(b.dataset.open)});
}

/* ---------- pengaturan ---------- */
async function viewAtur(seq){
 $('#ttl').textContent='Pengaturan';const v=$('#view'),c=apiCfg(),on=online();
 v.innerHTML=`<div class="two">
 <form class="card pad" id="apif"><h4>Mode online <span class="tag ${on?'ok':'w'}">${on?'Tersambung':'Belum aktif'}</span></h4><p class="hint">Agar tambah, edit, dan hapus tersimpan ke Google Sheets dan terlihat oleh semua pengelola. Pasang dulu Apps Script sesuai <b>PANDUAN_MODE_ONLINE.md</b>.</p>
  <label class="fld"><span>URL Web App (berakhiran /exec)</span><input class="inp" id="a_url" value="${esc(c.url)}" placeholder="https://script.google.com/macros/s/…/exec"></label>
  <label class="fld"><span>Token rahasia</span><input class="inp" id="a_tok" type="password" value="${esc(c.token)}" autocomplete="off"></label>
  <p class="hint">Token disimpan di browser ini. Jangan isi di komputer umum.</p><div class="err" id="a_err" role="alert"></div>
  <button class="btn gold" id="a_go">Tes dan sambungkan</button> ${on?'<button type="button" class="btn ghost" id="a_off">Putuskan</button>':''}</form>
 <div class="card pad"><h4>Sumber data</h4><label class="fld"><span>ID Google Spreadsheet</span><input class="inp" value="${esc(CFG.id)}" readonly></label><p class="hint" id="a_stat">Memeriksa kategori…</p>
  <p><a class="btn ghost" href="${SHEET_URL}" target="_blank" rel="noopener">Buka Google Sheets</a> <button type="button" class="btn ghost" id="a_rf">Segarkan data</button></p></div></div>`;
 $('#a_rf').onclick=()=>$('#rf').click();
 $('#apif').onsubmit=async e=>{e.preventDefault();const cfg={url:$('#a_url').value.trim(),token:$('#a_tok').value.trim()},b=$('#a_go'),er=$('#a_err');er.textContent='';
  if(!validApiUrl(cfg.url))return er.textContent='URL harus alamat script.google.com yang berakhiran /exec.';if(!cfg.token)return er.textContent='Isi token.';
  b.disabled=true;b.textContent='Menghubungi…';try{await api('ping',{},cfg);if(!LS.set('api',cfg))throw new Error('Browser tidak mengizinkan penyimpanan');await refreshData();toast('Mode online aktif');route()}catch(x){er.textContent=x.message;b.disabled=false;b.textContent='Tes dan sambungkan'}};
 if($('#a_off'))$('#a_off').onclick=async()=>{LS.del('api');await refreshData();toast('Kembali ke mode lokal');route()};
 await loadMany(ALL);if(stale(seq))return;buildMenu();
 const bad=ALL.filter(n=>view(n).missing);$('#a_stat').innerHTML=`<b>${ALL.length-bad.length}</b> dari ${ALL.length} kategori terbaca.${bad.length?'<br>Belum terbaca: '+bad.map(n=>esc(nice(n))+' ('+esc(view(n).why)+')').join(', '):''}${lastSync?'<br>Terakhir diambil '+lastSync.toLocaleTimeString('id-ID'):''}`;
}

/* ---------- kejadian umum ---------- */
document.addEventListener('click',e=>{
 if(!e.target.closest('.dd'))$$('.dd.open').forEach(x=>x.classList.remove('open'));
 const t=e.target.closest('[data-newcat],[data-quick],[data-go],[data-catedit],[data-catdel]');if(!t)return;
 if(t.dataset.newcat!==undefined)categoryForm(t.dataset.newcat);else if(t.dataset.quick!==undefined)quickAdd();else if(t.dataset.go)location.hash=t.dataset.go;else if(t.dataset.catedit)categoryEdit(t.dataset.catedit);else categoryDelete(t.dataset.catdel);
});
$('#menu').onclick=e=>{const b=e.target.closest('.dd>button');if(!b){if(e.target.closest('a'))$('#menu').classList.remove('open');return}const d=b.parentElement,o=d.classList.contains('open');$$('.dd.open').forEach(x=>x.classList.remove('open'));if(!o)d.classList.add('open')};
$('#gs').onkeydown=e=>{if(e.key==='Enter'&&e.target.value.trim()){location.hash='#/cari/'+encodeURIComponent(e.target.value.trim());e.target.value=''}};
$('#bg').onclick=()=>$('#menu').classList.toggle('open');
$('#rf').onclick=async()=>{const b=$('#rf');if(b.disabled)return;b.disabled=true;T.sel.clear();toast('Mengambil data terbaru…');await refreshData();b.disabled=false;route();toast('Data diperbarui')};
const setTheme=t=>{document.documentElement.dataset.theme=t};
setTheme(LS.get('theme',matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
$('#th').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';setTheme(t);LS.set('theme',t)};
$('#fab').onclick=()=>{const m=location.hash.match(/^#\/s\/(.+)$/);if(m){const n=decodeURIComponent(m[1]);if(!view(n).missing)return docForm(n,null,null,route)}quickAdd()};
addEventListener('storage',e=>{if(AUTHED&&e.key&&/^pda_(ov|cats)$/.test(e.key)){applyCats();if($('#modal').hidden)route()}});

function route(){
 if(!AUTHED)return;const seq=++SEQ,h=location.hash.slice(1)||'/',p=h.split('/'),t=p[1];let a='';try{a=decodeURIComponent(p.slice(2).join('/'))}catch(e){}
 $('#ttl').textContent='Dashboard';document.body.classList.toggle('home',!['s','g','surat','cari','atur','kelola','riwayat'].includes(t));buildMenu();
 const pages={s:()=>viewSheet(a,seq),g:()=>viewGroup(a,seq),surat:()=>viewSurat(),cari:()=>viewCari(a,seq),atur:()=>viewAtur(seq),kelola:()=>viewKelola(seq),riwayat:()=>viewRiwayat(seq)};
 Promise.resolve().then(()=>(pages[t]||(()=>viewDash(seq)))()).catch(e=>{console.error(e);if(!stale(seq))$('#view').innerHTML='<div class="card empty">Halaman gagal dimuat. Tekan Segarkan.</div>'});
}
let lastHash=location.hash;
addEventListener('hashchange',()=>{modalBusy=false;closeModal();route();if(location.hash!==lastHash){lastHash=location.hash;scrollTo(0,0)}});
boot();
