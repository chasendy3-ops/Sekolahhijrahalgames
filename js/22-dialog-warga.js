
(function(){
if(typeof Game==='undefined'||!window.THREE)return;
const $=id=>document.getElementById(id);
const wrap=(n,f)=>{const o=Game[n];if(o)Game[n]=function(...a){return f.call(this,o,a);};};
const L=c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide});
const put=(p,geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,L(c));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m;};
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ball=(r,...a)=>new THREE.SphereGeometry(r,...a);

wrap('createCharacter',function(o,a){
  const g=o.apply(this,a),opt=a[0]||{},hat=String(opt.hat||''),female=opt.gender==='female'||hat.startsWith('kerudung'),u=g.userData;
  if(female){
    const c=opt.outfit!==undefined&&typeof opt.outfit==='number'?opt.outfit:0x57336f;
    put(g,new THREE.CylinderGeometry(.27,.52,1.25,24,1,true),c,0,.84,0);
    put(g,new THREE.TorusGeometry(.515,.022,6,32),0xffc933,0,.25,0).rotation.x=Math.PI/2;
  }
  return g;
});

const hias=(r,col)=>{
  const g=r&&r.group;if(!g)return r;
  const b=new THREE.Box3().setFromObject(g),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
  [-1,1].forEach(d=>{const z=c.z+d*(s.z/2-.05);
    put(g,box(s.x*.82,.11,.04),col,c.x,1.2,z);put(g,box(s.x*.6,.05,.04),0xffc933,c.x-.4,1.04,z);
    const l=put(g,ball(.13,10,8),0xfff6c0,b.max.x-.08,.95,c.z+d*s.z*.3);l.material.emissive.setHex(0xffe08a);});
  [-1,1].forEach(d=>put(g,box(s.x*.45,.07,.07),0x2b2350,c.x,b.max.y+.08,c.z+d*s.z*.25));
  [['#ff8a3d',-.12],['#19b5a5',.12]].forEach(k=>put(g,box(.55,.35,s.z*.4),k[0],c.x+s.x*k[1],b.max.y+.28,c.z));
  return r;
};
wrap('_buildModernBus',function(o){return hias(o.call(this),0xff8a3d);});
wrap('_buildModernCar',function(o){return hias(o.call(this),0x2b2350);});

const homes=[];let near=null;
function rumah(x,z,i){
  const s=Game.state,warna=[0xffe1b0,0xbfe8df,0xf6c1c7,0xd8cdf5][i],atap=[0xb4532a,0x2f6f68,0x8a3552,0x4d3f86][i];
  const wall=(px,py,pz,w,h,d,solid)=>{put(s.scene,box(w,h,d),warna,px,py,pz);if(solid)s.collidables.push({position:{x:px,z:pz},w:w/2,d:d/2});};
  put(s.scene,box(7,.06,6),0xa9744a,x,.04,z);
  wall(x,2,z+3,7,4,.25,1);wall(x-3.5,2,z,.25,4,6,1);wall(x+3.5,2,z,.25,4,6,1);
  [-1,1].forEach(d=>{wall(x+d*2.2,2,z-3,2.6,4,.25,1);put(s.scene,box(1,.9,.05),0x8fd6ff,x+d*2.2,2.3,z-3.15);put(s.scene,box(.08,.9,.07),0x6b4423,x+d*2.2,2.3,z-3.18);});
  wall(x,3.7,z-3,1.8,.6,.25);
  const r=put(s.scene,new THREE.ConeGeometry(5.6,2.4,4),atap,x,5.2,z);r.rotation.y=Math.PI/4;r.scale.z=.9;
  const hinge=new THREE.Group();hinge.position.set(x-.9,0,z-3);s.scene.add(hinge);
  put(hinge,box(1.8,3.4,.12),0x6b4423,.9,1.7,0);put(hinge,ball(.08,8,6),0xffc933,1.55,1.6,-.12);
  const door={userData:{open:false}};
  s.collidables.push({position:{x,z:z-3},w:.9,d:.15,isDoor:true,doorRef:door});
  put(s.scene,box(2.4,.05,2),0x19b5a5,x+1,.1,z+.6);put(s.scene,box(1,.5,.7),0x8a5a2e,x+1,.35,z+.6);
  put(s.scene,box(1.6,.5,2.4),0xfff3dc,x-2.4,.32,z+1.4);put(s.scene,box(1.2,.2,.6),0xe4577a,x-2.4,.66,z+2.2);
  const d=[['Bu Aminah','female','kerudung_hijau',0x2f6f68],['Pak Harun','male','peci_hitam',0x2b6cb0],['Nisa','female','kerudung_ungu',0x8a3552],['Kakek Umar','male','peci_putih',0x57336f]][i];
  const npc=Game.createCharacter({gender:d[1],hat:d[2],outfit:d[3],acc:'none',age:i===3?'tua_putih':i===2?'remaja':'dewasa'});
  npc.position.set(x+1.6,0,z+1.7);npc.rotation.y=Math.PI;s.scene.add(npc);
  put(s.scene,box(.2,2.2,.2),0x6b4423,x-4,1.1,z-4);put(s.scene,ball(.28,10,8),0xffd58a,x-4,2.35,z-4).material.emissive.setHex(0xff9a2e);
  homes.push({x,z,nama:d[0],npc,hinge,door});
}
function tanya(h){
  const p=$('izin');p.style.display='block';
  p.innerHTML='<b>'+h.nama+'</b><p>Siapa di luar, ya?</p><button>Assalamualaikum, boleh saya masuk?</button><button>Langsung masuk saja</button><button>Pamit dulu</button>';
  const b=p.querySelectorAll('button');
  b[0].onclick=()=>{h.door.userData.open=true;p.style.display='none';Game.showToast(h.nama+': Waalaikumsalam, silakan masuk!');};
  b[1].onclick=()=>{p.querySelector('p').textContent='Eh, ucapkan salam dan izin dulu, Nak.';};
  b[2].onclick=()=>p.style.display='none';
}
wrap('initWorld',function(o,a){const r=o.apply(this,a);homes.length=0;[-30,-16,16,30].forEach((x,i)=>rumah(x,60,i));return r;});
wrap('updateDoorAnimations',function(o,a){
  o.apply(this,a);
  const s=this.state,p=s.playerObj&&s.playerObj.position;if(!p)return;
  const t=performance.now()/1000;near=null;
  homes.forEach(h=>{
    const dist=Math.hypot(p.x-h.x,p.z-(h.z-3)),inside=Math.abs(p.x-h.x)<3.5&&Math.abs(p.z-h.z)<3;
    if(dist>6&&!inside)h.door.userData.open=false;
    if(dist<2.6&&!h.door.userData.open&&p.z<h.z-3)near=h;
    h.hinge.rotation.y+=((h.door.userData.open?1.8:0)-h.hinge.rotation.y)*.1;
    const n=h.npc,u=n.userData;
    if(Math.hypot(p.x-n.position.x,p.z-n.position.z)<7){
      n.rotation.y=Math.atan2(p.x-n.position.x,p.z-n.position.z);
      if(u.armR){u.armR.rotation.z=inside?2.4+Math.sin(t*6)*.3:0;}
    }else if(u.armR)u.armR.rotation.z=0;
  });
  if(!near)$('izin').style.display='none';
  $('ketuk').style.display=near&&$('izin').style.display!=='block'?'block':'none';
});
$('ketuk').onclick=()=>near&&tanya(near);
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e'&&near&&!/INPUT|TEXTAREA/.test(e.target.tagName))tanya(near);});

let ramp=0;
wrap('updatePlayer',function(o,a){
  const s=this.state,p=s.playerObj;
  if(!p)return o.apply(this,a);
  if(s._fp!==p){s._fp=p;s.camMode='first';s.camPitch=0;const c=$('camMode');if(c)c.value='first';}
  const j=s.joystick,k=s.keys,jm=Math.hypot(j.x,j.y),x=p.position.x,z=p.position.z,run=s.running;
  s.running=run||!!k.shift||jm>.97;
  o.apply(this,a);
  const fast=s.running;s.running=run;
  const dx=p.position.x-x,dz=p.position.z-z,d=Math.hypot(dx,dz),dt=a[0]||.016;
  ramp=d>.001?Math.min(1,ramp+dt*5):0;
  const f=ramp*(jm>.15?Math.max(.4,Math.min(1,jm)):1);
  if(d<1){p.position.x=x+dx*f;p.position.z=z+dz*f;}
  s._v=d>.001?(fast?6.5:3.2)*f:0;
});
wrap('updateCamera',function(o,a){
  o.apply(this,a);
  const s=this.state;
  if(s.camMode!=='first'||!s.camera)return;
  const v=s._v||0;
  s.camera.position.y+=Math.sin((s.walkPhase||0)*2)*.012*v;
  const fov=v>4.5?86:78;
  if(Math.abs(s.camera.fov-fov)>.3){s.camera.fov+=(fov-s.camera.fov)*.2;s.camera.updateProjectionMatrix();}
});
})();
