
(function(){
if(typeof Game==='undefined'||!window.THREE)return;
const put=(p,geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;p.add(m);return m;};
const C=c=>Game._cmat(c,true),ball=r=>new THREE.SphereGeometry(r,10,8),box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const kokoMat=[0xf7f5ef,0x1c1c22],benang=[0xc9a227,0xe8c766];
let n=0,mode=+(localStorage.getItem('koko_warna')||0);
const make=Game.createCharacter;
Game.createCharacter=function(opts){
  const g=make.apply(this,arguments),o=opts||{},u=g.userData,hat=String(o.hat||''),face=u.faceGroup;
  const hijab=hat.startsWith('kerudung'),female=hijab||o.gender==='female';
  if(female&&face){
    const gelap=Game._cbasic(0x241008),bibir=Game._cbasic(0xe0567a);
    [-1,1].forEach(s=>{const l=put(face,new THREE.TorusGeometry(.078,.009,5,16,2.4),gelap,s*.125,.008,.092);l.rotation.z=.37;
      put(face,box(.045,.011,.008),gelap,s*.208,.05,.075).rotation.z=s*.7;});
    if(u.mouth){u.mouth.material=bibir;u.mouth.scale.set(1.2,.85,1);}
    put(face,ball(.02),bibir,0,-.11,.036).scale.set(1.5,.55,.5);
    const eyes=face.children.filter(e=>e.geometry&&e.geometry.type==='SphereGeometry'&&Math.abs(e.position.y)<.03&&Math.abs(e.position.x)>.09&&Math.abs(e.position.x)<.16);
    eyes.forEach(e=>e.scale.multiplyScalar(1.14));
    const tinggi=eyes.map(e=>e.scale.y),jeda=Math.random()*4000;
    if(u.head)u.head.onBeforeRender=()=>{const k=(performance.now()+jeda)%4000<130?.12:1;eyes.forEach((e,i)=>e.scale.y=tinggi[i]*k);};
    [-1,1].forEach(s=>{put(face,ball(.012),Game._cbasic(0xffffff),s*.125+.022,-.038,.097);
      put(face,new THREE.CircleGeometry(.045,16),Game._cbasic(0xff6f8e,{opacity:.4}),s*.205,-.075,.075).scale.y=.6;});
  }
  if(hijab){
    g.children.filter(c=>{const p=c.geometry&&c.geometry.parameters,y=c.position.y;if(!p)return false;
      return (Math.abs(y-1.98)<.01&&c.position.z>.1)||(Math.abs(y-2)<.01&&p.openEnded)||(Math.abs(y-2.2)<.01&&(c.position.x===.14||p.radius===.34));}).forEach(c=>g.remove(c));
    const top=g.children.find(c=>c.geometry&&c.geometry.parameters&&c.geometry.parameters.radius===.44);
    const col=top?top.material.color.getHex():0xe8a0b8,muda=new THREE.Color(col).lerp(new THREE.Color(0xffffff),.5).getHex(),parts=[];
    const geo=new THREE.LatheGeometry([[.57,1.52],[.54,1.7],[.47,1.98],[.41,2.18],[.35,2.3],[.31,2.4]].map(a=>new THREE.Vector2(a[0],a[1])),48);
    const v=geo.attributes.position;
    for(let i=0;i<v.count;i++){const y=v.getY(i),t=Math.atan2(v.getX(i),v.getZ(i)),k=Math.max(0,(2.2-y)/.7),w=1+Math.sin(t*9)*.035*k;
      v.setX(i,v.getX(i)*w);v.setZ(i,v.getZ(i)*w);if(y<1.6)v.setY(i,y-Math.max(0,Math.cos(t))*.14);}
    geo.computeVertexNormals();
    const kain=put(g,geo,C(col),0,0,0);kain.scale.z=.84;parts.push(kain);
    const inner=put(g,new THREE.TorusGeometry(.292,.026,10,40),C(muda),0,2.66,.33);inner.scale.set(1,1.2,1);parts.push(inner);
    [[.2,2.13,.335],[.29,2.9,.28]].forEach(f=>{for(let k=0;k<5;k++)parts.push(put(g,ball(.03),C(0xfffaf0),f[0]+Math.cos(k*1.257)*.038,f[1]+Math.sin(k*1.257)*.038,f[2]));
      parts.push(put(g,ball(.024),C(0xffc933),f[0],f[1],f[2]+.025));});
    const cadar=new THREE.Group(),cm=new THREE.MeshLambertMaterial({color:0x1c1c22,side:THREE.DoubleSide});
    put(cadar,new THREE.CylinderGeometry(.435,.475,.4,32,1,true,-1.05,2.1),cm,0,2.37,0);
    put(cadar,new THREE.CylinderGeometry(.442,.442,.03,32,1,true,-1.6,3.2),cm,0,2.575,0);
    cadar.visible=false;g.add(cadar);parts.push(cadar);u.cadar={grup:cadar,mat:cm};
    if(u.headParts)u.headParts.push(...parts.filter(p=>p!==cadar));
  }
  if(!female){
    const i=(o.outfit===0x1c1c22||o.outfit===0x111111)?1:n++%2,mat=Game._cmat(kokoMat[i]).clone(),trim=Game._cbasic(benang[i]).clone(),koko=new THREE.Group();
    const badan=put(koko,new THREE.CylinderGeometry(.33,.39,1.08,28,1,true),mat,0,1.76,0);badan.scale.z=.84;
    put(koko,new THREE.CylinderGeometry(.145,.17,.12,24,1,true),mat,0,2.34,0);
    put(koko,new THREE.CylinderGeometry(.2,.33,.1,28,1,true),mat,0,2.29,0).scale.z=.84;
    put(koko,box(.085,.62,.02),mat,0,1.99,.318);
    [-.05,.05].forEach(x=>put(koko,box(.012,.62,.012),trim,x,1.99,.33));
    for(let k=0;k<4;k++)put(koko,ball(.019),trim,0,2.22-k*.15,.335);
    put(koko,box(.13,.012,.012),trim,-.16,2.02,.29);
    put(koko,new THREE.TorusGeometry(.388,.012,5,36),trim,0,1.23,0).rotation.x=Math.PI/2;
    koko.children[koko.children.length-1].scale.y=.84;
    g.add(koko);
    const baju=[];
    [u.armL,u.armR].forEach(a=>{if(!a||!a.children[1])return;const lama=a.children[1].material;a.children.forEach(m=>{if(m.material===lama){m.material=mat;baju.push(m);}});});
    u.koko={mat,trim,grup:koko,i};
  }
  return g;
};
const CADAR=[null,0x1c1c22,0xf7f5ef,0x1f3057,0x6e1f36,0x7d9b76,0xd98ca0,0x6c4a8b];
let cad=+(localStorage.getItem('cadar_warna')||0);
const wadah=document.createElement('div');
wadah.style.cssText='padding:10px 4px;text-align:center;color:#fff8e7;font:600 14px Fredoka,sans-serif';
const baris=(judul,daftar,pilih,klik)=>{const d=document.createElement('div');d.style.margin='6px 0';d.append(judul);const r=document.createElement('div');r.style.cssText='display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:6px';
  daftar.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.textContent=c===null?'✕':'';b.setAttribute('aria-label',judul+' '+i);
    b.style.cssText='width:40px;height:40px;border-radius:50%;min-height:40px;color:#fff;background:'+(c===null?'#555':'#'+c.toString(16).padStart(6,'0'));
    b.onclick=()=>{klik(i);tandai();};r.appendChild(b);});
  d.appendChild(r);wadah.appendChild(d);return()=>[...r.children].forEach((b,i)=>b.style.border=i===pilih()?'4px solid #ffd257':'2px solid #fff6');};
const simpan=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
const t1=baris('Cadar (perempuan)',CADAR,()=>cad,i=>{cad=i;simpan('cadar_warna',i);});
const t2=baris('Koko polos (laki-laki)',kokoMat,()=>mode,i=>{mode=i;simpan('koko_warna',i);});
const tandai=()=>{t1();t2();};tandai();
const aksi=document.querySelector('#outfitModal .of-actions');if(aksi)aksi.before(wadah);
setInterval(()=>{const st=Game.state;[st.playerObj,st.previewChibi].forEach(p=>{if(!p)return;const k=p.userData.koko,c=p.userData.cadar;
  if(k){k.mat.color.setHex(kokoMat[mode]);k.trim.color.setHex(benang[mode]);}
  if(c){c.grup.visible=cad>0;if(cad)c.mat.color.setHex(CADAR[cad]);}});},150);
})();
