
(function(){
'use strict';
const G = window.Game; if (!G) return;
const KEY = 'sekolah_muslim_save';
const DB = () => (typeof mabarDB !== 'undefined' && mabarDB) ? mabarDB : null;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ================= CSS ================= */
const css = document.createElement('style');
css.textContent = `
#mainBtns{transition:opacity .25s}
#mainBtns.authwait{opacity:0;pointer-events:none}
#ftPanel{position:fixed;right:96px;bottom:22px;z-index:17;display:none;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none}
#ftPanel.show{display:flex}
#ftScore{pointer-events:none;padding:6px 14px;border-radius:20px;font-size:12px;font-weight:900;letter-spacing:1px;color:#fff;background:linear-gradient(135deg,rgba(21,101,52,.94),rgba(6,78,59,.94));border:1.5px solid #bbf7d0;box-shadow:0 4px 14px rgba(0,0,0,.4)}
#ftGrid{display:grid;grid-template-columns:repeat(2,64px);gap:8px;pointer-events:auto}
.ftBtn{height:56px;border-radius:16px;border:1.5px solid rgba(255,255,255,.4);color:#fff;font-size:10px;font-weight:900;letter-spacing:.5px;line-height:1.15;cursor:pointer;-webkit-user-select:none;user-select:none;touch-action:manipulation;background:linear-gradient(135deg,#15803d,#22c55e);box-shadow:0 4px 0 rgba(0,50,20,.6),0 8px 16px rgba(0,0,0,.35)}
.ftBtn:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,50,20,.6)}
.ftBtn.shot{background:linear-gradient(135deg,#dc2626,#f97316)}
.ftBtn.gocek{background:linear-gradient(135deg,#7c3aed,#c026d3)}
.ftBtn.cfg{background:linear-gradient(135deg,#475569,#1e293b);height:40px}
#ftHint{pointer-events:none;font-size:9.5px;font-weight:700;color:#dcfce7;text-shadow:0 1px 3px #000;text-align:right}
#ftMenu,#ftLobby{position:fixed;inset:0;z-index:160;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55)}
#ftLobby{z-index:161}
#ftMenu.show,#ftLobby.show{display:flex}
.ftBox{width:min(350px,92vw);padding:18px 16px;border-radius:20px;background:linear-gradient(160deg,#14532d,#0f172a);border:2px solid #bbf7d0;box-shadow:0 12px 40px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:10px;color:#fff}
.ftTitle{color:#bbf7d0;font-weight:900;font-size:17px;text-align:center;margin-bottom:4px}
.ftOpt{padding:13px 12px;border-radius:14px;border:1.5px solid rgba(255,255,255,.35);background:linear-gradient(135deg,#15803d,#16a34a);color:#fff;font-size:13.5px;font-weight:800;cursor:pointer;text-align:left;touch-action:manipulation}
.ftOpt.on{background:linear-gradient(135deg,#f59e0b,#fde047);color:#3b2400;border-color:#fff}
.ftOpt.red{background:linear-gradient(135deg,#b91c1c,#ef4444)}
.ftOpt.blue{background:linear-gradient(135deg,#1d4ed8,#3b82f6)}
.ftOpt:disabled{opacity:.45}
.ftClose{padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#cbd5e1;font-weight:700;cursor:pointer}
.ftTeams{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ftTeam{border-radius:12px;padding:8px;font-size:12px;min-height:90px}
.ftTeam.a{background:rgba(29,78,216,.35);border:1px solid #60a5fa}
.ftTeam.b{background:rgba(185,28,28,.35);border:1px solid #f87171}
.ftTeam h4{margin:0 0 4px;font-size:12px;letter-spacing:.5px}
.ftTeam div{padding:1px 0}
`;
document.head.appendChild(css);

/* ================= 1. SINKRON EMOTE (AYUNAN, DUDUK, DLL) + PAKAIAN PEMAIN LAIN ================= */
G._applyRemoteEmote = function(mp, data){
  const o = mp && mp.obj; if (!o || !data) return;
  /* pakaian berubah -> bangun ulang avatar */
  const sig = [data.gender, data.outfit, data.hat, data.age].join('|');
  if (mp._lookSig === undefined) mp._lookSig = sig;
  else if (mp._lookSig !== sig && data.outfit) {
    mp._lookSig = sig;
    try {
      const old = mp.obj;
      const n = this.createCharacter(Object.assign({gender:data.gender || 'male', hat:data.hat || 'peci_hitam', age:data.age || 'remaja', acc:'none'}, this._outfitToOpts(data.outfit || 'seragam')));
      n.position.copy(old.position); n.rotation.copy(old.rotation);
      if (mp.nameTag) { old.remove(mp.nameTag); n.add(mp.nameTag); }
      if (old.userData._em) { try { this._emoteEnd(old); } catch (e) {} }
      this.state.scene.remove(old); this.state.scene.add(n); mp.obj = n; mp._emTs = null;
    } catch (e) { console.warn('rebuild look', e); }
  }
  const ob = mp.obj, em = data.emote;
  if (!em || !em.k) return;
  if (em.k === 'stand') {
    if (mp._emTs !== em.ts) { mp._emTs = em.ts; if (ob.userData._em) this._emoteEnd(ob); }
    return;
  }
  const def = this.EMOTES[em.k]; if (!def) return;
  const cur = ob.userData._em;
  if (def.persist) {
    /* emote menetap (ayunan, kursi, tidur): terapkan kapan pun, tanpa batas waktu */
    if (!cur || cur.k !== em.k) { ob.rotation.order = 'YXZ'; this._emoteStart(ob, em.k); }
    mp._emTs = em.ts; return;
  }
  if (em.ts && em.ts !== mp._emTs) {
    mp._emTs = em.ts;
    if (Date.now() - em.ts < 6000) { ob.rotation.order = 'YXZ'; this._emoteStart(ob, em.k); }
  }
};

/* kirim "berdiri" saat emote menetap berakhir di sisi lokal (mis. turun dari ayunan) */
(function(){
  const oEnd = G._emoteEnd;
  G._emoteEnd = function(ch){
    const em = ch && ch.userData && ch.userData._em;
    const r = oEnd.apply(this, arguments);
    try {
      const s = this.state;
      if (em && ch === s.playerObj && this.EMOTES[em.k] && this.EMOTES[em.k].persist && s.mabarActive && s.currentRoomCode && DB() && s.anonymousUserId)
        DB().ref('rooms/' + s.currentRoomCode + '/players/' + s.anonymousUserId).update({emote:{k:'stand', ts:Date.now()}}).catch(() => {});
    } catch (_) {}
    return r;
  };
})();

/* detak jantung emote menetap: pemain yang baru masuk / tersambung ulang tetap melihat */
setInterval(() => {
  const s = G.state; const db = DB();
  if (!s || !db || !s.mabarActive || !s.currentRoomCode || !s.playerObj || (s.paused && s.publicServerMode)) return;
  const em = s.playerObj.userData && s.playerObj.userData._em;
  if (em && G.EMOTES[em.k] && G.EMOTES[em.k].persist)
    db.ref('rooms/' + s.currentRoomCode + '/players/' + s.anonymousUserId).update({emote:{k:em.k, ts:Date.now()}}).catch(() => {});
}, 3000);

/* kirim pakaian terbaru ke room */
G._pushLook = function(){
  const s = this.state, db = DB();
  if (!db || !s.mabarActive || !s.currentRoomCode) return;
  db.ref('rooms/' + s.currentRoomCode + '/players/' + s.anonymousUserId).update({gender:s.gender, outfit:s.outfit, hat:s.hat, age:s.age || 'remaja'}).catch(() => {});
};

/* ================= 2. SIMPAN PROFIL (lokal per-akun + cloud) ================= */
G._buildSave = function(){
  const s = this.state;
  return {
    nickname:s.nickname, photo:s.photo || '', gender:s.gender, outfit:s.outfit, hat:s.hat, age:s.age || 'remaja', acc:s.acc,
    money:s.money, kelas:s.kelas, tasks:s.tasks, progress:s.progress,
    camMode:s.camMode, camSens:s.camSens, camDist:s.camDist, gfx:s.gfx || 'default', timeCycle:s.timeCycle, weather:s.weather || 'cerah',
    showOwnNameTag:s.showOwnNameTag !== false, jualanItems:s.jualanItems, ts:Date.now()
  };
};
G.saveLocal = function(){
  clearTimeout(this._saveTimer);
  this._saveTimer = setTimeout(() => this._flushSave(), 400);
};
G._flushSave = function(immediate){
  clearTimeout(this._saveTimer); this._saveTimer = null;
  const s = this.state; let d = null;
  try {
    d = JSON.stringify(this._buildSave());
    localStorage.setItem(KEY, d);
    if (s.userId) localStorage.setItem(KEY + '_' + s.userId, d);
  } catch (e) { return Promise.resolve(); }
  return this._cloudPush(d, immediate);
};
G._cloudPush = function(d, immediate){
  const uid = this.state.userId;
  if (!uid || typeof authDB === 'undefined' || !authDB) return Promise.resolve();
  const go = () => { try { return authDB.ref('users/' + uid + '/save').set(JSON.parse(d)).catch(() => {}); } catch (e) { return Promise.resolve(); } };
  clearTimeout(this._cloudT);
  if (immediate) return Promise.race([go(), new Promise(r => setTimeout(r, 2500))]);
  this._cloudT = setTimeout(go, 1200);
  return Promise.resolve();
};
G._cloudLoadProfile = async function(user){
  const uid = user.uid, s = this.state;
  s.userId = uid;
  let local = null, cloud = null;
  try { local = JSON.parse(localStorage.getItem(KEY + '_' + uid) || 'null'); } catch (e) {}
  try {
    if (typeof authDB !== 'undefined' && authDB) {
      const snap = await Promise.race([authDB.ref('users/' + uid + '/save').once('value'), new Promise((_, rj) => setTimeout(rj, 4000))]);
      cloud = snap && snap.val();
    }
  } catch (e) {}
  let best = null;
  if (local && cloud) best = ((cloud.ts || 0) >= (local.ts || 0)) ? cloud : local; else best = cloud || local;
  if (!best) { this._flushSave(); return; }
  try { localStorage.setItem(KEY, JSON.stringify(best)); localStorage.setItem(KEY + '_' + uid, JSON.stringify(best)); } catch (e) {}
  this.loadLocal();
  if ((!s.nickname || s.nickname === 'Murid') && user.displayName) s.nickname = user.displayName;
  if (s.started && s.playerObj) { try { this.applyAppearance(); } catch (e) {} }
  try { this.updateHUD(); } catch (e) {}
  if (local && cloud && best === local) this._cloudPush(JSON.stringify(best));
};
{
  const oSN = G.startNew;
  G.startNew = async function(){ const r = await oSN.apply(this, arguments); try { this.saveLocal(); } catch (e) {} return r; };
}
window.addEventListener('pagehide', () => { try { if (G.state.started) G._flushSave(); } catch (e) {} });

/* ================= 3. SUARA (ON MIC) — lebih andal untuk semua player ================= */
setInterval(() => {
  try {
    if (!G._gcAvailable || !G._gcAvailable()) return;
    const L = G._lmState(); if (!L.room) return;
    const now = Date.now();
    Object.keys(L.speakers).forEach(id => {
      const e = L.inn[id];
      if (!e) { G._lmListen(id); return; }
      const st = e.pc.connectionState || e.pc.iceConnectionState;
      if (st === 'connected' || st === 'completed') { e._bad = 0; }
      else if (st === 'failed' || st === 'closed') { G._lmCloseIn(id); G._lmListen(id); return; }
      else { e._bad = e._bad || now; if (now - e._bad > (st === 'disconnected' ? 5000 : 14000)) { e._bad = 0; G._lmCloseIn(id); G._lmListen(id); return; } }
      if (e.audio && e.audio.srcObject && e.audio.paused) e.audio.play().catch(() => {});
    });
    Object.keys(L.out).forEach(id => {
      const e = L.out[id]; const st = e.pc.connectionState || e.pc.iceConnectionState;
      if (st === 'disconnected' || st === 'failed' || st === 'closed') { e._bad = e._bad || now; if (now - e._bad > 6000) G._lmCloseOut(id); }
      else e._bad = 0;
    });
  } catch (e) {}
}, 2500);
['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, () => {
  try { const L = G._lmState(); Object.values(L.inn).forEach(e => { if (e.audio && e.audio.srcObject && e.audio.paused) e.audio.play().catch(() => {}); }); } catch (e) {}
}, {passive:true}));

/* ================= 4. LAPANGAN FUTSAL ================= */
const FT = {
  glue:{}, dash:null,
  cx:21, cz:-52, HX:7.5, HZ:12, GW:2.0, GH:2.0, R:0.3, WIN:5,
  built:false, role:'none', mode:'solo', status:'idle', score:{a:0, b:0},
  ball:null, shadow:null, pos:null, vel:null, touchCd:0, goalT:0, freeze:0, winT:0,
  bots:[], slots:{}, cfg:null, zone:false, hprev:{}, rings:[], sendAcc:0, evId:0, evMsg:'',
  snap:null, snapRecv:0, lastEv:0, acts:{}, listeners:[], notified:0, slotWatch:0
};
const ROLES = [{r:'GK', x:0, d:1.3}, {r:'DF', x:-3.4, d:6}, {r:'DF', x:3.4, d:6}, {r:'FW', x:-2.6, d:10.8}, {r:'FW', x:2.6, d:10.8}];
const toast = m => { try { G.showToast(m); } catch (e) {} };
const me = () => G.state.anonymousUserId;
const fbase = () => { const s = G.state, db = DB(); return (db && s.currentRoomCode) ? db.ref('rooms/' + s.currentRoomCode + '/futsal') : null; };
const online = () => !!(G.state.mabarActive && G.state.currentRoomCode && DB());
const cap = () => FT.mode === '1v1' ? 1 : 5;

function buildFutsal(){
  const s = G.state; if (!s || !s.scene || FT.built) return;
  FT.built = true;
  FT.pos = new THREE.Vector3(FT.cx, FT.R, FT.cz); FT.vel = new THREE.Vector3();
  const {cx, cz, HX, HZ, GW, GH} = FT;
  G.dBox(cx, 0.04, cz, 19.4, 0.08, 29.4, 0x37474f);
  G.dBox(cx, 0.1, cz, HX * 2 + 0.4, 0.04, HZ * 2 + 0.4, 0x2e9e4f);
  for (let i = 0; i < 3; i++) G.dBox(cx, 0.125, cz - HZ + 2 + i * 8, HX * 2, 0.01, 4, 0x38ad5a);
  const L = (x, z, w, d) => G.dBox(x, 0.14, z, w, 0.01, d, 0xffffff);
  L(cx, cz - HZ, HX * 2, 0.12); L(cx, cz + HZ, HX * 2, 0.12); L(cx - HX, cz, 0.12, HZ * 2); L(cx + HX, cz, 0.12, HZ * 2); L(cx, cz, HX * 2, 0.12);
  [-1, 1].forEach(sg => { const z0 = cz + sg * HZ; L(cx, z0 - sg * 5, 8, 0.1); L(cx - 4, z0 - sg * 2.5, 0.1, 5); L(cx + 4, z0 - sg * 2.5, 0.1, 5); });
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.52, 40), new THREE.MeshBasicMaterial({color:0xffffff, side:THREE.DoubleSide}));
  ring.rotation.x = -Math.PI / 2; ring.position.set(cx, 0.15, cz); ring.userData.noMerge = true; s.scene.add(ring);
  /* gawang */
  const netMat = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.22, side:THREE.DoubleSide, depthWrite:false});
  [-1, 1].forEach(sg => {
    const z0 = cz + sg * HZ, zb = z0 + sg * 1.4;
    [-GW, GW].forEach(dx => {
      G.dCyl(cx + dx, GH / 2, z0, 0.07, 0.07, GH, 0xffffff, 8);
      G.dBox(cx + dx, GH, z0 + sg * 0.7, 0.08, 0.08, 1.4, 0xeeeeee);
      G.dBox(cx + dx, GH / 2, zb, 0.06, GH, 0.06, 0xdddddd);
      const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.4, GH), netMat); sp.rotation.y = Math.PI / 2; sp.position.set(cx + dx, GH / 2, z0 + sg * 0.7); sp.userData.noMerge = true; s.scene.add(sp);
      s.collidables.push({position:{x:cx + dx, z:z0}, w:0.12, d:0.12});
      s.collidables.push({position:{x:cx + dx, z:z0 + sg * 0.7}, w:0.06, d:0.7});
    });
    G.dBox(cx, GH, z0, GW * 2 + 0.14, 0.12, 0.12, 0xffffff);
    G.dBox(cx, GH, zb, GW * 2, 0.06, 0.06, 0xdddddd);
    const bp = new THREE.Mesh(new THREE.PlaneGeometry(GW * 2, GH), netMat); bp.position.set(cx, GH / 2, zb); bp.userData.noMerge = true; s.scene.add(bp);
    const tp = new THREE.Mesh(new THREE.PlaneGeometry(GW * 2, 1.4), netMat); tp.rotation.x = Math.PI / 2; tp.position.set(cx, GH, z0 + sg * 0.7); tp.userData.noMerge = true; s.scene.add(tp);
    s.collidables.push({position:{x:cx, z:zb}, w:GW, d:0.06});
  });
  /* pagar papan (celah pintu di tengah sisi panjang) */
  [-1, 1].forEach(sx => [-1, 1].forEach(sg => {
    const x = cx + sx * (HX + 0.3), z = cz + sg * 6.95;
    G.dBox(x, 0.45, z, 0.2, 0.9, 10.7, 0x546e7a); G.dBox(x, 0.93, z, 0.26, 0.06, 10.7, 0xeceff1);
    s.collidables.push({position:{x, z}, w:0.1, d:5.35});
    const ex = cx + sx * 5.15, ez = cz + sg * (HZ + 0.3);
    G.dBox(ex, 0.45, ez, 5.5, 0.9, 0.2, 0x546e7a); G.dBox(ex, 0.93, ez, 5.5, 0.06, 0.26, 0xeceff1);
    s.collidables.push({position:{x:ex, z:ez}, w:2.75, d:0.1});
  }));
  /* lampu sorot + papan nama */
  [[-9.2, -14.2], [9.2, -14.2], [-9.2, 14.2], [9.2, 14.2]].forEach(([dx, dz]) => {
    G.dCyl(cx + dx, 3.6, cz + dz, 0.08, 0.12, 7.2, 0x546e7a, 8);
    G.dBox(cx + dx, 7.2, cz + dz, 0.8, 0.2, 0.5, 0x37474f);
    G.dGlow(cx + dx, 7.08, cz + dz, 0.7, 0.05, 0.4, 0xfff3b0);
  });
  G.dBox(cx - 3.2, 2.0, cz + 14.3, 0.2, 4.0, 0.2, 0x37474f);
  G.dBox(cx + 3.2, 2.0, cz + 14.3, 0.2, 4.0, 0.2, 0x37474f);
  G.dSign(cx, 3.8, cz + 14.4, 6.6, 0.9, [{t:'⚽ LAPANGAN FUTSAL', size:46, glow:'#bbf7d0'}], {bg:['#15803d', '#14532d'], border:'#bbf7d0'});
  /* bola */
  const bc = document.createElement('canvas'); bc.width = 256; bc.height = 128;
  const b2 = bc.getContext('2d'); b2.fillStyle = '#fafafa'; b2.fillRect(0, 0, 256, 128); b2.fillStyle = '#263238';
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { b2.beginPath(); b2.arc(i * 32 + 16 + (j % 2) * 16, 22 + j * 40, 9, 0, 6.3); b2.fill(); }
  FT.ball = new THREE.Mesh(new THREE.SphereGeometry(FT.R, 16, 12), new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(bc)}));
  FT.ball.castShadow = true; FT.ball.userData.noMerge = true; FT.ball.visible = false; s.scene.add(FT.ball);
  FT.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 14), new THREE.MeshBasicMaterial({color:0, transparent:true, opacity:0.4}));
  FT.shadow.rotation.x = -Math.PI / 2; FT.shadow.position.y = 0.16; FT.shadow.userData.noMerge = true; FT.shadow.visible = false; s.scene.add(FT.shadow);
  buildUI();
}

function ensureBots(){
  const s = G.state; if (FT.bots.length || !s.scene) return;
  for (let t = 0; t < 2; t++) for (let i = 0; i < 5; i++) {
    const team = t ? 'B' : 'A', gk = i === 0;
    const col = team === 'A' ? (gk ? 0xfbc02d : 0x1565c0) : (gk ? 0x2e7d32 : 0xc62828);
    const o = G.createCharacter({gender:'male', outfit:col, hat:'none', acc:'none', age:'remaja'});
    o.visible = false; s.scene.add(o);
    FT.bots.push({team, idx:i, role:ROLES[i].r, obj:o, home:{x:0, z:0}, active:true, vx:0, vz:0, kickT:0, phase:0, tx:0, tz:0, tgt:{x:0, z:0, r:0, mv:0}, moving:false});
  }
  layoutHomes();
}
function layoutHomes(){
  FT.bots.forEach(b => {
    const r = ROLES[b.idx], A = b.team === 'A';
    b.home.x = FT.cx + (A ? r.x : -r.x);
    b.home.z = A ? FT.cz + FT.HZ - r.d : FT.cz - FT.HZ + r.d;
  });
}
function teamHumans(team){
  return Object.keys(FT.slots).filter(id => FT.slots[id] && FT.slots[id].team === team).sort();
}
function assignBots(){
  ensureBots();
  const order = [4, 3, 2, 1, 0];
  ['A', 'B'].forEach(team => {
    const hs = (FT.role === 'solo') ? (team === 'A' ? [me()] : []) : teamHumans(team);
    FT.bots.filter(b => b.team === team).forEach(b => { b.active = true; });
    hs.slice(0, 5).forEach((id, k) => { const b = FT.bots.find(q => q.team === team && q.idx === order[k]); if (b) b.active = false; });
  });
  const vis = FT.role !== 'none';
  FT.bots.forEach(b => { b.obj.visible = vis && b.active; });
}

/* ---------- entitas manusia ---------- */
function humans(dt, noTrack){
  const s = G.state, out = [];
  const add = (id, obj, team) => {
    if (!obj) return;
    const x = obj.position.x, z = obj.position.z, pv = FT.hprev[id];
    let vx = 0, vz = 0;
    if (pv && dt > 0) { vx = (x - pv.x) / dt; vz = (z - pv.z) / dt; const sp = Math.hypot(vx, vz); if (sp > 9) { vx = vx / sp * 9; vz = vz / sp * 9; } }
    if (!noTrack) FT.hprev[id] = {x, z};
    out.push({id, obj, team, x, z, vx, vz, rot:obj.rotation.y});
  };
  if (FT.role === 'solo') add(me(), s.playerObj, 'A');
  else Object.keys(FT.slots).forEach(id => {
    const sl = FT.slots[id]; if (!sl) return;
    if (id === me()) add(id, s.playerObj, sl.team);
    else { const mp = s.mabarPlayers && s.mabarPlayers[id]; if (mp) add(id, mp.obj, sl.team); }
  });
  return out.filter(h => Math.abs(h.x - FT.cx) < FT.HX + 0.6 && Math.abs(h.z - FT.cz) < FT.HZ + 0.6);
}
function markHumans(){
  FT.rings.forEach(r => { try { r.parent && r.parent.remove(r); } catch (e) {} }); FT.rings = [];
  if (FT.role === 'none') return;
  const s = G.state;
  const mk = (obj, team) => {
    if (!obj) return;
    const r = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 24), new THREE.MeshBasicMaterial({color:team === 'A' ? 0x2563eb : 0xdc2626, side:THREE.DoubleSide}));
    r.rotation.x = -Math.PI / 2; r.position.y = 0.17; r.userData.noMerge = true; obj.add(r); FT.rings.push(r);
  };
  if (FT.role === 'solo') mk(s.playerObj, 'A');
  else Object.keys(FT.slots).forEach(id => { const sl = FT.slots[id]; if (!sl) return; mk(id === me() ? s.playerObj : (s.mabarPlayers[id] && s.mabarPlayers[id].obj), sl.team); });
}

/* ---------- fisika bola ---------- */
function resetKickoff(){
  FT.pos.set(FT.cx, FT.R, FT.cz); FT.vel.set(0, 0, 0); FT.status = 'play'; FT.freeze = 1.6; FT.touchCd = 0;
  FT.bots.forEach(b => { b.obj.position.set(b.home.x, 0, b.home.z); b.obj.rotation.y = b.team === 'A' ? Math.PI : 0; b.vx = b.vz = 0; });
}
function scoreGoal(team){
  if (FT.status !== 'play') return;
  FT.status = 'goal'; FT.goalT = 2.6;
  if (team === 'A') FT.score.a++; else FT.score.b++;
  const nm = team === 'A' ? 'BIRU' : 'MERAH';
  FT.evId++; FT.evMsg = '⚽ GOOOL! ' + nm + '  (' + FT.score.a + ' : ' + FT.score.b + ')';
  toast(FT.evMsg); drawScore(); beep(700, 0.35);
  if (FT.score.a >= FT.WIN || FT.score.b >= FT.WIN) {
    FT.winT = 3.2;
    FT.evId++; FT.evMsg = '🏆 TIM ' + nm + ' MENANG!'; setTimeout(() => toast(FT.evMsg), 1200);
  }
}
function stepBall(dt){
  const R = FT.R, p = FT.pos, v = FT.vel, h = dt / 2;
  for (let i = 0; i < 2; i++) {
    v.y -= 18 * h; p.x += v.x * h; p.y += v.y * h; p.z += v.z * h;
    if (p.y < R) { p.y = R; v.y = v.y < -1.4 ? -v.y * 0.55 : 0; }
    if (p.y > 7) { p.y = 7; v.y = -Math.abs(v.y) * 0.4; }
    if (p.y <= R + 0.02) { const sp = Math.hypot(v.x, v.z); if (sp > 0) { const dec = Math.min(sp, (2.4 + sp * 0.12) * h); v.x -= v.x / sp * dec; v.z -= v.z / sp * dec; } }
    const lx = p.x - FT.cx, lz = p.z - FT.cz, alz = Math.abs(lz), sgz = lz < 0 ? -1 : 1;
    if (lx > FT.HX - R) { p.x = FT.cx + FT.HX - R; v.x = -Math.abs(v.x) * 0.68; }
    else if (lx < -FT.HX + R) { p.x = FT.cx - FT.HX + R; v.x = Math.abs(v.x) * 0.68; }
    if (alz > FT.HZ - R) {
      const mouth = Math.abs(lx) < FT.GW - 0.08 && p.y < FT.GH - 0.1;
      if (mouth || alz > FT.HZ) {
        if (alz > FT.HZ && p.y < FT.GH) {
          if (FT.status === 'play') scoreGoal(lz > 0 ? 'B' : 'A');
          if (Math.abs(lx) > FT.GW - R) { p.x = FT.cx + Math.sign(lx) * (FT.GW - R); v.x *= -0.3; }
          if (alz > FT.HZ + 1.3) { p.z = FT.cz + sgz * (FT.HZ + 1.3); v.z = -v.z * 0.2; v.x *= 0.6; }
        } else if (alz > FT.HZ) { p.z = FT.cz + sgz * (FT.HZ - R); v.z = -sgz * Math.abs(v.z) * 0.6; v.y = Math.min(v.y, 0); }
      } else { p.z = FT.cz + sgz * (FT.HZ - R); v.z = -sgz * Math.abs(v.z) * 0.68; }
    }
  }
}
function contact(e){
  const p = FT.pos, v = FT.vel;
  const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), rr = 0.62;
  if (d >= rr || p.y > 1.1) return;
  const nx = d > 1e-4 ? dx / d : Math.sin(e.rot), nz = d > 1e-4 ? dz / d : Math.cos(e.rot);
  p.x = e.x + nx * rr; p.z = e.z + nz * rr;
  const vn = (v.x - e.vx) * nx + (v.z - e.vz) * nz;
  if (vn < 0) {
    v.x -= 1.35 * vn * nx; v.z -= 1.35 * vn * nz;
    const es = Math.hypot(e.vx, e.vz);
    if (es > 0.4 && v.x * e.vx + v.z * e.vz < es * es * 1.12) { v.x = e.vx * 1.12 + nx * 0.8; v.z = e.vz * 1.12 + nz * 0.8; }
  }
}
function kickBall(ax, az, sp, vy){
  const l = Math.hypot(ax, az) || 1;
  FT.vel.set(ax / l * sp, vy, az / l * sp); if (FT.pos.y < FT.R + 0.05) FT.pos.y = FT.R + 0.08; FT.touchCd = 0.15;
}
function humanKick(e, kind){
  if (FT.status !== 'play' || FT.freeze > 0.4) return false;
  if (Math.hypot(FT.pos.x - e.x, FT.pos.z - e.z) > 1.8 || FT.pos.y > 1.6) return false;
  let ax = Math.sin(e.rot), az = Math.cos(e.rot);
  if (kind === 'shot') {
    const gz = FT.cz + (e.team === 'A' ? -1 : 1) * FT.HZ, gx = FT.cx + clamp((FT.pos.x - FT.cx) * 0.4, -1.4, 1.4);
    let tx = gx - FT.pos.x, tz = gz - FT.pos.z; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
    if (ax * tx + az * tz > 0.72) { ax = ax * 0.35 + tx * 0.65; az = az * 0.35 + tz * 0.65; }
  }
  kickBall(ax, az, kind === 'shot' ? 15.5 : 9.5, kind === 'shot' ? 2.2 : 1.0);
  beep(260, 0.07); return true;
}

/* ---------- AI bot ---------- */
function botFrame(b, dt, chaser){
  const o = b.obj, P = o.position, ball = FT.pos, A = b.team === 'A', dirZ = A ? -1 : 1;
  const ownGZ = FT.cz - dirZ * FT.HZ, oppGZ = FT.cz + dirZ * FT.HZ;
  let tx = b.home.x, tz = b.home.z, sp = 4.3;
  const bd = Math.hypot(ball.x - P.x, ball.z - P.z);
  if (FT.freeze > 0 || FT.status !== 'play') { tx = b.home.x; tz = b.home.z; }
  else if (b.role === 'GK') {
    tx = FT.cx + clamp(ball.x - FT.cx, -1.8, 1.8); tz = ownGZ + dirZ * 1.3;
    if (Math.abs(ball.z - ownGZ) < 5 && bd < 4.2) { tx = ball.x; tz = ownGZ + dirZ * clamp(Math.abs(ball.z - ownGZ), 0.8, 4.4); sp = 5.2; }
  } else if (chaser === b) {
    tx = ball.x + FT.vel.x * 0.18; tz = ball.z + FT.vel.z * 0.18; sp = 4.7;
  } else {
    tx = clamp(b.home.x + (ball.x - FT.cx) * 0.28, FT.cx - FT.HX + 0.8, FT.cx + FT.HX - 0.8);
    tz = b.home.z + (ball.z - b.home.z) * 0.32;
  }
  let dx = tx - P.x, dz = tz - P.z; const dd = Math.hypot(dx, dz);
  let vx = 0, vz = 0;
  if (dd > 0.2) { const k = Math.min(1, dd / 0.9) * sp / dd; vx = dx * k; vz = dz * k; }
  FT.bots.forEach(q => { if (q === b || !q.active) return; const ex = P.x - q.obj.position.x, ez = P.z - q.obj.position.z, ed = Math.hypot(ex, ez); if (ed > 0 && ed < 1.0) { vx += ex / ed * (1.0 - ed) * 3; vz += ez / ed * (1.0 - ed) * 3; } });
  b.vx = vx; b.vz = vz;
  P.x = clamp(P.x + vx * dt, FT.cx - FT.HX + 0.4, FT.cx + FT.HX - 0.4);
  P.z = clamp(P.z + vz * dt, FT.cz - FT.HZ + 0.3, FT.cz + FT.HZ - 0.3);
  const spd = Math.hypot(vx, vz);
  if (spd > 0.4) o.rotation.y = G.lerpAngle(o.rotation.y, Math.atan2(vx, vz), 1 - Math.exp(-dt * 10));
  else o.rotation.y = G.lerpAngle(o.rotation.y, Math.atan2(ball.x - P.x, ball.z - P.z), 1 - Math.exp(-dt * 6));
  b.kickT -= dt;
  if (FT.status === 'play' && FT.freeze <= 0 && b.kickT <= 0 && bd < 0.85 && ball.y < 1.2 && (chaser === b || b.role === 'GK')) {
    let sx, sz, spd2, vy;
    const dOpp = Math.abs(oppGZ - P.z);
    if (b.role === 'GK') { sx = FT.cx + (Math.random() - 0.5) * 8 - ball.x; sz = oppGZ - ball.z; spd2 = 11; vy = 3; }
    else if (dOpp < 9.5 && Math.random() < 0.85) { sx = FT.cx + (Math.random() - 0.5) * 3.2 - ball.x; sz = oppGZ - ball.z; spd2 = 12.5 + Math.random() * 2.5; vy = Math.random() * 2.2; }
    else {
      let mate = null, best = 1e9;
      FT.bots.forEach(q => { if (q === b || q.team !== b.team || !q.active || q.role === 'GK') return; const ahead = (q.obj.position.z - P.z) * dirZ; const dist = Math.hypot(q.obj.position.x - P.x, q.obj.position.z - P.z); if (ahead > 1 && dist < 9 && dist < best) { best = dist; mate = q; } });
      if (mate && Math.random() < 0.55) { sx = mate.obj.position.x - ball.x; sz = mate.obj.position.z - ball.z; spd2 = 8.5; vy = 0.6; }
      else { sx = FT.cx + (Math.random() - 0.5) * 4 - ball.x; sz = oppGZ - ball.z; spd2 = 6; vy = 0.5; }
    }
    kickBall(sx, sz, spd2, vy); b.obj.userData._kickT = 0.2; b.kickT = 0.5 + Math.random() * 0.35;
  }
  animBot(b.obj, b, spd, dt);
}
function animBot(o, st, spd, dt){
  const u = o.userData;
  if (spd > 0.4) { st.phase += spd * dt * 3.8; G.animateWalk(o, st.phase, spd > 4.8); st.moving = true; }
  else if (st.moving) {
    if (u.legL) { u.legL.rotation.x *= 0.8; u.legR.rotation.x *= 0.8; if (u.armL) u.armL.rotation.x *= 0.8; if (u.armR) u.armR.rotation.x *= 0.8; if (Math.abs(u.legL.rotation.x) < 0.02) st.moving = false; } else st.moving = false;
  }
  if (u._kickT > 0) { u._kickT -= dt; if (u.legR) u.legR.rotation.x = -1.1 * Math.max(0, u._kickT / 0.2); }
}

/* ---------- loop utama (solo / host / guest) ---------- */
function simulate(dt){
  if (FT.status === 'goal') {
    FT.goalT -= dt; stepBall(dt);
    if (FT.goalT <= 0) {
      if (FT.winT > 0) { FT.winT = 0; FT.score.a = 0; FT.score.b = 0; drawScore(); }
      resetKickoff();
    }
    FT.bots.forEach(b => { if (b.active) animBot(b.obj, b, 0, dt); });
    return;
  }
  FT.freeze = Math.max(0, FT.freeze - dt);
  const hs = humans(dt);
  /* siapa pengejar bola tiap tim */
  const chaser = {};
  ['A', 'B'].forEach(t => {
    let best = null, bd = 1e9;
    FT.bots.forEach(b => { if (b.team !== t || !b.active || b.role === 'GK') return; const d = Math.hypot(FT.pos.x - b.obj.position.x, FT.pos.z - b.obj.position.z); if (d < bd) { bd = d; best = b; } });
    const hd = Math.min(1e9, ...hs.filter(h => h.team === t).map(h => Math.hypot(FT.pos.x - h.x, FT.pos.z - h.z)));
    chaser[t] = (hd < bd - 0.6) ? null : best;
  });
  FT.bots.forEach(b => { if (b.active) botFrame(b, dt, chaser[b.team]); });
  FT.touchCd = Math.max(0, FT.touchCd - dt);
  if (FT.status === 'play') {
    stepBall(dt);
    if (FT.touchCd <= 0) {
      hs.forEach(h => contact(h));
      FT.bots.forEach(b => { if (b.active) contact({x:b.obj.position.x, z:b.obj.position.z, vx:b.vx, vz:b.vz, rot:b.obj.rotation.y}); });
    }
    const nowG = performance.now();
    Object.keys(FT.glue).forEach(id => {
      const g = FT.glue[id], h = hs.find(q => q.id === id);
      if (!h || nowG > g.until) { if (h && g.on) FT.vel.set(g.dx * 6, 0, g.dz * 6); delete FT.glue[id]; return; }
      g.on = 1; FT.pos.set(h.x + g.dx * 0.6, FT.R, h.z + g.dz * 0.6); FT.vel.set(g.dx * 7, 0, g.dz * 7);
    });
  }
  if (FT.winT > 0) FT.winT -= dt;
}
function render(dt){
  if (!FT.ball) return;
  const vis = FT.role !== 'none';
  FT.ball.visible = FT.shadow.visible = vis;
  if (!vis) return;
  FT.ball.position.copy(FT.pos);
  const sp = Math.hypot(FT.vel.x, FT.vel.z);
  if (sp > 0.05) { FT.ball.rotation.x += FT.vel.z * dt / FT.R; FT.ball.rotation.z -= FT.vel.x * dt / FT.R; }
  FT.shadow.position.set(FT.pos.x, 0.16, FT.pos.z);
  const sc = Math.max(0.4, 1 - (FT.pos.y - FT.R) * 0.18); FT.shadow.scale.set(sc, sc, sc);
}

/* ---------- jaringan ---------- */
function publish(dt){
  const base = fbase(); if (!base) return;
  FT.sendAcc += dt; if (FT.sendAcc < 0.11) return; FT.sendAcc = 0;
  const r2 = n => Math.round(n * 100) / 100;
  base.child('st').set({
    t:Date.now(), b:[r2(FT.pos.x), r2(FT.pos.y), r2(FT.pos.z), r2(FT.vel.x), r2(FT.vel.y), r2(FT.vel.z)],
    p:FT.bots.map(b => [r2(b.obj.position.x), r2(b.obj.position.z), r2(b.obj.rotation.y), b.moving ? 1 : 0]),
    s:[FT.score.a, FT.score.b], e:FT.evId, m:FT.evMsg, g:FT.status === 'goal' ? 1 : 0
  }).catch(() => {});
}
function guestFrame(dt){
  const d = FT.snap; if (!d) return;
  const age = Math.min(0.35, (performance.now() - FT.snapRecv) / 1000);
  const b = d.b;
  const tx = b[0] + b[3] * age, tz = b[2] + b[5] * age, ty = Math.max(FT.R, b[1] + b[4] * age - 9 * age * age);
  const a = 1 - Math.exp(-dt * 14);
  FT.pos.x += (tx - FT.pos.x) * a; FT.pos.y += (ty - FT.pos.y) * a; FT.pos.z += (tz - FT.pos.z) * a;
  FT.vel.set(b[3], b[4], b[5]);
  FT.bots.forEach((q, i) => {
    const t = d.p && d.p[i]; if (!t || !q.active) return;
    const o = q.obj, ox = o.position.x, oz = o.position.z, aa = 1 - Math.exp(-dt * 12);
    o.position.x += (t[0] - ox) * aa; o.position.z += (t[1] - oz) * aa;
    o.rotation.y = G.lerpAngle(o.rotation.y, t[2], 1 - Math.exp(-dt * 10));
    const spd = Math.hypot(o.position.x - ox, o.position.z - oz) / Math.max(dt, 0.001);
    animBot(o, q, spd > 0.5 ? spd : 0, dt);
  });
  if (d.s && (d.s[0] !== FT.score.a || d.s[1] !== FT.score.b)) { FT.score.a = d.s[0]; FT.score.b = d.s[1]; drawScore(); }
  if (d.e !== FT.lastEv) { if (FT.lastEv && d.m) { toast(d.m); beep(d.m.indexOf('GOOOL') >= 0 ? 700 : 500, 0.3); } FT.lastEv = d.e; }
}
function attachNet(){
  detachNet();
  const base = fbase(); if (!base) return;
  const onCfg = base.child('cfg'); const cb = snap => { FT.cfg = snap.val(); handleCfg(); };
  onCfg.on('value', cb); FT.listeners.push([onCfg, 'value', cb]);
  const st = base.child('st'); const cb2 = snap => { const v = snap.val(); if (v && (!FT.snap || FT.snap.t !== v.t)) { FT.snap = v; FT.snapRecv = performance.now(); } };
  st.on('value', cb2); FT.listeners.push([st, 'value', cb2]);
  const act = base.child('act'); const cb3 = snap => { if (FT.role === 'host') handleAct(snap.key, snap.val()); };
  act.on('child_added', cb3); act.on('child_changed', cb3); FT.listeners.push([act, 'child_added', cb3], [act, 'child_changed', cb3]);
  FT.netRoom = G.state.currentRoomCode;
}
function detachNet(){ FT.listeners.forEach(([r, ev, cb]) => { try { r.off(ev, cb); } catch (e) {} }); FT.listeners = []; FT.cfg = null; FT.netRoom = null; }
function handleAct(id, v){
  if (!v || !v.ts || id === me()) return;
  if (FT.acts[id] === v.ts || Date.now() - v.ts > 2500) return;
  FT.acts[id] = v.ts;
  const sl = FT.slots[id]; if (!sl) return;
  const mp = G.state.mabarPlayers[id]; if (!mp) return;
  if (v.k === 'gocek') { const gx = +v.dx || 0, gz = +v.dz || 0, gl = Math.hypot(gx, gz) || 1; if (Math.hypot(FT.pos.x - mp.obj.position.x, FT.pos.z - mp.obj.position.z) < 2.2) setGlue(id, gx / gl, gz / gl); return; }
  humanKick({x:mp.obj.position.x, z:mp.obj.position.z, rot:mp.obj.rotation.y, team:sl.team}, v.k === 'shot' ? 'shot' : 'pass');
}
function handleCfg(){
  const c = FT.cfg, s = G.state;
  if (!c) {
    if (FT.role === 'host' || FT.role === 'lobbyhost') return;
    FT.slots = {};
    if (FT.role === 'guest') { stopLocal(); toast('⚽ Futsal online ditutup host.'); }
    renderLobby(); return;
  }
  FT.slots = c.slots || {}; FT.mode = c.mode || FT.mode;
  const mine = FT.slots[me()];
  if (c.host !== me()) {
    if (c.status === 'lobby' && !mine && Date.now() - FT.notified > 20000 && FT.role === 'none') { FT.notified = Date.now(); toast('⚽ ' + (c.hostNick || 'Teman') + ' mengajak Futsal (' + (c.mode === '1v1' ? 'Kamu+4 bot vs Player+4 bot' : '5 vs 5') + '). Datang ke lapangan futsal!'); }
    if (c.status === 'play' && mine && FT.role !== 'guest') startGuest();
    if (c.status === 'lobby' && !mine && FT.role === 'guest') stopLocal();
    if (FT.role === 'guest') { if (!mine) stopLocal(); else { assignBots(); markHumans(); } }
  } else if (FT.role === 'host') { assignBots(); markHumans(); }
  renderLobby();
}
function writeSlot(team){
  const base = fbase(); if (!base) return;
  base.child('cfg/slots/' + me()).set({team, nick:G.state.nickname || 'Pemain', ts:Date.now()}).catch(() => {});
  try { base.child('cfg/slots/' + me()).onDisconnect().remove(); } catch (e) {}
}

/* ---------- alur pertandingan ---------- */
function teleportIn(team){
  const p = G.state.playerObj; if (!p) return;
  const idx = Math.max(0, Object.keys(FT.slots).filter(id => FT.slots[id].team === team).sort().indexOf(me()));
  p.position.set(FT.cx + (idx % 2 ? 1 : -1) * (1 + Math.floor(idx / 2) * 1.6), 0, FT.cz + (team === 'A' ? 4 : -4));
  p.rotation.y = team === 'A' ? Math.PI : 0;
}
function startSolo(){
  if (FT.role === 'host' || FT.role === 'guest' || FT.role === 'lobbyhost') leaveOnline();
  FT.role = 'solo'; FT.mode = 'solo'; FT.slots = {}; FT.score = {a:0, b:0}; FT.hprev = {};
  assignBots(); markHumans(); drawScore(); resetKickoff(); teleportIn('A');
  FT.slots = {}; showScore(true);
  toast('⚽ Kamu + 4 bot vs 5 bot — TIM BIRU. Cetak ' + FT.WIN + ' gol untuk menang!');
}
function hostOnline(mode){
  if (!online()) { toast('🌐 Masuk MABAR / Server Public dulu untuk futsal online.'); return false; }
  stopLocal(true); attachNet();
  const base = fbase(); FT.role = 'lobbyhost'; FT.mode = mode;
  base.child('cfg').set({mode, host:me(), hostNick:G.state.nickname || 'Host', status:'lobby', ts:Date.now(), slots:{[me()]:{team:'A', nick:G.state.nickname || 'Host', ts:Date.now()}}}).catch(() => {});
  try { base.child('cfg').onDisconnect().remove(); base.child('st').onDisconnect().remove(); } catch (e) {}
  FT.slots = {[me()]:{team:'A', nick:G.state.nickname || 'Host'}};
  openLobby(); return true;
}
function startHost(){
  const base = fbase(); if (!base) return;
  if (!FT.slots[me()]) return;
  FT.role = 'host'; FT.score = {a:0, b:0}; FT.hprev = {}; FT.acts = {};
  base.child('cfg/status').set('play').catch(() => {});
  assignBots(); markHumans(); drawScore(); resetKickoff(); teleportIn(FT.slots[me()].team); showScore(true);
  closeLobby(); toast('⚽ Pertandingan dimulai! X = Tembak, Z = Oper');
}
function startGuest(){
  FT.role = 'guest'; FT.score = {a:0, b:0}; FT.hprev = {}; FT.snap = null; FT.lastEv = 0;
  assignBots(); markHumans(); drawScore(); showScore(true); closeLobby();
  const sl = FT.slots[me()]; if (sl) teleportIn(sl.team);
  toast('⚽ Pertandingan dimulai! X = Tembak, Z = Oper');
}
function stopLocal(keepNet){
  FT.role = 'none'; FT.status = 'idle';
  FT.bots.forEach(b => { b.obj.visible = false; });
  markHumans(); showScore(false); if (FT.ball) FT.ball.visible = FT.shadow.visible = false;
  if (!keepNet) { /* biarkan listener cfg tetap aktif selama di room */ }
}
function leaveOnline(){
  const base = fbase();
  if (base) {
    if (FT.cfg && FT.cfg.host === me()) { base.child('cfg').remove().catch(() => {}); base.child('st').remove().catch(() => {}); base.child('act').remove().catch(() => {}); }
    else base.child('cfg/slots/' + me()).remove().catch(() => {});
  }
  FT.slots = {}; FT.cfg = null;
}
function stopAll(){
  const wasRole = FT.role;
  leaveOnline(); stopLocal();
  if (wasRole !== 'none') toast('⚽ Pertandingan futsal selesai.');
  renderLobby();
}

/* ---------- UI ---------- */
function drawScore(){ const e = document.getElementById('ftScore'); if (e) e.textContent = '⚽ BIRU ' + FT.score.a + ' : ' + FT.score.b + ' MERAH'; }
function showScore(on){ const e = document.getElementById('ftScore'); if (e) e.style.display = on ? '' : 'none'; }
function beep(f, d){ try { G._vbBeep(f, d); } catch (e) {} }
function buildUI(){
  if (document.getElementById('ftPanel')) return;
  const p = document.createElement('div'); p.id = 'ftPanel';
  p.innerHTML = '<div id="ftScore" style="display:none">⚽ BIRU 0 : 0 MERAH</div><div id="ftGrid"><button class="ftBtn shot" data-a="shot">🚀<br>TEMBAK</button><button class="ftBtn" data-a="pass">⚽<br>OPER</button><button class="ftBtn gocek" data-a="gocek" style="grid-column:span 2;height:44px">🌀 GOCEK</button><button class="ftBtn cfg" data-a="menu" style="grid-column:span 2">⚙️ SETTINGS FUTSAL</button></div><div id="ftHint">X=Tembak • Z=Oper • K=Gocek</div>';
  document.body.appendChild(p);
  const m = document.createElement('div'); m.id = 'ftMenu';
  m.innerHTML = '<div class="ftBox"><div class="ftTitle">⚽ Pilih Settings Futsal</div><button class="ftOpt" data-c="solo">⚽ Kamu + 4 bot vs 5 bot</button><button class="ftOpt" data-c="5v5">🌐 5 player vs 5 player</button><button class="ftOpt" data-c="1v1">🤝 Kamu + 4 bot vs player + 4 bot</button><button class="ftOpt red" data-c="stop" id="ftStopBtn">⛔ Hentikan pertandingan</button><button class="ftClose">Tutup</button></div>';
  document.body.appendChild(m);
  const lb = document.createElement('div'); lb.id = 'ftLobby'; lb.innerHTML = '<div class="ftBox" id="ftLobbyBox"></div>'; document.body.appendChild(lb);
  m.querySelectorAll('.ftOpt').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); chooseMode(b.dataset.c); }));
  m.querySelector('.ftClose').addEventListener('click', e => { e.stopPropagation(); closeMenu(); });
  p.querySelectorAll('.ftBtn').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (b.dataset.a === 'menu') openMenu(); else doKick(b.dataset.a); }));
  window.addEventListener('keydown', e => {
    if (!FT.zone) return; if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return;
    const k = (e.key || '').toLowerCase();
    if (k === 'x') doKick('shot'); else if (k === 'z') doKick('pass'); else if (k === 'k') doKick('gocek');
  });
}
function openMenu(){ const m = document.getElementById('ftMenu'); if (!m) return; const sb = document.getElementById('ftStopBtn'); if (sb) sb.style.display = FT.role !== 'none' ? '' : 'none'; m.classList.add('show'); }
function closeMenu(){ const m = document.getElementById('ftMenu'); if (m) m.classList.remove('show'); }
function openLobby(){ const l = document.getElementById('ftLobby'); if (l) { l.classList.add('show'); renderLobby(); } }
function closeLobby(){ const l = document.getElementById('ftLobby'); if (l) l.classList.remove('show'); }
function renderLobby(){
  const l = document.getElementById('ftLobby'), box = document.getElementById('ftLobbyBox');
  if (!l || !box || !l.classList.contains('show')) return;
  const c = FT.cfg;
  if (!c) { box.innerHTML = '<div class="ftTitle">⚽ Futsal Online</div><div style="text-align:center;font-size:13px">Belum ada lobi futsal di room ini.</div><button class="ftClose" id="ftLbX">Tutup</button>'; box.querySelector('#ftLbX').onclick = closeLobby; return; }
  const sl = c.slots || {}, mine = sl[me()], iAmHost = c.host === me();
  const names = t => Object.keys(sl).filter(id => sl[id].team === t).sort().map(id => '<div>' + (id === c.host ? '👑 ' : '👤 ') + String(sl[id].nick || 'Pemain').replace(/[<>&]/g, '') + '</div>').join('') || '<div style="opacity:.6">— kosong —</div>';
  const cnt = t => Object.keys(sl).filter(id => sl[id].team === t).length, cp = c.mode === '1v1' ? 1 : 5;
  box.innerHTML = '<div class="ftTitle">⚽ Lobi Futsal — ' + (c.mode === '1v1' ? 'Kamu+4 bot vs Player+4 bot' : '5 vs 5') + '</div>' +
    '<div class="ftTeams"><div class="ftTeam a"><h4>🔵 TIM BIRU (' + cnt('A') + '/' + cp + ')</h4>' + names('A') + '</div><div class="ftTeam b"><h4>🔴 TIM MERAH (' + cnt('B') + '/' + cp + ')</h4>' + names('B') + '</div></div>' +
    '<div style="font-size:11px;text-align:center;opacity:.85">Slot kosong otomatis diisi bot sampai 5 pemain per tim.</div>' +
    '<button class="ftOpt blue" id="ftJA"' + ((mine && mine.team === 'A') || cnt('A') >= cp ? ' disabled' : '') + '>🔵 Gabung Tim Biru</button>' +
    '<button class="ftOpt red" id="ftJB"' + ((mine && mine.team === 'B') || cnt('B') >= cp ? ' disabled' : '') + '>🔴 Gabung Tim Merah</button>' +
    (iAmHost ? '<button class="ftOpt on" id="ftGo">▶ MULAI PERTANDINGAN</button>' : '<div style="text-align:center;font-size:12px">' + (mine ? '⏳ Menunggu host memulai…' : 'Pilih tim untuk ikut.') + '</div>') +
    '<button class="ftClose" id="ftLbX">' + (iAmHost ? 'Batalkan lobi' : 'Tutup') + '</button>';
  box.querySelector('#ftJA').onclick = () => writeSlot('A');
  box.querySelector('#ftJB').onclick = () => writeSlot('B');
  const go = box.querySelector('#ftGo'); if (go) go.onclick = startHost;
  box.querySelector('#ftLbX').onclick = () => { if (iAmHost) { stopAll(); } closeLobby(); };
}
function chooseMode(c){
  closeMenu();
  if (c === 'stop') { stopAll(); return; }
  if (c === 'solo') { startSolo(); return; }
  hostOnline(c);
}
function setGlue(id, dx, dz){ FT.glue[id] = {until:performance.now() + 300, dx, dz}; }
function startDash(){
  const p = G.state.playerObj; if (!p) return null;
  const h = humans(0.016, true).find(q => q.id === me());
  if (!h || Math.hypot(FT.pos.x - h.x, FT.pos.z - h.z) > 1.8 || FT.pos.y > 1.0) { toast('⚽ Dekati bola dulu untuk gocek!'); return null; }
  FT.goSide = -(FT.goSide || 1);
  const fx = Math.sin(p.rotation.y), fz = Math.cos(p.rotation.y);
  let dx = fx * 0.5 + fz * FT.goSide * 0.85, dz = fz * 0.5 - fx * FT.goSide * 0.85;
  const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  FT.dash = {t:0, dur:0.3, dx, dz, base:p.rotation.y, side:FT.goSide};
  return FT.dash;
}
function doKick(kind){
  if (FT.role === 'none' || FT.role === 'lobbyhost') { toast('⚽ Mulai pertandingan lewat ⚙️ Settings Futsal dulu.'); return; }
  const s = G.state;
  if (kind === 'gocek') {
    if (FT.dash) return;
    const d = startDash(); if (!d) return;
    if (FT.role === 'guest') { const b0 = fbase(); if (b0) b0.child('act/' + me()).set({k:'gocek', dx:d.dx, dz:d.dz, ts:Date.now()}).catch(() => {}); }
    else setGlue(me(), d.dx, d.dz);
    beep(420, 0.08); return;
  }
  if (FT.role === 'guest') { const base = fbase(); if (base) base.child('act/' + me()).set({k:kind, ts:Date.now()}).catch(() => {}); beep(260, 0.06); return; }
  const h = humans(0.016, true).find(q => q.id === me());
  if (!h) { toast('⚽ Masuk ke dalam lapangan dulu.'); return; }
  s.running = false;
  if (!humanKick(h, kind)) toast('⚽ Dekati bola dulu!');
  else { const u = s.playerObj.userData; u._kickT = 0.2; }
}

/* ---------- hook ke loop game ---------- */
const oBuild = G.buildVolleyCourt;
G.buildVolleyCourt = function(){ const r = oBuild.apply(this, arguments); try { buildFutsal(); } catch (e) { console.warn('futsal build', e); } return r; };
let lastT = performance.now();
const oUpd = G.updateVolley;
G.updateVolley = function(dt){
  const r = oUpd.apply(this, arguments);
  try { futsalUpdate(dt); } catch (e) { if (!FT._err) { FT._err = 1; console.warn('futsal', e); } }
  return r;
};
function futsalUpdate(dt){
  const s = G.state; if (!FT.built || !s.playerObj) return;
  dt = Math.min(dt, 0.05);
  const p = s.playerObj.position;
  if (FT.dash) {
    const d = FT.dash; d.t += dt; const k = Math.min(1, d.t / d.dur);
    p.x = clamp(p.x + d.dx * 7 * dt, FT.cx - FT.HX + 0.3, FT.cx + FT.HX - 0.3);
    p.z = clamp(p.z + d.dz * 7 * dt, FT.cz - FT.HZ + 0.3, FT.cz + FT.HZ - 0.3);
    s.playerObj.rotation.y = d.base + d.side * Math.PI * 2 * k;
    if (d.t >= d.dur) { s.playerObj.rotation.y = d.base; FT.dash = null; }
  }
  const inZ = Math.abs(p.x - FT.cx) < 11.5 && p.z < -35 && p.z > -69;
  if (inZ !== FT.zone) {
    FT.zone = inZ;
    const el = document.getElementById('ftPanel'); if (el) el.classList.toggle('show', inZ);
    if (inZ) {
      if (FT.cfg && FT.cfg.status === 'lobby' && FT.role === 'none') { openLobby(); toast('⚽ Ada lobi futsal online — pilih tim!'); }
      else if (FT.role === 'none') { toast('⚽ Lapangan Futsal! Pilih Settings Futsal'); openMenu(); }
    } else { closeMenu(); closeLobby(); if (FT.role !== 'none') stopAll(); else if (FT.slots[me()]) leaveOnline(); }
  }
  /* langganan jaringan selama berada di room */
  if (online()) { if (FT.netRoom !== s.currentRoomCode) attachNet(); }
  else if (FT.netRoom) { detachNet(); if (FT.role === 'host' || FT.role === 'guest' || FT.role === 'lobbyhost') stopLocal(); }
  if (FT.role === 'none' || FT.role === 'lobbyhost') return;
  if (FT.role === 'guest') { guestFrame(dt); render(dt); return; }
  simulate(dt); render(dt);
  if (FT.role === 'host') {
    publish(dt);
    FT.slotWatch += dt;
    if (FT.slotWatch > 1.2) {
      FT.slotWatch = 0; const base = fbase();
      Object.keys(FT.slots).forEach(id => { if (id !== me() && !s.mabarPlayers[id] && base) base.child('cfg/slots/' + id).remove().catch(() => {}); });
    }
  }
}
})();

