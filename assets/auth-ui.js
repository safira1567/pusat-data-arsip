/* ===== Login (sandi di-hash PBKDF2) ===== */
const A=window.__AUTH||{},ENC=new TextEncoder();let AUTHED=false,tries=0,lockUntil=+(store.get('pd_lock')||0);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),unhex=h=>Uint8Array.from(h.match(/../g)||[],x=>parseInt(x,16));
const SUB=()=>window.crypto&&crypto.subtle;
async function derive(p){const k=await crypto.subtle.importKey('raw',ENC.encode(p),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:ENC.encode(A.salt),iterations:A.iter,hash:'SHA-256'},k,256))}
const verify=async h1=>hex(await crypto.subtle.digest('SHA-256',h1))===A.v;
function showApp(){AUTHED=true;$('#login').hidden=true;$('#app').hidden=false;buildMenu();$('#view').innerHTML=SKEL;loadCats().then(route)}
function showLogin(){AUTHED=false;$('#app').hidden=true;$('#login').hidden=false;$('#u').focus()}
const lerr=m=>{$('#lerr').textContent=m;const c=$('#lcard');c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')};
async function doLogin(){const left=Math.ceil((lockUntil-Date.now())/1000);if(left>0)return lerr('Terlalu banyak percobaan. Coba lagi dalam '+left+' detik.');
 const u=$('#u').value.trim().toLowerCase(),p=$('#p').value;if(!u||!p)return lerr('Isi nama pengguna dan kata sandi.');
 if(!SUB()||!A.v)return lerr('Browser ini tidak mendukung login aman. Buka lewat alamat https:// dan muat ulang.');
 const b=$('#lgo');b.disabled=true;b.textContent='Memeriksa…';let ok=false,h1;
 try{h1=await derive(p);ok=u===A.user&&await verify(h1)}catch(e){}
 b.disabled=false;b.textContent='Masuk';
 if(ok){tries=0;store.set('pd_k',hex(h1));$('#p').value='';$('#lerr').textContent='';showApp()}
 else{if(++tries>=5){tries=0;lockUntil=Date.now()+30000;store.set('pd_lock',String(lockUntil));lerr('Terlalu banyak percobaan. Login dikunci 30 detik.')}else lerr('Nama pengguna atau kata sandi salah. Akses ditolak.');$('#p').value='';$('#p').focus()}}
$('#lcard').onsubmit=e=>{e.preventDefault();doLogin()};
$('#eye').onclick=()=>{const p=$('#p'),h=p.type==='password';p.type=h?'text':'password';$('#eye').textContent=h?'Sembunyi':'Lihat'};
$('#lo').onclick=()=>{store.del('pd_k');location.hash='#/';location.reload()};
async function boot(){const k=store.get('pd_k');if(k&&A.v&&SUB()){try{if(await verify(unhex(k)))return showApp()}catch(e){}store.del('pd_k')}showLogin()}
