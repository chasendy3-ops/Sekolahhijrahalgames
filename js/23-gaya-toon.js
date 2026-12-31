
(function(){
if(typeof Game==='undefined'||!window.THREE)return;
Game._toonGrad=function(){
  if(this._toonGradTex)return this._toonGradTex;
  const t=new THREE.DataTexture(new Uint8Array([140,160,205,225,245,255]),6,1,THREE.LuminanceFormat);
  t.generateMipmaps=false;t.needsUpdate=true;return this._toonGradTex=t;
};
let sky,lamps=[];
const oi=Game.initWorld;
Game.initWorld=function(){
  const r=oi.apply(this,arguments),sc=this.state.scene;
  const geo=new THREE.SphereGeometry(400,24,16),pos=geo.attributes.position,col=[],a=new THREE.Color(0xffd6a5),b=new THREE.Color(0x4a86d8),c=new THREE.Color();
  for(let i=0;i<pos.count;i++){c.copy(a).lerp(b,Math.min(1,Math.max(0,pos.getY(i)/170)));col.push(c.r,c.g,c.b);}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  sky=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,transparent:true,depthWrite:false}));
  sky.renderOrder=-1;sc.add(sky);
  const fill=new THREE.DirectionalLight(0x9fb8ff,.22);fill.position.set(-30,20,-25);sc.add(fill);
  const add=(g,color,x,y,z,glow)=>{const m=new THREE.Mesh(g,glow?new THREE.MeshBasicMaterial({color}):new THREE.MeshPhongMaterial({color,shininess:60}));m.position.set(x,y,z);sc.add(m);return m;};
  [-6,6].forEach(x=>{add(new THREE.SphereGeometry(1,24,12,0,6.3,0,1.6),0x14866d,x,6,18);add(new THREE.TorusGeometry(.35,.07,8,24,4.8),0xf4c567,x,7.5,18).rotation.z=2.3;});
  lamps=[-4,-2,0,2,4].map((x,i)=>{const y=4-Math.abs(x)*.08;add(new THREE.CylinderGeometry(.015,.015,4.6-y,5),0x3b2a1a,x,(4.6+y)/2,18);return add(new THREE.OctahedronGeometry(.25),[0xffd36b,0x6ee7d0,0xff9ec4][i%3],x,y,18,true);});
  return r;
};
const od=Game.updateDoorAnimations;
Game.updateDoorAnimations=function(){
  if(od)od.apply(this,arguments);
  const s=this.state,t=performance.now()/1000;
  lamps.forEach((l,i)=>{l.rotation.y=t+i;l.scale.setScalar(1+Math.sin(t*2+i)*.08);});
  if(sky){sky.position.copy(s.camera.position);const L=s.hemi?s.hemi.intensity:1,wx=(s._wx&&s._wx.k)||0;sky.material.opacity=Math.max(0,Math.min(1,(L-.35)*2.5))*(1-wx);}
};
const oc=Game.updateCamera;
Game.updateCamera=function(dt){
  const s=this.state,p=s.playerObj,u=p&&p.userData;
  if(p&&s.camMode==='first'&&!s.sitting&&!u._em&&!(u.armL&&u.armL.rotation.x===-1.15))p.rotation.y=s.camYaw+Math.PI;
  oc.call(this,dt);
  if(s.camera.near!==.08){s.camera.near=.08;s.camera.updateProjectionMatrix();}
};
})();
