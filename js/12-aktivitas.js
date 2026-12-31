
(function(){
  'use strict';
  const G = window.Game; if (!G) return;
  const H = 3.4, L = 2.8, SPACING = 0.95, OMEGA = 2.0, AMP_RIDE = 0.6, AMP_IDLE = 0.035;
  const swings = [
    {i:1, ox:-SPACING, ph:0.0, a:AMP_IDLE, riders:new Set(), grp:null, seat:null},
    {i:2, ox: SPACING, ph:0.9, a:AMP_IDLE, riders:new Set(), grp:null, seat:null}
  ];
  let base = null;
  const RX = /^swing([12])$/;
  ['swing1','swing2'].forEach((k, i) => { G.EMOTES[k] = {dur:1e9, emoji:'🪢', label:'Ayunan ' + (i + 1), persist:true, noBubble:true, hidden:true}; });

  const P = () => G.state && G.state.playerObj;
  const persist = em => !!(em && G.EMOTES[em.k] && G.EMOTES[em.k].persist);
  const canAct = () => { const s = G.state; return !!(s && s.started && !s.paused && !s.sleeping && !s.dialogActive && !s.introActive && !s.currentActivity && !s.sitting && s.playerObj && !document.body.classList.contains('riding')); };
  function net(k){
    try {
      const s = G.state;
      if (s.mabarActive && s.currentRoomCode && typeof mabarDB !== 'undefined' && mabarDB && s.anonymousUserId)
        mabarDB.ref('rooms/' + s.currentRoomCode + '/players/' + s.anonymousUserId).update({emote:{k:k, ts:Date.now()}}).catch(() => {});
    } catch (_) {}
  }

  /* cari lahan kosong di dekat gubuk (97,33) */
  function pickSpot(){
    const cands = [[106.5, 32], [105, 44], [97, 44.5], [85, 42], [108, 24]];
    const hay = [[90, 38], [91.5, 40.5], [104, 38]];
    for (const c of cands) {
      let ok = !(Math.abs(c[0] - 97) < 7.5 && Math.abs(c[1] - 33) < 5.5);
      hay.forEach(h => { if (Math.hypot(c[0] - h[0], c[1] - h[1]) < 5.5) ok = false; });
      for (let x = -3; x <= 3 && ok; x += 1) for (let z = -2.4; z <= 2.4 && ok; z += 0.8) { if (G.checkCollision(c[0] + x, c[1] + z, 0.5, 0)) ok = false; }
      if (ok) return {x:c[0], z:c[1]};
    }
    return {x:106.5, z:32};
  }

  function build(){
    const s = G.state; if (!s || !s.scene || s._swingBuilt) return;
    s._swingBuilt = true;
    const sp = base = pickSpot();
    const DARK = 0x4a2d14, WOOD = 0x8a5a2e, ROPE = 0xd9c08a, SEAT = 0xb98a55, ACC = 0xc0392b;
    const add = m => { m.castShadow = true; s.scene.add(m); return m; };
    const legGeo = G._cgeo('sw_leg', () => new THREE.CylinderGeometry(0.11, 0.14, 3.62, 8));
    [-2.5, 2.5].forEach(dx => [1, -1].forEach(sg => {
      const m = new THREE.Mesh(legGeo, G._getMat(DARK));
      m.position.set(sp.x + dx, H / 2, sp.z + sg * 0.6);
      m.rotation.x = -sg * Math.atan2(1.2, H);
      add(m);
      s.collidables.push({position:{x:sp.x + dx, z:sp.z + sg * 1.2}, w:0.45, d:0.45});
    }));
    const beam = new THREE.Mesh(G._cgeo('sw_beam', () => new THREE.CylinderGeometry(0.13, 0.13, 5.6, 10)), G._getMat(WOOD));
    beam.rotation.z = Math.PI / 2; beam.position.set(sp.x, H + 0.02, sp.z); add(beam);
    [-2.5, 2.5].forEach(dx => { const cap = new THREE.Mesh(G._getBoxGeo(0.34, 0.34, 0.34), G._getMat(ACC)); cap.position.set(sp.x + dx, H + 0.02, sp.z); add(cap); });
    const ropeGeo = G._cgeo('sw_rope', () => new THREE.CylinderGeometry(0.025, 0.025, L, 5));
    swings.forEach(sw => {
      const g = new THREE.Group(); g.position.set(sp.x + sw.ox, H, sp.z); s.scene.add(g);
      [-0.4, 0.4].forEach(rx => {
        const r = new THREE.Mesh(ropeGeo, G._getMat(ROPE)); r.position.set(rx, -L / 2, 0); g.add(r);
        const hook = new THREE.Mesh(G._getBoxGeo(0.12, 0.12, 0.12), G._getMat(DARK)); hook.position.set(rx, 0, 0); g.add(hook);
      });
      const seat = new THREE.Group(); seat.position.set(0, -L, 0); g.add(seat);
      const plank = new THREE.Mesh(G._getBoxGeo(0.95, 0.08, 0.42), G._getMat(SEAT)); plank.castShadow = true; seat.add(plank);
      const edge = new THREE.Mesh(G._getBoxGeo(0.97, 0.03, 0.1), G._getMat(ACC)); edge.position.set(0, 0.045, 0.16); seat.add(edge);
      sw.grp = g; sw.seat = seat;
    });
  }

  /* pose pengendara: duduk, pegang tali, kaki mengayun searah gerak */
  function pose(ch, sw, th, n){
    const u = ch.userData, em = u._em; if (!em) return;
    const e = Math.min(1, em.t / 0.35), k = e * e * (3 - 2 * e);
    const a = -th * 0.35 * k;
    ch.rotation.order = 'YXZ'; ch.rotation.y = 0; ch.rotation.z = 0; ch.rotation.x = a;
    const hx = base.x + sw.ox, hy = H - L * Math.cos(th) + 0.09, hz = base.z + L * Math.sin(th);
    ch.position.set(hx, hy - 1.15 * Math.cos(a), hz - 1.15 * Math.sin(a));
    const lg = (-1.05 - 0.5 * n) * k;
    [u.legL, u.legR].forEach((l, i) => { if (l) { l.rotation.x = lg; l.rotation.z = (i ? 1 : -1) * 0.07 * k; } });
    [u.armL, u.armR].forEach(r => { if (r) { r.scale.y = 1; r.rotation.x = (-2.15 + 0.1 * n) * k; r.rotation.z = 0; } });
  }

  function tick(dt){
    const s = G.state; if (!s || !s._swingBuilt || !base) return;
    const ph0 = OMEGA * (Date.now() / 1000);
    swings.forEach(sw => {
      sw.riders.forEach(ch => { const em = ch.userData._em; if (!ch.parent || !em || !RX.test(em.k)) sw.riders.delete(ch); });
      const tgt = sw.riders.size ? AMP_RIDE : AMP_IDLE;
      sw.a += (tgt - sw.a) * (1 - Math.exp(-dt * (tgt > sw.a ? 0.9 : 0.45)));
      const ph = ph0 + sw.ph, sn = Math.sin(ph), th = sw.a * sn;
      sw.grp.rotation.x = -th;
      sw.seat.rotation.x = th;
      const n = sn * Math.min(1, sw.a / AMP_RIDE);
      sw.riders.forEach(ch => pose(ch, sw, th, n));
    });
  }

  /* daftarkan / lepas pengendara lewat sistem emote (juga untuk pemain online) */
  const oStart = G._emoteStart;
  G._emoteStart = function(ch, kind){
    const r = oStart.apply(this, arguments);
    const m = RX.exec(kind || '');
    if (m && base) { swings[+m[1] - 1].riders.add(ch); ch.userData._swing = +m[1]; }
    return r;
  };
  const oEnd = G._emoteEnd;
  G._emoteEnd = function(ch){
    const u = ch && ch.userData, em = u && u._em, m = em && RX.exec(em.k || '');
    const r = oEnd.apply(this, arguments);
    if (m && base) {
      const sw = swings[+m[1] - 1];
      sw.riders.delete(ch); u._swing = 0; u._baseY = 0;
      ch.rotation.x = 0; ch.rotation.z = 0;
      ch.position.set(base.x + sw.ox, 0, base.z + 2.5);
    }
    return r;
  };
  const oTick = G._emoteTick;
  G._emoteTick = function(dt){
    oTick.apply(this, arguments);
    try { tick(dt); } catch (e) { if (!G._swErr) { G._swErr = 1; console.warn('ayunan', e); } }
  };

  /* tombol & tombol keyboard */
  function nearestFree(){
    const p = P(); if (!p || !base) return null;
    let best = null, bd = 2.9;
    swings.forEach(sw => {
      if (sw.riders.size) return;
      const d = Math.hypot(p.position.x - (base.x + sw.ox), p.position.z - base.z);
      if (d < bd) { bd = d; best = sw; }
    });
    return best;
  }
  function startSwing(sw){
    const p = P(); if (!p || !sw || !canAct()) return;
    const s = G.state;
    s.running = false; try { G.setRunSound(false); } catch (_) {}
    if (p.userData._em) G._emoteEnd(p);
    p.rotation.order = 'YXZ'; p.userData._baseY = 0; p.userData._fy = 0;
    const kind = 'swing' + sw.i;
    G._emoteStart(p, kind); net(kind);
    G.showToast('🪢 Naik ayunan — tekan Berdiri untuk turun');
  }
  const box = document.getElementById('seatBtns');
  const btn = document.createElement('button');
  btn.className = 'seatBtn'; btn.id = 'btnSwing'; btn.type = 'button'; btn.textContent = '🪢 Naik Ayunan';
  if (box) box.appendChild(btn);
  btn.addEventListener('click', () => { const sw = nearestFree(); if (sw) startSwing(sw); });
  document.addEventListener('keydown', e => {
    const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
    if (!e.key || e.key.toLowerCase() !== 'c') return;
    const p = P(); if (!p || !canAct() || persist(p.userData._em)) return;
    const sw = nearestFree(); if (sw) startSwing(sw);
  });
  setInterval(() => {
    const p = P(), ok = !!p && canAct() && !persist(p.userData._em);
    btn.classList.toggle('show', !!(ok && nearestFree()));
  }, 150);

  function setup(){ try { build(); } catch (e) { console.warn('ayunan build', e); } }
  const oInit = G.initWorld;
  G.initWorld = function(){ const r = oInit.apply(this, arguments); setup(); return r; };
  if (G.state && G.state.scene) setup();
})();
/* =====================================================================
   PATCH: Perjalanan bis/mobil • Subtitle Adzan • NPC Wudhu+Sholat • Emote Sholat
   ===================================================================== */
(function(){
  const G = Game;

  /* ---------- 0. Isyarat teks adzan (EDIT DI SINI bila perlu) ----------
     [mulai(detik), selesai(detik), Arab, Latin, Terjemahan]
     Waktu mengikuti posisi audio adzan (adzanAudio.currentTime) — disinkronkan dengan subtitle video adzan irama sholawat.        */
  window.ADZAN_CUES = [
    [0.00, 19.65, 'اللّٰهُ أَكْبَرُ، اللّٰهُ أَكْبَرُ', 'Allāhu Akbar, Allāhu Akbar', 'Allah Maha Besar, Allah Maha Besar'],
    [19.65, 39.15, 'اللّٰهُ أَكْبَرُ، اللّٰهُ أَكْبَرُ', 'Allāhu Akbar, Allāhu Akbar', 'Allah Maha Besar, Allah Maha Besar'],
    [39.15, 58.40, 'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ', 'Asyhadu an lā ilāha illallāh', 'Aku bersaksi tiada Tuhan selain Allah'],
    [58.40, 78.90, 'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ', 'Asyhadu an lā ilāha illallāh', 'Aku bersaksi tiada Tuhan selain Allah'],
    [78.90, 97.40, 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللّٰهِ', 'Asyhadu anna Muḥammadar rasūlullāh', 'Aku bersaksi bahwa Muhammad adalah utusan Allah'],
    [97.40, 117.15, 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللّٰهِ', 'Asyhadu anna Muḥammadar rasūlullāh', 'Aku bersaksi bahwa Muhammad adalah utusan Allah'],
    [117.15, 136.15, 'حَيَّ عَلَى الصَّلَاةِ', 'Ḥayya ʿalaṣ-ṣalāh', 'Marilah mengerjakan sholat'],
    [136.15, 158.90, 'حَيَّ عَلَى الصَّلَاةِ', 'Ḥayya ʿalaṣ-ṣalāh', 'Marilah mengerjakan sholat'],
    [158.90, 177.90, 'حَيَّ عَلَى الْفَلَاحِ', 'Ḥayya ʿalal falāḥ', 'Marilah menuju kemenangan'],
    [177.90, 197.65, 'حَيَّ عَلَى الْفَلَاحِ', 'Ḥayya ʿalal falāḥ', 'Marilah menuju kemenangan'],
    [197.65, 219.15, 'اللّٰهُ أَكْبَرُ', 'Allāhu Akbar', 'Allah Maha Besar'],
    [219.15, 240.40, 'اللّٰهُ أَكْبَرُ', 'Allāhu Akbar', 'Allah Maha Besar'],
    [240.40, 257.50, 'لَا إِلٰهَ إِلَّا اللّٰهُ', 'Lā ilāha illallāh', 'Tiada Tuhan selain Allah']
  ];

  /* ---------- 1. Rok karakter perempuan jadi bagian terpisah (agar bisa ikut rukuk/sujud) ---------- */
  const oCC = G.createCharacter;
  G.createCharacter = function(opts){
    const g = oCC.apply(this, arguments);
    try {
      if (opts && opts.gender === 'female' && this._cgeoCache && !g.userData.skirt) {
        const C = this._cgeoCache, ks = [C.dress, C.hem, C.hem2].filter(Boolean);
        const parts = g.children.filter(c => c.isMesh && ks.indexOf(c.geometry) >= 0);
        if (parts.length) {
          const sk = new THREE.Group(); sk.position.set(0, 1.4, 0); g.add(sk);
          parts.forEach(m => { g.remove(m); m.position.y -= 1.4; sk.add(m); });
          g.userData.skirt = sk;
        }
      }
    } catch (e) { console.warn('skirt', e); }
    return g;
  };

  /* ---------- 2. POSE SHOLAT (dipakai emote pemain & NPC) ---------- */
  //            th    hy   lg    ls    aw     az    as   yw
  const POSES = {
    stand:  [0,    1.4,  0,    1,    0,     0,    1,    0],
    takbir: [0,    1.4,  0,    1,   -2.55, -0.12, 0.72, 0],
    qiyam:  [0.04, 1.4,  0,    1,   -1.3,   0.5,  0.55, 0],
    rukuk:  [1.5,  1.4,  0,    1,    0.7,   0,    0.9,  0],
    itidal: [0,    1.4,  0,    1,   -0.05,  0.02, 1,    0],
    sujud:  [1.5,  0.36,  1.45, 0.55,-0.1,   0,    0.42, 0],
    duduk:  [0.05, 0.3,  1.45, 0.55,-1.15,  0.12, 0.6,  0],
    bangkit:[0,    1.4,  0,    1,   -0.2,   0.2,  0.8,  0],
    salamR: [0.05, 0.3,  1.45, 0.55,-1.15,  0.12, 0.6, -0.95],
    salamL: [0.05, 0.3,  1.45, 0.55,-1.15,  0.12, 0.6,  0.95]
  };
  const SEQ_RAW = [
    ['takbir',1.8],['qiyam',2.4],['rukuk',2.0],['itidal',1.5],['sujud',2.0],['duduk',1.5],['sujud',2.0],['bangkit',1.4],
    ['qiyam',2.0],['rukuk',2.0],['itidal',1.5],['sujud',2.0],['duduk',1.5],['sujud',2.0],['duduk',3.0],['salamR',1.4],['salamL',1.4],['stand',1.0]
  ];
  let TOTAL = 0; const SEQ = SEQ_RAW.map(([n, d]) => { const o = {n, d, s: TOTAL}; TOTAL += d; return o; });
  G.SHOLAT_TOTAL = TOTAL;

  function poseAt(t){
    let i = 0; while (i < SEQ.length - 1 && t >= SEQ[i].s + SEQ[i].d) i++;
    const ph = SEQ[i], prev = POSES[i ? SEQ[i - 1].n : 'stand'], cur = POSES[ph.n];
    const tr = Math.min(0.75, ph.d * 0.5), u = Math.max(0, Math.min(1, (t - ph.s) / tr)), k = u * u * (3 - 2 * u);
    return prev.map((v, j) => v + (cur[j] - v) * k);
  }
  function shBegin(ch){
    const u = ch.userData;
    u._sh = {bx: ch.position.x, by: ch.position.y, bz: ch.position.z, yaw0: ch.rotation.y, ord: ch.rotation.order};
    ch.rotation.order = 'YXZ';
  }
  function shLimbsReset(u){
    [u.legL, u.legR].forEach(l => { if (l) { l.rotation.set(0, 0, 0); l.scale.y = 1; } });
    [u.armL, u.armR].forEach(a => { if (a) { a.rotation.set(0, 0, 0); a.scale.y = 1; } });
    if (u.skirt) { u.skirt.rotation.set(0, 0, 0); u.skirt.scale.y = 1; }
  }
  function shEnd(ch){
    const u = ch.userData, st = u._sh; if (!st) return;
    ch.position.set(st.bx, st.by, st.bz);
    ch.rotation.set(0, st.yaw0, 0); ch.rotation.order = st.ord || 'XYZ';
    shLimbsReset(u); u._sh = null;
  }
  function shApply(ch, t){
    const u = ch.userData, st = u._sh; if (!st) return;
    const P = poseAt(t), th = P[0], hy = P[1], lg = P[2], ls = P[3], aw = P[4], az = P[5], as = P[6], yw = P[7];
    const yaw = st.yaw0 + yw, back = -1.4 * Math.sin(th);
    ch.rotation.set(th, yaw, 0);
    ch.position.set(st.bx + Math.sin(yaw) * back, st.by + hy - 1.4 * Math.cos(th), st.bz + Math.cos(yaw) * back);
    [u.legL, u.legR].forEach(l => { if (l) { l.rotation.x = lg - th; l.rotation.z = 0; l.scale.y = ls; } });
    if (u.armL) { u.armL.rotation.x = aw - th; u.armL.rotation.z = az;  u.armL.scale.y = as; }
    if (u.armR) { u.armR.rotation.x = aw - th; u.armR.rotation.z = -az; u.armR.scale.y = as; }
    if (u.skirt) { u.skirt.rotation.x = lg - th; u.skirt.scale.y = ls; }
  }

  /* ---------- 3. EMOTE SHOLAT (takbir → rukuk → sujud → tahiyat → salam) ---------- */
  G.EMOTES.sholat = {dur: TOTAL, emoji: '🕌', label: 'Sholat', noBubble: true};

  const oES = G._emoteStart;
  G._emoteStart = function(ch, kind){
    const r = oES.apply(this, arguments);
    if (kind === 'sholat') {
      shBegin(ch);
      if (ch === this.state.playerObj) this.showToast('🕌 Sholat 2 rakaat sampai salam — gerak untuk berhenti');
    }
    return r;
  };
  const oEE = G._emoteEnd;
  G._emoteEnd = function(ch){
    const em = ch && ch.userData && ch.userData._em, was = em && em.k === 'sholat';
    const r = oEE.apply(this, arguments);
    if (was) shEnd(ch);
    return r;
  };
  const oET = G._emoteTick;
  G._emoteTick = function(dt){
    oET.apply(this, arguments);
    const s = this.state;
    const run = ch => { const u = ch && ch.userData, em = u && u._em; if (em && em.k === 'sholat' && u._sh) shApply(ch, em.t); };
    try { run(s.playerObj); Object.values(s.mabarPlayers || {}).forEach(mp => run(mp.obj)); } catch (e) {}
    try { jTick(dt); } catch (e) { if (!G._jErr) { G._jErr = 1; console.warn('jamaah', e); } }
  };

  /* ---------- 4. PERJALANAN BIS/MOBIL (kamera hanya menyorot kendaraan) ---------- */
  function lerpKey(keys, u){
    let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1];
    let k = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); k = k * k * (3 - 2 * k);
    const mix = (p, q) => p.map((v, j) => v + (q[j] - v) * k);
    return {off: mix(a[1], b[1]), look: mix(a[2], b[2])};
  }
  G._roadTrip = function(cfg){
    const s = this.state, veh = cfg.veh, cam = s.camera, T = Math.abs(cfg.to - cfg.from) / cfg.speed;
    const se = document.getElementById('subtitleOverlay'), cap = document.getElementById('introCaption');
    let ci = -1;
    return new Promise(resolve => {
      const t0 = performance.now(); let last = t0;
      const step = now => {
        const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
        const u = Math.min(1, t / T), x = cfg.from + (cfg.to - cfg.from) * u;
        veh.position.x = x;
        veh.position.y = Math.abs(Math.sin(t * 13)) * 0.025;
        veh.rotation.z = Math.sin(t * 7) * 0.004;
        (cfg.wheels || []).forEach(w => { w.rotation.z -= cfg.speed * dt / cfg.wheelR; });
        if (s.playerObj) s.playerObj.position.set(x, 0, cfg.z);
        const kf = lerpKey(cfg.cam, u), sh = 0.012;
        cam.position.set(x + kf.off[0] + Math.sin(t * 9) * sh, kf.off[1] + Math.sin(t * 11) * sh, cfg.z + kf.off[2]);
        cam.lookAt(x + kf.look[0], kf.look[1], cfg.z + kf.look[2]);
        if (cfg.caps) { let n = -1; cfg.caps.forEach((c, i) => { if (t >= c[0]) n = i; }); if (n !== ci && n >= 0) { ci = n; if (cfg.caps[n][1] && se) se.innerHTML = cfg.caps[n][1]; if (cfg.caps[n][2] && cap) cap.textContent = cfg.caps[n][2]; } }
        if (u < 1) requestAnimationFrame(step); else { veh.position.y = 0; veh.rotation.z = 0; resolve(); }
      };
      requestAnimationFrame(step);
    });
  };

  /* rambu jalan menuju sekolah */
  function buildRoadProps(){
    const s = G.state; if (!s || !s.scene || s._roadPropsBuilt) return; s._roadPropsBuilt = true;
    [[-66, 'SEKOLAH AL HIJRAH', '➜ 250 m • Ilmu & Ibadah'], [-46, 'SEKOLAH AL HIJRAH', '➜ 100 m • Hati-hati di jalan']].forEach(([x, t1, t2]) => {
      G.dCyl(x - 1.7, 1.2, 9, 0.07, 0.07, 2.4, 0x6b7280, 8);
      G.dCyl(x + 1.7, 1.2, 9, 0.07, 0.07, 2.4, 0x6b7280, 8);
      G.dSign(x, 2.4, 9.05, 4.2, 1.0, [{t: t1, size: 42, glow: '#fde68a', color: '#fef3c7'}, {t: t2, size: 20, color: '#a7f3d0'}], {bg: ['#0f766e', '#064e3b'], border: '#d4af37'});
    });
  }

  /* ---------- 5. NPC JAMAAH: wudhu → masjid → sholat berjamaah ---------- */
  const J = {list: [], busy: false, ready: false, imam: null, first: 0, go: false, cols: [], grid: null};
  const WUDHU = [[-31.3, 33.85], [-30, 33.85], [-28.7, 33.85], [-21, 33.85], [-19.7, 33.85]];
  const SAF = [[21.8, -12.0], [23.6, -12.0], [26.4, -12.0], [28.2, -12.0], [25, -10.4]];
  const CAST = []; /* NPC wudhu/sholat di luar gerbang dihapus */
  function refreshCols(){
    J.cols = (G.state.collidables || []).filter(c => !c.isDoor && c.lv !== 'u').map(c => [c.position.x, c.position.z, c.w || 0.5, c.d || 0.5]);
    J.grid = null;
  }
  function blocked(x, z, r){
    const cs = J.cols;
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i], cx = Math.max(c[0] - c[2], Math.min(x, c[0] + c[2])), cz = Math.max(c[1] - c[3], Math.min(z, c[1] + c[3]));
      const dx = x - cx, dz = z - cz; if (dx * dx + dz * dz < r * r) return true;
    }
    return false;
  }
  const GX0 = -72, GZ0 = -48, GNX = 176, GNZ = 112, R = 0.5;
  function cellFree(ix, iz){
    if (ix < 0 || iz < 0 || ix >= GNX || iz >= GNZ) return false;
    const k = iz * GNX + ix, g = J.grid; if (g[k]) return g[k] === 1;
    const ok = !blocked(GX0 + ix + 0.5, GZ0 + iz + 0.5, R); g[k] = ok ? 1 : 2; return ok;
  }
  function nearestFree(x, z){
    const ix = Math.floor(x - GX0), iz = Math.floor(z - GZ0);
    for (let r = 0; r < 14; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
      if (cellFree(ix + dx, iz + dz)) return [ix + dx, iz + dz];
    }
    return null;
  }
  function cellsFree(x, z){
    const fx = x - GX0, fz = z - GZ0, ix = Math.floor(fx), iz = Math.floor(fz), ax = fx - ix, az = fz - iz;
    if (!cellFree(ix, iz)) return false;
    if (ax < 0.3 && !cellFree(ix - 1, iz)) return false;
    if (ax > 0.7 && !cellFree(ix + 1, iz)) return false;
    if (az < 0.3 && !cellFree(ix, iz - 1)) return false;
    if (az > 0.7 && !cellFree(ix, iz + 1)) return false;
    return true;
  }
  function los(a, b){
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.4);
    for (let i = 1; i < n; i++) { const t = i / n; if (!cellsFree(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false; }
    return true;
  }
  function findPath(sx, sz, gx, gz){
    if (!J.grid) J.grid = new Uint8Array(GNX * GNZ);
    const S = nearestFree(sx, sz), E = nearestFree(gx, gz); if (!S || !E) return [[gx, gz]];
    const N = GNX * GNZ, gs = new Float32Array(N).fill(1e9), par = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
    const heap = []; const push = (k, f) => { heap.push([f, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top[1]; };
    const sk = S[1] * GNX + S[0], ek = E[1] * GNX + E[0];
    const hf = (ix, iz) => { const dx = Math.abs(ix - E[0]), dz = Math.abs(iz - E[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    gs[sk] = 0; push(sk, hf(S[0], S[1])); let found = false, guard = 0;
    while (heap.length && guard++ < 40000) {
      const k = pop(); if (closed[k]) continue; closed[k] = 1; if (k === ek) { found = true; break; }
      const ix = k % GNX, iz = (k / GNX) | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue; const nx = ix + dx, nz = iz + dz;
        if (!cellFree(nx, nz)) continue;
        if (dx && dz && (!cellFree(ix + dx, iz) || !cellFree(ix, iz + dz))) continue;
        const nk = nz * GNX + nx, ng = gs[k] + (dx && dz ? 1.414 : 1);
        if (ng < gs[nk]) { gs[nk] = ng; par[nk] = k; push(nk, ng + hf(nx, nz)); }
      }
    }
    if (!found) return [[gx, gz]];
    let pts = [], k = ek; while (k !== -1) { pts.push([GX0 + (k % GNX) + 0.5, GZ0 + ((k / GNX) | 0) + 0.5]); k = par[k]; }
    pts.reverse(); pts[0] = [sx, sz];
    const out = [pts[0]]; let a = 0;
    while (a < pts.length - 1) { let b = pts.length - 1; while (b > a + 1 && !los(pts[a], pts[b])) b--; out.push(pts[b]); a = b; }
    out.shift(); out.push([gx, gz]); return out;
  }
  function inMasjid(x, z){ return x > 17 && x < 33 && z > -17 && z < -3; }
  function setBub(n, emoji){
    if (n.bub) { n.ch.remove(n.bub); const m = n.bub.material; if (m) { if (m.map) m.map.dispose(); m.dispose(); } n.bub = null; }
    if (emoji) n.bub = G._emoteBubble(emoji, n.ch);
  }
  function stopPose(n){ const u = n.ch.userData; G.animateWalk(n.ch, 0, false); shLimbsReset(u); n.ch.rotation.x = 0; }
  function goTo(n, x, z, next){ n.path = findPath(n.ch.position.x, n.ch.position.z, x, z); n.gx = x; n.gz = z; n.state = 'walk'; n.next = next; n.stuck = 0; }
  function faceTo(ch, yaw, dt){ let d = yaw - ch.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); ch.rotation.y += d * Math.min(1, dt * 8); }

  function wudhuArms(n, t){
    const u = n.ch.userData, L = u.armL, Rr = u.armR; if (!L || !Rr) return;
    const osc = Math.sin(t * 9), ph = Math.floor(t / 1.5) % 5, k = Math.min(1, (t % 1.5) / 0.3);
    const set = (a, x, z, sc) => { a.rotation.x = x; a.rotation.z = z; a.scale.y = sc; };
    if (ph === 0) { set(L, -1.05 + 0.12 * osc, 0.42, 0.7); set(Rr, -1.05 - 0.12 * osc, -0.42, 0.7); }
    else if (ph === 1) { set(Rr, -2.2 + 0.12 * osc, -0.35, 0.55); set(L, -0.3, 0.1, 1); }
    else if (ph === 2) { set(L, -2.3 + 0.1 * osc, 0.3, 0.55); set(Rr, -2.3 - 0.1 * osc, -0.3, 0.55); }
    else if (ph === 3) { set(L, -1.45, 0.05, 1); set(Rr, -1.25 + 0.2 * osc, 0.45, 0.8); }
    else { set(Rr, -2.9 + 0.12 * osc, -0.4, 0.6); set(L, -0.3, 0.1, 1); }
  }
  function doorManager(dt){
    const s = G.state, act = J.list.filter(n => n.state !== 'idle').map(n => n.ch.position);
    (s.doors || []).forEach(d => {
      const p = d.position; let near = false;
      for (const a of act) if (Math.hypot(a.x - p.x, a.z - p.z) < 3.4) { near = true; break; }
      if (near) { if (!d.userData.open) { d.userData.open = true; d._jo = true; } d._jt = 0; }
      else if (d._jo) { d._jt = (d._jt || 0) + dt; if (d._jt > 1.5) { d.userData.open = false; d._jo = false; } }
    });
  }

  function jTick(dt){
    if (!J.ready || !J.busy) return;
    const s = G.state; let allIdle = true;
    J.list.forEach(n => {
      const ch = n.ch, u = ch.userData;
      switch (n.state) {
        case 'idle': return;
        case 'delay':
          n.timer -= dt; if (n.timer <= 0) { setBub(n, '💧'); goTo(n, n.wx, n.wz, 'wudhu'); n.wt = 0; }
          break;
        case 'walk': {
          const p = n.path[0];
          if (!p) { n.state = n.next; if (n.state === 'wudhu') n.wt = 0; if (n.state === 'saf') { n.sa = 0; setBub(n, null); } if (n.state === 'home') n.timer = 0; stopPose(n); break; }
          const dx = p[0] - ch.position.x, dz = p[1] - ch.position.z, d = Math.hypot(dx, dz), sp = 3.4 * dt;
          if (d <= sp + 0.02) { ch.position.x = p[0]; ch.position.z = p[1]; n.path.shift(); }
          else { ch.position.x += dx / d * sp; ch.position.z += dz / d * sp; faceTo(ch, Math.atan2(dx, dz), dt * 1.6); }
          n.ph = (n.ph || 0) + dt * 13; G.animateWalk(ch, n.ph, false);
          n.stuck += dt; if (n.stuck > 90) n.path = [];
          break;
        }
        case 'wudhu':
          n.wt += dt; faceTo(ch, 0, dt); wudhuArms(n, n.wt);
          if (n.wt > 7.5) { stopPose(n); setBub(n, '🕌'); goTo(n, n.sx, n.sz, 'saf'); }
          break;
        case 'saf':
          faceTo(ch, Math.PI, dt); n.sa += dt;
          if (!J.first) J.first = performance.now();
          break;
        case 'pray':
          n.pt += dt; shApply(ch, n.pt);
          if (n.pt >= TOTAL) { shEnd(ch); G.animateWalk(ch, 0, false); n.state = 'after'; n.timer = 1.6; }
          break;
        case 'after':
          n.timer -= dt; if (n.timer <= 0) { setBub(n, null); goTo(n, n.hx, n.hz, 'home'); }
          break;
        case 'home':
          faceTo(ch, n.hyaw, dt); n.timer = (n.timer || 0) + dt; if (n.timer > 1.2) { n.state = 'idle'; } 
          break;
      }
      ch.position.y = inMasjid(ch.position.x, ch.position.z) ? 0.1 : 0;
      if (n.state !== 'idle') allIdle = false;
    });
    /* mulai berjamaah bila semua sudah di saf (atau terlalu lama menunggu) */
    if (!J.go && J.list.some(n => n.state === 'saf')) {
      const ready = J.list.every(n => n.state === 'saf'), waited = J.first && performance.now() - J.first > 25000;
      if (ready || waited) {
        J.go = true;
        J.list.forEach(n => { if (n.state === 'saf') { n.state = 'pray'; n.pt = 0; shBegin(n.ch); setBub(n, null); } });
        if (J.imam) { J.imam.pt = 0; J.imam.on = true; shBegin(J.imam.obj); }
      }
    }
    if (J.imam && J.imam.on) { J.imam.pt += dt; shApply(J.imam.obj, J.imam.pt); if (J.imam.pt >= TOTAL) { shEnd(J.imam.obj); J.imam.on = false; } }
    doorManager(dt);
    if (allIdle && !(J.imam && J.imam.on)) { J.busy = false; J.go = false; J.first = 0; (G.state.doors || []).forEach(d => { if (d._jo) { d.userData.open = false; d._jo = false; } }); }
  }

  G.startJamaahPrayer = function(){
    if (!J.ready || J.busy) return;
    refreshCols();
    const s = this.state; J.imam = null;
    const im = (s.npcs || []).find(n => n.role === 'imam'); if (im && im.obj) J.imam = {obj: im.obj, pt: 0, on: false};
    J.busy = true; J.go = false; J.first = 0;
    J.list.forEach((n, i) => {
      n.state = 'delay'; n.timer = 0.5 + i * 0.7;
      [n.wx, n.wz] = WUDHU[i]; [n.sx, n.sz] = SAF[i];
    });
  };

  function buildJamaah(){
    const s = G.state; if (!s || !s.scene || J.ready) return;
    refreshCols();
    CAST.forEach(c => {
      const ch = G.createCharacter(Object.assign({gender: c.gender, hat: c.hat, age: c.age, acc: 'none'}, G._outfitToOpts(c.outfit)));
      let hx = c.home[0], hz = c.home[1];
      if (blocked(hx, hz, 0.6)) { J.grid = J.grid || new Uint8Array(GNX * GNZ); const f = nearestFree(hx, hz); if (f) { hx = GX0 + f[0] + 0.5; hz = GZ0 + f[1] + 0.5; } }
      ch.position.set(hx, 0, hz); ch.rotation.y = Math.PI * 0.5 * (Math.random() > 0.5 ? 1 : -1);
      s.scene.add(ch);
      J.list.push({name: c.name, ch, state: 'idle', hx, hz, hyaw: ch.rotation.y, bub: null, path: []});
    });
    J.ready = true; G._jamaah = J;
  }

  /* ---------- 6. Pasang ke initWorld ---------- */
  const oInit = G.initWorld;
  G.initWorld = function(){
    const r = oInit.apply(this, arguments);
    try { buildRoadProps(); } catch (e) { console.warn('rambu', e); }
    try { buildJamaah(); } catch (e) { console.warn('jamaah build', e); }
    return r;
  };
  if (G.state && G.state.scene) { try { buildRoadProps(); buildJamaah(); } catch (e) {} }
})();

