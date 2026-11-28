/* ---------- surat ---------- */
const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],HR=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const SM=new Set(['dan','di','ke','dari','yang','untuk','pada','dengan','atas','serta','atau','dalam','oleh','kepada','bagi','sebagai','tentang','terhadap','sampai','hingga','antara','tanpa']);
const ACR=new Set('ASEEC UNAIR BPJPH LPH LP3H LPK SPPG MUI PT CV UD RPH RPA KKN BBK SOP NIP NIK WIB RI DKI UIN ITS UGM UI FST FKM FH FEB FISIP FIB FPK FF FKG FK FKH SV TTE JPH UMKM IKM NU DPR DPRD PNS ASN BUMN OJK BPOM'.split(' '));
const ROM=/^(i|ii|iii|iv|vi|vii|viii|ix|xi|xii)$/i,cap=w=>w.toLowerCase().replace(/[a-z]/,c=>c.toUpperCase());
function tw(core,first){const U=core.toUpperCase();if(ACR.has(U))return U;if(ROM.test(core))return U;if(core.toLowerCase()==='drh')return 'drh';
 if(/^\d+$/.test(core)||(/\d/.test(core)&&!/[a-z]/i.test(core)))return core;if(core.length>1&&core.length<=4&&core===U&&/[A-Z]/.test(core))return core;if(/[a-z][A-Z]/.test(core))return core;
 if(/[.\-\/]/.test(core))return core.split(/([.\-\/])/).map(x=>/[a-z]/i.test(x)?tw(x,first):x).join('');const l=core.toLowerCase();return(!first&&SM.has(l))?l:cap(core)}
function title(s){s=s.replace(/\s+/g,' ').trim();if(s.length>5&&s===s.toUpperCase())s=s.toLowerCase();let first=true;
 return s.split(' ').map(w=>{const m=w.match(/^([("'\[]*)(.*?)([.,;:)"'\]]*)$/);const o=m[1]+(m[2]?tw(m[2],first):'')+m[3];if(m[2])first=false;return o}).join(' ')}
const AB=/(^|\s)(s\.d|dll|dsb|dst|dkk|no|hlm|a\.n|u\.b|d\.a|lt|tgl|tsb|yg|dg)\.$/i,PN=/\b(senin|selasa|rabu|kamis|jumat|sabtu|januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|indonesia|surabaya|airlangga|allah)\b/gi;
function sent(s){s=s.replace(/[ \t]+/g,' ').trim();if(s.length>5&&s===s.toUpperCase())s=s.toLowerCase();
 s=s.replace(/(^|[.!?]\s+)([a-z])/g,(m,p,c,off)=>(off>0&&AB.test(s.slice(0,off+1)))?m:p+c.toUpperCase());
 return s.replace(/[A-Za-z0-9]+/g,w=>ACR.has(w.toUpperCase())?w.toUpperCase():w).replace(PN,w=>cap(w)).replace(/\bpusat halal\b/gi,'Pusat Halal').replace(/\buniversitas airlangga\b/gi,'Universitas Airlangga').replace(/\b(bapak|ibu)\/(bapak|ibu)\b/gi,(m,a,b)=>cap(a)+'/'+cap(b))}
const tgl=(s,wd)=>{if(!s)return'';const [y,m,d]=s.split('-').map(Number),x=new Date(y,m-1,d);return(wd?HR[x.getDay()]+', ':'')+d+' '+BLN[m-1]+' '+y};
const jam=s=>s?s.replace(':','.'):'';
function viewSurat(){$('#ttl').textContent='Buat surat';const f=(id,l,t='text',w='',ph='')=>`<label class="fld ${w}"><span>${l}</span>${t==='ta'?`<textarea class="inp" id="${id}" placeholder="${ph}"></textarea>`:`<input class="inp" id="${id}" type="${t}" placeholder="${ph}">`}</label>`;
 $('#view').innerHTML=`<div class="sec"><h4>Buat surat resmi</h4><small>Memakai template kop surat Pusat Halal</small></div>
 <div class="card form">${f('s_no','Nomor surat','text','','mis. 012/UN3.HALAL/PM.01/2026')}${f('s_tg','Tanggal surat','date')}${f('s_hal','Hal','text','','Undangan Rapat Koordinasi')}${f('s_lamp','Lampiran','text','','1 berkas')}${f('s_yth','Yth.','ta','w','Ketua Program Studi…')}${f('s_di','Di','text','w','')}
 ${f('s_isi','Isi dan tujuan surat','ta','w','Dengan hormat, …')}${f('s_ha','Hari, tanggal acara','date')}${f('s_tp','Tempat','text','','Ruang Rapat ASEEC Tower Lt.14')}${f('s_w1','Waktu mulai','time')}${f('s_w2','Waktu selesai (kosongkan jika "selesai")','time')}
 ${f('s_pen','Penutup','ta','w','Demikian surat ini kami sampaikan. Atas perhatian dan kerja samanya kami ucapkan terima kasih.')}${f('s_lok','Lokasi pembuatan surat','text','','Surabaya')}${f('s_jab','Jabatan penandatangan','text','','Ketua')}${f('s_nm','Nama penandatangan','text','','Dr. apt. Abdul Rahem, M.Kes.')}${f('s_nip','NIP (angka saja)','text','','198307022009121005')}
 <label class="chk w"><input type="checkbox" id="s_auto" checked> Rapikan huruf besar dan kecil otomatis (judul, nama, awal kalimat)</label><div class="w" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn gold" id="mk">Unduh surat (.docx)</button><button class="btn ghost" id="blank">Unduh template kosong</button></div></div>`;
 $('#s_tg').value=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);$('#s_lok').value='Surabaya';$('#s_di').value='Tempat';$('#mk').onclick=()=>mkLetter();$('#blank').onclick=()=>mkLetter(true)}
const F='<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/>';
const X=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const R=t=>`<w:r><w:rPr>${F}</w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`,TB=`<w:r><w:rPr>${F}</w:rPr><w:tab/></w:r>`;
const P=(pp,inner='')=>`<w:p><w:pPr>${pp}<w:rPr>${F}</w:rPr></w:pPr>${inner}</w:p>`;
const lines=(t,pp='')=>String(t||'').split(/\n+/).filter(x=>x.trim()).map(x=>P(pp,R(x.trim()))).join('');
async function mkLetter(blank){try{if(!window.JSZip)throw new Error('Pustaka JSZip belum termuat. Periksa koneksi internet lalu muat ulang halaman.');
 if(!TPL)throw new Error('File assets/template-kop.js tidak termuat. Pastikan folder assets ikut diunggah.');const z=await JSZip.loadAsync(TPL,{base64:true});let name='Template_KOP_Surat.docx';
 if(!blank){const auto=$('#s_auto').checked,raw=id=>($('#'+id).value||'').trim(),TT=t=>auto?title(t):t,SS=t=>auto?sent(t):t;
  const L='<w:tabs><w:tab w:val="left" w:pos="1440"/></w:tabs>',LR='<w:tabs><w:tab w:val="left" w:pos="1440"/><w:tab w:val="right" w:pos="9029"/></w:tabs>',ID='<w:tabs><w:tab w:val="left" w:pos="2160"/></w:tabs><w:ind w:left="720"/>',SP='<w:spacing w:after="120" w:line="276" w:lineRule="auto"/>',SG='<w:keepNext/><w:ind w:left="3960"/>';
  const para=t=>String(t||'').split(/\n+/).map(x=>x.trim()).filter(Boolean).map(x=>{x=SS(x);return P(SP+'<w:jc w:val="both"/>',R(x))}).join('');
  const ev=[];if(raw('s_ha'))ev.push(P(ID,R('Hari, tanggal')+TB+R(': '+tgl(raw('s_ha'),true))));
  if(raw('s_w1'))ev.push(P(ID,R('Waktu')+TB+R(': '+jam(raw('s_w1'))+' WIB s.d. '+(raw('s_w2')?jam(raw('s_w2'))+' WIB':'selesai'))));
  if(raw('s_tp'))ev.push(P(ID,R('Tempat')+TB+R(': '+TT(raw('s_tp')))));
  const yl=raw('s_yth').split(/\n+/).map(x=>x.trim()).filter(Boolean),yth=yl.length?yl.map((x,i)=>P('',R((i?'':'Yth. ')+TT(x.replace(/^Yth\.?\s*/i,''))))).join(''):P('',R('Yth. …'));
  const lok=TT(raw('s_lok')||'Surabaya'),jab=raw('s_jab'),nm=raw('s_nm'),nip=raw('s_nip').replace(/^NIP\s*/i,''),SGP=t=>P('<w:keepNext/><w:ind w:left="3960"/>',R(t));
  const sg=(jab||nm)?P('<w:keepNext/>')+SGP(lok+', '+tgl(raw('s_tg')))+(jab?SGP(TT(jab)+','):'')+SGP('')+SGP('')+SGP('')+(nm?SGP(TT(nm)):'')+(nip?P('<w:ind w:left="3960"/>',R('NIP '+nip)):''):'';
  const body=P('')+P(LR,R('Nomor')+TB+R(': '+(auto?raw('s_no').toUpperCase():raw('s_no')))+TB+R(tgl(raw('s_tg'))))+P(L,R('Hal')+TB+R(': '+TT(raw('s_hal'))))+P(L,R('Lampiran')+TB+R(': '+(SS(raw('s_lamp'))||'-')))+P('')
   +yth+P('',R('di '+TT(raw('s_di')||'Tempat')))+P('')+para(raw('s_isi'))+(ev.length?P('')+ev.join('')+P(''):P(''))+para(raw('s_pen'))+sg;
  let xml=await z.file('word/document.xml').async('string');
  xml=xml.replace(/<w:body>[\s\S]*?(<w:sectPr)/,(m,t)=>'<w:body>'+body+t);z.file('word/document.xml',xml);
  name='Surat_'+(raw('s_hal')||'Pusat_Halal').replace(/[^\w]+/g,'_').slice(0,40)+'.docx'}
 const blob=await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);toast('Surat berhasil diunduh')}
 catch(e){toast('Gagal membuat surat: '+(e.message||e))}}
