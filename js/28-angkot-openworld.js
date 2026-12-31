
(function(){
const G=window.Game,q=s=>document.querySelector(s),el=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;if(p)p.appendChild(e);return e;};
const css=el('style','',`
#h2{position:fixed;inset:0;pointer-events:none;display:none;color:#fff;font-weight:800}#h2 button,#h2 .kartu{pointer-events:auto;color:#fff;font-weight:800;border:2px solid #2dd4bf;background:linear-gradient(#0f5960ee,#0b3542ee);border-radius:16px;box-shadow:0 4px 12px #0006}
.pf{position:absolute;left:8px;top:calc(8px + env(safe-area-inset-top));display:flex;gap:8px;align-items:center}.pf .ft{width:64px;height:64px;padding:0;overflow:hidden;font-size:26px}.pf .ft img{width:100%;height:100%;object-fit:cover}.pf .kartu{padding:5px 10px;font-size:14px}.lv{background:#facc15;color:#422006;border-radius:8px;padding:1px 7px;margin-left:6px;font-size:12px}
#h2 .plus{background:#16a34a;border-radius:9px;padding:0 8px;margin-left:6px}
.bar{position:absolute;right:8px;top:calc(8px + env(safe-area-inset-top));display:flex;gap:2px;padding:4px}#h2 .bar button{position:relative;border:0;box-shadow:none;background:none;width:66px;height:52px;font-size:10px;padding:0}.bar button b{display:block;font-size:22px}.bar i{position:absolute;top:0;right:8px;background:#ef4444;border-radius:9px;padding:0 5px;font-style:normal;font-size:11px}#h2 .bar .ad{background:#a16207}#h2 .bar .vp{background:#7e22ce}
.misi{position:absolute;left:8px;top:calc(84px + env(safe-area-inset-top));width:220px;text-align:left;padding:8px 10px;font-size:12px}.misi b{color:#fde047;font-size:14px}.misi div{margin-top:5px}
.kiri{position:absolute;left:8px;top:calc(176px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:6px}.kiri button{padding:6px 10px;font-size:12px;text-align:left}
.peta{position:absolute;right:10px;top:calc(78px + env(safe-area-inset-top));width:112px;height:112px;border-radius:50%;border:4px solid #0f5960;pointer-events:auto;box-shadow:0 4px 12px #0008}
.adm{position:absolute;right:130px;top:calc(78px + env(safe-area-inset-top));width:210px;padding:8px;display:none;grid-template-columns:repeat(3,1fr);gap:5px}.adm span{grid-column:1/-1;color:#fde047;font-size:12px}#h2 .adm button{font-size:10px;padding:7px 2px;border-radius:10px;box-shadow:none}
.bawah{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom));width:min(42vw,330px);padding:10px;font-size:12px}
body.h2on #hud .hud-left,body.h2on #missionBar,body.h2on #adminHudBtn,body.h2on #sholatBtn,body.h2on #jualanBtn,body.h2on #globalChatBtn{opacity:0!important;pointer-events:none!important}
body.h2on #hud .topbtns{display:none!important}body.h2on.h2menu #hud .topbtns{display:grid!important;grid-template-columns:repeat(4,58px);gap:6px;position:fixed!important;right:8px;top:74px;padding:8px;background:#0b3542f2;border-radius:16px;pointer-events:auto;z-index:60}
body.h2on #joystick{border:4px solid #2dd4bf!important;background:radial-gradient(#0f766e55,#0b354299)!important;box-shadow:0 0 16px #2dd4bf88}body.h2on #stick{background:radial-gradient(#fff,#cbd5e1)!important}
body.h2on #btnInteract,body.h2on #btnFlashlight,body.h2on #btnMabar,body.h2on #btnRun{position:fixed!important;margin:0!important;left:auto!important;top:auto!important;border:2px solid #2dd4bf!important;background:linear-gradient(#0f766e,#064e3b)!important;color:#fff!important}
body.h2on #btnInteract{right:12px!important;bottom:14px!important;width:96px!important;height:96px!important;border-radius:50%!important;border:4px solid #facc15!important;background:radial-gradient(#854d0e,#422006)!important;box-shadow:0 0 20px #facc15aa!important}
body.h2on #btnFlashlight{right:16px!important;bottom:122px!important;width:66px!important;height:60px!important;border-radius:16px!important}body.h2on #btnMabar{right:16px!important;bottom:190px!important;width:66px!important;height:60px!important;border-radius:16px!important}
body.h2on #btnRun{left:12px!important;right:auto!important;bottom:178px!important;width:64px!important;height:64px!important;border-radius:50%!important}
body.h2menu #h2 .peta,body.h2menu #h2 .adm,body.h2menu #h2 .misi{visibility:hidden}
@media(max-width:700px){.bar{left:8px;justify-content:space-between;top:calc(80px + env(safe-area-inset-top))}#h2 .bar button{width:auto;flex:1;height:44px;font-size:9px}.bar button b{font-size:18px}.misi{top:calc(138px + env(safe-area-inset-top));width:170px}.kiri{top:calc(228px + env(safe-area-inset-top))}.peta{top:calc(138px + env(safe-area-inset-top));width:96px;height:96px}.adm{right:8px;top:calc(242px + env(safe-area-inset-top))}.bawah{bottom:calc(250px + env(safe-area-inset-bottom));width:60vw}body.h2on.h2menu #hud .topbtns{top:138px}}
@media(max-height:480px){.kiri{left:240px;top:calc(8px + 76px)}#h2 .kiri button{font-size:10px}}`,document.head);
const H=el('div','','',document.body);H.id='h2';
const pf=el('div','pf','',H),ft=el('button','ft','',pf);ft.innerHTML='<img alt="" hidden><span>M</span>';ft.onclick=()=>G.openProfile();
const kd=el('div','kartu','',pf),nm=el('div','','',kd),ug=el('div','','',kd),uang=el('span','','',ug),plus=el('button','plus','+',ug);plus.title='Cari uang lewat misi';plus.onclick=()=>G.openTasks();
const bar=el('div','bar kartu','',H);
const tb=(ik,t,f,c)=>{const b=el('button',c||'','',bar);el('b','',ik,b);b.append(t);b.onclick=e=>{e.stopPropagation();f();};return b;};
tb('🎮','Mabar',()=>G.openMabar());tb('📖','Buku',()=>G.openBook());
const pes=tb('✉️','Pesan',()=>G.openEmailBox()),jml=el('i','','',pes);
tb('👕','Pakaian',()=>G.openOutfit());tb('⚙️','Atur',()=>G.openSettings());
const bAd=tb('👑','Admin',()=>adm.style.display=adm.style.display==='grid'?'none':'grid','ad'),bVip=tb('💎','VIP',()=>G.openVipLogin(),'vp');
tb('☰','Menu',()=>document.body.classList.toggle('h2menu'));
document.addEventListener('click',e=>{if(!e.target.closest('.topbtns'))document.body.classList.remove('h2menu');else setTimeout(()=>document.body.classList.remove('h2menu'),50);});
const misi=el('button','misi','',H),mj=el('b','','',misi),mt=el('div','','',misi),mp=el('div','','',misi);let kecil=false;
misi.onclick=e=>{if(e.target===mj){kecil=!kecil;segar();}else G.openTasks();};
const kiri=el('div','kiri','',H);[['🚐 Angkot',()=>G.mainAngkot()],['🕌 Jadwal',()=>G.openSholat()],['🛒 Jualan',()=>G.openJualan()]].forEach(([t,f])=>el('button','',t,kiri).onclick=f);
const peta=el('canvas','peta','',H);peta.width=peta.height=160;let skala=30;peta.onclick=()=>skala=skala===30?60:30;
const adm=el('div','adm kartu','',H),judul=el('span','','👑 Fitur Admin & VIP',adm);
let awal=null,tp=0;
const pindah=(x,z,n)=>{G.state.playerObj.position.set(x,0,z);G.showToast('📍 '+n);};
const fitur=(t,f,hanyaAdmin)=>{const b=el('button','',t,adm);b.onclick=()=>{const s=G.state;if(hanyaAdmin?!s.isAdmin:!(s.isAdmin||s.isVip))return;f();};b.dataset.a=hanyaAdmin?1:'';return b;};
fitur('📍 Teleport',()=>{const t=[['Saung sawah',92,42]];(G.state.npcs||[]).forEach(n=>{if(['kepala','kantin','perpustakaan'].includes(n.role)&&n.obj&&n.obj.position.y<1)t.push([n.name,n.obj.position.x,n.obj.position.z+2]);});const[n,x,z]=t[tp++%t.length];pindah(x,z,n);});
fitur('↩️ Reset posisi',()=>awal&&pindah(awal.x,awal.z,'Kembali ke titik awal'));
fitur('🧑‍🏫 Jadi guru',()=>G.vipToggleTeacher());fitur('🏫 Pasang kelas',()=>G.vipPlaceClassAtPlayer());fitur('💬 Developer',()=>G.vipChatDeveloper());
fitur('🛡️ Akun: uang, VIP, ban',()=>G.openAdminLogin(),true);
const bawah=el('button','bawah','',H);
bawah.onclick=()=>{const c=q('#globalChatBtn');if(c&&c.offsetParent)c.click();else try{const u=new SpeechSynthesisUtterance('Selamat datang di Sekolah Al Hijrah');u.lang='id-ID';speechSynthesis.speak(u);}catch(e){}};
function gambarPeta(){
  const s=G.state,c=peta.getContext('2d'),p=s.playerObj.position,k=80/skala,X=x=>80+(x-p.x)*k,Z=z=>80+(z-p.z)*k;
  c.fillStyle='#5f9e4f';c.fillRect(0,0,160,160);c.fillStyle='#e7dcc3';
  (s.collidables||[]).forEach(o=>{if(o.lv!=='u'&&o.position&&Math.abs(o.position.x-p.x)<skala+8&&Math.abs(o.position.z-p.z)<skala+8)c.fillRect(X(o.position.x-(o.w||.5)),Z(o.position.z-(o.d||.5)),(o.w||.5)*2*k,(o.d||.5)*2*k);});
  (s.npcs||[]).forEach(n=>{if(!n.obj)return;const kep=n.role==='kepala';let x=X(n.obj.position.x),y=Z(n.obj.position.z);if(kep){const dx=x-80,dy=y-80,r=Math.hypot(dx,dy);if(r>62){x=80+dx/r*62;y=80+dy/r*62;}}c.fillStyle=kep?'#facc15':'#fff';c.beginPath();c.arc(x,y,kep?10:3,0,7);c.fill();if(kep){c.fillStyle='#000';c.font='bold 14px sans-serif';c.textAlign='center';c.fillText('!',x,y+5);}});
  c.save();c.translate(80,80);c.rotate(Math.PI-s.playerObj.rotation.y);c.fillStyle='#2563eb';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(0,-13);c.lineTo(9,10);c.lineTo(0,5);c.lineTo(-9,10);c.closePath();c.stroke();c.fill();c.restore();
  c.fillStyle='#fff';c.font='bold 16px sans-serif';c.textAlign='center';c.fillText('N',80,18);
}
function segar(){
  const s=G.state,hud=q('#hud'),angkot=['#akl','#akw'].some(i=>q(i)&&q(i).style.display&&q(i).style.display!=='none');
  const tampil=!!(s.playerObj&&!s.introActive&&!angkot&&hud&&hud.offsetParent!==null||s.playerObj&&!s.introActive&&!angkot&&hud&&getComputedStyle(hud).display!=='none');
  H.style.display=tampil?'block':'none';document.body.classList.toggle('h2on',tampil);if(!tampil)return;
  H.style.zIndex=(+getComputedStyle(hud).zIndex||20)+1;if(!awal)awal={x:s.playerObj.position.x,z:s.playerObj.position.z};
  G._setPhoto(ft,s.photo,s.nickname);
  const total=Object.values(s.progress||{}).reduce((a,v)=>a+(+v||0),0),vip=s.isAdmin||s.isVip;
  nm.textContent=s.nickname||'Murid';el('span','lv','Lv. '+String(1+(total/5|0)).padStart(2,'0'),nm);if(s.isAdmin)el('span','lv','👑 ADMIN',nm);else if(s.isVip)el('span','lv','💎 VIP',nm);
  uang.textContent='🪙 Rp'+(s.money||0).toLocaleString('id-ID');
  bAd.style.display=s.isAdmin?'':'none';bVip.style.display=vip?'':'none';if(!vip)adm.style.display='none';[...adm.querySelectorAll('button')].forEach(b=>b.style.display=b.dataset.a&&!s.isAdmin?'none':'');
  const n=(q('#notifCount')||{}).textContent;jml.textContent=n;jml.style.display=+n?'':'none';
  const list=G._daftarQuest(),i=list.findIndex((_,i)=>!s.tasks['q_klaim_'+i]),m=(q('#missionText')||{}).textContent;
  mj.textContent='📋 Misi Utama '+(kecil?'▸':'▾');mt.style.display=mp.style.display=kecil?'none':'';
  mt.textContent='🔶 '+(m||(i<0?'Semua quest selesai':list[i].n));
  mp.textContent=i<0?'':'📍 '+list[i].n+'  '+list[i].t.filter(x=>x[1]>=x[2]).length+' / '+list[i].t.length;
  const chat=q('#globalChatBtn');bawah.textContent=chat&&chat.offsetParent?'💬 Tekan di sini untuk chat...':'❗ Halo! Selamat datang di Sekolah Al Hijrah 🔊';
  gambarPeta();
}
setInterval(segar,250);
})();
