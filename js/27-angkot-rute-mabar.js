
(function(){
const G=window.Game,el=(t,x,p)=>{const e=document.createElement(t);if(x)e.textContent=x;if(p)p.appendChild(e);return e;};
const ucap=t=>{try{const u=new SpeechSynthesisUtterance(t);u.lang='id-ID';speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}};
/* ===== angkot 3D dengan pintu geser ===== */
const mat={},KACA=0x9fd8f0;let grad;
const M=c=>{if(mat[c])return mat[c];if(!grad){grad=new THREE.DataTexture(new Uint8Array([120,120,120,190,190,190,255,255,255]),3,1,THREE.RGBFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;}
  return mat[c]=c===KACA?new THREE.MeshPhongMaterial({color:c,transparent:true,opacity:.18,shininess:140,specular:0xffffff,depthWrite:false}):new THREE.MeshToonMaterial({color:c,gradientMap:grad});};
function bulat(w,h,d){const r=Math.min(.22,Math.min(w,h,d)*.4);if(Math.min(w,h,d)<.25)return new THREE.BoxGeometry(w,h,d);
  const g=new THREE.BoxGeometry(w,h,d,6,6,6),p=g.attributes.position,v=new THREE.Vector3(),i=new THREE.Vector3(),t=[w/2-r,h/2-r,d/2-r];
  for(let n=0;n<p.count;n++){v.fromBufferAttribute(p,n);i.set(Math.max(-t[0],Math.min(t[0],v.x)),Math.max(-t[1],Math.min(t[1],v.y)),Math.max(-t[2],Math.min(t[2],v.z)));v.sub(i).normalize().multiplyScalar(r).add(i);p.setXYZ(n,v.x,v.y,v.z);}
  g.computeVertexNormals();return g;}
const kotak=(p,c,w,h,d,x,y,z)=>{const m=new THREE.Mesh(bulat(w,h,d),M(c));m.position.set(x,y,z);m.castShadow=c!==KACA;m.receiveShadow=true;p.add(m);return m;};
const bola=(p,c,r,x,y,z)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),M(c));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m;};
function buatAngkot(){
  const g=new THREE.Group(),B=(...a)=>kotak(g,...a),biru=0x1565c0,tua=0x0d47a1,kaca=0x9fd8f0;
  B(0x263238,2.6,.2,5.6,0,.65,0);
  B(biru,.12,1,5.6,1.3,1.25,0);B(kaca,.08,.9,3.8,1.3,2.25,.6);
  B(biru,.12,1,2.6,-1.3,1.25,-1.5);B(biru,.12,1,.9,-1.3,1.25,2.35);B(kaca,.08,.9,1.7,-1.3,2.25,-1.05);
  [-2.75,-1.9,0,1.9,2.75].forEach(z=>B(tua,.14,1,.14,1.3,2.25,z));[-2.75,-1.9,-.15,1.9,2.75].forEach(z=>B(tua,.14,1,.14,-1.3,2.25,z));
  B(biru,2.74,.22,5.8,0,2.86,0);B(0xffd54f,1.4,.35,.6,0,3.14,-2);
  B(biru,2.6,1,.2,0,1.25,-2.8);const km=new THREE.Mesh(new THREE.BoxGeometry(2.4,.9,.04),new THREE.MeshLambertMaterial({color:kaca,transparent:true,opacity:.26,depthWrite:false}));km.position.set(0,2.25,-2.78);g.add(km);B(biru,2.6,1.9,.12,0,1.7,2.8);B(kaca,2,.7,.06,0,2.2,2.88);
  B(0xffffff,2.66,.14,5.62,0,1.62,0).visible=false;B(0xffffff,.02,.14,5.6,1.37,1.6,0);
  [-.9,.9].forEach(x=>{B(0xfff59d,.5,.3,.08,x,1.2,-3.56);B(0xe53935,.3,.4,.08,x,1.25,2.9);});
  B(0x5d4037,.55,.35,2.6,.85,1.27,.8);B(0x5d4037,.55,.35,1,-.85,1.27,-.7);B(0x5d4037,.55,.35,.8,-.85,1.27,2.3);B(0x5d4037,.6,.4,.6,.6,1,-1.9);
  B(biru,2.6,.75,.7,0,1.05,-3.2);B(0x111111,1.3,.35,.05,0,1.05,-3.57);[-3.65,2.98].forEach(z=>B(0x37474f,2.85,.3,.22,0,.72,z));
  [-1.1,1.1].forEach(x=>B(0x90a4ae,.09,.09,4.4,x,3.3,.4));[-1.6,0,1.6,2.5].forEach(z=>B(0x90a4ae,2.3,.08,.09,0,3.3,z));
  [-1.62,1.62].forEach(x=>{B(0x263238,.14,.55,.28,x,2.2,-2.7);B(0x263238,.3,.06,.06,x*.92,2.2,-2.7);});
  B(0x212121,2.4,.14,.4,0,1.72,-2.55);
  const stir=new THREE.Mesh(new THREE.TorusGeometry(.3,.05,8,24),M(0x111111));stir.position.set(.6,1.93,-2.3);stir.rotation.x=-.5;g.add(stir);
  B(kaca,.06,.9,.75,-1.3,2.25,-2.32);B(kaca,.06,.9,1.35,1.3,2.25,-2.05);B(0xffffff,.02,.6,.07,1.35,2.3,-2.3).rotation.x=.6;
  const roda=[];
  [-1.3,1.3].forEach(x=>[-1.9,1.9].forEach(z=>{const r=new THREE.Group();r.position.set(x,.6,z);g.add(r);const geo=new THREE.CylinderGeometry(.6,.6,.4,18);geo.rotateZ(Math.PI/2);r.add(new THREE.Mesh(geo,M(0x111111)));kotak(r,0xcfd8dc,.44,.6,.14,0,0,0);roda.push(r);}));
  const pintu=new THREE.Group();g.add(pintu);pintu.position.set(-1.42,0,.85);
  kotak(pintu,biru,.1,1.05,1.55,0,1.25,0);kotak(pintu,kaca,.08,.85,1.35,0,2.23,0);kotak(pintu,tua,.12,.12,1.55,0,2.72,0);kotak(pintu,0xffffff,.14,.08,.3,0,1.6,-.5);
  g.userData={pintu,roda,stir,buka:0};g.scale.set(1.2,1.35,1.2);return g;
}
function geserPintu(g,mau,dt){const u=g.userData;u.buka+=Math.max(-dt*2,Math.min(dt*2,(mau?1:0)-u.buka));u.pintu.position.z=.85+u.buka*1.6;u.pintu.position.x=-1.42-Math.min(1,u.buka*5)*.1;}
let parkir=null;
const KURSI=[[.85,-.25,-1],[.85,.4,-1],[.85,1.05,-1],[.85,1.7,-1],[-.85,-.95,1],[-.85,-.4,1],[-.85,2.3,1]];
const pose=(c,kaki,tangan)=>{const u=c.userData;[u.legL,u.legR].forEach(l=>l&&(l.rotation.x=kaki));[u.armL,u.armR].forEach(a=>a&&(a.rotation.x=tangan));};
function dudukkan(g,c,i){const k=KURSI[i],s=c.userData.skala||(c.userData.skala=c.scale.clone());g.add(c);c.position.set(k[0],.555,k[1]);c.rotation.set(0,k[2]*Math.PI/2,0);c.scale.set(s.x*.71,s.y*.63,s.z*.71);pose(c,-1.5,-.6);c.visible=true;}
function berdiri(c,induk){if(c.userData.skala)c.scale.copy(c.userData.skala);induk.add(c);pose(c,0,0);}
G._buildModernCar=G._buildModernBus=function(){
  const group=new THREE.Group(),a=buatAngkot();a.scale.x=-1.2;a.rotation.y=-Math.PI/2;group.add(a);
  [['female','kerudung_biru','seragam',1],['male','peci_hitam','koko',2],['female','kerudung_hijau','jubah_hijau',5]].forEach(([gender,hat,o,i])=>dudukkan(a,this.createCharacter(Object.assign({gender,hat,age:'remaja',acc:'tas'},this._outfitToOpts(o))),i));
  const wheels=a.userData.roda.map(r=>({rotation:{get z(){return r.rotation.x;},set z(v){r.rotation.x=v;}}}));
  const doorPivot={rotation:{set y(v){const p=Math.min(1,Math.abs(v)/(Math.PI*.48));a.userData.pintu.position.z=.85+p*1.6;a.userData.pintu.position.x=-1.42-Math.min(1,p*5)*.1;}}};
  return{group,wheels,doorPivot};
};
G._angkot=function(x,z){parkir=buatAngkot();parkir.scale.set(1.3,1.5,1.3);parkir.position.set(x,0,z);parkir.rotation.y=-Math.PI/2;this.state.scene.add(parkir);this.state.collidables.push({position:{x,z},w:4.3,d:1.9});};
/* ===== Angkot Simulator 3D ===== */
const css=el('style',`#akl{position:fixed;inset:0;z-index:100000;display:none;color:#fff;touch-action:none;user-select:none;font-weight:700}#akl canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}#akl button,#naik{border:3px solid #fff;border-radius:18px;background:#2563eb;color:#fff;font-weight:800;box-shadow:0 4px 0 #0f2b6b}#akl button:active{transform:translateY(3px);box-shadow:0 1px 0 #0f2b6b}#akl .ai{position:absolute;top:calc(8px + env(safe-area-inset-top));left:8px;right:8px;padding:9px;border-radius:16px;background:#0f172acc;text-align:center;font-size:13px}#akl .tw{position:absolute;top:calc(62px + env(safe-area-inset-top));left:12px;right:90px;display:flex;flex-direction:column;gap:6px;pointer-events:none}#akl .tw div{background:#fff;color:#0f172a;border-left:8px solid #f59e0b;border-radius:14px;padding:10px 12px;box-shadow:0 4px 12px #0005}#akl .at{position:absolute;right:8px;top:calc(62px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:9px}#akl .at button{width:68px;height:54px;font-size:11px;padding:2px}#akl .st{position:absolute;left:10px;bottom:calc(12px + env(safe-area-inset-bottom));width:min(42vw,170px);aspect-ratio:1;touch-action:none;filter:drop-shadow(0 6px 4px #0007)}#akl .pd{position:absolute;right:10px;bottom:calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:9px;width:min(34vw,130px)}#akl .pd button{padding:14px 4px}#akl .pd button:nth-child(1){background:#16a34a}#akl .pd button:nth-child(2){background:#dc2626}#akl .pd button:nth-child(3){background:#d97706}#naik{position:fixed;right:12px;bottom:210px;z-index:900;display:none;padding:14px}`,document.head);
const L=el('div','',document.body);L.id='akl';
const cv=el('canvas','',L),info=el('div','',L),tumpuk=el('div','',L);info.className='ai';tumpuk.className='tw';
const tekan={};let S,R,scene,cam,mobilku,hias=[],garis=[],orang=[],tanah,lalu=0,raf=0,setir=0,pegang=null,dalam=false,akhir='';
const dompet=()=>G.state.tasks.dompet||0;
function kabar(p,t=2.5){if(p===akhir)return;akhir=p;const d=el('div',p,tumpuk);while(tumpuk.children.length>3)tumpuk.firstChild.remove();setTimeout(()=>{d.remove();if(akhir===p)akhir='';},t*1000);}
function pindah(){const v=dompet();if(!v){kabar('👛 Dompet angkot masih kosong');return;}G.state.money=(G.state.money||0)+v;G.state.tasks.dompet=0;G.updateHUD();G.saveLocal();kabar('💱 '+rp(v)+' masuk ke uang School Simulator',4);}
let suara;
function klakson(){if(ikut())perintah('klakson');try{suara=suara||new AudioContext();const o=suara.createOscillator(),g=suara.createGain();o.type='square';o.frequency.value=392;g.gain.value=.08;o.connect(g);g.connect(suara.destination);o.start();o.stop(suara.currentTime+.3);}catch(e){}
  S.mobil.forEach(m=>{const j=m.d-S.d;if(j>0&&j<35&&Math.abs(m.x-S.x)<2.5){m.x=-m.x;kabar('📯 Kendaraan di depan menepi');}});}
const pintuKlik=()=>{if(ikut()){if(peran==='kernet')perintah('pintu');else kabar('Pintu diatur sopir/kernet');return;}S.pintu=!S.pintu;kabar(S.pintu?'🚪 Pintu dibuka':'🚪 Pintu ditutup',1.5);};
const roda=el('div','',L);roda.className='st';roda.setAttribute('aria-label','Stir, tengah untuk klakson');
roda.innerHTML='<svg viewBox="0 0 100 100" width="100%" height="100%"><g fill="none"><circle cx="50" cy="50" r="42" stroke="#1f2937" stroke-width="14"/><circle cx="50" cy="50" r="48" stroke="#fff" stroke-width="2.5"/><circle cx="50" cy="50" r="35.5" stroke="#64748b" stroke-width="2"/><path d="M12 50H88M50 50V88" stroke="#cbd5e1" stroke-width="10"/></g><circle cx="50" cy="50" r="17" fill="#facc15" stroke="#fff" stroke-width="3"/><text x="50" y="56" text-anchor="middle" font-size="17">📯</text><rect x="46" y="2" width="8" height="12" rx="3" fill="#ef4444"/></svg>';
const rel=e=>{const r=roda.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return[Math.atan2(y,x),Math.hypot(x,y)/r.width];};
roda.onpointerdown=e=>{const[a,j]=rel(e);if(j<.19){klakson();return;}roda.setPointerCapture(e.pointerId);pegang=a;};
roda.onpointermove=e=>{if(pegang===null)return;const a=rel(e)[0],d=Math.atan2(Math.sin(a-pegang),Math.cos(a-pegang));pegang=a;setir=Math.max(-1,Math.min(1,setir+d/1.9));};
roda.onpointerup=roda.onpointercancel=()=>pegang=null;
const tombol=(induk,t,k,klik)=>{const b=el('button',t,induk);if(klik)b.onclick=klik;else{b.onpointerdown=()=>tekan[k]=1;b.onpointerup=b.onpointerleave=b.onpointercancel=()=>tekan[k]=0;}};
const pedal=el('div','',L);pedal.className='pd';tombol(pedal,'▲ MAJU','gas');tombol(pedal,'■ REM','rem');tombol(pedal,'▼ MUNDUR','mundur');
const atas=el('div','',L);atas.className='at';
let cy=-.6,cp=.38,cj=16,fy=0,fp=-.17;const resetKamera=()=>{cy=-.6;cp=.38;cj=16;fy=0;fp=-.17;};
tombol(atas,'📷 Kamera','',()=>{dalam=(dalam+1)%3;kabar(['📷 Third person','📷 First person (sopir)','📷 Kabin: lihat penumpang'][dalam],2);});
tombol(atas,'🚪 Pintu','',pintuKlik);tombol(atas,'💱 Pindah uang','',pindah);
tombol(atas,'✕ Keluar','',()=>{keluarRoom();L.style.display='none';G.saveLocal();});
const jari=new Map(),jepit=()=>{const[a,b]=[...jari.values()];return Math.hypot(a[0]-b[0],a[1]-b[1]);},zoom=n=>cj=Math.max(8,Math.min(30,n));
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);jari.set(e.pointerId,[e.clientX,e.clientY]);};
cv.onpointermove=e=>{const o=jari.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1],awal=jari.size===2?jepit():0;jari.set(e.pointerId,[e.clientX,e.clientY]);
  if(jari.size===2)zoom(cj*awal/(jepit()||1));else if(dalam){fy+=dx*.006;fp=Math.max(-.7,Math.min(.5,fp+dy*.004));}else{cy-=dx*.008;cp=Math.max(.06,Math.min(1.4,cp+dy*.005));}};
cv.onpointerup=cv.onpointercancel=e=>jari.delete(e.pointerId);
cv.ondblclick=resetKamera;cv.onwheel=e=>{e.preventDefault();zoom(cj+e.deltaY*.02);};
const peta={ArrowLeft:'kiri',a:'kiri',ArrowRight:'kanan',d:'kanan',ArrowUp:'gas',w:'gas',ArrowDown:'mundur',s:'mundur'};
['keydown','keyup'].forEach(ev=>window.addEventListener(ev,e=>{if(L.style.display!=='block')return;e.stopPropagation();e.preventDefault();const turun=ev==='keydown',satu=turun&&!e.repeat;
  if(e.key===' '){if(satu)pintuKlik();return;}if(e.key==='c'){if(satu)dalam=(dalam+1)%3;return;}if(e.key==='h'){if(satu)klakson();return;}const k=peta[e.key];if(k)tekan[k]=turun?1:0;},true));
const ZONA=[['Kota',0x87c9ff,0x9e9e9e],['Pinggiran',0xa8dcff,0x8d9e6a],['Kampung',0xbfe6ff,0x6aa84f],['Sawah',0xd4f0ff,0xb5c94c]];
const rp=n=>'Rp'+n.toLocaleString('id-ID');
function pemandangan(i){
  const g=new THREE.Group(),v=ZONA.map(()=>{const a=new THREE.Group();g.add(a);return a;});
  const t=4+i%4*2;kotak(v[0],[0xb0bec5,0xffab91,0x90caf9,0xfff59d][i%4],4,t,4,0,t/2,0);for(let y=1.2;y<t;y+=1.5)kotak(v[0],0x37474f,4.05,.7,3,0,y,0);
  const rumah=(a,c)=>{kotak(a,c,3.4,2.2,3.4,0,1.1,0);const atap=new THREE.Mesh(new THREE.ConeGeometry(2.9,1.6,4),M(0xb5472e));atap.position.y=3;atap.rotation.y=Math.PI/4;a.add(atap);};
  rumah(v[1],[0xfff3e0,0xc8e6c9][i%2]);
  if(i%2)rumah(v[2],0xd7b98e);else{kotak(v[2],0x795548,.45,4,.45,0,2,0);[0,.8,1.6,2.4].forEach(r=>{const d=kotak(v[2],0x2e7d32,4,.12,.8,0,4.1,0);d.rotation.y=r;});}
  kotak(v[3],0x7cb342,7,.15,9,0,.08,0);for(let a=-3;a<=3;a+=1.2)for(let b=-4;b<=4;b+=1.3)kotak(v[3],0xd4c24a,.15,.6,.15,a,.4,b);
  [[0,0],[1,0],[2,0]].forEach(([k],n)=>{const x=i%2?-4:4;kotak(v[n],0x8d5a2b,.4,1.6,.4,x,.8,4);bola(v[n],0x43a047,1.3,x,2.4,4);bola(v[n],0x66bb6a,.85,x+.6,3.2,4.3);});
  g.userData.v=v;return g;
}
function kendaraan(motor){const g=new THREE.Group(),c=[0xe53935,0xfafafa,0x43a047,0xfbc02d][Math.random()*4|0];
  kotak(g,c,motor?.5:2,motor?.6:.8,motor?1.8:3.8,0,.9,0);if(!motor)kotak(g,0x90caf9,1.8,.7,2,0,1.6,.2);else{kotak(g,0x37474f,.55,.9,.4,0,1.6,.1);kotak(g,0xffcc80,.4,.4,.4,0,2.3,.1);}
  (motor?[0]:[-1,1]).forEach(x=>[-1,1].forEach(z=>kotak(g,0x111111,.25,.7,.7,x,.35,z*(motor?.8:1.3))));return g;}
function siapkan(){
  if(R)return;
  R=new THREE.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(1.5,devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(60,1,.1,300);
  scene.add(new THREE.HemisphereLight(0xffffff,0x556655,.9));const m=new THREE.DirectionalLight(0xffffff,.6);m.position.set(-12,22,10);m.castShadow=true;m.shadow.mapSize.set(1024,1024);Object.assign(m.shadow.camera,{left:-28,right:28,top:28,bottom:-28});scene.add(m);
  scene.fog=new THREE.Fog(0xbfe6ff,70,190);bola(scene,0xffe566,6,45,50,-150);
  for(let i=0;i<9;i++){const x=(i-4)*34,y=30+i%3*6;[[0,4],[4,3],[-4,2.6]].forEach(([a,r])=>bola(scene,0xffffff,r,x+a,y,-140).castShadow=false);bola(scene,i%2?0x5ea86a:0x4c9560,22,x,-8,-165).castShadow=false;}
  tanah=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshLambertMaterial());tanah.receiveShadow=true;tanah.rotation.x=-Math.PI/2;tanah.position.y=-.05;scene.add(tanah);
  kotak(scene,0x424242,9,.06,400,0,0,0);[-5.6,5.6].forEach(x=>kotak(scene,0xbdbdbd,2.2,.16,400,x,.04,0));
  for(let i=0;i<20;i++)garis.push(kotak(scene,0xffffff,.2,.02,3,0,.05,0));
  for(let i=0;i<22;i++){const h=pemandangan(i);h.userData.d=(i>>1)*16;h.position.x=i%2?14:-14;scene.add(h);hias.push(h);}
  mobilku=buatAngkot();scene.add(mobilku);
  [['male','peci_hitam','koko'],['female','kerudung_biru','seragam'],['male','caping','seragam_coklat'],['female','kerudung_hijau','jubah_hijau'],['male','peci_putih','seragam'],['female','kerudung_ungu','jubah_biru'],['male','peci_hitam','seragam_olahraga'],['female','kerudung_hijau','seragam'],['male','peci_putih','koko'],['female','kerudung_biru','jubah_biru']]
  .forEach(([gender,hat,o])=>{const c=G.createCharacter(Object.assign({gender,hat,age:'remaja',acc:'none'},G._outfitToOpts(o)));c.visible=false;scene.add(c);orang.push({c,st:'bebas'});});
}
function mulai(){
  if(!window.THREE){G.showToast('Mesin 3D belum siap');return;}
  L.style.display='block';tumpuk.textContent='';akhir='';resetKamera();siapkan();orang.forEach(o=>{berdiri(o.c,scene);o.st='bebas';o.c.visible=false;});(S&&S.mobil||[]).forEach(m=>scene.remove(m.g));hias.forEach((h,i)=>{h.userData.d=(i>>1)*16;h.userData.z=null;});
  S={d:0,v:0,x:-2.2,pintu:true,mobil:[],next:80,t:0,hasil:0,kena:0,fase:0};kabar('🙋 Berhenti di kiri dekat penumpang',5);tunggu(35);
  lalu=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(putar);
}

function bayar(n){G.state.tasks.dompet=Math.max(0,dompet()+n);G.updateHUD();G.saveLocal();}
function tunggu(d){const o=orang.find(o=>o.st==='bebas');if(o){o.st='tunggu';o.d=d;}}
const jalan=(o,x,z,dt)=>{const dx=x-o.c.position.x,dz=z-o.c.position.z,r=Math.hypot(dx,dz);if(r<.15)return true;const l=Math.min(r,3.5*dt);o.c.position.x+=dx/r*l;o.c.position.z+=dz/r*l;o.c.rotation.y=Math.atan2(dx,dz);G.animateWalk(o.c,S.fase,false);return false;};
function putar(now){
  if(L.style.display!=='block')return;
  const dt=Math.min(.05,(now-lalu)/1000);lalu=now;S.fase+=dt*9;S.kena-=dt;
  if(ikut()){terapkan(dt);}else{
  const sibuk=orang.some(o=>o.st==='masuk'||o.st==='keluar');
  if((tekan.gas||tekan.mundur)&&sibuk)kabar('⏳ Tunggu penumpang dulu, Bang',1.5);
  if(sibuk)S.v=0;
  else if(tekan.gas)S.v+=(S.v<0?18:8)*dt;
  else if(tekan.mundur)S.v-=(S.v>0?18:5)*dt;
  else S.v-=Math.sign(S.v)*Math.min(Math.abs(S.v),(tekan.rem?20:3)*dt);
  if(tekan.rem)S.v-=Math.sign(S.v)*Math.min(Math.abs(S.v),20*dt);
  S.v=Math.max(-6,Math.min(20,S.v));
  const belok=(tekan.kanan||0)-(tekan.kiri||0);
  if(belok)setir=Math.max(-1,Math.min(1,setir+belok*3*dt));else if(pegang===null)setir-=setir*Math.min(1,6*dt);
  roda.style.transform='rotate('+setir*120+'deg)';
  S.x=Math.max(-2.6,Math.min(2.6,S.x+setir*5*dt*Math.min(1,Math.abs(S.v)/4)));
  S.d+=S.v*dt;if(S.d<0){S.d=0;S.v=0;}
  if(S.d>S.next){tunggu(S.d+70);if(Math.random()<.8){const motor=Math.random()<.5,m={motor,d:S.d+90,x:Math.random()<.6?-2.2:2.2,v:5+Math.random()*5,g:kendaraan(motor)};scene.add(m.g);S.mobil.push(m);}S.next=S.d+55+Math.random()*60;}
  geserPintu(mobilku,S.pintu,dt);mobilku.position.x=S.x;mobilku.rotation.y=-setir*.1*Math.max(-1,Math.min(1,S.v/5));mobilku.userData.roda.forEach(r=>r.rotation.x-=S.v*dt/.6);
  const diam=Math.abs(S.v)<.5&&S.x<-1.4,buka=mobilku.userData.buka>.95,px=S.x-2.2;
  orang.forEach(o=>{
    const z=S.d-(o.d||0);
    if(o.st==='tunggu'){o.c.visible=z<12&&z>-110;o.c.position.set(-5.3,.1,z);o.c.rotation.y=Math.PI/2;
      if(diam&&buka&&Math.abs(z)<9&&orang.filter(q=>q.st==='duduk'||q.st==='masuk').length<7)o.st='masuk';
      else if(z>45){o.st='bebas';o.c.visible=false;}}
    else if(o.st==='masuk'){if(jalan(o,px,1,dt)){const j=150+Math.random()*300|0;o.st='duduk';o.k=KURSI.findIndex((_,i)=>!orang.some(q=>q!==o&&q.st==='duduk'&&q.k===i));dudukkan(mobilku,o.c,o.k);o.turun=S.d+j;o.tarif=3000+Math.round(j/100)*1000;o.panggil=0;kabar('🙋 Penumpang naik');}}
    else if(o.st==='duduk'){
      if(!o.panggil&&S.d>o.turun-60){o.panggil=1;kabar('🗣️ HALO? KIRI!..',5);ucap('Halo? Kiri!');if(navigator.vibrate)navigator.vibrate(200);}
      if(o.panggil&&diam&&buka){o.st='keluar';berdiri(o.c,scene);o.c.position.set(px,.1,1);bayar(o.tarif);kabar('💰 Makasih, Bang! +'+rp(o.tarif));}
      else if(S.d>o.turun+70){o.st='bebas';berdiri(o.c,scene);o.c.visible=false;kabar('😠 Kelewatan, Bang! Tidak dibayar.');}}
    else if(o.st==='keluar'){o.c.position.z+=S.v*dt;if(jalan(o,-5.8,2.5+S.v*dt,dt)){o.st='pergi';o.d=S.d-2.5;}}
    else if(o.st==='pergi'){o.c.position.z=z;G.animateWalk(o.c,0,false);if(z>18){o.st='bebas';o.c.visible=false;}}
  });
  S.mobil=S.mobil.filter(m=>{m.d+=m.v*dt;m.g.position.set(m.x,0,S.d-m.d);
    if(S.kena<0&&Math.abs(S.d-m.d)<5&&Math.abs(m.x-S.x)<2.5){S.kena=3;S.v=0;bayar(-2000);kabar('💥 Tabrakan! Ganti rugi Rp2.000');}
    if(m.d<S.d-25||m.d>S.d+220){scene.remove(m.g);return false;}return true;});
  bbm(dt);}
  tiapFrame(dt);
  const zi=zona(S.d),Z=ZONA[zi];scene.background=(scene.background||new THREE.Color()).setHex(Z[1]);tanah.material.color.setHex(Z[2]);
  hias.forEach(h=>{const u=h.userData;if(u.d<S.d-20){u.d+=176;u.z=null;}else if(u.d>S.d+156){u.d-=176;u.z=null;}if(u.z==null)u.z=zona(u.d);u.v.forEach((a,i)=>a.visible=i===u.z);h.position.z=S.d-u.d;});
  garis.forEach((g,i)=>g.position.z=20-i*7+S.d%7);
  const w=cv.clientWidth,hh=cv.clientHeight;if(cv.width!==Math.floor(w*R.getPixelRatio())||cv.height!==Math.floor(hh*R.getPixelRatio())){R.setSize(w,hh,false);cam.aspect=w/hh;cam.updateProjectionMatrix();}
  const fov=dalam===2?85:dalam?(cam.aspect<1?88:72):60;if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix();}
  if(dalam===2){const a=.45-fy,b=fp-.4;cam.position.set(S.x-.9,3.5,-1.8);cam.lookAt(S.x-.9+Math.sin(a)*Math.cos(b)*10,3.5+Math.sin(b)*10,-1.8+Math.cos(a)*Math.cos(b)*10);}
  else if(dalam){cam.position.set(S.x+.72,3.3,-1.9);cam.lookAt(cam.position.x-Math.sin(fy)*Math.cos(fp)*10,3.3+Math.sin(fp)*10,-1.9-Math.cos(fy)*Math.cos(fp)*10);}
  else{const r=cj*Math.cos(cp);cam.position.set(S.x+r*Math.sin(cy),2+cj*Math.sin(cp),-2+r*Math.cos(cy));cam.lookAt(S.x,2,-2);}
  kameraDalam(dt);R.render(scene,cam);
  info.textContent=Z[0]+' • Penumpang '+orang.filter(o=>o.st==='duduk').length+'/7 • '+(S.v<-.1?'R ':'D ')+(Math.abs(S.v)*3.6|0)+' km/j'+(()=>{const t=orang.filter(o=>o.st==='tunggu').map(o=>Math.round(o.d-S.d)).sort((a,b)=>Math.abs(a)-Math.abs(b))[0];return t===undefined?'':' • 🙋 '+(t<0?'di belakang '+-t:t)+' m';})();
  raf=requestAnimationFrame(putar);
}
G.mainAngkot=mulai;
const naik=el('button','🚐 Naik angkot',document.body);naik.id='naik';naik.onclick=mulai;
let tLalu=performance.now();
(function pintuParkir(now){const dt=Math.min(.05,((now||tLalu)-tLalu)/1000);tLalu=now||tLalu;const p=G.state.playerObj&&G.state.playerObj.position;
  if(parkir&&p)geserPintu(parkir,Math.hypot(p.x-parkir.position.x,p.z-parkir.position.z)<7,dt);requestAnimationFrame(pintuParkir);})();
/* ===== grafik, bensin, HUD, mabar ===== */
const kanvas=(w,h,gambar)=>{const c=document.createElement('canvas');c.width=w;c.height=h;gambar(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
const papanTeks=(p,teks,w,h,x,y,z,ry,bg,fg)=>{const t=kanvas(512,128,c=>{c.fillStyle=bg;c.fillRect(0,0,512,128);c.fillStyle=fg;c.font='bold 66px sans-serif';c.textAlign='center';c.fillText(teks,256,88,490);});const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=ry;p.add(m);};
const silinder=(p,c,r,t,x,y,z,sumbu)=>{const g=new THREE.CylinderGeometry(r,r,t,20);if(sumbu==='x')g.rotateZ(Math.PI/2);if(sumbu==='z')g.rotateX(Math.PI/2);const m=new THREE.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m;};
const profil=(p,c,titik,lebar)=>{const s=new THREE.Shape();titik.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));const g=new THREE.ExtrudeGeometry(s,{depth:lebar-.2,bevelSize:.1,bevelThickness:.1,bevelSegments:3});g.translate(0,0,.1-lebar/2);g.rotateY(Math.PI/2);const m=new THREE.Mesh(g,M(c));m.castShadow=true;p.add(m);return m;};
const angkotDasar=buatAngkot;
buatAngkot=function(){const g=angkotDasar();
  [-1.38,1.38].forEach(x=>{kotak(g,0xffd54f,.03,.14,5.6,x,1.05,0).visible=x>0;kotak(g,0xffffff,.03,.06,5.6,x,.88,0).visible=x>0;
    [-1.9,1.9].forEach(z=>{const a=new THREE.Mesh(new THREE.TorusGeometry(.68,.09,8,20,Math.PI),M(0x111827));a.rotation.y=Math.PI/2;a.position.set(x,.6,z);g.add(a);});});
  [-.9,.9].forEach(x=>{silinder(g,0xcfd8dc,.26,.1,x,1.2,-3.58,'z');silinder(g,0xfffde7,.18,.12,x,1.2,-3.6,'z');kotak(g,0x111111,.45,.45,.06,x*1.3,.45,2.5);});
  g.userData.roda.forEach(r=>[-.23,.23].forEach(x=>{silinder(r,0xeceff1,.3,.04,x,0,0,'x');silinder(r,0x546e7a,.1,.07,x,0,0,'x');}));
  papanTeks(g,'01 AL HIJRAH',1.4,.35,0,3.14,-2.31,Math.PI,'#fde047','#111827');
  [[-3.77,Math.PI],[3.1,0]].forEach(([z,r])=>papanTeks(g,'F 1234 AH',.85,.22,0,.72,z,r,'#111827','#ffffff'));
  return g;};
kendaraan=function(motor){const g=new THREE.Group(),c=[0xef4444,0xf8fafc,0x22c55e,0xf59e0b,0x8b5cf6][Math.random()*5|0],roda=(x,z,r,t)=>{silinder(g,0x111111,r,t,x,r,z,'x');silinder(g,0xe5e7eb,r*.55,t+.04,x,r,z,'x');};
  if(motor){roda(0,-.85,.45,.2);roda(0,.85,.45,.24);profil(g,c,[[-1,.7],[.5,.55],[1,1.25],[.6,1.3],[.2,1],[-1,1.05]],.5);kotak(g,0x111111,.4,.16,.9,0,1.12,.35);
    kotak(g,0x1e293b,.6,.8,.4,0,1.65,.15);silinder(g,0x1e293b,.13,.9,0,.9,0,'x');bola(g,c,.33,0,2.3,.05);kotak(g,0x93c5fd,.4,.16,.1,0,2.32,-.25);silinder(g,0x374151,.05,.9,0,1.5,-.7,'x');}
  else{profil(g,c,[[-2,.5],[1.9,.5],[2.05,.95],[1.2,1.2],[-2,1.3]],2.1);profil(g,0x1e3a5f,[[-1.55,1.25],[.95,1.2],[.3,1.95],[-1.25,1.95]],1.85);profil(g,c,[[-1.3,1.92],[.35,1.92],[.15,2.08],[-1.15,2.08]],1.9);
    [-1,1].forEach(x=>{[-1.3,1.3].forEach(z=>roda(x,z,.46,.34));kotak(g,0xfffde7,.4,.2,.08,x*.65,.9,-2.1);kotak(g,0xdc2626,.4,.2,.08,x*.65,1,2.08);});kotak(g,0x1f2937,2.1,.24,.14,0,.55,-2.08);}
  return g;};
/* jalan, lampu, SPBU */
let aspal,trotoar,lampu=[],spbu,bensin=null,hud,isi,ref=null,sopir=null,pemain={},data=null,kode='',peran='kernet',tKirim=0,hLalu=0;
const saya='p'+Math.random().toString(36).slice(2,8);
const siapkanDasar=siapkan;
siapkan=function(){if(R)return;siapkanDasar();
  const bidang=(t,w,x,y,ru,rv)=>{t.repeat.set(ru,rv);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,400),new THREE.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.set(x,y,0);m.receiveShadow=true;scene.add(m);return t;};
  aspal=kanvas(128,128,c=>{c.fillStyle='#4b5563';c.fillRect(0,0,128,128);for(let i=0;i<500;i++){c.fillStyle=Math.random()<.5?'#374151':'#6b7280';c.fillRect(Math.random()*128,Math.random()*128,2,2);}});bidang(aspal,9,0,.035,2,80);
  trotoar=kanvas(8,64,c=>{c.fillStyle='#f8fafc';c.fillRect(0,0,8,64);c.fillStyle='#111827';c.fillRect(0,0,8,32);});[-4.6,4.6].forEach(x=>bidang(trotoar,.3,x,.14,1,160));
  [-4.2,4.2].forEach(x=>kotak(scene,0xfacc15,.14,.02,400,x,.06,0));
  for(let i=0;i<8;i++){const g=new THREE.Group(),s=i%2?1:-1;silinder(g,0x334155,.1,5,0,2.5,0);kotak(g,0x334155,1.4,.1,.1,-s*.7,5,0);bola(g,0xfef08a,.22,-s*1.35,4.85,0);g.position.x=s*6.3;scene.add(g);lampu.push(g);}
  spbu=new THREE.Group();scene.add(spbu);kotak(spbu,0x9ca3af,5,.1,11,-8.8,.08,0);kotak(spbu,0xdc2626,5,.5,9,-8.8,4.8,0);kotak(spbu,0xffffff,5.05,.18,9.05,-8.8,4.6,0);
  [-3.8,3.8].forEach(z=>silinder(spbu,0xe5e7eb,.18,4.6,-10,2.3,z));[-2,2].forEach(z=>{kotak(spbu,0xdc2626,.7,1.6,1,-8,.9,z);kotak(spbu,0x111827,.74,.4,.7,-8,1.35,z);});
  papanTeks(spbu,'⛽ SPBU',3.4,.85,-6.25,4.8,0,Math.PI/2,'#ffffff','#dc2626');papanTeks(spbu,'⛽ SPBU',4,1,-8.8,4.8,4.55,0,'#ffffff','#dc2626');
};
const stasiun=()=>250+600*Math.max(0,Math.round((S.d-250)/600));
const diSpbu=()=>Math.abs(S.v)<.5&&S.x<-1.4&&Math.abs(stasiun()-S.d)<10;
function beli(){const darurat=!diSpbu(),n=darurat?20:100-bensin,harga=darurat?5000:Math.ceil(n)*100,ada=dompet()+(G.state.money||0);
  if(harga>ada){kabar('Uang tidak cukup untuk bensin');return;}const k=Math.min(harga,dompet());G.state.tasks.dompet=dompet()-k;G.state.money-=harga-k;bensin=Math.min(100,bensin+n);G.state.tasks.bensin=bensin;G.updateHUD();G.saveLocal();kabar('⛽ Bensin diisi, bayar '+rp(harga),3);}
const bayarDasar=bayar;bayar=n=>{bayarDasar(n);if(n>0&&S)S.hasil+=n;};
/* mabar */
const ikut=()=>!!(ref&&sopir&&sopir!==saya);
const perintah=a=>{if(ref)ref.child('cmd').set({a,n:G.state.nickname||'Pemain',t:Date.now()});};
function keluarRoom(){if(!ref)return;ref.child('players/'+saya).remove().catch(()=>{});ref.off();ref.child('cmd').off();ref=null;sopir=null;data=null;pemain={};kode='';kabar('Keluar dari room');}
async function masuk(k,buat){
  try{initFirebaseMabar();const r=mabarDB.ref('rooms/AK'+k);
    if(!buat&&!(await r.child('players').once('value')).exists()){kabar('Room '+k+' tidak ditemukan');return;}
    keluarRoom();await r.child('players/'+saya).set({n:G.state.nickname||'Pemain'});r.child('players/'+saya).onDisconnect().remove();
    if(buat)await r.child('sopir').set(saya);
    ref=r;kode=k;hLalu=null;
    r.on('value',s=>{const v=s.val()||{};sopir=v.sopir||null;pemain=v.players||{};data=v.s||null;const ids=Object.keys(pemain).sort();if(!pemain[sopir]&&ids[0]===saya)r.child('sopir').set(saya);});
    const mulaiT=Date.now();r.child('cmd').on('value',s=>{const c=s.val();if(!c||c.t<mulaiT||ikut())return;if(c.a==='pintu')pintuKlik();else if(c.a==='klakson')klakson();else{kabar('🗣️ '+c.n+': HALO? KIRI!..',4);ucap('Halo? Kiri!');}});
    isi.style.display='none';kabar('👥 Room '+k+(buat?' dibuat, kamu sopir':' : bergabung'),5);
  }catch(e){kabar('Mabar gagal tersambung ke Firebase',4);}
}
el('style','#akl .at{display:grid;grid-template-columns:68px 68px;top:calc(112px + env(safe-area-inset-top))}#akl .tw{top:calc(112px + env(safe-area-inset-top));right:160px}#akl .hd{position:absolute;top:calc(54px + env(safe-area-inset-top));left:8px;right:8px;padding:7px 12px;border-radius:14px;background:#0f172acc;font-size:12px}#akl .hd i{display:inline-block;width:90px;height:10px;margin:0 6px;border-radius:5px}#akl .pn{position:absolute;top:30%;left:10%;right:10%;display:none;flex-direction:column;gap:9px;padding:14px;border-radius:18px;background:#0f172af2;z-index:2}#akl .pn input{padding:12px;border-radius:10px;font-size:18px;text-align:center;text-transform:uppercase}#akl .pn button{padding:12px}',document.head);
hud=el('div','',L);hud.className='hd';const teksHud=el('span','',hud),bar=el('i','',hud),teks2=el('span','',hud);
isi=el('div','',L);isi.className='pn';
el('button','➕ Buat room',isi).onclick=()=>masuk(Math.random().toString(36).slice(2,7).toUpperCase(),true);
const inp=el('input','',isi);inp.placeholder='KODE ROOM';inp.maxLength=5;
el('button','🔑 Gabung',isi).onclick=()=>{const k=inp.value.trim().toUpperCase();if(/^[A-Z0-9]{5}$/.test(k))masuk(k,false);else kabar('Kode room 5 huruf/angka');};
const bPeran=el('button','Peranku: Teman sopir (kernet)',isi);bPeran.onclick=()=>{peran=peran==='kernet'?'penumpang':'kernet';bPeran.textContent='Peranku: '+(peran==='kernet'?'Teman sopir (kernet)':'Penumpang');};
el('button','🔄 Gantian sopir',isi).onclick=()=>{if(!ref||sopir!==saya){kabar('Hanya sopir yang bisa menyerahkan stir');return;}const ids=Object.keys(pemain).sort(),n=ids[(ids.indexOf(saya)+1)%ids.length];if(n===saya){kabar('Belum ada teman di room');return;}ref.child('sopir').set(n);isi.style.display='none';};
el('button','Keluar room',isi).onclick=keluarRoom;el('button','Tutup',isi).onclick=()=>isi.style.display='none';
tombol(atas,'👥 Mabar','',()=>isi.style.display=isi.style.display==='flex'?'none':'flex');
tombol(atas,'✋ KIRI!','',()=>{if(ikut()){perintah('kiri');kabar('🗣️ HALO? KIRI!..');}else kabar('Tombol ini untuk penumpang/kernet');});
const bIsi=el('button','',atas);bIsi.onclick=beli;
function terapkan(dt){
  if(!data)return;const k=Math.min(1,dt*8);S.d+=(data.d-S.d)*k;S.x+=(data.x-S.x)*k;S.v=data.v;setir=data.st;S.pintu=data.pi;bensin=data.b;roda.style.transform='rotate('+setir*120+'deg)';
  geserPintu(mobilku,S.pintu,dt);mobilku.position.x=S.x;mobilku.userData.roda.forEach(r=>r.rotation.x-=S.v*dt/.6);
  if(hLalu!==null&&data.h>hLalu&&peran==='kernet'){const u=Math.round((data.h-hLalu)*.3);bayarDasar(u);kabar('💰 Bagian kernet +'+rp(u));}hLalu=data.h;S.hasil=data.h;
  orang.forEach((o,i)=>{const e=(data.o||[]).find(a=>a[0]===i);
    if(!e){if(o.st!=='bebas'){berdiri(o.c,scene);o.st='bebas';o.c.visible=false;}return;}
    const[,st,d,kr,turun,tarif,panggil]=e;Object.assign(o,{d,turun,tarif,panggil});
    if(st==='duduk'){if(o.st!=='duduk'||o.k!==kr){o.k=kr;dudukkan(mobilku,o.c,kr);}}else{if(o.st==='duduk')berdiri(o.c,scene);o.c.visible=true;o.c.position.set(-5.3,.1,S.d-d);o.c.rotation.y=Math.PI/2;}o.st=st;});
  const m=data.m||[];while(S.mobil.length>m.length)scene.remove(S.mobil.pop().g);
  m.forEach(([d,x,motor],i)=>{let a=S.mobil[i];if(!a||a.motor!==motor){if(a)scene.remove(a.g);a=S.mobil[i]={motor,g:kendaraan(motor),v:7};scene.add(a.g);}a.d=d;a.x=x;a.g.position.set(x,0,S.d-d);});
}
function bbm(dt){if(bensin===null)bensin=G.state.tasks.bensin??100;bensin=Math.max(0,bensin-Math.abs(S.v)*dt*.04);G.state.tasks.bensin=bensin;if(!bensin&&S.v){S.v=0;kabar('⛽ Bensin habis! Tekan tombol bensin darurat',4);}}
function tiapFrame(dt){
  if(bensin===null||bensin===undefined)bensin=G.state.tasks.bensin??100;
  aspal.offset.y=(S.d/5)%1;trotoar.offset.y=(S.d/2.5)%1;
  lampu.forEach((g,i)=>g.position.z=25-((i*22-S.d)%176+176)%176);
  spbu.position.z=S.d-stasiun();
  bIsi.style.display=!ikut()&&(diSpbu()&&bensin<99||bensin<=0)?'':'none';bIsi.textContent=diSpbu()?'⛽ Isi':'🛢️ Darurat';
  teksHud.textContent='⛽';bar.style.background='linear-gradient(90deg,'+(bensin<25?'#ef4444 ':'#22c55e ')+bensin+'%,#475569 '+bensin+'%)';
  teks2.textContent=(bensin|0)+'% • 👛 '+rp(dompet())+' • 🏫 '+rp(G.state.money||0)+(ref?' • 👥 '+kode+' ('+Object.keys(pemain).length+') '+(ikut()?peran:'sopir'):' • SPBU '+Math.round(Math.abs(stasiun()-S.d))+' m');
  if(ref&&!ikut()&&(tKirim+=dt)>.15){tKirim=0;ref.child('s').set({d:S.d,v:S.v,x:S.x,st:setir,pi:!!S.pintu,b:bensin,h:S.hasil,
    o:orang.map((o,i)=>({o,i})).filter(a=>['tunggu','masuk','duduk'].includes(a.o.st)).map(({o,i})=>[i,o.st==='duduk'?'duduk':'tunggu',o.d||0,o.k||0,o.turun||0,o.tarif||0,o.panggil||0]),
    m:S.mobil.map(m=>[m.d,m.x,!!m.motor])}).catch(()=>{});}
}
/* ===== wilayah & kamera kabin ===== */
pemandangan=function(i){
  const g=new THREE.Group(),v=ZONA.map(()=>{const a=new THREE.Group();g.add(a);return a;}),s=i%2?-1:1,n=i>>1,ry=s*Math.PI/2;
  const atap=(a,c,r,t,y,x=0,z=0)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,t,4),M(c));m.position.set(x,y,z);m.rotation.y=Math.PI/4;m.castShadow=true;a.add(m);};
  const pohon=(a,x,z,b=1)=>{silinder(a,0x8d5a2b,.2*b,1.8*b,x,.9*b,z);bola(a,0x2e9e48,1.1*b,x,2.4*b,z);bola(a,0x5cc46a,.75*b,x+.5*b,3.1*b,z+.2);};
  const pisang=(a,x,z)=>{silinder(a,0x84a83c,.18,2,x,1,z);for(let k=0;k<5;k++){const d=kotak(a,0x4caf50,2,.06,.6,x,2.1,z);d.rotation.set(0,k*1.26,.35);}};
  const toko=(a,t,c,nama)=>{kotak(a,c,4,t,7,0,t/2,0);kotak(a,0xf1f5f9,4.3,.3,7.3,0,t,0);
    for(let y=3.6;y<t-.6;y+=1.7)[-2.2,0,2.2].forEach(z=>{kotak(a,0xfffbeb,.1,1.1,1.5,s*2,y,z);kotak(a,0x38bdf8,.12,.9,1.3,s*2.02,y,z);});
    kotak(a,0x1f2937,.1,1.8,4.6,s*2,.9,0);for(let k=0;k<7;k++){const d=kotak(a,k%2?0xffffff:0xef4444,1.1,.08,.95,s*2.5,2.15,-2.85+k*.95);d.rotation.z=-s*.3;}
    papanTeks(a,nama,5,.8,s*2.08,2.85,0,ry,'#1e3a8a','#fde047');};
  // Kota
  toko(v[0],[6,9,7.5,11][n%4],[0xffb4a2,0x93c5fd,0xfde68a,0xc4b5fd][n%4],['TOKO BERKAH','BANK SYARIAH','RM PADANG','APOTEK SEHAT','BUKU & ATK'][i%5]);
  silinder(v[0],0x64748b,.7,1,0,[6,9,7.5,11][n%4]+.6,1.5);pohon(v[0],s*3.2,4.5,.7);
  // Pinggiran
  if(n%3){kotak(v[1],[0xfff1d6,0xd1fae5,0xffe4e6][i%3],3.8,2.6,5,0,1.3,0);atap(v[1],0xc2410c,4.1,1.7,3.4);kotak(v[1],0x7c3f1d,.1,1.7,1,s*1.92,.85,.8);[-1.3,2].forEach(z=>kotak(v[1],0x7dd3fc,.1,.9,.9,s*1.92,1.5,z));
    for(let z=-4;z<=4;z+=.8)kotak(v[1],0xffffff,.1,.7,.18,s*3.4,.35,z);pohon(v[1],0,-4.6,.9);}
  else toko(v[1],3.6,0x99f6e4,i%2?'BENGKEL JAYA':'WARUNG BU SITI');
  // Kampung
  if(n%5===2){kotak(v[2],0xf0fdf4,4.4,3,6,0,1.5,0);const k=bola(v[2],0x16a34a,1.9,0,3.3,0);k.scale.y=.85;silinder(v[2],0xfacc15,.07,1,0,5.3,0);silinder(v[2],0xf0fdf4,.5,6,0,3,4);atap(v[2],0x16a34a,.9,1,6.5,0,4);papanTeks(v[2],'MASJID AL HUDA',4,.7,s*2.25,2.4,0,ry,'#14532d','#ffffff');}
  else{[-1.5,1.5].forEach(x=>[-2,2].forEach(z=>silinder(v[2],0x6b4423,.14,1,x,.5,z)));kotak(v[2],[0xd9a86c,0xc58b55,0x86b6a8][i%3],3.8,2,4.8,0,2,0);atap(v[2],0x92400e,4,1.8,3.9);kotak(v[2],0x5b3417,.1,1.4,.9,s*1.92,1.7,0);[-1.5,1.5].forEach(z=>kotak(v[2],0xfef3c7,.1,.7,.8,s*1.92,2.2,z));pisang(v[2],s*1.5,-4.4);pohon(v[2],-s,4.6,1.2);}
  // Sawah
  kotak(v[3],0x8d6e3f,7.4,.14,13,0,.05,0);kotak(v[3],0x7dd3fc,6.8,.06,12.4,0,.14,0);for(let x=-3;x<=3;x+=1)for(let z=-5.5;z<=5.5;z+=1.1)kotak(v[3],(n%2)?0xeab308:0x65a30d,.22,.55,.22,x,.42,z);
  if(n%4===1){[-1,1].forEach(x=>[-1,1].forEach(z=>silinder(v[3],0x6b4423,.1,2.2,x,1.1,z)));kotak(v[3],0xb45309,2.4,.15,2.4,0,1,0);atap(v[3],0xa16207,2.2,1.1,2.7);}
  if(n%4===3){silinder(v[3],0x6b4423,.08,2,0,1,0);kotak(v[3],0xef4444,.3,.8,1,0,1.5,0);bola(v[3],0xfde68a,.3,0,2.2,0);atap(v[3],0xa16207,.55,.35,2.55);}
  if(n%3===0)pohon(v[3],-s*4,5,1.3);
  g.userData.v=v;return g;};
let rt,cam2,spion,dasbor,dasborT,dasborC,gapura,gapuraM,tipe=-1,pindahan=1,asal,akhirPos,waktuD=0;
const siapkanDua=siapkan;
siapkan=function(){if(R)return;siapkanDua();
  asal=new THREE.Vector3();akhirPos=new THREE.Vector3();
  rt=new THREE.WebGLRenderTarget(384,144);cam2=new THREE.PerspectiveCamera(70,384/144,.2,120);rt.texture.repeat.x=-1;rt.texture.offset.x=1;
  spion=new THREE.Group();spion.position.set(.25,2.56,-2.62);mobilku.add(spion);kotak(spion,0x111111,.74,.3,.04,0,0,-.03);
  spion.add(new THREE.Mesh(new THREE.PlaneGeometry(.68,.24),new THREE.MeshBasicMaterial({map:rt.texture})));
  dasborC=document.createElement('canvas');dasborC.width=256;dasborC.height=128;dasborT=new THREE.CanvasTexture(dasborC);
  dasbor=new THREE.Mesh(new THREE.PlaneGeometry(.66,.3),new THREE.MeshBasicMaterial({map:dasborT}));dasbor.position.set(.02,1.96,-2.42);dasbor.rotation.x=-.45;mobilku.add(dasbor);
  const gunung=(x,r,t)=>{const a=new THREE.Mesh(new THREE.ConeGeometry(r,t,24),new THREE.MeshBasicMaterial({color:0x7b93b8,fog:false}));a.position.set(x,t/2-6,-195);scene.add(a);const p=new THREE.Mesh(new THREE.ConeGeometry(r*.25,t*.25,24),new THREE.MeshBasicMaterial({color:0xeef6ff,fog:false}));p.position.set(x,t*.875-6,-195);scene.add(p);};gunung(-55,48,52);gunung(20,36,38);
  gapura=new THREE.Group();scene.add(gapura);[-5.4,5.4].forEach(x=>{kotak(gapura,0xb91c1c,.7,6.6,.7,x,3.3,0);kotak(gapura,0xfacc15,.95,.4,.95,x,6.7,0);});kotak(gapura,0xb91c1c,11,1.3,.4,0,5.9,0);
  gapuraM=ZONA.map(z=>{const a=new THREE.Group();papanTeks(a,'SELAMAT DATANG DI '+z[0].toUpperCase(),10,1.1,0,5.9,.23,0,'#fef3c7','#7f1d1d');gapura.add(a);return a;});
};
function kameraDalam(dt){
  hiasKabin();
  const batas=Math.max(1,Math.ceil((S.d-10)/500))*500;gapura.position.z=S.d-batas;gapuraM.forEach((a,i)=>a.visible=i===zona(batas));
  if(dalam===1)cam.position.y+=Math.sin(S.d*2.2)*.018*Math.min(1,Math.abs(S.v)/8);
  if(tipe!==dalam){if(tipe>=0){asal.copy(akhirPos);pindahan=0;}tipe=dalam;}
  if(pindahan<1){pindahan=Math.min(1,pindahan+dt*2.5);const t=pindahan*pindahan*(3-2*pindahan);cam.position.lerpVectors(asal,cam.position.clone(),t);}
  akhirPos.copy(cam.position);
  spion.visible=dasbor.visible=dalam===1;if(dalam!==1)return;
  if((waktuD+=dt)>.15){waktuD=0;const c=dasborC.getContext('2d');c.fillStyle='#0f172a';c.fillRect(0,0,256,128);c.textAlign='center';c.fillStyle='#fff';c.font='bold 58px sans-serif';c.fillText(Math.abs(S.v)*3.6|0,128,62);c.font='bold 18px sans-serif';c.fillText((S.v<-.1?'R':'D')+' • km/j',128,86);c.fillStyle='#475569';c.fillRect(28,100,200,14);c.fillStyle=bensin<25?'#ef4444':'#22c55e';c.fillRect(28,100,2*bensin,14);dasborT.needsUpdate=true;}
  spion.visible=false;cam2.position.set(S.x-.2,3.4,-1.5);cam2.lookAt(S.x,2.1,3);R.setRenderTarget(rt);R.render(scene,cam2);R.setRenderTarget(null);spion.visible=true;
}
/* ===== wilayah sekolah, stir 3D, interior ===== */
ZONA.push(['Sekolah Al Hijrah',0x9fd8ff,0x7cc46a]);
const zona=d=>((d/500|0)+4)%ZONA.length;
const pemLama=pemandangan;
pemandangan=function(i){
  const g=pemLama(i),a=g.userData.v[4],s=i%2?-1:1,n=i>>1,ry=s*Math.PI/2,jenis=(n+(i%2)*2)%4;
  const atap=(c,r,t,y)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,t,4),M(c));m.position.y=y;m.rotation.y=Math.PI/4;m.castShadow=true;a.add(m);};
  const murid=(x,z,hat,o,gender)=>{const c=G.createCharacter(Object.assign({gender,hat,age:'remaja',acc:'tas'},G._outfitToOpts(o)));c.position.set(x,.1,z);c.rotation.y=ry;a.add(c);};
  if(jenis===0){kotak(a,0xfff7e6,4,6,13,0,3,0);kotak(a,0x15803d,4.6,.6,13.6,0,6.2,0);for(const y of [1.6,4.2])for(let z=-5;z<=5;z+=2.5){kotak(a,0x15803d,.1,1.5,1.5,s*2,y,z);kotak(a,0x7dd3fc,.12,1.2,1.2,s*2.02,y,z);}papanTeks(a,'SEKOLAH AL HIJRAH',8,1,s*2.3,6.2,0,ry,'#14532d','#fde047');}
  else if(jenis===1){for(let z=-6;z<=6;z+=1)kotak(a,0x15803d,.15,1.1,.2,s*3,.55,z);kotak(a,0xfacc15,.2,.15,12.4,s*3,1.15,0);silinder(a,0xcbd5e1,.08,6,0,3,0);kotak(a,0xdc2626,.06,.5,1.5,0,5.75,.8);kotak(a,0xffffff,.06,.5,1.5,0,5.25,.8);
    murid(s*1.8,-2.5,'peci_hitam','seragam','male');murid(s*1.8,2.5,'kerudung_biru','seragam','female');}
  else if(jenis===2){kotak(a,0xf0fdf4,4.4,3.4,7,0,1.7,0);const k=bola(a,0x0ea5e9,2.1,0,3.6,0);k.scale.y=.85;silinder(a,0xfacc15,.07,1.2,0,5.9,0);silinder(a,0xf0fdf4,.55,7,0,3.5,4.6);bola(a,0x0ea5e9,.75,0,7.2,4.6);papanTeks(a,'MASJID SEKOLAH',4.5,.8,s*2.25,2.6,0,ry,'#075985','#ffffff');}
  else{[-1.6,1.6].forEach(x=>[-1.6,1.6].forEach(z=>silinder(a,0x6b4423,.13,2.8,x,1.4,z)));kotak(a,0xb45309,3.8,.2,3.8,0,.9,0);atap(0x92400e,3.5,1.6,3.6);papanTeks(a,'SAUNG SAWAH',3,.6,s*1.95,2.6,0,ry,'#713f12','#fef3c7');for(let x=-3;x<=3;x+=1.2)for(const z of [3.6,4.7,5.8])kotak(a,0x84cc16,.22,.55,.22,x,.3,z);}
  return g;};
const interiorLama=buatAngkot;
buatAngkot=function(){const g=interiorLama(),stir=g.userData.stir;
  stir.position.y=2.05;[0,1,2].forEach(k=>{const j=kotak(stir,0x94a3b8,.56,.05,.04,0,0,0);j.rotation.z=k*Math.PI/3;});silinder(stir,0xfacc15,.09,.08,0,0,0,'z');kotak(stir,0xef4444,.07,.13,.08,0,.3,0);
  [[.85,.8,2.6,1.19],[-.85,-.7,1,-1.19],[-.85,2.3,.8,-1.19]].forEach(([x,z,p,bx])=>{for(let q=-p/2+.33;q<p/2;q+=.65){kotak(g,0xdc2626,.52,.09,.6,x,1.47,z+q);kotak(g,0x1d4ed8,.1,.55,.6,bx,1.82,z+q);}});
  for(let z=-1.6;z<=2.4;z+=.5)kotak(g,0x64748b,2.4,.02,.1,0,.76,z);
  kotak(g,0xfef3c7,2.5,.04,5.3,0,2.73,0);[-.6,1.2].forEach(z=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.5,.05,.3),new THREE.MeshBasicMaterial({color:0xfffbe0}));l.position.set(0,2.69,z);g.add(l);});
  [-.3,.3].forEach(x=>silinder(g,0xe2e8f0,.035,4,x,2.63,.4,'z'));[-1.4,.2,2.2].forEach(z=>[-.3,.3].forEach(x=>silinder(g,0xe2e8f0,.025,.14,x,2.68,z)));
  kotak(g,0x1f2937,.6,.75,.14,.6,1.75,-1.5);
  [-.8,.8].forEach(x=>{silinder(g,0x111827,.22,.08,x,2.45,2.68,'z');silinder(g,0x64748b,.1,.1,x,2.45,2.66,'z');});
  papanTeks(g,'BERDOA SEBELUM BERKENDARA 🤲',2.2,.32,0,2.05,2.72,Math.PI,'#14532d','#ffffff');
  papanTeks(g,'TARIF MULAI Rp3.000 • AWAS BARANG',2.2,.28,0,1.55,2.72,Math.PI,'#fde047','#111827');
  return g;};
let supir,gantung,pegangan;
const siapkanTiga=siapkan;
siapkan=function(){if(R)return;siapkanTiga();
  dasbor.position.x=-.1;
  supir=G.createCharacter(Object.assign({gender:'male',hat:'peci_hitam',age:'remaja',acc:'none'},G._outfitToOpts('koko')));
  const sk=supir.scale.clone();mobilku.add(supir);supir.position.set(.6,.555,-1.85);supir.rotation.y=Math.PI;supir.scale.set(sk.x*.71,sk.y*.63,sk.z*.71);
  gantung=new THREE.Group();gantung.position.set(.25,2.4,-2.6);mobilku.add(gantung);silinder(gantung,0x92400e,.008,.22,0,-.11,0);const t=new THREE.Mesh(new THREE.TorusGeometry(.07,.018,8,20),M(0x16a34a));t.position.y=-.28;gantung.add(t);
};
function hiasKabin(){
  mobilku.userData.stir.rotation.z=-setir*2.4;
  supir.visible=dalam!==1;pose(supir,-1.5,-1.25);const u=supir.userData;if(u.armL)u.armL.rotation.x-=setir*.35;if(u.armR)u.armR.rotation.x+=setir*.35;
  gantung.rotation.z=setir*.5*Math.min(1,Math.abs(S.v)/6)+Math.sin(S.d*1.3)*.08*Math.min(1,Math.abs(S.v)/6);
}
/* ===== OPEN WORLD: angkot di dunia School Simulator ===== */
const parkirLama=G._angkot;
G._angkot=function(x,z){parkirLama.call(this,x,z);kotaBaru.call(this);};
function kotaBaru(){
  const B=(x,y,z,w,h,d,c,rx)=>this.dBox(x,y,z,w,h,d,c,rx||0),keras=(x,z,w,d)=>this.state.collidables.push({position:{x,z},w,d});
  const jalan=(x,z,w,d)=>{B(x,.03,z,w,.04,d,0x55585e);for(let i=-Math.max(w,d)/2+3;i<Math.max(w,d)/2;i+=6)w>d?B(x+i,.06,z,2.4,.02,.2,0xffffff):B(x,.06,z+i,.2,.02,2.4,0xffffff);};
  B(236,-.05,40,170,.05,180,0x8fbc5a);jalan(202,39,216,9);jalan(190,40,9,120);jalan(265,40,9,120);jalan(227.5,-16,66,9);jalan(227.5,96,66,9);
  const rumah=(x,z,w,t,c,atap,nama)=>{const s=z<39?1:-1;B(x,t/2,z,w,t,7,c);B(x,t+.55,z-1.9,w+.8,.18,4.4,atap,-.32);B(x,t+.55,z+1.9,w+.8,.18,4.4,atap,.32);B(x,1.1,z+s*3.52,1.3,2.2,.08,0x6b4423);
    [-w/2+1.3,w/2-1.3].forEach(o=>{B(x+o,1.8,z+s*3.52,1.5,1.2,.08,0xfdfaf0);B(x+o,1.8,z+s*3.56,1.3,1,.06,0x7ec8f0);});keras(x,z,w/2,3.5);
    if(nama&&s>0)this.dSign(x,t-.45,z+3.62,Math.min(w-.6,5),.8,[{t:nama,size:40,glow:'#ffe082'}],{bg:['#0b6b50','#064e3b'],border:'#d4af37'});};
  [['TOKO BERKAH',0xfff1d6],['PASAR HIJRAH',0xfde2c8],['RM PADANG',0xfee2e2],['BANK SYARIAH',0xdbeafe]].forEach(([n,c],i)=>{const x=200+i*16;rumah(x,28,11,4.6,c,0xb5472e,n);rumah(x,50,10,3.8+i%2,0xf5f0e1,0x15803d);this._tree(x+8,31.5,.9);});
  for(let i=0;i<5;i++){rumah(198+i*14,107,8,3,[0xd9a86c,0xc58b55,0x86b6a8][i%3],0x92400e);this._tree(205+i*14,104,1.1);rumah(198+i*14,-27,9,3.4,0xfff7e6,0x0f766e,i===2?'RUMAH TAHFIZ':'');}
  for(let z=-5;z<=75;z+=13){if(Math.abs(z-39)>8){this._tree(181,z,1);this._tree(274,z,1.2);}}
  [[283,8],[283,70]].forEach(([x,z])=>this._saung(x,z));
  for(let x=276;x<=312;x+=3)for(let z=20;z<=60;z+=3)if(Math.abs(z-39)>7){B(x,.3,z,.35,.6,.35,0xd4c24a);}
  this.state.collidables=this.state.collidables.filter(c=>!(c.position.x>101&&c.position.x<186&&Math.abs(c.position.z-39)<4.5));
}
const HALTE=[['Saung Sawah',106,39],['Toko Kota',208,39],['Pasar Hijrah',232,39],['Simpang Barat',190,5],['Rumah Tahfiz',226,-16],['Kampung',226,96],['Sawah Timur',265,60]];
el('style','#akw{position:fixed;inset:0;z-index:99999;display:none;touch-action:none;user-select:none;color:#fff;font-weight:700}#akw button{border:3px solid #fff;border-radius:16px;background:#2563eb;color:#fff;font-weight:800;padding:10px 4px;box-shadow:0 4px 0 #0f2b6b}#akw .hd{position:absolute;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));padding:9px;border-radius:14px;background:#0f172acc;text-align:center;font-size:13px}#akw .ps{position:absolute;left:12px;right:96px;top:calc(62px + env(safe-area-inset-top));background:#fff;color:#0f172a;border-left:8px solid #f59e0b;border-radius:14px;padding:10px;display:none;pointer-events:none}#akw .at{position:absolute;right:8px;top:calc(62px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:8px;width:76px;font-size:11px}#akw .st{position:absolute;left:10px;bottom:calc(12px + env(safe-area-inset-bottom));width:min(42vw,170px);aspect-ratio:1;touch-action:none}#akw .pd{position:absolute;right:10px;bottom:calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:9px;width:min(34vw,130px)}#akw .pd button{padding:15px}',document.head);
const W=el('div','',document.body);W.id='akw';const hd=el('div','',W),ps=el('div','',W),st=el('div','',W),pd=el('div','',W),at=el('div','',W);hd.className='hd';ps.className='ps';st.className='st';pd.className='pd';at.className='at';
st.innerHTML=roda.innerHTML;
let K=null,jalanW=false,antre=false,putarK=0,dekat=false,kamM=0,geser=0,tPesan;const tk={};
const pesan=(t,d=3)=>{ps.textContent=t;ps.style.display='block';clearTimeout(tPesan);tPesan=setTimeout(()=>ps.style.display='none',d*1000);};
const tahan=(b,k)=>{b.onpointerdown=()=>tk[k]=1;b.onpointerup=b.onpointerleave=b.onpointercancel=()=>tk[k]=0;};
[['▲ MAJU','gas'],['■ REM','rem'],['▼ MUNDUR','mundur']].forEach(([t,k])=>tahan(el('button',t,pd),k));
let pg=null;const sd=e=>{const r=st.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2);};
st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);pg=sd(e);};st.onpointermove=e=>{if(pg===null)return;const a=sd(e);putarK=Math.max(-1,Math.min(1,putarK+Math.atan2(Math.sin(a-pg),Math.cos(a-pg))/1.9));pg=a;};st.onpointerup=st.onpointercancel=()=>pg=null;
let sx=null;W.onpointerdown=e=>{if(e.target===W){W.setPointerCapture(e.pointerId);sx=e.clientX;}};W.onpointermove=e=>{if(sx!==null&&e.target===W){geser-=(e.clientX-sx)*.008;sx=e.clientX;}};W.onpointerup=W.onpointercancel=()=>sx=null;
const peta2={ArrowLeft:'kiri',a:'kiri',ArrowRight:'kanan',d:'kanan',ArrowUp:'gas',w:'gas',ArrowDown:'mundur',s:'mundur',' ':'rem'};
['keydown','keyup'].forEach(ev=>window.addEventListener(ev,e=>{if(!jalanW)return;e.stopPropagation();e.preventDefault();if(e.key==='c'){if(ev==='keydown'&&!e.repeat)kamM^=1;return;}const k=peta2[e.key];if(k)tk[k]=ev==='keydown'?1:0;},true));
function tungguDi(i){const[,x,z]=HALTE[i],v=Math.abs(x-190)<1||Math.abs(x-265)<1,c=K.sisa.pop();if(!c)return;G.state.scene.add(c);c.position.set(x+(v?5.6:0),.1,z+(v?0:5.6));c.visible=true;K.tunggu.push({c,i});}
function siap(){
  const s=G.state;if(K&&K.scene===s.scene)return;
  const car=buatAngkot();K={scene:s.scene,car,x:106,z:39,h:-Math.PI/2,v:0,tunggu:[],naik:[],sisa:[],t:0};s.scene.add(car);
  ['koko','seragam','jubah_hijau','seragam_coklat','seragam_olahraga','jubah_biru','seragam','koko','jubah_hijau','seragam'].forEach((o,i)=>{const p=i%2;const c=G.createCharacter(Object.assign({gender:p?'female':'male',hat:p?'kerudung_biru':'peci_hitam',age:'remaja',acc:'tas'},G._outfitToOpts(o)));K.sisa.push(c);});
  [1,3,5].forEach(tungguDi);
}
function buka(){
  const s=G.state;
  if(!s.scene||!s.playerObj||s.introActive){antre=true;G.showToast('🚐 Angkot siap setelah kamu tiba di sekolah');if(!s.scene){if(s.isLoggedIn||localStorage.getItem('sm_sesi'))G.startNew();else G.openAuth('login');}return;}
  antre=false;siap();L.style.display='none';W.style.display='block';jalanW=true;K.car.visible=true;s.playerObj.visible=false;if(parkir){parkir.visible=false;s.collidables=s.collidables.filter(c=>!(c.position.x===97&&c.position.z===39));}
  pesan('🙋 Jemput penumpang di halte. Ikuti panah!',5);
}
function tutup(){const s=G.state;jalanW=false;W.style.display='none';s.playerObj.visible=true;s.playerObj.position.set(K.x+Math.cos(K.h)*-3.2,0,K.z+Math.sin(K.h)*3.2);G.saveLocal();}
const ruteLama=G.mainAngkot;G.mainAngkot=buka;naik.onclick=buka;
el('button','📷 Kamera',at).onclick=()=>{kamM^=1;geser=0;};
el('button','🗺️ Pindah',at).onclick=()=>{K.t=(K.t+1)%HALTE.length;const[n,x,z]=HALTE[K.t];K.x=x;K.z=z;K.v=0;K.h=(x===190||x===265)?0:-Math.PI/2;pesan('🗺️ '+n);};
el('button','💱 Pindah uang',at).onclick=()=>{const v=dompet();if(!v){pesan('👛 Dompet angkot kosong');return;}G.state.money=(G.state.money||0)+v;G.state.tasks.dompet=0;G.updateHUD();G.saveLocal();pesan('💱 '+rp(v)+' masuk ke uang sekolah');};
el('button','🛣️ Rute & Mabar',at).onclick=()=>{tutup();ruteLama();};
el('button','✕ Turun',at).onclick=tutup;
function kemudi(dt){
  const b=(tk.kanan||0)-(tk.kiri||0);if(b)putarK=Math.max(-1,Math.min(1,putarK+b*3*dt));else if(pg===null)putarK-=putarK*Math.min(1,6*dt);st.style.transform='rotate('+putarK*120+'deg)';
  if(tk.gas)K.v+=(K.v<0?16:6)*dt;else if(tk.mundur)K.v-=(K.v>0?16:4)*dt;else K.v-=Math.sign(K.v)*Math.min(Math.abs(K.v),3*dt);
  if(tk.rem)K.v-=Math.sign(K.v)*Math.min(Math.abs(K.v),22*dt);K.v=Math.max(-4,Math.min(14,K.v));
  const h=K.h-putarK*K.v*dt/5,x=Math.max(-145,Math.min(316,K.x-Math.sin(h)*K.v*dt)),z=Math.max(-70,Math.min(125,K.z-Math.cos(h)*K.v*dt));
  const kena=[-2.5,0,2.5].some(o=>G.checkCollision(x-Math.sin(h)*o,z-Math.cos(h)*o,1.4,0));
  if(kena&&Math.abs(K.v)>.1){K.v=-K.v*.25;}else{K.h=h;K.x=x;K.z=z;}
  const car=K.car,u=car.userData;car.position.set(K.x,0,K.z);car.rotation.y=K.h;u.roda.forEach(r=>r.rotation.x-=K.v*dt/.6);u.stir.rotation.z=-putarK*2.4;
  const diam=Math.abs(K.v)<.6,jarak=i=>Math.hypot(HALTE[i][1]-K.x,HALTE[i][2]-K.z);
  K.tunggu=K.tunggu.filter(p=>{if(!diam||K.naik.length>=7||Math.hypot(p.c.position.x-K.x,p.c.position.z-K.z)>10)return true;
    let t;do{t=Math.random()*HALTE.length|0;}while(t===p.i);const k=KURSI.findIndex((_,i)=>!K.naik.some(q=>q.k===i));dudukkan(car,p.c,k);K.naik.push({c:p.c,k,t,tarif:3000+Math.round(jarak(t)/20)*500});pesan('🙋 Naik! Tujuan: '+HALTE[t][0]);return false;});
  K.naik=K.naik.filter(p=>{const j=jarak(p.t);if(j<22&&!p.panggil){p.panggil=1;pesan('🗣️ HALO? KIRI!.. ('+HALTE[p.t][0]+')',4);ucap('Halo? Kiri!');}
    if(j>11||!diam)return true;berdiri(p.c,G.state.scene);p.c.visible=false;K.sisa.unshift(p.c);G.state.tasks.dompet=dompet()+p.tarif;G.saveLocal();pesan('💰 Makasih, Bang! +'+rp(p.tarif));return false;});
  if(K.tunggu.length<3){const i=Math.random()*HALTE.length|0;if(jarak(i)>30&&!K.tunggu.some(p=>p.i===i))tungguDi(i);}
  dekat=diam&&[...K.tunggu.map(p=>p.i),...K.naik.map(p=>p.t)].some(i=>jarak(i)<12);geserPintu(car,dekat,dt);
  const p=G.state.playerObj.position;p.set(K.x,0,K.z);
  const sasar=K.naik.length?K.naik[0].t:K.tunggu.slice().sort((a,b)=>jarak(a.i)-jarak(b.i))[0]?.i;let arah='';
  if(sasar!==undefined){const a=Math.atan2(HALTE[sasar][1]-K.x,HALTE[sasar][2]-K.z)-(K.h+Math.PI),n=Math.atan2(Math.sin(a),Math.cos(a));arah=['⬆️','↖️','⬅️','↙️','⬇️','↘️','➡️','↗️'][((Math.round(n/(Math.PI/4))%8)+8)%8]+' '+HALTE[sasar][0]+' '+Math.round(jarak(sasar))+' m';}
  hd.textContent=arah+' • 👥 '+K.naik.length+'/7 • 👛 '+rp(dompet())+' • '+(Math.abs(K.v)*3.6|0)+' km/j';
}
function kameraKota(){
  const c=G.state.camera,f={x:-Math.sin(K.h),z:-Math.cos(K.h)},a=K.h+geser;if(!pg&&sx===null&&Math.abs(K.v)>1)geser*=.96;
  const fov=kamM?80:65;if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix();}
  if(kamM){K.car.updateMatrixWorld();const m=K.car.localToWorld(new THREE.Vector3(.6,2.45,-1.75));c.position.copy(m);c.lookAt(m.x-Math.sin(a)*10,m.y-1.5,m.z-Math.cos(a)*10);}
  else{c.position.set(K.x+Math.sin(a)*15,8,K.z+Math.cos(a)*15);c.lookAt(K.x+f.x*3,2,K.z+f.z*3);}
}
const gerakLama=G.updatePlayer,kamLama=G.updateCamera;
G.updatePlayer=function(dt){if(!jalanW)return gerakLama.call(this,dt);kemudi(dt);};
G.updateCamera=function(dt){if(!jalanW)return kamLama.call(this,dt);kameraKota();};
setInterval(()=>{if(antre&&G.state.playerObj&&!G.state.introActive)buka();if(jalanW)naik.style.display='none';},500);
/* ===== NPC AI (selain guru dan kepala sekolah) ===== */
const AI=['kantin','perpustakaan','murid','petani','pengaji'];
const acak=a=>a[Math.random()*a.length|0];
const otak=n=>n.otak||(n.otak={x:n.obj.position.x,z:n.obj.position.z,diam:Math.random()*4,tuju:null,fase:0,sapa:0,temu:0,log:[]});
function pikir(n,pesan){
  const o=otak(n),s=G.state,t=(s.gameTime||0)%1440,waktu=t<660?'pagi':t<900?'siang':t<1080?'sore':'malam',q=(pesan||'').toLowerCase();
  const kerja={kantin:'melayani jajanan di kantin',perpustakaan:'merapikan buku',murid:'belajar dan bermain',petani:'merawat padi',pengaji:'murajaah Al-Qur’an'}[n.role];
  if(!q)return 'Assalamu’alaikum'+(o.temu?', ketemu lagi':'')+'! Selamat '+waktu+', '+(s.nickname||'Kak')+'.';
  if(/nama|siapa/.test(q))return 'Saya '+n.name+'.';
  if(/lagi apa|sedang|kerja/.test(q))return 'Saya lagi '+kerja+'.';
  if(/angkot/.test(q))return 'Angkot birunya ada di dekat saung sawah. Coba narik, lumayan buat uang jajan!';
  if(/uang|duit/.test(q))return 'Cari rezeki halal: narik angkot, ikut kuis, atau selesaikan quest.';
  if(/cuaca|hujan/.test(q))return 'Sekarang cuacanya '+(s.weather||'cerah')+'.';
  if(/salam|assalam|halo|hai/.test(q))return 'Wa’alaikumussalam! Apa kabar?';
  return acak(['Menarik juga. Ceritakan lagi, dong.','Hmm, saya pikirkan dulu ya.','Insya Allah bisa. Semangat!']);
}
/* ===== chat AI, ikut pemain, emote ===== */
const PERINTAH=[[/berhenti|stop|tunggu|jangan ikut|diam di/i,'berhenti'],[/ikut|follow|temani|sini|ayo/i,'ikut'],[/lompat|loncat/i,'lompat'],[/putar|muter/i,'putar'],[/salam|lambai|dadah|hai|halo/i,'salam'],[/tari|joget|goyang/i,'tari'],[/jongkok|duduk|hormat|tunduk/i,'jongkok']];
const KASAR=/anjing|bangsat|goblok|tolol|kontol|memek|ngentot|porn|bokep|\bseks|\bsex|narkoba|\bjudi|\bslot\b/i,BAHAYA=/bunuh diri|ingin mati|mau mati|melukai diri/i;
function lakukan(n,a){const o=otak(n);if(a==='ikut'){o.ikut=true;o.tuju=null;}else if(a==='berhenti'){o.ikut=false;o.x=n.obj.position.x;o.z=n.obj.position.z;o.lx=undefined;}else if(a&&a!=='tidak')o.aksi={a,t:0,y:n.obj.position.y,r:n.obj.rotation.y};}
let aiTerakhir=0,lawan=null;
async function mintaAI(n,pesan){
  const o=otak(n);if(Date.now()-aiTerakhir<46000)return null;aiTerakhir=Date.now();
  const sistem='Kamu '+n.name+', karakter '+n.role+' di game Sekolah Al Hijrah untuk anak-anak. Jawab bahasa Indonesia, sopan, maksimal 2 kalimat pendek. Tolak topik dewasa, kekerasan, politik, dan jangan meminta data pribadi. Akhiri dengan satu tag: [AKSI:ikut|berhenti|lompat|putar|salam|tari|jongkok|tidak] sesuai permintaan pemain.';
  const riwayat=o.log.slice(-3).flatMap(l=>[{role:'user',content:l.pesan},{role:'assistant',content:l.balas}]);
  try{const r=await fetch(window.AI_NPC_URL||'https://text.pollinations.ai/openai',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(15000),body:JSON.stringify({model:'openai-fast',max_tokens:400,messages:[{role:'system',content:sistem},...riwayat,{role:'user',content:pesan}]})});
    if(!r.ok)return null;const t=(await r.json()).choices[0].message.content||'';const a=(t.match(/\[AKSI:(\w+)\]/)||[])[1];const bersih=t.replace(/\[AKSI:[^\]]*\]?/g,'').trim().slice(0,300);
    return bersih&&!KASAR.test(bersih)?{t:bersih,a}:null;}catch(e){return null;}
}
const gaya=el('style','#cn{position:fixed;left:50%;transform:translateX(-50%);bottom:8px;width:min(94vw,520px);z-index:100001;display:none;flex-direction:column;gap:6px;padding:10px;border-radius:18px;border:2px solid #4ade80;background:#06241aee;color:#fff;font-weight:700}#cn .log{max-height:28vh;overflow-y:auto;font-size:14px}#cn .log div{margin:4px 0;white-space:pre-wrap}#cn .br{display:flex;gap:5px;flex-wrap:wrap}#cn button,#ng{border:1px solid #4ade80;border-radius:12px;background:#166534;color:#fff;font-weight:800;padding:8px 10px}#cn input{flex:1;min-width:0;padding:10px;border-radius:12px;border:0;font-size:16px}#ng{position:fixed;left:50%;transform:translateX(-50%);bottom:110px;z-index:900;display:none;padding:12px 18px}',document.head);
const cn=el('div','',document.body);cn.id='cn';
const kepala=el('div','',cn),log=el('div','',cn),br=el('div','',cn),ketik=el('div','',cn);kepala.className=ketik.className=br.className='br';log.className='log';
const judulC=el('b','',kepala);el('button','✕',kepala).onclick=()=>{cn.style.display='none';};
const inpC=el('input','',ketik);inpC.placeholder='Ketik pesan atau perintah…';inpC.maxLength=150;
['keydown','keyup'].forEach(ev=>inpC.addEventListener(ev,e=>{e.stopPropagation();if(ev==='keydown'&&e.key==='Enter')kirimChat(inpC.value);}));
el('button','Kirim',ketik).onclick=()=>kirimChat(inpC.value);
[['🚶 Ikut aku','ikut aku'],['✋ Berhenti','berhenti'],['⬆️ Lompat','lompat'],['👋 Salam','salam'],['💃 Tari','tari'],['🌀 Putar','putar']].forEach(([t,p])=>el('button',t,br).onclick=()=>kirimChat(p));
const baris=t=>{const d=el('div',t,log);log.scrollTop=1e6;return d;};
async function kirimChat(p){
  const n=lawan;p=p.trim().slice(0,150);if(!n||!p)return;inpC.value='';baris('Kamu: '+p);
  if(BAHAYA.test(p)){baris(n.name+': Aku peduli sama kamu. Tolong ceritakan sekarang ke orang tua, guru, atau orang dewasa yang kamu percaya, ya.');return;}
  if(KASAR.test(p)){baris(n.name+': Yuk, pakai kata-kata yang baik.');return;}
  const perintah=(PERINTAH.find(x=>x[0].test(p))||[])[1];if(perintah)lakukan(n,perintah);
  const tunggu=baris(n.name+': …'),ai=await mintaAI(n,p);
  const balas=ai?ai.t:perintah?(perintah==='berhenti'?'Oke, aku berhenti di sini.':'Siap, aku lakukan!'):pikir(n,p);
  if(ai&&!perintah)lakukan(n,ai.a);
  tunggu.textContent=n.name+(ai?' (AI): ':' (offline): ')+balas;log.scrollTop=1e6;otak(n).log.push({pesan:p,balas});ucap(balas);
}
function tanya(n){if(lawan!==n)log.textContent='';lawan=n;judulC.textContent='💬 '+n.name;cn.style.display='flex';}
const ng=el('button','',document.body);ng.id='ng';let dekatN=null,sblm=performance.now();ng.onclick=()=>dekatN&&tanya(dekatN);
(function gerak(now){
  requestAnimationFrame(gerak);const dt=Math.min(.05,((now||sblm)-sblm)/1000);sblm=now||sblm;
  const s=G.state,p=s.playerObj&&s.playerObj.position;if(!p||!s.scene)return;dekatN=null;let jd=3.5;
  (s.npcs||[]).forEach((n,i)=>{
    if(!AI.includes(n.role)||!n.obj)return;const o=otak(n),a=n.obj.position,dx=p.x-a.x,dz=p.z-a.z,j=Math.hypot(dx,dz);
    if(j<jd&&Math.abs(p.y-a.y)<2&&s.playerObj.visible){jd=j;dekatN=n;}
    const x=o.aksi;
    if(x){x.t+=dt;const u=n.obj.userData;
      if(x.a==='lompat')a.y=x.y+Math.abs(Math.sin(x.t*6))*.9;
      else if(x.a==='putar')n.obj.rotation.y=x.r+x.t*7;
      else if(x.a==='salam'){if(u.armR)u.armR.rotation.x=-2.6+Math.sin(x.t*12)*.4;}
      else if(x.a==='tari'){a.y=x.y+Math.abs(Math.sin(x.t*8))*.2;n.obj.rotation.y=x.r+Math.sin(x.t*5)*.8;if(u.armL)u.armL.rotation.x=-2+Math.sin(x.t*8);if(u.armR)u.armR.rotation.x=-2-Math.sin(x.t*8);}
      else if(x.a==='jongkok')n.obj.rotation.x=.45;
      if(x.t>2.5){a.y=x.y;n.obj.rotation.x=0;n.obj.rotation.y=x.r;[u.armL,u.armR].forEach(l=>l&&(l.rotation.x=0));o.aksi=null;o.lx=undefined;}
    }else if(o.ikut){
      const sela=1.8+(i%3)*.7;
      if(j>30){a.set(p.x-1.5,p.y,p.z-1.5);}
      else if(j>sela){const l=Math.min(j-sela,(j>6?9:5)*dt);a.x+=dx/j*l;a.z+=dz/j*l;a.y+=(p.y-a.y)*Math.min(1,dt*6);G.animateWalk(n.obj,o.fase+=dt*10,true);}else G.animateWalk(n.obj,0,false);
      n.obj.rotation.y=Math.atan2(dx,dz);n.x=a.x;n.z=a.z;
    }
  });
  ng.style.display=dekatN&&cn.style.display!=='flex'&&!s.dialogActive?'block':'none';if(dekatN)ng.textContent='💬 Ngobrol dengan '+dekatN.name;
})();
const lama=G.getDialog;
G.getDialog=function(n){const d=lama.apply(this,arguments);if(d&&AI.includes(n.role)){d.choices=d.choices||[];d.choices.unshift({label:'💭 Ngobrol bebas (AI)',special:true,action:()=>{this.closeDialog();tanya(n);}});}return d;};
setInterval(()=>{
  const s=G.state,p=s.playerObj&&s.playerObj.position;
  naik.style.display=p&&Math.hypot(p.x-97,p.z-39)<6.5&&L.style.display!=='block'?'block':'none';
  if(!s.scene||!p||document.hidden||L.style.display==='block')return;
  (s.npcs||[]).forEach(n=>{
    if(!AI.includes(n.role)||n.role==='pengaji'||!n.obj)return;
    const o=otak(n),a=n.obj.position;
    if(o.ikut||o.aksi)return;
    if(o.lx!==undefined&&Math.hypot(a.x-o.lx,a.z-o.lz)>.05){o.diam=10;o.tuju=null;o.x=a.x;o.z=a.z;}
    const dx=p.x-a.x,dz=p.z-a.z,j=Math.hypot(dx,dz);o.sapa-=.1;o.diam-=.1;
    if(j<3.5&&Math.abs(p.y-a.y)<2){
      n.obj.rotation.y=Math.atan2(dx,dz);G.animateWalk(n.obj,0,false);o.tuju=null;
      if(o.sapa<0&&!s.dialogActive){const t=pikir(n);o.sapa=60;G.showToast(n.name+': '+t);ucap(t);}
    }else if(o.tuju){
      const vx=o.tuju.x-a.x,vz=o.tuju.z-a.z,r=Math.hypot(vx,vz),nx=a.x+vx/r*.09,nz=a.z+vz/r*.09;
      const tabrak=(s.collidables||[]).some(c=>c.position&&Math.abs(nx-c.position.x)<(c.w||0)+.2&&Math.abs(nz-c.position.z)<(c.d||0)+.2);
      if(r<.15||tabrak){o.tuju=null;o.diam=2+Math.random()*5;G.animateWalk(n.obj,0,false);}
      else{a.x=nx;a.z=nz;n.x=nx;n.z=nz;n.obj.rotation.y=Math.atan2(vx,vz);G.animateWalk(n.obj,o.fase+=.6,false);}
    }else if(o.diam<0){const r=n.role==='petani'?3:n.role==='murid'?2.5:1;o.tuju={x:o.x+(Math.random()*2-1)*r,z:o.z+(Math.random()*2-1)*r};}
    o.lx=a.x;o.lz=a.z;
  });
},100);
})();
