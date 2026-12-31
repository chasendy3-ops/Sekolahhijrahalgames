
(function(){
  const fishState={count:0,lastFish:null,busy:false};
  const toast=(msg)=>{const el=document.getElementById('fishToast');el.textContent=msg;el.style.display='block';clearTimeout(el._t);el._t=setTimeout(()=>el.style.display='none',2600);};
  function addFishingArea(){
    const s=window.Game&&Game.state;if(!s||!s.scene||!window.THREE||s._fishingAdded)return;
    s._fishingAdded=true;
    const group=new THREE.Group();
    const rim=new THREE.Mesh(new THREE.BoxGeometry(13,.65,8),new THREE.MeshLambertMaterial({color:0xe6f5f7}));
    rim.position.set(-30,.28,30);group.add(rim);
    const water=new THREE.Mesh(new THREE.BoxGeometry(11.8,.18,6.8),new THREE.MeshPhongMaterial({color:0x16bdf2,transparent:true,opacity:.88,shininess:90}));
    water.position.set(-30,.64,30);group.add(water);
    const edgeMat=new THREE.MeshLambertMaterial({color:0x9de8ff});
    [[-30,.72,26.55,11.8,.08,.12],[-30,.72,33.45,11.8,.08,.12],[-35.9,.72,30,.12,.08,6.8],[-24.1,.72,30,.12,.08,6.8]].forEach(a=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a[3],a[4],a[5]),edgeMat);m.position.set(a[0],a[1],a[2]);group.add(m);});
    const dock=new THREE.Mesh(new THREE.BoxGeometry(7,.25,4),new THREE.MeshLambertMaterial({color:0x8b5a2b}));
    dock.position.set(-19,.15,30);group.add(dock);
    for(let i=0;i<5;i++){const plank=new THREE.Mesh(new THREE.BoxGeometry(.08,.27,3.9),new THREE.MeshLambertMaterial({color:0x5d351b}));plank.position.set(-22+i*1.5,.3,30);group.add(plank);}
    const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;
    const ctx=signCanvas.getContext('2d');ctx.fillStyle='#064e3b';ctx.fillRect(0,0,512,128);ctx.fillStyle='#fff';ctx.font='bold 42px Arial';ctx.textAlign='center';ctx.fillText('AREA MEMANCING',256,78);
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(5,1.25),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(signCanvas),transparent:true,side:THREE.DoubleSide}));
    sign.position.set(-19,2.2,27.8);group.add(sign);
    for(let i=0;i<7;i++){const fish=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshLambertMaterial({color:[0xffa726,0xffee58,0xff7043][i%3]}));fish.scale.set(1.5,.55,.7);fish.position.set(-34+(i%4)*2.4,.78,28+Math.floor(i/4)*2.5);group.add(fish);}
    s.scene.add(group);s._fishingGroup=group;
  }
  const oldBuild=Game.buildWoodHouses;
  Game.buildWoodHouses=function(){oldBuild.apply(this,arguments);addFishingArea();};
  const oldInit=Game.initWorld;
  Game.initWorld=function(){const r=oldInit.apply(this,arguments);addFishingArea();return r;};
  function playerNearSpot(){const p=Game.state&&Game.state.playerObj;return !!p&&Math.hypot(p.position.x+19,p.position.z-30)<7;}
  function updateFishingUI(){const near=playerNearSpot();document.getElementById('fishControls').style.display=near&&!fishState.busy?'flex':'none';document.getElementById('fishInventory').style.display=fishState.count>0?'flex':'none';}
  document.getElementById('fishCast').addEventListener('click',()=>{
    if(!playerNearSpot()){toast('Datangi tempat memancing terlebih dahulu.');return;}
    if(fishState.busy)return;fishState.busy=true;updateFishingUI();toast('🎣 Melempar kail... tunggu ikan menyambar!');
    setTimeout(()=>{fishState.busy=false;const types=[{name:'Ikan Nila',price:1500},{name:'Ikan Lele',price:2200},{name:'Ikan Gurame',price:4500},{name:'Ikan Mas',price:3200},{name:'Ikan Koi',price:6000}];fishState.lastFish=types[Math.floor(Math.random()*types.length)];fishState.count++;toast('🐟 Mendapat '+fishState.lastFish.name+'! Pilih MAKAN IKAN atau JUAL IKAN.');updateFishingUI();},1800);
  });
  document.getElementById('fishEat').addEventListener('click',()=>{if(!fishState.count)return;fishState.count--;toast('🍽️ Kamu memakan '+(fishState.lastFish?fishState.lastFish.name:'ikan')+'.');updateFishingUI();});
  document.getElementById('fishSell').addEventListener('click',()=>{if(!fishState.count||!fishState.lastFish)return;const earned=fishState.lastFish.price;Game.state.money=(Game.state.money||0)+earned;fishState.count--;if(Game.updateHUD)Game.updateHUD();if(Game.saveLocal)Game.saveLocal();toast('💰 '+fishState.lastFish.name+' terjual seharga Rp'+earned.toLocaleString('id-ID')+'!');updateFishingUI();});
  setInterval(updateFishingUI,500);
})();
