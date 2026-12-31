
(function(){
const G=window.Game,M=document.getElementById('startMenu'),mb=document.getElementById('mainBtns');if(!M||!mb)return;
const el=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;if(p)p.appendChild(e);return e;};
el('style','',`
#startMenu{background:#24135c url(assets/img/gambar-1.jpg) center/cover no-repeat!important;overflow:auto!important}
#startMenu>h1,#startMenu>.sm-ar,#startMenu>.sub,#startMenu>.sm-sun,#startMenu>.sm-bird,#startMenu>.sm-scene,#loginBadge{display:none!important}
#mm{position:absolute;left:50%;top:50%;width:1672px;height:941px;flex:none;transform-origin:center;color:#fff;font-weight:800;text-align:left;z-index:2;box-shadow:0 0 60px #0008}
#mm .k,#mm #mainBtns button,#mm #accountCard{position:absolute;box-sizing:border-box;margin:0;border:3px solid #4ade80;border-radius:30px;background:linear-gradient(#0f4a2cf5,#062417f5);color:#fff;font-weight:800;box-shadow:0 0 14px #4ade8099,0 5px 12px #0008;font-family:inherit}
#mm #mainBtns{position:absolute;left:570px;top:342px;width:522px;height:560px;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:min-content;gap:8px;max-width:none;margin:0;padding:0;align-content:start}
#mm #mainBtns button{position:relative;grid-column:1/-1;width:auto;height:72px;display:flex;align-items:center;gap:20px;padding:0 24px 0 50px;font-size:24px;text-align:left;letter-spacing:0}
#mm #mainBtns button i{font-style:normal;font-size:38px;width:52px;text-align:center}#mm #mainBtns button small{display:block;font-size:17px;font-weight:600}#mm #mainBtns button>em{margin-left:auto;font-style:normal;font-size:44px}
#mm #mainBtns button.sg{grid-column:auto;padding:0 8px 0 14px;font-size:17px;gap:8px}#mm #mainBtns button.sg small{font-size:14px}#mm #mainBtns button.sg>em{display:none}
#mm #mainBtns button.bs{height:88px;border-radius:40px;font-size:27px;background:linear-gradient(#22a449,#0b5d27);border-color:#bbf7d0}
#mm #mainBtns button.kc{grid-column:auto;height:44px;font-size:15px;padding:0 14px;justify-content:center;gap:6px}#mm #mainBtns button.kc i{font-size:18px;width:auto}#mm #mainBtns button.kc small,#mm #mainBtns button.kc>em{display:none}
#mm #mainBtns button.hl{display:none}
#mm .pf{left:32px;top:28px;width:450px;height:132px;background:none;border:0;box-shadow:none;position:absolute}#mm .ft{left:0;top:0;width:132px;height:132px;padding:0;overflow:hidden;font-size:54px}#mm .ft img{width:100%;height:100%;object-fit:cover}#mm .nm{position:absolute;left:146px;top:0;padding:8px 16px;border-radius:20px;background:#1e1152e6;width:300px;font-size:26px;line-height:1.55;white-space:nowrap;overflow:hidden}.lv2{background:#facc15;color:#422006;border-radius:12px;padding:0 10px;font-size:19px;margin-right:6px}
#mm #accountCard{left:30px;top:172px;width:290px;height:100px;border-color:#38bdf8;background:#14205ceb;padding:8px;text-align:center;display:block}#mm #accountCard .ac-num{font-size:30px;margin:0}#mm #accountCard div{font-size:15px}#mm #accountCard .ac-num{font-size:30px}
#mm .pg{left:30px;top:306px;width:296px;height:122px;padding:10px 18px;font-size:19px;text-align:left}.pg b{display:block;color:#fde047;font-size:24px}
#mm .ev,#mm .hv,#mm .tk{left:30px;width:240px;height:66px;font-size:24px;padding-left:22px;text-align:left}#mm .ev{top:448px}#mm .hv{top:536px;border-color:#c084fc;background:#3b0f75f2}#mm .tk{top:612px;width:184px;height:62px}
#mm .vb{left:30px;top:830px;width:400px;height:84px;font-size:18px;padding:8px 22px;border-color:#e879f9;background:#4c1180f5}.vb b{display:block;color:#fde047;font-size:30px}
#mm .tb{top:22px;height:86px;width:90px;font-size:17px;border-radius:18px;background:#12205aee;border-color:#60a5fa;padding:0}.tb i{display:block;font-style:normal;font-size:36px}
#mm .yt{left:1182px;top:840px;width:172px;height:68px;font-size:19px;border-color:#f87171;background:#5b1030f5}#mm .cb{left:1366px;top:840px;width:172px;height:68px;font-size:19px;border-color:#60a5fa;background:#12306ef5}
#mm #creditBtn{position:absolute;left:1182px;top:782px;right:auto;bottom:auto}
#mm .ts{position:absolute;left:560px;top:290px;width:540px;padding:12px;border-radius:16px;background:#fff;color:#111;font-size:22px;text-align:center;display:none;z-index:5}
#mm.tg{position:static;transform:none!important;width:100%;height:auto;min-height:100%;background:none;box-shadow:none;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 10px 90px;box-sizing:border-box;margin:auto}
#mm.tg .k,#mm.tg #accountCard,#mm.tg #mainBtns,#mm.tg #creditBtn,#mm.tg .ts{position:static}#mm.tg .logo{display:block;order:-1;width:min(92%,420px);-webkit-mask:radial-gradient(closest-side,#000 80%,transparent);mask:radial-gradient(closest-side,#000 80%,transparent)}
#mm.tg .pg,#mm.tg .ev,#mm.tg .hv,#mm.tg .tk,#mm.tg .tb,#mm.tg .vb{display:none}#mm.tg .pf{position:relative;left:0;top:0;width:100%;height:84px;order:-2}#mm.tg .ft{position:absolute;width:74px;height:74px}#mm.tg .nm{left:82px;font-size:15px;width:calc(100% - 114px)}#mm.tg .lv2{font-size:12px}
#mm.tg #accountCard{width:100%;max-width:420px;height:auto}#mm.tg #mainBtns{width:100%;max-width:420px;height:auto}#mm.tg #mainBtns button{height:60px;font-size:17px;padding:0 14px;gap:10px}#mm.tg #mainBtns button small{font-size:12px}#mm.tg #mainBtns button i{font-size:26px;width:34px}#mm.tg #mainBtns button.sg{font-size:12px}#mm.tg #mainBtns button.kc{height:40px;font-size:11px}#mm.tg .yt,#mm.tg .cb{width:200px;height:44px}
#mm:not(.tg) .logo{display:none}`,document.head);
const mm=el('div','','',M);mm.id='mm';
el('img','logo','',mm).src='assets/img/gambar-2.jpg';
const ts=el('div','ts','',mm);let tt;
const toast=t=>{ts.textContent=t;ts.style.display='block';clearTimeout(tt);tt=setTimeout(()=>ts.style.display='none',2600);};
const perlu=f=>()=>G.state.scene?f():toast('Tekan LANJUTKAN BERMAIN dulu');
const btn=(c,f,p)=>{const b=el('button','k '+c,'',p||mm);b.type='button';b.onclick=f;return b;};
const pf=el('div','k pf','',mm),ft=btn('ft',()=>G.openProfile(),pf);ft.innerHTML='<img alt="" hidden><span>M</span>';const nm=el('div','nm','',pf);
const pg=btn('pg',()=>{try{const u=new SpeechSynthesisUtterance('Selamat datang di Sekolah Al Hijrah');u.lang='id-ID';speechSynthesis.speak(u);}catch(e){}});el('b','','📢 Pengumuman',pg);pg.append('Selamat Datang di Sekolah Al Hijrah! 🔊');
btn('ev',perlu(()=>G.openTasks())).textContent='🎁 Event Spesial';btn('hv',()=>G.openVipLogin()).textContent='👑 Hadiah VIP';btn('tk',perlu(()=>G.openJualan())).textContent='🛒 Toko';
const vb=btn('vb',()=>G.openVipLogin());el('b','','👑 VIP Aktif!',vb);vb.append('Nikmati fitur premium sekarang!');
const atas=[['🎮','Mabar',993,perlu(()=>G.openMabar())],['📖','Buku',1090,perlu(()=>G.openBook())],['✉️','Pesan',1186,perlu(()=>G.openEmailBox())],['👕','Pakaian',1282,perlu(()=>G.openOutfit())],['⚙️','Atur',1378,perlu(()=>G.openSettings())],['👑','ADMIN',1474,()=>G.openAdminLogin()],['💎','VIP',1562,()=>G.openVipLogin()]].map(([i,t,x,f])=>{const b=btn('tb',f);b.style.left=x+'px';el('i','',i,b);b.append(t);return b;});
btn('yt',()=>window.open('https://www.youtube.com/@SendyHost','_blank','noopener')).textContent='▶️ YouTube';btn('cb',()=>G.showHowTo()).textContent='❓ Cara Bermain';
['accountCard','mainBtns','creditBtn'].forEach(i=>{const e=document.getElementById(i);if(e)mm.appendChild(e);});
const GAYA=[[/VIP/,'👑','LOGIN VIP','Akses Fitur Premium',1],[/SERVER PUBLIC/,'🌐','JOIN SERVER PUBLIC','Main Bersama Pemain Lain',2],[/PROFIL/,'👤','PROFIL','Lihat Data Akun',3],[/PERAN/,'🎮','COBA PERAN GAME','Pilih Karakter & Peran',4,'sg'],[/ANGKOT/,'🚐','MAIN ANGKOT','Jelajahi Kota',4,'sg'],[/LANJUTKAN/,'▶','LANJUTKAN BERMAIN','Masuk ke Dunia Game',5,'bs'],[/MASUK \/ LOGIN/,'🔑','MASUK / LOGIN','Simpan progres kamu',5,'bs'],[/DAFTAR/,'📝','DAFTAR AKUN BARU','Buat akun',6],[/ADMIN/,'🛡️','LOGIN AKUN ADMIN','Akses Panel Admin',7],[/NAMA PANGGILAN/,'✏️','Nama panggilan','',8,'kc'],[/LOGOUT/,'🚪','Logout','',8,'kc'],[/YOUTUBE|CARA BERMAIN/,'','','',9,'hl']];
function hias(){
  if((localStorage.getItem('sm_sesi')||G.state.isLoggedIn)&&!mb.querySelector('[data-pr]')&&/LANJUTKAN/.test(mb.textContent)){const b=el('button','sbtn','PROFIL',mb);b.type='button';b.dataset.pr=1;b.onclick=()=>G.openProfile();}
  mb.querySelectorAll('button:not([data-g])').forEach(b=>{const g=GAYA.find(g=>g[0].test(b.textContent));if(!g)return;b.dataset.g=1;const[,i,t,s,o,c]=g;b.style.cssText='order:'+o;if(c)b.classList.add(c);b.textContent='';el('i','',i,b);const x=el('span','',t,b);el('small','',s,x);el('em','','›',b);});
}
new MutationObserver(hias).observe(mb,{childList:true,subtree:true});hias();
function atur(){
  const tegak=innerWidth/innerHeight<1.1;mm.classList.toggle('tg',tegak);mm.style.transform=tegak?'':'translate(-50%,-50%) scale('+Math.min(M.clientWidth/1672,M.clientHeight/941)+')';
  if(!M.clientWidth)return;const s=G.state,masuk=!!(s.isLoggedIn||localStorage.getItem('sm_sesi'));
  G._setPhoto(ft,s.photo,s.nickname);
  const total=Object.values(s.progress||{}).reduce((a,v)=>a+(+v||0),0),baris=(...x)=>{const d=el('div','','',nm);x.forEach(([t,c])=>el('span',c,t,d));};
  nm.textContent='';baris([s.nickname||'Pemain','']);const l=[['Lv. '+(1+(total/5|0)),'lv2']];if(s.isAdmin)l.push(['👑 ADMIN','lv2']);if(s.isVip)l.push(['💎 VIP','lv2']);baris(...l);baris(['🪙 Rp'+(s.money||0).toLocaleString('id-ID')+(masuk?'':' • tamu'),'']);
  atas[5].style.display=s.isAdmin?'':'none';atas[6].style.display=vb.style.display=s.isVip?'':'none';
}
addEventListener('resize',atur);setInterval(atur,500);atur();
})();
