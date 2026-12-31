
(function(){
const G=Game;
const VILL=[
 {n:'Bu Siti',g:'female',h:'kerudung_hijau',o:'jubah_hijau',a:'dewasa',x:-5,z:20,say:'Assalamualaikum, Nak!'},
 {n:'Pak Ahmad',g:'male',h:'peci_hitam',o:'koko',a:'dewasa',x:8,z:22,say:'Alhamdulillah, cuaca cerah.'},
 {n:'Ibu Aisyah',g:'female',h:'kerudung_ungu',o:'jubah_biru',a:'dewasa',x:-14,z:26,say:'Mau ke masjid, ya?'},
 {n:'Kak Fadil',g:'male',h:'peci_putih',o:'jubah_putih',a:'remaja',x:15,z:18,say:'Barakallahu fiik!'},
 {n:'Zahra',g:'female',h:'kerudung_kuning',o:'seragam',a:'remaja',x:-9,z:14,say:'Subhanallah, indah ya!'},
 {n:'Pak Yusuf',g:'male',h:'peci_hitam',o:'combo:8a6a3a:1e5a99',a:'dewasa',x:3,z:28,say:'Selamat pagi, Nak.'},
 {n:'Nadia',g:'female',h:'kerudung_merah',o:'seragam',a:'remaja',x:20,z:24,say:'Yuk salat berjamaah!'},
 {n:'Pak Hamzah',g:'male',h:'sorban',o:'jubah_putih',a:'dewasa',x:-20,z:18,say:'Insya Allah, berkah.'}
];
function bubble(t){const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');
 x.fillStyle='rgba(255,252,240,.96)';x.strokeStyle='#e6b422';x.lineWidth=5;x.beginPath();x.roundRect?x.roundRect(6,6,500,66,26):x.rect(6,6,500,66);x.fill();x.stroke();
 x.fillStyle='#0b3d36';x.font='bold 28px Arial';x.textAlign='center';x.fillText(t,256,50);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));
 sp.scale.set(3.4,.64,1);sp.position.y=4.2;sp.visible=false;sp.renderOrder=9;return sp;}
const list=[];
function spawn(){
 const s=G.state;if(!s.scene||list.length)return;
 VILL.forEach((v,i)=>{try{
  const ch=G.createCharacter(Object.assign({gender:v.g,hat:v.h,age:v.a,acc:'none'},G._outfitToOpts(v.o)));
  ch.position.set(v.x,0,v.z);s.scene.add(ch);const b=bubble(v.say);ch.add(b);
  list.push({ch,b,ax:v.x,az:v.z,tx:v.x,tz:v.z,ph:Math.random()*6,wait:Math.random()*3,t:0,wave:0,bob:Math.random()*6});
 }catch(e){console.warn('vill',e)}});
}
function tune(){
 const s=G.state,r=s.renderer;if(!r)return;
 r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
 r.shadowMap.type=THREE.PCFSoftShadowMap;
 r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
 if(s.sun){s.sun.shadow.mapSize.set(2048,2048);s.sun.color.setHex(0xffe2b0);s.sun.intensity=1.25;}
 if(s.hemi){s.hemi.color.setHex(0xcfe8ff);s.hemi.groundColor.setHex(0x7a8f4e);}
 if(s.scene.fog){s.scene.fog.near=45;s.scene.fog.far=170;}
}
const old=G.initWorld;
G.initWorld=function(){const r=old.apply(this,arguments);try{tune();spawn();}catch(e){console.warn('nusa',e)}return r;};
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;
 const s=G.state;if(!s||!s.playerObj||!list.length)return;const p=s.playerObj.position;
 list.forEach(n=>{const c=n.ch,pos=c.position,dx=n.tx-pos.x,dz=n.tz-pos.z,d=Math.hypot(dx,dz);
  const near=Math.hypot(p.x-pos.x,p.z-pos.z);n.bob+=dt*2;
  if(near<7){ // menyapa pemain: hadap, melambai, bubble
   const ty=Math.atan2(p.x-pos.x,p.z-pos.z);let df=ty-c.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));c.rotation.y+=df*Math.min(1,dt*5);
   n.b.visible=true;n.wave+=dt*9;const u=c.userData;
   if(u.armR)u.armR.rotation.x=-2.5;if(u.armR)u.armR.rotation.z=Math.sin(n.wave)*.45;
   ['legL','legR','armL'].forEach(k=>{if(u[k])u[k].rotation.x*=.8});
   if(u.body)u.body.position.y=1.85+Math.sin(n.bob)*.015;
   return;}
  n.b.visible=false;const u=c.userData;if(u.armR)u.armR.rotation.z=0;
  if(d>.3){const sp=1.1*dt;pos.x+=dx/d*sp;pos.z+=dz/d*sp;
   let df=Math.atan2(dx,dz)-c.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));c.rotation.y+=df*Math.min(1,dt*6);
   n.ph+=dt*6;G.animateWalk(c,n.ph,false);}
  else{n.wait-=dt;G.animateWalk(c,0,false);
   if(u.body)u.body.position.y=1.85+Math.sin(n.bob)*.02; // napas
   c.rotation.z=Math.sin(n.bob*.7)*.015; // goyang santai
   if(n.wait<=0){const a=Math.random()*6.28,r=2+Math.random()*4;n.tx=n.ax+Math.cos(a)*r;n.tz=n.az+Math.sin(a)*r;n.wait=2+Math.random()*4;}}
 });
}
requestAnimationFrame(loop);
})();
