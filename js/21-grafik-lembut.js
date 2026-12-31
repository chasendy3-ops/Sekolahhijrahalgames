
(function(){
if(typeof Game==='undefined'||!window.THREE)return;
const touch='ontouchstart' in window;
Object.assign(Game._GFX.default,{soft:true,shadowQ:touch?1024:2048,sunMul:1.12,hemiMul:.9,vignette:.22,css:'saturate(1.18) contrast(1.06)'});
const apply=Game.applyGraphics;
Game.applyGraphics=function(mode,silent){
  apply.call(this,mode,silent);
  const s=this.state;
  if(s.renderer&&s.gfx==='default'){s.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,touch?1.35:1.75));s.renderer.setSize(innerWidth,innerHeight);}
};
const look=Game._applyWeatherLook,warm=new THREE.Color(0xffc978),ground=new THREE.Color(0xc9a46a);
Game._applyWeatherLook=function(){
  look.call(this);
  const s=this.state,k=(s._wx&&s._wx.k)||0;
  if(!s.sun||!s.hemi)return;
  if(s._sunOff)s._sunOff.set(34,48,28);
  if(s.sun.intensity>.6){s.sun.color.lerp(warm,.28*(1-k));s.hemi.groundColor.lerp(ground,.45*(1-k));}
};
const world=Game.initWorld;
Game.initWorld=function(){
  const r=world.apply(this,arguments);
  this.applyGraphics(this.state.gfx||'default',true);
  return r;
};
const geo={disc:new THREE.CircleGeometry(.55,24),collar:new THREE.BoxGeometry(.17,.07,.03),stripe:new THREE.BoxGeometry(.012,.04,.22),band:new THREE.CylinderGeometry(.093,.093,.055,12),dial:new THREE.BoxGeometry(.03,.07,.07)};
const flat=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o>=1});
const mat={disc:flat(0x1b2a18,.28),collar:new THREE.MeshLambertMaterial({color:0x1e9e6a}),stripe:flat(0xffc933,1),band:flat(0x2b2b33,1),dial:flat(0x7fe3ff,1)};
const add=(p,n,x,y,z)=>{const m=new THREE.Mesh(geo[n],mat[n]);m.position.set(x,y,z);p.add(m);return m;};
const make=Game.createCharacter;
Game.createCharacter=function(opts){
  const g=make.call(this,opts),u=g.userData;
  add(g,'disc',0,.04,0).rotation.x=-Math.PI/2;
  [-1,1].forEach(s=>add(g,'collar',s*.09,2.27,.27).rotation.z=s*.5);
  [['legL',-1],['legR',1]].forEach(a=>{if(u[a[0]])add(u[a[0]],'stripe',a[1]*.12,-1.2,.07);});
  if(u.armL){add(u.armL,'band',0,-.71,0);add(u.armL,'dial',-.095,-.71,0);}
  if(u.faceGroup){
    const eyes=u.faceGroup.children.filter(e=>e.geometry&&e.geometry.type==='SphereGeometry'&&Math.abs(e.position.y)<.03&&Math.abs(e.position.x)>.09&&Math.abs(e.position.x)<.16).map(e=>[e,e.scale.y]);
    if(u.head){const off=Math.random()*4000;u.head.onBeforeRender=()=>{const c=(performance.now()+off)%4000<130?.12:1;eyes.forEach(e=>e[0].scale.y=e[1]*c);};}
  }
  return g;
};
})();
