
(function(){
  const SC = 1.55, SEAT = 0.46, LIFT = 0.25;
  const bikes = [];
  let ride = null;
  Game.__bike = {build:buildBike, ride:()=>ride, dismount:()=>dismount(), bikes:bikes};
  const held = {left:false,right:false,fwd:false,back:false,gas:false};
  const M = {};
  const mat = c => M[c] || (M[c] = new THREE.MeshLambertMaterial({color:c}));
  const PM = {};
  const pmat = c => PM[c] || (PM[c] = new THREE.MeshPhongMaterial({color:c, shininess:90, specular:0x9a9a9a}));
  const V3 = (a) => new THREE.Vector3(a[0],a[1],a[2]);
  function tube(parent,a,b,r,c){
    const d = V3(b).sub(V3(a)), len = d.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,6), mat(c));
    m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d.normalize());
    m.castShadow = true; parent.add(m); return m;
  }
  function tubeP(parent,a,b,r,c){ const m = tube(parent,a,b,r,c); m.material = pmat(c); return m; }
  function box(parent,w,h,d,c,x,y,z){
    const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat(c));
    m.position.set(x,y,z); m.castShadow = true; parent.add(m); return m;
  }
  function ball(parent,r,c,x,y,z,sx,sy,sz){
    const m = new THREE.Mesh(new THREE.SphereGeometry(r,10,8), mat(c));
    m.position.set(x,y,z); if (sx) m.scale.set(sx,sy,sz); m.castShadow = true; parent.add(m); return m;
  }
  function wheel(parent,z,modern){
    const g = new THREE.Group(); g.position.set(0,0.5,z);
    const tg = new THREE.TorusGeometry(0.5, modern ? 0.055 : 0.034, 8, 28); tg.rotateY(Math.PI/2);
    g.add(new THREE.Mesh(tg, mat(0x161616)));
    const rg = new THREE.TorusGeometry(modern ? 0.44 : 0.456, modern ? 0.02 : 0.015, 6, 28); rg.rotateY(Math.PI/2);
    g.add(new THREE.Mesh(rg, pmat(modern ? 0x29b6f6 : 0xdadde0)));
    const ns = modern ? 6 : 9;
    for (let i=0;i<ns;i++){
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.012,0.012,0.88), mat(modern ? 0xcfd8dc : 0xe6e6e6));
      sp.rotation.x = i*Math.PI/ns; g.add(sp);
    }
    const hg = new THREE.CylinderGeometry(0.05,0.05,0.16,8); hg.rotateZ(Math.PI/2);
    g.add(new THREE.Mesh(hg, pmat(modern ? 0x9e9e9e : 0xc8c8c8)));
    if (modern){
      // rotor rem cakram + reflektor jari-jari
      const dg = new THREE.CylinderGeometry(0.17,0.17,0.008,20); dg.rotateZ(Math.PI/2);
      const disc = new THREE.Mesh(dg, pmat(0xb0b6bc)); disc.position.x = -0.06; g.add(disc);
    }
    for (let i=0;i<(modern?4:2);i++){
      const a = i*(modern?Math.PI/2:Math.PI) + 0.4;
      const rf = new THREE.Mesh(new THREE.BoxGeometry(0.03,0.045,0.02), new THREE.MeshBasicMaterial({color:0xff9a2e}));
      rf.position.set(0, Math.cos(a)*0.31, Math.sin(a)*0.31); rf.rotation.x = a; g.add(rf);
    }
    parent.add(g); return g;
  }
  function fender(parent,z,c,thick){
    const fg = new THREE.TorusGeometry(0.575,thick||0.022,6,18,Math.PI); fg.rotateY(Math.PI/2);
    const f = new THREE.Mesh(fg, (thick ? pmat(c) : mat(c))); f.position.set(0,0.5,z); f.scale.x = 4; parent.add(f);
  }
  function drawScreen(){ /* spidometer dihapus */ }
  function labelSprite(txt, col){
    const c = document.createElement('canvas'); c.width = 384; c.height = 96;
    const x = c.getContext('2d');
    x.fillStyle = 'rgba(0,0,0,.6)'; x.beginPath();
    if (x.roundRect) x.roundRect(6,10,372,76,20); else x.rect(6,10,372,76);
    x.fill(); x.lineWidth = 4; x.strokeStyle = col; x.stroke();
    x.font = 'bold 38px "Segoe UI",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    x.fillText(txt, 192, 50);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c), transparent:true, depthTest:false}));
    sp.scale.set(2.5,0.62,1); sp.renderOrder = 5; return sp;
  }
  /* A = SEPEDA KAMPUNG (ontel klasik pembawa hasil bumi), B = SEPEDA MODERN (MTB sport) */
  function buildBike(kind){
    const C = kind === 'C';                 // C = SEPEDA ONTEL (klasik, tanpa muatan)
    const A = kind === 'A' || C;
    const FR = C ? 0x5a1414 : (A ? 0x1b1b1d : 0x1f7a9a);
    const SEATC = A ? 0x6b3e1c : 0x141414;
    const ACC = A ? 0xd4af37 : 0xffffff;
    const root = new THREE.Group(), tilt = new THREE.Group();
    tilt.scale.set(SC,SC,SC); root.add(tilt);
    const BB=[0,0.38,-0.1], ST=[0,0.98,-0.3], HT=[0,1.03,0.4], HB=[0,0.86,0.43];
    tubeP(tilt,BB,ST,A?0.03:0.028,FR); tubeP(tilt,ST,HT,A?0.03:0.026,FR); tubeP(tilt,BB,HB,A?0.034:0.038,FR); tubeP(tilt,HB,HT,0.04,FR);
    tube(tilt,[0,1.009,-0.2],[0,1.043,0.3],0.011,ACC);               // garis aksen di top tube
    if (A) tube(tilt,[0,0.93,-0.27],[0,0.87,0.38],0.012,0x2a2a2d);   // palang kedua khas ontel
    [-1,1].forEach(sd=>{
      tubeP(tilt,BB,[sd*0.06,0.5,-0.62],0.016,FR);
      tubeP(tilt,ST,[sd*0.06,0.5,-0.62],0.014,FR);
      const fa = [sd*0.06,0.5,0.62];
      if (A){
        tubeP(tilt,[sd*0.004,0.84,0.44],fa,0.021,0x2a2a2d);            // garpu lurus sederhana
      } else {
        const mid = [sd*0.03,0.68,0.525];
        tube(tilt,HB,fa,0.02,0x555555);
        tubeP(tilt,[sd*0.004,0.84,0.44],mid,0.03,0xc0c7cc);             // suspensi depan: tabung atas krom
        tubeP(tilt,mid,fa,0.034,0x222222);                              // tabung bawah hitam
      }
    });
    const wF = wheel(tilt,0.62,!A), wR = wheel(tilt,-0.62,!A);
    if (A){ fender(tilt,0.62,0xcfd3d6,0.026); fender(tilt,-0.62,0xcfd3d6,0.026); }
    else  { fender(tilt,0.62,FR); fender(tilt,-0.62,FR); }
    // sadel
    if (A){
      box(tilt,0.2,0.06,0.3,SEATC,0,1.05,-0.32);
      box(tilt,0.1,0.05,0.14,SEATC,0,1.04,-0.14);
      [-0.05,0.05].forEach(x=>{ const sp=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.08,6),mat(0x777777)); sp.position.set(x,1.01,-0.32); tilt.add(sp); });
    } else {
      box(tilt,0.14,0.045,0.26,SEATC,0,1.06,-0.34);
      box(tilt,0.07,0.04,0.14,SEATC,0,1.055,-0.15);
      box(tilt,0.15,0.012,0.06,0x29b6f6,0,1.088,-0.44);
    }
    tube(tilt,[0,0.98,-0.3],[0,1.05,-0.32],0.012,A?0x777777:0xd0d0d0);
    // stang
    if (A){
      // stang ontel (lebar, melengkung ke belakang)
      tube(tilt,[0,1.0,0.42],[0,1.18,0.4],0.022,0x777777);
      tube(tilt,[-0.36,1.18,0.4],[0.36,1.18,0.4],0.016,0x8a8a8a);
      [-1,1].forEach(sd=>{
        tube(tilt,[sd*0.36,1.18,0.4],[sd*0.38,1.1,0.2],0.016,0x8a8a8a);
        tube(tilt,[sd*0.38,1.1,0.2],[sd*0.38,1.09,0.1],0.026,0x3e2a18);
      });
      ball(tilt,0.05,0xdddddd,0.16,1.22,0.4);                         // bel sepeda
      ball(tilt,0.02,0x444444,0.16,1.27,0.4);
    } else {
      // stang datar MTB + stem + tuas rem
      tube(tilt,[0,1.03,0.4],[0,1.14,0.38],0.02,0x222222);
      tube(tilt,[-0.31,1.14,0.38],[0.31,1.14,0.38],0.014,0x222222);
      [-1,1].forEach(sd=>{
        tube(tilt,[sd*0.31,1.14,0.38],[sd*0.31,1.14,0.26],0.026,0x111111);
        tube(tilt,[sd*0.27,1.15,0.34],[sd*0.27,1.12,0.22],0.008,0x9aa0a6);
      });
    }
    // lampu depan
    const lensMat = new THREE.MeshBasicMaterial({color:0xcfe3ee});
    if (A){
      // lampu dinamo bulat khas ontel
      tube(tilt,[0,0.9,0.45],[0,0.95,0.6],0.014,0x555555);
      const hg = new THREE.CylinderGeometry(0.065,0.065,0.09,14); hg.rotateX(Math.PI/2);
      const hs = new THREE.Mesh(hg, pmat(0xc9ccd0)); hs.position.set(0,0.95,0.66); tilt.add(hs);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.05,14), lensMat); lens.position.set(0,0.95,0.7075); tilt.add(lens);
      // dinamo di garpu
      const dg = new THREE.CylinderGeometry(0.018,0.018,0.1,8); dg.rotateZ(Math.PI/2);
      const dyn = new THREE.Mesh(dg, mat(0x8a8a8a)); dyn.position.set(0.09,0.62,0.6); tilt.add(dyn);
    } else {
      tube(tilt,[0,0.9,0.45],[0,0.95,0.62],0.014,0x555555);
      box(tilt,0.115,0.075,0.09,0x1b1e21,0,0.95,0.66);
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.09,0.05,0.012), lensMat); lens.position.set(0,0.95,0.711); tilt.add(lens);
      box(tilt,0.06,0.03,0.04,0x1b1e21,0.19,1.185,0.4);                // lampu bar LED kecil di stang
    }
    // engkol + pedal
    const crank = new THREE.Group(); crank.position.set(0,0.38,-0.1);
    const cg = new THREE.CylinderGeometry(0.13,0.13,0.02,16); cg.rotateZ(Math.PI/2);
    const ring = new THREE.Mesh(cg, mat(A ? 0xc0c0c0 : 0x9aa0a6)); ring.position.x = 0.07; crank.add(ring);
    tube(crank,[0.09,0,0],[0.09,0,0.17],0.014,0x888888); box(crank,0.12,0.03,0.07,0x222222,0.1,0,0.19);
    tube(crank,[-0.09,0,0],[-0.09,0,-0.17],0.014,0x888888); box(crank,0.12,0.03,0.07,0x222222,-0.1,0,-0.19);
    tilt.add(crank);
    // standar parkir
    const kick = new THREE.Group();
    tube(kick,[0.05,0.38,-0.38],[0.17,0.0,-0.46],0.014,0x555555); tilt.add(kick);
    // lampu belakang
    const tailMat = new THREE.MeshBasicMaterial({color:0xb71c1c});
    let tail;
    if (A){
      tail = new THREE.Mesh(new THREE.BoxGeometry(0.15,0.05,0.04), tailMat); tail.position.set(0,0.79,-0.945); tilt.add(tail);
    } else {
      tail = new THREE.Mesh(new THREE.BoxGeometry(0.12,0.04,0.03), tailMat); tail.position.set(0,0.96,-0.5); tilt.add(tail);
    }
    if (A){
      // karet bagasi + rantai tertutup (chain guard) khas ontel
      box(tilt,0.28,0.03,0.55,0x2b2b2b,0,0.8,-0.64);
      [-1,1].forEach(sd=>tube(tilt,[sd*0.12,0.8,-0.5],[sd*0.06,0.5,-0.62],0.01,0x2b2b2b));
      box(tilt,0.02,0.2,0.55,0x151515,0.105,0.4,-0.36);
      box(tilt,0.06,0.025,0.05,0xff9a2e,0,0.98,-0.97);                // reflektor
      if (!C) {
      // keranjang rotan depan + sayur
      const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.19,0.27,12), mat(0xc9a05a));
      bk.position.set(0,1.38,0.55); bk.castShadow = true; tilt.add(bk);
      [0.08,-0.06].forEach(dy=>{ const rg=new THREE.Mesh(new THREE.TorusGeometry(0.22-(dy<0?0.03:0),0.012,5,16),mat(0x8d6a32)); rg.rotation.x=Math.PI/2; rg.position.set(0,1.38+dy,0.55); tilt.add(rg); });
      ball(tilt,0.15,0x43a047,-0.08,1.55,0.55,1,0.8,1); ball(tilt,0.13,0x66bb6a,0.1,1.54,0.6,1,0.8,1);
      ball(tilt,0.05,0xe53935,0.02,1.6,0.46); ball(tilt,0.05,0xe53935,-0.1,1.58,0.66); ball(tilt,0.045,0xff8f00,0.14,1.6,0.5);
      // dua ikat padi di bagasi
      [-0.1,0.1].forEach(dz=>{
        const pg = new THREE.CylinderGeometry(0.1,0.1,0.95,10); pg.rotateZ(Math.PI/2);
        const p = new THREE.Mesh(pg, mat(0xd8b455)); p.position.set(0,0.95,-0.64+dz); p.castShadow=true; tilt.add(p);
        [-1,1].forEach(sd=>ball(tilt,0.12,0xe6c35c,sd*0.5,0.95,-0.64+dz,0.6,1,1));
      });
      box(tilt,0.04,0.22,0.5,0x6d4c2a,0.18,0.95,-0.64); box(tilt,0.04,0.22,0.5,0x6d4c2a,-0.18,0.95,-0.64);
      } else {
        // sentuhan ontel klasik: kotak lampu depan emas, rangka marun, bel besar, bagasi kayu
        ball(tilt,0.075,0xf2d27a,0,1.3,0.43,1,1,0.7);
        box(tilt,0.26,0.025,0.5,0x6d4c2a,0,0.84,-0.64);
        box(tilt,0.5,0.02,0.02,0xd4af37,0,1.18,0.4);
      }
    } else {
      // ===== SENTUHAN MODERN =====
      box(tilt,0.06,0.035,0.012,0xd32f2f,0,0.72,-0.935);
      // reflektor pedal
      box(crank,0.02,0.03,0.07,0xffa000,0.165,0,0.19); box(crank,0.02,0.03,0.07,0xffa000,-0.165,0,-0.19);
      // kaliper rem cakram
      box(tilt,0.04,0.075,0.05,0xd32f2f,-0.06,0.69,0.55);
      box(tilt,0.04,0.075,0.05,0xd32f2f,-0.06,0.69,-0.55);
      // rantai + gigi belakang + derailleur
      const cgeo = new THREE.CylinderGeometry(0.05,0.1,0.06,12); cgeo.rotateZ(Math.PI/2);
      const cas = new THREE.Mesh(cgeo, pmat(0x9aa0a6)); cas.position.set(0.075,0.5,-0.62); tilt.add(cas);
      tube(tilt,[0.07,0.51,-0.1],[0.075,0.57,-0.62],0.006,0x222222);
      tube(tilt,[0.07,0.25,-0.1],[0.075,0.43,-0.62],0.006,0x222222);
      box(tilt,0.03,0.1,0.05,0x2f2f2f,0.095,0.38,-0.66);
      // botol minum
      const bd = new THREE.Vector3(0,0.48,0.53).normalize();
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.042,0.042,0.2,10), pmat(0xef6c00));
      bot.position.set(0.078,0.64,0.18); bot.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), bd); tilt.add(bot);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.034,0.045,10), mat(0xf5f5f5));
      cap.position.set(0.078+bd.x*0.115,0.64+bd.y*0.115,0.18+bd.z*0.115); cap.quaternion.copy(bot.quaternion); tilt.add(cap);
      // garis putih di down tube
      box(tilt,0.04,0.012,0.4,0xffffff,0,0.64,0.16).rotation.x = 0.7;
    }
    tilt.traverse(o=>{ if (o.isMesh) o.castShadow = true; });
    // berkas cahaya (tanpa bayangan) + kolam cahaya di jalan + glow bawah rangka
    const beam = new THREE.Group();
    const cone = new THREE.Mesh((()=>{ const g = new THREE.CylinderGeometry(0.62,0.03,3.0,16,1,true); g.rotateX(Math.PI/2); return g; })(),
      new THREE.MeshBasicMaterial({color:A?0xffe9a8:0xfff6cf, transparent:true, opacity:A?0.11:0.15, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide}));
    cone.position.set(0,0.9,2.25); cone.rotation.x = 0.08; beam.add(cone);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1.0,24), new THREE.MeshBasicMaterial({color:A?0xffe2a0:0xfff2c0, transparent:true, opacity:0.2, depthWrite:false, blending:THREE.AdditiveBlending}));
    pool.rotation.x = -Math.PI/2; pool.position.set(0,0.03,2.9); pool.scale.set(0.9,1.5,1); beam.add(pool);
    beam.visible = false; tilt.add(beam);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1.0,24), new THREE.MeshBasicMaterial({color:A?0xffc46b:0x29b6f6, transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending}));
    glow.rotation.x = -Math.PI/2; glow.position.y = 0.03; glow.scale.set(0.55,1.15,1); root.add(glow);
    const label = null;   // tag name sepeda dihapus
    return {root,tilt,wF,wR,crank,kick,beam,lensMat,tailMat,glow,scr:null,label};
  }
  function place(b){
    const s = Game.state;
    b.root.position.set(b.x,0,b.z); b.root.rotation.y = b.h;
    b.tilt.rotation.z = b.parked ? 0.13 : 0;
    b.kick.visible = b.parked;
    if (b.label) b.label.visible = b.parked;
  }
  function buildBikes(){
    const s = Game.state; if (!s || !s.scene || s._bikesBuilt) return;
    s._bikesBuilt = true;
    [['A', 8.6,20.7, 0.18], ['B', 10.4,20.9, -0.12], ['C', 12.2,20.6, 0.2]].forEach(([k,x,z,h])=>{
      const o = buildBike(k); const b = Object.assign(o,{x:x,z:z,h:h,parked:true,kind:k});
      s.scene.add(b.root); place(b); bikes.push(b);
    });
    s.bikes = bikes;
  }
  const oldInit = Game.initWorld;
  Game.initWorld = function(){ const r = oldInit.apply(this, arguments); try { buildBikes(); } catch(e){ console.warn('bikes', e); } return r; };
  if (Game.state && Game.state.scene) { try { buildBikes(); } catch(e){ console.warn('bikes', e); } }

  const btn = document.getElementById('bikeBtn'), btnTxt = document.getElementById('bikeBtnTxt'), kmh = document.getElementById('bikeKmh');
  const hudDist = document.getElementById('bikeDist'), hudBar = document.getElementById('bikeBar'), hudBarWrap = document.getElementById('bikeBarWrap'), hudLamp = document.getElementById('bikeLamp');
  function nearestBike(){
    const s = Game.state; if (!s.playerObj) return null;
    const p = s.playerObj.position; let best = null, bd = 3.4;
    bikes.forEach(b=>{ if (!b.parked) return; const d = Math.hypot(p.x-b.x, p.z-b.z); if (d < bd){ bd = d; best = b; } });
    return best;
  }
  function canAct(){
    const s = Game.state;
    return !!(s.started && !s.paused && !s.sleeping && !s.dialogActive && !s.introActive && !s.sitting && !s.currentActivity && s.playerObj);
  }
  function mount(b){
    const s = Game.state, p = s.playerObj;
    if (!canAct() || ride) return;
    if (Game.bikeBusy && Game.bikeBusy(b)) { Game.showToast('🚲 Sepeda ini sedang dipakai pemain lain'); return; }
    if (p.userData._em && Game._emoteEnd) Game._emoteEnd(p);
    s.running = false; try { Game.setRunSound(false); } catch(_){}
    b.parked = false; place(b);
    p.position.set(b.x - Math.sin(b.h)*SEAT, LIFT, b.z - Math.cos(b.h)*SEAT);
    p.rotation.y = b.h;
    ride = {bike:b, v:0, h:b.h, dist:0, scrT:0, st:0};
    try { Game.onBikeMount && Game.onBikeMount(b); } catch(_){}
    document.body.classList.add('riding'); btn.classList.add('down'); btnTxt.textContent = 'TURUN';
    Game.showToast('🚲 Naik ' + (b.kind === 'A' ? 'Sepeda Kampung' : (b.kind === 'C' ? 'Sepeda Ontel' : 'Sepeda Modern')) + '! Lampu menyala otomatis saat gelap • Kiri/Kanan = belok • MAJU / GAS / MUNDUR');
  }
  function dismount(){
    const s = Game.state, p = s.playerObj; if (!ride) return;
    const b = ride.bike, h = ride.h;
    b.x = p.position.x + Math.sin(h)*SEAT; b.z = p.position.z + Math.cos(h)*SEAT; b.h = h; b.parked = true; place(b);
    const L = [Math.cos(h), -Math.sin(h)];
    let nx = p.position.x + L[0]*1.5, nz = p.position.z + L[1]*1.5;
    if (Game.checkCollision(nx,nz,0.5)) { nx = p.position.x - L[0]*1.5; nz = p.position.z - L[1]*1.5; }
    if (Game.checkCollision(nx,nz,0.5)) { nx = p.position.x; nz = p.position.z; }
    p.position.set(nx, 0, nz);
    const u = p.userData;
    ['legL','legR','armL','armR'].forEach(k=>{ if (u[k]) u[k].rotation.x = 0; });
    if (u.body) u.body.position.y = 1.85;
    b.beam.visible = false; b.glow.material.opacity = 0; b.tailMat.color.setHex(0xb71c1c); b.lensMat.color.setHex(0xcfe3ee);
    try { Game.onBikeDismount && Game.onBikeDismount(b); } catch(_){}
    ride = null; ride_v = 0;
    document.body.classList.remove('riding'); btn.classList.remove('down'); btnTxt.textContent = 'NAIK';
    Object.keys(held).forEach(k=>held[k]=false);
    document.querySelectorAll('.bkbtn.on').forEach(e=>e.classList.remove('on'));
    Game.showToast('🚲 Turun dari sepeda');
  }
  let ride_v = 0;
  function toggle(){ if (ride) dismount(); else { const b = nearestBike(); if (b) mount(b); } }
  btn.addEventListener('click', toggle);
  document.addEventListener('keydown', e=>{
    const tg = e.target && e.target.tagName; if (tg==='INPUT'||tg==='TEXTAREA') return;
    if (e.key && e.key.toLowerCase()==='v') toggle();
  });
  const bind = (id, key) => {
    const el = document.getElementById(id);
    const on = e => { e.preventDefault(); held[key] = true; el.classList.add('on'); try{ el.setPointerCapture(e.pointerId); }catch(_){} };
    const off = e => { e.preventDefault(); held[key] = false; el.classList.remove('on'); };
    el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off);
    el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', e=>e.preventDefault());
  };
  bind('bkLeft','left'); bind('bkRight','right'); bind('bkFwd','fwd'); bind('bkBack','back'); bind('bkGas','gas');

  function rideUpdate(dt){
    const s = Game.state, p = s.playerObj, b = ride.bike, K = s.keys || {};
    const left = held.left || K['a'] || K['arrowleft'], right = held.right || K['d'] || K['arrowright'];
    const steer = (left?1:0) - (right?1:0); ride.st = steer;
    let target = 0;
    if (held.back || K['s'] || K['arrowdown']) target = -2.4;
    if (held.fwd || K['w'] || K['arrowup']) target = 5.2;
    if (held.gas || ((K['w']||K['arrowup']) && K['shift'])) target = 10;
    let v = ride.v;
    const rate = target === 0 ? 3.6 : (Math.abs(target) > Math.abs(v) ? 6 : 9);
    v += Math.max(-rate*dt, Math.min(rate*dt, target - v));
    const f = Math.max(0.35, Math.min(1, Math.abs(v)/2.5));
    ride.h += steer * 2.0 * f * dt * (v < -0.1 ? -1 : 1);
    const h = ride.h, fx = Math.sin(h), fz = Math.cos(h);
    const nx = p.position.x + fx*v*dt, nz = p.position.z + fz*v*dt;
    let hit = false;
    if (!Game.checkCollision(nx + fx*0.7, p.position.z, 0.6)) p.position.x = nx; else hit = true;
    if (!Game.checkCollision(p.position.x, nz + fz*0.7, 0.6)) p.position.z = nz; else hit = true;
    if (hit) v *= 0.55;
    ride.v = v;
    p.position.y = LIFT; p.rotation.y = h;
    b.x = p.position.x + fx*SEAT; b.z = p.position.z + fz*SEAT; b.h = h;
    b.root.position.set(b.x, 0, b.z); b.root.rotation.y = h;
    const lean = Math.min(1, Math.abs(v)/6) * 0.22;
    b.tilt.rotation.z += ((-steer*lean) - b.tilt.rotation.z) * Math.min(1, dt*8);
    const w = v*dt/(0.5*SC);
    b.wF.rotation.x += w; b.wR.rotation.x += w;
    b.crank.rotation.x += Math.max(0,v)*dt*1.3 + (v<0 ? v*dt*0.8 : 0);
    const th = b.crank.rotation.x, u = p.userData;
    if (u.legR) u.legR.rotation.x = -0.35 + 0.25*Math.sin(th);
    if (u.legL) u.legL.rotation.x = -0.35 - 0.25*Math.sin(th);
    if (u.armL) u.armL.rotation.x = -1.15; if (u.armR) u.armR.rotation.x = -1.15;
    if (u.body) u.body.position.y = 1.85;
    // kamera mengikuti arah sepeda saat melaju
    if (Math.abs(v) > 0.8) {
      let d = (h + Math.PI) - s.camYaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      s.camYaw += d * Math.min(1, dt*2.2) * (v > 0 ? 1 : 0.0);
    }
    const kph = Math.round(Math.abs(v)*3.6);
    kmh.textContent = kph;
    ride.dist += Math.abs(v)*dt;
    // lampu LED otomatis saat gelap / mendung / hujan
    const wxk = (s._wx && s._wx.k) || 0, dark = !!(s._isNight || wxk > 0.45);
    b.beam.visible = dark;
    b.lensMat.color.setHex(dark ? 0xffffff : 0xcfe3ee);
    b.glow.material.opacity = dark ? 0.2 + 0.06*Math.sin(performance.now()*0.004) : 0;
    const braking = (held.back || K['s'] || K['arrowdown']) && v > 0.5;
    b.tailMat.color.setHex(braking ? 0xff7a7a : (dark ? 0xff2020 : 0xb71c1c));
    ride.scrT += dt;
    if (ride.scrT > 0.15) {
      ride.scrT = 0;
      hudDist.textContent = (ride.dist/1000).toFixed(2) + ' km';
      hudBar.style.width = Math.min(100, Math.abs(v)/10*100) + '%';
      hudBarWrap.classList.toggle('hot', Math.abs(v) > 7);
      hudLamp.textContent = dark ? '💡 LED MENYALA' : '💡 LED AUTO';
      hudLamp.className = dark ? 'lampOn' : '';
    }
  }
  const oldUP = Game.updatePlayer;
  Game.updatePlayer = function(dt){
    if (ride) {
      const s = this.state;
      if (s.sitting || s.introActive || s.sleeping) { dismount(); return; }
      rideUpdate(dt); return;
    }
    return oldUP.apply(this, arguments);
  };
  setInterval(()=>{
    if (ride) { btn.classList.add('show'); return; }
    btn.classList.toggle('show', canAct() && !!nearestBike());
  }, 150);
})();
