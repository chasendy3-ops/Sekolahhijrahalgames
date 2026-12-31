
(function(){
const G = Game, S = () => G.state, $ = id => document.getElementById(id);
const dbOK = () => typeof mabarDB !== 'undefined' && !!mabarDB;
const dbr = p => mabarDB.ref(p);
const KINDS = ['A','B','C'], ROOM_TTL = 6*3600e3, LIFT = 0.25, SEAT = 0.46;
const ACT = {bike:'🚲 Bersepeda', sleep:'💤 Tidur', sit:'🪑 Duduk', quran:'📖 Mengaji', pray:'🕌 Sholat', sholat:'🕌 Sholat'};
const actText = a => a ? (ACT[a] || '✨ Beraktivitas') : '';
const bikeApi = () => G.__bike;

/* ===== Aktivitas & sepeda: kirim status real-time ===== */
function myAct(){ const s = S(), r = bikeApi() && bikeApi().ride(); if (r) return 'bike'; if (s.sleeping) return 'sleep'; if (s.sitting) return 'sit'; return s.currentActivity ? String(s.currentActivity) : ''; }
let lastSig = '';
function pushState(){
  const s = S(); if (!s.mabarActive || !s.currentRoomCode || !dbOK()) return;
  if (s.paused && s.publicServerMode) return;
  const r = bikeApi() && bikeApi().ride(), act = myAct();
  const bike = r ? {k:r.bike.kind, v:Math.round(r.v*10)/10, st:r.st||0} : null;
  const sig = JSON.stringify([act, bike]); if (sig === lastSig) return; lastSig = sig;
  dbr('rooms/'+s.currentRoomCode+'/players/'+s.anonymousUserId).update({act:act||null, bike:bike}).catch(()=>{});
}
const bikeOwner = {}; let bikesRef = null;
function unwatchBikes(){ if (bikesRef) { try { bikesRef.off(); } catch(_){} bikesRef = null; } KINDS.forEach(k => bikeOwner[k] = null); }
function watchBikes(){
  const s = S(); unwatchBikes();
  bikesRef = dbr('rooms/'+s.currentRoomCode+'/bikes');
  bikesRef.on('value', snap => {
    const v = snap.val() || {}, r = bikeApi() && bikeApi().ride();
    KINDS.forEach(k => {
      const d = v[k] || {}; bikeOwner[k] = d.by || null;
      const lb = (s.bikes || []).find(b => b.kind === k); if (!lb || (r && r.bike === lb)) return;
      if (d.by && d.by !== s.anonymousUserId) { lb.parked = false; lb.root.visible = false; return; }
      if (typeof d.x === 'number') { lb.x = d.x; lb.z = d.z; lb.h = d.h || 0; }
      lb.parked = true; lb.root.visible = true; lb.root.position.set(lb.x, 0, lb.z); lb.root.rotation.y = lb.h; lb.tilt.rotation.z = 0.13; lb.kick.visible = true;
    });
  });
}
G.bikeBusy = b => { const o = bikeOwner[b.kind]; return !!(o && o !== S().anonymousUserId); };
G.onBikeMount = b => {
  const s = S(); if (!s.mabarActive || !s.currentRoomCode || !dbOK()) return;
  const ref = dbr('rooms/'+s.currentRoomCode+'/bikes/'+b.kind+'/by');
  ref.transaction(cur => (cur && cur !== s.anonymousUserId) ? undefined : s.anonymousUserId).then(res => {
    if (res.committed) { try { ref.onDisconnect().set(null); } catch(_){} return; }
    const r = bikeApi().ride(); if (r && r.bike === b) { bikeApi().dismount(); G.showToast('🚲 Sepeda sudah dipakai pemain lain'); }
  }).catch(()=>{});
};
G.onBikeDismount = b => {
  const s = S(); if (!s.mabarActive || !s.currentRoomCode || !dbOK()) return;
  const ref = dbr('rooms/'+s.currentRoomCode+'/bikes/'+b.kind);
  try { ref.child('by').onDisconnect().cancel(); } catch(_){}
  ref.set({by:null, x:b.x, z:b.z, h:b.h}).catch(()=>{});
  dbr('rooms/'+s.currentRoomCode+'/players/'+s.anonymousUserId).update({bike:null, act:null}).catch(()=>{}); lastSig = '';
};

/* ===== Tampilan pemain lain: sepeda + label aktivitas ===== */
function actSprite(text){
  const c = document.createElement('canvas'); c.width = 384; c.height = 72; const x = c.getContext('2d');
  x.fillStyle = 'rgba(6,35,29,.9)'; x.beginPath(); if (x.roundRect) x.roundRect(4,4,376,64,30); else x.rect(4,4,376,64); x.fill();
  x.lineWidth = 3; x.strokeStyle = '#d4af37'; x.stroke();
  x.font = 'bold 34px "Segoe UI",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f6efdc'; x.fillText(text, 192, 38);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c), transparent:true, depthTest:false}));
  sp.scale.set(2.2, 0.41, 1); sp.position.y = 4.3; sp.renderOrder = 6; return sp;
}
function dropBike(mp){
  if (!mp._bikeObj) return; S().scene.remove(mp._bikeObj.root); mp._bikeObj = null; mp._bikeKind = null;
  const u = mp.obj.userData; ['legL','legR','armL','armR'].forEach(k => { if (u[k]) u[k].rotation.x = 0; });
}
function syncRemote(players){
  const s = S();
  Object.keys(s.mabarPlayers).forEach(pid => {
    const mp = s.mabarPlayers[pid], d = players[pid]; if (!mp || !d) return;
    const b = d.bike;
    if (b && bikeApi()) {
      mp._bk = b;
      if (!mp._bikeObj || mp._bikeKind !== b.k) {
        dropBike(mp); const o = bikeApi().build(b.k); o.kick.visible = false; o.tilt.rotation.z = 0;
        s.scene.add(o.root); mp._bikeObj = o; mp._bikeKind = b.k;
      }
    } else if (mp._bikeObj) { dropBike(mp); mp._bk = null; mp.obj.position.y = 0; }
    const a = d.act || '';
    if (a !== mp._act) {
      mp._act = a;
      if (mp._actSp) { mp.obj.remove(mp._actSp); mp._actSp.material.map.dispose(); mp._actSp.material.dispose(); mp._actSp = null; }
      if (a) { mp._actSp = actSprite(actText(a)); mp.obj.add(mp._actSp); }
    }
  });
}
const _spo = G.syncMabarPlayerObjects;
G.syncMabarPlayerObjects = function(players){ _spo.apply(this, arguments); try { syncRemote(players || {}); } catch(e){ console.warn('syncRemote', e); } };
const _rmp = G.removeMabarPlayer;
G.removeMabarPlayer = function(pid){ const mp = this.state.mabarPlayers[pid]; if (mp && mp._bikeObj) this.state.scene.remove(mp._bikeObj.root); return _rmp.apply(this, arguments); };
const _urp = G._updateRemotePlayers;
G._updateRemotePlayers = function(dt){
  _urp.apply(this, arguments);
  const s = this.state, mps = s.mabarPlayers; if (!mps) return;
  const night = !!(s._isNight || ((s._wx && s._wx.k) || 0) > 0.45);
  for (const pid in mps) {
    const mp = mps[pid], bo = mp._bikeObj, bk = mp._bk; if (!bo || !bk) continue;
    const o = mp.obj, h = o.rotation.y, v = bk.v || 0, st = bk.st || 0, u = o.userData;
    bo.root.position.set(o.position.x + Math.sin(h)*SEAT, 0, o.position.z + Math.cos(h)*SEAT); bo.root.rotation.y = h;
    const lean = Math.min(1, Math.abs(v)/6) * 0.22; bo.tilt.rotation.z += ((-st*lean) - bo.tilt.rotation.z) * Math.min(1, dt*8);
    const w = v*dt/(0.5*1.55); bo.wF.rotation.x += w; bo.wR.rotation.x += w; bo.crank.rotation.x += Math.max(0, v)*dt*1.3;
    const th = bo.crank.rotation.x;
    if (u.legR) u.legR.rotation.x = -0.35 + 0.25*Math.sin(th); if (u.legL) u.legL.rotation.x = -0.35 - 0.25*Math.sin(th);
    if (u.armL) u.armL.rotation.x = -1.15; if (u.armR) u.armR.rotation.x = -1.15; if (u.body) u.body.position.y = 1.85;
    o.position.y = LIFT; mp._walking = false;
    bo.beam.visible = night; bo.lensMat.color.setHex(night ? 0xffffff : 0xcfe3ee); bo.tailMat.color.setHex(night ? 0xff2020 : 0xb71c1c); bo.glow.material.opacity = night ? 0.2 : 0;
  }
};
const _sms = G.startMabarSync;
G.startMabarSync = function(){ _sms.apply(this, arguments); clearInterval(G._stI); lastSig = ''; G._stI = setInterval(pushState, 100); try { watchBikes(); } catch(e){ console.warn(e); } };
const _sps = G.stopMabarSync;
G.stopMabarSync = function(){ clearInterval(G._stI); unwatchBikes(); return _sps.apply(this, arguments); };

/* ===== Room: buat, masuk, host, keluar, keluarkan pemain ===== */
G._mabarPlayerData = function(role){ const s = this.state; return {nickname:s.nickname||'Murid', accountId:s.accountId||null, joinedAt:Date.now(), lastActive:Date.now(), gender:s.gender, outfit:s.outfit, hat:s.hat, age:s.age||'remaja', jualan:s.jualanItems||[], role:role}; };
const say = t => { const st = $('mabarStatus'); if (st) { st.style.display = 'block'; st.textContent = t; } };
G.createRoom = async function(){
  const s = this.state; if (s._mabarBusy) return; s._mabarBusy = true;
  try {
    initFirebaseMabar(); if (!firebaseMabarReady) { say('❌ Server belum siap, coba lagi.'); return; }
    const nick = s.nickname || 'Murid', myId = s.anonymousUserId;
    const max = Math.max(2, Math.min(5, parseInt($('mabarMaxPlayers').value) || 5));
    const name = ($('mabarRoomName').value || '').trim().slice(0, 22) || ('Majelis ' + nick);
    say('⏳ Membuat room...');
    let code = null;
    for (let i = 0; i < 12 && !code; i++) {
      const c = String(Math.floor(100000 + Math.random()*900000));
      const r = await dbr('rooms/'+c).transaction(cur => (cur === null || (cur && !cur.players && Date.now() - (cur.createdAt || 0) > ROOM_TTL)) ? {createdAt:Date.now(), host:myId, hostName:nick, name:name, maxPlayers:max, status:'waiting'} : undefined);
      if (r.committed) code = c;
    }
    if (!code) { say('❌ Gagal membuat room, coba lagi.'); return; }
    const pref = dbr('rooms/'+code+'/players/'+myId);
    try { await pref.onDisconnect().remove(); } catch(_){}
    await pref.set(this._mabarPlayerData('host'));
    s.currentRoomCode = code; s.roomHostId = myId; s.isHost = true; s._roomJoinedAt = Date.now(); s.roomMeta = {name:name, max:max};
    this.showToast('🕌 Room dibuat! Bagikan kodenya ke temanmu');
    this.listenToRoom(code); this.showRoomUI(code);
  } catch(e) { say('❌ Gagal: ' + (e.message || e)); } finally { s._mabarBusy = false; }
};
G.joinRoom = async function(){
  const s = this.state; if (s._mabarBusy) return; s._mabarBusy = true;
  try {
    initFirebaseMabar(); if (!firebaseMabarReady) { say('❌ Server belum siap, coba lagi.'); return; }
    const code = ($('mabarCodeInput').value || '').replace(/\D/g, '').slice(0, 6);
    if (code.length !== 6) { say('❌ Kode room harus 6 angka.'); return; }
    say('⏳ Mencari room...');
    const room = (await dbr('rooms/'+code).once('value')).val(), myId = s.anonymousUserId;
    if (!room) { say('❌ Room tidak ditemukan. Periksa kembali kodenya.'); return; }
    if (room.kicked && room.kicked[myId]) { say('⛔ Kamu dikeluarkan dari room ini oleh host.'); return; }
    const max = room.maxPlayers || 5, me = this._mabarPlayerData('player');
    const res = await dbr('rooms/'+code+'/players').transaction(cur => { cur = cur || {}; if (!cur[myId] && Object.keys(cur).length >= max) return; cur[myId] = me; return cur; });
    if (!res.committed) { say('❌ Room penuh (maksimal ' + max + ' pemain).'); return; }
    try { await dbr('rooms/'+code+'/players/'+myId).onDisconnect().remove(); } catch(_){}
    s.currentRoomCode = code; s.roomHostId = room.host; s.isHost = (room.host === myId); s._roomJoinedAt = Date.now(); s.roomMeta = {name:room.name || ('Room ' + code), max:max};
    this.showToast('✅ Bergabung ke ' + (room.name || ('room ' + code)));
    this.listenToRoom(code); this.showRoomUI(code);
  } catch(e) { say('❌ Gagal bergabung. Periksa koneksi internet.'); } finally { s._mabarBusy = false; }
};
G.listenToRoom = function(code){
  const s = this.state; if (s.roomPlayersListener) s.roomPlayersListener.off();
  const ref = dbr('rooms/'+code); s.roomPlayersListener = ref;
  ref.on('value', snap => {
    if (s.currentRoomCode !== code) return;
    const d = snap.val(), me = s.anonymousUserId, young = Date.now() - (s._roomJoinedAt || 0) < 4000;
    if (!d) { if (!young) { this.showToast('🚪 Room sudah ditutup'); this.leaveRoom(); } return; }
    const pl = d.players || {};
    if (!pl[me]) { if (!young) { this.showToast(d.kicked && d.kicked[me] ? '⛔ Kamu dikeluarkan oleh host' : '🚪 Kamu keluar dari room'); this.leaveRoom(); } return; }
    s.roomPlayers = pl; s.roomMeta = {name:d.name || ('Room ' + code), max:d.maxPlayers || 5};
    if (!pl[d.host]) { /* host hilang: pemain paling awal otomatis jadi host */
      const ids = Object.keys(pl).sort((a, b) => (pl[a].joinedAt || 0) - (pl[b].joinedAt || 0));
      if (ids[0] === me) ref.update({host:me, hostName:pl[me].nickname || ''}).catch(()=>{});
    }
    s.roomHostId = d.host; s.isHost = (d.host === me);
    this.updateRoomPlayersUI();
    if (d.status === 'playing' && !s.mabarActive) this.enterMabarGame();
  });
};
const _lr = G.leaveRoom;
G.leaveRoom = async function(){
  const s = this.state, code = s.currentRoomCode, me = s.anonymousUserId;
  try { if (bikeApi() && bikeApi().ride()) bikeApi().dismount(); } catch(_){}
  if (code && code !== 'PUBLIC_GLOBAL' && dbOK()) {
    try {
      const pl = Object.assign({}, s.roomPlayers || {}); delete pl[me];
      const rest = Object.keys(pl).sort((a, b) => (pl[a].joinedAt || 0) - (pl[b].joinedAt || 0));
      if (!rest.length) await dbr('rooms/'+code).remove();
      else if (s.isHost) await dbr('rooms/'+code).update({host:rest[0], hostName:pl[rest[0]].nickname || ''});
      await dbr('rooms/'+code+'/players/'+me).onDisconnect().cancel();
    } catch(_){}
  }
  unwatchBikes(); lastSig = '';
  return _lr.apply(this, arguments);
};
G.kickPlayer = async function(pid){
  const s = this.state, c = s.currentRoomCode; if (!s.isHost || !c || pid === s.anonymousUserId) return;
  if (!confirm('Keluarkan pemain ini dari room?')) return;
  try { await dbr('rooms/'+c+'/kicked/'+pid).set(true); await dbr('rooms/'+c+'/players/'+pid).remove(); this.showToast('✅ Pemain dikeluarkan'); }
  catch(e) { this.showToast('❌ Gagal mengeluarkan pemain'); }
};
G.copyRoomCode = function(share){
  const c = this.state.currentRoomCode; if (!c) return;
  const done = () => this.showToast('📋 Kode room disalin: ' + c);
  if (share && navigator.share) { navigator.share({title:'Mabar Sekolah Al Hijrah', text:'Ayo mabar di Sekolah Al Hijrah! Kode room: ' + c}).catch(()=>{}); return; }
  (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(done).catch(() => {
    const i = document.createElement('input'); i.value = c; document.body.appendChild(i); i.select();
    try { document.execCommand('copy'); } catch(_){} i.remove(); done();
  });
};
G.updateRoomPlayersUI = function(){
  const list = $('mabarPlayersList'); if (!list) return;
  const s = this.state, p = s.roomPlayers || {}, e = Object.entries(p), me = s.anonymousUserId, max = (s.roomMeta && s.roomMeta.max) || 5;
  const cnt = $('mabarCount'); if (cnt) cnt.textContent = '👥 ' + e.length + ' / ' + max + ' pemain';
  const ttl = $('mabarRoomTitle'); if (ttl && s.roomMeta) ttl.textContent = s.roomMeta.name || 'Room Mabar';
  list.innerHTML = e.length ? e.sort((a, b) => a[0] === s.roomHostId ? -1 : b[0] === s.roomHostId ? 1 : (a[1].joinedAt || 0) - (b[1].joinedAt || 0)).map(([id, x]) => {
    const isMe = id === me, isHost = id === s.roomHostId, nm = this.escapeHtml(x.nickname || 'Pemain');
    const tag = (x.isAdmin || x.role === 'admin') ? '<span class="mb-tag">🧑‍💻 DEV</span>' : ((x.isVip || x.vip || x.role === 'vip' || x.role === 'teacher') ? '<span class="mb-tag">💫 VIP</span>' : '');
    const add = isMe ? '' : '<button class="add-friend-mini" onclick="Game.addFriendFromRoom(\'' + id + '\')">👥 Tambah</button>';
    const kick = (s.isHost && !isMe) ? '<button class="add-friend-mini kick" title="Keluarkan" onclick="Game.kickPlayer(\'' + id + '\')">✕</button>' : '';
    return '<div class="room-player-item' + (isMe ? ' self' : '') + (isHost ? ' host' : '') + '"><span class="mb-av">' + nm.charAt(0).toUpperCase() + '</span>' +
      '<span class="player-name"><span><b>' + nm + (isMe ? ' (kamu)' : '') + '</b>' + tag + (isHost ? '<span class="room-host-badge">👑 Host</span>' : '') + '</span><small>' + actText(x.act) + '</small></span>' +
      '<span class="player-actions">' + add + kick + '</span></div>';
  }).join('') : '<div class="mb-empty">Menunggu pemain...</div>';
  const btn = $('btnStartMabar'); if (!btn) return;
  btn.style.display = 'block';
  if (s.isHost) { const ok = e.length >= 2; btn.disabled = !ok; btn.style.opacity = ok ? '1' : '.6'; btn.textContent = ok ? '🚀 Mulai mabarnya (' + e.length + '/' + max + ')' : '⏳ Menunggu pemain lain (min. 2)'; }
  else { btn.disabled = true; btn.style.opacity = '.6'; btn.textContent = '⏳ Menunggu host memulai...'; }
};
})();
