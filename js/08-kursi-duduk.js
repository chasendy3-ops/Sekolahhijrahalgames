
(function(){
  'use strict';
  const G = window.Game; if (!G) return;
  const SAUNG = {x:97, z:33, top:1.22};
  const P = () => G.state && G.state.playerObj;
  const persist = em => !!(em && G.EMOTES[em.k] && G.EMOTES[em.k].persist);
  const canAct = () => { const s = G.state; return !!(s && s.started && !s.paused && !s.sleeping && !s.dialogActive && !s.introActive && !s.currentActivity && s.playerObj && !document.body.classList.contains('riding')); };
  function net(k){
    try {
      const s = G.state;
      if (s.mabarActive && s.currentRoomCode && typeof mabarDB !== 'undefined' && mabarDB && s.anonymousUserId)
        mabarDB.ref('rooms/' + s.currentRoomCode + '/players/' + s.anonymousUserId).update({emote:{k:k, ts:Date.now()}}).catch(() => {});
    } catch (_) {}
  }
  const nearSaung = pos => Math.hypot(pos.x - SAUNG.x, pos.z - SAUNG.z) < 4.8;

  /* ====== DUDUK / TIDURAN ====== */
  function prepare(p, kind, atS){
    const u = p.userData, pos = p.position;
    p.rotation.order = 'YXZ';
    const up = atS || (nearSaung(pos) && (kind === 'sit2' || kind === 'lie'));
    u._onSaung = !!up;
    if (up) {
      u._baseY = SAUNG.top;
      if (kind === 'lie') { pos.set(SAUNG.x + 1.65, 0, SAUNG.z + 1.0); p.rotation.y = Math.PI / 2; }
      else {
        pos.set(Math.max(SAUNG.x - 1.6, Math.min(SAUNG.x + 1.6, pos.x)), 0, Math.max(SAUNG.z - 1.2, Math.min(SAUNG.z + 1.0, pos.z)));
        p.rotation.y = Math.PI / 2;
      }
    } else u._baseY = pos.y;
  }
  function standUp(silent){
    const p = P(); if (!p) return;
    const u = p.userData, em = u._em; if (!persist(em)) return;
    const wasSaung = !!u._onSaung, seat = u._seat, floorY = wasSaung ? 0 : (u._baseY || 0);
    G._emoteEnd(p);
    u._baseY = 0; u._seat = null; u._onSaung = false; p.rotation.x = 0;
    let cand = null;
    if (wasSaung) cand = [[SAUNG.x + 2.7, SAUNG.z + 3.2], [SAUNG.x - 2.7, SAUNG.z + 3.2], [SAUNG.x, SAUNG.z + 3.7], [SAUNG.x + 3.8, SAUNG.z]];
    else if (seat) {
      const dx = Math.sin(seat.rotY), dz = Math.cos(seat.rotY), px = Math.cos(seat.rotY), pz = -Math.sin(seat.rotY);
      cand = [[seat.x - dx * 0.9, seat.z - dz * 0.9], [seat.x + px * 0.95, seat.z + pz * 0.95], [seat.x - px * 0.95, seat.z - pz * 0.95], [seat.x + dx * 0.9, seat.z + dz * 0.9]];
    }
    if (cand) for (const c of cand) { if (!G.checkCollision(c[0], c[1], 0.45, floorY)) { p.position.x = c[0]; p.position.z = c[1]; break; } }
    p.position.y = floorY;
    net('stand');
    if (!silent) G.showToast('🚶 Berdiri');
  }
  G._emotePersistGate = function(p, kind){
    const u = p.userData, cur = u._em, def = G.EMOTES[kind];
    let atS = false;
    if (persist(cur)) {
      if (cur.k === kind) { standUp(); return true; }
      if (def.persist && kind !== 'chair') { atS = !!u._onSaung; G._emoteEnd(p); }
      else { G.showToast('🧍 Tekan emote yang sama (atau tombol Berdiri) untuk bangun'); return true; }
    }
    if (def.persist) prepare(p, kind, atS);
    return false;
  };
  const oldUP = G.updatePlayer;
  G.updatePlayer = function(dt){
    const p = P();
    if (p && persist(p.userData._em)) {
      const s = G.state, k = s.keys || {}, em = p.userData._em;
      const inp = k['w'] || k['a'] || k['s'] || k['d'] || k['arrowup'] || k['arrowdown'] || k['arrowleft'] || k['arrowright'] || Math.hypot(s.joystick.x, s.joystick.y) > 0.5;
      if (em.k === 'chair' && inp) standUp(true);   // kursi: gerak = berdiri. Duduk 2 / Tiduran: hanya bangun lewat emote
      else return;
    }
    return oldUP.apply(this, arguments);
  };
  function nearestChair(){
    const s = G.state, p = P(); if (!p) return null;
    let best = null, bd = 2.3;
    (s.chairs || []).forEach(c => {
      if (!/^Kursi/.test(c.label || '')) return;
      if (Math.abs((c.y || 0) - p.position.y) > 2.5) return;
      const d = Math.hypot(p.position.x - c.x, p.position.z - c.z);
      if (d < bd) { bd = d; best = c; }
    });
    return best;
  }
  function sitChair(c){
    const p = P(); if (!p || !canAct()) return;
    const u = p.userData, s = G.state;
    s.running = false; try { G.setRunSound(false); } catch (_) {}
    if (u._em) G._emoteEnd(p);
    p.rotation.order = 'YXZ';
    p.position.set(c.x, c.y || 0, c.z); p.rotation.y = c.rotY;
    u._baseY = c.y || 0; u._seat = c; u._onSaung = false;
    G._emoteStart(p, 'chair'); net('chair');
    G.showToast('🪑 Duduk di kursi — tekan tombol Berdiri untuk bangun');
  }
  function saungEmote(kind){ const p = P(); if (!p || !canAct()) return; G.playEmote(kind); }
  const $ = id => document.getElementById(id);
  $('btnSeatChair').addEventListener('click', () => { const c = nearestChair(); if (c) sitChair(c); });
  $('btnSeatSaung').addEventListener('click', () => saungEmote('sit2'));
  $('btnLieSaung').addEventListener('click', () => saungEmote('lie'));
  $('btnStand').addEventListener('click', () => standUp());
  document.addEventListener('keydown', e => {
    const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
    if (!e.key || e.key.toLowerCase() !== 'c') return;
    const p = P(); if (!p || !canAct()) return;
    if (persist(p.userData._em)) standUp();
    else { const c = nearestChair(); if (c) sitChair(c); else if (nearSaung(p.position)) saungEmote('sit2'); }
  });
  setInterval(() => {
    const p = P(), ok = !!p && canAct();
    const standing = ok && persist(p.userData._em);
    const c = ok && !standing ? nearestChair() : null;
    const sg = ok && !standing && !c && nearSaung(p.position);
    $('btnStand').classList.toggle('show', standing);
    $('btnSeatChair').classList.toggle('show', !!c);
    $('btnSeatSaung').classList.toggle('show', !!sg);
    $('btnLieSaung').classList.toggle('show', !!sg);
  }, 150);

  /* ====== SAUNG: tikar + bantal supaya enak untuk tiduran ====== */
  function saungProps(){
    const s = G.state; if (!s.scene || s._saungProps) return; s._saungProps = true;
    const m = c => new THREE.MeshLambertMaterial({color:c});
    const mat = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.03, 0.95), m(0xe3c27a)); mat.position.set(SAUNG.x, 1.245, SAUNG.z + 1.0); s.scene.add(mat);
    for (let i = -3; i <= 3; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.95), m(0xc0392b)); st.position.set(SAUNG.x + i * 0.48, 1.265, SAUNG.z + 1.0); s.scene.add(st); }
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.4), m(0x2e7d32)); pil.position.set(SAUNG.x - 1.45, 1.33, SAUNG.z + 1.0); s.scene.add(pil);
    const pil2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.4), m(0xf5f5f0)); pil2.position.set(SAUNG.x - 0.3, 1.31, SAUNG.z - 0.9); s.scene.add(pil2);
  }

  /* ====== BILAL: duduk membaca Al-Qur'an ====== */
  function poseBilal(){
    const s = G.state; if (!s.npcs || s._bilalSit) return;
    const n = s.npcs.find(x => x.role === 'pengaji'); if (!n) return;
    s._bilalSit = n;
    const o = n.obj, u = o.userData; o.rotation.order = 'YXZ'; o.position.y = -1.15;
    if (u.legL) { u.legL.rotation.x = -1.4; u.legL.rotation.z = -0.45; }
    if (u.legR) { u.legR.rotation.x = -1.4; u.legR.rotation.z = 0.45; }
    if (u.armL) { u.armL.rotation.x = -1.2; u.armL.rotation.z = 0.28; }
    if (u.armR) { u.armR.rotation.x = -1.2; u.armR.rotation.z = -0.28; }
    // halaman Al-Qur'an
    const c = document.createElement('canvas'); c.width = 320; c.height = 220;
    const x = c.getContext('2d');
    x.fillStyle = '#fbf4dc'; x.fillRect(0, 0, 320, 220);
    x.strokeStyle = '#b8860b'; x.lineWidth = 6; x.strokeRect(6, 6, 308, 208);
    x.strokeStyle = '#0b6b50'; x.lineWidth = 2; x.strokeRect(14, 14, 292, 192);
    x.fillStyle = '#111'; x.direction = 'rtl'; x.textAlign = 'center'; x.font = 'bold 26px "Traditional Arabic","Amiri",serif';
    ['بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ', 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'مَـٰلِكِ يَوْمِ ٱلدِّينِ', 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ']
      .forEach((t, i) => x.fillText(t, 160, 48 + i * 30));
    const tex = new THREE.CanvasTexture(c);
    const green = new THREE.MeshLambertMaterial({color:0x0b6b50}), page = new THREE.MeshBasicMaterial({map:tex});
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.42), [green, green, page, green, green, green]);
    book.rotation.y = Math.PI;
    const bg = new THREE.Group(); bg.add(book); bg.position.set(0, 1.8, 0.7); bg.rotation.x = -0.55; o.add(bg);
    const gold = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.03, 0.02), new THREE.MeshLambertMaterial({color:0xd4af37})); gold.position.set(0, -0.03, -0.2); bg.add(gold);
  }

  /* ====== LANGIT SHADER ====== */
  const VERT = 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
  const FRAG = `
precision highp float;
varying vec3 vDir;
uniform vec3 uZen, uHor, uGlow, uCloud, uShade, uSun, uMoon, uSunCol;
uniform float uTime, uCover, uNight, uDusk, uStorm, uFlash, uRain;
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float hash3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, v=0.; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+vec2(17.3,9.1); a*=.5; } return v; }
float starLayer(vec3 d, float sc, float thr){
  vec3 p=d*sc, ip=floor(p), fp=fract(p)-.5;
  float h=hash3(ip); if(h<thr) return 0.;
  vec3 off=(vec3(hash3(ip+1.7),hash3(ip+5.3),hash3(ip+9.1))-.5)*.6;
  float tw=.6+.4*sin(uTime*(1.5+h*3.)+h*40.);
  return smoothstep(.1,0.,length(fp-off))*tw*(.5+.5*(h-thr)/(1.-thr));
}
void main(){
  vec3 d = normalize(vDir);
  float h = clamp(d.y,0.,1.);
  vec3 col = mix(uHor, uZen, pow(h,.55));
  col = mix(col, uHor, exp(-h*10.)*.5);
  if(d.y<0.) col = mix(uHor, uHor*.85, clamp(-d.y*4.,0.,1.));
  float sd = max(dot(d,uSun),0.);
  float sunUp = smoothstep(-.14,.04,uSun.y);
  col += uGlow*pow(sd,5.)*.42*sunUp;
  col += uGlow*pow(sd,48.)*.55*sunUp;
  vec3 hz = normalize(vec3(d.x,0.001,d.z)), sz = normalize(vec3(uSun.x,0.001,uSun.z));
  col += uGlow*uDusk*pow(max(dot(hz,sz),0.),2.5)*exp(-h*4.5)*.85;
  col += uSunCol*smoothstep(.99935,.99975,sd)*sunUp*(1.-uStorm*.85);
  float md = dot(d,uMoon), mUp = smoothstep(-.05,.12,uMoon.y)*uNight;
  col += vec3(.7,.82,1.)*pow(max(md,0.),70.)*.28*mUp;
  col += vec3(.45,.55,.85)*pow(max(md,0.),8.)*.07*mUp;
  float st = (starLayer(d,70.,.962)+.7*starLayer(d,135.,.972))*uNight*smoothstep(.0,.16,d.y)*(1.-uStorm);
  col += vec3(.9,.95,1.)*st;
  if(d.y>.01){
    vec2 uv = d.xz/(d.y+.14)*.85 + vec2(uTime*.0042, uTime*.0016);
    float n = fbm(uv*1.15), n2 = fbm(uv*3.3+7.3);
    float dens = n*.72+n2*.28;
    float thr = mix(.60,.27,clamp(uCover,0.,1.));
    float c = smoothstep(thr,thr+.2,dens);
    c *= smoothstep(.0,.16,d.y);
    vec2 sdir = normalize(uSun.xz+vec2(.001,.0));
    float lit = clamp((n - fbm((uv+sdir*.06)*1.15))*5.+.55,0.,1.);
    vec3 cc = mix(uShade, uCloud, lit);
    float edge = clamp(1.-c,0.,1.)*c*3.2;
    cc += uGlow*edge*pow(sd,2.)*.9*sunUp;
    cc = mix(cc, cc*.62, uRain*.6);
    col = mix(col, cc, c*mix(.93,1.,uStorm));
  }
  col = mix(col, vec3(.85,.9,1.), uFlash*.5);
  gl_FragColor = vec4(col,1.);
}`;
  const K = [ // t (menit), zen, hor, glow, cloud, shade, sunCol, cover, dusk, night
    {t:0,    zen:0x0c1a4a, hor:0x2c4c98, glow:0x6a86d0, cloud:0x5a74b0, shade:0x1c2c62, sun:0xffffff, cover:.32, dusk:0,  night:1},
    {t:270,  zen:0x14286a, hor:0x4a5ca0, glow:0x9a8ac0, cloud:0x6a78b4, shade:0x232f6a, sun:0xffffff, cover:.34, dusk:.2, night:1},
    {t:320,  zen:0x2a4688, hor:0xf29a7c, glow:0xff9a70, cloud:0xf2a89a, shade:0x4a4a86, sun:0xffd9a0, cover:.4,  dusk:.9, night:.55},
    {t:370,  zen:0x4b82d0, hor:0xffcf9a, glow:0xffb472, cloud:0xffe0c0, shade:0x7a82b8, sun:0xfff0c8, cover:.38, dusk:1,  night:0},
    {t:450,  zen:0x3f86e0, hor:0xbfe0fa, glow:0xffeab8, cloud:0xffffff, shade:0x9db6d8, sun:0xfff6dc, cover:.4,  dusk:.15,night:0},
    {t:720,  zen:0x2872dc, hor:0xa6d2f8, glow:0xfff2d0, cloud:0xffffff, shade:0x9ab4d6, sun:0xffffff, cover:.42, dusk:0,  night:0},
    {t:900,  zen:0x3a82dc, hor:0xbfdcf2, glow:0xfff0c8, cloud:0xfffaf0, shade:0xa4b4cc, sun:0xfffae8, cover:.45, dusk:.05,night:0},
    {t:990,  zen:0x4a80c6, hor:0xf8d49a, glow:0xffc070, cloud:0xfff0d8, shade:0xa896b0, sun:0xffe8b0, cover:.46, dusk:.55,night:0},
    {t:1050, zen:0x4a64b0, hor:0xffa860, glow:0xff9040, cloud:0xffc8a0, shade:0x8a6a9a, sun:0xffc880, cover:.46, dusk:.95,night:0},
    {t:1085, zen:0x3a3a8c, hor:0xff6a40, glow:0xff5a30, cloud:0xff9a78, shade:0x6a3a6a, sun:0xff9060, cover:.48, dusk:1,  night:.12},
    {t:1125, zen:0x262c7a, hor:0xc4507c, glow:0xd0508a, cloud:0xc87aa0, shade:0x3a2a62, sun:0xff7060, cover:.42, dusk:.8, night:.55},
    {t:1185, zen:0x141f5c, hor:0x3a4c98, glow:0x7a78c0, cloud:0x6070b0, shade:0x222c66, sun:0xffffff, cover:.34, dusk:.15,night:1},
    {t:1440, zen:0x0c1a4a, hor:0x2c4c98, glow:0x6a86d0, cloud:0x5a74b0, shade:0x1c2c62, sun:0xffffff, cover:.32, dusk:0,  night:1}
  ];
  K.forEach(k => { ['zen','hor','glow','cloud','shade','sun'].forEach(f => k[f] = new THREE.Color(k[f])); });
  const PAL = {zen:new THREE.Color(), hor:new THREE.Color(), glow:new THREE.Color(), cloud:new THREE.Color(), shade:new THREE.Color(), sun:new THREE.Color(), cover:0, dusk:0, night:0};
  function palette(t){
    t = ((t % 1440) + 1440) % 1440;
    let i = 0; while (i < K.length - 2 && K[i + 1].t <= t) i++;
    const a = K[i], b = K[i + 1]; let p = (t - a.t) / (b.t - a.t); p = p * p * (3 - 2 * p);
    ['zen','hor','glow','cloud','shade','sun'].forEach(f => PAL[f].copy(a[f]).lerp(b[f], p));
    ['cover','dusk','night'].forEach(f => PAL[f] = a[f] + (b[f] - a[f]) * p);
    return PAL;
  }
  const TMP = new THREE.Color(), GREY = new THREE.Color(0x6f7782);
  function buildSky(){
    const s = G.state; if (!s.scene || s._skyDome) return;
    const U = {
      uZen:{value:new THREE.Color()}, uHor:{value:new THREE.Color()}, uGlow:{value:new THREE.Color()}, uCloud:{value:new THREE.Color()}, uShade:{value:new THREE.Color()}, uSunCol:{value:new THREE.Color()},
      uSun:{value:new THREE.Vector3(0,1,0)}, uMoon:{value:new THREE.Vector3(0,1,0)},
      uTime:{value:0}, uCover:{value:.4}, uNight:{value:0}, uDusk:{value:0}, uStorm:{value:0}, uFlash:{value:0}, uRain:{value:0}
    };
    const mat = new THREE.ShaderMaterial({uniforms:U, vertexShader:VERT, fragmentShader:FRAG, side:THREE.BackSide, depthWrite:false, depthTest:false, fog:false});
    const dome = new THREE.Mesh(new THREE.SphereGeometry(440, 40, 24), mat);
    dome.renderOrder = -1000; dome.frustumCulled = false; dome.userData.noMerge = true;
    s.scene.add(dome); s._skyDome = dome; s._skyU = U;
    if (s.clouds) s.clouds.forEach(c => c.visible = false);   // awan 3D lama diganti awan shader
  }
  const SUN = new THREE.Vector3(), MOON = new THREE.Vector3();
  function updateSky(dt){
    const s = G.state; if (!s._skyU || !s.camera) return;
    const U = s._skyU, t = s.gameTime || 720, pal = palette(t);
    const wx = s._wx || {k:0, r:0, flash:0}, k = wx.k || 0, r = wx.r || 0;
    s._skyT = (s._skyT || 0) + dt; U.uTime.value = s._skyT;
    const a = ((t - 360) / 720) * Math.PI;
    SUN.set(Math.cos(a) * 50, Math.sin(a) * 60, 20).normalize();
    const m = (((t >= 1080 ? t - 1080 : t + 360)) / 720) * Math.PI;
    MOON.set(Math.cos(m) * 50, Math.sin(m) * 60 + 8, -22).normalize();
    U.uSun.value.copy(SUN); U.uMoon.value.copy(MOON);
    const wxTint = (src, dst, lumK) => {
      dst.copy(src);
      if (k > 0) { const lum = src.r * .3 + src.g * .59 + src.b * .11; TMP.setRGB(lum * .96 * lumK, lum * lumK, lum * 1.06 * lumK); dst.lerp(TMP, .8 * k); dst.multiplyScalar(1 - .18 * k - .2 * r); }
    };
    wxTint(pal.zen, U.uZen.value, 1); wxTint(pal.hor, U.uHor.value, 1);
    U.uGlow.value.copy(pal.glow).multiplyScalar(1 - .8 * k);
    U.uCloud.value.copy(pal.cloud).lerp(GREY, .75 * k + .1 * r).multiplyScalar(1 - .15 * r);
    U.uShade.value.copy(pal.shade).lerp(GREY, .5 * k).multiplyScalar(1 - .3 * k - .15 * r);
    U.uSunCol.value.copy(pal.sun);
    U.uCover.value = Math.min(1, pal.cover + .55 * k);
    U.uNight.value = pal.night; U.uDusk.value = pal.dusk * (1 - .8 * k);
    U.uStorm.value = k; U.uRain.value = r; U.uFlash.value = Math.min(1, wx.flash || 0);
    s._skyDome.position.copy(s.camera.position);
    // kabut = warna horizon agar ujung dunia menyatu dengan langit
    if (s.scene.fog) s.scene.fog.color.copy(U.uHor.value);
    // bulan & bintang mengikuti kamera supaya terlihat sama dari mana pun
    if (s.moon) { s.moon.position.copy(s.camera.position).addScaledVector(MOON, 300); s.moon.scale.setScalar(4.7); }
    if (s.stars) s.stars.position.set(s.camera.position.x, 0, s.camera.position.z);
    if (s.clouds && s.clouds[0] && s.clouds[0].visible) s.clouds.forEach(c => c.visible = false);
  }

  /* ====== SUARA HEWAN (Web Audio, tanpa file) ====== */
  let ac = null, master = null, unlocked = false, lastSnd = 0;
  function actx(){
    if (!unlocked) return null;
    try {
      if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); master = ac.createGain(); master.gain.value = .7; master.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      return ac;
    } catch (_) { return null; }
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { unlocked = true; }, {passive:true, capture:true}));
  function env(g, t, a, peak, hold, rel){ g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a); g.gain.setValueAtTime(Math.max(.0002, peak), t + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + rel); }
  function tone(type, f0, f1, t, dur, vol, bpf, q){
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    env(g, t, Math.min(.03, dur * .3), vol, Math.max(0, dur * .35), dur * .5);
    let node = o;
    if (bpf) { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = bpf; f.Q.value = q || 3; o.connect(f); node = f; }
    node.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .1);
    return {o, g};
  }
  function snd(kind, vol){
    if (vol < .006) return;
    const now = performance.now(); if (now - lastSnd < 140) return; lastSnd = now;
    const a = actx(); if (!a) return; const t = a.currentTime + .02;
    if (kind === 'meow') {              // "Meooow"
      const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain();
      o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 5;
      o.frequency.setValueAtTime(430, t); o.frequency.linearRampToValueAtTime(800, t + .2); o.frequency.exponentialRampToValueAtTime(360, t + .78);
      f.frequency.setValueAtTime(800, t); f.frequency.linearRampToValueAtTime(2300, t + .22); f.frequency.linearRampToValueAtTime(950, t + .78);
      env(g, t, .07, vol * .9, .3, .45);
      o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + .9);
    } else if (kind === 'cluck') {      // "kok kok kok"
      const n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) tone('sawtooth', 520 + Math.random() * 120, 300, t + i * .16, .09, vol * .8, 1250, 3.5);
    } else if (kind === 'crow') {       // "kukuruyuuuk"
      tone('sawtooth', 520, 640, t, .13, vol, 1500, 2);
      tone('sawtooth', 600, 720, t + .17, .13, vol, 1500, 2);
      tone('sawtooth', 640, 820, t + .34, .16, vol, 1500, 2);
      const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
      o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 2; f.frequency.value = 1500;
      o.frequency.setValueAtTime(680, t + .56); o.frequency.linearRampToValueAtTime(980, t + .8); o.frequency.linearRampToValueAtTime(700, t + 1.5);
      lfo.frequency.value = 22; lg.gain.value = 18; lfo.connect(lg); lg.connect(o.frequency);
      env(g, t + .56, .05, vol, .6, .45);
      o.connect(f); f.connect(g); g.connect(master); o.start(t + .56); o.stop(t + 1.7); lfo.start(t + .56); lfo.stop(t + 1.7);
    } else if (kind === 'chirp') {      // "cuit cuit"
      const n = 2 + Math.floor(Math.random() * 3), base = 2600 + Math.random() * 1400;
      for (let i = 0; i < n; i++) tone('sine', base, base * (1.25 + Math.random() * .3), t + i * .13, .08, vol * .6);
    }
  }
  const volAt = (d, R) => d >= R ? 0 : Math.pow(1 - d / R, 2);

  /* ====== HEWAN: burung, kucing (+ ayam yang sudah ada diberi suara) ====== */
  const LM = c => new THREE.MeshLambertMaterial({color:c});
  function makeBird(col, belly, sc){
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), LM(col)); body.scale.set(.8, .75, 1.5); g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), LM(col)); head.position.set(0, .1, .32); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(.04, .14, 6), LM(0xffb300)); beak.rotation.x = Math.PI / 2; beak.position.set(0, .08, .47); g.add(beak);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(.16, .02, .3), LM(col)); tail.position.set(0, .02, -.4); g.add(tail);
    const wg = new THREE.BoxGeometry(.55, .02, .28);
    const mk = sd => { const w = new THREE.Group(); w.position.set(sd * .14, .08, 0); const m = new THREE.Mesh(wg, LM(belly || col)); m.position.x = sd * .28; w.add(m); g.add(w); return w; };
    g.userData.wL = mk(-1); g.userData.wR = mk(1);
    g.rotation.order = 'YXZ'; g.scale.setScalar(sc || 1.4);
    return g;
  }
  const flap = (g, a) => { g.userData.wL.rotation.z = -a; g.userData.wR.rotation.z = a; };
  function makeCat(fur, fur2, white){
    const g = new THREE.Group(), torso = new THREE.Group(); torso.position.set(0, .34, -.3); g.add(torso);
    const add = (geo, c, x, y, z, parent) => { const m = new THREE.Mesh(geo, LM(c)); m.position.set(x, y, z); (parent || torso).add(m); return m; };
    const body = add(new THREE.SphereGeometry(.26, 10, 8), fur, 0, .08, .3); body.scale.set(.78, .72, 1.55);
    if (white) { const bl = add(new THREE.SphereGeometry(.2, 8, 6), 0xf5f5f0, 0, .0, .38); bl.scale.set(.7, .6, 1.2); }
    const head = new THREE.Group(); head.position.set(0, .3, .62); torso.add(head);
    add(new THREE.SphereGeometry(.17, 10, 8), fur, 0, 0, 0, head);
    [-1, 1].forEach(sd => {
      const ear = add(new THREE.ConeGeometry(.06, .13, 4), fur2, sd * .1, .15, -.01, head); ear.rotation.z = -sd * .2;
      add(new THREE.SphereGeometry(.028, 6, 5), 0x1b5e20, sd * .065, .03, .15, head);
      add(new THREE.BoxGeometry(.006, .03, .01), 0x111111, sd * .065, .03, .172, head);
    });
    add(new THREE.SphereGeometry(.03, 6, 5), 0xf48fb1, 0, -.02, .17, head);
    const tailG = new THREE.Group(); tailG.position.set(0, .12, -.1); torso.add(tailG);
    const tl = add(new THREE.CylinderGeometry(.035, .03, .55, 6), fur2, 0, .22, -.08, tailG); tl.rotation.x = -.35;
    const legs = [];
    [[-.1, .55], [.1, .55]].forEach(([x, z]) => { const L = new THREE.Group(); L.position.set(x, -.02, z); torso.add(L); add(new THREE.BoxGeometry(.07, .3, .07), fur, 0, -.15, 0, L); legs.push(L); });
    [[-.11, .02], [.11, .02]].forEach(([x, z]) => { const L = new THREE.Group(); L.position.set(x, .0, z); torso.add(L); add(new THREE.BoxGeometry(.08, .3, .08), fur, 0, -.15, 0, L); legs.push(L); });
    g.userData = {torso, head, tail:tailG, legs, body};
    g.rotation.order = 'YXZ'; g.scale.setScalar(1.25);
    return g;
  }
  const freeSpot = (x, z, R) => {
    for (let i = 0; i < 30; i++) {
      const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * R, nx = x + Math.cos(a) * d, nz = z + Math.sin(a) * d;
      if (!G.checkCollision(nx, nz, .6)) return [nx, nz];
    }
    return [x, z];
  };
  function buildFauna(){
    const s = G.state; if (!s.scene || s._fauna) return;
    const F = s._fauna = {birds:[], sparrows:[], cats:[], t:0, nextCrow:8, nextCluck:3, nextChirp:4};
    const cols = [[0x4a4a52, 0xdddde2], [0x5a3b2b, 0xe6d8c4], [0x2e4d6b, 0xcfd8e0], [0x6b4c2a, 0xf0e2c8]];
    [[20, -5, 40, 17], [85, 10, 55, 21], [-30, 20, 36, 15]].forEach(([cx, cz, R, H], fi) => {
      const n = fi === 1 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const c = cols[(fi + i) % cols.length], g = makeBird(c[0], c[1], 1.9); s.scene.add(g);
        F.birds.push({g, cx, cz, R:R * (0.85 + Math.random() * .3), H:H + Math.random() * 5, a:Math.random() * 6.28, w:(.12 + Math.random() * .08) * (i % 2 ? -1 : 1), ph:Math.random() * 6});
      }
    });
    [[34, 20], [48, 25], [-6, 12], [72, 19], [100, 29]].forEach(([x, z]) => {
      for (let i = 0; i < 2; i++) {
        const g = makeBird(0x8d6e4a, 0xd7ccc8, 1.0); s.scene.add(g);
        const sp = freeSpot(x, z, 6); g.position.set(sp[0], .14, sp[1]); g.rotation.y = Math.random() * 6.28; flap(g, .12);
        F.sparrows.push({g, hx:x, hz:z, mode:'peck', t:Math.random() * 5, fx:0, fz:0, tx:0, tz:0, u:0});
      }
    });
    [[0xe08a2e, 0xb36a1a, false], [0x2b2b30, 0x1a1a1d, true], [0x9a9a9f, 0x7a7a80, false], [0xf2efe6, 0xd9c7a8, false]].forEach(([c1, c2, wh], i) => {
      const home = [[34, 19], [62, 21], [-14, 12], [96, 30]][i];
      const g = makeCat(c1, c2, wh); s.scene.add(g);
      const sp = freeSpot(home[0], home[1], 5); g.position.set(sp[0], 0, sp[1]);
      F.cats.push({g, hx:home[0], hz:home[1], mode:'sit', t:2 + Math.random() * 4, tx:sp[0], tz:sp[1], yaw:Math.random() * 6.28, ph:Math.random() * 6, meowCd:4 + Math.random() * 8, sit:0, sleep:0});
    });
  }
  function updateFauna(dt){
    const s = G.state, F = s._fauna, p = P(); if (!F || !p) return;
    dt = Math.min(dt, .05); F.t += dt;
    const hr = (s.gameTime || 720) / 60, day = hr >= 5.8 && hr < 17.9, wx = s._wx || {k:0, r:0};
    const px = p.position.x, pz = p.position.z, t = F.t;
    // burung terbang
    let nearBird = 1e9;
    F.birds.forEach(b => {
      b.g.visible = day && wx.r < .25;
      if (!b.g.visible) return;
      b.a += b.w * dt;
      const x = b.cx + Math.cos(b.a) * b.R, z = b.cz + Math.sin(b.a) * b.R, y = b.H + Math.sin(t * .7 + b.ph) * 1.4;
      const sg = b.w > 0 ? 1 : -1;
      b.g.position.set(x, y, z);
      b.g.rotation.y = Math.atan2(-Math.sin(b.a) * sg, Math.cos(b.a) * sg);
      b.g.rotation.z = -.28 * sg;
      flap(b.g, Math.sin(t * 13 + b.ph) * .75 * (Math.sin(t * .6 + b.ph) > -.5 ? 1 : .15));
      nearBird = Math.min(nearBird, Math.hypot(x - px, z - pz));
    });
    // burung pipit di tanah
    F.sparrows.forEach(b => {
      b.g.visible = day && wx.r < .4; if (!b.g.visible) return;
      const pos = b.g.position, d = Math.hypot(pos.x - px, pos.z - pz);
      b.t += dt;
      if (b.mode === 'peck') {
        flap(b.g, .1); b.g.rotation.x = (Math.sin(b.t * 3 + pos.x) > .55) ? .55 : 0;
        if (d < 3.2) { const q = freeSpot(b.hx, b.hz, 12); b.fx = pos.x; b.fz = pos.z; b.tx = q[0]; b.tz = q[1]; b.u = 0; b.mode = 'fly'; b.g.rotation.x = 0; b.g.rotation.y = Math.atan2(b.tx - b.fx, b.tz - b.fz); }
        else if (Math.random() < dt * .25) b.g.rotation.y += (Math.random() - .5) * 2;
      } else {
        b.u += dt / 2.2;
        const u = Math.min(1, b.u);
        pos.x = b.fx + (b.tx - b.fx) * u; pos.z = b.fz + (b.tz - b.fz) * u; pos.y = .14 + Math.sin(u * Math.PI) * 3.2;
        flap(b.g, Math.sin(t * 28) * .9);
        if (u >= 1) { b.mode = 'peck'; pos.y = .14; }
      }
      nearBird = Math.min(nearBird, d);
    });
    // kucing
    F.cats.forEach(c => {
      const g = c.g, u = g.userData, pos = g.position, d = Math.hypot(pos.x - px, pos.z - pz);
      c.t -= dt; c.ph += dt;
      if (c.mode === 'walk') {
        const dx = c.tx - pos.x, dz = c.tz - pos.z, dist = Math.hypot(dx, dz);
        const want = Math.atan2(dx, dz); let df = want - c.yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); c.yaw += df * Math.min(1, dt * 6);
        const sp = .95, nx = pos.x + Math.sin(c.yaw) * sp * dt, nz = pos.z + Math.cos(c.yaw) * sp * dt;
        if (dist < .3 || G.checkCollision(nx, nz, .35)) { c.mode = Math.random() < .35 ? 'sleep' : 'sit'; c.t = 5 + Math.random() * 9; }
        else { pos.x = nx; pos.z = nz; }
        const sw = Math.sin(c.ph * 10) * .6; u.legs[0].rotation.x = sw; u.legs[3].rotation.x = sw; u.legs[1].rotation.x = -sw; u.legs[2].rotation.x = -sw;
      } else {
        u.legs.forEach(l => l.rotation.x *= .85);
        if (d < 6 && c.mode !== 'sleep') { const want = Math.atan2(px - pos.x, pz - pos.z); let df = want - c.yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); c.yaw += df * Math.min(1, dt * 3); }
        if (c.t <= 0) { const q = freeSpot(c.hx, c.hz, 8); c.tx = q[0]; c.tz = q[1]; c.mode = 'walk'; c.t = 12; }
      }
      c.sit += ((c.mode === 'sit' ? 1 : 0) - c.sit) * Math.min(1, dt * 4);
      c.sleep += ((c.mode === 'sleep' ? 1 : 0) - c.sleep) * Math.min(1, dt * 3);
      g.rotation.y = c.yaw;
      u.torso.rotation.x = -.75 * c.sit; u.torso.scale.y = 1 - .35 * c.sleep; u.torso.position.y = .34 - .18 * c.sleep;
      u.head.rotation.x = .5 * c.sleep + (c.mode === 'sit' ? Math.sin(c.ph * .8) * .08 : 0);
      u.legs.forEach(l => l.visible = c.sleep < .6);
      u.tail.rotation.y = Math.sin(c.ph * (c.mode === 'walk' ? 3 : 1.6)) * (c.mode === 'sleep' ? .1 : .5);
      u.tail.rotation.x = c.mode === 'walk' ? -.3 : .2;
      c.meowCd -= dt;
      if (c.meowCd <= 0 && c.mode !== 'sleep') {
        const v = volAt(d, 18);
        if (v > 0) snd('meow', .34 * v + (d < 5 ? .06 : 0));
        c.meowCd = d < 7 ? 6 + Math.random() * 6 : 14 + Math.random() * 18;
      }
    });
    // ayam (yang sudah ada) + jago berkokok
    const ch = s._chickens || [];
    F.nextCluck -= dt;
    if (F.nextCluck <= 0 && ch.length) {
      const c = ch[Math.floor(Math.random() * ch.length)], d = Math.hypot(c.g.position.x - px, c.g.position.z - pz);
      snd('cluck', .3 * volAt(d, 30)); F.nextCluck = 2.5 + Math.random() * 6;
    }
    F.nextCrow -= dt;
    if (F.nextCrow <= 0 && ch[1]) {
      const d = Math.hypot(ch[1].g.position.x - px, ch[1].g.position.z - pz);
      snd('crow', .42 * volAt(d, 70));
      F.nextCrow = (hr >= 4.5 && hr < 7.5) ? 18 + Math.random() * 22 : 90 + Math.random() * 120;
    }
    // kicau burung
    F.nextChirp -= dt;
    if (F.nextChirp <= 0) {
      if (day && wx.r < .3) snd('chirp', .26 * volAt(nearBird, 35));
      F.nextChirp = (hr < 8.5 ? 2 : 4) + Math.random() * 5;
    }
    // Bilal mengaji: goyang pelan
    const bn = s._bilalSit;
    if (bn) bn.obj.rotation.x = Math.sin(t * 1.3) * .035;
  }

  /* ====== PASANG KE GAME ====== */
  function setup(){
    const s = G.state; if (!s || !s.scene) return;
    try { buildSky(); } catch (e) { console.warn('sky', e); }
    try { buildFauna(); } catch (e) { console.warn('fauna', e); }
    try { saungProps(); } catch (e) { console.warn('saung', e); }
    try { poseBilal(); } catch (e) { console.warn('bilal', e); }
  }
  const oldInit = G.initWorld;
  G.initWorld = function(){ const r = oldInit.apply(this, arguments); setup(); return r; };
  if (G.state && G.state.scene) setup();
  const oldUC = G.updateClouds;
  G.updateClouds = function(dt){
    const r = oldUC.apply(this, arguments);
    try { updateSky(dt); updateFauna(dt); } catch (e) { if (!G._skyErr) { G._skyErr = 1; console.warn('sky/fauna', e); } }
    return r;
  };
})();
