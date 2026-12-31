
(function(){
if(typeof Game==='undefined'||!window.THREE)return;
const $=id=>document.getElementById(id);
const PERAN={kepala:['🏫','Kepala Sekolah','Pak Sendy Maulana'],
  k1:['📘','Guru Kelas 1','Ustaz Ahmad'],k2:['📗','Guru Kelas 2','Ustazah Fatimah'],k3:['📙','Guru Kelas 3','Pak Regi'],
  k4:['📕','Guru Kelas 4','Bu Nurul'],k5:['📒','Guru Kelas 5','Pak Hendra'],k6:['📓','Guru Kelas 6','Ustazah Aminah'],
  guru:['🧑‍🏫','Guru','Bu Aisyah'],asrama:['🗝️','Pengurus Asrama',null],kantin:['🍱','Penjaga Kantin','Pak Rahmat']};
const tombol=$('btnStartMabar');
if(tombol){const l=document.createElement('label');l.id='peranOpsi';l.innerHTML='<input type="checkbox" id="peranCek"><span>Peran Game (opsional): peran tiap pemain diacak saat mulai. Diatur oleh pembuat room.</span>';tombol.before(l);}
const acak=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const mulai=Game.startMabarSession;
Game.startMabarSession=async function(){
  const s=this.state,kode=s.currentRoomCode;
  if(s.isHost&&kode){
    try{
      let map=null;
      if($('peranCek')&&$('peranCek').checked){
        const ids=Object.keys((await mabarDB.ref('rooms/'+kode+'/players').once('value')).val()||{}),kunci=acak(Object.keys(PERAN));
        map={};ids.forEach((id,i)=>map[id]=kunci[i%kunci.length]);
      }
      await mabarDB.ref('rooms/'+kode+'/peran').set(map);
    }catch(e){this.showToast('Peran Game gagal dibuat, mabar berjalan tanpa peran');}
  }
  return mulai.apply(this,arguments);
};
let ref=null,kode=null,data=null,pakai=false,disimpan=[],putar=0,solo=null;
function pulihkan(){
  const s=Game.state;
  disimpan.forEach(n=>{s.scene.add(n.obj);s.npcs.push(n);});disimpan=[];pakai=false;clearInterval(putar);
  $('peranLayar').style.display=$('peranLencana').style.display='none';
}
function terapkan(){
  const s=Game.state,saya=data[s.anonymousUserId];pakai=true;
  const nama=Object.values(data).map(k=>PERAN[k]&&PERAN[k][2]).filter(Boolean);
  const milik=saya&&s.npcs.find(n=>n.name===PERAN[saya][2]);
  if(milik&&s.playerObj)s.playerObj.position.set(milik.x,milik.y||0,milik.z+1.2);
  disimpan=s.npcs.filter(n=>nama.includes(n.name));
  disimpan.forEach(n=>s.scene.remove(n.obj));
  s.npcs=s.npcs.filter(n=>!nama.includes(n.name));
  if(!saya)return;
  const kartu=$('peranKartu'),ok=$('peranOk'),tampil=k=>{kartu.querySelector('i').textContent=PERAN[k][0];kartu.querySelector('b').textContent=PERAN[k][1];};
  $('peranLayar').style.display='flex';ok.style.visibility='hidden';kartu.classList.remove('jadi');$('peranDaftar').textContent='';
  let n=0;const semua=Object.keys(PERAN);
  putar=setInterval(()=>{
    tampil(semua[n++%semua.length]);
    if(n<28)return;
    clearInterval(putar);tampil(saya);kartu.classList.add('jadi');ok.style.visibility='visible';
    Object.entries(data).forEach(([id,k])=>{const d=document.createElement('div'),p=s.mabarPlayers[id];
      d.textContent=PERAN[k][0]+' '+(id===s.anonymousUserId?s.nickname:(p&&p.nickname)||'Pemain')+': '+PERAN[k][1];$('peranDaftar').appendChild(d);});
    const b=$('peranLencana');b.textContent=PERAN[saya][0]+' '+PERAN[saya][1];b.style.display='block';b.style.pointerEvents=solo?'auto':'none';
  },90);
}
$('peranOk').onclick=()=>$('peranLayar').style.display='none';
setInterval(()=>{
  const s=Game.state;if(!s.scene)return;
  const k=s.currentRoomCode||null;
  if(k!==kode){
    if(ref)ref.off();ref=null;data=null;kode=k;pulihkan();
    if(k&&typeof mabarDB!=='undefined'&&mabarDB){ref=mabarDB.ref('rooms/'+k+'/peran');if(k!=='PUBLIC_GLOBAL'){solo=null;}ref.on('value',v=>{data=v.val();if(!data&&pakai)pulihkan();});}
  }
  if(solo&&(!k||k==='PUBLIC_GLOBAL')){data={[s.anonymousUserId]:solo};}
  else if(!s.mabarActive){if(pakai)pulihkan();return;}
  if(data&&!pakai&&s.playerObj&&!s.introActive&&s.npcs.length)terapkan();
},700);

const pilih=document.createElement('div');pilih.id='cobaPeran';
pilih.innerHTML='<h2>Coba Peran Game</h2><p>Pilih peranmu, lalu masuk sendiri atau main dengan public.</p><div></div>';
document.body.appendChild(pilih);
const kisi=pilih.lastChild;
let terpilih='acak';
const tombolPeran={};
[['acak',['🎲','Acak peran']],...Object.entries(PERAN)].forEach(([k,p])=>{
  const b=document.createElement('button');b.type='button';b.textContent=p[0]+' '+p[1];
  b.onclick=()=>{terpilih=k;tandai();};
  tombolPeran[k]=b;kisi.appendChild(b);
});
const tandai=()=>Object.entries(tombolPeran).forEach(([k,b])=>{b.style.background=k===terpilih?'#ffb03a':'#fff3dc';b.setAttribute('aria-pressed',k===terpilih);});
tandai();
const aksi=document.createElement('div');aksi.style.marginTop='16px';pilih.appendChild(aksi);
let sibuk=false;
async function masuk(publik){
  if(sibuk)return;
  const st=Game.state,room=st.currentRoomCode;
  if(room&&room!=='PUBLIC_GLOBAL'){Game.showToast('Keluar dari room mabar dulu untuk mencoba peran');return;}
  sibuk=true;pilih.style.display='none';
  pulihkan();solo=null;data=null;
  const peran=terpilih==='acak'?acak(Object.keys(PERAN))[0]:terpilih,menu=$('startMenu');
  try{
    if(publik&&!room){await Game.joinPublicServer();if(st.currentRoomCode!=='PUBLIC_GLOBAL')return;}
    else if(!st.scene)await Game.startNew();
    if(menu)menu.classList.add('hidden');
    solo=peran;
  }catch(e){Game.showToast('Gagal masuk game, coba lagi');}
  finally{sibuk=false;}
}
[['▶️ Masuk Game',()=>masuk(false)],['🌐 Main dengan Public',()=>masuk(true)],['↩️ Kembali',()=>pilih.style.display='none']].forEach(([t,fn])=>{
  const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;
  if(t[0]!=='↩')b.style.cssText='background:#19b5a5;color:#fff;font-size:18px';
  aksi.appendChild(b);
});
const buka=()=>pilih.style.display='block';
const utama=$('mainBtns');
if(utama){const b=document.createElement('button');b.className='sbtn gold';b.type='button';b.style.order='0';b.textContent='🎭 COBA PERAN GAME';b.onclick=buka;utama.prepend(b);}
$('peranLencana').onclick=()=>{const r=Game.state.currentRoomCode;if(solo&&(!r||r==='PUBLIC_GLOBAL'))buka();};
function hiasSepeda(){
  (Game.state.bikes||[]).forEach((b,i)=>{
    const t=b.root.children[0];if(!t||t.userData.hias)return;t.userData.hias=1;
    const warna=[0x0f9d8a,0xe8633a,0x8a2f6b][i%3],cat=new THREE.MeshPhongMaterial({color:warna,shininess:110,specular:0xffffff});
    t.traverse(o=>{if(o.material&&o.material.color&&[0x1b1b1d,0x5a1414,0x1f7a9a].includes(o.material.color.getHex()))o.material=cat;});
    const put=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:c,shininess:80,side:THREE.DoubleSide}));m.position.set(x,y,z);m.castShadow=true;t.add(m);return m;};
    const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ball=r=>new THREE.SphereGeometry(r,12,10);
    put(new THREE.CylinderGeometry(.2,.15,.22,12,1,true),0xc98b4a,0,.98,.68);
    put(new THREE.TorusGeometry(.2,.018,6,20),0x7a4a24,0,1.09,.68).rotation.x=Math.PI/2;
    [0xffd54f,0xff8fb1,0xfff8e1].forEach((c,k)=>put(ball(.065),c,(k-1)*.1,1.09,.68));
    put(ball(.07),0xfff2b0,0,.87,.54).material.emissive.setHex(0xffc94d);
    put(ball(.045),0xf4c567,.17,1.13,.39);
    [-1,1].forEach(d=>{for(let k=0;k<3;k++)put(B(.012,.2,.012),[0xffd54f,0x19b5a5,0xff8a3d][k],d*(.29+k*.015),1,.39-k*.015);});
    put(B(.24,.07,.34),warna,0,.91,-.62);
    put(B(.015,.8,.015),0xdddddd,0,1.28,-.82);
    put(B(.012,.2,.32),0x1f8a50,0,1.57,-.98);
    put(new THREE.TorusGeometry(.05,.013,6,16,4.4),0xffffff,.012,1.57,-.98).rotation.set(0,Math.PI/2,.9);
  });
}

/* ===== PC KEPALA SEKOLAH ===== */
const css=document.createElement('style');
css.textContent='#pcBtn{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:900;display:none;padding:12px 18px;border:2px solid #fde68a;border-radius:12px;background:#1e3a8a;color:#fff;font-weight:700}#pcLayar{position:fixed;inset:0;z-index:100000;display:none;background:#020617cc;padding:12px;box-sizing:border-box}#pcJendela{max-width:620px;height:100%;margin:auto;display:flex;flex-direction:column;background:#f8fafc;color:#0f172a;border:8px solid #111827;border-radius:16px;overflow:hidden}#pcJendela header{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#1e3a8a;color:#fff}#pcJendela nav{display:flex;background:#dbeafe}#pcJendela nav button{flex:1;border:0;background:none;padding:10px 4px;color:#1e3a8a;font-weight:700}#pcJendela nav button.on{background:#f8fafc;border-top:3px solid #f59e0b}#pcIsi{flex:1;overflow:auto;padding:14px}#pcIsi select,#pcIsi textarea{width:100%;box-sizing:border-box;margin-bottom:8px;padding:10px;border:1px solid #94a3b8;border-radius:8px;font:inherit;color:#0f172a;background:#fff}#pcIsi button,#pcJendela header button{border:0;border-radius:8px;padding:10px 14px;background:#1d4ed8;color:#fff;font-weight:700}#pcIsi p{background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:10px;margin:8px 0;white-space:pre-line}';
document.head.appendChild(css);
const el=(t,teks,induk)=>{const e=document.createElement(t);if(teks)e.textContent=teks;if(induk)induk.appendChild(e);return e;};
const pcBtn=el('button','🖥️ Buka PC Kepala Sekolah',document.body);pcBtn.id='pcBtn';
const layar=el('div','',document.body);layar.id='pcLayar';
const jendela=el('div','',layar);jendela.id='pcJendela';
const kop=el('header','',jendela);el('b','🏫 Ruang Kendali Kepala Sekolah',kop);el('button','Tutup',kop).onclick=()=>layar.style.display='none';
const nav=el('nav','',jendela),isi=el('div','',jendela);isi.id='pcIsi';
const GURU=['k1','k2','k3','k4','k5','k6','guru','asrama','kantin'];
const namaGuru=k=>k==='semua'?'Seluruh guru':PERAN[k][1]+(PERAN[k][2]?' ('+PERAN[k][2]+')':'');
const arsip=()=>{const t=Game.state.tasks,a=t.kepsek||(t.kepsek={});a.tugas=a.tugas||[];a.rapat=a.rapat||[];a.info=a.info||[];return a;};
const peranku=()=>(data&&data[Game.state.anonymousUserId])||null;
const room=()=>{const r=Game.state.currentRoomCode;return r&&r!=='PUBLIC_GLOBAL'&&typeof mabarDB!=='undefined'&&mabarDB?r:null;};
function kirim(pesan){const r=room();if(r)mabarDB.ref('rooms/'+r+'/kepsek').push({...pesan,ts:Date.now(),dari:Game.state.anonymousUserId}).catch(()=>Game.showToast('Pesan gagal terkirim ke pemain lain'));}
function simpan(daftar,item){daftar.unshift(item);daftar.splice(20);Game.saveLocal();}
function form(label,opsi,petunjuk,tombol,aksi){
  el('h3',label,isi);let pilihan=null;
  if(opsi){pilihan=el('select','',isi);opsi.forEach(([v,t])=>{el('option',t,pilihan).value=v;});}
  const teks=el('textarea','',isi);teks.rows=3;teks.maxLength=200;teks.placeholder=petunjuk;
  el('button',tombol,isi).onclick=()=>{const v=teks.value.trim();if(!v){Game.showToast('Tulis isinya dulu');return;}aksi(v,pilihan&&pilihan.value);};
}
const TAB={
  '📝 Tugas':()=>{
    form('Beri tugas',[['semua','Seluruh guru'],...GURU.map(k=>[k,namaGuru(k)])],'Contoh: Susun soal ulangan, kumpulkan Kamis','Kirim tugas',(v,ke)=>{
      const t={id:Date.now(),ke,teks:v,status:'Dikerjakan',ts:Date.now()};simpan(arsip().tugas,t);kirim({jenis:'tugas',ke,teks:v,id:t.id});Game.showToast('📨 Tugas dikirim');tab('📝 Tugas');
    });
    arsip().tugas.forEach(t=>{if(!room()&&Date.now()-t.ts>45000)t.status='Selesai';el('p',namaGuru(t.ke)+'\n'+t.teks+'\nStatus: '+t.status,isi);});
  },
  '🤝 Rapat':()=>{
    form('Rapat seluruh guru',null,'Agenda rapat','Mulai rapat',v=>{
      simpan(arsip().rapat,{teks:v,waktu:new Date().toLocaleString('id-ID')});kirim({jenis:'rapat',ke:'semua',teks:v});tab('🤝 Rapat');
      const hadir=el('div','',isi);isi.insertBefore(hadir,isi.children[3]||null);el('h3','Rapat dibuka: '+v,hadir);
      const usul=['siap menjalankan agenda ini.','mengusulkan jadwal dibahas pekan depan.','akan menyiapkan laporan kelas.','meminta tambahan alat belajar.'];
      if(!room())GURU.forEach((k,i)=>setTimeout(()=>el('p',namaGuru(k)+': Saya '+usul[i%usul.length],hadir),500*(i+1)));
      else el('p','Undangan rapat terkirim ke semua pemain di room.',hadir);
    });
    el('h3','Notulen',isi);arsip().rapat.forEach(r=>el('p',r.waktu+'\n'+r.teks,isi));
  },
  '📢 Pengumuman':()=>{
    form('Pengumuman sekolah',null,'Tulis pengumuman','Umumkan',v=>{simpan(arsip().info,{teks:v});kirim({jenis:'info',ke:'semua',teks:v});Game.showToast('📢 '+v);tab('📢 Pengumuman');});
    arsip().info.forEach(x=>el('p',x.teks,isi));
  },
  '📊 Laporan':()=>{
    const a=arsip();el('h3','Laporan sekolah',isi);
    el('p','Tugas diberikan: '+a.tugas.length+'\nTugas selesai: '+a.tugas.filter(t=>t.status!=='Dikerjakan').length+'\nRapat digelar: '+a.rapat.length+'\nPengumuman: '+a.info.length,isi);
    el('h3','Daftar guru dan staf',isi);GURU.forEach(k=>el('p',namaGuru(k),isi));
  }
};
function tab(n){isi.textContent='';[...nav.children].forEach(b=>b.className=b.textContent===n?'on':'');TAB[n]();}
Object.keys(TAB).forEach(n=>el('button',n,nav).onclick=()=>tab(n));
pcBtn.onclick=()=>{layar.style.display='block';tab('📝 Tugas');};
let pcRef=null,pcRoom=null,sebelum=null;
function terima(snap){
  const m=snap.val(),s=Game.state;if(!m||m.dari===s.anonymousUserId||Date.now()-m.ts>120000)return;
  const aku=peranku();
  if(m.jenis==='selesai'){if(aku!=='kepala')return;const t=arsip().tugas.find(x=>x.id===m.id);if(t){t.status='Selesai oleh '+m.teks;Game.saveLocal();}Game.showToast('✅ '+m.teks+' menyelesaikan tugas');return;}
  if(m.ke!=='semua'&&m.ke!==aku)return;
  if(m.jenis==='tugas'){if(confirm('📝 Tugas dari Kepala Sekolah:\n'+m.teks+'\n\nTekan OK jika sudah selesai dikerjakan.'))kirim({jenis:'selesai',id:m.id,teks:s.nickname||'Guru'});}
  else alert((m.jenis==='rapat'?'🤝 Undangan rapat guru:\n':'📢 Pengumuman:\n')+m.teks);
}
setInterval(()=>{
  const r=room();
  if(r!==pcRoom){if(pcRef)pcRef.off();pcRoom=r;pcRef=r?mabarDB.ref('rooms/'+r+'/kepsek'):null;if(pcRef)pcRef.limitToLast(5).on('child_added',terima);}
  const p=peranku();pcBtn.style.display=p==='kepala'?'block':'none';
  if(p!==sebelum){sebelum=p;if(p==='kepala')Game.showToast('🖥️ PC Kepala Sekolah siap dipakai');else layar.style.display='none';}
},700);
const awal=Game.initWorld;
Game.initWorld=function(){const r=awal.apply(this,arguments);try{hiasSepeda();}catch(e){console.warn('sepeda',e);}return r;};
})();
