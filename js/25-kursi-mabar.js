
(function(){
if(typeof Game==='undefined'||!window.THREE)return;
const make=Game.createCharacter;
Game.createCharacter=function(){
  const g=make.apply(this,arguments),f=g.userData.faceGroup;
  if(f)f.children.filter(c=>c.geometry&&c.geometry.type==='CircleGeometry').forEach(c=>f.remove(c));
  return g;
};
const kanvas=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c;};
const acak=a=>a[Math.random()*a.length|0];
const rumput=()=>kanvas(512,512,c=>{
  c.fillStyle='#78c257';c.fillRect(0,0,512,512);
  for(let y=0;y<4;y++)for(let x=0;x<4;x++)if((x+y)%2){c.fillStyle='rgba(255,255,200,.07)';c.fillRect(x*128,y*128,128,128);}
  for(let i=0;i<900;i++){const x=8+Math.random()*496,y=10+Math.random()*494;c.strokeStyle=acak(['#5aa53f','#98da68','#68b44a']);c.lineWidth=2.5;c.lineCap='round';
    c.beginPath();c.moveTo(x-4,y-6);c.lineTo(x,y);c.lineTo(x+4,y-7);c.stroke();}
  for(let i=0;i<34;i++){const x=10+Math.random()*492,y=10+Math.random()*492;c.fillStyle=acak(['#fff8e1','#ffd54f','#b9a6ff']);
    for(let k=0;k<5;k++){c.beginPath();c.arc(x+Math.cos(k*1.26)*4,y+Math.sin(k*1.26)*4,3,0,7);c.fill();}
    c.fillStyle='#ff9f43';c.beginPath();c.arc(x,y,2.5,0,7);c.fill();}
});
const batu=()=>kanvas(256,128,c=>{
  c.fillStyle='#a98f68';c.fillRect(0,0,256,128);
  for(let r=0;r<4;r++)for(let q=-1;q<8;q++){const x=q*32+(r%2)*16,y=12+r*26;
    [x,x+256].forEach(px=>{if(q<0&&px<0)return;});
    const col=['#efe0bd','#e3cd9f','#d9bd8b','#f4e8cb'][(q+8+r*3)%4];
    [-256,0,256].forEach(dx=>{c.fillStyle=col;c.beginPath();c.moveTo(x+dx+7,y+1);c.lineTo(x+dx+25,y+1);c.lineTo(x+dx+31,y+13);c.lineTo(x+dx+25,y+24);c.lineTo(x+dx+7,y+24);c.lineTo(x+dx+1,y+13);c.closePath();c.fill();});}
  [2,118].forEach(y=>{c.fillStyle='#1f8a70';c.fillRect(0,y,256,8);c.fillStyle='#f4c567';for(let x=8;x<256;x+=32){c.beginPath();c.arc(x,y+4,3,0,7);c.fill();}});
});
const tanah=()=>{
  const sc=Game.state.scene,lama=Game._dirtTex&&Game._dirtTex.image,baru=batu(),hijau=rumput();let dasar=null;
  const ganti=(t,img)=>{t.image=img;t.needsUpdate=true;};
  sc.traverse(o=>{const m=o.material,p=o.geometry&&o.geometry.parameters;if(!m||Array.isArray(m)||!m.map)return;
    if(lama&&m.map.image===lama)ganti(m.map,baru);
    else if(p&&p.width===300&&p.height===300){if(!m.transparent&&!dasar){dasar=m;ganti(m.map,hijau);}else{m.transparent=true;m.opacity=.18;}}});
};
const kelas=()=>{
  const s=Game.state,list=(s.chairs||[]).filter(c=>/Kursi (kelas|mabar)/.test(c.label));if(!list.length)return;
  const obj=new THREE.Object3D();
  const set=(geo,warna,letak,meja)=>{const im=new THREE.InstancedMesh(geo,Game._getMat(warna),list.length*letak.length);let n=0;
    list.forEach(c=>{const z=meja?c.z-(c.label==='Kursi mabar'?.9:.8):c.z;letak.forEach(l=>{obj.position.set(c.x+l[0],(c.y||0)+l[1],z+l[2]);obj.rotation.set(l[3]||0,0,0);obj.updateMatrix();im.setMatrixAt(n++,obj.matrix);});});
    im.frustumCulled=false;im.receiveShadow=true;s.scene.add(im);};
  const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),kaki=(x,z,y)=>[[-x,y,-z],[x,y,-z],[-x,y,z],[x,y,z]];
  set(B(1.54,.07,1),0xc98b4a,[[0,.835,0]],1);
  set(B(1.58,.035,1.04),0x7a4a24,[[0,.792,0]],1);
  set(B(1.38,.55,.07),0xa86b34,[[0,.46,-.37]],1);
  set(B(1.1,.14,.6),0x8a5528,[[0,.69,0]],1);
  set(new THREE.CylinderGeometry(.04,.04,.8,8),0x0f766e,kaki(.68,.4,.4),1);
  set(B(.3,.03,.4),0xfffaf0,[[-.17,.885,.08],[.14,.885,.08]],1);
  set(B(.025,.035,.42),0x1f8a50,[[-.015,.89,.08]],1);
  set(new THREE.CylinderGeometry(.018,.018,.34,6),0xffc933,[[.48,.89,.12,Math.PI/2]],1);
  set(B(.76,.07,.74),0xc98b4a,[[0,.52,0]]);
  set(B(.6,.05,.56),0x19a596,[[0,.57,-.02]]);
  set(new THREE.CylinderGeometry(.035,.035,.52,8),0x0f766e,kaki(.32,.3,.26));
  set(B(.07,.6,.09),0x7a4a24,[[-.36,.82,.35],[.36,.82,.35]]);
  set(B(.74,.14,.09),0xc98b4a,[[0,.82,.35],[0,1.04,.35]]);
  set(new THREE.CylinderGeometry(.39,.39,.08,24,1,false,Math.PI/2,Math.PI),0xc98b4a,[[0,1.11,.35,Math.PI/2]]);
  set(new THREE.SphereGeometry(.05,8,6),0xf4c567,[[0,1.3,.4]]);
};
const awal=Game.initWorld;
Game.initWorld=function(){
  const r=awal.apply(this,arguments);
  try{tanah();kelas();}catch(e){console.warn('tampilan',e);}
  return r;
};
})();
