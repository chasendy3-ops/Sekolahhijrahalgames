
(function(){const G=Game,old=G.createCharacter;
G.createCharacter=function(o){const g=old.apply(this,arguments);try{
 const M=(c)=>new THREE.MeshLambertMaterial({color:c});
 const fg=g.userData.faceGroup;
 if(fg){[-0.2,0.2].forEach(x=>{const b=new THREE.Mesh(new THREE.CircleGeometry(0.075,12),new THREE.MeshBasicMaterial({color:0xff8aa0,transparent:true,opacity:.55}));b.position.set(x,-0.1,0.1);fg.add(b);});}
 const hat=(o&&o.hat)||'';
 if((o&&o.gender)!=='female'&&(hat.startsWith('peci')||hat==='sorban')&&o.age!=='anak'){
  const cols=[0x1d4e89,0x7a1f2b,0x14532d,0x3b2a1a];const sc=cols[Math.floor(Math.random()*cols.length)];
  const sar=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.36,0.62,16,1,true),M(sc));sar.material.side=THREE.DoubleSide;sar.position.y=1.05;sar.castShadow=true;g.add(sar);
  const bd=new THREE.Mesh(new THREE.TorusGeometry(0.33,0.025,6,16),M(0xe6b422));bd.rotation.x=Math.PI/2;bd.position.y=0.74;g.add(bd);}
 if((o&&o.gender)==='female'||hat.startsWith('kerudung')){
  const sc=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.06,8,16),M(0xffffff));sc.rotation.x=Math.PI/2;sc.position.y=2.2;sc.scale.set(1,1,.8);g.add(sc);}
}catch(e){console.warn('char',e)}return g;};})();
