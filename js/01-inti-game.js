
const Game = {
  state: {
    scene:null, camera:null, renderer:null, clock:null,
    paused:false, started:false,
    gameTime:0, day:1, timeCycle: 'realtime', weather:'cerah',
    playerObj:null, player:null, npcs:[], collidables:[], 
    camMode:'third', camSens:1.0, quality:'med',
    money:50000, kelas:1, nickname:'Player', gender:'male', isAdmin:false, isVip:false, vipTeacher:false, showOwnNameTag:true,
    outfit:'seragam', hat:'peci_hitam', age:'remaja', acc:'tas',
    tasks:{}, progress:{tilawah:0, hafalan:0, menulis:0, disiplin:0, sosial:0, makan:0, kuis:0},
    dialogActive:false, currentDialogNPC:null,
    camYaw:0, camPitch:0.35, camDist:7,
    keys:{}, joystick:{x:0,y:0}, running:false,
    currentActivity:null, nearNPC:null, nearPlayer:null, nearDoor:null, nearBed:null,
    currentSurah:'Al-Fatihah', currentAyat:0,
    userId:null, userEmail:null, isLoggedIn:false,
    sitting:false, sleeping:false,
    doors:[], chairs:[], beds:[], bedugs:[],
    introActive:false,
    sun:null, moon:null, stars:null,
    interiorLights:[],
    previewRenderer:null, previewScene:null, previewCamera:null, previewChibi:null,
    previewActive:false,
    flashlight:false, flashlightSpot:null, flashlightPoint:null,
    adzanActive:false, lastPrayerFired:{}, hudClockUpdate:0,
    currentRoomCode:null, roomPlayersListener:null, roomPlayers:null, publicServerMode:false,
    anonymousUserId:(() => { try { let id = sessionStorage.getItem('sekolah_muslim_public_player_id'); if (!id) { id = 'anon_' + Math.random().toString(36).slice(2,11); sessionStorage.setItem('sekolah_muslim_public_player_id', id); } return id; } catch (e) { return 'anon_' + Math.random().toString(36).slice(2,11); } })(),
    _mabarBusy:false, mabarActive: false, mabarPlayers: {},
    mabarPositionInterval: null, mabarLastSendPos: {x:0,z:0},
    isHost: false, roomHostId: null,
    walkPhase: 0,
    chatOpen: false, chatPartnerId: null, chatPartnerName: null, chatListener: null,
    micActive: false, micStream: null, micAudioCtx: null, micAnalyser: null, micAnimId: null,
    voice: {
      localStream: null, peers: {}, audioEls: {},
      iceServers: [{urls:'stun:stun.l.google.com:19302'}, {urls:'stun:stun1.l.google.com:19302'}, {urls:'stun:stun.cloudflare.com:3478'}, {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'], username:'openrelayproject', credential:'openrelayproject'}],
      signalsListener: null
    },
    mengajiActive: false, mengajiSurah: 'Al-Fatihah', mengajiAyat: 0,
    jualanItems: [],
    notifications: [], notifPanelOpen: false, _seenNotifKeys: {},
    adminGiftsListener:null, emailBoxListener:null, adminEmailListener:null, _seenGiftKeys:{}, _seenEmailKeys:{}, emailBoxOpen:false, emailMessages:[],
    quizActive: false, quizSubject: null, quizQuestions: [], quizIndex: 0,
    quizScore: 0, quizAnswered: false, quizFinished: false,
    bookOpen: false,
    _detectAcc: 0, _adzanCheckAcc: 0, _skyAcc: 0, _micTick: 0, _saveTimer: null,
    // FRIEND SYSTEM
    accountId: null,
    friends: [],
    friendsListener: null,
    pendingInvitesListener: null,
    _seenInviteKeys: {},
    // DIRECT CHAT
    directChatTargetId: null,
    directChatTargetName: null,
    directChatListener: null
  },
  _geoCache:{}, _matCache:{}, _colorCache:{},
  _adminUser:null,

  _getBoxGeo(w,h,d) {
    const k = w+'_'+h+'_'+d;
    if (!this._geoCache[k]) this._geoCache[k] = new THREE.BoxGeometry(w,h,d);
    return this._geoCache[k];
  },
  _getMat(c) {
    const k = 'm_'+c;
    if (!this._matCache[k]) this._matCache[k] = new THREE.MeshLambertMaterial({color:c});
    return this._matCache[k];
  },
  _getColor(h) {
    if (!this._colorCache[h]) this._colorCache[h] = new THREE.Color(h);
    return this._colorCache[h];
  },

  getRealWorldTime() {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset()*60000);
    const wib = new Date(utc + (7*3600000));
    return {hours:wib.getHours(),minutes:wib.getMinutes(),seconds:wib.getSeconds(),day:wib.getDate(),totalMinutes:wib.getHours()*60+wib.getMinutes()};
  },

  init() {
    this.loadLocal();
    { const mb = document.getElementById('mainBtns'); if (mb) { mb.classList.add('authwait'); setTimeout(() => mb.classList.remove('authwait'), 5000); } }
    let sesi = null; try { sesi = localStorage.getItem('sm_sesi'); } catch (e) {}
    { const mb = document.getElementById('mainBtns'); this._menuTamu = mb ? [...mb.childNodes] : [];
      if (sesi && mb) { this._menuMasuk(sesi); mb.classList.remove('authwait'); } }
    // Account ID
    this.state.accountId = this.generateAccountId();
    const accNum = document.getElementById('accountCardNum');
    if (accNum) accNum.textContent = this.state.accountId;
    const friendMyId = document.getElementById('friendMyId');
    if (friendMyId) friendMyId.textContent = this.state.accountId;
    setTimeout(() => {
      document.getElementById('accountCard').classList.add('show');
      document.getElementById('menuChatBtn').classList.add('show');
    }, 100);

    const rt = this.getRealWorldTime();
    this.state.gameTime = rt.totalMinutes + (rt.seconds/60);

    window.addEventListener('message', (e) => {
      if (e.data && e.data.action === 'closeBook') this.closeBook();
    });

    document.querySelector('.topbtns').addEventListener('click', (e) => {
      const btn = e.target.closest('.iconbtn[data-action]');
      if (!btn) return;
      e.stopPropagation();
      const a = btn.dataset.action;
      if (a === 'profile') this.openProfile();
      else if (a === 'outfit') this.openOutfit();
      else if (a === 'mabar') this.openMabar();
      else if (a === 'tasks') this.openTasks();
      else if (a === 'settings') this.openSettings();
    });

    setTimeout(() => {
      initFirebaseAuth();
      initFirebaseMabar();
      if (firebaseMabarReady) {
        this.loadFriendsAndInvites();
      }
      if (!authInstance) { const mb1 = document.getElementById('mainBtns'); if (mb1) mb1.classList.remove('authwait'); }
      if (authInstance) {
        authInstance.onAuthStateChanged(user => {
          const mb0 = document.getElementById('mainBtns');
          if (user) {
            Promise.resolve(this._cloudLoadProfile ? this._cloudLoadProfile(user) : 0).catch(()=>{}).then(() => { if (mb0) mb0.classList.remove('authwait'); });
            this.state.userId = user.uid;
            this.state.userEmail = user.email;
            this.state.isLoggedIn = true;
            this.state.userId = user.uid; this.state.userEmail = user.email;
            if (mabarDB && this.state.accountId) mabarDB.ref('accounts/'+this.state.accountId).update({email:user.email,userId:user.uid,nickname:user.displayName||user.email.split('@')[0],accountId:this.state.accountId,lastSeen:Date.now()}).catch(()=>{});
            if (mabarDB && this.state.accountId) this.listenForDeveloperGiftsAndEmails();
            const display = user.displayName || user.email.split('@')[0];
            this._menuMasuk(display);
            try { localStorage.setItem('sm_sesi', display); } catch (e) {}
          } else {
            const lb = document.getElementById('loginBadge'); if (lb) lb.classList.remove('show');
            try { if (localStorage.getItem('sm_sesi') && mb0) { mb0.replaceChildren(...this._menuTamu); localStorage.removeItem('sm_sesi'); } } catch (e) {}
            if (mb0) mb0.classList.remove('authwait');
          }
        });
      }
    }, 50);
  },

  _menuMasuk(display) {
    const mb = document.getElementById('mainBtns'); if (!mb) return;
    mb.innerHTML = `
              <div class="user-info" style="display:none"></div>
              <button class="sbtn gold" type="button" onclick="document.getElementById('cobaPeran').style.display='block'">🎭 COBA PERAN GAME</button>
              <button class="sbtn blue" type="button" onclick="Game.mainAngkot()">🚐 MAIN ANGKOT SIMULATOR</button>
    <button class="sbtn gold" onclick="Game.startNew()">▶ LANJUTKAN BERMAIN</button>
              <button class="sbtn" style="background:#168447;border-color:#4ade80" onclick="Game.joinPublicServer()">🌐 JOIN SERVER PUBLIC</button>
              <button class="sbtn dark" style="background:#d92323;border-color:#ff6666" onclick="window.open('https://www.youtube.com/@SendyHost','_blank','noopener')">▶️ YOUTUBE — SendyYT</button>
              <button class="sbtn dark" onclick="Game.logout()">🚪 LOGOUT</button>
              <button class="sbtn dark" onclick="Game.showHowTo()">❓ CARA BERMAIN</button>
              <button class="sbtn gold" onclick="Game.openAdminLogin()">🛡️ LOGIN AKUN ADMIN</button>
              <button class="sbtn" style="background:linear-gradient(90deg,#6d28d9,#a78bfa);border-color:#c4b5fd" onclick="Game.openVipLogin()">⭐ LOGIN VIP</button>
            `;
    this._setLoginBadge(display);
  },

  _setLoginBadge(name) {
    const el = document.getElementById('loginBadge');
    if (!el) return;
    const n = String(name || 'Pemain');
    el.querySelector('.lb-av').textContent = (n.trim().charAt(0) || 'P').toUpperCase();
    el.querySelector('.lb-name').textContent = n;
    el.classList.add('show');
  },

  // ============================================================
  // ACCOUNT ID
  // ============================================================
  generateAccountId() {
    let stored = localStorage.getItem('sekolah_muslim_account_id');
    if (stored && /^\d{6}$/.test(stored)) return stored;
    const id = String(Math.floor(100000 + Math.random() * 900000));
    localStorage.setItem('sekolah_muslim_account_id', id);
    return id;
  },
  copyAccountId() {
    const id = this.state.accountId;
    if (!id) return;
    try {
      if (navigator.clipboard) navigator.clipboard.writeText(id);
      this.showToast('📋 ID akun: ' + id);
    } catch(e) {
      prompt('ID Akun Kamu:', id);
    }
  },

  // ============================================================
  // FRIEND SYSTEM
  // ============================================================
  async loadFriendsAndInvites() {
    initFirebaseMabar();
    if (!firebaseMabarReady) return;
    const s = this.state;
    if (!s.accountId) s.accountId = this.generateAccountId();
    // Daftarkan akun ke DB
    mabarDB.ref('accounts/'+s.accountId).update({
      nickname: s.nickname, lastSeen: Date.now(), userId: s.userId || null, email: s.userEmail || null, accountId: s.accountId
    }).catch(()=>{});
    this.listenForDeveloperGiftsAndEmails();
    // Listener friend list
    if (s.friendsListener) s.friendsListener.off();
    s.friendsListener = mabarDB.ref('accounts/'+s.accountId+'/friends');
    s.friendsListener.on('value', (snap) => {
      s.friends = [];
      snap.forEach(child => {
        s.friends.push({ id: child.key, ...child.val() });
      });
      this.renderFriendList();
      this.renderChatFriendsList();
    });
    // Listener untuk undangan mabar (invites)
    if (s.pendingInvitesListener) s.pendingInvitesListener.off();
    s.pendingInvitesListener = mabarDB.ref('accounts/'+s.accountId+'/invites').on('child_added', (snap) => {
      const key = snap.key;
      if (s._seenInviteKeys[key]) return;
      s._seenInviteKeys[key] = true;
      const inv = snap.val();
      if (!inv) return;
      this.addRoomInviteNotification(inv, key);
    });
  },
  listenForDeveloperGiftsAndEmails() {
    const s=this.state; if(!s.accountId) return;
    initFirebaseMabar(); if(!mabarDB) return;
    if(s.adminVipNoticeListener) s.adminVipNoticeListener.off();
    s.adminVipNoticeListener=mabarDB.ref('accounts/'+s.accountId+'/mabarNotifications');
    s.adminVipNoticeListener.on('child_added', snap=>{
      const key=snap.key, notice=snap.val()||{}; if(!key||s._seenAdminVipNoticeKeys?.[key]) return;
      s._seenAdminVipNoticeKeys=s._seenAdminVipNoticeKeys||{}; s._seenAdminVipNoticeKeys[key]=true;
      const id='admin_vip_'+key; if(s.notifications.some(n=>n.id===id)) return;
      s.notifications.push({id,title:notice.title||'⭐ STATUS VIP DIPERBARUI',body:notice.body||'Developer telah memberikan status VIP kepada akun Anda.',ts:notice.ts||Date.now(),unread:true,data:{type:'admin_vip_notice'}});
      this.updateNotifBadge(); if(s.notifPanelOpen) this.renderNotifList();
      this.showToast('⭐ Pemberitahuan VIP dari Developer masuk ke Notifikasi MABAR!');
    });
    if(s.adminGiftsListener) s.adminGiftsListener.off();
    s.adminGiftsListener=mabarDB.ref('accounts/'+s.accountId+'/adminGifts');
    s.adminGiftsListener.on('child_added', snap=>{
      const key=snap.key, gift=snap.val()||{}; if(!key||s._seenGiftKeys[key]) return;
      s._seenGiftKeys[key]=true;
      const id='gift_'+key;
      if(s.notifications.some(n=>n.id===id)) return;
      s.notifications.push({id,title:'💰 HADIAH UANG DARI DEVELOPER',body:gift.claimed?'Hadiah uang ini sudah diklaim.':`Developer mengirim Rp${(Number(gift.amount)||0).toLocaleString('id-ID')}. Tekan CLAIM untuk memasukkan uang ke saldo.`,ts:gift.createdAt||Date.now(),unread:!gift.claimed,data:{type:'admin_gift',giftKey:key,amount:Number(gift.amount)||0,claimed:gift.claimed===true,from:gift.from||'Developer'}});
      this.updateNotifBadge(); if(s.notifPanelOpen) this.renderNotifList();
      if(!gift.claimed) this.showToast('💰 Hadiah uang dari Developer tersedia di Notifikasi MABAR!');
    });
    // Inbox khusus akun game (termasuk pemain yang belum menghubungkan email Firebase)
    if(s.emailBoxListener) s.emailBoxListener.off();
    s.emailBoxListener=mabarDB.ref('accounts/'+s.accountId+'/emailBox');
    s.emailBoxListener.on('child_added', snap=>this.addEmailBoxMessage(snap.key,snap.val(),'Developer'));
    // Pesan admin lama/terhubung ke Firebase Auth UID
    if(s.userId) {
      if(s.adminEmailListener) s.adminEmailListener.off();
      s.adminEmailListener=mabarDB.ref('adminMessages/'+s.userId);
      s.adminEmailListener.on('child_added', snap=>this.addEmailBoxMessage(snap.key,snap.val(),'Developer'));
    }
  },
  addEmailBoxMessage(key,msg,defaultFrom) {
    const s=this.state; if(!msg||!key) return;
    const unique=msg.messageId||((msg.ts||'')+'_'+key);
    if(s._seenEmailKeys[unique]) return; s._seenEmailKeys[unique]=true;
    s.emailMessages=s.emailMessages||[];
    s.emailMessages.push({id:key,from:msg.fromName||msg.from||defaultFrom||'Developer',text:msg.text||msg.message||'',ts:msg.ts||Date.now()});
    s.emailMessages.sort((a,b)=>a.ts-b.ts);
    if(s.emailBoxOpen) this.renderEmailBox();
    this.showToast('✉️ Ada pesan baru dari Developer. Buka MENU EMAIL BOX.');
  },
  openEmailBox() {
    this.state.emailBoxOpen=true;
    const panel=document.getElementById('emailBoxPanel'); if(panel) panel.classList.add('active');
    this.listenForDeveloperGiftsAndEmails(); this.renderEmailBox();
  },
  closeEmailBox() { this.state.emailBoxOpen=false; const panel=document.getElementById('emailBoxPanel'); if(panel) panel.classList.remove('active'); },
  renderEmailBox() {
    const s=this.state, list=document.getElementById('emailBoxList'); if(!list) return;
    const msgs=s.emailMessages||[];
    list.innerHTML=msgs.length?msgs.slice().reverse().map(m=>`<div class="email-item"><div class="email-meta">📩 ${this.escapeHtml(m.from)} • ${new Date(m.ts).toLocaleString('id-ID')}</div><div class="email-body">${this.escapeHtml(m.text)}</div></div>`).join(''):'<div class="nEmpty">Belum ada pesan dari Developer.</div>';
    const compose=document.getElementById('emailVipCompose'); if(compose) compose.style.display=s.isVip?'block':'none';
  },
  async sendEmailToDeveloper() {
    const s=this.state; if(!s.isVip){this.showToast('Hanya pemain VIP yang dapat mengirim pesan ke Developer.');return;}
    const input=document.getElementById('emailVipMessage'), message=(input?.value||'').trim();
    if(!message){this.showToast('Tulis pesan terlebih dahulu.');return;}
    try { initFirebaseMabar(); if(!mabarDB) throw new Error('Database belum siap');
      await mabarDB.ref('developerChats/'+(s.userId||s.accountId||'vip')).push({from:s.userEmail||s.nickname,fromUid:s.userId||'',accountId:s.accountId||'',text:message,ts:Date.now(),isVip:true,source:'emailBox'});
      input.value=''; this.showToast('Pesan berhasil dikirim ke Developer.');
    } catch(e) { this.showToast('Gagal mengirim pesan. Periksa koneksi dan Firebase Rules.'); }
  },
  async claimDeveloperGift(giftKey) {
    const s=this.state; if(!s.accountId||!giftKey){this.showToast('Akun game belum terhubung.');return;}
    initFirebaseMabar(); if(!mabarDB){this.showToast('Database belum siap.');return;}
    try {
      const accountRef=mabarDB.ref('accounts/'+s.accountId);
      const result=await accountRef.transaction(account=>{
        if(!account) return;
        account.adminGifts=account.adminGifts||{};
        const gift=account.adminGifts[giftKey];
        if(!gift||gift.claimed===true) return;
        const amount=Math.max(0,Math.floor(Number(gift.amount)||0)); if(!amount) return;
        gift.claimed=true; gift.claimedAt=Date.now();
        account.money=(Number(account.money)||0)+amount;
        return account;
      });
      if(!result.committed){this.showToast('Hadiah ini sudah diklaim atau tidak tersedia.');this.markGiftClaimedUI(giftKey);return;}
      const gift=result.snapshot.val()?.adminGifts?.[giftKey];
      const amount=Number(gift?.amount)||0;
      s.money+=amount; this.updateHUD(); this.saveLocal();
      this.markGiftClaimedUI(giftKey);
      this.showToast('✅ Berhasil claim Rp'+amount.toLocaleString('id-ID')+'!');
    } catch(e) { this.showToast('Gagal claim hadiah. Periksa Firebase Rules.'); }
  },
  markGiftClaimedUI(giftKey) {
    const n=this.state.notifications.find(x=>x.data?.type==='admin_gift'&&x.data.giftKey===giftKey);
    if(n){n.data.claimed=true;n.unread=false;n.body='Hadiah uang sudah diklaim.';}
    this.renderNotifList();
  },
  async addFriendById(targetId) {
    targetId = (targetId || document.getElementById('addFriendIdInput').value || '').trim();
    if (!/^\d{6}$/.test(targetId)) { this.showToast('❌ ID harus 6 digit angka'); return; }
    const s = this.state;
    if (targetId === s.accountId) { this.showToast('❌ Tidak bisa add diri sendiri'); return; }
    initFirebaseMabar();
    if (!firebaseMabarReady) { this.showToast('❌ Firebase tidak siap'); return; }
    const snap = await mabarDB.ref('accounts/'+targetId).once('value');
    if (!snap.exists()) { this.showToast('❌ ID tidak ditemukan'); return; }
    const data = snap.val();
    await mabarDB.ref('accounts/'+s.accountId+'/friends/'+targetId).set({
      nickname: data.nickname || 'Teman', addedAt: Date.now()
    }).catch(()=>{});
    await mabarDB.ref('accounts/'+targetId+'/friends/'+s.accountId).set({
      nickname: s.nickname || 'Teman', addedAt: Date.now()
    }).catch(()=>{});
    // Kirim notif ke target
    await mabarDB.ref('accounts/'+targetId+'/notif').push({
      type:'friend_added', from: s.nickname, fromId: s.accountId, ts: Date.now()
    }).catch(()=>{});
    const inp = document.getElementById('addFriendIdInput');
    if (inp) inp.value = '';
    this.showToast('✅ Berhasil tambah teman: ' + (data.nickname||targetId));
  },
  async removeFriend(targetId) {
    if (!confirm('Hapus teman ini?')) return;
    const s = this.state;
    if (!firebaseMabarReady) return;
    await mabarDB.ref('accounts/'+s.accountId+'/friends/'+targetId).remove().catch(()=>{});
    await mabarDB.ref('accounts/'+targetId+'/friends/'+s.accountId).remove().catch(()=>{});
    this.showToast('🗑️ Teman dihapus');
  },
  openFriendList() {
    if (!firebaseMabarReady) { this.showToast('❌ Firebase tidak siap'); return; }
    document.getElementById('friendListModal').classList.add('active');
    const fmi = document.getElementById('friendMyId');
    if (fmi) fmi.textContent = this.state.accountId;
    this.renderFriendList();
  },
  closeFriendList() {
    document.getElementById('friendListModal').classList.remove('active');
  },
  renderFriendList() {
    const box = document.getElementById('friendListBox');
    if (!box) return;
    const s = this.state;
    if (!s.friends || s.friends.length === 0) {
      box.innerHTML = '<div class="friend-empty">Belum ada teman.<br>Tambahkan teman via ID di bawah!</div>';
      return;
    }
    let h = '';
    s.friends.forEach(f => {
      h += `<div class="friend-item">
        <div class="f-info">
          <div class="f-name">${this.escapeHtml(f.nickname||'Teman')}</div>
          <div class="f-id">ID: ${f.id}</div>
        </div>
        <div class="f-actions">
          <button class="f-chat" onclick="Game.openDirectChat('${f.id}','${this.escapeHtml(f.nickname||'Teman')}')">💬</button>
          <button class="f-del" onclick="Game.removeFriend('${f.id}')">🗑️</button>
        </div>
      </div>`;
    });
    box.innerHTML = h;
  },

  // ============================================================
  // DIRECT CHAT
  // ============================================================
  openFriendChat() {
    if (!firebaseMabarReady) { this.showToast('❌ Firebase tidak siap'); return; }
    document.getElementById('friendChatModal').classList.add('active');
    this.renderChatFriendsList();
  },
  closeFriendChat() {
    document.getElementById('friendChatModal').classList.remove('active');
  },
  renderChatFriendsList() {
    const box = document.getElementById('chatFriendsList');
    if (!box) return;
    const s = this.state;
    if (!s.friends || s.friends.length === 0) {
      box.innerHTML = '<div class="friend-empty">Belum ada teman. Tambahkan dulu via Daftar Teman.</div>';
      return;
    }
    let h = '';
    s.friends.forEach(f => {
      h += `<div class="friend-item">
        <div class="f-info">
          <div class="f-name">${this.escapeHtml(f.nickname||'Teman')}</div>
          <div class="f-id">ID: ${f.id}</div>
        </div>
        <div class="f-actions">
          <button class="f-chat" onclick="Game.closeFriendChat();Game.openDirectChat('${f.id}','${this.escapeHtml(f.nickname||'Teman')}')">💬 BUKA CHAT</button>
        </div>
      </div>`;
    });
    box.innerHTML = h;
  },
  async sendDirectMessage() {
    const targetId = (document.getElementById('chatTargetId').value || '').trim();
    const msg = (document.getElementById('chatMsgInput').value || '').trim();
    if (!/^\d{6}$/.test(targetId)) { this.showToast('❌ ID harus 6 digit'); return; }
    if (!msg) { this.showToast('❌ Pesan kosong'); return; }
    if (!firebaseMabarReady) { this.showToast('❌ Firebase tidak siap'); return; }
    const s = this.state;
    if (targetId === s.accountId) { this.showToast('❌ Tidak bisa kirim ke diri sendiri'); return; }
    const snap = await mabarDB.ref('accounts/'+targetId).once('value');
    if (!snap.exists()) { this.showToast('❌ ID target tidak ditemukan'); return; }
    const chatKey = [s.accountId, targetId].sort().join('_');
    await mabarDB.ref('chats/'+chatKey).push({
      from: s.accountId, fromName: s.nickname, to: targetId,
      text: msg, ts: Date.now()
    }).catch(()=>{});
    document.getElementById('chatMsgInput').value = '';
    this.showToast('✅ Pesan terkirim');
  },
  openDirectChat(targetId, targetName) {
    if (!firebaseMabarReady) { this.showToast('❌ Firebase tidak siap'); return; }
    const s = this.state;
    s.directChatTargetId = targetId;
    s.directChatTargetName = targetName;
    document.getElementById('directChatTitle').textContent = '💬 Chat dengan ' + targetName + ' (ID: ' + targetId + ')';
    document.getElementById('directChatModal').classList.add('active');
    document.getElementById('directChatInput').value = '';
    this.loadDirectChatMessages();
  },
  closeDirectChat() {
    const s = this.state;
    s.directChatTargetId = null;
    s.directChatTargetName = null;
    if (s.directChatListener) { s.directChatListener.off(); s.directChatListener = null; }
    document.getElementById('directChatModal').classList.remove('active');
  },
  loadDirectChatMessages() {
    const s = this.state;
    const target = s.directChatTargetId;
    if (!target) return;
    const chatKey = [s.accountId, target].sort().join('_');
    if (s.directChatListener) s.directChatListener.off();
    s.directChatListener = mabarDB.ref('chats/'+chatKey).on('value', (snap) => {
      const messages = [];
      snap.forEach(child => { messages.push(child.val()); });
      messages.sort((a,b) => (a.ts||0)-(b.ts||0));
      const box = document.getElementById('directChatMessages');
      let h = '';
      messages.forEach(m => {
        const isSelf = m.from === s.accountId;
        h += `<div class="msg${isSelf?' self':''}"><span class="sender">${this.escapeHtml(m.fromName||'Teman')}</span>${this.escapeHtml(m.text||'')}</div>`;
      });
      box.innerHTML = h || '<div style="color:#888;text-align:center;padding:20px;font-size:12px">Belum ada pesan.</div>';
      box.scrollTop = box.scrollHeight;
    });
  },
  async sendDirectChatMessage() {
    const s = this.state;
    if (!s.directChatTargetId) return;
    const input = document.getElementById('directChatInput');
    const msg = (input.value || '').trim();
    if (!msg) return;
    const chatKey = [s.accountId, s.directChatTargetId].sort().join('_');
    await mabarDB.ref('chats/'+chatKey).push({
      from: s.accountId, fromName: s.nickname, to: s.directChatTargetId,
      text: msg, ts: Date.now()
    }).catch(()=>{});
    input.value = '';
  },

  // ============================================================
  // ROOM INVITES
  // ============================================================
  openInviteMenu() {
    document.getElementById('inviteMenuModal').classList.add('active');
  },
  closeInviteMenu() {
    document.getElementById('inviteMenuModal').classList.remove('active');
  },
  openDirectInviteFriends() {
    this.closeInviteMenu();
    if (!firebaseMabarReady || !this.state.accountId) {
      this.showToast('❌ Masuk ke akun online terlebih dahulu');
      return;
    }
    document.getElementById('inviteFriendsModal').classList.add('active');
    const title = document.querySelector('#inviteFriendsModal h2');
    if (title) title.textContent = '🌐 UNDANG MABAR ONLINE TANPA ROOM';
    this.renderInviteFriendsList('direct');
  },
  openRoomInviteFromMenu() {
    this.closeInviteMenu();
    this.openInviteFriends();
  },
  async inviteFriendToPlay(friendId, friendName) {
    const s = this.state;
    if (!firebaseMabarReady || !s.accountId) {
      this.showToast('❌ Masuk ke akun online terlebih dahulu'); return;
    }
    await mabarDB.ref('accounts/'+friendId+'/invites').push({
      type:'play_invite', from:s.nickname, fromId:s.accountId, ts:Date.now()
    }).then(() => this.showToast('📨 Undangan mabar terkirim ke '+friendName))
      .catch(() => this.showToast('❌ Undangan gagal dikirim'));
  },
  async clearDirectChatHistory() {
    const s = this.state;
    if (!s.directChatTargetId || !firebaseMabarReady) return;
    if (!confirm('Hapus seluruh riwayat chat dengan teman ini? Tindakan ini menghapus percakapan dari database chat bersama.')) return;
    const chatKey = [s.accountId, s.directChatTargetId].sort().join('_');
    try {
      if (s.directChatListener) { s.directChatListener.off(); s.directChatListener = null; }
      await mabarDB.ref('chats/'+chatKey).remove();
      this.showToast('🗑️ Riwayat chat dihapus');
      this.loadDirectChatMessages();
    } catch(e) {
      this.showToast('❌ Gagal menghapus riwayat chat');
    }
  },
  async openInviteFriends() {
    if (!this.state.currentRoomCode) { this.showToast('❌ Kamu belum di room'); return; }
    if (!firebaseMabarReady) { this.showToast('❌ Firebase tidak siap'); return; }
    document.getElementById('inviteFriendsModal').classList.add('active');
    const title = document.querySelector('#inviteFriendsModal h2');
    if (title) title.textContent = '👥 UNDANG TEMAN KE ROOM';
    this.renderInviteFriendsList('room');
  },
  closeInviteFriends() {
    document.getElementById('inviteFriendsModal').classList.remove('active');
  },
  renderInviteFriendsList(mode) {
    const box = document.getElementById('inviteFriendsList');
    if (!box) return;
    const s = this.state;
    if (!s.friends || s.friends.length === 0) {
      box.innerHTML = '<div class="friend-empty">Belum ada teman. Tambahkan via Daftar Teman.</div>';
      return;
    }
    let h = '';
    s.friends.forEach(f => {
      h += `<div class="friend-item">
        <div class="f-info">
          <div class="f-name">${this.escapeHtml(f.nickname||'Teman')}</div>
          <div class="f-id">ID: ${f.id}</div>
        </div>
        <div class="f-actions">
          <button class="f-invite" onclick="${mode==='direct' ? `Game.inviteFriendToPlay('${f.id}','${this.escapeHtml(f.nickname||'Teman')}')` : `Game.inviteFriendToRoom('${f.id}','${this.escapeHtml(f.nickname||'Teman')}')`}">📨 UNDANG</button>
        </div>
      </div>`;
    });
    box.innerHTML = h;
  },
  async inviteFriendToRoom(friendId, friendName) {
    const s = this.state;
    if (!s.currentRoomCode) { this.showToast('❌ Tidak ada room aktif'); return; }
    if (!firebaseMabarReady) { this.showToast('❌ Firebase tidak siap'); return; }
    await mabarDB.ref('accounts/'+friendId+'/invites').push({
      type:'room_invite',
      from: s.nickname, fromId: s.accountId,
      roomCode: s.currentRoomCode, ts: Date.now()
    }).catch(()=>{});
    this.showToast('📨 Undangan terkirim ke ' + friendName);
  },
  addRoomInviteNotification(inv, notifKey) {
    const s = this.state;
    if (inv.type === 'play_invite') {
      this.addNotification('🌐 UNDANGAN MABAR ONLINE', `Dari ${inv.from} — ajak mabar online tanpa room.`, {type:'play_invite', fromId:inv.fromId});
      this.showToast('🔔 Undangan mabar dari ' + inv.from);
      return;
    }
    const nid = 'invite_'+notifKey;
    if (s.notifications.some(n => n.id === nid)) return;
    const notif = {
      id: nid,
      title: '📨 UNDANGAN MABAR',
      body: `Dari ${inv.from} — masuk room ${inv.roomCode}?`,
      ts: inv.ts || Date.now(),
      unread: true,
      data: { type:'room_invite', from: inv.from, fromId: inv.fromId, roomCode: inv.roomCode, notifKey }
    };
    s.notifications.push(notif);
    this.updateNotifBadge();
    if (s.notifPanelOpen) this.renderNotifList();
    this.showToast('🔔 Undangan mabar dari ' + inv.from);
  },
  async acceptRoomInvite(notifKey, roomCode) {
    const s = this.state;
    try {
      await mabarDB.ref('accounts/'+s.accountId+'/invites/'+notifKey).remove();
    } catch(e) {}
    s.notifications = s.notifications.filter(n => !(n.id === 'invite_'+notifKey));
    this.updateNotifBadge();
    this.renderNotifList();
    this.closeNotif();
    // Langsung masuk room
    if (s.currentRoomCode) {
      this.showToast('❌ Kamu sudah di room lain');
      return;
    }
    initFirebaseMabar();
    if (!firebaseMabarReady) { this.showToast('❌ Firebase tidak siap'); return; }
    try {
      const snap = await mabarDB.ref('rooms/'+roomCode).once('value');
      if (!snap.exists()) { this.showToast('❌ Room sudah tidak ada'); return; }
      const roomData = snap.val();
      const players = roomData.players || {};
      if (Object.keys(players).length >= 5) { this.showToast('❌ Room penuh'); return; }
      const myId = s.anonymousUserId;
      await mabarDB.ref('rooms/'+roomCode+'/players/'+myId).set({
        nickname: s.nickname, joinedAt: Date.now(), gender: s.gender,
        outfit: s.outfit, hat: s.hat, age: s.age || 'remaja', jualan: s.jualanItems, role:s.isAdmin?'admin':(s.isVip?'vip':'player'), isAdmin:!!s.isAdmin, isVip:!!s.isVip
      });
      s.currentRoomCode = roomCode;
      s.roomHostId = roomData.host;
      s.isHost = (roomData.host === myId);
      this.showToast('✅ Masuk room via undangan: ' + roomCode);
      this.listenToRoom(roomCode);
      this.openMabar();
    } catch(e) { this.showToast('❌ Gagal masuk room'); }
  },
  async rejectRoomInvite(notifKey) {
    const s = this.state;
    try {
      await mabarDB.ref('accounts/'+s.accountId+'/invites/'+notifKey).remove();
    } catch(e) {}
    s.notifications = s.notifications.filter(n => !(n.id === 'invite_'+notifKey));
    this.updateNotifBadge();
    this.renderNotifList();
    this.showToast('❌ Undangan ditolak');
  },
  updateNotifBadge() {
    const s = this.state;
    const unread = s.notifications.filter(x => x.unread).length;
    const cntEl = document.getElementById('notifCount');
    if (!cntEl) return;
    if (unread > 0) { cntEl.style.display = 'flex'; cntEl.textContent = unread > 9 ? '9+' : unread; }
    else cntEl.style.display = 'none';
  },

  // ============================================================
  // NOTIFIKASI
  // ============================================================
  toggleNotifPanel() {
    const s = this.state;
    s.notifPanelOpen = !s.notifPanelOpen;
    const p = document.getElementById('notifPanel');
    if (s.notifPanelOpen) { p.classList.add('active'); this.renderNotifList(); }
    else p.classList.remove('active');
  },
  clearAllNotifications() {
    const s = this.state;
    s.notifications = [];
    s._seenNotifKeys = {};
    this.updateNotifBadge();
    this.renderNotifList();
    this.showToast('🗑️ Semua notifikasi dihapus');
  },
  renderNotifList() {
    const s = this.state;
    const list = document.getElementById('notifList');
    if (!s.notifications.length) {
      list.innerHTML = '<div class="nEmpty">Belum ada notifikasi</div>';
      this.updateNotifBadge();
      return;
    }
    let html = '';
    const arr = [...s.notifications].reverse();
    arr.forEach((n) => {
      const d = new Date(n.ts);
      const timeStr = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
      const idx = s.notifications.indexOf(n);
      html += `<div class="nItem${n.unread ? ' unread' : ''}" onclick="Game.onNotifClick(${idx})">
        <div class="nTitle">${this.escapeHtml(n.title)}</div>
        <div class="nBody">${this.escapeHtml(n.body)}</div>
        <div class="nTime">${timeStr}</div>`;
      if (n.data && n.data.type === 'admin_gift') {
        html += `<div class="nActions">${n.data.claimed?'<button class="claim" disabled style="opacity:.55">✅ SUDAH DI-CLAIM</button>':`<button class="claim" onclick="event.stopPropagation();Game.claimDeveloperGift('${this.escapeHtml(n.data.giftKey)}')">💰 CLAIM HADIAH</button>`}</div>`;
      }
      if (n.data && n.data.type === 'room_invite') {
        html += `<div class="nActions">
          <button class="accept" onclick="event.stopPropagation();Game.acceptRoomInvite('${n.data.notifKey}','${n.data.roomCode}')">✅ TERIMA</button>
          <button class="reject" onclick="event.stopPropagation();Game.rejectRoomInvite('${n.data.notifKey}')">❌ TOLAK</button>
        </div>`;
      }
      html += `</div>`;
    });
    list.innerHTML = html;
    this.updateNotifBadge();
  },
  addNotification(title, body, onClickData) {
    const s = this.state;
    s.notifications.push({ title, body, ts: Date.now(), unread: true, data: onClickData || null });
    if (s.notifications.length > 50) s.notifications.shift();
    this.updateNotifBadge();
    if (s.notifPanelOpen) this.renderNotifList();
    this.showToast('🔔 ' + title);
  },
  onNotifClick(idx) {
    const s = this.state;
    const n = s.notifications[idx];
    if (!n) return;
    n.unread = false;
    if (n.data) {
      if (n.data.type === 'sholat') { this.closeNotif(); this.startPrayer(); }
      else if (n.data.type === 'mengaji') { this.closeNotif(); this.startMengaji(n.data.surah || 'Al-Fatihah'); }
      else if (n.data.type === 'gift') { this.closeNotif(); this.openGift(n.data); }
      else if (n.data.type === 'purchase') { this.closeNotif(); this.claimPurchase(n.data); }
      else if (n.data.type === 'admin_gift') { /* klaim melalui tombol khusus */ }
    }
    this.renderNotifList();
  },
  closeNotif() {
    this.state.notifPanelOpen = false;
    document.getElementById('notifPanel').classList.remove('active');
  },
  openGift(data) {
    this.showInfoDialog({name:'🎁 Hadiah'}, `Hadiah dari ${data.from}!\n\n${data.text || ''}\n\n💝 +Rp${(data.amount||0).toLocaleString('id-ID')}`);
    if (data.amount) { this.state.money += data.amount; this.updateHUD(); this.saveLocal(); }
  },
  claimPurchase(data) {
    const amount = data.amount || 0;
    this.state.money += amount; this.updateHUD(); this.saveLocal();
    this.showInfoDialog({name:'💰 Klaim Uang'}, `Pembeli: ${data.buyer}\nProduk: ${data.product}\nHarga: Rp${amount.toLocaleString('id-ID')}\n\n💰 Uang: Rp${this.state.money.toLocaleString('id-ID')}`);
  },

  // ============================================================
  // BUKU
  // ============================================================
  openBook() {
    const s = this.state;
    if (s.bookOpen) return;
    s.bookOpen = true;
    const iframe = document.getElementById('bookIframe');
    iframe.src = 'bukudev.html';
    document.getElementById('bookOverlay').classList.add('active');
    this.showToast('📖 Buku dibuka');
  },
  closeBook() {
    this.state.bookOpen = false;
    document.getElementById('bookOverlay').classList.remove('active');
    document.getElementById('bookIframe').src = 'about:blank';
  },

  // ============================================================
  // KUIS
  // ============================================================
  startQuiz(subject) {
    const s = this.state;
    const data = QUIZ_DATA[subject];
    if (!data) { this.showToast('❌ Kuis tidak ditemukan'); return; }
    s.quizActive = true; s.quizSubject = subject;
    s.quizQuestions = [...data.questions].sort(() => Math.random() - 0.5).slice(0, 8);
    s.quizIndex = 0; s.quizScore = 0; s.quizAnswered = false; s.quizFinished = false;
    document.getElementById('quizSubject').textContent = data.label;
    document.getElementById('quizOverlay').classList.add('active');
    document.getElementById('quizNextBtn').style.display = 'none';
    this.renderQuizQuestion();
  },
  renderQuizQuestion() {
    const s = this.state;
    if (s.quizFinished) { this.renderQuizResult(); return; }
    const q = s.quizQuestions[s.quizIndex];
    if (!q) { this.renderQuizResult(); return; }
    s.quizAnswered = false;
    document.getElementById('quizProgress').textContent = `Soal ${s.quizIndex+1} / ${s.quizQuestions.length}`;
    document.getElementById('quizScore').textContent = `⭐ Skor: ${s.quizScore}`;
    document.getElementById('quizQuestion').textContent = q.q;
    const choicesEl = document.getElementById('quizChoices');
    choicesEl.innerHTML = '';
    const letters = ['A','B','C','D'];
    q.opts.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'quizChoice';
      btn.innerHTML = `<span class="choiceLetter">${letters[i]}</span><span>${this.escapeHtml(opt)}</span>`;
      btn.onclick = () => this.answerQuiz(i);
      choicesEl.appendChild(btn);
    });
    document.getElementById('quizFeedback').textContent = '';
    document.getElementById('quizFeedback').className = '';
    document.getElementById('quizNextBtn').style.display = 'none';
    document.getElementById('quizNextBtn').textContent = (s.quizIndex === s.quizQuestions.length - 1) ? '🏁 LIHAT HASIL' : '▶ SOAL BERIKUTNYA';
  },
  answerQuiz(selectedIdx) {
    const s = this.state;
    if (s.quizAnswered) return;
    s.quizAnswered = true;
    const q = s.quizQuestions[s.quizIndex];
    const correct = (selectedIdx === q.a);
    if (correct) s.quizScore += 10;
    document.querySelectorAll('#quizChoices .quizChoice').forEach((btn, i) => {
      btn.classList.add('disabled');
      btn.onclick = null;
      if (i === q.a) btn.classList.add('correct');
      else if (i === selectedIdx) btn.classList.add('wrong');
    });
    const fb = document.getElementById('quizFeedback');
    if (correct) { fb.textContent = `✅ BENAR! +10 poin`; fb.className = 'correct'; }
    else { fb.textContent = `❌ SALAH. Jawaban benar: ${q.opts[q.a]}`; fb.className = 'wrong'; }
    document.getElementById('quizScore').textContent = `⭐ Skor: ${s.quizScore}`;
    document.getElementById('quizNextBtn').style.display = 'block';
  },
  quizNext() {
    const s = this.state;
    if (!s.quizActive) return;
    s.quizIndex++;
    if (s.quizIndex >= s.quizQuestions.length) { s.quizFinished = true; this.renderQuizResult(); }
    else { this.renderQuizQuestion(); }
  },
  renderQuizResult() {
    const s = this.state;
    const total = s.quizQuestions.length * 10;
    const score = s.quizScore;
    const percent = Math.round((score / total) * 100);
    let reward = Math.floor(score * 5);
    if (percent >= 80) { s.tasks['q_kuis_' + s.quizSubject] = true; this.saveLocal(); }
    let msg = '', emoji = '📝';
    if (percent >= 90) { msg = 'Luar biasa! Kamu hebat! 🌟'; emoji = '🏆'; }
    else if (percent >= 70) { msg = 'Bagus! Terus belajar ya! 👏'; emoji = '🎉'; }
    else if (percent >= 50) { msg = 'Lumayan! Tingkatkan lagi! 💪'; emoji = '👍'; }
    else { msg = 'Jangan menyerah, coba lagi! 📚'; emoji = '📖'; }
    const labels = { ips:'IPS', ipa:'IPA', matematika:'Matematika', pai:'PAI' };
    document.getElementById('quizQuestion').innerHTML = `
      <div style="text-align:center;padding:10px 0">
        <div style="font-size:48px">${emoji}</div>
        <div style="color:#ffd700;font-size:24px;font-weight:bold;margin:10px 0">KUIS SELESAI!</div>
        <div style="color:#fff;font-size:14px;margin:8px 0">Mapel: <b style="color:#7cf0b0">${labels[s.quizSubject]||s.quizSubject}</b></div>
        <div style="color:#ffd700;font-size:22px;font-weight:bold;margin:10px 0">${score} / ${total}</div>
        <div style="color:#9fd6ff;font-size:15px;margin:8px 0">Skor: ${percent}%</div>
        <div style="color:#fff;font-size:14px;margin:12px 0">${msg}</div>
        <div style="color:#ffd700;font-size:16px;margin:10px 0">💰 +Rp${reward.toLocaleString('id-ID')}</div>
      </div>
    `;
    document.getElementById('quizChoices').innerHTML = '';
    document.getElementById('quizFeedback').textContent = '';
    document.getElementById('quizFeedback').className = '';
    document.getElementById('quizNextBtn').style.display = 'block';
    document.getElementById('quizNextBtn').textContent = '🔄 ULANGI KUIS';
    document.getElementById('quizNextBtn').onclick = () => { this.quizRestart(); };
    document.getElementById('quizProgress').textContent = 'Selesai';
    if (score > 0) {
      s.money += reward;
      s.progress.kuis = (s.progress.kuis || 0) + 1;
      this.updateHUD(); this.saveLocal();
      this.showToast(`✅ +Rp${reward.toLocaleString('id-ID')} dari kuis!`);
    }
  },
  quizRestart() {
    document.getElementById('quizNextBtn').onclick = () => { this.quizNext(); };
    this.startQuiz(this.state.quizSubject);
  },
  quizClose() {
    const s = this.state;
    s.quizActive = false; s.quizSubject = null; s.quizQuestions = []; s.quizIndex = 0;
    s.quizScore = 0; s.quizAnswered = false; s.quizFinished = false;
    document.getElementById('quizOverlay').classList.remove('active');
    document.getElementById('quizNextBtn').onclick = () => { this.quizNext(); };
  },
  openKuisSelect(npc) {
    this.closeDialog();
    this.showInfoDialog({name: '📝 Pilih Kuis'}, 'Pilih mata pelajaran:', [
      {label: '🌏 KUIS IPS', action: () => { this.closeDialog(); this.startQuiz('ips'); }},
      {label: '🔬 KUIS IPA', action: () => { this.closeDialog(); this.startQuiz('ipa'); }},
      {label: '🔢 KUIS MATEMATIKA', action: () => { this.closeDialog(); this.startQuiz('matematika'); }},
      {label: '🕌 KUIS PAI', action: () => { this.closeDialog(); this.startQuiz('pai'); }},
      {label: '✕ Batal', action: () => this.closeDialog()}
    ]);
  },

  // ============================================================
  // KELAS SELECT
  // ============================================================
  openKelasSelect() {
    const s = this.state;
    const grid = document.getElementById('kelasGrid');
    let h = '';
    for (let i = 1; i <= 12; i++) h += `<button class="${s.kelas===i?'sel':''}" onclick="Game.setKelas(${i})">${i}</button>`;
    grid.innerHTML = h;
    document.getElementById('kelasModal').classList.add('active');
  },
  closeKelasSelect() { document.getElementById('kelasModal').classList.remove('active'); },
  setKelas(n) {
    this.state.kelas = n; this.updateHUD(); this.saveLocal();
    this.closeKelasSelect(); this.showToast('📚 Kelas ' + n + ' dipilih');
  },

  openSleep() {
    const s = this.state;
    if (s.sleeping) return;
    s.sleeping = true;
    if (s.playerObj) s.playerObj.visible = false;
    document.getElementById('sleepOverlay').classList.add('active');
    this.showToast('😴 Selamat istirahat...');
  },
  wakeUp() {
    const s = this.state;
    s.sleeping = false;
    if (s.playerObj) s.playerObj.visible = true;
    document.getElementById('sleepOverlay').classList.remove('active');
    this.showToast('☀️ Selamat pagi!');
    this.saveLocal();
  },
  openSholatFromSleep() { this.openSholat(); },

  openJualan() {
    document.getElementById('jualanModal').classList.add('active');
    document.getElementById('jualanName').value = '';
    document.getElementById('jualanPrice').value = '';
    document.getElementById('jualanError').textContent = '';
    this.renderJualanList();
  },
  closeJualan() {
    document.getElementById('jualanModal').classList.remove('active');
    this.syncJualanToRoom();
  },
  addJualanItem() {
    const s = this.state;
    const nameEl = document.getElementById('jualanName');
    const priceEl = document.getElementById('jualanPrice');
    const errEl = document.getElementById('jualanError');
    errEl.textContent = '';
    const name = nameEl.value.trim().toUpperCase();
    const priceRaw = priceEl.value.replace(/[^0-9]/g, '');
    const price = parseInt(priceRaw, 10);
    if (!name) { errEl.textContent = '❌ Nama produk wajib'; return; }
    if (name.length > 24) { errEl.textContent = '❌ Nama max 24 karakter'; return; }
    if (!price || price < 100) { errEl.textContent = '❌ Harga min Rp100'; return; }
    if (price > 99999999) { errEl.textContent = '❌ Harga max Rp99.999.999'; return; }
    if (s.jualanItems.length >= 5) { errEl.textContent = '❌ Maksimal 5 produk'; return; }
    if (s.jualanItems.some(x => x.name === name)) { errEl.textContent = '❌ Nama sudah ada'; return; }
    s.jualanItems.push({ name, price });
    nameEl.value = ''; priceEl.value = '';
    this.saveLocal(); this.renderJualanList(); this.syncJualanToRoom();
    this.showToast('✅ Produk ditambahkan');
  },
  removeJualanItem(idx) {
    const s = this.state;
    if (idx >= 0 && idx < s.jualanItems.length) {
      s.jualanItems.splice(idx, 1);
      this.saveLocal(); this.renderJualanList(); this.syncJualanToRoom();
      this.showToast('🗑️ Produk dihapus');
    }
  },
  clearJualan() {
    if (!confirm('Hapus semua produk?')) return;
    this.state.jualanItems = [];
    this.saveLocal(); this.renderJualanList(); this.syncJualanToRoom();
    this.showToast('🗑️ Semua produk dihapus');
  },
  renderJualanList() {
    const s = this.state;
    const list = document.getElementById('jualanList');
    const cnt = document.getElementById('jualanCount');
    if (cnt) cnt.textContent = s.jualanItems.length;
    if (!list) return;
    if (s.jualanItems.length === 0) {
      list.innerHTML = '<div style="color:#888;text-align:center;padding:10px;font-size:12px">Belum ada produk.</div>';
      return;
    }
    let h = '';
    s.jualanItems.forEach((it, i) => {
      h += `<div id="jualanItem"><span><span class="jp-name">${this.escapeHtml(it.name)}</span> - <span class="jp-price">Rp${it.price.toLocaleString('id-ID')}</span></span><button class="jp-del" onclick="Game.removeJualanItem(${i})">✕</button></div>`;
    });
    list.innerHTML = h;
  },
  syncJualanToRoom() {
    const s = this.state;
    if (!s.mabarActive || !s.currentRoomCode || !mabarDB) return;
    mabarDB.ref('rooms/'+s.currentRoomCode+'/players/'+s.anonymousUserId+'/jualan').set(s.jualanItems).catch(()=>{});
  },
  buyFromPlayer(pid, pname, item) {
    const s = this.state;
    if (s.money < item.price) {
      this.showInfoDialog({name:'Toko'}, `❌ Uang kurang. Harga Rp${item.price.toLocaleString('id-ID')}, uangmu Rp${s.money.toLocaleString('id-ID')}.`);
      return;
    }
    s.money -= item.price;
    s.progress.makan = (s.progress.makan||0) + 1;
    this.updateHUD(); this.saveLocal();
    if (s.currentRoomCode && mabarDB) {
      mabarDB.ref('rooms/'+s.currentRoomCode+'/notifications/'+pid).push({
        type:'purchase', product: item.name, amount: item.price,
        buyer: s.nickname, buyerId: s.anonymousUserId, ts: Date.now()
      }).catch(()=>{});
      mabarDB.ref('rooms/'+s.currentRoomCode+'/chat').push({
        sender: s.anonymousUserId, nickname: s.nickname,
        text: `🛒 MEMBELI ${item.name} dari ${pname} seharga Rp${item.price.toLocaleString('id-ID')}`,
        ts: Date.now()
      }).catch(()=>{});
    }
    if (s.playerObj) this.showSpeechBubble(s.playerObj, s.nickname, `Beli ${item.name}!`, 4000);
    this.showToast(`✅ Membeli ${item.name} Rp${item.price.toLocaleString('id-ID')}`);
    this.closeDialog();
  },

  openSholat() {
    document.getElementById('sholatModal').classList.add('active');
    this.renderSholatList();
  },
  closeSholat() { document.getElementById('sholatModal').classList.remove('active'); },
  renderSholatList() {
    const list = document.getElementById('sholatList');
    const now = document.getElementById('sholatNow');
    const rt = this.getRealWorldTime();
    const nowMin = rt.totalMinutes + rt.seconds/60;
    let html = '';
    PRAYER_SCHEDULE.forEach((p, i) => {
      const t = p.hour*60 + p.minute;
      const isCurrent = (nowMin >= t && (i === PRAYER_SCHEDULE.length-1 || nowMin < PRAYER_SCHEDULE[i+1].hour*60 + PRAYER_SCHEDULE[i+1].minute));
      let nextLabel = '';
      if (isCurrent) nextLabel = '● SEKARANG';
      html += `<div class="sholatRow${isCurrent?' current':''}">
        <div><div class="s-name">${p.name}</div>${nextLabel?`<div class="s-next">${nextLabel}</div>`:''}</div>
        <div class="s-time">${String(p.hour).padStart(2,'0')}:${String(p.minute).padStart(2,'0')}</div>
      </div>`;
    });
    list.innerHTML = html;
    const timeStr = `${String(rt.hours).padStart(2,'0')}:${String(rt.minutes).padStart(2,'0')}`;
    now.textContent = `🕐 Waktu sekarang: ${timeStr} WIB`;
  },
  testAdzan() { this.playAdzan('DZUHUR', 'standard'); },

  _micLoop() {
    const s = this.state;
    if (!s.micActive || !s.micAnalyser) return;
    const data = new Uint8Array(s.micAnalyser.fftSize);
    s.micAnalyser.getByteTimeDomainData(data);
    let sum = 0;
    for (let i=0;i<data.length;i++) sum += Math.abs(data[i]-128);
    s._micLevel = sum/data.length;
    s.micAnimId = requestAnimationFrame(()=>this._micLoop());
  },
  stopMic() {
    const s = this.state;
    if (s.micStream) s.micStream.getTracks().forEach(t=>t.stop());
    if (s.micAudioCtx) s.micAudioCtx.close();
    if (s.micAnimId) cancelAnimationFrame(s.micAnimId);
    Object.values(s.voice.peers).forEach(pc => { try{pc.close()}catch(e){} });
    s.voice.peers = {};
    s.voice.localStream = null;
    Object.values(s.voice.audioEls).forEach(a => { try{a.pause();a.srcObject=null;}catch(e){} });
    s.voice.audioEls = {};
    s.micActive = false; s.micStream = null; s.micAudioCtx = null; s.micAnalyser = null; s.micAnimId = null;
    const btn = document.getElementById('micBtn');
    btn.classList.remove('on'); btn.textContent = '🎤';
    const nickBadge = document.getElementById('hudNick');
    if (nickBadge) nickBadge.classList.remove('mic-on');
    if (s.mabarActive && s.currentRoomCode && mabarDB) {
      mabarDB.ref('rooms/'+s.currentRoomCode+'/players/'+s.anonymousUserId+'/micOn').set(false).catch(()=>{});
    }
    this.showToast('🔇 Mic mati');
  },
  async connectVoiceToPeers() {
    const s = this.state;
    if (!s.micActive || !s.voice.localStream || !s.currentRoomCode) return;
    const players = s.roomPlayers || {};
    Object.keys(players).forEach(pid => {
      if (pid === s.anonymousUserId) return;
      if (!s.voice.peers[pid]) this.createVoiceOffer(pid);
    });
  },
  async createVoiceOffer(peerId) {
    const s = this.state;
    if (!s.micActive || !s.voice.localStream) return;
    try {
      const pc = new RTCPeerConnection({iceServers: s.voice.iceServers});
      s.voice.localStream.getTracks().forEach(t => pc.addTrack(t, s.voice.localStream));
      pc.onicecandidate = (e) => {
        if (e.candidate && mabarDB) {
          mabarDB.ref('rooms/'+s.currentRoomCode+'/voice/'+peerId+'/'+s.anonymousUserId+'/ice').push(e.candidate.toJSON()).catch(()=>{});
        }
      };
      pc.ontrack = (e) => { this.attachRemoteAudio(peerId, e.streams[0]); };
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      s.voice.peers[peerId] = pc;
      await mabarDB.ref('rooms/'+s.currentRoomCode+'/voice/'+peerId+'/'+s.anonymousUserId+'/offer').set({
        sdp: pc.localDescription.sdp, type: pc.localDescription.type, from: s.anonymousUserId, ts: Date.now()
      }).catch(()=>{});
      mabarDB.ref('rooms/'+s.currentRoomCode+'/voice/'+s.anonymousUserId+'/'+peerId+'/answer').on('value', async (snap) => {
        const v = snap.val();
        if (v && pc.signalingState !== 'stable') {
          try { await pc.setRemoteDescription(new RTCSessionDescription(v)); } catch(err){}
        }
      });
      mabarDB.ref('rooms/'+s.currentRoomCode+'/voice/'+s.anonymousUserId+'/'+peerId+'/ice').on('child_added', async (snap) => {
        const c = snap.val();
        if (c && pc) { try { await pc.addIceCandidate(new RTCIceCandidate(c)); } catch(err){} }
      });
    } catch(e) { console.warn('Voice offer err', e); }
  },
  async handleVoiceOffer(fromId, offer) {
    const s = this.state;
    if (!s.micActive || !s.voice.localStream) return;
    if (s.voice.peers[fromId]) return;
    try {
      const pc = new RTCPeerConnection({iceServers: s.voice.iceServers});
      s.voice.localStream.getTracks().forEach(t => pc.addTrack(t, s.voice.localStream));
      pc.onicecandidate = (e) => {
        if (e.candidate && mabarDB) {
          mabarDB.ref('rooms/'+s.currentRoomCode+'/voice/'+fromId+'/'+s.anonymousUserId+'/ice').push(e.candidate.toJSON()).catch(()=>{});
        }
      };
      pc.ontrack = (e) => { this.attachRemoteAudio(fromId, e.streams[0]); };
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      s.voice.peers[fromId] = pc;
      await mabarDB.ref('rooms/'+s.currentRoomCode+'/voice/'+fromId+'/'+s.anonymousUserId+'/answer').set({
        sdp: pc.localDescription.sdp, type: pc.localDescription.type
      }).catch(()=>{});
      mabarDB.ref('rooms/'+s.currentRoomCode+'/voice/'+s.anonymousUserId+'/'+fromId+'/ice').on('child_added', async (snap) => {
        const c = snap.val();
        if (c && pc) { try { await pc.addIceCandidate(new RTCIceCandidate(c)); } catch(err){} }
      });
    } catch(e) { console.warn('Voice answer err', e); }
  },
  attachRemoteAudio(peerId, stream) {
    const s = this.state;
    if (!stream) return;
    let audio = s.voice.audioEls[peerId];
    if (!audio) {
      audio = document.createElement('audio');
      audio.autoplay = true; audio.playsInline = true; audio.style.display = 'none';
      document.body.appendChild(audio);
      s.voice.audioEls[peerId] = audio;
    }
    if (audio.srcObject !== stream) audio.srcObject = stream;
    audio.play().catch(()=>{});
  },
  subscribeVoiceSignals() {
    const s = this.state;
    if (!s.currentRoomCode || !mabarDB) return;
    if (s.voice.signalsListener) { try { s.voice.signalsListener.off(); } catch(e){} }
    const ref = mabarDB.ref('rooms/'+s.currentRoomCode+'/voice/'+s.anonymousUserId);
    s.voice.signalsListener = ref.on('child_added', (snap) => {
      const fromId = snap.key;
      const data = snap.val();
      if (data && data.offer && data.offer.from !== s.anonymousUserId) {
        this.handleVoiceOffer(fromId, data.offer);
      }
    });
  },

  /* ===== KARAKTER 3D v2 — gaya toon/cel-shade, proporsi chibi, detail pakaian ===== */
  _toonGrad() {
    if (this._toonGradTex) return this._toonGradTex;
    const d = new Uint8Array([125, 178, 226, 255]);
    const t = new THREE.DataTexture(d, 4, 1, THREE.LuminanceFormat);
    t.minFilter = THREE.NearestFilter; t.magFilter = THREE.NearestFilter;
    t.generateMipmaps = false; t.needsUpdate = true;
    return (this._toonGradTex = t);
  },
  _cmat(c, dbl) {
    this._cmatCache = this._cmatCache || {};
    const col = (c && c.isColor) ? c.getHex() : c;
    const k = col + (dbl ? 'd' : 's');
    if (!this._cmatCache[k]) {
      this._cmatCache[k] = new THREE.MeshToonMaterial({
        color: col, gradientMap: this._toonGrad(),
        side: dbl ? THREE.DoubleSide : THREE.FrontSide
      });
    }
    return this._cmatCache[k];
  },
  _cbasic(c, opts) {
    this._cbasicCache = this._cbasicCache || {};
    const o = opts || {};
    const k = c + '_' + (o.back ? 'b' : 'f') + '_' + (o.opacity || 1);
    if (!this._cbasicCache[k]) {
      this._cbasicCache[k] = new THREE.MeshBasicMaterial({
        color: c, side: o.back ? THREE.BackSide : THREE.FrontSide,
        transparent: o.opacity !== undefined && o.opacity < 1, opacity: o.opacity !== undefined ? o.opacity : 1
      });
    }
    return this._cbasicCache[k];
  },
  _cgeo(key, f) {
    this._cgeoCache = this._cgeoCache || {};
    return this._cgeoCache[key] || (this._cgeoCache[key] = f());
  },

  createCharacter(opts={}) {
    const g = new THREE.Group();
    if (!this._blobMat) {
      const bcv = document.createElement('canvas'); bcv.width = bcv.height = 64;
      const bc = bcv.getContext('2d');
      const bgr = bc.createRadialGradient(32, 32, 2, 32, 32, 32);
      bgr.addColorStop(0, 'rgba(0,0,0,0.5)'); bgr.addColorStop(0.55, 'rgba(0,0,0,0.28)'); bgr.addColorStop(1, 'rgba(0,0,0,0)');
      bc.fillStyle = bgr; bc.fillRect(0, 0, 64, 64);
      this._blobMat = new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(bcv), transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2});
      this._blobGeo = new THREE.PlaneGeometry(1.7, 1.7);
    }
    const blob = new THREE.Mesh(this._blobGeo, this._blobMat);
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.14; blob.renderOrder = 1; blob.userData.noMerge = true;
    g.add(blob);
    const skin = opts.skin || 0xffcc99;
    const outfit = opts.outfit || 0xffffff;
    const gender = opts.gender || 'male';
    const hat = opts.hat || 'peci_hitam';
    const acc = opts.acc || 'none';
    const isSarung = opts.isSarung || false;
    const kaos = !!opts.kaos;
    const sarungColor = opts.sarungColor !== undefined ? opts.sarungColor : 0x1e8449;
    const isF = gender === 'female';
    const age = opts.age || 'remaja';
    const ageLv = ({remaja:0, muda:1, dewasa:2, tua:3, tua_putih:3})[age] || 0;
    const whiteHair = age === 'tua_putih' && !isF;

    const M = (c, d) => this._cmat(c, d);
    const B = (c, o) => this._cbasic(c, o);
    const G = (k, f) => this._cgeo(k, f);
    const sh = (c, f) => new THREE.Color(c).multiplyScalar(f).getHex();
    const lt = (c, f) => new THREE.Color(c).lerp(new THREE.Color(0xffffff), f).getHex();
    const mesh = (geo, mat, x, y, z, parent, shadow) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      if (shadow) m.castShadow = true;
      if (parent) parent.add(m);
      return m;
    };

    const bodyColor = isSarung ? (opts.topColor !== undefined ? opts.topColor : 0xfafafa) : outfit;
    const trimColor = sh(bodyColor, 0.8);
    const lightColor = lt(bodyColor, 0.5);
    const pantsColor = isSarung ? sarungColor : 0x2c3e50;
    const skinShade = sh(skin, 0.9);
    const GOLD = 0xe8b923;

    /* ---------- KAKI ---------- */
    const makeLeg = (sx) => {
      const L = new THREE.Group();
      L.position.set(sx, 1.4, 0);
      mesh(G('thigh', () => new THREE.CylinderGeometry(0.118, 0.102, 0.56, 14)), M(pantsColor), 0, -0.28, 0, L, true);
      mesh(G('knee', () => new THREE.SphereGeometry(0.102, 12, 10)), M(pantsColor), 0, -0.56, 0, L);
      // kaos kaki panjang + list hijau
      mesh(G('calf', () => new THREE.CylinderGeometry(0.088, 0.068, 0.56, 12)), M(0xf6f6f6), 0, -0.86, 0, L, true);
      mesh(G('sockband', () => new THREE.CylinderGeometry(0.091, 0.091, 0.04, 12)), M(0x1e9e6a), 0, -0.68, 0, L);
      // sepatu
      const shoe = mesh(G('sph10', () => new THREE.SphereGeometry(1, 14, 10)), M(0x24242b), 0, -1.2, 0.05, L, true);
      shoe.scale.set(0.118, 0.088, 0.21);
      const toe = mesh(G('sph10', () => new THREE.SphereGeometry(1, 14, 10)), M(0x34343d), 0, -1.195, 0.19, L);
      toe.scale.set(0.105, 0.072, 0.1);
      mesh(G('sole', () => new THREE.BoxGeometry(0.21, 0.04, 0.4)), M(0xf2f2f2), 0, -1.275, 0.07, L);
      return L;
    };
    const legGroupL = makeLeg(-0.14); g.add(legGroupL); g.userData.legL = legGroupL;
    const legGroupR = makeLeg(0.14);  g.add(legGroupR); g.userData.legR = legGroupR;

    /* ---------- SARUNG ---------- */
    if (isSarung) {
      mesh(G('sarung', () => new THREE.CylinderGeometry(0.32, 0.4, 1.5, 18, 1, false)), M(sarungColor), 0, 0.75, 0, g, true);
      mesh(G('sarungband', () => new THREE.CylinderGeometry(0.345, 0.345, 0.13, 18)), M(sh(sarungColor, 0.8)), 0, 1.4, 0, g);
      mesh(G('sarungtrim', () => new THREE.TorusGeometry(0.4, 0.022, 6, 22)), M(GOLD), 0, 0.5, 0, g).rotation.x = Math.PI / 2;
      mesh(G('sarungtrim2', () => new THREE.TorusGeometry(0.385, 0.018, 6, 22)), M(lt(sarungColor, 0.55)), 0, 0.3, 0, g).rotation.x = Math.PI / 2;
    }

    /* ---------- BADAN (group, y = 1.85 agar animasi lama tetap jalan) ---------- */
    const bodyGrp = new THREE.Group();
    bodyGrp.position.y = 1.85;
    const torso = mesh(G('torso', () => new THREE.CylinderGeometry(0.28, 0.32, 0.85, 16)), M(bodyColor), 0, 0, 0, bodyGrp, true);
    torso.scale.z = 0.86;
    // kerah
    const collar = mesh(G('collar', () => new THREE.CylinderGeometry(0.235, 0.262, 0.09, 16)), M(kaos ? trimColor : lightColor), 0, 0.43, 0, bodyGrp);
    collar.scale.z = 0.9;
    const lapL = mesh(G('lap', () => new THREE.BoxGeometry(0.13, 0.2, 0.025)), M(kaos ? bodyColor : lightColor), -0.075, 0.33, 0.255, bodyGrp);
    lapL.rotation.z = 0.55;
    const lapR = mesh(G('lap', () => new THREE.BoxGeometry(0.13, 0.2, 0.025)), M(kaos ? bodyColor : lightColor), 0.075, 0.33, 0.255, bodyGrp);
    lapR.rotation.z = -0.55;
    // belahan + kancing emas
    mesh(G('placket', () => new THREE.BoxGeometry(0.04, 0.66, 0.02)), M(kaos ? bodyColor : trimColor), 0, -0.02, 0.262, bodyGrp);
    [0.2, 0.06, -0.08, -0.22].forEach(y => {
      mesh(G('btn', () => new THREE.SphereGeometry(0.021, 8, 6)), M(kaos ? bodyColor : GOLD), 0, y, 0.275, bodyGrp);
    });
    if (!isF) {
      // saku dada + emblem sekolah
      mesh(G('pocket', () => new THREE.BoxGeometry(0.13, 0.11, 0.02)), M(kaos ? bodyColor : trimColor), -0.12, 0.12, 0.25, bodyGrp);
      mesh(G('emblem', () => new THREE.CylinderGeometry(0.03, 0.03, 0.02, 10)), M(kaos ? bodyColor : GOLD), 0.12, 0.14, 0.262, bodyGrp).rotation.x = Math.PI / 2;
      if (!isSarung) {
        // ikat pinggang + gesper
        const belt = mesh(G('belt', () => new THREE.CylinderGeometry(0.325, 0.332, 0.085, 16)), M(0x3a2616), 0, -0.36, 0, bodyGrp);
        belt.scale.z = 0.86;
        mesh(G('buckle', () => new THREE.BoxGeometry(0.1, 0.07, 0.03)), M(GOLD), 0, -0.36, 0.29, bodyGrp);
      }
    } else {
      // pita pinggang gamis
      const sash = mesh(G('sash', () => new THREE.CylinderGeometry(0.3, 0.31, 0.08, 16)), M(lightColor), 0, -0.3, 0, bodyGrp);
      sash.scale.z = 0.86;
      const bowL = mesh(G('sph10', () => new THREE.SphereGeometry(1, 12, 8)), M(lightColor), -0.07, -0.3, 0.285, bodyGrp);
      bowL.scale.set(0.07, 0.045, 0.035); bowL.rotation.z = 0.5;
      const bowR = mesh(G('sph10', () => new THREE.SphereGeometry(1, 12, 8)), M(lightColor), 0.07, -0.3, 0.285, bodyGrp);
      bowR.scale.set(0.07, 0.045, 0.035); bowR.rotation.z = -0.5;
      mesh(G('btn', () => new THREE.SphereGeometry(0.021, 8, 6)), M(GOLD), 0, -0.3, 0.3, bodyGrp);
    }
    if (bodyColor === 0x7b4a2a) {
      [-1, 1].forEach(sx => {
        const ep = mesh(G('epl', () => new THREE.BoxGeometry(0.22, 0.045, 0.3)), M(GOLD), sx * 0.3, 0.43, 0, bodyGrp);
        ep.rotation.z = -sx * 0.3;
        const ep2 = mesh(G('epl2', () => new THREE.BoxGeometry(0.2, 0.05, 0.08)), M(0x4e2d17), sx * 0.3, 0.435, 0, bodyGrp);
        ep2.rotation.z = -sx * 0.3;
      });
    }
    g.add(bodyGrp); g.userData.body = bodyGrp;

    if (isF) {
      const dress = mesh(G('dress', () => new THREE.CylinderGeometry(0.31, 0.56, 1.42, 20)), M(bodyColor), 0, 1.1, 0, g, true);
      dress.scale.z = 0.92;
      const hem = mesh(G('hem', () => new THREE.TorusGeometry(0.555, 0.03, 6, 26)), M(trimColor), 0, 0.42, 0, g);
      hem.rotation.x = Math.PI / 2; hem.scale.y = 0.92;
      const hem2 = mesh(G('hem2', () => new THREE.TorusGeometry(0.5, 0.018, 6, 26)), M(lightColor), 0, 0.62, 0, g);
      hem2.rotation.x = Math.PI / 2; hem2.scale.y = 0.92;
    }

    /* ---------- LENGAN ---------- */
    const makeArm = (sx) => {
      const A = new THREE.Group();
      A.position.set(sx, 2.15, 0);
      mesh(G('shoulder', () => new THREE.SphereGeometry(0.108, 12, 10)), M(bodyColor), 0, -0.01, 0, A, true);
      mesh(G('uarm', () => new THREE.CylinderGeometry(0.1, 0.09, 0.42, 12)), M(bodyColor), 0, -0.2, 0, A, true);
      mesh(G('elbow', () => new THREE.SphereGeometry(0.086, 10, 8)), M(kaos ? skin : bodyColor), 0, -0.41, 0, A);
      mesh(G('larm', () => new THREE.CylinderGeometry(0.088, 0.078, 0.38, 12)), M(kaos ? skin : bodyColor), 0, -0.6, 0, A, true);
      mesh(G('cuff', () => new THREE.CylinderGeometry(0.086, 0.086, 0.07, 12)), M(kaos ? skin : lightColor), 0, -0.77, 0, A);
      // tangan: telapak + jari + jempol
      const palm = mesh(G('sph10', () => new THREE.SphereGeometry(1, 12, 10)), M(skin), 0, -0.86, 0, A, true);
      palm.scale.set(0.082, 0.085, 0.068);
      const fing = mesh(G('sph10', () => new THREE.SphereGeometry(1, 12, 10)), M(skin), 0, -0.94, 0.012, A);
      fing.scale.set(0.074, 0.05, 0.056);
      return A;
    };
    const armGroupL = makeArm(-0.38); g.add(armGroupL); g.userData.armL = armGroupL;
    const armGroupR = makeArm(0.38);  g.add(armGroupR); g.userData.armR = armGroupR;

    /* ---------- LEHER + KEPALA ---------- */
    const headStart = g.children.length;
    mesh(G('neck', () => new THREE.CylinderGeometry(0.115, 0.13, 0.22, 12)), M(skinShade), 0, 2.38, 0, g);
    const head = mesh(G('head', () => new THREE.SphereGeometry(0.38, 24, 18)), M(skin), 0, 2.65, 0, g, true);
    head.scale.set(1, 1.15, 0.95);
    g.userData.head = head;
    // garis tepi gaya kartun
    const outline = mesh(G('headOutline', () => new THREE.SphereGeometry(0.396, 20, 14)), B(0x1a120c, {back: true}), 0, 2.65, 0, g);
    outline.scale.set(1, 1.15, 0.95);
    // telinga
    [-1, 1].forEach(s => {
      const ear = mesh(G('sph10', () => new THREE.SphereGeometry(1, 10, 8)), M(skin), s * 0.372, 2.63, -0.01, g);
      ear.scale.set(0.045, 0.075, 0.06);
    });

    /* ---------- WAJAH ---------- */
    const faceGroup = new THREE.Group();
    faceGroup.position.set(0, 2.67, 0.32); g.add(faceGroup); g.userData.faceGroup = faceGroup;

    const ek = [1, 0.92, 0.84, 0.78][ageLv];
    const browCol = whiteHair ? 0xe5e5e5 : 0x2a170a;
    const irisColor = isF ? 0x7a3a9e : 0x3d2412;
    [-1, 1].forEach(s => {
      const ew = mesh(G('sph10', () => new THREE.SphereGeometry(1, 14, 10)), B(0xffffff), s * 0.125, 0, 0.05, faceGroup);
      ew.scale.set(0.078 * ek, 0.092 * ek, 0.03);
      const ir = mesh(G('sph10', () => new THREE.SphereGeometry(1, 14, 10)), B(irisColor), s * 0.125, -0.008, 0.066, faceGroup);
      ir.scale.set(0.056 * ek, 0.07 * ek, 0.025);
      const pu = mesh(G('sph10', () => new THREE.SphereGeometry(1, 10, 8)), B(0x050505), s * 0.125, -0.012, 0.078, faceGroup);
      pu.scale.set(0.03 * ek, 0.042 * ek, 0.02);
      const h1 = mesh(G('sph10', () => new THREE.SphereGeometry(1, 8, 6)), B(0xffffff), s * 0.125 - 0.02, 0.026, 0.088, faceGroup);
      h1.scale.set(0.02 * ek, 0.022 * ek, 0.012);
      // garis kelopak atas
      if (isF) {
        const lash = mesh(G('lash', () => new THREE.BoxGeometry(0.05, 0.012, 0.012)), B(0x111111), s * 0.19, 0.066, 0.072, faceGroup);
        lash.rotation.z = s * 0.45;
      }
      // alis
      const brow = mesh(G('brow', () => new THREE.BoxGeometry(0.095, 0.017, 0.016)), B(browCol), s * 0.125, 0.125, 0.068, faceGroup);
      brow.rotation.z = s * 0.1; brow.scale.y = 1 + ageLv * 0.3;
      // pipi merona
      if (ageLv < 3) {
        const bl = mesh(G('blush', () => new THREE.CircleGeometry(0.052, 14)), B(0xff7f93, {opacity: [0.45, 0.25, 0.12][ageLv]}), s * 0.2, -0.05, 0.085, faceGroup);
        bl.scale.y = 0.7;
      }
    });
    // hidung kecil
    const nose = mesh(G('sph10', () => new THREE.SphereGeometry(1, 8, 6)), B(sh(skin, 0.86)), 0, -0.035, 0.052, faceGroup);
    nose.scale.set(0.018 + ageLv * 0.004, 0.014 + ageLv * 0.004, 0.012 + ageLv * 0.002);
    // senyum
    const mouth = mesh(G('mouth', () => new THREE.TorusGeometry(0.035, 0.008, 6, 14, Math.PI)), B(0xc2475c), 0, -0.075, 0.042, faceGroup);
    mouth.rotation.z = Math.PI;
    g.userData.mouth = mouth;

    /* ---------- USIA: kerutan, kumis, jenggot ---------- */
    const lineMat = B(sh(skin, 0.6));
    const ln = (x, y, w, h, rz) => {
      const dy = y + 0.02;
      const zs = 0.361 * Math.sqrt(Math.max(0.05, 1 - (x / 0.38) * (x / 0.38) - (dy / 0.437) * (dy / 0.437)));
      const m = mesh(G('ln_' + w + '_' + h, () => new THREE.BoxGeometry(w, h, 0.01)), lineMat, x, y, zs - 0.32 + 0.012, faceGroup);
      if (rz) m.rotation.z = rz;
      return m;
    };
    if (ageLv >= 2) {
      [-1, 1].forEach(sx => { ln(sx * 0.085, -0.045, 0.012, 0.075, sx * 0.35); ln(sx * 0.125, -0.068, 0.07, 0.01, 0); });
    }
    if (ageLv >= 3) {
      ln(0, 0.165, 0.2, 0.01, 0);
      [-1, 1].forEach(sx => { ln(sx * 0.19, 0.01, 0.05, 0.01, sx * 0.5); ln(sx * 0.19, -0.02, 0.05, 0.01, -sx * 0.5); });
    }
    const facialCol = whiteHair ? 0xe6e6e6 : 0x1a120c;
    if (!isF && ageLv >= 1) {
      const jaw = mesh(G('sph10', () => new THREE.SphereGeometry(1, 14, 10)), M(skin), 0, 2.34, 0.12, g);
      jaw.scale.set(0.14 + ageLv * 0.03, 0.1, 0.15);
    }
    if (!isF && ageLv >= 2) {
      const thick = ageLv >= 3 ? 1.0 : 0.65;
      [-1, 1].forEach(sx => {
        const mu = mesh(G('mus', () => new THREE.BoxGeometry(0.075, 0.026, 0.03)), B(facialCol), sx * 0.034, -0.052, 0.035, faceGroup);
        mu.rotation.z = -sx * 0.28; mu.scale.set(thick + 0.2, thick + 0.2, 1);
      });
    }
    if (!isF && ageLv >= 3) {
      const fm = M(facialCol);
      const chin = mesh(G('sph10', () => new THREE.SphereGeometry(1, 14, 10)), fm, 0, 2.37, 0.2, g);
      chin.scale.set(0.2, 0.15, 0.15);
      [-1, 1].forEach(sx => {
        const cb = mesh(G('sph10', () => new THREE.SphereGeometry(1, 14, 10)), fm, sx * 0.2, 2.5, 0.19, g);
        cb.scale.set(0.08, 0.17, 0.11);
      });
    }

    /* ---------- RAMBUT ---------- */
    const isKerudung = hat.startsWith('kerudung');
    const hairColor = whiteHair ? 0xd8d8d8 : (isF ? 0x20130d : 0x1b120b);
    const hasTopHat = hat.startsWith('peci') || hat === 'sorban' || hat === 'caping';
    if (!isKerudung) {
      const hm = M(hairColor, true);
      const hairMk = (geo) => {
        const m = new THREE.Mesh(geo, hm);
        m.position.set(0, 2.68, 0); m.scale.set(1, 1.15, 0.95); g.add(m); return m;
      };
      if (!hasTopHat) hairMk(G('hairTop', () => new THREE.SphereGeometry(0.415, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.38)));
      hairMk(G('hairBack', () => new THREE.SphereGeometry(0.415, 20, 14, Math.PI * 0.9, Math.PI * 1.2, 0, Math.PI * 0.62)));
      // poni
      [-0.17, 0, 0.17].forEach((x, i) => {
        const t = mesh(G('sph10', () => new THREE.SphereGeometry(1, 8, 6)), hm, x, 2.865 - Math.abs(x) * 0.15, 0.32, g);
        t.scale.set(0.085, 0.06, 0.06); t.rotation.z = -x * 1.2;
      });
      if (isF && hat === 'none') {
        const back = mesh(G('sph10', () => new THREE.SphereGeometry(1, 14, 10)), hm, 0, 2.3, -0.2, g, true);
        back.scale.set(0.42, 0.72, 0.3);
      }
    }

    this.applyHat(g, hat, gender);
    g.userData.headParts = g.children.slice(headStart);

    /* ---------- TAS ---------- */
    if (acc === 'tas') {
      const bag = mesh(G('bag', () => new THREE.BoxGeometry(0.44, 0.56, 0.24)), M(0x8b5a2b), 0, 1.72, -0.3, g, true);
      mesh(G('bagFlap', () => new THREE.BoxGeometry(0.46, 0.2, 0.26)), M(0x74481f), 0, 1.9, -0.3, g);
      mesh(G('bagPocket', () => new THREE.BoxGeometry(0.3, 0.2, 0.06)), M(0x9c6a35), 0, 1.58, -0.43, g);
      [-1, 1].forEach(s => {
        const strap = mesh(G('strap2', () => new THREE.BoxGeometry(0.06, 0.62, 0.03)), M(0x5a3815), s * 0.17, 2.0, -0.14, g);
        strap.rotation.x = -0.2;
      });
    }
    return g;
  },

  applyHat(g, hat, gender) {
    if (hat === 'none') return;
    const M = (c, d) => this._cmat(c, d);
    const G = (k, f) => this._cgeo(k, f);
    const mesh = (geo, mat, x, y, z) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0); g.add(m); return m;
    };
    const kerudungColors = {
      'kerudung':0xe8a0b8,'kerudung_biru':0x7ec8e3,'kerudung_hijau':0x7ed3a0,
      'kerudung_kuning':0xf5e58a,'kerudung_ungu':0xc48ad6,'kerudung_putih':0xf5f5f5,
      'kerudung_hitam':0x2a2a2a,'kerudung_merah':0xe05252,'kerudung_cream':0xf5e0c8
    };
    if (kerudungColors[hat] !== undefined) {
      const h = kerudungColors[hat];
      const hm = M(h, true);
      const hmDark = M(new THREE.Color(h).multiplyScalar(0.86).getHex(), true);
      // penutup kepala atas (dahi tertutup, wajah tetap terlihat)
      const top = mesh(G('hjTop', () => new THREE.SphereGeometry(0.44, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.3)), hm, 0, 2.67, 0);
      top.scale.set(1.02, 1.12, 1.0);
      // sisi + belakang (ada bukaan oval untuk wajah)
      const shell = mesh(G('hjShell', () => new THREE.SphereGeometry(0.44, 24, 16, Math.PI * 0.72, Math.PI * 1.56, 0, Math.PI * 0.8)), hm, 0, 2.67, 0);
      shell.scale.set(1.02, 1.12, 1.0);
      // jilbab menjuntai ke dada
      const drape = mesh(G('hjDrape', () => new THREE.CylinderGeometry(0.33, 0.47, 0.82, 20, 1, true)), hm, 0, 2.0, -0.02);
      drape.scale.z = 0.86;
      const bib = mesh(G('sph10', () => new THREE.SphereGeometry(1, 16, 12)), hm, 0, 1.98, 0.2);
      bib.scale.set(0.34, 0.38, 0.14);
      // lipatan kain
      [-1, 1].forEach(s => {
        const fold = mesh(G('hjFold', () => new THREE.BoxGeometry(0.035, 0.62, 0.03)), hmDark, s * 0.1, 1.98, 0.335);
        fold.rotation.z = s * -0.08;
      });
      // bros emas
      mesh(G('brooch', () => new THREE.SphereGeometry(0.03, 8, 6)), M(0xe8b923), 0.14, 2.2, 0.33);
    } else if (hat.startsWith('peci')) {
      const c = hat==='peci_putih'?0xffffff:hat==='peci_hitam'?0x0d0d0d:0x8b7355;
      const cm = M(c);
      mesh(G('peci', () => new THREE.CylinderGeometry(0.33, 0.385, 0.34, 24)), cm, 0, 3.05, 0).castShadow = true;
      mesh(G('peciTop', () => new THREE.CylinderGeometry(0.30, 0.33, 0.03, 24)), cm, 0, 3.225, 0);
    } else if (hat === 'sorban') {
      const sm = M(0xffffff);
      for (let i = 0; i < 3; i++) {
        const ring = mesh(G('sorbanR' + i, () => new THREE.TorusGeometry(0.36 - i * 0.02, 0.08, 10, 24)), sm, 0, 2.93 + i * 0.09, 0);
        ring.rotation.x = Math.PI / 2;
      }
      const base = mesh(G('sorbanB', () => new THREE.TorusGeometry(0.385, 0.06, 10, 24)), sm, 0, 2.85, 0);
      base.rotation.x = Math.PI / 2;
      const knot = mesh(G('sph10', () => new THREE.SphereGeometry(1, 10, 8)), sm, 0.3, 2.92, 0.12);
      knot.scale.set(0.1, 0.09, 0.09);
      const tail = mesh(G('sorbanT', () => new THREE.BoxGeometry(0.13, 0.5, 0.04)), sm, 0.33, 2.62, 0.08);
      tail.rotation.z = -0.1;
    } else if (hat === 'caping') {
      // caping petani (anyaman bambu)
      const straw = M(0xd9b45f, true), strawD = M(0xa8823a, true);
      const cone = mesh(G('capingCone', () => new THREE.ConeGeometry(0.78, 0.36, 22, 1, true)), straw, 0, 3.04, 0);
      cone.castShadow = true;
      const rim = mesh(G('capingRim', () => new THREE.TorusGeometry(0.77, 0.022, 6, 28)), strawD, 0, 2.86, 0);
      rim.rotation.x = Math.PI / 2;
      const rim2 = mesh(G('capingRim2', () => new THREE.TorusGeometry(0.5, 0.014, 6, 24)), strawD, 0, 2.95, 0);
      rim2.rotation.x = Math.PI / 2;
      mesh(G('capingTip', () => new THREE.SphereGeometry(0.05, 8, 6)), strawD, 0, 3.24, 0);
      [-1, 1].forEach(sd => {
        const st = mesh(G('capingStrap', () => new THREE.BoxGeometry(0.014, 0.3, 0.014)), M(0x5a3a1a), sd * 0.34, 2.68, 0.16);
        st.rotation.z = sd * -0.12;
      });
    }
  },

  animateWalk(character, walkPhase, isRunning) {
    const swing = Math.sin(walkPhase) * (isRunning ? 0.7 : 0.45);
    if (character.userData.legL) character.userData.legL.rotation.x = swing;
    if (character.userData.legR) character.userData.legR.rotation.x = -swing;
    if (character.userData.armL) character.userData.armL.rotation.x = -swing * 0.7;
    if (character.userData.armR) character.userData.armR.rotation.x = swing * 0.7;
    if (character.userData.body) character.userData.body.position.y = 1.85 + Math.abs(Math.sin(walkPhase)) * 0.04;
  },

  animateSit(character) {
    if (character.userData.legL) character.userData.legL.rotation.x = -Math.PI/2;
    if (character.userData.legR) character.userData.legR.rotation.x = -Math.PI/2;
    if (character.userData.body) character.userData.body.position.y = 1.4;
  },

  /* ===== KENDARAAN MODERN (mobil & bis) ===== */
  _vMat(c, shin, em) {
    this._vmc = this._vmc || {};
    const k = c + '_' + (shin || 0) + '_' + (em || 0);
    if (!this._vmc[k]) this._vmc[k] = shin
      ? new THREE.MeshPhongMaterial({color:c, shininess:shin, specular:0x666666})
      : new THREE.MeshLambertMaterial({color:c});
    return this._vmc[k];
  },
  _vBox(g, w, h, d, x, y, z, color, shin, rx, ry, rz) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this._vMat(color, shin));
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
    g.add(m); return m;
  },
  _vGlow(g, w, h, d, x, y, z, color, op) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({color, transparent: op !== undefined && op < 1, opacity: op === undefined ? 1 : op}));
    m.position.set(x, y, z); g.add(m); return m;
  },
  _vGlass(g, w, h, d, x, y, z, rx, ry, rz) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshPhongMaterial({color:0x14283a, shininess:120, specular:0x9fd6ff, transparent:true, opacity:0.9}));
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
    g.add(m); return m;
  },
  _vWheel(g, x, y, z, r, w, wheels) {
    const piv = new THREE.Group();
    piv.position.set(x, y, z);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 20), this._vMat(0x14171b));
    tire.rotation.x = Math.PI / 2; piv.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.64, r * 0.64, w + 0.03, 16), this._vMat(0xdfe6ea, 90));
    rim.rotation.x = Math.PI / 2; piv.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, w + 0.06, 8), this._vMat(0x37474f));
    hub.rotation.x = Math.PI / 2; piv.add(hub);
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(r * 0.1, r * 1.1, w + 0.05), this._vMat(0x37474f));
      sp.rotation.z = i * Math.PI * 2 / 5; piv.add(sp);
    }
    g.add(piv); wheels.push(piv); return piv;
  },
  _vText(w, h, text, bg, fg, size) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.max(32, Math.round(512 * h / w));
    const c = cv.getContext('2d');
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height); }
    c.fillStyle = fg || '#fff'; c.font = 'bold ' + (size || 48) + 'px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, cv.width / 2, cv.height / 2 + 2);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv), transparent:true}));
    return m;
  },
  _buildModernCar() {
    const g = new THREE.Group(), wheels = [];
    const PAINT = 0xffb300, DARK = 0x15181d, TRIM = 0x2b3036;
    const B = (...a) => this._vBox(g, ...a);
    // bodi bawah + kap + bagasi (siluet SUV coupe)
    B(4.5, 0.5, 1.9, 0, 0.62, 0, PAINT, 90);
    B(1.5, 0.2, 1.82, 1.4, 0.93, 0, PAINT, 90, 0, 0, -0.1);
    B(1.1, 0.2, 1.82, -1.7, 0.95, 0, PAINT, 90, 0, 0, 0.08);
    B(4.2, 0.1, 1.94, 0, 0.84, 0, 0xffd54f, 90);
    // kabin kaca gelap + atap hitam melengkung
    B(2.0, 0.5, 1.64, -0.2, 1.2, 0, TRIM, 60);
    B(1.75, 0.07, 1.6, -0.25, 1.5, 0, DARK, 80);
    this._vGlass(g, 0.06, 0.52, 1.5, 0.84, 1.2, 0, 0, 0, -0.75);
    this._vGlass(g, 0.06, 0.5, 1.5, -1.27, 1.2, 0, 0, 0, 0.72);
    [1, -1].forEach(sd => {
      this._vGlass(g, 1.45, 0.34, 0.05, -0.2, 1.22, sd * 0.83);
      B(0.07, 0.42, 0.06, -0.2, 1.22, sd * 0.84, DARK);
      B(1.9, 0.06, 0.06, -0.2, 1.0, sd * 0.84, 0xcfd8dc, 120);
      // spion
      B(0.16, 0.1, 0.2, 0.7, 1.0, sd * 1.0, DARK);
      // side skirt + garis aksen
      B(2.6, 0.08, 0.05, 0, 0.36, sd * 0.97, DARK);
      B(3.4, 0.04, 0.03, 0, 0.7, sd * 0.96, 0xffffff);
      // lengkung roda
      [1.4, -1.4].forEach(wx => B(0.9, 0.4, 0.06, wx, 0.5, sd * 0.93, DARK));
      this._vWheel(g, 1.4, 0.34, sd * 0.88, 0.34, 0.22, wheels);
      this._vWheel(g, -1.4, 0.34, sd * 0.88, 0.34, 0.22, wheels);
    });
    // bemper + grille + lampu
    B(0.18, 0.3, 1.96, 2.22, 0.42, 0, TRIM, 40);
    B(0.06, 0.18, 1.0, 2.26, 0.65, 0, DARK);
    B(0.18, 0.3, 1.96, -2.22, 0.42, 0, TRIM, 40);
    [1, -1].forEach(sd => {
      this._vGlow(g, 0.07, 0.1, 0.42, 2.27, 0.78, sd * 0.66, 0xfffbe0);
      this._vGlow(g, 0.07, 0.03, 0.42, 2.27, 0.7, sd * 0.66, 0x7ee8ff);
    });
    this._vGlow(g, 0.05, 0.12, 1.55, -2.26, 0.82, 0, 0xff2d2d);
    this._vGlow(g, 0.05, 0.04, 0.5, -2.28, 0.46, 0.7, 0xffffff, 0.8);
    // spoiler
    B(0.34, 0.05, 1.7, -2.0, 1.28, 0, DARK, 60);
    [1, -1].forEach(sd => B(0.06, 0.18, 0.06, -1.95, 1.18, sd * 0.7, DARK));
    // pelat nomor
    const plate = this._vText(0.5, 0.16, 'SM 2026', '#ffffff', '#111', 40);
    plate.position.set(-2.32, 0.42, 0); plate.rotation.y = -Math.PI / 2; g.add(plate);
    g.traverse(o => { if (o.isMesh && !o.userData.noMerge) o.castShadow = true; });
    return {group: g, wheels};
  },
  _buildModernBus() {
    const g = new THREE.Group(), wheels = [];
    const WHITE = 0xf4f7fa, TEAL = 0x0f766e, DARK = 0x1c242b;
    const B = (...a) => this._vBox(g, ...a);
    // bodi utama putih + rok gelap
    B(9.2, 1.5, 3.2, 0, 1.35, 0, WHITE, 70);
    B(9.0, 0.3, 3.1, 0, 0.62, 0, DARK);
    // jalur hijau-teal + emas
    B(9.24, 0.32, 3.24, 0, 1.5, 0, TEAL, 60);
    B(9.26, 0.05, 3.26, 0, 1.72, 0, 0xfacc15, 60);
    // pita kaca panoramik
    B(9.0, 1.25, 3.1, 0, 2.55, 0, DARK, 50);
    const glassMat = new THREE.MeshPhongMaterial({color:0x2a4a66, shininess:130, specular:0xbfe6ff, transparent:true, opacity:0.92});
    [1, -1].forEach(sd => {
      [-3.6, -2.2, -0.8, 1.7, 3.1].forEach(gx => {
        const w = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.95, 0.06), glassMat);
        w.position.set(gx, 2.55, sd * 1.57); g.add(w);
        B(0.1, 1.2, 0.08, gx + 0.7, 2.55, sd * 1.57, WHITE, 70);
      });
      // roda + lengkung
      [3.0, -3.0].forEach(wx => {
        B(1.5, 0.9, 0.1, wx, 0.72, sd * 1.54, DARK);
        this._vWheel(g, wx, 0.55, sd * 1.5, 0.55, 0.34, wheels);
      });
      // spion besar
      B(0.12, 0.5, 0.1, 4.35, 2.4, sd * 1.82, DARK);
      B(0.1, 0.4, 0.26, 4.35, 2.4, sd * 1.95, 0x37474f);
      // lampu depan + belakang
      this._vGlow(g, 0.1, 0.22, 0.6, 4.62, 1.0, sd * 1.15, 0xfffbe0);
      this._vGlow(g, 0.1, 0.06, 0.6, 4.62, 0.82, sd * 1.15, 0x7ee8ff);
      this._vGlow(g, 0.08, 0.5, 0.2, -4.62, 1.2, sd * 1.4, 0xff2d2d);
    });
    // kaca depan besar + belakang
    const ws = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 2.9), glassMat); ws.position.set(4.6, 2.55, 0); ws.rotation.z = -0.12; g.add(ws);
    const rw = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 2.6), glassMat); rw.position.set(-4.6, 2.6, 0); g.add(rw);
    // bemper depan/belakang
    B(0.3, 0.45, 3.2, 4.65, 0.55, 0, 0x2b3640, 40);
    B(0.3, 0.45, 3.2, -4.65, 0.55, 0, 0x2b3640, 40);
    // grille
    B(0.06, 0.4, 1.4, 4.64, 1.15, 0, DARK);
    // atap + AC + sirip
    B(8.9, 0.22, 3.0, 0, 3.28, 0, WHITE, 70);
    B(8.6, 0.12, 3.2, 0, 3.15, 0, TEAL);
    B(2.6, 0.3, 1.6, -1.6, 3.5, 0, 0xcfd8dc, 40);
    B(1.4, 0.14, 1.2, 2.2, 3.43, 0, 0xcfd8dc, 40);
    for (let i = 0; i < 4; i++) B(0.06, 0.12, 1.4, -2.5 + i * 0.5, 3.68, 0, 0x90a4ae);
    // papan tujuan LED depan
    const dest = this._vText(2.6, 0.5, 'SEKOLAH AL HIJRAH', '#0b1b12', '#fbbf24', 52);
    dest.position.set(4.66, 3.0, 0); dest.rotation.y = Math.PI / 2; g.add(dest);
    // tulisan samping
    [1, -1].forEach(sd => {
      const t = this._vText(4.2, 0.55, '🚌 SEKOLAH AL HIJRAH', null, '#ffffff', 56);
      t.position.set(-2.3, 1.5, sd * 1.63); t.rotation.y = sd > 0 ? 0 : Math.PI; g.add(t);
    });
    // pintu: bingkai gelap di badan, daun pintu berengsel (dibuka saat turun)
    B(0.98, 1.95, 0.05, 0.43, 1.45, 1.61, DARK);
    const doorPivot = new THREE.Group();
    doorPivot.position.set(0, 1.45, 1.66);
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.75, 0.08), this._vMat(0xdfe8ee, 60));
    doorPanel.position.x = 0.41; doorPanel.castShadow = true; doorPivot.add(doorPanel);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.0, 0.1), glassMat);
    doorGlass.position.set(0.41, 0.2, 0); doorPivot.add(doorGlass);
    g.add(doorPivot);
    g.traverse(o => { if (o.isMesh && !o.userData.noMerge) o.castShadow = true; });
    return {group: g, wheels, doorPivot};
  },

  async playIntroAnimation() {
    const s = this.state;
    if (!s.scene) return;
    // Server public: yang datang hanya BIS (lihat playMabarIntro), bukan mobil biasa.
    if (s._publicJoinBusy || s.publicServerMode) return;
    s.introActive = true;
    document.getElementById('introOverlay').classList.add('active');
    document.getElementById('introCaption').textContent = '🚐 Angkot biru datang...';

    const _car = this._buildModernCar(); const carGroup = _car.group; const wheels = _car.wheels;
    carGroup.position.set(-18, 0, 12); s.scene.add(carGroup);

    if (s.playerObj) { s.playerObj.visible = false; s.playerObj.position.set(-15, 0, 12); }
    s._savedCamPos = s.camera.position.clone();
    s.camera.position.set(0, 5, 18); s.camera.lookAt(0, 1.5, 12);

    const se = document.getElementById('subtitleOverlay');
    se.classList.add('active');
    se.innerHTML = `<span style="color:#7cf0b0;font-weight:bold">${s.nickname}:</span> Bismillah, sampai di sekolah...`;

    {
      const nm = `<span style="color:#7cf0b0;font-weight:bold">${this.escapeHtml(s.nickname)}:</span> `;
      await this._roadTrip({veh: carGroup, wheels, from: -80, to: -18, z: 12, speed: 9, wheelR: 0.45,
        cam: [[0, [9, 2.2, 11], [0, 1.4, 0]], [0.3, [3, 1.9, 9.5], [0, 1.4, 0]], [0.55, [13, 2.4, 5], [-2, 1.4, 0]], [0.8, [-9, 3.8, 6], [12, 1.8, 0]], [1, [10, 5, 6], [0, 1.5, 0]]],
        caps: [[0, nm + 'Bismillah, berangkat ke Sekolah Al Hijrah...', '🚐 Naik angkot menuju Sekolah Al Hijrah...'], [3.2, nm + 'Itu rambunya — Sekolah Al Hijrah sudah dekat!'], [5.8, nm + 'Bismillah, sampai di sekolah...', '🏫 Hampir sampai...']]});
    }
    const startTime = performance.now();
    const driveDuration = 2500;
    await new Promise(resolve => {
      const driveIn = () => {
        const elapsed = performance.now() - startTime;
        const p = Math.min(elapsed / driveDuration, 1);
        const ease = 1 - Math.pow(1 - p, 2);
        carGroup.position.x = -18 + ease * 15;
        wheels.forEach(w => { w.rotation.z -= 0.15; });
        s.camera.position.x = Math.max(-8, carGroup.position.x + 8);
        s.camera.lookAt(carGroup.position.x, 1.5, 12);
        if (p < 1) requestAnimationFrame(driveIn); else resolve();
      };
      requestAnimationFrame(driveIn);
    });

    document.getElementById('introCaption').textContent = '🚪 Karakter turun...';
    if (s.playerObj) {
      s.playerObj.visible = true;
      s.playerObj.position.set(-3, 0, 14.2);
      s.playerObj.rotation.y = Math.PI;
    }
    await new Promise(r => setTimeout(r, 400));
    document.getElementById('introCaption').textContent = '🚶 Berjalan ke gerbang...';

    const walkStart = performance.now();
    const walkDuration = 2500;
    const startX = -3, startZ = 14.2;
    const targetX = 0, targetZ = 12;
    await new Promise(resolve => {
      const walk = () => {
        const elapsed = performance.now() - walkStart;
        const p = Math.min(elapsed / walkDuration, 1);
        if (s.playerObj) {
          s.playerObj.position.x = startX + (targetX - startX) * p;
          s.playerObj.position.z = startZ + (targetZ - startZ) * p;
          s.playerObj.rotation.y = Math.atan2(targetX - startX, targetZ - startZ);
          s.walkPhase = (s.walkPhase || 0) + 0.25;
          this.animateWalk(s.playerObj, s.walkPhase, false);
        }
        if (p < 1) requestAnimationFrame(walk); else resolve();
      };
      requestAnimationFrame(walk);
    });

    const driveOutStart = performance.now();
    const driveOutDuration = 1500;
    await new Promise(resolve => {
      const driveOut = () => {
        const elapsed = performance.now() - driveOutStart;
        const p = Math.min(elapsed / driveOutDuration, 1);
        carGroup.position.x = -3 - p * 20;
        wheels.forEach(w => { w.rotation.z += 0.15; });
        if (p < 1) requestAnimationFrame(driveOut); else resolve();
      };
      requestAnimationFrame(driveOut);
    });

    s.scene.remove(carGroup);
    s.introActive = false;
    s.walkPhase = 0;
    if (s.playerObj && s.playerObj.userData.legL) {
      s.playerObj.userData.legL.rotation.x = 0;
      s.playerObj.userData.legR.rotation.x = 0;
      s.playerObj.userData.armL.rotation.x = 0;
      s.playerObj.userData.armR.rotation.x = 0;
    }
    if (s._savedCamPos) s.camera.position.copy(s._savedCamPos);
    se.classList.remove('active');
    document.getElementById('introOverlay').classList.remove('active');
    this.showToast('🏫 Selamat datang!');
  },

  async playMabarIntro() {
    const s = this.state;
    if (!s.scene || !s.playerObj) return;
    s.introActive = true;
    const savedPos = s.playerObj.position.clone();
    const savedRot = s.playerObj.rotation.y;
    const savedCam = s.camera.position.clone();
    s.playerObj.position.set(-40, 0, 14);
    s.playerObj.rotation.y = Math.PI;
    s.playerObj.visible = true;
    s.camera.position.set(-32, 6, 24);
    s.camera.lookAt(0, 2, 14);

    const _bus = this._buildModernBus(); const busGroup = _bus.group, busDoorPivot = _bus.doorPivot, wheels = _bus.wheels;
    busGroup.position.set(-40, 0, 14);
    s.scene.add(busGroup);

    const se = document.getElementById('subtitleOverlay');
    se.classList.add('active');
    se.style.background = 'rgba(0,0,0,.85)';
    se.style.color = '#fff';
    se.style.padding = '12px 22px';
    se.style.borderRadius = '12px';
    se.style.fontSize = '20px';
    se.style.textShadow = 'none';
    se.style.border = '2px solid #ffd700';
    se.innerHTML = s.publicServerMode ? `<span style="color:#7cf0b0;font-weight:bold">${this.escapeHtml(s.nickname)}:</span> Assalamualaikum, Aku Datang..` : `<span style="color:#7cf0b0;font-weight:bold">${this.escapeHtml(s.nickname)}:</span> SABAR ${this.escapeHtml(s.nickname)}, BENTAR LAGI SAMPAI`;

    const busAudio = document.getElementById('busEngineAudio');
    const doorAudio = document.getElementById('doorSoundAudio');
    const playDoorSound = () => {
      if (!doorAudio) return;
      try { doorAudio.pause(); doorAudio.currentTime = 0; const p = doorAudio.play(); if (p && p.catch) p.catch(() => {}); } catch (_) {}
    };
    const playBusSound = () => {
      if (!busAudio) return;
      try { busAudio.currentTime = 0; const p = busAudio.play(); if (p && p.catch) p.catch(() => {}); } catch (_) {}
    };
    const stopBusSound = () => {
      if (!busAudio) return;
      try { busAudio.pause(); busAudio.currentTime = 0; } catch (_) {}
    };
    playBusSound();
    {
      const nk = this.escapeHtml(s.nickname), nm = `<span style="color:#7cf0b0;font-weight:bold">${nk}:</span> `;
      await this._roadTrip({veh: busGroup, wheels, from: -88, to: -40, z: 14, speed: 6.6, wheelR: 0.55,
        cam: [[0, [9, 2.3, 12.5], [0, 1.7, 0]], [0.3, [3, 2.0, 11], [0, 1.8, 0]], [0.55, [13, 2.6, 5.5], [-2, 1.8, 0]], [0.8, [-10, 4.2, 6.5], [12, 2, 0]], [1, [8, 6, 10], [40, 2, 0]]],
        caps: [[0, nm + '🚐 Bismillah, naik angkot menuju Sekolah Al Hijrah...'], [3.0, nm + 'Lihat rambu itu — Sekolah Al Hijrah sudah dekat!'], [5.4, nm + 'Sebentar lagi sampai...']]});
    }
    const driveStart = performance.now();
    const dialogueTimer = setTimeout(() => {
      if (s.publicServerMode) {
        se.innerHTML = `<span style="color:#7cf0b0;font-weight:bold">${this.escapeHtml(s.nickname)}:</span> Assalamualaikum, Aku Datang..`;
      } else {
        se.innerHTML = `<span style="color:#7cf0b0;font-weight:bold">PLAYER 1 → PLAYER 2:</span> SABAR, SEBENTAR LAGI SAMPAI GAME`;
      }
    }, 3500);
    // 10 detik bis tiba + 0,5 detik pintu dibuka + 2,5 detik karakter turun = 13 detik.
    const driveDuration = 10000;
    await new Promise(resolve => {
      const drive = () => {
        const el = performance.now() - driveStart;
        const p = Math.min(el / driveDuration, 1);
        const ease = 1 - Math.pow(1 - p, 2);
        busGroup.position.x = -40 + ease * 33;
        if (s.playerObj) s.playerObj.position.set(busGroup.position.x, 0, 14);
        wheels.forEach(w => w.rotation.z -= 0.2);
        if (p < 1) requestAnimationFrame(drive); else resolve();
      };
      requestAnimationFrame(drive);
    });

    clearTimeout(dialogueTimer);
    se.innerHTML = `<span style="color:#7cf0b0;font-weight:bold">${this.escapeHtml(s.nickname)}:</span> Bismillah, turun dari angkot...`;
    playDoorSound();
    const doorOpenStart = performance.now();
    await new Promise(resolve => {
      const animateBusDoorOpen = () => {
        const p = Math.min((performance.now() - doorOpenStart) / 500, 1);
        busDoorPivot.rotation.y = -Math.PI * 0.48 * p;
        if (p < 1) requestAnimationFrame(animateBusDoorOpen); else resolve();
      };
      requestAnimationFrame(animateBusDoorOpen);
    });
    const startX = -7, startZ = 16;
    const targetX = 0, targetZ = 14;
    const walkStart = performance.now();
    const walkDur = 2500;
    s.playerObj.position.set(-7, 0.15, startZ);
    await new Promise(resolve => {
      const walk = () => {
        const el = performance.now() - walkStart;
        const p = Math.min(el / walkDur, 1);
        if (s.playerObj) {
          s.playerObj.position.x = startX + (targetX - startX) * p;
          s.playerObj.position.z = startZ + (targetZ - startZ) * p;
          s.playerObj.rotation.y = Math.atan2(targetX - startX, targetZ - startZ);
          s.walkPhase = (s.walkPhase || 0) + 0.22;
          this.animateWalk(s.playerObj, s.walkPhase, false);
        }
        if (p < 1) requestAnimationFrame(walk); else resolve();
      };
      requestAnimationFrame(walk);
    });

    // Tutup pintu setelah karakter selesai turun.
    playDoorSound();
    const doorCloseStart = performance.now();
    await new Promise(resolve => {
      const animateBusDoorClose = () => {
        const p = Math.min((performance.now() - doorCloseStart) / 500, 1);
        busDoorPivot.rotation.y = -Math.PI * 0.48 * (1 - p);
        if (p < 1) requestAnimationFrame(animateBusDoorClose); else resolve();
      };
      requestAnimationFrame(animateBusDoorClose);
    });

    const outStart = performance.now();
    const outDur = 1500;
    await new Promise(resolve => {
      const driveOut = () => {
        const el = performance.now() - outStart;
        const p = Math.min(el / outDur, 1);
        busGroup.position.x = -7 + p * 40;
        wheels.forEach(w => w.rotation.z -= 0.2);
        if (p < 1) requestAnimationFrame(driveOut); else resolve();
      };
      requestAnimationFrame(driveOut);
    });

    stopBusSound();
    s.scene.remove(busGroup);
    s.playerObj.position.copy(savedPos);
    s.playerObj.rotation.y = savedRot;
    if (s.playerObj.userData.legL) {
      s.playerObj.userData.legL.rotation.x = 0;
      s.playerObj.userData.legR.rotation.x = 0;
      s.playerObj.userData.armL.rotation.x = 0;
      s.playerObj.userData.armR.rotation.x = 0;
    }
    s.walkPhase = 0;
    s.camera.position.copy(savedCam);
    s.introActive = false;
    se.classList.remove('active');
    se.style.background = '';
    se.style.color = '';
    se.style.padding = '';
    se.style.borderRadius = '';
    se.style.fontSize = '';
    se.style.textShadow = '';
    se.style.border = '';
    this.showToast('🚌 Sampai di sekolah! Mabar dimulai.');
  },

  /* ===== CUACA: CERAH / MENDUNG / HUJAN ===== */
  _WX_TARGET: {cerah:{k:0, r:0}, mendung:{k:1, r:0}, hujan:{k:1, r:1}},
  setWeather(w, instant) {
    const s = this.state;
    if (!this._WX_TARGET[w]) w = 'cerah';
    s.weather = w;
    const t = this._WX_TARGET[w];
    s._wxT = {k:t.k, r:t.r};
    if (!s._wx) s._wx = {k:0, r:0, flash:0};
    if (instant) { s._wx.k = t.k; s._wx.r = t.r; }
    if (t.k > 0) this._buildStormClouds();
    s._skyAcc = 2;            // paksa hitung ulang langit
    s._wxBolt = 6 + Math.random() * 10;
    this._applyWeatherLook();
  },
  _buildStormClouds() {
    const s = this.state;
    if (s.stormClouds || !s.scene) return;
    s.stormMat = new THREE.MeshBasicMaterial({color:0x8d96a3, transparent:true, opacity:0, fog:false, depthWrite:false});
    const geo = new THREE.SphereGeometry(1, 8, 6), g = new THREE.Group();
    let seed = 4242; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 34; i++) {
      const m = new THREE.Mesh(geo, s.stormMat);
      const ang = rnd() * Math.PI * 2, dist = 10 + rnd() * 150;
      m.position.set(Math.cos(ang) * dist, 62 + rnd() * 14, Math.sin(ang) * dist);
      m.scale.set(26 + rnd() * 30, 6 + rnd() * 5, 22 + rnd() * 26);
      g.add(m);
    }
    g.visible = false;
    s.scene.add(g);
    s.stormClouds = g;
  },
  _applyWeatherLook() {
    const s = this.state, b = s._base;
    if (!b || !s.scene) return;
    const wx = s._wx || {k:0, r:0, flash:0};
    const k = wx.k, r = wx.r, fl = wx.flash || 0;
    s._wxSky = s._wxSky || new THREE.Color();
    s._wxTmp = s._wxTmp || new THREE.Color();
    const sky = s._wxSky.copy(b.sky);
    if (k > 0) {
      const lum = b.sky.r * 0.3 + b.sky.g * 0.59 + b.sky.b * 0.11;
      s._wxTmp.setRGB(lum * 0.96, lum, lum * 1.06);
      sky.lerp(s._wxTmp, 0.82 * k).multiplyScalar(1 - 0.2 * k - 0.22 * r);
    }
    if (fl > 0) sky.lerp(s._wxTmp.setHex(0xdfe8ff), Math.min(1, fl) * 0.5);
    s.scene.background = sky;
    if (s.scene.fog) {
      s.scene.fog.color = sky;
      s.scene.fog.near = 60 - 12 * k - 28 * r;
      s.scene.fog.far = 150 - 22 * k - 55 * r;
    }
    s.sun.intensity = b.si * (1 - 0.6 * k - 0.15 * r) + fl * 0.8;
    s.sun.color.copy(b.sc).lerp(s._wxTmp.setHex(0xcfd6de), 0.7 * k);
    s.hemi.intensity = b.hi * (1 - 0.15 * k - 0.1 * r) + fl * 1.1;
    s.hemi.color.setHex(b.hs).lerp(s._wxTmp.setHex(0xb9c2cf), 0.6 * k);
    s.hemi.groundColor.setHex(b.hg).multiplyScalar(1 - 0.25 * k);
    { const gc = s._gfxCfg; if (gc) { s.sun.intensity *= gc.sunMul; s.hemi.intensity *= gc.hemiMul; if (s.scene.fog) { s.scene.fog.near *= gc.fogMul; s.scene.fog.far *= gc.fogMul; } } }
    this._tintClouds(b.sc, b.si);
    if (s.cloudMat) {
      s.cloudMat.color.lerp(s._wxTmp.setHex(0x6e7783), 0.78 * k + 0.12 * r);
      s.cloudMat.opacity += (0.96 - s.cloudMat.opacity) * k;
    }
    if (s.clouds) { const sc = 1 + 0.8 * k; for (let i = 0; i < s.clouds.length; i++) s.clouds[i].scale.set(sc, 1 + 0.25 * k, sc); }
    if (s.stormMat) {
      const lv = Math.max(0.3, Math.min(1, 0.3 + 0.55 * Math.min(1, b.si)));
      s.stormMat.opacity = 0.93 * k;
      s.stormMat.color.setHex(0x8d96a3).lerp(s._wxTmp.setHex(0x4b525d), r * 0.85).multiplyScalar(lv);
      if (s.stormClouds) s.stormClouds.visible = k > 0.02;
    }
  },
  _isIndoor() {
    const s = this.state, p = s.playerObj;
    if (!p) return false;
    const L = s.interiorLights || [];
    for (let i = 0; i < L.length; i++) {
      const q = L[i].light && L[i].light.position;
      if (!q) continue;
      if (Math.hypot(p.position.x - q.x, p.position.z - q.z) < 5.2 && p.position.y < q.y + 3) return true;
    }
    return false;
  },
  _buildRain() {
    const s = this.state;
    if (s._rain || !s.scene) return;
    const N = 1100;
    const pos = new Float32Array(N * 6), drops = new Float32Array(N * 3), vel = new Float32Array(N);
    const c = s.camera ? s.camera.position : {x:0, z:0};
    for (let i = 0; i < N; i++) {
      drops[i * 3] = c.x + (Math.random() - 0.5) * 44;
      drops[i * 3 + 1] = Math.random() * 24;
      drops[i * 3 + 2] = c.z + (Math.random() - 0.5) * 44;
      vel[i] = 28 + Math.random() * 10;
    }
    const geo = new THREE.BufferGeometry();
    const attr = new THREE.BufferAttribute(pos, 3);
    if (attr.setUsage && THREE.DynamicDrawUsage !== undefined) attr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', attr);
    const mat = new THREE.LineBasicMaterial({color:0xbcd2ea, transparent:true, opacity:0, fog:false, depthWrite:false});
    const lines = new THREE.LineSegments(geo, mat);
    lines.frustumCulled = false; lines.visible = false; lines.renderOrder = 5;
    s.scene.add(lines);
    s._rain = {lines, geo, attr, pos, drops, vel, N, vis:0};
  },
  _updateRain(dt, vis) {
    const s = this.state, R = s._rain;
    if (!R) return;
    R.vis += (vis - R.vis) * Math.min(1, dt * 4);
    const v = R.vis;
    if (v < 0.01) { R.lines.visible = false; return; }
    R.lines.visible = true;
    R.lines.material.opacity = 0.55 * Math.min(1, v);
    const cnt = Math.max(2, Math.floor(R.N * Math.min(1, v)));
    R.geo.setDrawRange(0, cnt * 2);
    const cam = s.camera.position, cx = cam.x, cz = cam.z, W = 22, H = 24;
    const d = R.drops, p = R.pos, vel = R.vel;
    for (let i = 0; i < cnt; i++) {
      let x = d[i * 3], y = d[i * 3 + 1], z = d[i * 3 + 2];
      y -= vel[i] * dt; x += 2.4 * dt;
      if (y < 0.05) { y += H + Math.random() * 4; x = cx + (Math.random() - 0.5) * 2 * W; z = cz + (Math.random() - 0.5) * 2 * W; }
      else {
        if (x < cx - W) x += 2 * W; else if (x > cx + W) x -= 2 * W;
        if (z < cz - W) z += 2 * W; else if (z > cz + W) z -= 2 * W;
      }
      d[i * 3] = x; d[i * 3 + 1] = y; d[i * 3 + 2] = z;
      const o = i * 6;
      p[o] = x; p[o + 1] = y; p[o + 2] = z;
      p[o + 3] = x - 0.3; p[o + 4] = y + 1.1; p[o + 5] = z;
    }
    R.attr.needsUpdate = true;
  },
  _ensureRainAudio() {
    if (this._rainAuTried) return this._rainAu || null;
    this._rainAuTried = true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 700;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500;
      const g = ctx.createGain(); g.gain.value = 0;
      src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(ctx.destination); src.start();
      const resume = () => { try { if (ctx.state === 'suspended') ctx.resume(); } catch (_) {} };
      ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, resume, {passive:true}));
      resume();
      this._rainAu = {ctx, g, buf};
    } catch (e) { this._rainAu = null; }
    return this._rainAu;
  },
  _setRainVolume(target, dt) {
    const a = this._rainAu;
    if (!a) return;
    const cur = a.g.gain.value;
    a.g.gain.value = cur + (target - cur) * Math.min(1, dt * 3);
  },
  _wxPauseAudio() { if (this._rainAu) this._rainAu.g.gain.value = 0; },
  _thunder() {
    const a = this._rainAu;
    if (!a || a.ctx.state === 'suspended') return;
    try {
      const ctx = a.ctx, t = ctx.currentTime;
      const src = ctx.createBufferSource(); src.buffer = a.buf;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 170;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.55, t + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, t + 2.8);
      src.connect(lp); lp.connect(g); g.connect(ctx.destination);
      src.start(t); src.stop(t + 3);
    } catch (_) {}
  },
  _updateWeather(dt) {
    const s = this.state;
    if (!s.scene || !s.camera) return;
    if (!s._wx) { this.setWeather(s.weather || 'cerah', true); }
    const wx = s._wx, T = s._wxT || {k:0, r:0};
    let changed = false;
    const step = dt * 0.4;
    ['k', 'r'].forEach(key => {
      const d = T[key] - wx[key];
      if (Math.abs(d) > 0.0005) { wx[key] += Math.max(-step, Math.min(step, d)); changed = true; }
    });
    // petir (hanya saat hujan penuh)
    if (wx.r > 0.9) {
      s._wxBolt = (s._wxBolt === undefined ? 12 : s._wxBolt) - dt;
      if (s._wxBolt <= 0) { s._wxBolt = 20 + Math.random() * 35; wx.flash = 1; s._wxFlash2 = 0.2; s._wxThunder = 0.5 + Math.random() * 1.6; }
    }
    if (s._wxFlash2 > 0) { s._wxFlash2 -= dt; if (s._wxFlash2 <= 0) wx.flash = 0.8; }
    if (s._wxThunder > 0) { s._wxThunder -= dt; if (s._wxThunder <= 0) this._thunder(); }
    if (wx.flash > 0) { wx.flash = Math.max(0, wx.flash - dt * 3.2); changed = true; }
    if (changed) this._applyWeatherLook();
    if (s.stormClouds && s.stormClouds.visible) s.stormClouds.position.set(s.camera.position.x, 0, s.camera.position.z);
    // di dalam bangunan: hujan tidak terlihat, suara teredam
    s._wxInT = (s._wxInT || 0) - dt;
    if (s._wxInT <= 0) { s._wxInT = 0.25; s._indoor = this._isIndoor(); }
    const wantRain = wx.r > 0.01 || (s._rain && s._rain.vis > 0.01);
    if (wx.r > 0.01) { this._buildRain(); this._ensureRainAudio(); }
    if (wantRain) this._updateRain(dt, wx.r * (s._indoor ? 0 : 1));
    if (this._rainAu) this._setRainVolume(0.16 * wx.r * (s._indoor ? 0.35 : 1), dt);
  },

  /* ===== AWAN DI LANGIT ===== */
  buildClouds() {
    const s = this.state;
    s.cloudMat = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.92, fog:false, depthWrite:false});
    const geo = new THREE.SphereGeometry(1, 8, 6);
    s.clouds = [];
    const rnd = (a,b) => a + Math.random()*(b-a);
    for (let i=0; i<16; i++) {
      const g = new THREE.Group();
      const n = 4 + Math.floor(Math.random()*4);
      const w = rnd(7,12);
      for (let k=0; k<n; k++) {
        const m = new THREE.Mesh(geo, s.cloudMat);
        const r = rnd(3,6) * (1 - Math.abs(k-(n-1)/2)/n*0.8);
        m.scale.set(r*1.6, r*0.85, r*1.1);
        m.position.set((k-(n-1)/2)*w/n*1.6, rnd(-0.4,1.2) + (k%2 ? 0.6 : 0), rnd(-2,2));
        g.add(m);
      }
      const ang = Math.random()*Math.PI*2, dist = rnd(40,170);
      g.position.set(Math.cos(ang)*dist + 10, rnd(48,78), Math.sin(ang)*dist);
      g.userData.speed = rnd(0.8,2.0);
      s.scene.add(g);
      s.clouds.push(g);
    }
  },
  updateClouds(dt) {
    const s = this.state;
    if (this._flag) this._flagWave(dt);
    if (!s.clouds) return;
    for (let i=0; i<s.clouds.length; i++) {
      const c = s.clouds[i];
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 200) c.position.x = -200;
    }
  },
  _tintClouds(sc, si) {
    const s = this.state;
    if (!s.cloudMat) return;
    const col = sc.clone().lerp(this._getColor(0xffffff), 0.45);
    col.multiplyScalar(si < 1 ? 0.72 + 0.28*si : 1);
    s.cloudMat.color.copy(col);
    s.cloudMat.opacity = 0.5 + 0.42*Math.min(1, si);
  },

  /* ===== CHAT SEMUA PLAYER (tanpa perlu interaksi dulu) ===== */
  /* ===== MODE CHAT: PUBLIK (Server Public) vs PRIVAT (Mabar Online) ===== */
  _gcApplyMode(light) {
    const s = this.state, pub = !!s.publicServerMode;
    const panel = document.getElementById('gcPanel'), btn = document.getElementById('globalChatBtn');
    if (!panel) return;
    const key = (pub ? 'pub' : 'priv') + '|' + (pub ? '' : this._gcMembers().join(','));
    if (light && s._gcModeKey === key) return;
    const modeChanged = !s._gcModeKey || s._gcModeKey.split('|')[0] !== key.split('|')[0];
    s._gcModeKey = key;
    panel.classList.toggle('pub', pub); panel.classList.toggle('priv', !pub);
    if (btn) { btn.classList.toggle('pub', pub); btn.classList.toggle('priv', !pub); }
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('gcTitleTx', pub ? 'CHAT PUBLIK' : 'CHAT PRIVAT MABAR');
    set('gcBtnIc', pub ? '🌐' : '🔒'); set('gcBtnTx', pub ? 'CHAT PUBLIK' : 'CHAT PRIVAT');
    set('gcNote', pub ? '🌐 Server Public — pesan & suara dapat dilihat SEMUA player di server' : '🔒 Private — hanya dilihat teman satu room mabar (2–5 pemain)');
    const inp = document.getElementById('gcInput');
    if (inp) inp.placeholder = pub ? 'Ketik pesan untuk semua player...' : 'Ketik pesan private untuk teman mabar...';
    const roster = document.getElementById('gcRoster');
    if (roster) {
      roster.style.display = pub ? 'none' : 'flex';
      roster.innerHTML = '';
      if (!pub) {
        const names = [s.nickname || 'Kamu'].concat(this._gcMembers());
        names.forEach((n, i) => {
          const c = document.createElement('span'); c.className = 'gc-chip' + (i === 0 ? ' me' : '');
          c.textContent = (i === 0 ? '⭐ ' : '') + n; roster.appendChild(c);
        });
      }
    }
    if (modeChanged) {
      const q = document.getElementById('gcQuick');
      if (q) {
        q.innerHTML = '';
        (pub ? ['Assalamualaikum 👋','Waalaikumsalam','Halo semua!','Ayo salat! 🕌','Ayo belajar 📚','Siap! 👍']
             : ['Siap main! 🎮','Tunggu aku ya ⏳','Gas mulai! 🚀','Mantap 🔥','Ayo salat dulu 🕌','Oke 👍']).forEach(t => {
          const b = document.createElement('button'); b.textContent = t; b.onclick = () => this.sendGlobalChat(t); q.appendChild(b);
        });
      }
    }
  },
  _gcMembers() {
    const mp = this.state.mabarPlayers || {};
    return Object.keys(mp).map(k => String((mp[k] && mp[k].nickname) || 'Pemain').slice(0, 14)).slice(0, 4);
  },

  /* ===== ON MIC: obrolan suara langsung (WebRTC, sinyal lewat Firebase) ===== */
  _lmState() { const s = this.state; return s._lm || (s._lm = {room:null, stream:null, on:false, out:{}, inn:{}, refs:[], speakers:{}, handled:{}}); },
  _lmIce() { const v = this.state.voice; return (v && v.iceServers) || [{urls:'stun:stun.l.google.com:19302'}]; },
  _lmAttach() {
    const s = this.state, L = this._lmState();
    this._lmDetach();
    L.room = s.currentRoomCode;
    const base = mabarDB.ref('rooms/' + L.room), me = s.anonymousUserId;
    const micRef = base.child('liveMic');
    const onAdd = snap => { const id = snap.key; if (id === me) return; L.speakers[id] = snap.val() || {}; this._lmListen(id); this._lmHud(); };
    const onRem = snap => { const id = snap.key; delete L.speakers[id]; this._lmCloseIn(id); this._lmHud(); };
    micRef.on('child_added', onAdd); micRef.on('child_removed', onRem);
    const sigRef = base.child('liveSig/' + me);
    const onSig = snap => { const v = snap.val(); if (v && v.offer && L.on) this._lmAnswer(snap.key, v.offer); };
    sigRef.on('child_added', onSig); sigRef.on('child_changed', onSig);
    L.refs = [[micRef, 'child_added', onAdd], [micRef, 'child_removed', onRem], [sigRef, 'child_added', onSig], [sigRef, 'child_changed', onSig]];
  },
  _lmDetach() {
    const L = this._lmState();
    if (L.on) this._lmStop(true);
    L.refs.forEach(([r, ev, cb]) => { try { r.off(ev, cb); } catch (_) {} });
    L.refs = [];
    Object.keys(L.inn).forEach(id => this._lmCloseIn(id));
    L.speakers = {}; L.handled = {}; L.room = null;
    this._lmHud();
  },
  _lmQueueIce(entry, c) {
    if (!c) return;
    if (entry.pc.remoteDescription) entry.pc.addIceCandidate(c).catch(() => {}); else entry.q.push(c);
  },
  _lmFlush(entry) { const q = entry.q; entry.q = []; q.forEach(c => entry.pc.addIceCandidate(c).catch(() => {})); },
  _lmListen(speakerId) {
    const s = this.state, L = this._lmState();
    if (!L.room || L.inn[speakerId] || Object.keys(L.inn).length >= 16 || !window.RTCPeerConnection) return;
    const me = s.anonymousUserId, base = mabarDB.ref('rooms/' + L.room);
    const pc = new RTCPeerConnection({iceServers: this._lmIce()});
    const entry = {pc, q: [], audio: null, offs: []};
    L.inn[speakerId] = entry;
    pc.addTransceiver('audio', {direction: 'recvonly'});
    pc.ontrack = e => this._lmPlay(speakerId, e.streams && e.streams[0] ? e.streams[0] : new MediaStream([e.track]));
    pc.onicecandidate = e => { if (e.candidate) base.child('liveSig/' + speakerId + '/' + me + '/ice').push(e.candidate.toJSON()).catch(() => {}); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && L.inn[speakerId] === entry) { this._lmCloseIn(speakerId); setTimeout(() => { if (L.speakers[speakerId]) this._lmListen(speakerId); }, 2500); } };
    Promise.all([base.child('liveSig/' + speakerId + '/' + me).remove(), base.child('liveSig/' + me + '/' + speakerId).remove()].map(p => p.catch(() => {})))
      .then(() => {
        if (L.inn[speakerId] !== entry) return;
        const ansRef = base.child('liveSig/' + me + '/' + speakerId + '/answer');
        const iceRef = base.child('liveSig/' + me + '/' + speakerId + '/ice');
        const onAns = snap => { const v = snap.val(); if (v && pc.signalingState === 'have-local-offer') pc.setRemoteDescription({type: v.type, sdp: v.sdp}).then(() => this._lmFlush(entry)).catch(() => {}); };
        const onIce = snap => this._lmQueueIce(entry, snap.val());
        ansRef.on('value', onAns); iceRef.on('child_added', onIce);
        entry.offs = [[ansRef, 'value', onAns], [iceRef, 'child_added', onIce]];
        return pc.createOffer().then(o => pc.setLocalDescription(o))
          .then(() => base.child('liveSig/' + speakerId + '/' + me + '/offer').set({sdp: pc.localDescription.sdp, type: pc.localDescription.type, ts: Date.now()}));
      }).catch(() => {});
  },
  _lmAnswer(from, offer) {
    const s = this.state, L = this._lmState();
    if (!L.on || !L.stream || !L.room || !window.RTCPeerConnection) return;
    if (L.handled[from] === offer.ts) return;
    L.handled[from] = offer.ts;
    this._lmCloseOut(from);
    const me = s.anonymousUserId, base = mabarDB.ref('rooms/' + L.room);
    const pc = new RTCPeerConnection({iceServers: this._lmIce()});
    const entry = {pc, q: [], offs: []};
    L.out[from] = entry;
    L.stream.getTracks().forEach(t => pc.addTrack(t, L.stream));
    pc.onicecandidate = e => { if (e.candidate) base.child('liveSig/' + from + '/' + me + '/ice').push(e.candidate.toJSON()).catch(() => {}); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') { if (L.out[from] === entry) this._lmCloseOut(from); } };
    const iceRef = base.child('liveSig/' + me + '/' + from + '/ice');
    const onIce = snap => this._lmQueueIce(entry, snap.val());
    iceRef.on('child_added', onIce); entry.offs = [[iceRef, 'child_added', onIce]];
    pc.setRemoteDescription({type: offer.type, sdp: offer.sdp}).then(() => { this._lmFlush(entry); return pc.createAnswer(); })
      .then(a => pc.setLocalDescription(a))
      .then(() => base.child('liveSig/' + from + '/' + me + '/answer').set({sdp: pc.localDescription.sdp, type: pc.localDescription.type, ts: Date.now()}))
      .catch(() => {});
  },
  _lmPlay(id, stream) {
    const L = this._lmState(), entry = L.inn[id];
    if (!entry) return;
    if (!entry.audio) { entry.audio = new Audio(); entry.audio.autoplay = true; entry.audio.style.display = 'none'; document.body.appendChild(entry.audio); }
    entry.audio.srcObject = stream;
    const pr = entry.audio.play();
    if (pr && pr.catch) pr.catch(() => {
      this.showToast('🔊 Ketuk layar sekali untuk mengaktifkan suara teman');
      const resume = () => { try { entry.audio.play(); } catch (_) {} document.removeEventListener('pointerdown', resume); };
      document.addEventListener('pointerdown', resume);
    });
  },
  _lmCloseIn(id) {
    const L = this._lmState(), e = L.inn[id];
    if (!e) return;
    delete L.inn[id];
    (e.offs || []).forEach(([r, ev, cb]) => { try { r.off(ev, cb); } catch (_) {} });
    try { e.pc.close(); } catch (_) {}
    if (e.audio) { try { e.audio.pause(); e.audio.srcObject = null; e.audio.remove(); } catch (_) {} }
    try { if (L.room) mabarDB.ref('rooms/' + L.room + '/liveSig/' + this.state.anonymousUserId + '/' + id).remove(); } catch (_) {}
  },
  _lmCloseOut(id) {
    const L = this._lmState(), e = L.out[id];
    if (!e) return;
    delete L.out[id];
    (e.offs || []).forEach(([r, ev, cb]) => { try { r.off(ev, cb); } catch (_) {} });
    try { e.pc.close(); } catch (_) {}
  },
  async toggleLiveMic() {
    const s = this.state, L = this._lmState();
    if (L.on) { this._lmStop(); return; }
    if (!this._gcAvailable()) { this.showToast('🎙️ Masuk MABAR / Server Public dulu untuk memakai mic.'); return; }
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) || !window.RTCPeerConnection) { this.showToast('❌ Browser ini belum mendukung obrolan suara.'); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: true, autoGainControl: false, channelCount: 1}}); }
    catch (e) { this.showToast('🎙️ Izin mikrofon ditolak. Aktifkan izin mikrofon untuk bicara.'); return; }
    if (!L.room || L.room !== s.currentRoomCode) this._lmAttach();
    L.stream = stream; L.on = true;
    const ref = mabarDB.ref('rooms/' + s.currentRoomCode + '/liveMic/' + s.anonymousUserId);
    ref.set({nick: s.nickname, ts: Date.now()}).catch(() => {});
    try { ref.onDisconnect().remove(); mabarDB.ref('rooms/' + s.currentRoomCode + '/liveSig/' + s.anonymousUserId).onDisconnect().remove(); } catch (_) {}
    this._lmBtn();
    this._lmHud();
    this.showToast(s.publicServerMode ? '🎙️ MIC ON — semua player di server bisa mendengarmu' : '🎙️ MIC ON — teman mabar bisa mendengarmu');
  },
  _lmStop(silent) {
    const s = this.state, L = this._lmState();
    const room = L.room;
    L.on = false;
    Object.keys(L.out).forEach(id => this._lmCloseOut(id));
    if (L.stream) { try { L.stream.getTracks().forEach(t => t.stop()); } catch (_) {} L.stream = null; }
    L.handled = {};
    if (room && typeof mabarDB !== 'undefined' && mabarDB) {
      try { mabarDB.ref('rooms/' + room + '/liveMic/' + s.anonymousUserId).remove(); mabarDB.ref('rooms/' + room + '/liveSig/' + s.anonymousUserId).remove(); } catch (_) {}
    }
    this._lmBtn(); this._lmHud();
    if (!silent) this.showToast('🔇 Mic dimatikan');
  },
  _lmBtn() {
    const L = this._lmState(), b = document.getElementById('liveMicBtn');
    if (!b) return;
    b.classList.toggle('on', !!L.on);
    const tx = b.querySelector('.lm-tx'); if (tx) tx.textContent = L.on ? 'MIC ON' : 'ON MIC';
  },
  _lmHud() {
    const L = this._lmState(), h = document.getElementById('micHud');
    if (!h) return;
    const names = [];
    if (L.on) names.push('Kamu');
    Object.keys(L.speakers).forEach(id => names.push(String((L.speakers[id] && L.speakers[id].nick) || 'Pemain').slice(0, 14)));
    h.innerHTML = '';
    names.slice(0, 5).forEach((n, i) => {
      const e = document.createElement('span'); e.className = 'mh-pill' + (n === 'Kamu' && i === 0 && L.on ? ' me' : '');
      e.textContent = '🎙️ ' + n; h.appendChild(e);
    });
    h.style.display = names.length ? 'flex' : 'none';
  },

  _gcAvailable() {
    const s = this.state;
    return !!(s.mabarActive && s.currentRoomCode && typeof mabarDB !== 'undefined' && mabarDB);
  },
  updateGlobalChat(dt) {
    const s = this.state;
    s._gcAcc = (s._gcAcc || 0) + dt;
    if (s._gcAcc < 0.8) return;
    s._gcAcc = 0;
    const ok = this._gcAvailable();
    const btn = document.getElementById('globalChatBtn');
    if (btn) btn.classList.toggle('show', ok);
    const lmb = document.getElementById('liveMicBtn'); if (lmb) lmb.classList.toggle('show', ok);
    if (!ok) {
      if (s._lm && s._lm.room) this._lmDetach();
      if (s._gcRoom) {
        this._gcDetach();
        const panel = document.getElementById('gcPanel'); if (panel) panel.classList.remove('active');
        const feed = document.getElementById('gcFeed'); if (feed) feed.innerHTML = '';
      }
      return;
    }
    if (s._gcRoom !== s.currentRoomCode) this._gcAttach();
    if (!s._lm || s._lm.room !== s.currentRoomCode) this._lmAttach();
    this._gcApplyMode(true);
    const on = document.getElementById('gcOnline');
    if (on) on.textContent = (Object.keys(s.mabarPlayers || {}).length + 1) + ' online';
  },
  _gcAttach() {
    const s = this.state;
    this._gcDetach();
    s._gcRoom = s.currentRoomCode;
    s.gcMsgs = []; s._gcSeen = {}; s._gcAttachTs = Date.now(); s.gcUnread = 0;
    this._gcRenderEmpty();
    this._gcBadge();
    const ref = mabarDB.ref('rooms/' + s.currentRoomCode + '/chat').limitToLast(40);
    s._gcRef = ref;
    s._gcCb = ref.on('child_added', snap => this._gcIncoming(snap.key, snap.val()));
  },
  _gcDetach() {
    const s = this.state;
    if (s._gcRef && s._gcCb) { try { s._gcRef.off('child_added', s._gcCb); } catch (e) {} }
    s._gcRef = null; s._gcCb = null; s._gcRoom = null; s.gcUnread = 0;
    this._gcBadge();
  },
  _gcRenderEmpty() {
    const list = document.getElementById('gcList');
    if (list) list.innerHTML = '<div class="gc-empty" id="gcEmpty">💬 Belum ada obrolan.<br>Sapa semua player di sini!</div>';
  },
  _gcBadge() {
    const s = this.state, b = document.getElementById('gcBadge');
    if (!b) return;
    b.textContent = s.gcUnread > 99 ? '99+' : String(s.gcUnread || 0);
    b.classList.toggle('on', (s.gcUnread || 0) > 0);
  },
  _gcColor(name) {
    let h = 0; const str = String(name || '');
    for (let i=0; i<str.length; i++) h = (h*31 + str.charCodeAt(i)) % 360;
    return 'hsl(' + h + ',85%,72%)';
  },
  _gcIncoming(id, m) {
    const s = this.state;
    if (!m || !s._gcSeen || s._gcSeen[id]) return;
    s._gcSeen[id] = 1;
    const mine = m.sender === s.anonymousUserId;
    const live = (m.ts || 0) >= (s._gcAttachTs || 0) - 2000;
    const msg = {id, nick: String(m.nickname || 'Pemain').slice(0,24), text: String(m.text == null ? '' : m.text).slice(0,200), mine, ts: m.ts || 0, sender: m.sender};
    if (m.voiceId) { msg.voiceId = String(m.voiceId); msg.dur = Math.max(1, Math.min(60, +m.dur || 1)); msg.text = '🎤 Pesan suara (' + this._vmFmt(msg.dur) + ')'; }
    s.gcMsgs.push(msg);
    if (s.gcMsgs.length > 80) s.gcMsgs.shift();
    this._gcAppendDom(msg);
    if (!live) return;
    const panelOpen = document.getElementById('gcPanel').classList.contains('active');
    if (!panelOpen) {
      this._gcFeedLine(msg);
      if (!mine) { s.gcUnread = (s.gcUnread || 0) + 1; this._gcBadge(); }
    }
    this._gcBubble(msg);
  },
  _gcAppendDom(msg) {
    const list = document.getElementById('gcList');
    if (!list) return;
    const empty = document.getElementById('gcEmpty'); if (empty) empty.remove();
    const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
    const el = document.createElement('div');
    el.className = 'gc-msg' + (msg.mine ? ' mine' : '');
    const n = document.createElement('div'); n.className = 'gc-n';
    const nm = document.createElement('span'); nm.textContent = msg.mine ? 'Kamu' : msg.nick; nm.style.color = msg.mine ? '#cffafe' : this._gcColor(msg.nick);
    const tm = document.createElement('span'); tm.className = 'gc-t';
    const d = new Date(msg.ts || Date.now());
    tm.textContent = String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
    n.appendChild(nm); n.appendChild(tm);
    const tx = document.createElement('div');
    if (msg.voiceId) tx.appendChild(this._vmEl(msg.voiceId, msg.dur, this.state.currentRoomCode)); else tx.textContent = msg.text;
    el.appendChild(n); el.appendChild(tx);
    list.appendChild(el);
    while (list.children.length > 80) list.removeChild(list.firstChild);
    if (nearBottom || msg.mine) list.scrollTop = list.scrollHeight;
  },
  _gcFeedLine(msg) {
    const feed = document.getElementById('gcFeed');
    if (!feed) return;
    const el = document.createElement('div'); el.className = 'gc-line';
    const b = document.createElement('b'); b.textContent = msg.mine ? 'Kamu' : msg.nick; b.style.color = msg.mine ? '#a5f3fc' : this._gcColor(msg.nick);
    const t = document.createElement('span'); t.textContent = msg.text;
    el.appendChild(b); el.appendChild(t);
    feed.appendChild(el);
    while (feed.children.length > 5) feed.removeChild(feed.firstChild);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 9200);
  },
  _gcBubble(msg) {
    const s = this.state;
    const wrap = document.getElementById('gcBubbles');
    if (!wrap) return;
    const obj = msg.mine ? s.playerObj : (s.mabarPlayers && s.mabarPlayers[msg.sender] && s.mabarPlayers[msg.sender].obj);
    if (!obj) return;
    s._gcBubbles = s._gcBubbles || [];
    s._gcBubbles = s._gcBubbles.filter(b => { if (b.obj === obj) { b.el.remove(); return false; } return true; });
    const el = document.createElement('div');
    el.className = 'gc-bubble' + (msg.mine ? ' mine' : '');
    el.textContent = msg.text.length > 90 ? msg.text.slice(0,90) + '…' : msg.text;
    wrap.appendChild(el);
    s._gcBubbles.push({el, obj, mine: msg.mine, until: Date.now() + 5500});
  },
  updateChatBubbles() {
    const s = this.state;
    if (!s._gcBubbles || !s._gcBubbles.length || !s.camera) return;
    const now = Date.now(), W = innerWidth, H = innerHeight;
    if (!this._gcV) this._gcV = new THREE.Vector3();
    const v = this._gcV;
    s._gcBubbles = s._gcBubbles.filter(b => {
      if (now > b.until || !b.obj || !b.obj.parent) { b.el.remove(); return false; }
      v.set(b.obj.position.x, b.obj.position.y + 4.3, b.obj.position.z).project(s.camera);
      const vis = v.z > -1 && v.z < 1 && !(b.mine && s.camMode === 'first');
      b.el.style.display = vis ? 'block' : 'none';
      if (vis) b.el.style.transform = 'translate(' + ((v.x*0.5+0.5)*W).toFixed(1) + 'px,' + ((-v.y*0.5+0.5)*H).toFixed(1) + 'px) translate(-50%,-100%)';
      return true;
    });
  },
  toggleGlobalChat(force) {
    const s = this.state;
    const panel = document.getElementById('gcPanel');
    const open = (force === undefined) ? !panel.classList.contains('active') : !!force;
    if (open) {
      if (!this._gcAvailable()) { this.showToast('💬 Masuk MABAR / Server Public dulu untuk ngobrol dengan semua player.'); return; }
      this._gcApplyMode();
      panel.classList.add('active');
      s.gcUnread = 0; this._gcBadge();
      const feed = document.getElementById('gcFeed'); if (feed) { feed.innerHTML = ''; feed.classList.add('hide'); }
      const list = document.getElementById('gcList'); if (list) list.scrollTop = list.scrollHeight;
      if (!('ontouchstart' in window)) setTimeout(() => { const i = document.getElementById('gcInput'); if (i) i.focus(); }, 200);
    } else {
      panel.classList.remove('active');
      const feed = document.getElementById('gcFeed'); if (feed) feed.classList.remove('hide');
      const i = document.getElementById('gcInput'); if (i) i.blur();
    }
  },
  sendGlobalChat(textOverride) {
    const s = this.state;
    const input = document.getElementById('gcInput');
    const text = String(textOverride || (input && input.value) || '').trim().slice(0, 140);
    if (!text) return;
    if (!this._gcAvailable()) { this.showToast('💬 Masuk MABAR / Server Public dulu untuk ngobrol.'); return; }
    const now = Date.now();
    if (now - (s._gcLast || 0) < 700) return;
    s._gcLast = now;
    mabarDB.ref('rooms/' + s.currentRoomCode + '/chat').push({
      sender: s.anonymousUserId, nickname: s.nickname, text: text, ts: now
    }).then(() => { if (input && !textOverride) input.value = ''; })
      .catch(() => this.showToast('❌ Gagal kirim pesan'));
  },

  /* ===== PESAN SUARA (Server Public & Mabar Online) ===== */
  _vmFmt(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); },
  _vmBars(vid) {
    let h = 7; const str = String(vid), out = [];
    for (let i = 0; i < str.length; i++) h = (h * 33 + str.charCodeAt(i)) >>> 0;
    for (let i = 0; i < 26; i++) { h = (h * 1103515245 + 12345) >>> 0; out.push(5 + (h >>> 16) % 17); }
    return out;
  },
  _vmHtml(vid, dur, room) {
    const e = (x) => this.escapeHtml(String(x));
    return `<span class="vm" data-vid="${e(vid)}" data-room="${e(room || '')}" data-dur="${dur}"><button class="vm-play" onclick="Game.voicePlay(this.parentNode)">▶</button><span class="vm-wave">${this._vmBars(vid).map(h => `<i style="height:${h}px"></i>`).join('')}</span><span class="vm-d">${this._vmFmt(dur)}</span></span>`;
  },
  _vmEl(vid, dur, room) {
    const w = document.createElement('div');
    w.innerHTML = this._vmHtml(vid, dur, room);
    return w.firstChild;
  },
  _vmUi(on, ctx) {
    ['gcInputRow', 'cbInputRow'].forEach(id => {
      const r = document.getElementById(id); if (r) r.classList.toggle('recording', !!on && ((ctx === 'gc') === (id === 'gcInputRow')));
    });
  },
  async voiceToggle(ctx) {
    const s = this.state;
    if (s._vmRec) { this.voiceStop(true); return; }
    if (!this._gcAvailable()) { this.showToast('🎤 Masuk MABAR / Server Public dulu untuk kirim pesan suara.'); return; }
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder)) { this.showToast('❌ Perangkat/browser ini belum mendukung rekam suara.'); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({audio: true}); }
    catch (e) { this.showToast('🎤 Izin mikrofon ditolak. Aktifkan izin mikrofon untuk merekam.'); return; }
    try {
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find(m => MediaRecorder.isTypeSupported(m)) || '';
      const rec = new MediaRecorder(stream, mime ? {mimeType: mime, audioBitsPerSecond: 32000} : {audioBitsPerSecond: 32000});
      const r = {rec, stream, chunks: [], t0: Date.now(), ctx, mime: rec.mimeType || mime, cancel: false, timer: null};
      rec.ondataavailable = ev => { if (ev.data && ev.data.size) r.chunks.push(ev.data); };
      rec.onstop = () => this._vmFinish(r);
      s._vmRec = r;
      rec.start(250);
      this._vmUi(true, ctx);
      const upd = () => {
        const sec = (Date.now() - r.t0) / 1000;
        document.querySelectorAll('.vm-rec .vm-time').forEach(t => t.textContent = this._vmFmt(sec));
        if (sec >= 30) this.voiceStop(true);
      };
      upd(); r.timer = setInterval(upd, 250);
    } catch (e) {
      try { stream.getTracks().forEach(t => t.stop()); } catch (_) {}
      this.showToast('❌ Gagal memulai rekaman');
    }
  },
  voiceStop(send) {
    const r = this.state._vmRec; if (!r) return;
    r.cancel = !send;
    try { r.rec.stop(); } catch (e) { this._vmFinish(r); }
  },
  _vmFinish(r) {
    const s = this.state;
    if (r.timer) clearInterval(r.timer);
    try { r.stream.getTracks().forEach(t => t.stop()); } catch (_) {}
    if (s._vmRec === r) s._vmRec = null;
    this._vmUi(false);
    if (r.cancel) return;
    const dur = (Date.now() - r.t0) / 1000;
    if (dur < 0.7 || !r.chunks.length) { this.showToast('🎤 Rekaman terlalu singkat'); return; }
    const blob = new Blob(r.chunks, {type: r.mime || 'audio/webm'});
    if (blob.size > 420000) { this.showToast('❌ Rekaman terlalu besar'); return; }
    const fr = new FileReader();
    fr.onload = () => this._vmSend(fr.result, Math.round(dur));
    fr.readAsDataURL(blob);
  },
  _vmSend(dataUrl, dur) {
    const s = this.state;
    if (!this._gcAvailable()) { this.showToast('❌ Tidak terhubung ke room'); return; }
    const code = s.currentRoomCode, now = Date.now();
    const vref = mabarDB.ref('rooms/' + code + '/voicemsg').push();
    vref.set({a: dataUrl, ts: now, by: s.anonymousUserId})
      .then(() => mabarDB.ref('rooms/' + code + '/chat').push({sender: s.anonymousUserId, nickname: s.nickname, text: '', voiceId: vref.key, dur, ts: now}))
      .then(() => {
        s._vmMine = s._vmMine || [];
        s._vmMine.push({code, id: vref.key});
        while (s._vmMine.length > 6) { const o = s._vmMine.shift(); try { mabarDB.ref('rooms/' + o.code + '/voicemsg/' + o.id).remove(); } catch (_) {} }
      })
      .catch(() => this.showToast('❌ Gagal kirim pesan suara'));
  },
  voicePlay(el) {
    if (!el) return;
    const vid = el.dataset.vid, room = el.dataset.room || this.state.currentRoomCode, dur = +el.dataset.dur || 1;
    const cur = this._vmCur;
    if (cur && cur.vid === vid) { this._vmStopCur(); return; }
    this._vmStopCur();
    const btn = el.querySelector('.vm-play');
    const start = (url) => {
      const a = new Audio(url);
      const bars = Array.from(el.querySelectorAll('.vm-wave i'));
      this._vmCur = {vid, audio: a, el};
      el.classList.add('playing'); if (btn) btn.textContent = '⏸';
      a.ontimeupdate = () => {
        const p = a.duration && isFinite(a.duration) ? a.currentTime / a.duration : a.currentTime / dur;
        const n = Math.floor(p * bars.length);
        bars.forEach((b, i) => b.classList.toggle('on', i < n));
      };
      a.onended = () => this._vmStopCur();
      a.onerror = () => { this._vmStopCur(); this.showToast('❌ Pesan suara tidak bisa diputar'); };
      const pr = a.play(); if (pr && pr.catch) pr.catch(() => this._vmStopCur());
    };
    this._vmCache = this._vmCache || {};
    if (this._vmCache[vid]) { start(this._vmCache[vid]); return; }
    if (typeof mabarDB === 'undefined' || !mabarDB || !room) return;
    if (btn) btn.textContent = '⏳';
    mabarDB.ref('rooms/' + room + '/voicemsg/' + vid + '/a').once('value').then(snap => {
      const url = snap.val();
      if (!url) { if (btn) btn.textContent = '▶'; this.showToast('⌛ Pesan suara sudah kedaluwarsa'); return; }
      this._vmCache[vid] = url; start(url);
    }).catch(() => { if (btn) btn.textContent = '▶'; this.showToast('❌ Gagal memuat pesan suara'); });
  },
  _vmStopCur() {
    const c = this._vmCur; if (!c) return;
    this._vmCur = null;
    try { c.audio.pause(); } catch (_) {}
    if (c.el) {
      c.el.classList.remove('playing');
      const b = c.el.querySelector('.vm-play'); if (b) b.textContent = '▶';
      c.el.querySelectorAll('.vm-wave i').forEach(i => i.classList.remove('on'));
    }
  },

  openChatWithPlayer(pid, pname) {
    const s = this.state;
    this.syncJualanToRoom();
    s.chatOpen = true;
    s.chatPartnerId = pid;
    s.chatPartnerName = pname;
    document.getElementById('chatPartnerName').textContent = pname;
    document.getElementById('chatBox').classList.add('active');
    document.getElementById('chatMessages').innerHTML = '';
    document.getElementById('chatInput').value = '';
    if (s.chatListener) s.chatListener.off();
    s.chatListener = mabarDB.ref('rooms/'+s.currentRoomCode+'/chat');
    s.chatListener.on('value', (snap) => {
      const msgs = snap.val() || {};
      const list = document.getElementById('chatMessages');
      let html = '';
      const sortedMsgs = Object.entries(msgs).sort((a,b)=>(a[1].ts||0)-(b[1].ts||0));
      sortedMsgs.forEach(([id, m]) => {
        const isSelf = m.sender === s.anonymousUserId;
        const body = m.voiceId ? this._vmHtml(m.voiceId, Math.max(1, Math.min(60, +m.dur || 1)), s.currentRoomCode) : this.escapeHtml(m.text);
        html += `<div class="chatMsg${isSelf?' self':''}" data-chat-id="${this.escapeHtml(id)}"><span class="msgSender">${this.escapeHtml(m.nickname||'Pemain')}</span><span class="chatBody">${body}</span></div>`;
      });
      list.innerHTML = html;
      const latest = sortedMsgs.length ? sortedMsgs[sortedMsgs.length - 1] : null;
      if (latest && !latest[1].voiceId && latest[1].sender !== s.anonymousUserId && this._lastAnimatedChatId !== latest[0]) {
        this._lastAnimatedChatId = latest[0];
        const latestBody = list.querySelector('.chatMsg:last-child .chatBody');
        this.typeDialogueText(latestBody, latest[1].text, 32);
      }
      list.scrollTop = list.scrollHeight;
    });
  },
  closeChat() {
    const s = this.state;
    s.chatOpen = false;
    s.chatPartnerId = null;
    document.getElementById('chatBox').classList.remove('active');
    if (s.chatListener) { s.chatListener.off(); s.chatListener = null; }
  },
  sendChat() {
    const s = this.state;
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text || !s.currentRoomCode) return;
    mabarDB.ref('rooms/'+s.currentRoomCode+'/chat').push({
      sender: s.anonymousUserId, nickname: s.nickname, text: text, ts: Date.now()
    }).then(() => {
      input.value = '';
      if (s.playerObj) this.showSpeechBubble(s.playerObj, s.nickname, text, 4000);
    }).catch(e => this.showToast('❌ Gagal kirim'));
  },
  stopDialogueVoice() {
    if (this._dialogTypeTimer) { clearInterval(this._dialogTypeTimer); this._dialogTypeTimer = null; }
    const voice = document.getElementById('dialogVoiceAudio');
    if (voice) { voice.pause(); try { voice.currentTime = 0; } catch(e) {} }
  },
  typeDialogueText(element, text, speed) {
    if (!element) return;
    this.stopDialogueVoice();
    const fullText = String(text == null ? '' : text);
    element.textContent = '';
    const voice = document.getElementById('dialogVoiceAudio');
    if (!fullText.length) return;
    if (voice) {
      try { voice.currentTime = 0; voice.loop = true; const playPromise = voice.play(); if (playPromise && playPromise.catch) playPromise.catch(() => {}); } catch(e) {}
    }
    let index = 0;
    const delay = speed || 32;
    this._dialogTypeTimer = setInterval(() => {
      if (!element.isConnected) { this.stopDialogueVoice(); return; }
      index++;
      element.textContent = fullText.slice(0, index);
      if (index >= fullText.length) {
        clearInterval(this._dialogTypeTimer);
        this._dialogTypeTimer = null;
        if (voice) { voice.pause(); try { voice.currentTime = 0; } catch(e) {} }
      }
    }, delay);
  },
  showSpeechBubble(obj, speaker, text, duration) {
    const bubble = document.getElementById('speechBubble');
    document.getElementById('bubbleName').textContent = speaker;
    this.typeDialogueText(document.getElementById('bubbleText'), text, 32);
    bubble.classList.add('visible');
    if (this._bubbleTimeout) clearTimeout(this._bubbleTimeout);
    this._bubbleTimeout = setTimeout(() => { bubble.classList.remove('visible'); }, duration || 4000);
  },

  openPlayerDialog(pid, pname) {
    const s = this.state;
    s.dialogActive = true;
    const isHost = (pid === s.roomHostId);
    const nameEl = document.getElementById('dlgName');
    nameEl.innerHTML = `<span class="avatar">${isHost?'👨‍🏫':'👥'}</span>${this.escapeHtml(pname)}${isHost?' <span style="color:#ffd700;font-size:11px">👑 HOST</span>':''}`;
    const playerDialogText = isHost
      ? `Assalamu'alaikum! Saya ${pname}, HOST di room ini.`
      : `Assalamu'alaikum! Saya ${pname}. Mau ngobrol atau beli dagangan saya?`;
    this.typeDialogueText(document.getElementById('dlgText'), playerDialogText, 32);
    const ch = document.getElementById('dlgChoices');
    ch.innerHTML = '';
    const mkBtn = (label, cls, cb) => {
      const b = document.createElement('button');
      b.className = 'dchoice' + (cls ? ' '+cls : '');
      b.innerHTML = `<span>${label}</span>`;
      b.onclick = cb;
      ch.appendChild(b);
    };

    if (isHost) {
      mkBtn('📖 Ajak Mengaji Al-Fatihah', 'special', () => { this.closeDialog(); this.sendMengajiInvite('Al-Fatihah', pid); });
      mkBtn('📖 Ajak Mengaji An-Nas', 'special', () => { this.closeDialog(); this.sendMengajiInvite('An-Nas', pid); });
      mkBtn('📖 Ajak Mengaji Al-Kautsar', 'special', () => { this.closeDialog(); this.sendMengajiInvite('Al-Kautsar', pid); });
      mkBtn('🕌 Ajak Salat', 'special', () => { this.closeDialog(); this.sendSholatInvite(pid); });
      mkBtn('🎁 Beri Hadiah', '', () => { this.closeDialog(); this.sendGift(pid, pname); });
      mkBtn('👥 Add Friend', '', () => { this.closeDialog(); this.addFriendFromRoom(pid); });
      mkBtn('💬 Kirim Pesan / Ngobrol', '', () => { this.closeDialog(); this.openChatWithPlayer(pid, pname); });
    } else {
      const targetData = s.mabarPlayers[pid];
      const jualan = (targetData && targetData._jualan) || [];
      if (jualan.length > 0) {
        jualan.forEach((item) => {
          mkBtn(`🛒 ${this.escapeHtml(item.name)} - Rp${item.price.toLocaleString('id-ID')}`, 'special', () => {
            this.buyFromPlayer(pid, pname, item);
          });
        });
      } else {
        mkBtn('🏪 Toko (kosong)', '', () => {
          this.closeDialog();
          this.showInfoDialog({name: pname}, `${pname} belum menjual produk apa pun.`);
        });
      }
      mkBtn('👥 Add Friend', '', () => { this.closeDialog(); this.addFriendFromRoom(pid); });
      mkBtn('🙏 Waalaikumussalam', 'special', () => {
        this.closeDialog();
        mabarDB.ref('rooms/'+s.currentRoomCode+'/chat').push({
          sender: s.anonymousUserId, nickname: s.nickname, text: 'Waalaikumussalam', ts: Date.now()
        }).catch(()=>{});
        if (s.playerObj) this.showSpeechBubble(s.playerObj, s.nickname, 'Waalaikumussalam', 4000);
      });
      mkBtn('💬 Kirim Pesan / Ngobrol', '', () => { this.closeDialog(); this.openChatWithPlayer(pid, pname); });
    }
    mkBtn('✕ Tutup', '', () => this.closeDialog());
    document.getElementById('dialog').style.display = 'block';
  },

  async addFriendFromRoom(pid) {
    const s = this.state;
    // Cek apakah player ini punya accountId
    if (s.currentRoomCode && mabarDB) {
      try {
        const snap = await mabarDB.ref('rooms/'+s.currentRoomCode+'/players/'+pid).once('value');
        if (snap.exists()) {
          const data = snap.val();
          if (data.accountId) {
            this.addFriendById(data.accountId);
            return;
          }
        }
      } catch(e) {}
    }
    // Jika tidak ada accountId, minta manual
    const id = prompt(`Masukkan ID teman "${pname}" (6 digit):`);
    if (id) this.addFriendById(id);
  },

  sendNotifTo(pid, data) {
    const s = this.state;
    if (!s.currentRoomCode || !mabarDB) return;
    mabarDB.ref('rooms/'+s.currentRoomCode+'/notifications/'+pid).push({ ...data, ts: Date.now() }).catch(()=>{});
  },
  sendSholatInvite(pid) {
    this.sendNotifTo(pid, { type:'sholat', text: 'Ajak salat berjamaah', from: this.state.nickname, fromId: this.state.anonymousUserId });
    this.showToast('🕌 Ajak salat terkirim');
  },
  sendMengajiInvite(surah, pid) {
    this.sendNotifTo(pid, { type:'mengaji', surah, text: `Ajak mengaji ${surah}`, from: this.state.nickname, fromId: this.state.anonymousUserId });
    this.showToast(`📖 Ajak mengaji ${surah} terkirim`);
  },
  sendGift(pid, pname) {
    const amount = prompt('Jumlah hadiah (Rp):', '1000');
    if (!amount) return;
    const amt = parseInt(amount.replace(/[^0-9]/g,''), 10);
    if (!amt || amt < 100) { this.showToast('❌ Minimal Rp100'); return; }
    const s = this.state;
    if (s.money < amt) { this.showToast('❌ Uang kurang'); return; }
    s.money -= amt;
    this.updateHUD(); this.saveLocal();
    this.sendNotifTo(pid, { type:'gift', amount: amt, text: `Hadiah Rp${amt.toLocaleString('id-ID')}`, from: s.nickname, fromId: s.anonymousUserId });
    this.showToast(`🎁 Hadiah Rp${amt.toLocaleString('id-ID')} terkirim`);
  },
  subscribeToNotifications() {
    const s = this.state;
    if (!s.currentRoomCode || !mabarDB) return;
    if (s._notifListener) { try{s._notifListener.off()}catch(e){} }
    s._notifListener = mabarDB.ref('rooms/'+s.currentRoomCode+'/notifications/'+s.anonymousUserId).on('child_added', (snap) => {
      const n = snap.val();
      if (!n) return;
      const key = snap.key;
      if (s._seenNotifKeys[key]) return;
      s._seenNotifKeys[key] = true;
      if (n.type === 'sholat') this.addNotification('🕌 Ajakan Salat', `Dari ${n.from}`, {type:'sholat', from:n.from});
      else if (n.type === 'mengaji') this.addNotification('📖 Ajakan Mengaji', `Dari ${n.from}: ${n.surah}`, {type:'mengaji', surah:n.surah, from:n.from});
      else if (n.type === 'gift') this.addNotification('🎁 Hadiah', `Dari ${n.from}: Rp${(n.amount||0).toLocaleString('id-ID')}`, {type:'gift', from:n.from, amount:n.amount, text:n.text});
      else if (n.type === 'purchase') this.addNotification('💰 Uang Masuk', `${n.buyer} membeli ${n.product} (Rp${(n.amount||0).toLocaleString('id-ID')})`, {type:'purchase', buyer:n.buyer, product:n.product, amount:n.amount});
    });
  },

  openDialog(npc) {
    const s = this.state;
    s.dialogActive = true;
    s.currentDialogNPC = npc;
    const nameEl = document.getElementById('dlgName');
    let avatarIcon = '👤';
    let displayName = npc.name;
    if (npc.role === 'guru_quran' || npc.role === 'guru_hafalan') {
      avatarIcon = npc.gender === 'female' ? '👩‍🏫' : '👨‍🏫';
      displayName = /^(Pak|Bu)\s/.test(npc.name) ? npc.name : (npc.gender === 'female' ? 'Ustazah ' : 'Ustaz ') + npc.name.replace(/^Ustaz(ah)?\s+/, '');
    } else if (npc.role === 'imam') { avatarIcon = '🕌'; displayName = npc.name; }
    else if (npc.role === 'pengaji') { avatarIcon = '📖'; }
    else if (npc.role === 'kepala') avatarIcon = '👨‍💼';
    else if (npc.role === 'wali_kelas') avatarIcon = npc.gender === 'male' ? '👨‍🏫' : '👩‍🏫';
    else if (npc.role === 'kantin') avatarIcon = '🍽️';
    else if (npc.role === 'perpustakaan') avatarIcon = '📚';
    else if (npc.role === 'petani') avatarIcon = '🧑‍🌾';
    else if (npc.role === 'murid') avatarIcon = npc.gender === 'female' ? '👧' : '👦';

    nameEl.innerHTML = `<span class="avatar">${avatarIcon}</span>${this.escapeHtml(displayName)}`;
    const dialog = this.getDialog(npc);
    this.typeDialogueText(document.getElementById('dlgText'), dialog.text, 32);
    const choicesEl = document.getElementById('dlgChoices');
    choicesEl.innerHTML = '';
    dialog.choices.forEach(choice => {
      const btn = document.createElement('button');
      btn.className = 'dchoice' + (choice.special ? ' special' : '');
      let html = `<span>${choice.label}</span>`;
      if (choice.price !== undefined) html += `<span class="price">Rp${choice.price.toLocaleString('id-ID')}</span>`;
      btn.innerHTML = html;
      btn.onclick = () => { if (choice.action) choice.action(); };
      choicesEl.appendChild(btn);
    });
    document.getElementById('dialog').style.display = 'block';
    if (npc.obj && s.playerObj) {
      const p = s.playerObj;
      npc.obj.rotation.y = Math.atan2(p.position.x - npc.obj.position.x, p.position.z - npc.obj.position.z);
    }
  },
  closeDialog() {
    this.stopDialogueVoice();
    this.state.dialogActive = false;
    this.state.currentDialogNPC = null;
    document.getElementById('dialog').style.display = 'none';
  },

  getDialog(npc) {
    const role = npc.role;
    const prog = this.state.progress;
    if (role === 'guru_quran') {
      const isF = npc.gender === 'female';
      const title = isF ? 'Ustazah' : 'Ustaz';
      const nama = npc.name.replace(/^Ustaz(ah)?\s+/, '');
      return {
        text: `Assalamu'alaikum! Saya ${title} ${nama}${npc.kelas ? ', guru Kelas ' + npc.kelas : ''}.`,
        choices: [
          {label: '📝 Minta Kuis', special: true, action: () => { this.closeDialog(); this.openKuisSelect(npc); }},
          {label: '📖 Mulai Baca Al-Qur\'an', special: true, action: () => { this.closeDialog(); this.startQuran(); }},
          {label: '📋 Minta Tugas Tilawah', action: () => { this.closeDialog(); this.assignTask('tilawah'); }},
          {label: `📊 Progres`, action: () => { this.closeDialog(); this.showToast(`📖 Tilawah: ${prog.tilawah} | 📝 Kuis: ${prog.kuis||0}`); }},
          {label: '🙏 Wa\'alaikumussalam', action: () => this.closeDialog()}
        ]
      };
    }
    if (role === 'guru_hafalan') {
      return {
        text: `Assalamu'alaikum! Saya ${npc.name}, guru Kelas 3. Sesi setoran hafalan siap.`,
        choices: [
          {label: '📝 Minta Kuis', special: true, action: () => { this.closeDialog(); this.openKuisSelect(npc); }},
          {label: '🎙️ Setoran Hafalan', special: true, action: () => { this.closeDialog(); this.startMemorization(); }},
          {label: '📊 Lihat Progres', action: () => { this.closeDialog(); this.showToast(`🎙️ Hafalan: ${prog.hafalan}`); }},
          {label: '🙏 Wa\'alaikumussalam', action: () => this.closeDialog()}
        ]
      };
    }
    if (role === 'wali_kelas') {
      return {
        text: `Assalamu'alaikum, Ananda! Saya ${npc.gender === 'male' ? 'Pak' : 'Bu'} ${npc.name.replace(/^(Bu|Pak)\s+/, '')}${npc.kelas ? ', wali Kelas ' + npc.kelas : ''}.`,
        choices: [
          {label: '📝 Minta Kuis', special: true, action: () => { this.closeDialog(); this.openKuisSelect(npc); }},
          {label: '✍️ Minta Tugas Menulis', special: true, action: () => { this.closeDialog(); this.assignTask('menulis'); }},
          {label: '📊 Lihat Progres', action: () => { this.closeDialog(); this.showProgressSummary(); }},
          {label: '🙏 Wa\'alaikumussalam', action: () => this.closeDialog()}
        ]
      };
    }
    if (role === 'kepala') {
      return {
        text: `Assalamu'alaikum! Saya ${npc.name}, Kepala Sekolah. Selamat datang di Sekolah Al Hijrah.`,
        choices: [
          {label: '📝 Minta Kuis', special: true, action: () => { this.closeDialog(); this.openKuisSelect(npc); }},
          {label: '🎁 Minta Hadiah', action: () => { this.closeDialog(); this.claimReward(npc); }},
          {label: '🙏 Terima kasih', action: () => this.closeDialog()}
        ]
      };
    }
    if (role === 'pengaji') {
      return {
        text: `Assalamu'alaikum! Saya Bilal, sedang murajaah membaca Al-Qur'an. Mau mengaji bersama?`,
        choices: [
          {label: '📖 Mengaji Bersama', special: true, action: () => { this.closeDialog(); this.startQuran(); }},
          {label: '💬 Ngobrol', action: () => { this.closeDialog(); this.state.progress.sosial++; this.showInfoDialog(npc, `Membaca Al-Qur'an itu menenangkan hati, Kak. Sedikit demi sedikit asal rutin, Insya Allah lancar.`); }},
          {label: '🙏 Wa\'alaikumussalam', action: () => this.closeDialog()}
        ]
      };
    }
    if (role === 'imam') {
      return {
        text: `Assalamu'alaikum, Ananda. Saya Ustadz Yusuf.`,
        choices: [
          {label: '📖 MENGAJI — Al-Fatihah', special: true, action: () => { this.closeDialog(); this.startMengaji('Al-Fatihah'); }},
          {label: '📖 MENGAJI — An-Nas', special: true, action: () => { this.closeDialog(); this.startMengaji('An-Nas'); }},
          {label: '📖 MENGAJI — Al-Kautsar', special: true, action: () => { this.closeDialog(); this.startMengaji('Al-Kautsar'); }},
          {label: '🕌 Ikuti Salat', action: () => { this.closeDialog(); this.startPrayer(); }},
          {label: '🙏 Wa\'alaikumussalam', action: () => this.closeDialog()}
        ]
      };
    }
    if (role === 'kantin') {
      return {
        text: `Assalamu'alaikum! Mau makan apa?`,
        choices: [
          {label: '🍜 Mie Goreng', price: 8000, special: true, action: () => { this.buyFood(npc, 'mie', 8000); }},
          {label: '🍚 Nasi + Lauk', price: 12000, special: true, action: () => { this.buyFood(npc, 'nasi', 12000); }},
          {label: '🍗 Ayam Goreng', price: 15000, special: true, action: () => { this.buyFood(npc, 'ayam', 15000); }},
          {label: '🥤 Minuman', price: 5000, special: true, action: () => { this.buyFood(npc, 'minuman', 5000); }},
          {label: '🙏 Terima kasih', action: () => this.closeDialog()}
        ]
      };
    }
    if (role === 'perpustakaan') {
      return {
        text: `Assalamu'alaikum! Saya Bu ${npc.name.replace(/^Bu\s+/, '')}.`,
        choices: [
          {label: '📝 Minta Kuis', special: true, action: () => { this.closeDialog(); this.openKuisSelect(npc); }},
          {label: '📚 Baca Ilmu Islam', special: true, action: () => { this.closeDialog(); this.startReading(); }},
          {label: '🙏 Terima kasih', action: () => this.closeDialog()}
        ]
      };
    }
    if (role === 'petani') {
      return {
        text: `Assalamu'alaikum, Nak! Saya Pak Jalil, petani di sawah ini. Alhamdulillah, padinya tumbuh subur.`,
        choices: [
          {label: '🌾 Bantu Menanam Padi', special: true, action: () => this.bilalHelp(npc)},
          {label: '🌦️ Tanya Cuaca', action: () => { this.closeDialog(); this.showInfoDialog(npc, this._bilalWeatherTalk()); }},
          {label: '💬 Ngobrol', action: () => { this.closeDialog(); this.state.progress.sosial++; this.showInfoDialog(npc, `Petani itu belajar sabar dari padi, Nak. Makin berisi makin merunduk. Rezeki yang halal, dikerjakan dengan jujur, Insya Allah berkah.`); }},
          {label: '🙏 Wa\'alaikumussalam', action: () => this.closeDialog()}
        ]
      };
    }
    if (role === 'murid') {
      return {
        text: `Hai! Aku ${npc.name}.`,
        choices: [
          {label: '📝 Ikut Kuis', special: true, action: () => { this.closeDialog(); this.openKuisSelect(npc); }},
          {label: '💬 Ngobrol', action: () => { this.closeDialog(); this.state.progress.sosial++; this.showInfoDialog(npc, 'Asyik ya belajar di sini!'); }},
          {label: '🙏 Sampai jumpa', action: () => this.closeDialog()}
        ]
      };
    }
    return { text: `Assalamu'alaikum!`, choices: [{label: '🙏 Wa\'alaikumussalam', action: () => this.closeDialog()}] };
  },

  showInfoDialog(npc, text, extraChoices) {
    const s = this.state;
    s.dialogActive = true;
    document.getElementById('dlgName').innerHTML = `<span class="avatar">💬</span>${this.escapeHtml(npc.name)}`;
    this.typeDialogueText(document.getElementById('dlgText'), text, 32);
    const ch = document.getElementById('dlgChoices');
    ch.innerHTML = '';
    if (Array.isArray(extraChoices) && extraChoices.length > 0) {
      extraChoices.forEach(c => {
        const btn = document.createElement('button');
        btn.className = 'dchoice' + (c.special ? ' special' : '');
        btn.innerHTML = `<span>${c.label}</span>`;
        btn.onclick = c.action;
        ch.appendChild(btn);
      });
    } else {
      const btn = document.createElement('button');
      btn.className = 'dchoice';
      btn.innerHTML = '<span>✅ Mengerti</span>';
      btn.onclick = () => this.closeDialog();
      ch.appendChild(btn);
    }
    document.getElementById('dialog').style.display = 'block';
  },

  startMengaji(surah) {
    const s = this.state;
    s.mengajiActive = true; s.mengajiSurah = surah; s.mengajiAyat = 0;
    document.getElementById('mengajiSurahTitle').textContent = 'Surah ' + surah;
    document.getElementById('mengajiArabic').textContent = '';
    document.getElementById('mengajiTranslation').textContent = '';
    document.getElementById('mengajiProgress').textContent = 'Bersiap...';
    document.getElementById('mengajiOverlay').classList.add('active');
    this._mengajiAutoPlay();
  },
  _mengajiAutoPlay() {
    const s = this.state;
    if (!s.mengajiActive) return;
    const data = QURAN_DATA[s.mengajiSurah];
    if (!data) return;
    if (s.mengajiAyat >= data.length) {
      document.getElementById('mengajiProgress').textContent = '✅ Selesai';
      document.getElementById('mengajiArabic').textContent = 'اَلْحَمْدُ لِلّٰهِ';
      document.getElementById('mengajiTranslation').textContent = 'Alhamdulillah, selesai membaca.';
      document.getElementById('mengajiNextBtn').textContent = '🔄 ULANGI';
      document.getElementById('mengajiNextBtn').onclick = () => { this.mengajiRestart(); };
      return;
    }
    const ayat = data[s.mengajiAyat];
    document.getElementById('mengajiArabic').textContent = ayat.ar;
    document.getElementById('mengajiTranslation').textContent = ayat.id;
    document.getElementById('mengajiProgress').textContent = `Ayat ${s.mengajiAyat+1} / ${data.length}`;
    document.getElementById('mengajiNextBtn').textContent = '▶ LANJUT';
    document.getElementById('mengajiNextBtn').onclick = () => { this.mengajiNext(); };
    this._mengajiTimer = setTimeout(() => {
      if (!this.state.mengajiActive) return;
      this.state.mengajiAyat++;
      this._mengajiAutoPlay();
    }, 4500);
  },
  mengajiNext() { if (this._mengajiTimer) clearTimeout(this._mengajiTimer); this.state.mengajiAyat++; this._mengajiAutoPlay(); },
  mengajiRestart() { if (this._mengajiTimer) clearTimeout(this._mengajiTimer); this.state.mengajiAyat = 0; this._mengajiAutoPlay(); },
  mengajiClose() {
    if (this._mengajiTimer) clearTimeout(this._mengajiTimer);
    this.state.mengajiActive = false;
    document.getElementById('mengajiOverlay').classList.remove('active');
    this.state.progress.tilawah++;
    this.state.money += 500;
    this.updateHUD(); this.saveLocal();
    this.showToast('✅ +1 Tilawah, +Rp500');
  },

  playDoaAfterFood() {
    const audio = document.getElementById('doaMakanAudio');
    const subtitle = document.getElementById('doaMakanSubtitle');
    if (!audio || !subtitle) return;
    if (this._doaMakanHideTimer) clearTimeout(this._doaMakanHideTimer);
    subtitle.classList.remove('active');
    // Restart the short entrance animation each time a canteen purchase succeeds.
    void subtitle.offsetWidth;
    subtitle.classList.add('active');
    try {
      audio.pause();
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && playPromise.catch) playPromise.catch(() => {});
    } catch (_) {}
    const hideSubtitle = () => subtitle.classList.remove('active');
    audio.onended = hideSubtitle;
    this._doaMakanHideTimer = setTimeout(hideSubtitle, 7500);
  },

  buyFood(npc, foodId, price) {
    const s = this.state;
    if (s.money < price) { this.showInfoDialog(npc, `❌ Uang kurang (Rp${price.toLocaleString('id-ID')}).`); return; }
    s.money -= price; s.progress.makan++; this.updateHUD();
    this.playDoaAfterFood();
    const foodNames = {mie: 'Mie Goreng', nasi: 'Nasi + Lauk', ayam: 'Ayam Goreng', minuman: 'Minuman Segar'};
    this.showInfoDialog(npc, `✅ ${foodNames[foodId]} (Rp${price.toLocaleString('id-ID')}).\n\n💰 Sisa: Rp${s.money.toLocaleString('id-ID')}`);
    this.saveLocal();
  },
  assignTask(type) {
    if (type === 'tilawah') { this.state.tasks.tilawah_assigned = true; this.startQuran(); }
    else if (type === 'hafalan') { this.state.tasks.hafalan_assigned = true; this.startMemorization(); }
    else if (type === 'menulis') { this.state.tasks.menulis_assigned = true; this.startWriting(); }
  },
  showProgressSummary() {
    const s = this.state;
    this.showInfoDialog(s.currentDialogNPC || {name:'Progres'}, `📊 Progres:\n📖 Tilawah: ${s.progress.tilawah}\n🎙️ Hafalan: ${s.progress.hafalan}\n✍️ Menulis: ${s.progress.menulis}\n🕌 Disiplin: ${s.progress.disiplin}\n📝 Kuis: ${s.progress.kuis||0}\n💰 Uang: Rp${s.money.toLocaleString('id-ID')}\n🏫 Kelas: ${s.kelas}`);
  },
  claimReward(npc) {
    const s = this.state;
    const totalProgress = s.progress.tilawah + s.progress.hafalan + s.progress.menulis + s.progress.disiplin + (s.progress.kuis||0);
    if (totalProgress >= 5) {
      s.money += 10000; this.updateHUD(); this.saveLocal();
      this.showInfoDialog(npc, `🏆 Hadiah Rp10.000!\n\nTotal: Rp${s.money.toLocaleString('id-ID')}`);
    } else this.showInfoDialog(npc, `📋 Selesaikan 5 aktivitas. Progres: ${totalProgress}/5`);
  },
  readBook(bookId) {
    const books = {
      kisah_nabi: '📖 NABI MUHAMMAD ﷺ\n\nLahir di Mekkah 570 M. Hijrah ke Madinah 622 M. Wafat usia 63 tahun.',
      doa_harian: '🤲 DOA HARIAN\n\n1. Sebelum makan: Bismillah\n2. Sesudah makan: Alhamdulillah\n3. Sebelum tidur: Bismika Allahumma\n4. Bangun: Alhamdulillahilladzi ahyana',
      sejarah: '📚 SEJARAH ISLAM'
    };
    this.showInfoDialog(this.state.currentDialogNPC || {name:'Buku'}, books[bookId] || 'Buku tidak ditemukan');
    this.state.progress.ilmu++;
    this.saveLocal();
  },
  startQuran() {
    const s = this.state;
    s.currentActivity = 'quran'; s.currentSurah = 'Al-Fatihah'; s.currentAyat = 0;
    this.renderQuran();
    document.getElementById('quranOverlay').classList.add('active');
  },
  renderQuran() {
    const s = this.state;
    const surah = s.currentSurah;
    const ayat = Math.max(0, Math.min(QURAN_DATA[surah].length-1, s.currentAyat));
    s.currentAyat = ayat;
    document.getElementById('surahInfo').textContent = `Surah ${surah} — Ayat ${ayat+1} / ${QURAN_DATA[surah].length}`;
    document.getElementById('quranArabic').textContent = QURAN_DATA[surah][ayat].ar;
    document.getElementById('quranTranslation').textContent = QURAN_DATA[surah][ayat].id;
  },
  quranPrev() { if (this.state.currentAyat > 0) { this.state.currentAyat--; this.renderQuran(); } },
  quranNext() { const s = this.state; if (s.currentAyat < QURAN_DATA[s.currentSurah].length-1) { s.currentAyat++; this.renderQuran(); } },
  quranDone() {
    const s = this.state;
    document.getElementById('quranOverlay').classList.remove('active');
    s.currentActivity = null;
    s.progress.tilawah++; s.money += 500; s.tasks.tilawah = true;
    this.updateHUD(); this.showToast('✅ +1 Tilawah, +Rp500'); this.saveLocal();
  },
  startWriting() {
    const s = this.state;
    const materials = [
      {prompt:'Salin: Rukun Islam', material:'Rukun Islam: 1) Syahadat, 2) Salat, 3) Zakat, 4) Puasa, 5) Haji.'},
      {prompt:'Salin: Rukun Iman', material:'Rukun Iman: 1) Allah, 2) Malaikat, 3) Kitab, 4) Rasul, 5) Kiamat, 6) Qada Qadar.'}
    ];
    const pick = materials[Math.floor(Math.random()*materials.length)];
    document.getElementById('writePrompt').textContent = pick.prompt;
    document.getElementById('writeMaterial').textContent = pick.material;
    document.getElementById('writeInput').value = '';
    document.getElementById('writeOverlay').classList.add('active');
    s.currentActivity = 'writing';
  },
  writeCheck() { const i = document.getElementById('writeInput').value.trim(); if (!i) { this.showToast('❌ Belum ada'); return; } this.showToast(`📝 ${i.split(' ').length} kata`); },
  writeSave() { this.showToast('💾 Tersimpan'); },
  writeClear() { document.getElementById('writeInput').value = ''; },
  writeDone() {
    const s = this.state;
    document.getElementById('writeOverlay').classList.remove('active');
    s.currentActivity = null;
    s.progress.menulis++; s.money += 300; s.tasks.menulis = true;
    this.updateHUD(); this.showToast('✅ +1 Menulis, +Rp300'); this.saveLocal();
  },
  startMemorization() {
    this.state.currentActivity = 'mic';
    document.getElementById('micInfo').textContent = 'Mikrofon akan diminta.';
    document.getElementById('micOverlay').classList.add('active');
  },
  async micStart() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      this.state._micStream = stream;
      const ctx = new (window.AudioContext||window.webkitAudioContext)();
      this.state._micCtx = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      this.state._micAnalyser = analyser;
      this.state._micRecording = true;
      document.getElementById('btnMicStart').style.display='none';
      document.getElementById('btnMicStop').style.display='inline-block';
      document.getElementById('micInfo').textContent = '🎤 Baca hafalan...';
      const data = new Uint8Array(analyser.fftSize);
      const loop = () => {
        if (!this.state._micRecording) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i=0;i<data.length;i++) sum += Math.abs(data[i]-128);
        document.getElementById('micLevelFill').style.width = Math.min(100, sum/data.length*3) + '%';
        requestAnimationFrame(loop);
      };
      loop();
    } catch(e) { this.showToast('❌ Mic tidak tersedia'); }
  },
  micStop() {
    this.state._micRecording = false;
    if (this.state._micStream) this.state._micStream.getTracks().forEach(t=>t.stop());
    if (this.state._micCtx) this.state._micCtx.close();
    document.getElementById('micLevelFill').style.width='0%';
    document.getElementById('btnMicStart').style.display='inline-block';
    document.getElementById('btnMicStop').style.display='none';
    document.getElementById('micInfo').textContent = '✅ Selesai.';
    this.state.progress.hafalan++; this.state.money += 800; this.state.tasks.hafalan = true;
    this.updateHUD(); this.showToast('✅ +1 Hafalan, +Rp800'); this.saveLocal();
  },
  micClose() {
    if (this.state._micRecording) this.micStop();
    document.getElementById('micOverlay').classList.remove('active');
    this.state.currentActivity = null;
  },
  startPrayer() {
    this.showToast('🕌 Salat berjamaah...');
    setTimeout(()=>{
      this.state.progress.disiplin++; this.state.money += 400; this.state.tasks.sholat = true;
      this.updateHUD(); this.showToast('✅ +1 Disiplin, +Rp400'); this.saveLocal();
    }, 3000);
  },
  startReading() {
    this.state.currentActivity = 'quran';
    this.state.currentSurah = 'Al-Ikhlas';
    this.state.currentAyat = 0;
    this.renderQuran();
    document.getElementById('quranOverlay').classList.add('active');
  },

  // ============================================================
  // MABAR
  // ============================================================
  openMabar() {
    initFirebaseMabar();
    if (!firebaseMabarReady) { this.showToast('❌ Firebase tidak tersedia'); return; }
    document.getElementById('mabarModal').classList.add('active');
    if (this.state.currentRoomCode) {
      document.getElementById('mabarIdle').style.display = 'none';
      document.getElementById('mabarInRoom').style.display = 'block';
      this.updateRoomPlayersUI();
    } else {
      document.getElementById('mabarIdle').style.display = 'block';
      document.getElementById('mabarInRoom').style.display = 'none';
      document.getElementById('mabarCodeInput').value = '';
    }
    document.getElementById('mabarStatus').style.display = 'none';
  },
  closeMabar() { document.getElementById('mabarModal').classList.remove('active'); },
  async createRoom() {
    if (this.state._mabarBusy) return;
    this.state._mabarBusy = true;
    try {
      initFirebaseMabar();
      if (!firebaseMabarReady) return;
      let code, att=0, ex=true;
      while (ex && att<10) {
        code = Math.floor(100000+Math.random()*900000).toString();
        try { const s = await mabarDB.ref('rooms/'+code).once('value'); ex = s.exists(); } catch(e) { ex=false; }
        att++;
      }
      if (ex) { this.showToast('❌ Gagal buat room'); return; }
      const st = document.getElementById('mabarStatus');
      st.style.display = 'block'; st.textContent = '⏳ Membuat room...';
      const nick = this.state.nickname || 'Murid';
      const myId = this.state.anonymousUserId;
      await mabarDB.ref('rooms/'+code).set({createdAt:Date.now(), host:myId, hostName:nick, status:'waiting'});
      await mabarDB.ref('rooms/'+code+'/players/'+myId).set({
        nickname:nick, accountId: this.state.accountId,
        joinedAt:Date.now(), gender:this.state.gender, outfit:this.state.outfit, hat:this.state.hat, age:this.state.age||'remaja', jualan:this.state.jualanItems, role:'host'
      });
      this.state.currentRoomCode = code;
      this.state.roomHostId = myId;
      this.state.isHost = true;
      this.showToast('👑 Room dibuat! Kamu HOST');
      this.listenToRoom(code);
      this.showRoomUI(code);
    } catch(e) { this.showToast('❌ Gagal: '+e.message); }
    finally { this.state._mabarBusy = false; }
  },
  async joinRoom() {
    if (this.state._mabarBusy) return;
    this.state._mabarBusy = true;
    try {
      initFirebaseMabar();
      if (!firebaseMabarReady) return;
      const code = document.getElementById('mabarCodeInput').value.trim().toUpperCase();
      if (!code || code.length !== 6) { this.showToast('❌ Masukkan 6 digit'); return; }
      const st = document.getElementById('mabarStatus');
      st.style.display = 'block'; st.textContent = '⏳ Memeriksa...';
      const snap = await mabarDB.ref('rooms/'+code).once('value');
      if (!snap.exists()) { st.textContent = '❌ Room tidak ada'; return; }
      const roomData = snap.val();
      const players = roomData.players || {};
      const playerCount = Object.keys(players).length;
      if (playerCount >= 5) { st.textContent = '❌ Room PENUH (maks 5)'; return; }
      const nick = this.state.nickname || 'Murid';
      const myId = this.state.anonymousUserId;
      await mabarDB.ref('rooms/'+code+'/players/'+myId).set({
        nickname:nick, accountId: this.state.accountId,
        joinedAt:Date.now(), gender:this.state.gender, outfit:this.state.outfit, hat:this.state.hat, age:this.state.age||'remaja', jualan:this.state.jualanItems, role:'player'
      });
      this.state.currentRoomCode = code;
      this.state.roomHostId = roomData.host;
      this.state.isHost = (roomData.host === myId);
      this.showToast('✅ Masuk room '+code);
      this.listenToRoom(code);
      this.showRoomUI(code);
    } catch(e) { this.showToast('❌ Gagal'); }
    finally { this.state._mabarBusy = false; }
  },
  listenToRoom(code) {
    if (this.state.roomPlayersListener) this.state.roomPlayersListener.off();
    this.state.roomPlayersListener = mabarDB.ref('rooms/'+code);
    this.state.roomPlayersListener.on('value', (snap) => {
      const roomData = snap.val();
      if (!roomData) return;
      this.state.roomPlayers = roomData.players || {};
      this.state.roomHostId = roomData.host;
      this.state.isHost = (roomData.host === this.state.anonymousUserId);
      this.updateRoomPlayersUI();
      if (roomData.status === 'playing' && !this.state.mabarActive) this.enterMabarGame();
    });
  },
  showRoomUI(code) {
    document.getElementById('mabarIdle').style.display = 'none';
    document.getElementById('mabarInRoom').style.display = 'block';
    document.getElementById('mabarRoomCode').textContent = code;
    document.getElementById('mabarRoomStatus').textContent = '✅ '+code;
    const roleEl = document.getElementById('mabarRoomRole');
    if (roleEl) {
      roleEl.innerHTML = this.state.isHost
        ? '👑 <b style="color:#ffd700">KAMU HOST</b>'
        : '<b style="color:#7cf0b0">PEMAIN</b>';
    }
    const hudRoom = document.getElementById('hudRoom');
    hudRoom.style.display = 'flex';
    hudRoom.textContent = '🎮 Room: '+code;
    this.updateRoomPlayersUI();
  },
  updateRoomPlayersUI() {
    const list = document.getElementById('mabarPlayersList');
    if (!list) return;
    const p = this.state.roomPlayers || {};
    const e = Object.entries(p);
    if (e.length === 0) { list.innerHTML = '<div style="color:#888;text-align:center;padding:10px;font-size:12px">Belum ada pemain...</div>'; return; }
    const me = this.state.anonymousUserId;
    let html = `<div style="text-align:center;color:#22d3ee;font-size:12px;margin-bottom:6px">${e.length}/5 Pemain</div>`;
    e.sort((a,b)=>{
      if (a[0] === this.state.roomHostId) return -1;
      if (b[0] === this.state.roomHostId) return 1;
      return (a[1].joinedAt||0)-(b[1].joinedAt||0);
    }).forEach(([id,x]) => {
      const isMe = (id===me);
      const isHost = (id===this.state.roomHostId);
      const isDev = !!(x.isAdmin || x.role==='admin');
      const isVip = !!(x.isVip || x.vip || x.role==='vip' || x.role==='teacher');
      const nameText = this.escapeHtml(x.nickname||'Pemain');
      const roleTag = isDev ? `<span style="color:#67e8f9;font-weight:900;margin-right:5px">🧑‍💻 DEV: ${nameText}</span>` : (isVip ? `<span style="color:#d8b4fe;font-weight:900;margin-right:5px">💫VIP: ${nameText}</span>` : nameText);
      const hostBadge = isHost ? '<span class="room-host-badge">👑 HOST</span>' : '';
      let actions = '';
      if (!isMe) {
        actions = `<div class="player-actions">
          <button class="add-friend-mini" onclick="Game.addFriendFromRoom('${id}')">👥 ADD</button>
        </div>`;
      }
      html += `<div class="room-player-item${isMe?' self':''}${isHost?' host':''}">
        <span class="player-name">${isMe?'👤 (Kamu) ':'👥 '}${roleTag}${hostBadge}</span>
        ${actions}
      </div>`;
    });
    list.innerHTML = html;
    const btnStart = document.getElementById('btnStartMabar');
    if (btnStart) {
      if (this.state.isHost) {
        btnStart.style.display = 'block';
        if (e.length >= 2) {
          btnStart.textContent = '🚀 MULAI MABARNYA (' + e.length + '/5)';
          btnStart.disabled = false; btnStart.style.opacity = '1';
        } else {
          btnStart.textContent = '⏳ Menunggu pemain lain (min 2)';
          btnStart.disabled = true; btnStart.style.opacity = '0.5';
        }
      } else {
        btnStart.style.display = 'block';
        btnStart.textContent = '⏳ Menunggu HOST memulai...';
        btnStart.disabled = true; btnStart.style.opacity = '0.5';
      }
    }
  },
  escapeHtml(s) { return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]); },
  async startMabarSession() {
    if (!this.state.isHost) { this.showToast('❌ Hanya HOST'); return; }
    if (!this.state.currentRoomCode) return;
    const players = this.state.roomPlayers || {};
    if (Object.keys(players).length < 2) { this.showToast('❌ Minimal 2 pemain'); return; }
    try {
      await mabarDB.ref('rooms/'+this.state.currentRoomCode).update({ status: 'playing', startedAt: Date.now() });
      this.showToast('🚀 Memulai mabar!');
      this.closeMabar();
    } catch(e) { this.showToast('❌ Gagal'); }
  },
  async joinPublicServer() {
    const s = this.state;
    if (s.mabarActive) { this.showToast('Kamu sudah berada di server online.'); return; }
    if (s._publicJoinBusy) return;
    s._publicJoinBusy = true;
    const publicCode = 'PUBLIC_GLOBAL';
    const myId = s.anonymousUserId;
    const now = Date.now();
    this.showToast('⚡ Menyiapkan game dan menghubungkan server...');

    // Jalankan inisialisasi dunia dan koneksi server secara bersamaan agar waktu tunggu tidak berurutan.
    const worldPromise = s.started ? Promise.resolve() : this.startNew();
    const connectPromise = (async () => {
      initFirebaseMabar();
      if (!firebaseMabarReady || !mabarDB) throw new Error('Server online belum siap');
      if (s.accountId) { const accountSnap=await mabarDB.ref('accounts/'+s.accountId).once('value'); if ((accountSnap.val()||{}).banned===true) throw new Error('Akun ini diblokir dari Server Public. Hubungi Developer jika ini keliru.'); }
      const roomRef = mabarDB.ref('rooms/' + publicCode);
      const snap = await roomRef.once('value');
      const data = snap.val() || {};
      const allPlayers = data.players || {};
      // Buang pemain lama/putus koneksi agar avatar yang tertinggal tidak tampak seperti NPC.
      const staleIds = Object.entries(allPlayers)
        .filter(([pid, player]) => pid !== myId && player && now - (Number(player.lastActive || player.joinedAt) || 0) > 18000)
        .map(([pid]) => pid);
      if (staleIds.length) {
        const cleanup = {};
        staleIds.forEach(pid => { cleanup['players/' + pid] = null; });
        await roomRef.update(cleanup);
      }
      const activePlayers = Object.entries(allPlayers).filter(([pid, player]) =>
        !staleIds.includes(pid) && player && (pid === myId || now - (Number(player.lastActive || player.joinedAt) || 0) <= 18000)
      );
      if (!activePlayers.some(([pid]) => pid === myId) && activePlayers.length >= 20) {
        throw new Error('SERVER PUBLIC PENUH (maksimal 20 pemain). Coba lagi nanti.');
      }
      const playerRef = roomRef.child('players/' + myId);
      // Daftarkan penghapusan server-side SEBELUM menulis pemain agar koneksi putus
      // mendadak (tutup tab/aplikasi/jaringan) tidak meninggalkan avatar yatim.
      try { await playerRef.onDisconnect().remove(); } catch (disconnectError) { console.warn('onDisconnect setup:', disconnectError); }
      const playerData = {
        nickname:s.nickname || 'Player', joinedAt:now, lastActive:now, accountId:s.accountId || null, userId:s.userId || null, email:s.userEmail || null,
        gender:s.gender, outfit:s.outfit, hat:s.hat, age:s.age||'remaja', jualan:s.jualanItems || [],
        position:{x:-40,y:0,z:14}, rotation:Math.PI, role:s.isAdmin ? 'admin' : (s.isVip?'vip':'public-player'), isAdmin:!!s.isAdmin, isVip:!!s.isVip, sessionId:myId
      };
      // Server public dibatasi 20 pemain agar sinkronisasi tetap ringan di HP.
      const updates = {
        name:'SERVER PUBLIC GLOBAL', status:'playing', maxPlayers:20, unlimitedPlayers:false, public:true, updatedAt:now
      };
      await Promise.all([
        roomRef.update(updates),
        playerRef.set(playerData)
      ]);
      return { publicCode, data, activePlayers };
    })();

    try {
      const [_, joined] = await Promise.all([worldPromise, connectPromise]);
      s.currentRoomCode = joined.publicCode;
      s.roomHostId = joined.data.host || 'PUBLIC_GLOBAL';
      s.isHost = false;
      s.publicServerMode = true;
      const adminHud = document.getElementById('adminHudBtn'); if (adminHud) adminHud.classList.toggle('visible', !!s.isAdmin);
      s.roomPlayers = Object.fromEntries(joined.activePlayers);
      this.showToast('🌐 Terhubung ke SERVER PUBLIC GLOBAL!');
      this.enterMabarGame();
    } catch (e) {
      console.error('Public server join error', e);
      this.showToast('❌ ' + (e && e.message ? e.message : 'Gagal masuk server public. Periksa koneksi internet.'));
    } finally {
      s._publicJoinBusy = false;
    }
  },
  enterMabarGame() {
    const s = this.state;
    if (s.mabarActive) return;
    s.mabarActive = true;
    this.closeMabar();
    this.startMabarSync();
    this.subscribeToMabarPlayers();
    this.subscribeToNotifications();
    this.subscribeVoiceSignals();
    setTimeout(() => { this.playMabarIntro(); }, 300);
  },
  subscribeToMabarPlayers() {
    const s = this.state;
    const code = s.currentRoomCode;
    if (!code) return;
    const playersRef = mabarDB.ref('rooms/'+code+'/players');
    this.state._playersSubscriber = playersRef.on('value', (snap) => {
      const players = snap.val() || {};
      if (s.publicServerMode && mabarDB) {
        const now = Date.now();
        const stale = Object.entries(players).filter(([pid, data]) => pid !== s.anonymousUserId && data && now - (Number(data.lastActive || data.joinedAt) || 0) > 18000).map(([pid]) => pid);
        if (stale.length) {
          const cleanup = {};
          stale.forEach(pid => { cleanup[pid] = null; });
          playersRef.update(cleanup).catch(()=>{});
          stale.forEach(pid => { delete players[pid]; this.removeMabarPlayer(pid); });
        }
      }
      this.syncMabarPlayerObjects(players);
    });
  },
  syncMabarPlayerObjects(players) {
    const s = this.state;
    const myId = s.anonymousUserId;
    Object.keys(s.mabarPlayers).forEach(pid => {
      // Database is the source of truth: no matching record means the remote avatar must disappear.
      if (!players[pid] || pid === myId) this.removeMabarPlayer(pid);
    });
    Object.entries(players).forEach(([pid, data]) => {
      if (pid === myId) return;
      if (!data || !data.position) return;
      let mp = s.mabarPlayers[pid];
      if (!mp) {
        const chibi = this.createCharacter(Object.assign({
          gender: data.gender || 'male',
          hat: data.hat || 'peci_hitam',
          age: data.age || 'remaja',
          acc: 'none'
        }, this._outfitToOpts(data.outfit || 'seragam')));
        chibi.position.set(data.position.x, 0, data.position.z);
        chibi.rotation.y = data.rotation || 0;
        const isHostP = (pid === s.roomHostId);
        const isAdminP = data.isAdmin === true || data.role === 'admin';
        const isVipP = data.isVip === true || data.vip === true || data.role === 'vip' || data.role === 'teacher';
        const nameTag = this.createNameTag((data.nickname || 'Pemain'), isHostP, isAdminP, isVipP);
        nameTag.position.y = 3.7;
        chibi.add(nameTag);
        s.scene.add(chibi);
        mp = { obj: chibi, nameTag: nameTag, nickname: data.nickname || 'Pemain', walkPhase: 0, lastX: data.position.x, lastZ: data.position.z, _tx: data.position.x, _tz: data.position.z, _tT: performance.now(), _vx: 0, _vz: 0, _ty: (typeof data.position.y === 'number' ? data.position.y : 0), _rot: (data.rotation || 0), _jualan: data.jualan || [], _isHost: isHostP, _isAdmin: isAdminP, _isVip: isVipP };
        s.mabarPlayers[pid] = mp;
        try { this._applyRemoteEmote(mp, data); } catch (e) {}
      } else {
        const latestAdmin = data.isAdmin === true || data.role === 'admin';
        const latestVip = data.isVip === true || data.vip === true || data.role === 'vip' || data.role === 'teacher';
        const latestNickname = data.nickname || 'Pemain';
        if (mp._isAdmin !== latestAdmin || mp._isVip !== latestVip || mp.nickname !== latestNickname) {
          if (mp.nameTag) mp.obj.remove(mp.nameTag);
          mp.nameTag = this.createNameTag(latestNickname, pid === s.roomHostId, latestAdmin, latestVip);
          mp.nameTag.position.y = 3.7;
          mp.obj.add(mp.nameTag);
          mp._isAdmin = latestAdmin;
          mp._isVip = latestVip;
          mp.nickname = latestNickname;
        }
        const tx = data.position.x, tz = data.position.z;
        { /* simpan sampel posisi terbaru; gerakan dihaluskan per-frame di _updateRemotePlayers */
          const nowT = performance.now();
          if (mp._tx === undefined) { mp._tx = tx; mp._tz = tz; mp._tT = nowT; mp._vx = 0; mp._vz = 0; }
          else if (Math.hypot(tx - mp._tx, tz - mp._tz) > 0.001) {
            const dts = (nowT - mp._tT) / 1000;
            if (dts > 0.02 && dts < 1) { mp._vx = (tx - mp._tx) / dts; mp._vz = (tz - mp._tz) / dts; } else { mp._vx = 0; mp._vz = 0; }
            mp._tx = tx; mp._tz = tz; mp._tT = nowT;
          }
          if (typeof data.position.y === 'number') mp._ty = data.position.y;
        }
        this._applyRemoteEmote(mp, data);
        mp.lastX = tx; mp.lastZ = tz;
        mp._jualan = data.jualan || [];
        if (typeof data.rotation === 'number') mp._rot = data.rotation;
        if (data.micOn !== mp._micOn) {
          mp._micOn = data.micOn;
          if (mp.nameTag && !mp._isAdmin) mp.nameTag.material.color = data.micOn ? new THREE.Color(0x00ff00) : new THREE.Color(0xffffff);
        }
      }
    });
  },
  createNameTag(nickname, isHost, isAdmin, isVip=false) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0,0,0,128);
    if (isAdmin) {
      grad.addColorStop(0, 'rgba(45,35,0,0.96)');
      grad.addColorStop(1, 'rgba(18,18,0,0.96)');
    } else if (isVip) {
      grad.addColorStop(0, 'rgba(75,35,120,0.96)');
      grad.addColorStop(1, 'rgba(35,15,65,0.96)');
    } else if (isHost) {
      grad.addColorStop(0, 'rgba(120,20,20,0.9)');
      grad.addColorStop(1, 'rgba(60,10,10,0.9)');
    } else {
      grad.addColorStop(0, 'rgba(0,0,0,0.85)');
      grad.addColorStop(1, 'rgba(0,50,30,0.85)');
    }
    ctx.fillStyle = grad; ctx.fillRect(0,0,512,128);
    ctx.strokeStyle = isAdmin ? '#ffd700' : (isVip ? '#c4b5fd' : (isHost ? '#fbbf24' : '#ffd700'));
    ctx.lineWidth = 6; ctx.strokeRect(3,3,506,122);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (isAdmin) {
      // Tag Developer memakai format yang diminta.
      const badge = '🧑‍💻 DEV:';
      const playerName = String(nickname || 'Developer');
      ctx.font = 'bold 27px Arial';
      const badgeWidth = ctx.measureText(badge).width;
      ctx.font = 'bold 30px Arial';
      const nameWidth = ctx.measureText(playerName).width;
      const total = badgeWidth + 8 + nameWidth;
      const x = (512 - total) / 2;
      ctx.textAlign = 'left';
      ctx.font = 'bold 34px Arial'; ctx.fillStyle = '#ffd700';
      ctx.fillText(badge, x, 64);
      ctx.font = 'bold 32px Arial'; ctx.fillStyle = '#ffffff';
      ctx.fillText(playerName, x + badgeWidth + 8, 64);
    } else if (isVip) {
      ctx.fillStyle = '#e9d5ff';
      ctx.font = 'bold 42px Arial';
      ctx.fillText('💫VIP: ' + nickname, 256, 64);
    } else {
      ctx.fillStyle = isHost ? '#fbbf24' : '#ffd700';
      ctx.font = 'bold 44px Arial';
      ctx.fillText((isHost ? '👑 ' : '') + nickname, 256, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({map: tex, transparent:true, depthTest:false, color:0xffffff});
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(isAdmin ? 3.5 : (isVip ? 3.3 : 2.8), 0.7, 1);
    return sprite;
  },
  removeMabarPlayer(pid) {
    const s = this.state;
    const mp = s.mabarPlayers[pid];
    if (mp) { if (mp.obj) s.scene.remove(mp.obj); delete s.mabarPlayers[pid]; }
  },
  startMabarSync() {
    const s = this.state;
    if (s.mabarPositionInterval) clearInterval(s.mabarPositionInterval);
    s.mabarPositionInterval = setInterval(() => {
      if (!s.mabarActive || !s.currentRoomCode || !s.playerObj) return;
      if (s.paused && s.publicServerMode) return;
      const pos = s.playerObj.position, rot = s.playerObj.rotation.y;
      const moved = Math.abs(pos.x - s.mabarLastSendPos.x) > 0.03 || Math.abs(pos.z - s.mabarLastSendPos.z) > 0.03;
      const turned = Math.abs(rot - (s._mabarLastRot || 0)) > 0.08;
      /* kirim saat bergerak/berputar, plus satu kali lagi saat berhenti agar posisi akhir akurat */
      if (moved || turned || s._mabarWasMoving) {
        s._mabarWasMoving = moved;
        s._mabarLastRot = rot;
        s.mabarLastSendPos = {x: pos.x, z: pos.z};
        mabarDB.ref('rooms/'+s.currentRoomCode+'/players/'+s.anonymousUserId).update({
          position: {x: pos.x, z: pos.z, y: pos.y},
          rotation: rot,
          micOn: !!(s._lm && s._lm.on), lastActive: Date.now()
        }).catch(()=>{});
      }
    }, 120);
    mabarDB.ref('rooms/'+s.currentRoomCode+'/players/'+s.anonymousUserId).update({
      position: {x: s.playerObj.position.x, z: s.playerObj.position.z, y: s.playerObj.position.y},
      rotation: s.playerObj.rotation.y,
      nickname: s.nickname, gender: s.gender, outfit: s.outfit, hat: s.hat, age: s.age || 'remaja',
      isAdmin: !!s.isAdmin, isVip: !!s.isVip, isTeacher: !!s.vipTeacher, accountId:s.accountId||null, userId:s.userId||null, email:s.userEmail||null, role: s.isAdmin ? 'admin' : (s.vipTeacher ? 'teacher' : (s.isVip ? 'vip' : 'public-player')),
      micOn: !!(s._lm && s._lm.on), jualan: s.jualanItems, lastActive: Date.now()
    }).catch(()=>{});
    if (s.mabarHeartbeatInterval) clearInterval(s.mabarHeartbeatInterval);
    s.mabarHeartbeatInterval = setInterval(() => {
      if (!s.mabarActive || !s.currentRoomCode || !mabarDB) return;
      // Saat dijeda, hapus avatar online supaya tidak tertinggal di dunia pemain lain.
      const ref = mabarDB.ref('rooms/'+s.currentRoomCode+'/players/'+s.anonymousUserId);
      if (s.paused && s.publicServerMode) {
        ref.remove().catch(()=>{});
        return;
      }
      if (!s.playerObj) return;
      const pos = s.playerObj.position;
      ref.update({position:{x:pos.x,z:pos.z},rotation:s.playerObj.rotation.y,
        nickname:s.nickname,gender:s.gender,outfit:s.outfit,hat:s.hat,age:s.age||'remaja',isAdmin:!!s.isAdmin,isVip:!!s.isVip,isTeacher:!!s.vipTeacher,accountId:s.accountId||null,userId:s.userId||null,email:s.userEmail||null,role:s.isAdmin?'admin':(s.vipTeacher?'teacher':(s.isVip?'vip':'public-player')),
        micOn:!!(s._lm&&s._lm.on),jualan:s.jualanItems,lastActive:Date.now()}).catch(()=>{});
    }, 4000);
  },
  stopMabarSync() {
    if (this.state.mabarPositionInterval) {
      clearInterval(this.state.mabarPositionInterval);
      this.state.mabarPositionInterval = null;
    }
    if (this.state.mabarHeartbeatInterval) {
      clearInterval(this.state.mabarHeartbeatInterval);
      this.state.mabarHeartbeatInterval = null;
    }
  },
  async leaveRoom() {
    const c = this.state.currentRoomCode;
    this.state.publicServerMode = false;
    if (c && mabarDB) {
      try { await mabarDB.ref('rooms/'+c+'/players/'+this.state.anonymousUserId).remove(); } catch(e) {}
      try { await mabarDB.ref('rooms/'+c+'/voice/'+this.state.anonymousUserId).remove(); } catch(e) {}
    }
    if (this.state.roomPlayersListener) { this.state.roomPlayersListener.off(); this.state.roomPlayersListener = null; }
    if (this.state._playersSubscriber) { this.state._playersSubscriber.off(); this.state._playersSubscriber = null; }
    if (this.state._notifListener) { this.state._notifListener.off(); this.state._notifListener = null; }
    if (this.state.voice.signalsListener) { try{this.state.voice.signalsListener.off()}catch(e){} this.state.voice.signalsListener = null; }
    Object.keys(this.state.mabarPlayers).forEach(pid => this.removeMabarPlayer(pid));
    this.stopMabarSync();
    this.closeChat();
    this.closeNotif();
    this.state.currentRoomCode = null;
    this.state.roomPlayers = null;
    this.state.mabarActive = false;
    this.state.isHost = false;
    this.state.notifications = [];
    document.getElementById('hudRoom').style.display = 'none';
    document.getElementById('mabarIdle').style.display = 'block';
    document.getElementById('mabarInRoom').style.display = 'none';
    this.updateNotifBadge();
    this.showToast('🚪 Keluar room');
  },
  /* Gerakan & animasi jalan pemain lain: halus, berbasis waktu (dt), sama di semua perangkat */
  _updateRemotePlayers(dt) {
    const s = this.state, mps = s.mabarPlayers;
    if (!mps) return;
    const now = performance.now();
    const aPos = 1 - Math.exp(-dt * 14), aRot = 1 - Math.exp(-dt * 12), damp = Math.exp(-dt * 10);
    for (const pid in mps) {
      const mp = mps[pid], o = mp && mp.obj;
      if (!o || mp._tx === undefined) continue;
      if (o.userData._em && o.userData._em.k && o.userData._em.k.indexOf('swing') === 0) { mp.lastX = o.position.x; mp.lastZ = o.position.z; mp._walking = false; continue; }
      /* prediksi singkat searah kecepatan terakhir agar tidak terasa tertinggal, lalu memudar */
      const age = (now - mp._tT) / 1000;
      const ex = age < 0.12 ? age : 0.12 * Math.max(0, 1 - (age - 0.12) / 0.3);
      const gx = mp._tx + (mp._vx || 0) * ex, gz = mp._tz + (mp._vz || 0) * ex;
      const ox = o.position.x, oz = o.position.z;
      const dx = gx - ox, dz = gz - oz;
      if (dx * dx + dz * dz > 36) { o.position.x = gx; o.position.z = gz; }
      else { o.position.x += dx * aPos; o.position.z += dz * aPos; }
      if (typeof mp._ty === 'number' && !o.userData._em) o.position.y += (mp._ty - o.position.y) * aPos;
      if (typeof mp._rot === 'number') o.rotation.y = this.lerpAngle(o.rotation.y, mp._rot, aRot);
      const speed = Math.hypot(o.position.x - ox, o.position.z - oz) / Math.max(dt, 0.001);
      if (speed > 0.35) {
        if (o.userData._em) this._emoteEnd(o);
        mp._walking = true;
        mp.walkPhase += speed * dt * 3.8;
        this.animateWalk(o, mp.walkPhase, speed > 4.8);
      } else if (mp._walking && !o.userData._em) {
        const u = o.userData;
        if (u.legL) {
          u.legL.rotation.x *= damp; u.legR.rotation.x *= damp;
          if (u.armL) u.armL.rotation.x *= damp;
          if (u.armR) u.armR.rotation.x *= damp;
          if (Math.abs(u.legL.rotation.x) < 0.01) { u.legL.rotation.x = u.legR.rotation.x = 0; if (u.armL) u.armL.rotation.x = 0; if (u.armR) u.armR.rotation.x = 0; mp._walking = false; }
        } else mp._walking = false;
      }
      mp.lastX = o.position.x; mp.lastZ = o.position.z;
    }
  },
  lerpAngle(a, b, t) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI*2;
    while (d < -Math.PI) d += Math.PI*2;
    return a + d * t;
  },

  toggleFlashlight() {
    const s = this.state;
    s.flashlight = !s.flashlight;
    const bH = document.getElementById('flashlightBtn');
    const bT = document.getElementById('btnFlashlight');
    if (s.flashlight) {
      if (!s.playerObj) return;
      if (!s.flashlightSpot) {
        s.flashlightSpot = new THREE.SpotLight(0xffeeaa, 3.5, 30, Math.PI/5, 0.4, 1.5);
        s.scene.add(s.flashlightSpot);
        s.flashlightSpot.target = new THREE.Object3D();
        s.scene.add(s.flashlightSpot.target);
      }
      if (!s.flashlightPoint) {
        s.flashlightPoint = new THREE.PointLight(0xffeeaa, 1.5, 12, 1.5);
        s.scene.add(s.flashlightPoint);
      }
      s.flashlightSpot.visible = true;
      s.flashlightPoint.visible = true;
      if (bH) bH.classList.add('active');
      if (bT) bT.classList.add('on');
      this.showToast('🔦 Nyala');
    } else {
      if (s.flashlightSpot) s.flashlightSpot.visible = false;
      if (s.flashlightPoint) s.flashlightPoint.visible = false;
      if (bH) bH.classList.remove('active');
      if (bT) bT.classList.remove('on');
      this.showToast('🔦 Mati');
    }
  },
  updateFlashlight() {
    const s = this.state;
    if (!s.flashlight || !s.playerObj) return;
    const p = s.playerObj;
    const f = new THREE.Vector3(Math.sin(p.rotation.y), 0, Math.cos(p.rotation.y));
    const h = new THREE.Vector3(p.position.x, p.position.y+2.7, p.position.z);
    if (s.flashlightSpot) {
      s.flashlightSpot.position.copy(h);
      s.flashlightSpot.target.position.set(h.x+f.x*8, 0.5, h.z+f.z*8);
      s.flashlightSpot.target.updateMatrixWorld();
    }
    if (s.flashlightPoint) s.flashlightPoint.position.copy(h);
  },

  playAdzan(name, type) {
    const s = this.state;
    if (s.adzanActive) return;
    s.adzanActive = true;
    const o = document.getElementById('adzanOverlay');
    const t = document.getElementById('adzanTitle');
    const ar = document.getElementById('adzanArab');
    const st = document.getElementById('adzanSubtitle');
    const tr = document.getElementById('adzanTrans');
    const au = document.getElementById('adzanAudio');
    const cues = window.ADZAN_CUES || [];
    t.textContent = `🕌 ADZAN ${name}`;
    ar.textContent = st.textContent = tr.textContent = '';
    o.classList.add('active');
    try { if (this.startJamaahPrayer) this.startJamaahPrayer(); } catch (e) { console.warn(e); }
    let done = false, mode = 'lead', shown = -2, t0 = 0, raf = 0, timers = [];
    const fx = (el, v) => { el.textContent = v; el.classList.remove('fx'); void el.offsetWidth; el.classList.add('fx'); };
    const show = (i) => {
      if (i === shown) return; shown = i;
      const c = cues[i];
      if (!c) { ar.textContent = st.textContent = tr.textContent = ''; return; }
      fx(ar, c[2]); fx(st, c[3]); fx(tr, c[4]);
    };
    const finish = () => {
      if (done) return; done = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout);
      if (au) { au.removeEventListener('ended', finish); au.removeEventListener('playing', onPlaying); try { au.pause(); } catch (_) {} }
      o.classList.remove('active'); s.adzanActive = false;
    };
    const onPlaying = () => { if (mode !== 'audio') { mode = 'audio'; } };
    const loop = () => {
      if (done) return;
      let time;
      if (mode === 'audio' && au) time = au.currentTime;
      else if (mode === 'timer') time = (performance.now() - t0) / 1000;
      else time = -1;
      let idx = -1;
      for (let i = 0; i < cues.length; i++) if (time >= cues[i][0] && time < cues[i][1]) { idx = i; break; }
      show(idx);
      const total = (au && isFinite(au.duration) && au.duration > 0) ? au.duration : 257.46;
      if (time >= total - 0.05) { finish(); return; }
      raf = requestAnimationFrame(loop);
    };
    /* bedug 3x (±2,7 dtk), lalu audio adzan diputar; subtitle mengikuti currentTime audio */
    timers.push(setTimeout(() => {
      if (done) return;
      t0 = performance.now();
      if (!au) { mode = 'timer'; return; }
      try { au.currentTime = 0; } catch (_) {}
      au.addEventListener('ended', finish); au.addEventListener('playing', onPlaying);
      let p; try { p = au.play(); } catch (e) { p = null; }
      if (p && p.catch) p.catch(() => { mode = 'timer'; t0 = performance.now(); });
      timers.push(setTimeout(() => { if (mode === 'lead') { mode = 'timer'; t0 = performance.now(); } }, 2500));
    }, 2800));
    raf = requestAnimationFrame(loop);
  },
  checkPrayerTime(rt) {
    const s = this.state;
    if (s.timeCycle !== 'realtime') return;
    PRAYER_SCHEDULE.forEach(p => {
      const k = `${rt.day}_${p.name}`;
      if (s.lastPrayerFired[k]) return;
      if (rt.hours === p.hour && rt.minutes === p.minute) {
        s.lastPrayerFired[k] = true;
        this.playAdzan(p.name, p.type);
      }
    });
  },
  updateGameTime(dt) {
    const s = this.state;
    let t, rt = this.getRealWorldTime();
    if (s.timeCycle === 'realtime' || !s.timeCycle) {
      s.gameTime = rt.totalMinutes + (rt.seconds/60);
      s.day = rt.day;
      s._adzanCheckAcc = (s._adzanCheckAcc || 0) + dt;
      if (s._adzanCheckAcc > 1) { s._adzanCheckAcc = 0; this.checkPrayerTime(rt); }
      t = s.gameTime;
    } else {
      t = TIME_CYCLES[s.timeCycle] || s.gameTime;
      s.gameTime = t;
      s.day = rt.day;
    }
    s.hudClockUpdate += dt;
    if (s.hudClockUpdate >= 1) {
      s.hudClockUpdate = 0;
      const hh = Math.floor(t/60), mm = Math.floor(t%60);
      let ic = '🕐';
      if (hh<5||hh>=19) ic='🌙'; else if (hh<11) ic='🌅'; else if (hh<15) ic='☀️'; else ic='🌇';
      if (s.weather === 'hujan') ic='🌧️'; else if (s.weather === 'mendung') ic='☁️';
      document.getElementById('hudTime').innerHTML = `${ic}<br>${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')} WIB`;
    }
    s._skyAcc = (s._skyAcc || 0) + dt;
    if (s._skyAcc < 2) return;
    s._skyAcc = 0;

    let sky, si, hi, sc, hs, hg, mv=false, sv=false;
    const C = (h) => this._getColor(h);
    const HX = (a, b, p) => new THREE.Color(a).lerp(new THREE.Color(b), p).getHex();
    // MALAM BIRU TERANG (blue night light) — tidak gelap
    const N = {sky:0x2a4a9c, si:0.62, hi:0.72, sc:0xb4ceff, hs:0xa8c0ff, hg:0x3a4f88};
    if (t < 5*60) { sky=C(N.sky); si=N.si; hi=N.hi; sc=C(N.sc); hs=N.hs; hg=N.hg; mv=true; sv=true; }
    else if (t < 6*60) { const p=(t-5*60)/60; sky=C(N.sky).clone().lerp(C(0xffaa77), p); si=N.si+p*(0.45-N.si); hi=N.hi+p*(0.3-N.hi); sc=C(N.sc).clone().lerp(C(0xffddaa), p); hs=HX(N.hs,0xffd9b0,p); hg=HX(N.hg,0x3a2a1a,p); mv=p<0.5; sv=p<0.5; }
    else if (t < 11*60) { sky=this._getColor(0x9fd6ff); si=1.0; hi=0.7; sc=this._getColor(0xffeebb); hs=0x9fd6ff; hg=0x88aa66; }
    else if (t < 15*60) { sky=this._getColor(0x87ceeb); si=1.3; hi=0.85; sc=this._getColor(0xffffff); hs=0xffffff; hg=0x88aa66; }
    else if (t < 17*60) { const p=(t-15*60)/(2*60); sky=this._getColor(0x87ceeb).clone().lerp(this._getColor(0xffaa55), p); si=1.3-p*0.4; hi=0.85-p*0.2; sc=this._getColor(0xffffff).clone().lerp(this._getColor(0xff8844), p); hs=0xffaa66; hg=0x885522; }
    else if (t < 19*60) { const p=(t-17*60)/(2*60); sky=C(0xffaa55).clone().lerp(C(N.sky), p); si=0.9+p*(N.si-0.9); hi=0.65+p*(N.hi-0.65); sc=C(0xff8844).clone().lerp(C(N.sc), p); hs=HX(0xffaa66,N.hs,p); hg=HX(0x885522,N.hg,p); mv=p>0.5; sv=p>0.5; }
    else { sky=C(N.sky); si=N.si; hi=N.hi; sc=C(N.sc); hs=N.hs; hg=N.hg; mv=true; sv=true; }
    s._base = {sky: sky.clone(), si: si, hi: hi, sc: sc.clone(), hs: hs, hg: hg};
    this._applyWeatherLook();
    if (t >= 6*60 && t < 18*60) {
      const a = ((t-6*60)/(12*60))*Math.PI;
      s._sunOff.set(Math.cos(a)*50, Math.max(14, Math.sin(a)*60), 20);
      s.sun.visible = true;
    } else { s._sunOff.set(-30, 55, -20); s.sun.visible = true; }
    if (s.moon) { s.moon.visible = mv; if (mv) { const a=((t%(24*60))/(24*60))*Math.PI*2; s.moon.position.set(-40+Math.cos(a)*20,50,-30+Math.sin(a)*20); } }
    if (s.stars) { s.stars.visible = sv; if (sv) s.stars.rotation.y += 0.0002; }
    if (s._wx && s._wx.k > 0.5) { if (s.moon) s.moon.visible = false; if (s.stars) s.stars.visible = false; }
    const isNight = (t < 6*60 || t >= 18*60);
    s._isNight = isNight;
    if (!s._lightPool && s.interiorLights) {
      s.interiorLights.forEach(l => { if (l.light) { if (l.alwaysOn) { l.light.visible = true; return; } l.light.visible = isNight; if (isNight) l.light.intensity = 1.2; } });
    }
  },

  openAdminLogin() {
    initFirebaseAuth();
    document.getElementById('adminPanel').classList.add('active');
    document.getElementById('adminErr').textContent = '';
    const form = document.getElementById('adminLoginForm');
    const dash = document.getElementById('adminDashboard');
    if (this._adminUser && this._adminUser.email && this._adminUser.email.toLowerCase() === 'sendy@gmail.com') {
      form.style.display = 'none'; dash.style.display = 'block';
      document.getElementById('adminWelcome').textContent = '✅ Admin masuk: ' + this._adminUser.email;
      this.adminRefreshAccounts();
    } else { form.style.display = 'block'; dash.style.display = 'none'; }
  },
  closeAdminPanel() { document.getElementById('adminPanel').classList.remove('active'); },
  async submitAdminLogin() {
    const err = document.getElementById('adminErr');
    const btn = document.getElementById('adminLoginSubmit');
    err.textContent = '';
    if (!firebaseAuthReady || !authInstance) { initFirebaseAuth(); }
    if (!authInstance) { err.textContent = 'Firebase Auth belum tersedia.'; return; }
    const email = (document.getElementById('adminEmail').value || '').trim().toLowerCase();
    const password = document.getElementById('adminPassword').value || '';
    if (!email || !password) { err.textContent = 'Email dan password wajib diisi.'; return; }
    btn.disabled = true; btn.textContent = 'MEMVERIFIKASI...';
    try {
      const credential = await authInstance.signInWithEmailAndPassword(email, password);
      if (!credential.user || (credential.user.email || '').toLowerCase() !== 'sendy@gmail.com') {
        await authInstance.signOut();
        throw new Error('Akun ini bukan akun admin yang diizinkan.');
      }
      this._adminUser = credential.user;
      document.getElementById('adminLoginForm').style.display = 'none';
      document.getElementById('adminDashboard').style.display = 'block';
      document.getElementById('adminWelcome').textContent = '✅ Admin masuk: ' + credential.user.email;
      document.getElementById('adminPassword').value = '';
      this.adminRefreshAccounts();
    } catch(e) {
      let msg = e.message || 'Login gagal';
      if (msg.includes('wrong-password') || msg.includes('invalid-credential')) msg = 'Email atau password salah.';
      else if (msg.includes('user-not-found')) msg = 'Akun admin belum terdaftar di Firebase Auth.';
      err.textContent = '❌ ' + msg;
    } finally { btn.disabled = false; btn.textContent = 'MASUK SEBAGAI ADMIN'; }
  },
  async adminEnterPublicGame() {
    if (!this._adminUser || (this._adminUser.email || '').toLowerCase() !== 'sendy@gmail.com') {
      this.showToast('❌ Login admin diperlukan.');
      return;
    }
    // Sesi admin diarahkan hanya melalui tombol ini ke Server Public.
    this.state.isAdmin = true;
    this.state.userId = this._adminUser.uid || this.state.userId;
    this.state.userEmail = this._adminUser.email || this.state.userEmail;
    this.state.isLoggedIn = true;
    this.state.nickname = 'Sendy.M';
    this.state.gender = this.state.gender || 'male';
    this.closeAdminPanel();
    if (this.state.mabarActive && this.state.publicServerMode && mabarDB) {
      await mabarDB.ref('rooms/' + this.state.currentRoomCode + '/players/' + this.state.anonymousUserId).update({
        nickname: 'Sendy.M', isAdmin: true, role: 'admin', lastActive: Date.now()
      });
      this.showToast('🛡️ Tag ADMIN aktif di Server Public.');
      return;
    }
    await this.joinPublicServer();
  },
  openAdminTools() {
    if (!this.state.isAdmin || !this.state.publicServerMode || !this.state.mabarActive) { this.showToast('Menu Developer hanya tersedia untuk Admin di Server Public.'); return; }
    this.openAdminLogin();
  },
  async adminRefreshAccounts() {
    const box = document.getElementById('adminAccountsList');
    if (!box) return;
    if (!this._adminUser || (this._adminUser.email || '').toLowerCase() !== 'sendy@gmail.com') {
      box.textContent = 'Silakan login sebagai admin.'; return;
    }
    initFirebaseMabar();
    if (!mabarDB) { box.textContent = 'Database game belum siap. Periksa konfigurasi Firebase.'; return; }
    box.innerHTML = '<div class="admin-note">Memuat daftar akun dari database game...</div>';
    mabarDB.ref('accounts').once('value').then(async (snap) => {
      const users=[];
      snap.forEach(ch => {
        const a=ch.val()||{};
        users.push({
          uid:a.userId||'', email:a.email||'', name:a.nickname||a.displayName||(a.email||'').split('@')[0]||('Akun Game '+ch.key),
          accountId:a.accountId||ch.key, vip:a.vip===true||a.isVip===true||a.role==='vip',
          banned:a.banned===true, lastSeen:a.lastSeen||0
        });
      });
      // Tandai dan prioritaskan teman Developer agar cepat ditemukan.
      let developerFriends = {};
      const devAccountId = this.state.accountId;
      if (devAccountId) {
        try {
          const fs = await mabarDB.ref('accounts/'+devAccountId+'/friends').once('value');
          developerFriends = fs.val() || {};
        } catch (_) {}
      }
      users.forEach(u => { u.isDeveloperFriend = !!(developerFriends[u.accountId] || (u.uid && developerFriends[u.uid])); });
      users.sort((a,b) => Number(b.isDeveloperFriend)-Number(a.isDeveloperFriend) || a.name.localeCompare(b.name,'id'));
      this._adminAccountRows=users;
      if (!users.length) {
        box.innerHTML='<div class="admin-note">Belum ada akun game yang terdaftar pada mabarDB/accounts. Minta pemain login ke game dan pastikan proses pendaftaran akun berjalan.</div>';
        return;
      }
      box.innerHTML='<div class="admin-note">'+users.length+' akun game ditemukan. Email hanya muncul jika tersimpan pada data akun Firebase.</div>'+users.map((u,i)=>{
        const name=this.escapeHtml(u.name), email=this.escapeHtml(u.email||'Email belum tersimpan'), uid=this.escapeHtml(u.uid||'UID belum tertaut'), aid=this.escapeHtml(u.accountId||'Belum tertaut');
        return `<div class="admin-list-item${u.isDeveloperFriend?' dev-friend':''}"><div style="width:100%"><div class="admin-account-head"><span><b>${name}</b>${u.isDeveloperFriend?'<br><span class="admin-friend-label">👥 TEMAN DEVELOPER</span>':''}<br><span style="color:#9fd6ff">${email}</span><br><span style="color:#aaa">UID: ${uid}<br>ID Game: ${aid}</span></span><span style="color:${u.banned?'#f87171':u.vip?'#c4b5fd':'#86efac'};white-space:nowrap">${u.banned?'DIBAN':u.vip?'VIP':'AKTIF'}</span></div><div class="admin-account-actions"><button onclick="Game.adminChatPlayerByIndex(${i})">💬 CHAT PLAYER</button><button class="money" onclick="Game.adminGiveMoneyByIndex(${i})">💰 KIRIM UANG</button><button class="vip" onclick="Game.adminToggleVipByIndex(${i})">⭐ ${u.vip?'CABUT VIP':'JADIKAN VIP'}</button><button class="ban" onclick="Game.adminToggleBanByIndex(${i})">${u.banned?'♻️ BUKA BAN':'⛔ BAN PLAYER'}</button></div></div></div>`;
      }).join('');
    }).catch((e) => {
      console.error('Gagal memuat daftar akun admin:', e);
      box.innerHTML='<div class="admin-note">Gagal membaca mabarDB/accounts. Periksa Firebase Realtime Database Rules agar hanya admin yang terautentikasi dapat membaca daftar akun, lalu coba MUAT ULANG DAFTAR AKUN.</div>';
    });
  },
  async adminChatPlayerByIndex(i) {
    const u=(this._adminAccountRows||[])[i]; if(!u) return;
    const message=prompt('Kirim pesan ke '+(u.name||u.email||'player')+':'); if(!message||!message.trim()) return;
    try {
      initFirebaseMabar(); if(!mabarDB) throw new Error('Database game tidak tersedia');
      const adminAccountId=this.state.accountId||'admin';
      const messageId=String(Date.now())+'_'+String(u.accountId||u.uid||'player');
      const payload={from:adminAccountId,fromName:'🧑‍💻 DEV: Sendy.M',to:u.accountId||u.uid||'',toUid:u.uid||'',text:message.trim(),ts:Date.now(),messageId,isAdmin:true};
      if(u.accountId) {
        await mabarDB.ref('chats/'+[adminAccountId,u.accountId].sort().join('_')).push(payload);
        await mabarDB.ref('accounts/'+u.accountId+'/emailBox').push(payload);
      }
      if(u.uid) await mabarDB.ref('adminMessages/'+u.uid).push(payload);
      this.showToast('Pesan admin dikirim ke database.');
    } catch(e) { this.showToast('Gagal mengirim chat. Periksa Firebase Rules.'); }
  },
  async adminGiveMoneyByIndex(i) {
    const u=(this._adminAccountRows||[])[i]; if(!u) return;
    if(!u.accountId) { this.showToast('Akun ini belum tertaut ke ID akun game.'); return; }
    const raw=prompt('Nominal hadiah untuk '+u.name+' (Rp):','10000'); if(raw===null) return;
    const amount=Math.floor(Number(raw)); if(!Number.isFinite(amount)||amount<1||amount>1000000000){this.showToast('Nominal tidak valid.');return;}
    const reasons=['Apresiasi atas partisipasi dan dukungan','Penghargaan atas perilaku baik dan sportivitas','Hadiah kegiatan atau event sekolah','Bonus loyalitas pemain','Bantuan dan dukungan dari Developer','Lainnya'];
    const reasonChoice=prompt('Pilih alasan hadiah:\n1. Apresiasi atas partisipasi dan dukungan\n2. Penghargaan atas perilaku baik dan sportivitas\n3. Hadiah kegiatan atau event sekolah\n4. Bonus loyalitas pemain\n5. Bantuan dan dukungan dari Developer\n6. Lainnya','1');
    if(reasonChoice===null) return;
    const reasonIndex=Number(reasonChoice)-1;
    let reason=reasons[reasonIndex];
    if(reasonIndex===5) reason=(prompt('Masukkan alasan hadiah:','Terima kasih atas partisipasi Anda.')||'').trim();
    if(!reason || !reasons[reasonIndex]){this.showToast('Pilihan alasan tidak valid.');return;}
    const playerName=u.name||u.nickname||'Player';
    const formalMessage=`Dear ${playerName},\n\nKami baru saja mengirimkan hadiah uang sebesar Rp${amount.toLocaleString('id-ID')}.\nDengan alasan: ${reason}.\n\nSilakan buka Notifikasi MABAR untuk melakukan klaim hadiah. Hadiah hanya dapat diklaim satu kali.\n\nTerima kasih atas partisipasi Anda.\n\nHormat kami,\nDeveloper Schooll Muslim Simulator`;
    try {
      initFirebaseMabar();
      const giftRef=mabarDB.ref('accounts/'+u.accountId+'/adminGifts').push();
      await giftRef.set({amount,from:'Sendy.M',reason,createdAt:Date.now(),claimed:false});
      await mabarDB.ref('accounts/'+u.accountId+'/emailBox').push({from:'🧑‍💻 DEV: Sendy.M',fromName:'🧑‍💻 DEV: Sendy.M',text:formalMessage,ts:Date.now(),isAdmin:true,type:'gift_notice'});
      this.showToast('Hadiah dan surat pemberitahuan berhasil dikirim ke '+playerName+'.');
    }
    catch(e){this.showToast('Gagal mengirim hadiah/pesan. Periksa Firebase Rules.');}
  },
  async adminGrantVipByAccountId() {
    const admin=this._adminUser;
    if(!admin || (admin.email||'').toLowerCase()!=='sendy@gmail.com') { this.showToast('Login Developer diperlukan.'); return; }
    const input=document.getElementById('adminVipAccountId');
    const status=document.getElementById('adminVipIdStatus');
    const accountId=(input?.value||'').trim();
    if(!/^\d{6}$/.test(accountId)) { if(status) status.textContent='ID Akun harus terdiri dari 6 angka.'; this.showToast('ID Akun Game tidak valid.'); return; }
    try {
      initFirebaseMabar(); if(!mabarDB) throw new Error('Database game belum siap.');
      const accountRef=mabarDB.ref('accounts/'+accountId);
      const snap=await accountRef.once('value'); const account=snap.val();
      if(!account) { if(status) status.textContent='Akun dengan ID tersebut tidak ditemukan.'; this.showToast('Akun Game tidak ditemukan.'); return; }
      const uid=account.userId||'';
      const now=Date.now();
      await accountRef.update({vip:true,isVip:true,role:'vip',vipGrantedAt:now,vipGrantedBy:'Sendy.M'});
      if(uid && authDB) await authDB.ref('users/'+uid).update({role:'vip',isVip:true,vipGrantedAt:now,vipGrantedBy:'Sendy.M'});
      // Perbarui avatar pemain jika sedang online di server publik.
      const roomSnap=await mabarDB.ref('rooms/PUBLIC_GLOBAL/players').once('value');
      const roomUpdates={};
      roomSnap.forEach(ch=>{const player=ch.val()||{}; if(player.accountId===accountId || (uid && player.userId===uid)) roomUpdates[ch.key]={...player,isVip:true,role:player.isAdmin?'admin':'vip'};});
      if(Object.keys(roomUpdates).length) await mabarDB.ref('rooms/PUBLIC_GLOBAL/players').update(roomUpdates);
      // Simpan notifikasi pada akun penerima agar langsung diterima oleh listener MABAR.
      await accountRef.child('mabarNotifications').push({type:'admin_vip_granted',title:'⭐ SELAMAT! KAMU MENDAPATKAN VIP',body:'Developer telah memberikan status VIP kepada akun Anda. Tag nama VIP dan fitur VIP kini tersedia. Silakan masuk ulang jika status belum terlihat.',from:'🧑‍💻 DEV: Sendy.M',ts:now,read:false});
      if(status) status.textContent='Berhasil! VIP diberikan kepada '+(account.nickname||account.displayName||'Player')+' ('+accountId+').';
      if(input) input.value='';
      this.showToast('⭐ VIP berhasil diberikan. Notifikasi MABAR telah dikirim ke '+(account.nickname||'pemain')+'.');
      this.adminRefreshAccounts();
    } catch(e) { console.error('adminGrantVipByAccountId',e); if(status) status.textContent='Gagal memberikan VIP. Periksa Firebase Rules.'; this.showToast('Gagal memberikan VIP. Periksa Firebase Rules.'); }
  },
  async adminToggleVipByIndex(i) {
    const u=(this._adminAccountRows||[])[i]; if(!u) return;
    if(!u.uid && !u.accountId){this.showToast('Akun belum memiliki UID atau ID game.');return;}
    const makeVip=!u.vip;
    try {
      if(u.uid) await authDB.ref('users/'+u.uid).update({role:makeVip?'vip':'player',isVip:makeVip,updatedAt:Date.now()});
      if(u.accountId) {
        await mabarDB.ref('accounts/'+u.accountId).update({role:makeVip?'vip':'player',vip:makeVip,isVip:makeVip,updatedAt:Date.now()});
        const roomPlayers=await mabarDB.ref('rooms/PUBLIC_GLOBAL/players').once('value');
        const updates={}; roomPlayers.forEach(ch=>{const d=ch.val()||{};if(d.accountId===u.accountId || (u.uid&&d.userId===u.uid)) updates[ch.key]={...d,isVip:makeVip,role:makeVip?'vip':(d.isAdmin?'admin':'public-player')};});
        if(Object.keys(updates).length) await mabarDB.ref('rooms/PUBLIC_GLOBAL/players').update(updates);
      }
      this.showToast(makeVip?'Status VIP diberikan.':'Status VIP dicabut.'); this.adminRefreshAccounts();
    } catch(e){this.showToast('Gagal mengubah VIP. Periksa Firebase Rules.');}
  },
  async adminToggleBanByIndex(i) {
    const u=(this._adminAccountRows||[])[i]; if(!u) return;
    if(!u.accountId){this.showToast('Akun ini belum tertaut ke ID game.');return;}
    const banned=!u.banned;
    try {
      await mabarDB.ref('accounts/'+u.accountId).update({banned,banUpdatedAt:Date.now(),banBy:'Sendy.M'});
      if(this.state.currentRoomCode && mabarDB){
        const ps=await mabarDB.ref('rooms/'+this.state.currentRoomCode+'/players').once('value');
        const updates={}; ps.forEach(ch=>{const d=ch.val()||{};if(d.accountId===u.accountId || (u.uid&&d.userId===u.uid)) updates[ch.key]=banned?null:undefined;});
        Object.keys(updates).forEach(k=>{if(updates[k]===undefined)delete updates[k];}); if(Object.keys(updates).length) await mabarDB.ref('rooms/'+this.state.currentRoomCode+'/players').update(updates);
      }
      this.showToast(banned?'Status ban dicatat. Pemblokiran menyeluruh perlu validasi server.':'Ban dibuka.'); this.adminRefreshAccounts();
    } catch(e){this.showToast('Gagal mengubah ban. Periksa Firebase Rules.');}
  },
  openVipLogin() {
    initFirebaseAuth(); document.getElementById('vipPanel').classList.add('active'); document.getElementById('vipErr').textContent='';
    document.getElementById('vipLoginForm').style.display=this.state.isVip?'none':'block';
    document.getElementById('vipDashboard').style.display=this.state.isVip?'block':'none';
    if(this.state.isVip) document.getElementById('vipWelcome').textContent='⭐ VIP aktif: '+(this.state.userEmail||this.state.nickname);
  },
  closeVipPanel(){document.getElementById('vipPanel').classList.remove('active');},
  async submitVipLogin(){
    const err=document.getElementById('vipErr'); err.textContent=''; initFirebaseAuth();
    const email=(document.getElementById('vipEmail').value||'').trim().toLowerCase(), password=document.getElementById('vipPassword').value||'';
    if(!authInstance||!email||!password){err.textContent='Email dan password wajib diisi.';return;}
    try{
      const cred=await authInstance.signInWithEmailAndPassword(email,password); const uid=cred.user.uid;
      let vip=false, profile={}; if(authDB){const snap=await authDB.ref('users/'+uid).once('value');profile=snap.val()||{};vip=profile.role==='vip'||profile.isVip===true;}
      if(!vip && mabarDB){const as=await mabarDB.ref('accounts').orderByChild('userId').equalTo(uid).once('value');as.forEach(ch=>{const a=ch.val()||{};if(a.vip===true||a.role==='vip')vip=true;if(!this.state.accountId)this.state.accountId=ch.key;});}
      if(!vip){await authInstance.signOut();throw new Error('Akun ini belum diberi status VIP oleh Developer.');}
      this.state.userId=uid;this.state.userEmail=cred.user.email;this.state.isLoggedIn=true;this.state.isVip=true;this.state.nickname=cred.user.displayName||profile.nickname||email.split('@')[0];
      if(mabarDB && this.state.accountId) await mabarDB.ref('accounts/'+this.state.accountId).update({userId:uid,email:cred.user.email,nickname:this.state.nickname,isVip:true,vip:true,role:'vip'}).catch(()=>{});
      if(mabarDB && this.state.mabarActive && this.state.currentRoomCode) await mabarDB.ref('rooms/'+this.state.currentRoomCode+'/players/'+this.state.anonymousUserId).update({nickname:this.state.nickname,isVip:true,role:'vip'}).catch(()=>{});
      this.listenForDeveloperGiftsAndEmails();
      document.getElementById('vipLoginForm').style.display='none';document.getElementById('vipDashboard').style.display='block';document.getElementById('vipWelcome').textContent='⭐ VIP aktif: '+email;document.getElementById('vipPassword').value='';
    }catch(e){err.textContent='❌ '+(e.message||'Login VIP gagal');}
  },
  async vipToggleTeacher(){
    if(!this.state.isVip){this.showToast('Login VIP diperlukan.');return;}
    this.state.vipTeacher=!this.state.vipTeacher;
    if(this.state.mabarActive&&this.state.currentRoomCode&&mabarDB){await mabarDB.ref('rooms/'+this.state.currentRoomCode+'/players/'+this.state.anonymousUserId).update({role:this.state.vipTeacher?'teacher':(this.state.isAdmin?'admin':'public-player'),isVip:true,isTeacher:this.state.vipTeacher}).catch(()=>{});}
    this.showToast(this.state.vipTeacher?'Mode guru diaktifkan untuk sesi ini.':'Mode guru dinonaktifkan.');
  },
  async vipPlaceClassAtPlayer(){
    if(!this.state.isVip){this.showToast('Login VIP diperlukan.');return;}
    if(!this.state.playerObj||!this.state.scene){this.showToast('Masuk ke game terlebih dahulu.');return;}
    const p=this.state.playerObj.position; const group=new THREE.Group();
    const wallMat=new THREE.MeshLambertMaterial({color:0xe7dfc8}); const roofMat=new THREE.MeshLambertMaterial({color:0x8b4513});
    const floor=new THREE.Mesh(new THREE.BoxGeometry(6,0.2,5),new THREE.MeshLambertMaterial({color:0xc5a878}));floor.position.y=0.1;group.add(floor);
    const back=new THREE.Mesh(new THREE.BoxGeometry(6,2.8,0.18),wallMat);back.position.set(0,1.5,-2.4);group.add(back);
    [-2.9,2.9].forEach(x=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.18,2.8,5),wallMat);w.position.set(x,1.5,0);group.add(w);});
    const roof=new THREE.Mesh(new THREE.BoxGeometry(6.3,.25,5.3),roofMat);roof.position.y=3;group.add(roof);
    group.position.set(p.x,0,p.z);this.state.scene.add(group);this._vipClassrooms=this._vipClassrooms||[];this._vipClassrooms.push(group);
    if(this.state.mabarActive&&this.state.currentRoomCode&&mabarDB){mabarDB.ref('rooms/'+this.state.currentRoomCode+'/vipClassrooms').push({ownerUid:this.state.userId,ownerEmail:this.state.userEmail,x:p.x,z:p.z,createdAt:Date.now()}).catch(()=>{});}
    this.showToast('Kelas pribadi dibuat di posisi karakter. Untuk memilih tempat lain, pindah ke lokasi itu dahulu.');
  },
  async vipChatDeveloper(){
    if(!this.state.isVip){this.showToast('Login VIP diperlukan.');return;}
    const message=prompt('Pesan untuk Developer:');if(!message||!message.trim())return;
    try{initFirebaseMabar();await mabarDB.ref('developerChats/'+(this.state.userId||this.state.accountId||'vip')).push({from:this.state.userEmail||this.state.nickname,fromUid:this.state.userId||'',text:message.trim(),ts:Date.now()});this.showToast('Pesan terkirim ke kotak chat Developer.');}catch(e){this.showToast('Gagal mengirim pesan. Periksa Firebase Rules.');}
  },

  openAuth(m) {
    if (this.state.isLoggedIn) { this.startNew(); return; }
    initFirebaseAuth();
    document.getElementById('startMenu').classList.add('hidden');
    document.getElementById('authPanel').classList.add('active');
    this.switchAuth(m);
    document.getElementById('authErr').textContent = '';
  },
  closeAuth() {
    document.getElementById('authPanel').classList.remove('active');
    document.getElementById('startMenu').classList.remove('hidden');
  },
  switchAuth(m) {
    this._authMode = m;
    const isL = m==='login';
    document.getElementById('authTitle').textContent = isL?'MASUK':'DAFTAR';
    document.getElementById('tabLogin').classList.toggle('active', isL);
    document.getElementById('tabReg').classList.toggle('active', !isL);
    document.getElementById('authSubmit').textContent = isL?'MASUK':'DAFTAR';
    let h = '';
    if (!isL) h += '<input type="text" id="authName" placeholder="Nama Panggilan" maxlength="16">';
    h += '<input type="email" id="authEmail" placeholder="Email">';
    h += '<input type="password" id="authPass" placeholder="Password (min 6)">';
    document.getElementById('authFields').innerHTML = h;
    document.getElementById('authErr').textContent = '';
  },
  async loginWithGoogle() {
    const err = document.getElementById('authErr');
    const btn = document.getElementById('googleLoginBtn');
    err.textContent = '';
    initFirebaseAuth();
    initFirebaseMabar();
    if (!authInstance) { err.textContent = 'Firebase Authentication belum tersedia.'; return; }
    const oldText = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Menghubungkan ke Google...'; }
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');
      const credential = await authInstance.signInWithPopup(provider);
      const user = credential.user;
      const email = user.email || '';
      const fallbackName = (email.split('@')[0] || 'Player');
      let profile = {};
      try {
        const snap = await authDB.ref('users/' + user.uid).once('value');
        profile = snap.val() || {};
      } catch (_) {}
      const nickname = user.displayName || profile.nickname || fallbackName;
      if (!profile.email) {
        await authDB.ref('users/' + user.uid).update({
          email: email, nickname: nickname, createdAt: Date.now(), role: profile.role || 'player',
          isVip: profile.isVip === true, photoURL: user.photoURL || null, provider: 'google'
        });
      } else {
        await authDB.ref('users/' + user.uid).update({email: email, nickname: nickname, photoURL: user.photoURL || null, provider: 'google'});
      }
      this.state.userId = user.uid;
      this.state.userEmail = email;
      this.state.isLoggedIn = true;
      this.state.nickname = nickname;
      this.state.isVip = profile.role === 'vip' || profile.isVip === true;
      if (mabarDB && this.state.accountId) {
        await mabarDB.ref('accounts/' + this.state.accountId).update({
          email: email, userId: user.uid, uid: user.uid, nickname: nickname,
          displayName: nickname, accountId: this.state.accountId,
          photoURL: user.photoURL || null, lastSeen: Date.now()
        }).catch(() => {});
      }
      this.closeAuth();
      this.startNew();
    } catch (e) {
      let message = e.message || 'Login Google gagal.';
      if (e.code === 'auth/popup-closed-by-user') message = 'Jendela login Google ditutup sebelum selesai.';
      else if (e.code === 'auth/popup-blocked') message = 'Popup diblokir browser. Izinkan popup lalu coba lagi.';
      else if (e.code === 'auth/unauthorized-domain') message = 'Domain game belum diizinkan di Firebase Authentication.';
      else if (e.code === 'auth/operation-not-allowed') message = 'Provider Google belum diaktifkan di Firebase Authentication.';
      err.textContent = '❌ ' + message;
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = oldText; }
    }
  },
  async submitAuth() {
    const err = document.getElementById('authErr');
    err.textContent = '';
    if (!firebaseAuthReady) { err.textContent = '⚠️ Firebase Auth tidak tersedia'; return; }
    const em = document.getElementById('authEmail').value.trim();
    const pw = document.getElementById('authPass').value;
    const nEl = document.getElementById('authName');
    const nm = nEl ? nEl.value.trim() : '';
    if (!em || !pw) { err.textContent = 'Email & password wajib'; return; }
    if (pw.length < 6) { err.textContent = 'Password min 6 karakter'; return; }
    const btn = document.getElementById('authSubmit');
    btn.textContent = '⏳ Memproses...'; btn.disabled = true;
    try {
      if (this._authMode === 'login') {
        const c = await authInstance.signInWithEmailAndPassword(em, pw);
        this.state.userId = c.user.uid; this.state.userEmail = c.user.email; this.state.isLoggedIn = true;
        this.state.nickname = c.user.displayName || em.split('@')[0] || 'Player';
        try {
          const profileSnap = await authDB.ref('users/'+c.user.uid).once('value');
          const savedProfile = profileSnap.val() || {};
          this.state.nickname = c.user.displayName || savedProfile.nickname || this.state.nickname;
          this.state.isVip = savedProfile.role === 'vip' || savedProfile.isVip === true;
        } catch (_) {}
        if (mabarDB && this.state.accountId) await mabarDB.ref('accounts/'+this.state.accountId).update({email:em,userId:c.user.uid,nickname:this.state.nickname,displayName:this.state.nickname,accountId:this.state.accountId,lastSeen:Date.now()}).catch(()=>{});
      } else {
        const c = await authInstance.createUserWithEmailAndPassword(em, pw);
        if (nm) await c.user.updateProfile({displayName:nm});
        if (nm) this.state.nickname = nm;
        await authDB.ref('users/'+c.user.uid).set({email:em,nickname:nm||em.split('@')[0],createdAt:Date.now(),role:'player',isVip:false});
        if(mabarDB && this.state.accountId) await mabarDB.ref('accounts/'+this.state.accountId).update({email:em,userId:c.user.uid,nickname:nm||em.split('@')[0],accountId:this.state.accountId,lastSeen:Date.now()}).catch(()=>{});
        this.state.userId = c.user.uid; this.state.userEmail = em; this.state.isLoggedIn = true;
        this.state.nickname = nm || em.split('@')[0];
        if (mabarDB && this.state.accountId) await mabarDB.ref('accounts/'+this.state.accountId).update({nickname:this.state.nickname,displayName:this.state.nickname,email:em,userId:c.user.uid,accountId:this.state.accountId,lastSeen:Date.now()}).catch(()=>{});
      }
      this.closeAuth();
      this.startNew();
    } catch(e) {
      let m = e.message || 'Error';
      if (m.includes('user-not-found')) m = 'Email tidak terdaftar';
      else if (m.includes('wrong-password')) m = 'Password salah';
      else if (m.includes('email-already-in-use')) m = 'Email sudah terdaftar';
      else if (m.includes('invalid-email')) m = 'Format email salah';
      else if (m.includes('weak-password')) m = 'Password lemah';
      err.textContent = '❌ ' + m;
    }
    btn.textContent = this._authMode==='login'?'MASUK':'DAFTAR';
    btn.disabled = false;
  },
  async logout() {
    if (!confirm('Logout?')) return;
    try { if (this._flushSave) await this._flushSave(true); } catch (e) {}
    if (this.state.currentRoomCode) { try { await this.leaveRoom(); } catch (e) {} }
    try { if (authInstance) await authInstance.signOut(); } catch (e) {}
    try { localStorage.removeItem('sekolah_muslim_save'); localStorage.removeItem('sm_sesi'); } catch (e) {}
    location.reload();
  },
  async editNickname() {
    const current = this.state.nickname || 'Player';
    const entered = prompt('Masukkan nama panggilan yang ingin ditampilkan kepada pemain lain:', current);
    if (entered === null) return;
    const nick = entered.trim().replace(/[<>]/g,'').slice(0,20);
    if (!nick) { this.showToast('Nama panggilan tidak boleh kosong.'); return; }
    this.state.nickname = nick;
    try {
      if (mabarDB && this.state.accountId) await mabarDB.ref('accounts/'+this.state.accountId).update({nickname:nick,displayName:nick,lastSeen:Date.now()});
      if (mabarDB && this.state.mabarActive && this.state.currentRoomCode && this.state.anonymousUserId) {
        await mabarDB.ref('rooms/'+this.state.currentRoomCode+'/players/'+this.state.anonymousUserId).update({nickname:nick,lastActive:Date.now()});
      }
      if (authInstance && authInstance.currentUser) await authInstance.currentUser.updateProfile({displayName:nick}).catch(()=>{});
      this.showToast('Nama panggilan berhasil diperbarui: '+nick);
    } catch(e) { this.showToast('Nama di game diperbarui, tetapi sinkronisasi akun gagal.'); }
  },
  playOffline() {
    this.state.isLoggedIn = false;
    this.state.nickname = this.state.nickname || 'Murid';
    this.startNew();
  },

  _loadTips: [
    '<b>Tips:</b> Jangan lupa sholat tepat waktu untuk mendapat berkah.',
    '<b>Tips:</b> Belajar di kelas dan selesaikan misi untuk menambah uang jajan.',
    '<b>Tips:</b> Buka Buku Panduan untuk melihat semua fitur game.',
    '<b>Tips:</b> Ajak teman bermain bersama lewat tombol Mabar.',
    '<b>Tips:</b> Bacalah doa sebelum dan sesudah makan.'
  ],
  _setLoad(p) {
    const f = document.getElementById('loadbarFill'), t = document.getElementById('loadPct'), tip = document.getElementById('loadTip');
    if (f) f.style.width = p + '%';
    if (t) t.textContent = p + '%';
    if (tip) {
      const msg = p >= 100 ? '<b>Siap!</b> Selamat datang di sekolah.' :
        p >= 80 ? 'Mengatur kontrol dan tampilan…' :
        p >= 40 ? 'Membangun dunia sekolah…' :
        this._loadTips[Math.floor(Math.random()*this._loadTips.length)];
      tip.innerHTML = msg;
    }
  },

  async startNew() {
    if (!this.state.tasks['q_klaim_0']) setTimeout(() => this.showToast('⚔️ Ujian Murid Baru menunggu! Buka 📋 Misi.'), 8000);
    document.getElementById('startMenu').classList.add('hidden');
    document.getElementById('authPanel').classList.remove('active');
    document.getElementById('loader').classList.add('active');
    this._setLoad(10);
    await new Promise(r => {
      requestAnimationFrame(() => {
        this._setLoad(40);
        this.initWorld();
        requestAnimationFrame(() => {
          this._setLoad(80);
          this.setupControls();
          this.updateHUD();
          requestAnimationFrame(() => {
            this._setLoad(100);
            setTimeout(() => {
              document.getElementById('loader').classList.remove('active');
              document.getElementById('touchControls').style.display = 'block';
              document.getElementById('accountCard').classList.remove('show');
              document.getElementById('menuChatBtn').classList.remove('show');
              this.state.started = true;
              this.animate();
              this.playIntroAnimation();
              r();
            }, 100);
          });
        });
      });
    });
  },

  initWorld() {
    const c = document.getElementById('gameCanvas');
    const s = this.state;
    s.scene = new THREE.Scene();
    s.scene.background = this._getColor(0x9fd6ff);
    s.scene.fog = new THREE.Fog(0x9fd6ff, 60, 150);
    s.camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, 0.1, 500);
    s.camYaw = 0; s.camPitch = 0.35; s.camDist = s.camDist || 7;
    s.renderer = new THREE.WebGLRenderer({canvas:c, antialias:false, powerPreference:'high-performance'});
    s.renderer.setSize(innerWidth, innerHeight);
    s.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.0));
    s.renderer.shadowMap.enabled = true;
    s.renderer.shadowMap.type = THREE.PCFShadowMap;
    s.clock = new THREE.Clock();
    s.hemi = new THREE.HemisphereLight(0xffffff, 0x88aa66, 0.7);
    s.scene.add(s.hemi);
    s.sun = new THREE.DirectionalLight(0xfff0d0, 1.1);
    s._sunOff = new THREE.Vector3(30, 60, 20);
    s.sun.position.copy(s._sunOff);
    s.sun.castShadow = true;
    s.sun.shadow.mapSize.set(1024, 1024);
    s.sun.shadow.camera.left = -26; s.sun.shadow.camera.right = 26;
    s.sun.shadow.camera.top = 26; s.sun.shadow.camera.bottom = -26;
    s.sun.shadow.camera.near = 1; s.sun.shadow.camera.far = 320;
    s.sun.shadow.bias = -0.0005; s.sun.shadow.normalBias = 0.04;
    s.scene.add(s.sun);
    s.scene.add(s.sun.target);
    s.moon = new THREE.Mesh(new THREE.SphereGeometry(4,16,12), new THREE.MeshBasicMaterial({color:0xfff6d0, fog:false}));
    s.moon.add(new THREE.Mesh(new THREE.SphereGeometry(7.5,16,12), new THREE.MeshBasicMaterial({color:0xbcd4ff, transparent:true, opacity:0.2, fog:false, depthWrite:false})));
    s.moon.visible = false;
    s.scene.add(s.moon);
    const sg = new THREE.BufferGeometry();
    const pos = new Float32Array(150*3);
    for (let i=0;i<150;i++) {
      pos[i*3]=(Math.random()-0.5)*300;
      pos[i*3+1]=50+Math.random()*80;
      pos[i*3+2]=(Math.random()-0.5)*300;
    }
    sg.setAttribute('position', new THREE.BufferAttribute(pos,3));
    s.stars = new THREE.Points(sg, new THREE.PointsMaterial({color:0xffffff,size:1.3,fog:false}));
    s.stars.visible = false;
    s.scene.add(s.stars);
    this.buildClouds();
    this.buildGround();
    this.buildGate();
    this.buildFence();
    this.buildBanner();
    this.buildClassrooms();
    this.buildMabarClassroom();
    this.buildMasjid();
    this.buildMushola();
    this.buildWudu();
    this.buildLibrary();
    this.buildTeacherRoom();
    this.buildPrincipalRoom();
    this.buildCanteen();
    this.buildToilets();
    this.buildGarden();
    this.buildWoodHouses();
    this.buildVillage();
    this.createPlayer();
    this.createNPCs();
    window.addEventListener('resize', ()=>this.onResize());
    this.applyGraphics(s.gfx || 'default', true);
  },

  addBox(x,y,z,w,h,d,color,cast=true,recv=true) {
    const m = new THREE.Mesh(this._getBoxGeo(w,h,d), this._getMat(color));
    m.position.set(x,y,z);
    m.castShadow = cast; m.receiveShadow = recv;
    this.state.scene.add(m);
    return m;
  },
  addWall(x,y,z,w,h,d,color) {
    const m = this.addBox(x,y,z,w,h,d,color);
    this.state.collidables.push({position:{x,z}, w:w/2+0.3, d:d/2+0.3});
    return m;
  },
  addInteriorLight(x, y, z, intensity, color) {
    const light = new THREE.PointLight(color || 0xffddaa, intensity || 1.2, 16, 1.5);
    light.position.set(x, y, z);
    light.visible = false;
    this.state.scene.add(light);
    this.state.interiorLights.push({light});
    return light;
  },

  buildGate() {
    this.addWall(-6,3,18, 1.5,6,1.5, 0x0a7a4a);
    this.addWall( 6,3,18, 1.5,6,1.5, 0x0a7a4a);
    this.addBox(0,5.5,18, 14,1.8,0.3, 0xffd700);
    // Tulisan pada papan kuning gerbang sekolah.
    const gateCanvas = document.createElement('canvas');
    gateCanvas.width = 1400; gateCanvas.height = 180;
    const gctx = gateCanvas.getContext('2d');
    gctx.clearRect(0, 0, gateCanvas.width, gateCanvas.height);
    gctx.textAlign = 'center'; gctx.textBaseline = 'middle';
    gctx.font = 'bold 100px Arial, sans-serif';
    gctx.lineJoin = 'round'; gctx.strokeStyle = '#7a4a00'; gctx.lineWidth = 8;
    gctx.strokeText('SEKOLAH AL HIJRAH', 700, 90);
    gctx.fillStyle = '#15351f';
    gctx.fillText('SEKOLAH AL HIJRAH', 700, 90);
    const gateTexture = new THREE.CanvasTexture(gateCanvas);
    gateTexture.colorSpace = THREE.SRGBColorSpace;
    const gateText = new THREE.Mesh(
      new THREE.PlaneGeometry(12.8, 1.35),
      new THREE.MeshBasicMaterial({map: gateTexture, transparent: true, side: THREE.DoubleSide, depthWrite: false})
    );
    gateText.position.set(0, 5.5, 17.835);
    this.state.scene.add(gateText);
  },
  buildFence() {
    for (let i = 0; i < 8; i++) {
      this.addBox(-8 - i*1.2, 1, 18, 0.15, 2, 0.15, 0x8b5a2b);
      this.addBox(-8 - i*1.2 - 0.6, 1.6, 18, 1.3, 0.15, 0.1, 0x8b5a2b);
      this.addBox(-8 - i*1.2 - 0.6, 0.6, 18, 1.3, 0.15, 0.1, 0x8b5a2b);
      this.addBox(8 + i*1.2, 1, 18, 0.15, 2, 0.15, 0x8b5a2b);
      this.addBox(8 + i*1.2 + 0.6, 1.6, 18, 1.3, 0.15, 0.1, 0x8b5a2b);
      this.addBox(8 + i*1.2 + 0.6, 0.6, 18, 1.3, 0.15, 0.1, 0x8b5a2b);
    }
    this.state.collidables.push({position:{x:-13, z:18}, w:6.5, d:0.3});
    this.state.collidables.push({position:{x:13, z:18}, w:6.5, d:0.3});
    this.addBox(-18, 1.5, 18, 0.3, 3, 0.3, 0x5c3a1e);
    this.addBox(18, 1.5, 18, 0.3, 3, 0.3, 0x5c3a1e);
  },
  buildBanner() {
    const bx = -4, bz = 8;
    this.addBox(bx-3,1.5,bz, 0.3,3,0.3, 0x5c3a1e);
    this.addBox(bx+3,1.5,bz, 0.3,3,0.3, 0x5c3a1e);
    this.addBox(bx,3.1,bz, 6.5,0.2,0.3, 0x5c3a1e);
    this.addBox(bx,2.0,bz, 6,2.2,0.15, 0x8b5a2b);
    const cv = document.createElement('canvas');
    cv.width = 1024; cv.height = 384;
    const cx = cv.getContext('2d');
    cx.fillStyle = '#8b5a2b'; cx.fillRect(0,0,1024,384);
    cx.strokeStyle = '#ffd700'; cx.lineWidth = 14; cx.strokeRect(20,20,984,344);
    cx.fillStyle = '#ffd700'; cx.textAlign = 'center';
    cx.font = 'bold 44px Georgia'; cx.fillText('GAME DIBUAT OLEH:', 512, 150);
    cx.font = 'bold 80px Georgia'; cx.fillStyle = '#fff'; cx.fillText('SENDY MAULANA', 512, 255);
    const tex = new THREE.CanvasTexture(cv);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(6,2.2), new THREE.MeshBasicMaterial({map:tex}));
    plane.position.set(bx,2.0,bz+0.09);
    this.state.scene.add(plane);
  },
  /* ===== BANGUNAN v2 — helper dekorasi (tanpa tabrakan, tanpa bayangan) ===== */
  _getBasic(c, op) {
    this._basicCache = this._basicCache || {};
    const o = (op === undefined) ? 1 : op;
    const k = 'b_' + c + '_' + o;
    if (!this._basicCache[k]) this._basicCache[k] = new THREE.MeshBasicMaterial({color:c, transparent:o<1, opacity:o});
    return this._basicCache[k];
  },
  dBox(x,y,z,w,h,d,color,rx,ry,rz) {
    const m = new THREE.Mesh(this._getBoxGeo(w,h,d), this._getMat(color));
    m.position.set(x,y,z);
    if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
    this.state.scene.add(m);
    return m;
  },
  dGlow(x,y,z,w,h,d,color,op,rx,ry,rz) {
    const m = new THREE.Mesh(this._getBoxGeo(w,h,d), this._getBasic(color, op));
    m.position.set(x,y,z);
    if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
    this.state.scene.add(m);
    return m;
  },
  dCyl(x,y,z,rt,rb,h,color,seg,basic,rx,rz) {
    const sg = seg || 14;
    const geo = this._cgeo('dc_'+rt+'_'+rb+'_'+h+'_'+sg, () => new THREE.CylinderGeometry(rt,rb,h,sg));
    const m = new THREE.Mesh(geo, basic ? this._getBasic(color) : this._getMat(color));
    m.position.set(x,y,z);
    if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz;
    this.state.scene.add(m);
    return m;
  },
  dSph(x,y,z,r,color,basic,sx,sy,sz) {
    const geo = this._cgeo('ds_'+r, () => new THREE.SphereGeometry(r,12,8));
    const m = new THREE.Mesh(geo, basic ? this._getBasic(color) : this._getMat(color));
    m.position.set(x,y,z);
    if (sx !== undefined) m.scale.set(sx, sy, sz);
    this.state.scene.add(m);
    return m;
  },
  dSign(x,y,z,w,h,lines,o) {
    o = o || {};
    const pw = 512, ph = Math.max(64, Math.round(pw*h/w));
    const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph;
    const c = cv.getContext('2d');
    const r = o.round === undefined ? 20 : o.round;
    const bg = o.bg || ['#0f766e','#064e3b'];
    const grd = c.createLinearGradient(0,0,pw,ph);
    grd.addColorStop(0,bg[0]); grd.addColorStop(1,bg[1]);
    c.fillStyle = grd;
    c.beginPath(); c.moveTo(r,0); c.arcTo(pw,0,pw,ph,r); c.arcTo(pw,ph,0,ph,r); c.arcTo(0,ph,0,0,r); c.arcTo(0,0,pw,0,r); c.closePath(); c.fill();
    if (o.border) { c.lineWidth = 8; c.strokeStyle = o.border; c.stroke(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach((ln,i) => {
      const fs = ln.size || Math.round(ph/(n+0.7));
      c.font = (ln.weight||'bold')+' '+fs+'px '+(ln.font||'Arial, sans-serif');
      c.fillStyle = ln.color || '#fff';
      if (ln.glow) { c.shadowColor = ln.glow; c.shadowBlur = 16; } else { c.shadowBlur = 0; }
      c.fillText(ln.t, pw/2, ph*(i+0.5)/n + (ln.dy||0));
    });
    const tex = new THREE.CanvasTexture(cv);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({map:tex, transparent:true, side:THREE.DoubleSide}));
    m.position.set(x,y,z);
    if (o.rotY) m.rotation.y = o.rotY;
    this.state.scene.add(m);
    return m;
  },
  // jendela modern: bingkai + kaca + sekat (menghadap +z). cx,cy,cz = pusat di muka dinding
  dWindowZ(cx,cy,cz,w,h,glass,frame) {
    this.dBox(cx,cy,cz-0.04,w+0.3,h+0.3,0.12,frame||0x263238);
    this.dGlow(cx,cy,cz+0.03,w,h,0.05,glass||0x8fe3ff,0.85);
    this.dBox(cx,cy,cz+0.06,0.07,h,0.04,frame||0x263238);
    this.dBox(cx,cy,cz+0.06,w,0.07,0.04,frame||0x263238);
    this.dBox(cx,cy-h/2-0.2,cz+0.1,w+0.5,0.09,0.32,0xeceff1);
  },
  dDoorHandle(pivot, doorW) {
    const hd = new THREE.Mesh(this._getBoxGeo(0.08,0.5,0.1), this._getMat(0xe8b923));
    hd.position.set(doorW-0.22, 2, 0.12);
    pivot.add(hd);
    const hd2 = hd.clone(); hd2.position.z = -0.12; pivot.add(hd2);
  },
  dBush(x,z,s) {
    this.dBox(x,0.25*s,z,1.5*s,0.5*s,0.7*s,0x5d4037);
    this.dSph(x,0.75*s,z,0.55*s,0x2e9e57,false,1.4,0.9,0.8);
    this.dSph(x-0.35*s,0.85*s,z+0.05,0.15*s,0xff7aa2,false,1,1,1);
    this.dSph(x+0.3*s,0.95*s,z-0.05,0.15*s,0xffd54f,false,1,1,1);
  },

  buildClassrooms() {
    const bw=32, bh=5, bd=12;
    const WALL = 0xf4f0e6, DARK = 0x263238, TEAL = 0x14b8a6;
    // lantai kayu modern (sebelumnya langsung rumput)
    this.dBox(0, 0.05, -14, 31.6, 0.1, 11.7, 0xd8bd8f);
    this.dBox(0, 0.108, -14, 31.2, 0.012, 11.3, 0xe6cfa5);
    this.addWall(0, bh/2, -20, bw, bh, 0.6, WALL);
    this.addWall(-bw/2, bh/2, -14, 0.6, bh, bd, WALL);
    this.addWall( bw/2, bh/2, -14, 0.6, bh, bd, WALL);
    // atap datar modern berlapis
    this.addBox(0, bh+0.3, -14, bw+0.8, 0.5, bd+0.8, 0x2b3a42);
    this.addWall(-bw/6, 2, -14, 0.4, 4, bd, WALL);
    this.addWall( bw/6, 2, -14, 0.4, 4, bd, WALL);
    const classX = [-bw/3, 0, bw/3];
    const doorW = 2.4;
    classX.forEach((cx, ci) => {
      const segW = (bw/3 - doorW - 0.4)/2;
      this.addWall(cx - doorW/2 - segW/2, 2, -8, segW, 4, 0.4, WALL);
      this.addWall(cx + doorW/2 + segW/2, 2, -8, segW, 4, 0.4, WALL);
      this.addBox(cx, 4.5, -8, doorW, 1, 0.4, WALL);
      // jendela kaca besar di kiri-kanan pintu
      const off = doorW/2 + segW/2;
      this.dWindowZ(cx - off, 2.35, -7.8, segW-0.9, 1.75);
      this.dWindowZ(cx + off, 2.35, -7.8, segW-0.9, 1.75);
      // kusen pintu + papan nama
      this.dBox(cx-doorW/2-0.1, 2.05, -7.76, 0.18, 4.1, 0.16, DARK);
      this.dBox(cx+doorW/2+0.1, 2.05, -7.76, 0.18, 4.1, 0.16, DARK);
      this.dBox(cx, 4.12, -7.76, doorW+0.4, 0.16, 0.16, DARK);
      this.dSign(cx, 4.42, -7.77, 2.3, 0.5, [{t:'KELAS '+(ci+1), size:38, glow:'#5eead4'}], {bg:['#0f766e','#115e59'], border:'#5eead4'});
      // lampu dinding di atas kusen
      this.dGlow(cx, 3.96, -7.62, 1.2, 0.05, 0.05, 0xfff3b0);
    });
    classX.forEach((cx) => {
      const pivot = new THREE.Group();
      pivot.position.set(cx - doorW/2, 0, -8);
      const d = new THREE.Mesh(this._getBoxGeo(doorW,4,0.15), new THREE.MeshLambertMaterial({color:0x4e342e}));
      d.position.set(doorW/2, 2, 0);
      pivot.add(d);
      this.dDoorHandle(pivot, doorW);
      pivot.userData = {open:false, doorW, wallX:cx, wallZ:-8, dir:1};
      this.state.scene.add(pivot);
      this.state.doors.push(pivot);
      this.state.collidables.push({position:{x:cx,z:-8}, w:doorW/2+0.3, d:0.4, isDoor:true, doorRef:pivot});
      this.addInteriorLight(cx, 4.5, -14, 1.5, 0xfff2cc);
    });
    classX.forEach((cx) => {
      // dinding aksen belakang papan tulis
      this.dBox(cx, 2.5, -19.66, 9.4, 3.7, 0.06, TEAL);
      this.dBox(cx, 2.5, -19.57, 6.4, 2.3, 0.08, DARK);
      this.addBox(cx, 2.5, -19.55, 6, 2, 0.1, 0xfafafa);
      this.dBox(cx, 1.4, -19.42, 5.6, 0.08, 0.2, 0x90a4ae);
      this.dSign(cx, 3.25, -19.48, 2.6, 0.5, [{t:'بسم الله الرحمن الرحيم', size:34, color:'#065f46', font:'Georgia, serif'}], {bg:['rgba(255,255,255,0)','rgba(255,255,255,0)']});
      // jam dinding
      this.dCyl(cx+4.1, 3.9, -19.55, 0.36, 0.36, 0.08, 0x263238, 16, false, Math.PI/2);
      this.dCyl(cx+4.1, 3.9, -19.5, 0.3, 0.3, 0.06, 0xffffff, 16, true, Math.PI/2);
      this.dBox(cx+4.1, 3.97, -19.46, 0.03, 0.2, 0.02, 0x263238);
      this.dBox(cx+4.15, 3.9, -19.46, 0.16, 0.03, 0.02, 0x263238);
      // panel lampu LED langit-langit
      [-17, -14, -11].forEach(z => this.dGlow(cx, 4.98, z, 2.2, 0.06, 0.6, 0xfffbe6));
      // meja guru
      this.addBox(cx, 0.78, -18, 2.2, 0.12, 1.0, 0x5d4037);
      this.dBox(cx, 0.4, -18.4, 2.0, 0.76, 0.06, 0x3e2723);
      this.addBox(cx, 0.45, -18.9, 0.7, 0.1, 0.7, 0x1e88a8);
      this.dBox(cx, 0.8, -19.25, 0.7, 0.45, 0.06, 0x1e88a8);
      this.state.chairs.push({x:cx, z:-18.85, rotY:0, label:'Kursi guru'});
      for (let row=0; row<3; row++) {
        for (let col=0; col<3; col++) {
          const dx = cx - 2 + col*2, dz = -15.5 + row*2.2;
          this.addBox(dx, 0.75, dz-0.6, 1.4, 0.1, 0.9, 0xe8d3b0);
          this.dBox(dx, 0.38, dz-0.95, 1.3, 0.7, 0.05, 0x607d8b);
          this.addBox(dx, 0.45, dz+0.2, 0.7, 0.1, 0.7, 0x1e88a8);
          this.dBox(dx, 0.78, dz+0.52, 0.7, 0.42, 0.06, 0x1e88a8);
          this.state.chairs.push({x:dx, z:dz+0.2, rotY:Math.PI, label:'Kursi kelas'});
        }
      }
    });
    /* --- fasad luar --- */
    this.dBox(0, 0.3, -7.7, 32.8, 0.6, 0.3, 0x455a64);
    this.dBox(0, 4.84, -6.55, bw+1.6, 0.22, 2.2, 0x37474f);          // kanopi
    this.dGlow(0, 4.72, -5.48, bw+1.6, 0.05, 0.05, 0xfff3b0);
    this.dBox(0, 11.55, -8.95, 11, 1.2, 0.3, DARK);               // papan gedung di atap
    this.dSign(0, 11.55, -8.78, 10.4, 1.0, [{t:'GEDUNG KELAS', size:54, glow:'#5eead4'}, {t:'Belajar • Berakhlak • Berprestasi', size:20, color:'#a7f3d0'}], {bg:['#0f766e','#064e3b'], border:'#2dd4bf'});
    [-1,1].forEach(sd => {
      [-17, -11].forEach(z => {
        this.dBox(sd*16.33, 2.6, z, 0.08, 1.95, 2.55, DARK);
        this.dGlow(sd*16.38, 2.6, z, 0.05, 1.65, 2.25, 0x8fe3ff, 0.85);
        this.dBox(sd*16.4, 2.6, z, 0.04, 1.65, 0.07, DARK);
      });
      this.dBox(sd*16.35, 0.3, -14, 0.3, 0.6, 12.2, 0x455a64);
    });
    [-5.33, 5.33].forEach(x => this.dBush(x, -7.2, 1));
    [-14.8, 14.8].forEach(x => this.dBush(x, -7.2, 1));
    this.buildUpperFloor();
    this.buildFlagpole();
  },
  /* ===== LANTAI 2: Kelas 4-5-6, selasar berpagar, tangga luar, banner ===== */
  buildUpperFloor() {
    const s = this.state, FY = 5.6, UH = 4.6;
    const WALL = 0xf4f0e6, DARK = 0x263238, TEAL = 0x14b8a6, WOODC = 0x8b5a2b, WOODD = 0x5c3a1e, FLOOR = 0xd8bd8f;
    const bw = 32, doorW = 2.4;
    s.floors = s.floors || [];
    const wallU = (x, y, z, w, h, d, c) => { this.addBox(x, y, z, w, h, d, c); s.collidables.push({ position: { x: x, z: z }, w: w / 2 + 0.3, d: d / 2 + 0.3, lv: 'u' }); };
    const col = (x, z, w, d, lv) => s.collidables.push({ position: { x: x, z: z }, w: w, d: d, lv: lv });

    /* lantai atas + selasar depan */
    this.dBox(0, 5.585, -14, 31.4, 0.03, 11.4, FLOOR);
    this.dBox(0, 5.45, -6.275, 33.0, 0.3, 2.65, FLOOR);
    for (let i = -15; i <= 15; i++) this.dBox(i * 1.05, 5.603, -6.275, 0.025, 0.004, 2.65, 0xb8985f);
    this.dBox(0, 5.3, -4.93, 33.2, 0.5, 0.12, 0x455a64);
    s.floors.push({ x0: -16.3, x1: 16.3, z0: -20.2, z1: -4.95, y: FY });

    /* atap lantai 2 (menutupi selasar) */
    this.addBox(0, 10.4, -12.55, 34.2, 0.5, 15.7, 0x2b3a42);
    this.dBox(0, 10.82, -14, 30.8, 0.36, 10.4, 0x00897b);
    this.dGlow(0, 10.61, -4.68, 34.25, 0.07, 0.05, 0x2dd4bf);
    this.dBox(0, 9.98, -5.0, 33.4, 0.3, 0.3, DARK);                     // balok depan

    /* tiang selasar (tanah sampai atap) */
    [-15.9, -5.33, 5.33, 16.2].forEach(px => {
      this.dCyl(px, 5.05, -5.15, 0.17, 0.19, 10.1, 0xf4f0e6, 10);
      this.dBox(px, 0.15, -5.15, 0.55, 0.3, 0.55, 0x455a64);
      col(px, -5.15, 0.3, 0.3);
      col(px, -5.15, 0.3, 0.3, 'u');
    });

    /* dinding lantai 2 */
    wallU(0, FY + UH / 2, -20, bw, UH, 0.6, WALL);
    wallU(16, FY + UH / 2, -14, 0.6, UH, 12, WALL);
    wallU(-16, FY + UH / 2, -14, 0.6, UH, 12, WALL);
    [-bw / 6, bw / 6].forEach(x => wallU(x, FY + UH / 2, -14, 0.4, UH, 12, WALL));

    /* tiga kelas: Kelas 4, 5, 6 */
    const classX = [-bw / 3, 0, bw / 3];
    classX.forEach((cx, ci) => {
      const segW = (bw / 3 - doorW - 0.4) / 2, off = doorW / 2 + segW / 2;
      [-1, 1].forEach(sd => {
        wallU(cx + sd * off, FY + 2, -8, segW, 4, 0.4, WALL);
        this.addBox(cx + sd * off, FY + 4.3, -8, segW, 0.6, 0.4, WALL);
        this.dWindowZ(cx + sd * off, FY + 2.35, -7.8, segW - 0.9, 1.75);
      });
      this.addBox(cx, FY + 4.3, -8, doorW, 0.6, 0.4, WALL);
      this.dBox(cx - doorW / 2 - 0.1, FY + 2.05, -7.76, 0.18, 4.1, 0.16, DARK);
      this.dBox(cx + doorW / 2 + 0.1, FY + 2.05, -7.76, 0.18, 4.1, 0.16, DARK);
      this.dBox(cx, FY + 4.12, -7.76, doorW + 0.4, 0.16, 0.16, DARK);
      this.dSign(cx, FY + 4.42, -7.77, 2.3, 0.5, [{ t: 'KELAS ' + (ci + 4), size: 38, glow: '#5eead4' }], { bg: ['#0f766e', '#115e59'], border: '#5eead4' });
      this.dGlow(cx, FY + 3.96, -7.62, 1.2, 0.05, 0.05, 0xfff3b0);

      const pv = new THREE.Group();
      pv.position.set(cx - doorW / 2, FY, -8);
      const lf = new THREE.Mesh(this._getBoxGeo(doorW, 4, 0.15), new THREE.MeshLambertMaterial({ color: 0x4e342e }));
      lf.position.set(doorW / 2, 2, 0);
      pv.add(lf);
      this.dDoorHandle(pv, doorW);
      pv.userData = { open: false, doorW: doorW, wallX: cx, wallZ: -8, dir: 1 };
      s.scene.add(pv); s.doors.push(pv);
      s.collidables.push({ position: { x: cx, z: -8 }, w: doorW / 2 + 0.3, d: 0.4, isDoor: true, doorRef: pv, lv: 'u' });
      this.addInteriorLight(cx, FY + 4.0, -14, 1.5, 0xfff2cc);

      /* interior kelas */
      this.dBox(cx, FY + 2.5, -19.66, 9.4, 3.7, 0.06, TEAL);
      this.dBox(cx, FY + 2.5, -19.57, 6.4, 2.3, 0.08, DARK);
      this.addBox(cx, FY + 2.5, -19.55, 6, 2, 0.1, 0xfafafa);
      this.dBox(cx, FY + 1.4, -19.42, 5.6, 0.08, 0.2, 0x90a4ae);
      this.dSign(cx, FY + 3.25, -19.48, 2.6, 0.5, [{ t: 'بسم الله الرحمن الرحيم', size: 34, color: '#065f46', font: 'Georgia, serif' }], { bg: ['rgba(255,255,255,0)', 'rgba(255,255,255,0)'] });
      this.dCyl(cx + 4.1, FY + 3.9, -19.55, 0.36, 0.36, 0.08, 0x263238, 16, false, Math.PI / 2);
      this.dCyl(cx + 4.1, FY + 3.9, -19.5, 0.3, 0.3, 0.06, 0xffffff, 16, true, Math.PI / 2);
      this.dBox(cx + 4.1, FY + 3.97, -19.46, 0.03, 0.2, 0.02, 0x263238);
      this.dBox(cx + 4.15, FY + 3.9, -19.46, 0.16, 0.03, 0.02, 0x263238);
      [-17, -14, -11].forEach(z => this.dGlow(cx, FY + 4.52, z, 2.2, 0.06, 0.6, 0xfffbe6));
      this.addBox(cx, FY + 0.78, -18, 2.2, 0.12, 1.0, 0x5d4037);
      this.dBox(cx, FY + 0.4, -18.4, 2.0, 0.76, 0.06, 0x3e2723);
      this.addBox(cx, FY + 0.45, -18.9, 0.7, 0.1, 0.7, 0x1e88a8);
      this.dBox(cx, FY + 0.8, -19.25, 0.7, 0.45, 0.06, 0x1e88a8);
      s.chairs.push({ x: cx, y: FY, z: -18.85, rotY: 0, label: 'Kursi guru' });
      for (let row = 0; row < 3; row++) {
        for (let c2 = 0; c2 < 3; c2++) {
          const dx = cx - 2 + c2 * 2, dz = -15.5 + row * 2.2;
          this.addBox(dx, FY + 0.75, dz - 0.6, 1.4, 0.1, 0.9, 0xe8d3b0);
          this.dBox(dx, FY + 0.38, dz - 0.95, 1.3, 0.7, 0.05, 0x607d8b);
          this.addBox(dx, FY + 0.45, dz + 0.2, 0.7, 0.1, 0.7, 0x1e88a8);
          this.dBox(dx, FY + 0.78, dz + 0.52, 0.7, 0.42, 0.06, 0x1e88a8);
          s.chairs.push({ x: dx, y: FY, z: dz + 0.2, rotY: Math.PI, label: 'Kursi kelas' });
        }
      }
    });

    /* jendela samping lantai 2 */
    [[1, -17], [1, -11], [-1, -11]].forEach(([sd, z]) => {
      this.dBox(sd * 16.33, FY + 2.6, z, 0.08, 1.95, 2.55, DARK);
      this.dGlow(sd * 16.38, FY + 2.6, z, 0.05, 1.65, 2.25, 0x8fe3ff, 0.85);
      this.dBox(sd * 16.4, FY + 2.6, z, 0.04, 1.65, 0.07, DARK);
    });

    /* PAGAR selasar (depan + dua ujung) */
    const rail = (x, z, len, alongX) => {
      [0.55, 1.05].forEach(h => alongX ? this.dBox(x, FY + h, z, len, 0.1, 0.12, WOODC) : this.dBox(x, FY + h, z, 0.12, 0.1, len, WOODC));
    };
    rail(0, -5.05, 33.0, true);
    for (let bx = -16.2; bx <= 16.21; bx += 0.55) this.dBox(bx, FY + 0.55, -5.05, 0.07, 1.0, 0.07, WOODD);
    [16.45].forEach(ex => {
      rail(ex, -6.3, 2.5, false);
      for (let bz = -7.4; bz <= -5.1; bz += 0.55) this.dBox(ex, FY + 0.55, bz, 0.07, 1.0, 0.07, WOODD);
    });
    col(0, -5.05, 16.6, 0.15, 'u');
    col(16.45, -6.3, 0.15, 1.4, 'u');

    /* BANNER "Sekolah Al-Hijrah" */
    {
      const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 420;
      const c = cv.getContext('2d');
      const g = c.createLinearGradient(0, 0, 2048, 420); g.addColorStop(0, '#0b5d3b'); g.addColorStop(0.5, '#117a4d'); g.addColorStop(1, '#0b5d3b');
      c.fillStyle = g; c.fillRect(0, 0, 2048, 420);
      c.strokeStyle = '#ffd54a'; c.lineWidth = 16; c.strokeRect(18, 18, 2012, 384);
      c.strokeStyle = 'rgba(255,230,150,.55)'; c.lineWidth = 4; c.strokeRect(40, 40, 1968, 340);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = 'bold 190px Georgia, serif';
      c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
      c.fillStyle = '#ffe58a'; c.fillText('SEKOLAH AL-HIJRAH', 1024, 215);
      c.shadowBlur = 0; c.shadowOffsetY = 0;
      c.fillStyle = '#ffd54a'; c.font = 'bold 70px Arial, sans-serif';
      c.fillText('✦', 130, 215); c.fillText('✦', 1918, 215);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      this.dBox(0, 8.4, -4.97, 10.3, 2.1, 0.06, 0x14532d);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 2.05), new THREE.MeshBasicMaterial({ map: tex }));
      pl.position.set(0, 8.4, -4.93);
      s.scene.add(pl);
      [-4.8, 4.8].forEach(rx => this.dCyl(rx, 9.7, -4.97, 0.02, 0.02, 0.6, 0xffd54a, 5));
    }

    /* TANGGA LUAR di sisi Kelas 1 (sisi kiri gedung): naik dari halaman, langsung tiba di teras luar Kelas 4-5-6 */
    {
      const SX0 = -19.25, SX1 = -16.3, SZ0 = 5.5, SZ1 = -4.95, LZ = -8.0, N = 24;
      const SW = SX1 - SX0, SXC = (SX0 + SX1) / 2, rise = FY / N, run = (SZ0 - SZ1) / N;
      for (let i = 0; i < N; i++) {
        const h = (i + 1) * rise;
        this.dBox(SXC, h / 2, SZ0 - (i + 0.5) * run, SW, h, run + 0.01, i % 2 ? 0xb58a55 : 0xa77b48);
      }
      const lzc = (LZ + SZ1) / 2, ld = SZ1 - LZ;
      this.dBox(SXC, 2.65, lzc, SW, 5.3, ld, 0x8b6b45);
      this.dBox(SXC, 5.45, lzc, SW, 0.3, ld, 0xb58a55);
      s.floors.push({ x0: SX0, x1: SX1, z0: SZ1, z1: SZ0, ramp: { za: SZ0, zb: SZ1, y0: 0.1, y1: FY } });
      s.floors.push({ x0: SX0, x1: SX1, z0: LZ, z1: SZ1, y: FY });
      /* tabrakan */
      col(SXC, lzc, SW / 2 + 0.1, ld / 2);
      const zc = (SZ0 + LZ) / 2, hl = (SZ0 - LZ) / 2 + 0.1;
      s.collidables.push({ position: { x: SX0 - 0.1, z: zc }, w: 0.12, d: hl, lv: 'a' });
      s.collidables.push({ position: { x: SX1 + 0.1, z: (SZ0 + SZ1) / 2 }, w: 0.12, d: (SZ0 - SZ1) / 2 + 0.1, lv: 'a' });
      col(SXC, LZ - 0.05, SW / 2 + 0.1, 0.1, 'u');
      /* pagar miring kiri-kanan tangga + pagar bordes */
      const ang = Math.atan2(FY, SZ0 - SZ1), len = Math.hypot(FY, SZ0 - SZ1), mz = (SZ0 + SZ1) / 2;
      [SX0 - 0.05, SX1 + 0.05].forEach(rx => {
        this.dBox(rx, FY / 2 + 1.05, mz, 0.1, 0.1, len, WOODC, ang);
        this.dBox(rx, FY / 2 + 0.55, mz, 0.1, 0.08, len, WOODC, ang);
        for (let k = 0; k <= 12; k++) this.dBox(rx, FY * k / 12 + 0.55, SZ0 - (SZ0 - SZ1) * k / 12, 0.08, 1.1, 0.08, WOODD);
      });
      [FY + 0.55, FY + 1.05].forEach(h => {
        this.dBox(SX0 - 0.05, h, lzc, 0.1, 0.1, ld, WOODC);
        this.dBox(SXC, h, LZ, SW, 0.1, 0.1, WOODC);
      });
      for (let z = LZ; z <= SZ1; z += 0.55) this.dBox(SX0 - 0.05, FY + 0.55, z, 0.07, 1.0, 0.07, WOODD);
      for (let x = SX0; x <= SX1; x += 0.55) this.dBox(x, FY + 0.55, LZ, 0.07, 1.0, 0.07, WOODD);
      [SX0 - 0.15, SX1 + 0.15].forEach(px2 => this.dBox(px2, 1.3, SZ0 + 0.3, 0.12, 2.6, 0.12, WOODD));
      this.dSign(SXC, 2.3, SZ0 + 0.3, 3.0, 0.6, [{ t: '🪜 KE TERAS KELAS 4-5-6', size: 32, glow: '#5eead4' }], { bg: ['#0f766e', '#115e59'], border: '#5eead4' });
    }
  },
  buildMabarClassroom() {
    const bw = 16, bh = 5, bd = 12;
    const bx = 48, bz = -14;
    const WALL = 0xf4f7fa, DARK = 0x1f2f3a, CY = 0x22d3ee;
    this.addBox(bx, 0.05, bz, bw, 0.1, bd, 0xcfe3ea);
    this.dBox(bx, 0.108, bz, bw-0.6, 0.012, bd-0.6, 0xe0f2f7);
    this.addWall(bx, bh/2, bz-bd/2, bw, bh, 0.6, WALL);
    this.addWall(bx-bw/2, bh/2, bz, 0.6, bh, bd, WALL);
    this.addWall(bx+bw/2, bh/2, bz, 0.6, bh, bd, WALL);
    const doorW = 2.6;
    const fw = (bw - doorW)/2;
    this.addWall(bx - doorW/2 - fw/2, bh/2, bz+bd/2, fw, bh, 0.6, WALL);
    this.addWall(bx + doorW/2 + fw/2, bh/2, bz+bd/2, fw, bh, 0.6, WALL);
    this.addBox(bx, bh+0.3, bz, bw+0.8, 0.5, bd+0.8, 0x0e4f66);
    this.dBox(bx, bh+0.72, bz, bw-1.2, 0.36, bd-1.6, 0x0891b2);
    this.dGlow(bx, bh+0.56, bz+bd/2+0.4, bw+0.85, 0.07, 0.05, CY);
    this.dGlow(bx, bh+0.56, bz-bd/2-0.4, bw+0.85, 0.07, 0.05, CY);
    // papan layar (bagian dalam)
    this.dBox(bx, 2.5, bz-bd/2+0.33, 8.4, 3.4, 0.06, 0x0891b2);
    this.addBox(bx, 2.5, bz-bd/2+0.35, 7, 2.2, 0.12, 0x10242e);
    this.addBox(bx, 2.5, bz-bd/2+0.4, 7.2, 2.4, 0.06, 0x1f2f3a);
    this.dSign(bx, 2.5, bz-bd/2+0.46, 6.6, 1.95, [{t:'🎮 SELAMAT MABAR!', size:58, glow:'#22d3ee'}, {t:'Belajar bareng, seru bareng', size:26, color:'#a5f3fc'}], {bg:['#0f2c3a','#082530'], border:'#22d3ee'});
    this.addBox(bx, 0.78, bz-bd/2+1.8, 2.5, 0.12, 1.1, 0x37474f);
    this.dBox(bx, 0.4, bz-bd/2+2.2, 2.3, 0.76, 0.06, 0x263238);
    this.addBox(bx, 0.45, bz-bd/2+2.7, 0.8, 0.1, 0.8, 0x0891b2);
    this.dBox(bx, 0.8, bz-bd/2+3.1, 0.8, 0.45, 0.06, 0x0891b2);
    this.state.chairs.push({x:bx, z:bz-bd/2+2.7, rotY:0, label:'Kursi guru mabar'});
    [-3, 3].forEach(x => [-3.5, 0, 3.5].forEach(z => this.dGlow(bx+x, 4.98, bz+z, 2.2, 0.06, 0.6, 0xf0fdff)));
    for (let row=0; row<3; row++) {
      for (let col=0; col<2; col++) {
        const dx = bx - 2 + col*4, dz = bz - 2 + row*2.4;
        this.addBox(dx, 0.75, dz-0.6, 1.6, 0.1, 1.0, 0xf1f5f9);
        this.dBox(dx, 0.38, dz-1.05, 1.5, 0.7, 0.05, 0x0e7490);
        this.dGlow(dx, 0.81, dz-0.6, 0.5, 0.01, 0.35, CY);            // layar laptop
        this.addBox(dx, 0.45, dz+0.3, 0.8, 0.1, 0.8, 0x0891b2);
        this.dBox(dx, 0.78, dz+0.66, 0.8, 0.42, 0.06, 0x0891b2);
        this.state.chairs.push({x:dx, z:dz+0.3, rotY:Math.PI, label:'Kursi mabar'});
      }
    }
    const pivot = new THREE.Group();
    pivot.position.set(bx - doorW/2, 0, bz+bd/2);
    const d = new THREE.Mesh(this._getBoxGeo(doorW,4,0.15), new THREE.MeshLambertMaterial({color:0x164e63}));
    d.position.set(doorW/2, 2, 0);
    pivot.add(d);
    this.dDoorHandle(pivot, doorW);
    pivot.userData = {open:false, doorW, wallX:bx, wallZ:bz+bd/2, dir:1};
    this.state.scene.add(pivot);
    this.state.doors.push(pivot);
    this.state.collidables.push({position:{x:bx,z:bz+bd/2}, w:doorW/2+0.3, d:0.4, isDoor:true, doorRef:pivot});
    this.addInteriorLight(bx, 4.5, bz, 1.5, 0xccf2ff);
    // fasad luar
    const fz = bz + bd/2 + 0.3;
    this.dBox(bx, 0.3, fz, bw+0.8, 0.6, 0.3, 0x0e4f66);
    [-1,1].forEach(sd => this.dWindowZ(bx + sd*(doorW/2+fw/2), 2.4, fz, fw-1.3, 1.8, 0xa5f3fc, DARK));
    this.dBox(bx-doorW/2-0.1, 2.05, fz-0.04, 0.18, 4.1, 0.16, DARK);
    this.dBox(bx+doorW/2+0.1, 2.05, fz-0.04, 0.18, 4.1, 0.16, DARK);
    this.dBox(bx, 4.12, fz-0.04, doorW+0.4, 0.16, 0.16, DARK);
    this.dGlow(bx, 4.05, fz+0.02, doorW, 0.06, 0.05, CY);
    this.dBox(bx, 4.84, fz+1.2, bw+1.6, 0.22, 2.0, 0x0b3a4a);
    this.dGlow(bx, 4.72, fz+2.18, bw+1.6, 0.05, 0.05, CY);
    this.dBush(bx-bw/2+1.5, fz+0.6, 1);
    this.dBush(bx+bw/2-1.5, fz+0.6, 1);
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 96;
    const cx = cv.getContext('2d');
    const gr = cx.createLinearGradient(0,0,512,0); gr.addColorStop(0,'#0e7490'); gr.addColorStop(1,'#0891b2');
    cx.fillStyle = gr; cx.fillRect(0,0,512,96);
    cx.strokeStyle = '#22d3ee'; cx.lineWidth = 6; cx.strokeRect(3,3,506,90);
    cx.fillStyle = '#fff'; cx.font = 'bold 36px Arial'; cx.textAlign = 'center';
    cx.shadowColor = '#22d3ee'; cx.shadowBlur = 14;
    cx.fillText('🎮 KELAS MABAR', 256, 62);
    const tex = new THREE.CanvasTexture(cv);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:tex, transparent:true, depthTest:false}));
    sp.scale.set(4.5, 0.85, 1);
    sp.position.set(bx, bh+1.5, bz+bd/2+0.5);
    this.state.scene.add(sp);
  },
  buildMasjid() {
    const mx=25, mz=-10;
    const WALL = 0xfbf8ef, GOLD = 0xd4af37, EMER = 0x0b6b50, TEAL = 0x0f766e;
    // lantai marmer
    this.addBox(mx, 0.05, mz, 16, 0.1, 14, 0xe9e3d1);
    this.addWall(mx, 3, mz-7, 16, 6, 0.6, WALL);
    this.addWall(mx-8, 3, mz, 0.6, 6, 14, WALL);
    this.addWall(mx+8, 3, mz, 0.6, 6, 14, WALL);
    const fw = (16-2.6)/2;
    this.addWall(mx-1.3-fw/2, 3, mz+7, fw, 6, 0.6, WALL);
    this.addWall(mx+1.3+fw/2, 3, mz+7, fw, 6, 0.6, WALL);
    // atap + list emas
    this.addBox(mx, 6.3, mz, 16.8, 0.6, 14.8, 0x0f5c52);
    this.dBox(mx, 6.64, mz, 17.1, 0.14, 15.1, GOLD);
    // tabung kubah + jendela cahaya
    this.dCyl(mx, 7.05, mz, 3.7, 3.7, 0.9, WALL, 28);
    for (let i=0;i<8;i++) {
      const a = i*Math.PI/4;
      this.dGlow(mx+Math.sin(a)*3.72, 7.05, mz+Math.cos(a)*3.72, 0.5, 0.55, 0.06, 0xffe9a8, 1, 0, a, 0);
    }
    this.dCyl(mx, 7.52, mz, 3.78, 3.78, 0.14, GOLD, 28);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.7,28,16,0,Math.PI*2,0,Math.PI/2), this._getMat(EMER));
    dome.position.set(mx, 7.55, mz);
    this.state.scene.add(dome);
    this.dCyl(mx, 11.45, mz, 0.06, 0.1, 1.2, GOLD, 8);
    this.dSph(mx, 11.4, mz, 0.2, GOLD);
    const cres = new THREE.Mesh(new THREE.TorusGeometry(0.42,0.075,8,22,Math.PI*1.7), this._getMat(GOLD));
    cres.position.set(mx, 12.35, mz); cres.rotation.z = Math.PI*0.65;
    this.state.scene.add(cres);
    // kubah kecil di sudut atap
    [[-6.9,-5.6],[6.9,-5.6],[-6.9,5.6],[6.9,5.6]].forEach(([dx,dz]) => {
      this.dCyl(mx+dx, 6.95, mz+dz, 1.15, 1.15, 0.6, WALL, 16);
      const sd = new THREE.Mesh(new THREE.SphereGeometry(1.2,16,10,0,Math.PI*2,0,Math.PI/2), this._getMat(EMER));
      sd.position.set(mx+dx, 7.25, mz+dz); this.state.scene.add(sd);
      this.dCyl(mx+dx, 8.65, mz+dz, 0.03, 0.05, 0.6, GOLD, 6);
    });
    // menara
    const nx = mx + 10.4, nz = mz - 4;
    this.dBox(nx, 0.6, nz, 2.7, 1.2, 2.7, WALL);
    this.dBox(nx, 0.15, nz, 3.0, 0.3, 3.0, 0xcdbb94);
    this.dCyl(nx, 6.0, nz, 0.85, 1.05, 9.6, WALL, 20);
    this.dCyl(nx, 9.3, nz, 1.4, 1.4, 0.26, GOLD, 20);
    const rail = new THREE.Mesh(new THREE.TorusGeometry(1.32,0.05,6,24), this._getMat(GOLD));
    rail.position.set(nx, 9.75, nz); rail.rotation.x = Math.PI/2; this.state.scene.add(rail);
    this.dCyl(nx, 10.9, nz, 0.7, 0.8, 2.2, WALL, 18);
    this.dCyl(nx, 12.6, nz, 0.01, 0.95, 1.8, EMER, 18);
    this.dSph(nx, 13.6, nz, 0.17, GOLD);
    [3.2, 5.6, 8.0].forEach(y => { const rr = 1.05 - 0.2*(y-1.2)/9.6 + 0.03; this.dGlow(nx, y, nz+rr, 0.28, 0.9, 0.06, 0xffe9a8); this.dGlow(nx+rr, y, nz, 0.06, 0.9, 0.28, 0xffe9a8); });
    this.dGlow(nx, 10.9, nz+0.82, 0.3, 0.8, 0.06, 0xffe9a8);
    this.state.collidables.push({position:{x:nx,z:nz}, w:1.7, d:1.7});
    // alas dinding bawah
    [[mx, mz-7.35, 16.8, 0.15, 0], [mx-8.35, mz, 0.15, 14.8, 0], [mx+8.35, mz, 0.15, 14.8, 0]].forEach(([x,z,w,d]) => this.dBox(x,0.3,z,w,0.6,d,0xcdbb94));
    [-1,1].forEach(sd => this.dBox(mx+sd*(1.3+fw/2), 0.3, mz+7.35, fw+0.2, 0.6, 0.15, 0xcdbb94));
    // jendela lengkung runcing (kaca patri) di sisi
    const arch = (x, z, side) => {
      this.dBox(x+side*0.03, 3.1, z, 0.06, 2.8, 1.5, GOLD);
      this.dBox(x+side*0.03, 4.5, z, 0.06, 1.05, 1.05, GOLD, Math.PI/4);
      this.dGlow(x+side*0.07, 3.1, z, 0.04, 2.6, 1.15, 0x26c6da);
      this.dGlow(x+side*0.07, 4.5, z, 0.04, 0.8, 0.8, 0x26c6da, 1, Math.PI/4);
      this.dGlow(x+side*0.1, 3.1, z, 0.03, 2.6, 0.07, GOLD);
    };
    [-1,1].forEach(sd => [-4.2, 0, 4.2].forEach(zz => arch(mx+sd*8.3, mz+zz, sd)));
    // portal pintu masuk
    [-1,1].forEach(sd => {
      this.dCyl(mx+sd*2.15, 2.5, mz+7.6, 0.22, 0.26, 5, WALL, 14);
      this.dCyl(mx+sd*2.15, 0.12, mz+7.6, 0.38, 0.38, 0.24, GOLD, 14);
      this.dCyl(mx+sd*2.15, 5.1, mz+7.6, 0.34, 0.26, 0.22, GOLD, 14);
      this.dSph(mx+sd*2.15, 5.55, mz+7.6, 0.2, 0xfff2b0, true);
      this.dBox(mx+sd*1.45, 2.0, mz+7.34, 0.14, 4.1, 0.1, GOLD);
      const ang = Math.atan2(1.1, 1.45);
      this.dBox(mx+sd*0.725, 4.55, mz+7.36, 1.82, 0.13, 0.1, GOLD, 0, 0, -sd*ang);
    });
    this.dBox(mx, 5.25, mz+7.6, 4.9, 0.35, 0.5, WALL);
    this.dBox(mx, 5.45, mz+7.6, 5.1, 0.1, 0.55, GOLD);
    this.dSign(mx, 5.72, mz+7.34, 4.2, 0.62, [{t:'MASJID SEKOLAH', size:40, glow:'#fde68a', color:'#fef3c7'}], {bg:['#0f766e','#064e3b'], border:'#d4af37'});
    // jendela kaca patri depan
    [-1,1].forEach(sd => {
      const wx = mx + sd*(1.3+fw/2);
      this.dBox(wx, 3.0, mz+7.33, 1.5, 2.8, 0.06, GOLD);
      this.dBox(wx, 4.4, mz+7.33, 1.05, 1.05, 0.06, GOLD, 0, 0, Math.PI/4);
      this.dGlow(wx, 3.0, mz+7.38, 1.15, 2.6, 0.04, 0x26c6da);
      this.dGlow(wx, 4.4, mz+7.38, 0.8, 0.8, 0.04, 0x26c6da, 1, 0, 0, Math.PI/4);
    });
    // tangga + tanaman + lentera
    this.dBox(mx, 0.075, mz+8.0, 6.2, 0.15, 1.7, 0xd8d0b8);
    this.dBox(mx, 0.2, mz+7.75, 5.2, 0.12, 1.1, 0xe4dcc4);
    [[-5.8,8.1],[5.8,8.1],[-3.8,8.4],[3.8,8.4]].forEach(([dx,dz]) => this.dBush(mx+dx, mz+dz, 1));
    [-1,1].forEach(sd => {
      this.dCyl(mx+sd*7.2, 1.2, mz+9.2, 0.07, 0.09, 2.4, 0x37474f, 8);
      this.dSph(mx+sd*7.2, 2.55, mz+9.2, 0.26, 0xfff2b0, true);
    });
    // pintu
    const pivot = new THREE.Group();
    pivot.position.set(mx-1.3, 0, mz+7);
    const d = new THREE.Mesh(this._getBoxGeo(2.6,4,0.15), new THREE.MeshLambertMaterial({color:0x6b4423}));
    d.position.set(1.3, 2, 0);
    pivot.add(d);
    this.dDoorHandle(pivot, 2.6);
    pivot.userData = {open:false, doorW:2.6, wallX:mx, wallZ:mz+7, dir:1};
    this.state.scene.add(pivot);
    this.state.doors.push(pivot);
    this.state.collidables.push({position:{x:mx,z:mz+7}, w:1.6, d:0.4, isDoor:true, doorRef:pivot});
    // karpet krem + bingkai emas
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(15, 12), this._getMat(0xefe6cf));
    carpet.rotation.x = -Math.PI/2;
    carpet.position.set(mx, 0.12, mz);
    this.state.scene.add(carpet);
    [[0,5.9,15,0.16],[0,-5.9,15,0.16],[-7.4,0,0.16,12],[7.4,0,0.16,12]].forEach(([dx,dz,w,h]) => {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(w,h), this._getMat(GOLD));
      b.rotation.x = -Math.PI/2; b.position.set(mx+dx, 0.125, mz+dz); this.state.scene.add(b);
    });
    this.addInteriorLight(mx, 5, mz, 2.0, 0xfff5cc);
    this.addInteriorLight(mx-4, 5, mz, 1.5, 0xfff5cc);
    this.addInteriorLight(mx+4, 5, mz, 1.5, 0xfff5cc);
    for (let r=0; r<4; r++) {
      for (let c=0; c<5; c++) {
        const sx = mx - 4 + c*2, sz = mz + 4 - r*2;
        const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), this._getMat(0x1e8449));
        mat.rotation.x = -Math.PI/2;
        mat.position.set(sx, 0.13, sz);
        this.state.scene.add(mat);
        this.state.chairs.push({x:sx, z:sz, rotY:0, label:'Sajadah hijau'});
      }
    }
    // interior: wainscot, mihrab, mimbar, lampu gantung
    this.dBox(mx-7.66, 1.0, mz, 0.05, 2.0, 13.4, TEAL);
    this.dBox(mx+7.66, 1.0, mz, 0.05, 2.0, 13.4, TEAL);
    this.dBox(mx, 1.0, mz-6.66, 15.4, 2.0, 0.05, TEAL);
    this.dGlow(mx-7.64, 2.03, mz, 0.04, 0.05, 13.4, GOLD);
    this.dGlow(mx+7.64, 2.03, mz, 0.04, 0.05, 13.4, GOLD);
    this.dGlow(mx, 2.03, mz-6.64, 15.4, 0.05, 0.04, GOLD);
    const mz2 = mz - 6.64;
    this.dBox(mx, 2.4, mz2, 3.4, 4.2, 0.08, GOLD);
    this.dBox(mx, 4.5, mz2, 2.4, 2.4, 0.08, GOLD, 0, 0, Math.PI/4);
    this.dBox(mx, 2.35, mz2+0.05, 3.0, 4.0, 0.06, 0x0b3d3a);
    this.dBox(mx, 4.5, mz2+0.05, 2.1, 2.1, 0.06, 0x0b3d3a, 0, 0, Math.PI/4);
    this.dGlow(mx, 2.4, mz2+0.1, 0.1, 3.4, 0.02, 0xffe9a8);
    this.dSign(mx, 3.2, mz2+0.12, 1.5, 0.9, [{t:'الله', size:110, color:'#fde68a', glow:'#d4af37', font:'Georgia, serif'}], {bg:['rgba(0,0,0,0)','rgba(0,0,0,0)']});
    this.dSign(mx-3.6, 3.4, mz2+0.08, 1.5, 0.75, [{t:'محمد', size:100, color:'#fde68a', font:'Georgia, serif'}], {bg:['#0f766e','#064e3b'], border:'#d4af37'});
    this.dSign(mx+3.6, 3.4, mz2+0.08, 1.5, 0.75, [{t:'الله', size:100, color:'#fde68a', font:'Georgia, serif'}], {bg:['#0f766e','#064e3b'], border:'#d4af37'});
    // mimbar
    [0,1,2].forEach(i => this.dBox(mx+5.4, 0.2+i*0.25, mz-5.2-i*0.3, 1.4, 0.4+i*0.5-i*0.0, 0.5, 0x8d5a2b));
    this.dBox(mx+5.4, 1.7, mz-6.1, 1.5, 1.9, 0.12, 0x6b4423);
    this.dBox(mx+5.4, 2.75, mz-5.7, 1.7, 0.1, 1.2, GOLD);
    this.state.collidables.push({position:{x:mx+5.4,z:mz-5.6}, w:0.9, d:1.0});
    // lampu gantung
    [-4, 0, 4].forEach(dx => [-3, 3].forEach(dz => {
      this.dCyl(mx+dx, 5.65, mz+dz, 0.015, 0.015, 0.7, 0x37474f, 4);
      this.dSph(mx+dx, 5.2, mz+dz, 0.28, 0xffe9a8, true);
      this.dCyl(mx+dx, 5.42, mz+dz, 0.16, 0.34, 0.14, GOLD, 12);
    }));
  },
  /* ===== 2 TEMPAT WUDHU MODERN (di dekat Rumah Pria 1) ===== */
  buildWudu() {
    this._buildWuduStation(-30, 33, 1);
    this._buildWuduStation(-21, 33, 2);
  },
  _buildWuduStation(cx, cz, no) {
    const s = this.state;
    const TEAL = 0x0f766e, STEEL = 0xb0bec5, DARK = 0x263238;
    // lantai granit + tepi LED
    this.dBox(cx, 0.09, cz, 7.6, 0.18, 5.6, 0xcfd8dc);
    this.dBox(cx, 0.19, cz, 7.2, 0.02, 5.2, 0xeceff1);
    for (let i = -3; i <= 3; i++) this.dBox(cx + i * 1.0, 0.2, cz, 0.03, 0.01, 5.2, 0xb0bec5);
    this.dGlow(cx, 0.17, cz - 2.82, 7.6, 0.05, 0.05, 0x5eead4);
    // dinding belakang (selatan) + panel keramik teal
    this.addWall(cx, 1.6, cz + 2.45, 7.2, 3.2, 0.3, 0xeef2f3);
    this.dBox(cx, 0.95, cz + 2.28, 7.0, 1.5, 0.05, TEAL);
    this.dBox(cx, 1.72, cz + 2.28, 7.0, 0.06, 0.07, 0xd4af37);
    // bak pencuci stainless + air
    this.dBox(cx, 0.62, cz + 1.9, 6.6, 0.14, 0.8, STEEL);
    this.dBox(cx, 0.3, cz + 1.55, 6.6, 0.6, 0.1, 0x90a4ae);
    this.dBox(cx, 0.3, cz + 2.2, 6.6, 0.6, 0.1, 0x90a4ae);
    this.dGlow(cx, 0.68, cz + 1.9, 6.3, 0.02, 0.55, 0x7dd3fc, 0.7);
    s.collidables.push({position:{x:cx, z:cz + 1.95}, w:3.4, d:0.7});
    // keran modern (5) + aliran air
    for (let i = -2; i <= 2; i++) {
      const x = cx + i * 1.3;
      this.dCyl(x, 1.4, cz + 2.2, 0.045, 0.045, 0.7, 0xeceff1, 8);
      this.dBox(x, 1.74, cz + 2.0, 0.09, 0.09, 0.4, 0xeceff1);
      this.dBox(x, 1.7, cz + 1.8, 0.07, 0.05, 0.07, 0xb0bec5);
      this.dGlow(x, 1.2, cz + 1.8, 0.03, 0.9, 0.03, 0x7dd3fc, 0.55);
      this.dBox(x, 1.15, cz + 2.28, 0.18, 0.18, 0.06, 0x78909c);
    }
    // bangku wudhu (5)
    for (let i = -2; i <= 2; i++) {
      const x = cx + i * 1.3;
      this.dBox(x, 0.42, cz + 0.8, 0.7, 0.1, 0.5, 0x37474f);
      this.dBox(x - 0.25, 0.28, cz + 0.8, 0.07, 0.28, 0.4, 0x90a4ae);
      this.dBox(x + 0.25, 0.28, cz + 0.8, 0.07, 0.28, 0.4, 0x90a4ae);
    }
    // atap datar modern + lis teal + LED
    this.dBox(cx, 3.5, cz, 8.2, 0.24, 6.2, 0x37474f);
    this.dBox(cx, 3.68, cz, 8.5, 0.1, 6.5, TEAL);
    this.dGlow(cx, 3.36, cz - 3.0, 7.8, 0.05, 0.05, 0xa7f3d0);
    this.dGlow(cx, 3.36, cz + 2.0, 7.8, 0.05, 0.05, 0xfff3b0);
    [-3.7, 3.7].forEach(dx => {
      this.dCyl(cx + dx, 1.7, cz - 2.8, 0.1, 0.12, 3.4, 0x90a4ae, 10);
      this.dBox(cx + dx, 0.25, cz - 2.8, 0.45, 0.14, 0.45, 0x455a64);
      s.collidables.push({position:{x:cx + dx, z:cz - 2.8}, w:0.3, d:0.3});
      this.dCyl(cx + dx, 1.7, cz + 2.45, 0.1, 0.12, 3.4, 0x90a4ae, 10);
    });
    // papan nama
    this.dSign(cx, 2.55, cz + 2.2, 3.6, 0.7, [{t:'💧 TEMPAT WUDHU ' + no, size:44, glow:'#5eead4'}], {bg:['#0f766e','#064e3b'], border:'#d4af37', rotY:Math.PI});
    // rak sandal + hiasan
    this.dBox(cx - 2.8, 0.25, cz - 2.2, 1.8, 0.4, 0.55, 0x6b4423);
    [0x1e88e5, 0xe53935, 0x43a047, 0xfdd835].forEach((c, i) => this.dBox(cx - 3.4 + i * 0.4, 0.5, cz - 2.2, 0.3, 0.08, 0.4, c));
    s.collidables.push({position:{x:cx - 2.8, z:cz - 2.2}, w:1.0, d:0.35});
    this.dBush(cx + 2.6, cz - 3.6, 1);
    this.dBush(cx - 2.6, cz - 3.6, 1);
    this.addInteriorLight(cx, 3.0, cz, 1.0, 0xddeeff);
  },
  _shelf(x, z, w, d, h, alongX) {
    const WOOD = 0x6b4423, DWOOD = 0x3e2410;
    const bookCols = [[0xc94a2e,0x1e5a99,0x2e9e57],[0xffc107,0x6b3a9e,0xef5350],[0x26a69a,0xff8fb1,0x1e88e5],[0x8d6e63,0xfdd835,0x43a047]];
    const fw = alongX ? w : d, fd = alongX ? d : w;
    this.dBox(x, h/2, z, fw, h, fd, WOOD);
    const rows = [0.75, 1.55, 2.35];
    rows.forEach((y, ri) => {
      this.dBox(x, y - 0.32, z, fw + (alongX?0.02:0.06), 0.06, fd + (alongX?0.06:0.02), DWOOD);
      const cols = bookCols[ri % bookCols.length];
      cols.forEach((c, ci) => {
        const off = (ci - 1) * (w / 3);
        if (alongX) this.dBox(x + off, y, z + d*0.08, w/3 - 0.08, 0.5, d*0.7, c);
        else this.dBox(x + d*0.08, y, z + off, d*0.7, 0.5, w/3 - 0.08, c);
      });
    });
  },
  buildLibrary() {
    const lx = -25, lz = -25;
    const WALL = 0xf4efe3, DARK = 0x263238, TEAL = 0x0f766e, WOOD = 0x6b4423;
    // lantai kayu + karpet baca biru
    this.dBox(lx, 0.05, lz, 12.2, 0.1, 10.2, 0xd9c4a0);
    this.dBox(lx, 0.108, lz + 0.8, 6.6, 0.006, 4.6, 0xd4af37);
    this.dBox(lx, 0.113, lz + 0.8, 6.4, 0.012, 4.4, 0x1e5a8a);
    this.addWall(lx, 2.5, lz-5, 12, 5, 0.6, WALL);
    this.addWall(lx-6, 2.5, lz, 0.6, 5, 10, WALL);
    this.addWall(lx+6, 2.5, lz, 0.6, 5, 10, WALL);
    // atap modern berlapis + LED
    this.addBox(lx, 5.2, lz, 12.6, 0.5, 10.6, 0x2b3a42);
    this.dBox(lx, 5.62, lz, 11, 0.34, 9, TEAL);
    this.dGlow(lx, 5.1, lz + 5.32, 12.6, 0.07, 0.05, 0x5eead4);
    this.dBox(lx, 4.95, lz, 12, 0.1, 10, 0xe8dcc0);
    [-3.5, 0, 3.5].forEach(x => [-2.5, 2.5].forEach(z => this.dGlow(lx + x, 4.88, lz + z, 2.0, 0.05, 0.6, 0xfffbe6)));
    // rak buku: belakang + sisi
    [-3.9, 0, 3.9].forEach(x => this._shelf(lx + x, lz - 4.4, 3.6, 0.6, 3.4, true));
    [-2.6, 2.4].forEach(z => {
      this._shelf(lx - 5.4, lz + z, 3.6, 0.6, 3.4, false);
      this._shelf(lx + 5.4, lz + z, 3.6, 0.6, 3.4, false);
    });
    this.dSign(lx, 4.3, lz - 4.68, 5.4, 0.62, [{t:'Membaca adalah jendela dunia', size:30, color:'#a7f3d0'}], {bg:['#0f766e','#064e3b'], border:'#d4af37'});
    // meja baca + kursi (kursi bisa diduduki)
    [-2.6, 2.6].forEach(tx => {
      const cx = lx + tx, cz = lz + 1.0;
      this.dBox(cx, 0.78, cz, 2.4, 0.1, 1.2, 0xe8d3b0);
      this.dBox(cx - 1.0, 0.4, cz, 0.1, 0.74, 1.0, 0x546e7a);
      this.dBox(cx + 1.0, 0.4, cz, 0.1, 0.74, 1.0, 0x546e7a);
      this.dBox(cx - 0.6, 0.9, cz, 0.5, 0.1, 0.7, 0x0f766e);
      this.dBox(cx + 0.5, 0.88, cz - 0.1, 0.4, 0.06, 0.55, 0xef5350);
      this.dBox(cx + 0.8, 0.95, cz + 0.35, 0.12, 0.2, 0.12, 0x2e7d32);
      this.dGlow(cx + 0.8, 1.12, cz + 0.35, 0.3, 0.05, 0.3, 0xffe9a8);
      this.state.collidables.push({position:{x:cx, z:cz}, w:1.4, d:0.8});
      [-0.6, 0.6].forEach(o => {
        this.dBox(cx + o, 0.45, cz - 1.0, 0.6, 0.1, 0.6, TEAL);
        this.dBox(cx + o, 0.78, cz - 1.32, 0.6, 0.44, 0.07, TEAL);
        this.state.chairs.push({x:cx + o, z:cz - 1.0, rotY:0, label:'Kursi baca'});
        this.dBox(cx + o, 0.45, cz + 1.0, 0.6, 0.1, 0.6, TEAL);
        this.dBox(cx + o, 0.78, cz + 1.32, 0.6, 0.44, 0.07, TEAL);
        this.state.chairs.push({x:cx + o, z:cz + 1.0, rotY:Math.PI, label:'Kursi baca'});
      });
    });
    // meja pustakawan
    this.dBox(lx, 0.55, lz + 3.9, 4.6, 1.1, 0.8, WOOD);
    this.dBox(lx, 1.14, lz + 3.9, 4.9, 0.08, 1.0, 0xfafafa);
    this.dBox(lx, 0.55, lz + 4.32, 4.4, 1.0, 0.04, TEAL);
    this.dBox(lx + 1.3, 1.45, lz + 3.8, 0.8, 0.5, 0.06, DARK);
    this.dGlow(lx + 1.3, 1.45, lz + 3.77, 0.7, 0.4, 0.02, 0x80deea);
    this.dBox(lx - 1.3, 1.25, lz + 3.9, 0.7, 0.12, 0.5, 0xffd54f);
    this.state.collidables.push({position:{x:lx, z:lz + 3.9}, w:2.4, d:0.6});
    // pojok santai: bean bag + globe + tanaman
    [[4.2, 3.6, 0xef5350], [3.3, 3.9, 0xffca28], [-4.4, 3.8, 0x42a5f5]].forEach(([x, z, c]) => this.dSph(lx + x, 0.45, lz + z, 0.55, c, false, 1, 0.8, 1));
    this.dCyl(lx - 3.4, 0.7, lz + 3.6, 0.05, 0.05, 1.4, 0x8d6e63, 6);
    this.dSph(lx - 3.4, 1.65, lz + 3.6, 0.38, 0x1e88e5);
    this.dBush(lx - 5.0, lz + 4.3, 1);
    this.dBush(lx + 5.0, lz + 4.3, 1);
    // fasad depan
    [-1, 1].forEach(sd => this.dBox(lx + sd*6, 2.5, lz + 5.05, 0.7, 5, 0.5, DARK));
    this.dBox(lx, 4.45, lz + 5.1, 12.6, 1.0, 0.3, DARK);
    this.dSign(lx, 4.45, lz + 5.27, 10.4, 0.8, [{t:'📚 PERPUSTAKAAN', size:46, glow:'#5eead4'}], {bg:['#0f766e','#064e3b'], border:'#2dd4bf'});
    this.dBox(lx, 4.9, lz + 6.2, 13, 0.2, 2.2, 0x37474f);
    this.dGlow(lx, 4.78, lz + 7.28, 13, 0.05, 0.05, 0xfff3b0);
    [-1, 1].forEach(sd => {
      [-2.6, 2.4].forEach(z => {
        const wx = lx + sd*6.33;
        this.dBox(wx, 2.6, lz + z, 0.08, 1.9, 2.8, DARK);
        this.dGlow(wx + sd*0.05, 2.6, lz + z, 0.05, 1.6, 2.5, 0x8fe3ff, 0.85);
      });
      this.dBox(lx + sd*6.33, 0.3, lz, 0.3, 0.6, 10.4, 0x455a64);
    });
    this.addInteriorLight(lx, 4, lz, 1.3, 0xfff2cc);
  },
  buildTeacherRoom() {
    const tx=-25, tz=-8;
    this.addWall(tx, 2, tz-3.5, 8, 4, 0.5, 0xf0ead8);
    this.addWall(tx-4, 2, tz, 0.5, 4, 7, 0xf0ead8);
    this.addWall(tx+4, 2, tz, 0.5, 4, 7, 0xf0ead8);
    this.addBox(tx, 4.2, tz, 8.5, 0.4, 7.5, 0x1e5a99);
    this.addInteriorLight(tx, 3, tz, 1.2, 0xfff2cc);
  },
  buildPrincipalRoom() {
    const s = this.state;
    const px = 68.5, pz = -37.5;
    const WALL = 0xf3ead8, WOOD = 0x5d3a1f, DWOOD = 0x3e2410, GOLD = 0xd4af37, BROWN = 0x7b4a2a, DARK = 0x263238, STONE = 0xb8b0a0, ROOF = 0x8c3b2a;
    const W = 10, D = 8, H = 4.2, dw = 2.6;
    const fz = pz + D / 2, bkz = pz - D / 2;
    /* pondasi batu + teras + lantai kayu */
    this.dBox(px, 0.04, pz + 0.6, W + 1.2, 0.08, D + 2.4, STONE);
    this.dBox(px, 0.1, fz + 1.7, 7.5, 0.06, 1.6, 0xd9d2bf);
    this.dBox(px, 0.1, pz, W - 0.6, 0.04, D - 0.6, 0x8a6a45);
    for (let i = -4; i <= 4; i++) this.dBox(px + i * 1.0, 0.125, pz, 0.03, 0.006, D - 0.6, 0x6f5233);
    this.dBox(px, 0.13, pz - 0.5, 5.8, 0.004, 4.4, GOLD);
    this.dBox(px, 0.136, pz - 0.5, 5.6, 0.012, 4.2, 0x7a1f2b);
    /* dinding */
    this.addWall(px, H / 2, bkz, W, H, 0.5, WALL);
    this.addWall(px - W / 2, H / 2, pz, 0.5, H, D, WALL);
    this.addWall(px + W / 2, H / 2, pz, 0.5, H, D, WALL);
    const sw = (W - dw) / 2;
    [-1, 1].forEach(sd => this.addWall(px + sd * (dw / 2 + sw / 2), H / 2, fz, sw, H, 0.5, WALL));
    this.addBox(px, 3.8, fz, dw, 0.8, 0.5, WALL);
    /* list kayu bawah + atas */
    this.dBox(px, 0.35, fz + 0.27, W + 0.2, 0.7, 0.08, BROWN);
    this.dBox(px, H - 0.05, fz + 0.27, W + 0.2, 0.12, 0.08, BROWN);
    /* atap joglo/limasan megah */
    this.dBox(px, H + 0.12, pz, W + 1.6, 0.24, D + 1.6, DARK);
    this._hip(px, H + 0.24, pz, (W + 2.2) / 2, (D + 2.2) / 2, 2.8, ROOF, 0.1);
    this.dBox(px, H + 0.26, fz + 0.9, W + 1.6, 0.06, 0.06, 0xffd9a0);
    this.dSph(px, H + 3.2, pz, 0.2, GOLD);
    this.dCyl(px, H + 3.0, pz, 0.04, 0.04, 0.4, GOLD, 6);
    /* tiang teras */
    [-1, 1].forEach(sd => {
      this.dCyl(px + sd * 3.6, H / 2, fz + 0.55, 0.17, 0.2, H, 0xf4ead2, 10);
      this.dBox(px + sd * 3.6, 0.15, fz + 0.55, 0.6, 0.3, 0.6, BROWN);
      this.dBox(px + sd * 3.6, H - 0.15, fz + 0.55, 0.6, 0.3, 0.6, GOLD);
      s.collidables.push({ position: { x: px + sd * 3.6, z: fz + 0.55 }, w: 0.3, d: 0.3 });
    });
    /* pintu ganda berkusen + papan nama */
    this.dBox(px - dw / 2 - 0.12, 1.75, fz + 0.27, 0.24, 3.5, 0.22, BROWN);
    this.dBox(px + dw / 2 + 0.12, 1.75, fz + 0.27, 0.24, 3.5, 0.22, BROWN);
    this.dBox(px, 3.5, fz + 0.27, dw + 0.6, 0.24, 0.22, BROWN);
    this.dGlow(px, 3.66, fz + 0.4, dw + 0.3, 0.04, 0.03, GOLD);
    {
      const pv = new THREE.Group();
      pv.position.set(px - dw / 2, 0, fz);
      const lf = new THREE.Mesh(this._getBoxGeo(dw, 3.4, 0.15), new THREE.MeshLambertMaterial({ color: 0x5a3418 }));
      lf.position.set(dw / 2, 1.7, 0);
      pv.add(lf);
      [[0.35, 2.4, 0.5, 1.2], [0.35, 0.95, 0.5, 1.2], [1.0, 2.4, 0.5, 1.2], [1.0, 0.95, 0.5, 1.2], [1.65, 2.4, 0.5, 1.2], [1.65, 0.95, 0.5, 1.2]].forEach(([ox, oy, pw, ph]) => {
        const pn = new THREE.Mesh(this._getBoxGeo(pw, ph, 0.04), new THREE.MeshLambertMaterial({ color: 0x7a4a24 }));
        pn.position.set(ox + 0.1, oy - 0.7, 0.09); pv.add(pn);
      });
      const hd = new THREE.Mesh(this._getBoxGeo(0.08, 0.5, 0.1), this._getMat(GOLD));
      hd.position.set(dw - 0.22, 1.6, 0.12); pv.add(hd);
      pv.userData = { open: false, doorW: dw, wallX: px, wallZ: fz, dir: 1 };
      s.scene.add(pv); s.doors.push(pv);
      s.collidables.push({ position: { x: px, z: fz }, w: dw / 2 + 0.3, d: 0.4, isDoor: true, doorRef: pv });
    }
    this.dSign(px, 3.84, fz + 0.4, 4.0, 0.56, [{ t: 'RUANG KEPALA SEKOLAH', size: 34, color: '#fff7e0', glow: '#f59e0b' }], { bg: ['#7b4a2a', '#4e2d17'], border: GOLD });
    /* jendela berdaun jendela hijau di kiri-kanan pintu */
    [-1, 1].forEach(sd => {
      const wx = px + sd * 3.35;
      this.dWindowZ(wx, 2.2, fz + 0.25, 1.9, 1.5, 0x9be7ff, 0x4e2d17);
      [-1, 1].forEach(sd2 => this.dBox(wx + sd2 * 1.35, 2.2, fz + 0.3, 0.5, 1.9, 0.06, 0x2e7d52));
    });
    [-1, 1].forEach(sd => {
      this.dBox(px + sd * (W / 2 + 0.01) + sd * 0.22, 2.3, pz - 0.5, 0.06, 1.7, 2.2, DARK);
      this.dGlow(px + sd * (W / 2 + 0.01) + sd * 0.26, 2.3, pz - 0.5, 0.05, 1.4, 1.9, 0x8fe3ff, 0.85);
    });
    /* ===== interior ===== */
    this.dBox(px, 0.9, bkz + 0.28, W - 0.6, 1.8, 0.06, WOOD);
    this.dGlow(px, 1.84, bkz + 0.3, W - 0.6, 0.04, 0.03, GOLD);
    this.dSign(px, 3.2, bkz + 0.3, 4.4, 0.82, [{ t: 'KEPALA SEKOLAH', size: 44, color: '#fde68a', glow: '#f59e0b' }], { bg: ['#7b4a2a', '#4e2d17'], border: GOLD });
    [-3.3, 3.3].forEach(dx => {
      this.dBox(px + dx, 2.5, bkz + 0.28, 1.2, 1.5, 0.05, DWOOD);
      this.dBox(px + dx, 2.5, bkz + 0.31, 1.0, 1.3, 0.03, 0xe0d6c0);
      this.dBox(px + dx, 2.6, bkz + 0.34, 0.5, 0.5, 0.02, 0x90a4ae);
    });
    /* lemari buku kiri & kanan */
    [-1, 1].forEach(sd => {
      const bxx = px + sd * (W / 2 - 0.55);
      this.dBox(bxx, 1.6, pz - 1.4, 0.5, 3.2, 3.6, DWOOD);
      [0.7, 1.5, 2.3].forEach((y, ri) => {
        this.dBox(bxx - sd * 0.02, y - 0.3, pz - 1.4, 0.52, 0.05, 3.6, WOOD);
        const cols = [[0xc94a2e, 0x1e5a99, 0x2e9e57, 0xffc107], [0xffc107, 0x6b3a9e, 0xef5350, 0x26a69a], [0x26a69a, 0xff8fb1, 0x1e88e5, 0xc94a2e]][ri];
        for (let ci = 0; ci < 4; ci++) this.dBox(bxx - sd * 0.15, y, pz - 2.5 + ci * 0.9, 0.3, 0.5, 0.78, cols[ci]);
      });
      s.collidables.push({ position: { x: bxx, z: pz - 1.4 }, w: 0.4, d: 1.9 });
    });
    /* meja kerja eksekutif */
    this.dBox(px, 0.85, pz - 1.2, 3.0, 0.1, 1.3, WOOD);
    [-1.2, 1.2].forEach(o => this.dBox(px + o, 0.4, pz - 1.2, 0.75, 0.8, 1.1, DWOOD));
    this.dBox(px, 0.5, pz - 0.58, 1.6, 0.7, 0.05, DWOOD);
    this.dBox(px - 0.8, 1.0, pz - 0.9, 0.55, 0.14, 0.14, GOLD);
    /* PC KEPALA SEKOLAH: monitor lengkung menghadap kursi */
    this.dBox(px, 0.92, pz - 0.92, 0.5, 0.03, 0.28, 0xb0bec5);
    this.dBox(px, 1.08, pz - 0.88, 0.09, 0.32, 0.05, 0xb0bec5);
    [[0, -0.98, 0], [-0.52, -1.02, 0.28], [0.52, -1.02, -0.28]].forEach(m => {
      this.dBox(px + m[0], 1.45, pz + m[1], 0.54, 0.62, 0.05, 0x111827, 0, m[2]);
      this.dGlow(px + m[0], 1.45, pz - 0.98 + (m[0] ? -0.072 : -0.03), 0.4, 0.5, 0.008, 0x1d4ed8, 0.95);
    });
    this.dGlow(px, 1.62, pz - 1.02, 0.36, 0.05, 0.008, 0xfde68a, 1);
    [-0.12, 0, 0.12].forEach((o, i) => this.dGlow(px + o, 1.4, pz - 1.02, 0.09, 0.12, 0.008, [0x34d399, 0xfbbf24, 0xf472b6][i], 1));
    /* keyboard mekanik + lampu */
    this.dBox(px, 0.915, pz - 1.6, 0.92, 0.035, 0.34, 0x1f2937);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) this.dBox(px - 0.396 + c * 0.072, 0.945, pz - 1.71 + r * 0.07, 0.056, 0.025, 0.052, r === 3 && c > 2 && c < 9 ? 0xfde68a : 0xe5e7eb);
    this.dGlow(px, 0.91, pz - 1.775, 0.9, 0.015, 0.012, 0x22d3ee, 1);
    /* mouse + alas */
    this.dBox(px - 0.72, 0.906, pz - 1.6, 0.36, 0.008, 0.36, 0x0f766e);
    this.dBox(px - 0.72, 0.935, pz - 1.6, 0.11, 0.05, 0.18, 0xf8fafc);
    this.dGlow(px - 0.72, 0.965, pz - 1.64, 0.018, 0.012, 0.05, 0x22d3ee, 1);
    /* CPU & berkas */
    this.dBox(px + 1.15, 1.2, pz - 1.35, 0.24, 0.6, 0.5, 0x111827);
    this.dGlow(px + 1.15, 1.2, pz - 1.61, 0.03, 0.44, 0.01, 0x22d3ee, 1);
    this.dBox(px + 0.7, 0.93, pz - 1.55, 0.3, 0.03, 0.38, 0xffffff);
    this.dCyl(px + 1.2, 1.0, pz - 0.9, 0.05, 0.05, 0.2, 0x37474f, 8);
    s.collidables.push({ position: { x: px, z: pz - 1.2 }, w: 1.55, d: 0.75 });
    /* KURSI KEPALA SEKOLAH (kursi kerja kulit sandaran tinggi) */
    this.dBox(px, 0.5, pz - 2.4, 0.9, 0.14, 0.9, 0x3b1d0a);
    this.dBox(px, 0.22, pz - 2.4, 0.12, 0.45, 0.12, 0x263238);
    this.dBox(px, 1.35, pz - 2.85, 0.95, 1.5, 0.14, 0x4a2410);
    this.dBox(px, 1.35, pz - 2.78, 0.75, 1.3, 0.05, 0x7a1f2b);
    [-0.5, 0.5].forEach(o => this.dBox(px + o, 0.85, pz - 2.4, 0.1, 0.1, 0.8, 0x3b1d0a));
    this.dSph(px, 2.15, pz - 2.85, 0.07, GOLD);
    s.chairs.push({ x: px, z: pz - 2.4, rotY: 0, label: 'Kursi Kepala Sekolah' });
    /* kursi tamu + sofa */
    [-0.9, 0.9].forEach(o => {
      this.dBox(px + o, 0.45, pz + 0.7, 0.7, 0.1, 0.7, 0x5a2d0c);
      this.dBox(px + o, 0.82, pz + 1.05, 0.7, 0.55, 0.08, 0x5a2d0c);
      s.chairs.push({ x: px + o, z: pz + 0.7, rotY: Math.PI, label: 'Kursi tamu' });
    });
    this.dBox(px + 3.4, 0.3, pz + 2.1, 1.0, 0.45, 2.8, 0x2e5d4b);
    this.dBox(px + 3.85, 0.75, pz + 2.1, 0.3, 0.9, 2.8, 0x24493a);
    this.dBox(px + 3.4, 0.1, pz + 2.1, 1.0, 0.2, 2.8, DWOOD);
    this.dBox(px + 2.3, 0.3, pz + 2.1, 0.8, 0.12, 1.3, WOOD);
    this.dCyl(px + 2.3, 0.36, pz + 2.1, 0.2, 0.2, 0.06, 0xffffff, 10);
    [1.5, 2.7].forEach(zz => s.chairs.push({ x: px + 3.3, z: pz + zz, rotY: -Math.PI / 2, label: 'Kursi sofa' }));
    s.collidables.push({ position: { x: px + 3.5, z: pz + 2.1 }, w: 0.7, d: 1.5 });
    /* bendera merah putih + tanaman */
    this.dCyl(px + 4.2, 1.3, bkz + 0.6, 0.04, 0.05, 2.6, 0xeceff1, 8);
    this.dBox(px + 3.7, 2.4, bkz + 0.6, 0.95, 0.28, 0.03, 0xe8112d);
    this.dBox(px + 3.7, 2.12, bkz + 0.6, 0.95, 0.28, 0.03, 0xffffff);
    this.dSph(px + 4.2, 2.65, bkz + 0.6, 0.07, GOLD);
    [[-4.2, 3.3], [-2.2, 3.4]].forEach(([dx, dz]) => {
      this.dCyl(px + dx, 0.3, pz + dz, 0.25, 0.2, 0.6, 0xb4532a, 10);
      this.dSph(px + dx, 0.95, pz + dz, 0.4, 0x2e9e57, false, 1, 1.3, 1);
    });
    /* lampu gantung */
    [-1.8, 1.8].forEach(o => {
      this.dCyl(px + o, 3.9, pz - 0.8, 0.012, 0.012, 0.6, 0x37474f, 4);
      this.dSph(px + o, 3.5, pz - 0.8, 0.22, 0xffe0b2, true);
    });
    this.addInteriorLight(px, 3.2, pz, 1.4, 0xfff2cc);
    /* halaman depan: jalan setapak + semak */
    this._dirtStrip(px, fz + 2.5, 5, 2.4, false);
    this._dirtStrip(px + 8, -29.5, 32, 2.2, true);
    this.dBush(px - 4.6, fz + 1.4, 1);
    this.dBush(px + 4.6, fz + 1.4, 1);
    this.dBush(px - 5.6, pz, 1);
    this.dBush(px + 5.6, pz, 1);
  },

  /* ===== LAPANGAN VOLI (di belakang tiang bendera) ===== */
  buildVolleyCourt() {
    const s = this.state;
    const cz = -52, HX = 5, HZ = 10;
    const vb = this._vb = {
      cz, HX, HZ, netH: 3.3, R: 0.42, mode:'idle', ball:null, pos:new THREE.Vector3(0, 0.6, -45), vel:new THREE.Vector3(),
      lastHit:'A', score:{a:0, b:0}, rally:0, deadT:0, willReturn:true, oppCool:0, hitCd:0, cfg:'1v2', isHost:true, mate:null, mateCool:0,
      jumpY:0, jumpV:0, poseT:0, pose:'', zone:false, opps:[], sb:null, netFault:false, landed:false
    };
    // dasar lapangan
    this.dBox(0, 0.04, cz, 15, 0.08, 25, 0x2f6f9f);
    this.dBox(0, 0.1, cz, 10.6, 0.04, 20.6, 0xd8734a);
    const L = (x, z, w, d) => this.dBox(x, 0.125, z, w, 0.01, d, 0xffffff);
    L(0, cz - HZ, 10.6, 0.14); L(0, cz + HZ, 10.6, 0.14);
    L(-HX, cz, 0.14, 20.6); L(HX, cz, 0.14, 20.6);
    L(0, cz, 10.6, 0.1);
    L(0, cz - 3.3, 10.6, 0.1); L(0, cz + 3.3, 10.6, 0.1);
    // net + tiang
    [-1, 1].forEach(sd => {
      this.dCyl(sd*5.45, 1.75, cz, 0.09, 0.11, 3.5, 0xeceff1, 10);
      this.dCyl(sd*5.45, 0.18, cz, 0.35, 0.35, 0.3, 0x455a64, 10);
      this.dBox(sd*5.45, 2.4, cz + sd*0.0, 0.2, 0.5, 0.2, 0xffc107);
      this.state.collidables.push({position:{x:sd*5.45, z:cz}, w:0.4, d:0.4});
    });
    const nc = document.createElement('canvas'); nc.width = 256; nc.height = 64;
    const n2 = nc.getContext('2d');
    n2.clearRect(0, 0, 256, 64);
    n2.strokeStyle = 'rgba(255,255,255,0.85)'; n2.lineWidth = 2;
    for (let x = 0; x <= 256; x += 8) { n2.beginPath(); n2.moveTo(x, 0); n2.lineTo(x, 64); n2.stroke(); }
    for (let y = 0; y <= 64; y += 8) { n2.beginPath(); n2.moveTo(0, y); n2.lineTo(256, y); n2.stroke(); }
    const ntex = new THREE.CanvasTexture(nc);
    const net = new THREE.Mesh(new THREE.PlaneGeometry(10.9, 1.6), new THREE.MeshBasicMaterial({map:ntex, transparent:true, side:THREE.DoubleSide}));
    net.position.set(0, 2.5, cz); s.scene.add(net);
    this.dBox(0, 3.3, cz, 10.9, 0.14, 0.06, 0xffffff);
    this.dBox(0, 1.7, cz, 10.9, 0.06, 0.04, 0xffffff);
    // kursi wasit + bangku + tiang lampu + papan nama
    this.dBox(6.9, 1.7, cz, 0.12, 3.4, 0.12, 0x607d8b);
    this.dBox(6.9, 3.4, cz, 0.9, 0.12, 0.9, 0x8d6e63);
    this.dBox(7.3, 3.9, cz, 0.12, 0.9, 0.9, 0x8d6e63);
    [[-8.4, cz - 3], [-8.4, cz + 3], [8.4, cz - 3], [8.4, cz + 3]].forEach(([x, z]) => {
      this.dBox(x, 0.45, z, 0.5, 0.9, 2.4, 0x8d6e63);
    });
    [[-8.2, cz - 11.5], [8.2, cz - 11.5], [-8.2, cz + 11.5], [8.2, cz + 11.5]].forEach(([x, z]) => {
      this.dCyl(x, 3.6, z, 0.08, 0.12, 7.2, 0x546e7a, 8);
      this.dBox(x, 7.2, z, 0.8, 0.2, 0.5, 0x37474f);
      this.dGlow(x, 7.08, z, 0.7, 0.05, 0.4, 0xfff3b0);
    });
    this.dBox(-3.2, 2.0, cz + 12.4, 0.2, 4.0, 0.2, 0x37474f);
    this.dBox(3.2, 2.0, cz + 12.4, 0.2, 4.0, 0.2, 0x37474f);
    this.dSign(0, 3.8, cz + 12.5, 6.6, 0.9, [{t:'🏐 LAPANGAN VOLI', size:48, glow:'#fde68a'}], {bg:['#1d4ed8','#1e3a8a'], border:'#fde68a'});
    // papan skor di tepi lapangan
    const sc = document.createElement('canvas'); sc.width = 512; sc.height = 192;
    const stex = new THREE.CanvasTexture(sc);
    const sb = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.65), new THREE.MeshBasicMaterial({map:stex, transparent:true, side:THREE.DoubleSide}));
    sb.position.set(-8.2, 4.6, cz); sb.rotation.y = Math.PI/2; s.scene.add(sb);
    this.dBox(-8.35, 2.2, cz - 1.5, 0.12, 4.4, 0.12, 0x37474f);
    this.dBox(-8.35, 2.2, cz + 1.5, 0.12, 4.4, 0.12, 0x37474f);
    vb.sb = {canvas:sc, tex:stex};
    // bola + bayangan
    const bc = document.createElement('canvas'); bc.width = 256; bc.height = 128;
    const b2 = bc.getContext('2d');
    b2.fillStyle = '#fafafa'; b2.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 8; i++) {
      b2.fillStyle = i % 2 ? '#1e88e5' : '#fdd835';
      b2.fillRect(i*32 + 6, 0, 14, 128);
    }
    b2.fillStyle = 'rgba(0,0,0,0.25)'; b2.fillRect(0, 62, 256, 3);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(vb.R, 18, 14), new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(bc)}));
    ball.castShadow = true; s.scene.add(ball); vb.ball = ball;
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 14), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0.4}));
    shadow.rotation.x = -Math.PI/2; shadow.position.y = 0.14; s.scene.add(shadow); vb.shadow = shadow;
    // dua lawan di sisi utara
    [[-2.4, 0xc62828, 'muda'], [2.4, 0xef6c00, 'dewasa']].forEach(([x, col, age]) => {
      const o = this.createCharacter({gender:'male', outfit:col, hat:'none', acc:'none', age});
      o.position.set(x, 0, cz - 6); o.userData.home = {x, z:cz - 6}; o.userData.vy = 0; o.userData.y = 0; o.userData.hitT = 0; o.userData.phase = 0;
      s.scene.add(o); vb.opps.push(o);
    });
    // teman bot (mode "1 + bot lawan 1 bot")
    const tm = this.createCharacter({gender:'male', outfit:0x2e7d32, hat:'none', acc:'none', age:'remaja'});
    tm.position.set(2.4, 0, cz + 6); tm.userData.home = {x:2.4, z:cz + 6}; tm.userData.vy = 0; tm.userData.y = 0; tm.userData.hitT = 0; tm.userData.phase = 0;
    tm.rotation.y = Math.PI; tm.visible = false; s.scene.add(tm); vb.mate = tm;
    this.state.collidables.push({position:{x:0, z:cz}, w:5.5, d:0.25});
    this._vbResetBall();
    this._vbSync();
    this._vbDrawScore();
    this._vbBuildUI();
  },
  _vbBuildUI() {
    if (document.getElementById('volleyPanel')) return;
    const css = document.createElement('style');
    css.textContent = `
#volleyPanel { position:fixed; right:96px; bottom:22px; z-index:17; display:none; flex-direction:column; align-items:flex-end; gap:8px; pointer-events:none; }
#volleyPanel.show { display:flex; }
#vbScore { pointer-events:none; padding:6px 14px; border-radius:20px; font-size:12px; font-weight:900; letter-spacing:1px; color:#fff; background:linear-gradient(135deg,rgba(30,64,175,.92),rgba(30,58,138,.92)); border:1.5px solid #fde68a; box-shadow:0 4px 14px rgba(0,0,0,.4); }
#vbGrid { display:grid; grid-template-columns:repeat(2,64px); gap:8px; pointer-events:auto; }
.vbBtn { height:56px; border-radius:16px; border:1.5px solid rgba(255,255,255,.4); color:#fff; font-size:10px; font-weight:900; letter-spacing:.5px; line-height:1.15; cursor:pointer; -webkit-user-select:none; user-select:none; touch-action:manipulation;
  background:linear-gradient(135deg,#1d4ed8,#0ea5e9); box-shadow:0 4px 0 rgba(0,0,60,.6), 0 8px 16px rgba(0,0,0,.35); }
.vbBtn:active { transform:translateY(3px); box-shadow:0 1px 0 rgba(0,0,60,.6); }
.vbBtn.serve { background:linear-gradient(135deg,#f59e0b,#fde047); color:#3b2400; }
.vbBtn.smash { background:linear-gradient(135deg,#dc2626,#f97316); }
.vbBtn.jump { background:linear-gradient(135deg,#16a34a,#4ade80); color:#052e16; }
.vbBtn.cfg { background:linear-gradient(135deg,#475569,#1e293b); height:40px; }
#vbMenu { position:fixed; inset:0; z-index:160; display:none; align-items:center; justify-content:center; background:rgba(0,0,0,.55); }
#vbMenu.show { display:flex; }
#vbMenu .vbBox { width:min(340px,92vw); padding:18px 16px; border-radius:20px; background:linear-gradient(160deg,#1e3a8a,#0f172a); border:2px solid #fde68a; box-shadow:0 12px 40px rgba(0,0,0,.6); display:flex; flex-direction:column; gap:10px; }
#vbMenu .vbTitle { color:#fde68a; font-weight:900; font-size:17px; text-align:center; letter-spacing:.5px; margin-bottom:4px; }
#vbMenu .vbOpt { padding:13px 12px; border-radius:14px; border:1.5px solid rgba(255,255,255,.35); background:linear-gradient(135deg,#1d4ed8,#0ea5e9); color:#fff; font-size:13.5px; font-weight:800; cursor:pointer; text-align:left; touch-action:manipulation; }
#vbMenu .vbOpt.on { background:linear-gradient(135deg,#f59e0b,#fde047); color:#3b2400; border-color:#fff; }
#vbMenu .vbOpt:active { transform:scale(.97); }
#vbMenu .vbClose { padding:10px; border-radius:12px; border:1px solid rgba(255,255,255,.3); background:rgba(255,255,255,.08); color:#cbd5e1; font-weight:700; cursor:pointer; }
#vbHint { pointer-events:none; font-size:9.5px; font-weight:700; color:#e0f2fe; text-shadow:0 1px 3px #000; text-align:right; }
@media (max-width:600px) { #volleyPanel { right:86px; } #vbGrid { grid-template-columns:repeat(2,58px); } .vbBtn { height:52px; font-size:9.5px; } }`;
    document.head.appendChild(css);
    const p = document.createElement('div');
    p.id = 'volleyPanel';
    p.innerHTML = `<div id="vbScore">🏐 KAMU 0 : 0 LAWAN</div>
      <div id="vbGrid">
        <button class="vbBtn serve" data-a="serve">🏐<br>SERVIS</button>
        <button class="vbBtn" data-a="bump">🙌<br>PASSING</button>
        <button class="vbBtn jump" data-a="jump">⬆️<br>LOMPAT</button>
        <button class="vbBtn smash" data-a="spike">💥<br>PUKUL</button>
        <button class="vbBtn cfg" data-a="menu" style="grid-column:span 2">⚙️ SETTINGS VOLI</button>
      </div>
      <div id="vbHint">Spasi=Lompat • V=Servis • Q=Passing • R=Pukul</div>`;
    document.body.appendChild(p);
    const menu = document.createElement('div');
    menu.id = 'vbMenu';
    menu.innerHTML = `<div class="vbBox"><div class="vbTitle">🏐 Pilih Settings Voli</div>
      <button class="vbOpt" data-c="1v1">👤 1 lawan 1 bot</button>
      <button class="vbOpt" data-c="1b1">👥 1 + bot lawan 1 bot</button>
      <button class="vbOpt" data-c="1v2">⚔️ 1 lawan 2 bot</button>
      <button class="vbOpt" data-c="mabar">🎮 Mabar Voli dengan Teman 1 lawan 1</button>
      <button class="vbClose">Tutup</button></div>`;
    document.body.appendChild(menu);
    menu.querySelectorAll('.vbOpt').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); if (this._vbSetCfg(b.dataset.c)) this._vbCloseMenu(); }));
    menu.querySelector('.vbClose').addEventListener('click', e => { e.stopPropagation(); this._vbCloseMenu(); });
    p.querySelectorAll('.vbBtn').forEach(b => {
      const fire = e => { e.preventDefault(); e.stopPropagation(); if (b.dataset.a === 'menu') this._vbOpenMenu(); else this.vbAction(b.dataset.a); };
      b.addEventListener('pointerdown', fire);
    });
    window.addEventListener('keydown', e => {
      const vb = this._vb;
      if (!vb || !vb.zone) return;
      if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return;
      const k = e.key.toLowerCase();
      if (k === ' ') { e.preventDefault(); this.vbAction('jump'); }
      else if (k === 'v') this.vbAction('serve');
      else if (k === 'q') this.vbAction('bump');
      else if (k === 'r') this.vbAction('spike');
    });
  },
  _vbDrawScore() {
    const vb = this._vb; if (!vb || !vb.sb) return;
    const c = vb.sb.canvas.getContext('2d');
    c.fillStyle = '#0b1b3a'; c.fillRect(0, 0, 512, 192);
    c.strokeStyle = '#fde68a'; c.lineWidth = 8; c.strokeRect(4, 4, 504, 184);
    c.textAlign = 'center'; c.fillStyle = '#fde68a'; c.font = 'bold 34px Arial'; c.fillText('🏐 VOLI SEKOLAH', 256, 50);
    c.fillStyle = '#fff'; c.font = 'bold 84px Arial'; c.fillText(vb.score.a + '  :  ' + vb.score.b, 256, 140);
    c.font = 'bold 22px Arial'; c.fillStyle = '#93c5fd'; c.fillText('KAMU', 100, 178); c.fillText('LAWAN', 412, 178);
    vb.sb.tex.needsUpdate = true;
    const el = document.getElementById('vbScore');
    if (el) el.textContent = '🏐 KAMU ' + vb.score.a + ' : ' + vb.score.b + ' LAWAN' + (vb.rally > 1 ? '  • Reli ' + vb.rally : '');
  },
  _vbResetBall() {
    const vb = this._vb;
    vb.mode = 'idle'; vb.pos.set(0, vb.R + 0.14, vb.cz + 7); vb.vel.set(0, 0, 0);
    vb.rally = 0; vb.netFault = false; vb.landed = false; vb.lastHit = 'A';
    vb.opps.forEach(o => { o.position.x = o.userData.home.x; o.position.z = o.userData.home.z; });
    if (vb.mate) { vb.mate.position.x = vb.mate.userData.home.x; vb.mate.position.z = vb.mate.userData.home.z; }
  },
  _vbBeep(f, d) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this._vbAC = this._vbAC || new AC();
      const o = this._vbAC.createOscillator(), g = this._vbAC.createGain();
      o.type = 'triangle'; o.frequency.value = f; g.gain.value = 0.08;
      o.connect(g); g.connect(this._vbAC.destination);
      o.start(); g.gain.exponentialRampToValueAtTime(0.0001, this._vbAC.currentTime + (d || 0.12)); o.stop(this._vbAC.currentTime + (d || 0.12));
    } catch (_) {}
  },
  // lempar bola ke titik target dalam T detik
  _vbLaunch(tx, ty, tz, T) {
    const vb = this._vb, g = 22;
    vb.vel.set((tx - vb.pos.x) / T, ((ty - vb.pos.y) + 0.5 * g * T * T) / T, (tz - vb.pos.z) / T);
  },
  _vbLaunchOver(tx, tz, T0) {
    const vb = this._vb, g = 22;
    let T = T0;
    for (let k = 0; k < 10; k++) {
      this._vbLaunch(tx, vb.R + 0.14, tz, T);
      if (Math.abs(vb.vel.z) < 0.01) break;
      const t = (vb.cz - vb.pos.z) / vb.vel.z;
      if (t <= 0 || t >= T) break;
      const y = vb.pos.y + vb.vel.y * t - 0.5 * g * t * t;
      if (y > vb.netH + 0.55) break;
      T += 0.1;
    }
  },
  vbAction(type) {
    const s = this.state, vb = this._vb;
    if (!vb || !vb.zone || !s.playerObj || s.dialogActive) return;
    const p = s.playerObj.position;
    if (type === 'jump') {
      if (vb.jumpY <= 0.02 && !s.sitting) { vb.jumpV = 11; vb.pose = 'jump'; vb.poseT = 0.9; this._vbBeep(520, 0.08); }
      return;
    }
    if (vb.cfg === 'mabar' && !vb.isHost) {
      // teman (tamu): kirim aksi ke pembuat voli, bola dihitung di sana
      if (!vb._netRef) return;
      vb.pose = type === 'spike' ? 'spike' : 'bump'; vb.poseT = 0.35;
      try { vb._netRef.child('acts').push({type, x:p.x, y:p.y, z:p.z, ts:Date.now()}); } catch (_) {}
      return;
    }
    this._vbDo(type, 'A', {x:p.x, y:p.y, z:p.z}, true);
  },
  // side: 'A' = sisi selatan (pemain / pembuat), 'B' = sisi utara (teman online)
  _vbDo(type, side, p, local) {
    const vb = this._vb;
    const say = m => { if (local) this.showToast(m); };
    const dir = side === 'A' ? -1 : 1;
    const own = side === 'A' ? p.z > vb.cz : p.z < vb.cz;
    if (vb.mode === 'dead') return;
    if (type === 'serve') {
      if (vb.mode !== 'idle') { say('🏐 Reli sedang berjalan'); return; }
      if (!own) { say(side === 'A' ? '⬇️ Berdiri di sisi selatan net untuk servis' : '⬆️ Berdiri di sisi utara net untuk servis'); return; }
      vb.pos.set(p.x, p.y + 3.0, p.z + dir * 0.6);
      const tx = (Math.random() - 0.5) * 7, tz = vb.cz + dir * (3 + Math.random() * 6);
      this._vbLaunchOver(tx, tz, 1.5);
      vb.mode = 'rally'; vb.lastHit = side; vb.rally = 1; vb.landed = false; vb.hitCd = 0.25; vb.netFault = false;
      if (local) { vb.pose = 'bump'; vb.poseT = 0.35; }
      if (vb.cfg !== 'mabar') this._vbOppDecide();
      this._vbBeep(300, 0.12); this._vbDrawScore();
      return;
    }
    if (vb.mode !== 'rally' || vb.hitCd > 0) { if (vb.mode === 'idle') say('🏐 Tekan SERVIS dulu'); return; }
    const b = vb.pos;
    const wrongSide = side === 'A' ? b.z < vb.cz - 0.6 : b.z > vb.cz + 0.6;
    if (wrongSide) { say('❌ Bola di sisi lawan'); return; }
    if (type === 'bump') {
      const d = Math.hypot(b.x - p.x, b.z - p.z);
      if (d > 3.2 || b.y > p.y + 3.1) { say('❌ Bola terlalu jauh'); return; }
      const tx = Math.max(-3.5, Math.min(3.5, p.x * 0.6)), tz = vb.cz - dir * 2.8;
      this._vbLaunch(tx, 0.9, tz, 1.5);
      vb.lastHit = side; vb.rally++; vb.hitCd = 0.3; if (local) { vb.pose = 'bump'; vb.poseT = 0.35; } this._vbBeep(380, 0.1);
      this._vbDrawScore(); return;
    }
    if (type === 'spike') {
      const dx = b.x - p.x, dz = b.z - p.z, dy = b.y - (p.y + 3.0);
      if (Math.hypot(dx, dz) > 3.0 || Math.abs(dy) > 2.6 || b.y < p.y + 1.8) { say('❌ Bola di luar jangkauan'); return; }
      const air = p.y > 0.5;
      const tx = (Math.random() - 0.5) * 8.4, tz = vb.cz + dir * (2.5 + Math.random() * 6.5);
      this._vbLaunchOver(tx, tz, air ? 0.7 : 1.25);
      vb.lastHit = side; vb.rally++; vb.hitCd = 0.3; if (local) { vb.pose = 'spike'; vb.poseT = 0.4; } this._vbBeep(180, 0.16);
      if (vb.cfg !== 'mabar' && side === 'A') this._vbOppDecide(air ? 0.6 : 0.8);
      this._vbDrawScore();
      if (air) say('💥 SMASH!');
    }
  },
  /* ----- pengaturan mode voli ----- */
  _vbActOpps() {
    const vb = this._vb;
    if (vb.cfg === 'mabar') return [];
    return vb.cfg === '1v2' ? vb.opps : vb.opps.slice(0, 1);
  },
  _vbOpenMenu() {
    const m = document.getElementById('vbMenu'); if (!m) return;
    const vb = this._vb;
    m.querySelectorAll('.vbOpt').forEach(b => b.classList.toggle('on', b.dataset.c === vb.cfg));
    m.classList.add('show');
  },
  _vbCloseMenu() { const m = document.getElementById('vbMenu'); if (m) m.classList.remove('show'); },
  _vbSetCfg(cfg) {
    const vb = this._vb, s = this.state;
    let asGuest = false;
    if (cfg === 'mabar') {
      const others = Object.keys(s.mabarPlayers || {}).length;
      if (!s.mabarActive || !s.currentRoomCode || !others) { this.showToast('🎮 Belum ada teman di room. Buka MABAR dan ajak teman dulu.'); return false; }
      this._vbNetInit();
      if (!vb._netRef) { this.showToast('❌ Koneksi online belum siap'); return false; }
      const rc = vb._remoteCfg;
      asGuest = !!(rc && rc.mode === 'mabar' && rc.host && rc.host !== s.anonymousUserId && Date.now() - (rc.ts || 0) < 6 * 3600 * 1000);
    }
    if (vb.cfg === 'mabar' && vb.isHost && cfg !== 'mabar') this._vbClearRemoteCfg();
    vb.cfg = cfg; vb.isHost = !asGuest;
    const nOpp = this._vbActOpps().length;
    vb.opps.forEach((o, i) => { o.visible = i < nOpp; });
    vb.mate.visible = cfg === '1b1';
    vb.mate.position.set(vb.mate.userData.home.x, 0, vb.mate.userData.home.z);
    vb.score.a = 0; vb.score.b = 0; vb.lastEv = null;
    this._vbResetBall(); this._vbDrawScore();
    const names = {'1v1':'1 lawan 1 bot', '1b1':'1 + bot lawan 1 bot', '1v2':'1 lawan 2 bot', 'mabar':'Mabar Voli 1 lawan 1'};
    if (cfg === 'mabar') {
      if (asGuest) this.showToast('🎮 Bergabung Mabar Voli — kamu di sisi UTARA net. Teman servis dulu.');
      else {
        try { vb._netRef.child('cfg').set({mode:'mabar', host:s.anonymousUserId, ts:Date.now()}); vb._netRef.child('cfg').onDisconnect().remove(); } catch (_) {}
        this.showToast('🎮 Mabar Voli 1 lawan 1 — kamu di sisi SELATAN, teman di sisi UTARA. Tekan SERVIS.');
      }
    } else this.showToast('🏐 Mode: ' + names[cfg] + ' — tekan SERVIS');
    return true;
  },
  _vbClearRemoteCfg() {
    const vb = this._vb;
    try { if (vb._netRef) { vb._netRef.child('cfg').remove(); vb._netRef.child('st').remove(); } } catch (_) {}
  },
  /* ----- jaringan voli (mabar teman) ----- */
  _vbNetInit() {
    const s = this.state, vb = this._vb;
    if (typeof mabarDB === 'undefined' || !mabarDB || !s.mabarActive || !s.currentRoomCode) return;
    if (vb._netCode === s.currentRoomCode) return;
    this._vbNetStop();
    vb._netCode = s.currentRoomCode;
    const base = mabarDB.ref('rooms/' + s.currentRoomCode + '/volley');
    vb._netRef = base;
    vb._actStart = Date.now();
    vb._cfgCb = base.child('cfg').on('value', snap => { vb._remoteCfg = snap.val(); this._vbOnCfg(vb._remoteCfg); });
    vb._stCb = base.child('st').on('value', snap => { const v = snap.val(); if (v) this._vbOnState(v); });
    vb._actCb = base.child('acts').on('child_added', snap => {
      const a = snap.val();
      try { snap.ref.remove(); } catch (_) {}
      if (!a || a.ts < vb._actStart - 2000) return;
      if (vb.cfg === 'mabar' && vb.isHost) this._vbDo(a.type, 'B', {x:a.x, y:a.y || 0, z:a.z}, false);
    });
  },
  _vbNetStop() {
    const vb = this._vb;
    if (vb._netRef) {
      try { vb._netRef.child('cfg').off('value', vb._cfgCb); vb._netRef.child('st').off('value', vb._stCb); vb._netRef.child('acts').off('child_added', vb._actCb); } catch (_) {}
    }
    vb._netRef = null; vb._netCode = null; vb._remoteCfg = null;
    if (vb.cfg === 'mabar') { vb.cfg = '1v2'; vb.isHost = true; vb.opps.forEach(o => o.visible = true); vb.mate.visible = false; }
  },
  _vbOnCfg(v) {
    const vb = this._vb, s = this.state;
    if (v && v.mode === 'mabar' && v.host !== s.anonymousUserId) {
      if (vb.zone && vb.cfg !== 'mabar' && Date.now() - (v.ts || 0) < 6 * 3600 * 1000) {
        vb.cfg = 'mabar'; vb.isHost = false;
        vb.opps.forEach(o => o.visible = false); vb.mate.visible = false;
        vb.score.a = 0; vb.score.b = 0; this._vbResetBall(); this._vbDrawScore();
        this.showToast('🎮 Teman mengajak Mabar Voli 1 lawan 1! Kamu di sisi UTARA net.');
      }
    } else if (!v && vb.cfg === 'mabar' && !vb.isHost) {
      vb.cfg = '1v2'; vb.isHost = true; vb.opps.forEach(o => o.visible = true);
      this._vbResetBall(); this.showToast('🏐 Teman keluar dari Mabar Voli. Kembali ke 1 lawan 2 bot.');
    }
  },
  _vbOnState(v) {
    const vb = this._vb;
    if (vb.cfg !== 'mabar' || vb.isHost) return;
    const tgt = new THREE.Vector3(v.x, v.y, v.z);
    if (v.m === 'idle' || vb.pos.distanceTo(tgt) > 2) vb.pos.copy(tgt); else vb.pos.lerp(tgt, 0.6);
    vb.vel.set(v.vx, v.vy, v.vz); vb.mode = v.m; vb.rally = v.r || 0;
    if (v.sb !== vb.score.a || v.sa !== vb.score.b) { vb.score.a = v.sb || 0; vb.score.b = v.sa || 0; this._vbDrawScore(); }
    if (v.ev && v.ev.id !== vb._lastEv) {
      vb._lastEv = v.ev.id;
      const mine = v.ev.team === 'B';
      this.showToast((mine ? '🎉 Poin KAMU! ' : '😅 Poin TEMAN. ') + v.ev.msg + '  (' + vb.score.a + ':' + vb.score.b + ')');
      if (v.ev.win) this.showToast(v.ev.win === 'B' ? '🏆 KAMU MENANG!' : '🥈 Teman menang, coba lagi!');
    }
  },
  _vbNetTick(dt) {
    const vb = this._vb, s = this.state;
    vb._chk = (vb._chk || 0) + dt;
    if (vb._chk >= 1) { vb._chk = 0; this._vbNetInit(); }
    if (vb.cfg === 'mabar' && vb.isHost && vb._netRef) {
      vb._stAcc = (vb._stAcc || 0) + dt;
      if (vb._stAcc >= 0.1) {
        vb._stAcc = 0;
        if (vb.mode === 'idle' && vb._idleSent) return;
        vb._idleSent = vb.mode === 'idle';
        const f = n => Math.round(n * 100) / 100;
        try {
          vb._netRef.child('st').set({x:f(vb.pos.x), y:f(vb.pos.y), z:f(vb.pos.z), vx:f(vb.vel.x), vy:f(vb.vel.y), vz:f(vb.vel.z), m:vb.mode, sa:vb.score.a, sb:vb.score.b, r:vb.rally, ev:vb.lastEv || null, ts:Date.now()});
        } catch (_) {}
      }
    }
  },
  _vbMateAI(dt) {
    const vb = this._vb, s = this.state, m = vb.mate, u = m.userData, b = vb.pos;
    if (!m.visible) return;
    vb.mateCool = Math.max(0, (vb.mateCool || 0) - dt);
    const pl = s.playerObj.position;
    let tx = u.home.x, tz = u.home.z;
    const chase = vb.mode === 'rally' && b.z > vb.cz - 1.0 && vb.lastHit === 'B' && Math.hypot(b.x - pl.x, b.z - pl.z) > 2.8;
    if (chase) { tx = Math.max(-4.6, Math.min(4.6, b.x)); tz = Math.max(vb.cz + 1.6, Math.min(vb.cz + 9.4, b.z)); }
    const dx = tx - m.position.x, dz = tz - m.position.z, d = Math.hypot(dx, dz);
    if (d > 0.1) {
      const sp = Math.min(d, 6.0 * dt);
      m.position.x += dx / d * sp; m.position.z += dz / d * sp;
      m.rotation.y = Math.atan2(dx, dz);
      u.phase += 0.3; this.animateWalk(m, u.phase, false);
    } else { this.animateWalk(m, 0, false); m.rotation.y = Math.PI; }
    if (u.hitT > 0) {
      u.hitT -= dt;
      if (u.armL) u.armL.rotation.x = -2.7; if (u.armR) u.armR.rotation.x = -2.7;
      u.vy -= 26 * dt; u.y = Math.max(0, u.y + u.vy * dt);
    } else u.y = 0;
    m.position.y = u.y;
    if (chase && vb.mateCool <= 0 && b.z > vb.cz + 0.3 && b.y < 4.6 && Math.hypot(b.x - m.position.x, b.z - m.position.z) < 2.3) {
      u.hitT = 0.45; u.vy = 8; vb.mateCool = 0.7;
      if (Math.random() < 0.88) {
        const tx2 = (Math.random() - 0.5) * 8, tz2 = vb.cz - 2.5 - Math.random() * 6.5;
        this._vbLaunchOver(tx2, tz2, 1.15);
        vb.lastHit = 'A'; vb.rally++; vb.hitCd = 0.25; vb.landed = false;
        this._vbOppDecide(0.72); this._vbBeep(300, 0.1); this._vbDrawScore();
      }
    }
  },
  _vbOppDecide(p) { this._vb.willReturn = Math.random() < (p === undefined ? 0.8 : p); },
  _vbPoint(team, msg) {
    const vb = this._vb;
    vb.mode = 'dead'; vb.deadT = 1.9;
    if (team === 'A') vb.score.a++; else vb.score.b++;
    const online = vb.cfg === 'mabar';
    if (online) msg = /net/i.test(msg) ? 'Kena net!' : (/keluar/i.test(msg) ? 'Bola keluar!' : 'Bola jatuh di lapangan!');
    this.showToast((team === 'A' ? '🎉 Poin KAMU! ' : (online ? '😅 Poin TEMAN. ' : '😅 Poin LAWAN. ')) + msg + '  (' + vb.score.a + ':' + vb.score.b + ')');
    let win = null;
    if (vb.score.a >= 11 || vb.score.b >= 11) {
      win = vb.score.a > vb.score.b ? 'A' : 'B';
      this.showToast(win === 'A' ? '🏆 KAMU MENANG!' : (online ? '🥈 Teman menang, coba lagi!' : '🥈 Lawan menang, coba lagi!'));
      vb.score.a = 0; vb.score.b = 0;
    }
    if (online) vb.lastEv = {id:Date.now() + '_' + Math.random().toString(36).slice(2, 6), team, msg, win};
    this._vbDrawScore();
    this._vbBeep(team === 'A' ? 660 : 220, 0.3);
  },
  updateVolley(dt) {
    const s = this.state, vb = this._vb;
    if (!vb || !s.playerObj) return;
    const p = s.playerObj;
    // zona lapangan -> tampilkan panel
    const inZone = Math.abs(p.position.x) < 9.5 && p.position.z < -37 && p.position.z > -67;
    if (inZone !== vb.zone) {
      vb.zone = inZone;
      const el = document.getElementById('volleyPanel'); if (el) el.classList.toggle('show', inZone);
      if (inZone) { this.showToast('🏐 Lapangan Voli! Pilih Settings Voli'); this._vbOpenMenu(); }
      else {
        this._vbCloseMenu();
        if (vb.cfg === 'mabar') { if (vb.isHost) this._vbClearRemoteCfg(); vb.cfg = '1v2'; vb.isHost = true; vb.opps.forEach(o => o.visible = true); vb.mate.visible = false; this._vbResetBall(); }
      }
    }
    this._vbNetTick(dt);
    // lompat
    if (vb.jumpV !== 0 || vb.jumpY > 0) {
      vb.jumpV -= 26 * dt; vb.jumpY += vb.jumpV * dt;
      if (vb.jumpY <= 0) { vb.jumpY = 0; vb.jumpV = 0; }
      p.position.y = vb.jumpY;
    }
    // pose lengan (setelah animasi jalan)
    if (vb.poseT > 0) {
      vb.poseT -= dt;
      const u = p.userData;
      if (vb.pose === 'spike') { if (u.armR) u.armR.rotation.x = -3.0 + (0.4 - Math.max(0, vb.poseT)) * 9; if (u.armL) u.armL.rotation.x = -2.8; }
      else if (vb.pose === 'bump') { if (u.armL) u.armL.rotation.x = -1.2; if (u.armR) u.armR.rotation.x = -1.2; }
      else if (vb.pose === 'jump' && vb.jumpY > 0) { if (u.armL) u.armL.rotation.x = -2.6; if (u.armR) u.armR.rotation.x = -2.6; }
    }
    // hanya simulasi bola jika dekat atau sedang reli
    if (!vb.zone && vb.mode === 'idle') { this._vbSync(); return; }
    vb.hitCd = Math.max(0, vb.hitCd - dt);
    const guest = vb.cfg === 'mabar' && !vb.isHost;
    if (vb.mode === 'dead' && !guest) { vb.deadT -= dt; if (vb.deadT <= 0) { this._vbResetBall(); } }
    if (vb.mode !== 'idle') {
      const g = 22, steps = 2, h = dt / steps, R = vb.R;
      for (let i = 0; i < steps; i++) {
        const pz0 = vb.pos.z;
        vb.vel.y -= g * h;
        vb.pos.x += vb.vel.x * h; vb.pos.y += vb.vel.y * h; vb.pos.z += vb.vel.z * h;
        // net
        if (!guest && (pz0 - vb.cz) * (vb.pos.z - vb.cz) < 0 && vb.pos.y < vb.netH + R * 0.3 && Math.abs(vb.pos.x) < 5.5) {
          if (vb.mode === 'rally' && !vb.netFault) {
            vb.netFault = true;
            vb.vel.z *= -0.25; vb.vel.x *= 0.4; vb.pos.z = pz0;
            this._vbPoint(vb.lastHit === 'A' ? 'B' : 'A', 'Kena net!');
          } else { vb.vel.z *= -0.3; vb.pos.z = pz0; }
        }
        // lantai
        if (vb.pos.y <= R + 0.14 && vb.vel.y < 0) {
          vb.pos.y = R + 0.14;
          if (vb.mode === 'rally' && !vb.landed && !guest) {
            vb.landed = true;
            const inC = Math.abs(vb.pos.x) <= vb.HX + 0.15 && Math.abs(vb.pos.z - vb.cz) <= vb.HZ + 0.15;
            const sideS = vb.pos.z > vb.cz;
            if (inC) this._vbPoint(sideS ? 'B' : 'A', sideS ? 'Bola jatuh di sisimu.' : 'Bola jatuh di sisi lawan!');
            else this._vbPoint(vb.lastHit === 'A' ? 'B' : 'A', 'Bola keluar!');
            this._vbBeep(140, 0.1);
          }
          vb.vel.y *= -0.55; vb.vel.x *= 0.8; vb.vel.z *= 0.8;
          if (Math.abs(vb.vel.y) < 1.2) vb.vel.y = 0;
        }
        if (vb.pos.y <= R + 0.14 && vb.vel.y === 0) { vb.vel.x *= 0.96; vb.vel.z *= 0.96; }
      }
      if (vb.cfg !== 'mabar') { this._vbOppAI(dt); if (vb.cfg === '1b1') this._vbMateAI(dt); }
    }
    this._vbSync();
  },
  _vbSync() {
    const vb = this._vb; if (!vb || !vb.ball) return;
    vb.ball.position.copy(vb.pos);
    vb.ball.rotation.x += vb.vel.z * 0.02; vb.ball.rotation.z -= vb.vel.x * 0.02;
    const hgt = Math.max(0, vb.pos.y - 0.14);
    vb.shadow.position.set(vb.pos.x, 0.135, vb.pos.z);
    const sc = Math.max(0.35, 1 - hgt * 0.1); vb.shadow.scale.set(sc, sc, sc);
    vb.shadow.material.opacity = Math.max(0.12, 0.42 - hgt * 0.04);
  },
  _vbOppAI(dt) {
    const vb = this._vb, s = this.state, b = vb.pos;
    vb.oppCool = Math.max(0, vb.oppCool - dt);
    const act = this._vbActOpps();
    act.forEach((o, i) => {
      const u = o.userData;
      let tx = u.home.x, tz = u.home.z;
      const chase = vb.mode === 'rally' && b.z < vb.cz + 1.5 && vb.lastHit === 'A';
      if (chase) {
        // pemain terdekat mengejar bola
        const other = act.length > 1 ? act[1 - i] : null;
        const mine = Math.hypot(b.x - o.position.x, b.z - o.position.z), theirs = other ? Math.hypot(b.x - other.position.x, b.z - other.position.z) : Infinity;
        if (mine <= theirs) { tx = Math.max(-4.6, Math.min(4.6, b.x)); tz = Math.max(vb.cz - 9.4, Math.min(vb.cz - 1.6, b.z)); }
      }
      const dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz);
      if (d > 0.1) {
        const sp = Math.min(d, 6.5 * dt);
        o.position.x += dx / d * sp; o.position.z += dz / d * sp;
        u.phase += 0.3; this.animateWalk(o, u.phase, false);
      } else this.animateWalk(o, 0, false);
      // lompat/pukul
      if (u.hitT > 0) {
        u.hitT -= dt;
        if (u.armL) u.armL.rotation.x = -2.7; if (u.armR) u.armR.rotation.x = -2.7;
        u.vy -= 26 * dt; u.y = Math.max(0, u.y + u.vy * dt);
      } else { u.y = 0; }
      o.position.y = u.y;
      // kembalikan bola
      if (chase && vb.oppCool <= 0 && b.z < vb.cz - 0.5 && b.y < 5.2) {
        const near = Math.hypot(b.x - o.position.x, b.z - o.position.z) < 2.3;
        if (near) {
          u.hitT = 0.45; u.vy = 8; vb.oppCool = 0.6;
          if (vb.willReturn) {
            const pl = s.playerObj.position;
            const bad = Math.random() < 0.12;
            const tx2 = bad ? (Math.random() < 0.5 ? -7 : 7) : Math.max(-4.6, Math.min(4.6, pl.x + (Math.random() - 0.5) * 7));
            const tz2 = bad ? vb.cz + 5 : vb.cz + 2 + Math.random() * 7;
            const hard = b.y > 3.4 && Math.random() < 0.5;
            this._vbLaunchOver(tx2, tz2, hard ? 0.8 : 1.45);
            vb.lastHit = 'B'; vb.rally++; vb.hitCd = 0.25; vb.landed = false;
            this._vbBeep(hard ? 170 : 340, 0.12); this._vbDrawScore();
          }
        }
      }
    });
  },
  /* ================================================================
     PANGGUNG HADROH  (modern, di sebelah barat — jauh dari lapangan voli)
     - Pemain yang naik panggung = VOKAL (pegang mic)
     - 7 NPC duduk memainkan: Bass, Tam, Darbuka, Tamborin
     - Sound disinkronkan lewat Firebase room (Mabar & Server Public)
     ================================================================ */
  _hdSounds: [
    {id:1, name:'Sound 1', el:'hadrohAudio1'}
    // TAMBAH SOUND BARU: taruh <audio id="hadrohAudio2" loop src="data:audio/mpeg;base64,..."> di HTML,
    // lalu tambahkan baris: {id:2, name:'Sound 2', el:'hadrohAudio2'}  (menu otomatis ikut bertambah)
  ],
  _hdG(k, f) { return this._cgeo(k, f); },
  _hdMandala() {
    if (this._hdMandalaTex) return this._hdMandalaTex;
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, '#fff7d6'); g.addColorStop(1, '#e6d6a0');
    c.fillStyle = g; c.beginPath(); c.arc(128, 128, 126, 0, 6.283); c.fill();
    c.strokeStyle = '#0f766e'; c.lineWidth = 7;
    for (let i = 0; i < 2; i++) { c.save(); c.translate(128, 128); c.rotate(i * Math.PI / 4); c.strokeRect(-68, -68, 136, 136); c.restore(); }
    c.strokeStyle = '#b45309'; c.lineWidth = 5;
    c.beginPath(); c.arc(128, 128, 100, 0, 6.283); c.stroke();
    c.beginPath(); c.arc(128, 128, 116, 0, 6.283); c.stroke();
    c.fillStyle = '#b45309';
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; c.beginPath(); c.arc(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108, 4, 0, 6.283); c.fill(); }
    c.fillStyle = '#0f766e'; c.beginPath(); c.arc(128, 128, 24, 0, 6.283); c.fill();
    c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(128, 128, 12, 0, 6.283); c.fill();
    return (this._hdMandalaTex = new THREE.CanvasTexture(cv));
  },
  _hdRugTex() {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 448;
    const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 1024, 448);
    g.addColorStop(0, '#0b3b4a'); g.addColorStop(1, '#14213d');
    c.fillStyle = g; c.fillRect(0, 0, 1024, 448);
    c.strokeStyle = '#fbbf24'; c.lineWidth = 8; c.strokeRect(14, 14, 996, 420);
    c.strokeStyle = '#22d3ee'; c.lineWidth = 3; c.strokeRect(34, 34, 956, 380);
    const star = (x, y, r, col) => {
      c.strokeStyle = col; c.lineWidth = 4;
      for (let i = 0; i < 2; i++) { c.save(); c.translate(x, y); c.rotate(i * Math.PI / 4); c.strokeRect(-r, -r, r * 2, r * 2); c.restore(); }
      c.beginPath(); c.arc(x, y, r * 0.55, 0, 6.283); c.stroke();
    };
    [170, 512, 854].forEach(x => star(x, 224, 82, '#fbbf24'));
    [341, 683].forEach(x => star(x, 224, 46, '#22d3ee'));
    c.fillStyle = 'rgba(251,191,36,.55)';
    for (let x = 70; x < 960; x += 44) { c.beginPath(); c.moveTo(x, 62); c.lineTo(x + 9, 72); c.lineTo(x, 82); c.lineTo(x - 9, 72); c.fill(); c.beginPath(); c.moveTo(x, 366); c.lineTo(x + 9, 376); c.lineTo(x, 386); c.lineTo(x - 9, 376); c.fill(); }
    const t = new THREE.CanvasTexture(cv); return t;
  },
  _hdFrameDrum(r, th, rimCol, jingles, decorated) {
    const g = new THREE.Group(), M = c => this._getMat(c);
    const rim = new THREE.Mesh(this._hdG('hdrim_' + r + '_' + th, () => new THREE.CylinderGeometry(r, r, th, 32)), M(rimCol));
    rim.rotation.x = Math.PI / 2; g.add(rim);
    const cg = this._hdG('hdskin_' + r, () => new THREE.CircleGeometry(r * 0.94, 32));
    const sk = new THREE.Mesh(cg, M(0xf2e8cf)); sk.position.z = -th / 2 - 0.003; sk.rotation.y = Math.PI; g.add(sk);
    const dec = new THREE.Mesh(cg, decorated ? new THREE.MeshLambertMaterial({map:this._hdMandala()}) : M(0xe8dcb8));
    dec.position.z = th / 2 + 0.003; g.add(dec);
    const ring = new THREE.Mesh(this._hdG('hdring_' + r, () => new THREE.TorusGeometry(r * 0.97, 0.014, 6, 32)), M(0xe8b923));
    ring.position.z = th / 2 + 0.007; g.add(ring);
    if (jingles) {
      for (let k = 0; k < 4; k++) {
        const a = Math.PI / 4 + k * Math.PI / 2;
        [-0.055, 0.055].forEach(o => {
          const j = new THREE.Mesh(this._hdG('hdjing', () => new THREE.SphereGeometry(0.05, 10, 8)), M(0xf5c518));
          j.scale.set(1, 1, 0.3);
          j.position.set(Math.cos(a) * (r + 0.005) - Math.sin(a) * o, Math.sin(a) * (r + 0.005) + Math.cos(a) * o, 0);
          g.add(j);
        });
      }
    }
    return g;
  },
  _hdDarbuka() {
    const g = new THREE.Group(), M = c => this._getMat(c);
    const pts = [[0.001,-0.45],[0.16,-0.45],[0.17,-0.41],[0.1,-0.27],[0.07,-0.1],[0.085,0.1],[0.16,0.28],[0.225,0.38],[0.235,0.42],[0.001,0.42]];
    const geo = this._hdG('hd_darbuka', () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 24));
    g.add(new THREE.Mesh(geo, new THREE.MeshPhongMaterial({color:0xc2772b, shininess:90, specular:0xffe0a0, side:THREE.DoubleSide})));
    const head = new THREE.Mesh(this._hdG('hd_dhead', () => new THREE.CylinderGeometry(0.222, 0.222, 0.014, 24)), M(0xf5efe0)); head.position.y = 0.425; g.add(head);
    const r1 = new THREE.Mesh(this._hdG('hd_dr1', () => new THREE.TorusGeometry(0.235, 0.018, 6, 24)), M(0xe8b923)); r1.rotation.x = Math.PI / 2; r1.position.y = 0.42; g.add(r1);
    const r2 = new THREE.Mesh(this._hdG('hd_dr2', () => new THREE.TorusGeometry(0.1, 0.013, 6, 18)), M(0xe8b923)); r2.rotation.x = Math.PI / 2; r2.position.y = -0.27; g.add(r2);
    return g;
  },
  _hdLegs(ch, pants) {
    const M = c => this._getMat(c);
    ['legL', 'legR'].forEach(k => {
      const L = ch.userData[k]; if (!L) return;
      while (L.children.length) L.remove(L.children[0]);
      L.rotation.set(0, 0, 0);
      const th = new THREE.Mesh(this._hdG('hd_thigh', () => new THREE.CylinderGeometry(0.118, 0.1, 0.58, 12)), M(pants));
      th.rotation.x = Math.PI / 2; th.position.set(0, 0, 0.29); L.add(th);
      const kn = new THREE.Mesh(this._hdG('hd_knee', () => new THREE.SphereGeometry(0.1, 10, 8)), M(pants)); kn.position.set(0, 0, 0.58); L.add(kn);
      const sh = new THREE.Mesh(this._hdG('hd_shin', () => new THREE.CylinderGeometry(0.088, 0.07, 0.56, 12)), M(pants)); sh.position.set(0, -0.28, 0.58); L.add(sh);
      const shoe = new THREE.Mesh(this._hdG('hd_shoe', () => new THREE.BoxGeometry(0.2, 0.1, 0.34)), M(0x1c1c22)); shoe.position.set(0, -0.62, 0.66); L.add(shoe);
    });
  },
  _hdArm(ch, side, T) {
    const arm = side < 0 ? ch.userData.armL : ch.userData.armR; if (!arm) return;
    const sx = side * 0.38, sy = 2.15;
    let vx = T.x - sx, vy = T.y - sy, vz = T.z;
    const d = Math.hypot(vx, vy, vz) || 0.001;
    vx /= d; vy /= d; vz /= d;
    arm.rotation.set(Math.atan2(-vz, -vy), 0, Math.asin(Math.max(-1, Math.min(1, vx))));
    arm.scale.y = Math.min(1.1, Math.max(0.45, d / 0.88));
  },
  buildHadrohStage() {
    const s = this.state, self = this;
    const cx = -85, cz = -62, W = 26, D = 14, H = 0.14, RISER = 0.28;
    const hd = this._hd = {
      cx, cz, W, D, H, zone:false, on:false, sound:0, vocal:'', by:'', startAt:0, off:0, el:null, analysis:null,
      ptr:{low:0, mid:0, high:0}, lastT:undefined, fbT:0, fbN:{low:0, mid:0, high:0}, npcs:[], beams:[], leds:[], notes:[],
      volT:0, ledT:0, t:0, mic:null, micOn:false, _netCode:null, _netRef:null, _cb:null
    };
    const X = lx => cx + lx, Z = lz => cz + lz;
    const scene = s.scene;
    // --- lantai panggung ---
    this.dBox(cx, 0.07, cz, W, 0.14, D, 0x0b1220);
    this.dBox(cx, 0.145, cz, W - 0.6, 0.01, D - 0.6, 0x101a30);
    const ledEdge = (x, z, w, d) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), new THREE.MeshBasicMaterial({color:0x22d3ee}));
      m.position.set(x, 0.16, z); m.userData.noMerge = true; scene.add(m); hd.leds.push(m.material);
    };
    ledEdge(cx, cz + D / 2 - 0.12, W - 0.4, 0.12); ledEdge(cx, cz - D / 2 + 0.12, W - 0.4, 0.12);
    ledEdge(cx - W / 2 + 0.12, cz, 0.12, D - 0.4); ledEdge(cx + W / 2 - 0.12, cz, 0.12, D - 0.4);
    // tangga depan
    this.dBox(cx, 0.035, cz + D / 2 + 0.55, 7.5, 0.07, 1.1, 0x1b2540);
    this.dBox(cx, 0.1, cz + D / 2 + 0.05, 7.5, 0.04, 0.4, 0x1b2540);
    // karpet
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.8), new THREE.MeshLambertMaterial({map:this._hdRugTex()}));
    rug.rotation.x = -Math.PI / 2; rug.position.set(cx, 0.158, Z(-0.6)); rug.userData.noMerge = true; scene.add(rug);
    // riser baris belakang
    this.dBox(cx, H + RISER / 2, Z(-3.7), 18, RISER, 3.2, 0x121b33);
    this.dGlow(cx, H + RISER + 0.012, Z(-2.12), 18, 0.02, 0.06, 0xfbbf24);
    // --- dinding LED ---
    this.dBox(cx, 0.64, Z(-6.55), 22.4, 1.0, 1.0, 0x0a0f1c);
    this.dBox(cx, 4.9, Z(-6.7), 22.4, 7.8, 0.35, 0x0a0f1c);
    this.dGlow(cx, 8.85, Z(-6.5), 22.4, 0.08, 0.1, 0xfbbf24);
    this.dGlow(cx, 1.0, Z(-6.0), 22.0, 0.06, 0.08, 0x22d3ee);
    const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 384;
    const ltex = new THREE.CanvasTexture(lc);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(21.6, 7.2), new THREE.MeshBasicMaterial({map:ltex}));
    screen.position.set(cx, 4.9, Z(-6.5)); screen.userData.noMerge = true; scene.add(screen);
    hd.led = {cv:lc, c:lc.getContext('2d'), tex:ltex};
    this.state.collidables.push({position:{x:cx, z:Z(-6.6)}, w:11.6, d:0.9});
    // --- speaker ---
    [-1, 1].forEach(sd => {
      const sx = cx + sd * 11.6, sz = Z(4.2);
      [0, 1, 2].forEach(i => {
        const w = 1.7 - i * 0.18, y = 0.14 + 0.75 + i * 1.5;
        this.dBox(sx, y, sz, w, 1.45, 1.3, 0x0c0f16);
        this.dCyl(sx, y + 0.28, sz + 0.66, 0.46 - i * 0.04, 0.46 - i * 0.04, 0.06, 0x1a1d27, 18, false, Math.PI / 2);
        this.dCyl(sx, y - 0.32, sz + 0.66, 0.26, 0.26, 0.06, 0x1a1d27, 14, false, Math.PI / 2);
        this.dGlow(sx, y + 0.28, sz + 0.7, 0.14, 0.14, 0.02, 0x22d3ee);
      });
      this.state.collidables.push({position:{x:sx, z:sz}, w:1.1, d:0.9});
    });
    // --- truss + lampu ---
    const trussX = (z, y) => {
      this.dCyl(cx, y, z, 0.09, 0.09, W + 0.8, 0x9aa4b2, 10, false, 0, Math.PI / 2);
      this.dCyl(cx, y - 0.5, z, 0.09, 0.09, W + 0.8, 0x9aa4b2, 10, false, 0, Math.PI / 2);
      for (let x = -W / 2 - 0.2; x <= W / 2 + 0.3; x += 1.4) this.dBox(cx + x, y - 0.25, z, 0.06, 0.5, 0.06, 0x9aa4b2);
    };
    trussX(Z(6.2), 8.7); trussX(Z(-5.8), 8.7);
    [-1, 1].forEach(sd => {
      this.dCyl(cx + sd * 12.2, 4.6, Z(6.2), 0.17, 0.22, 9.2, 0x2b3445, 12);
      this.dCyl(cx + sd * 12.2, 4.6, Z(-5.8), 0.17, 0.22, 9.2, 0x2b3445, 12);
      this.dCyl(cx + sd * 12.2, 8.7, Z(0.2), 0.09, 0.09, 12, 0x9aa4b2, 10, false, Math.PI / 2, 0);
      this.dCyl(cx + sd * 12.2, 8.2, Z(0.2), 0.09, 0.09, 12, 0x9aa4b2, 10, false, Math.PI / 2, 0);
    });
    const beamGeo = this._hdG('hd_beam', () => { const g = new THREE.ConeGeometry(1.25, 8.6, 16, 1, true); g.translate(0, -4.3, 0); return g; });
    const mkBeams = (lz, dirX, base) => {
      [-9, -4.5, 0, 4.5, 9].forEach((lx, i) => {
        this.dBox(X(lx), 7.95, Z(lz), 0.55, 0.45, 0.6, 0x14171f);
        this.dGlow(X(lx), 7.7, Z(lz), 0.4, 0.04, 0.4, 0xffffff);
        const piv = new THREE.Group(); piv.position.set(X(lx), 7.7, Z(lz)); scene.add(piv);
        const mat = new THREE.MeshBasicMaterial({color:0x22d3ee, transparent:true, opacity:0.04, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide});
        const m = new THREE.Mesh(beamGeo, mat); m.userData.noMerge = true; piv.add(m);
        hd.beams.push({piv, mat, ph:i * 1.3 + base, dir:dirX});
      });
    };
    mkBeams(6.0, 1, 0); mkBeams(-5.6, -1, 2.1);
    this.dSign(cx, 9.75, Z(6.35), 14, 1.5, [{t:'🎤 PANGGUNG HADROH', size:58, glow:'#fde68a', color:'#fffbeb'}], {bg:['#0f172a', '#0b3b4a'], border:'#fbbf24'});
    // --- penanda vokal ---
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.9, 40), new THREE.MeshBasicMaterial({color:0x22d3ee, transparent:true, opacity:0.9, side:THREE.DoubleSide}));
    ring.rotation.x = -Math.PI / 2; ring.position.set(cx, 0.17, Z(3.6)); ring.userData.noMerge = true; scene.add(ring); hd.ring = ring;
    const vc = document.createElement('canvas'); vc.width = 256; vc.height = 96;
    const vx = vc.getContext('2d'); vx.textAlign = 'center'; vx.textBaseline = 'middle'; vx.font = 'bold 54px Arial'; vx.fillStyle = '#fde68a'; vx.shadowColor = '#22d3ee'; vx.shadowBlur = 12; vx.fillText('🎤 VOKAL', 128, 50);
    const vl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.82), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(vc), transparent:true, depthWrite:false}));
    vl.rotation.x = -Math.PI / 2; vl.position.set(cx, 0.171, Z(4.9)); vl.userData.noMerge = true; scene.add(vl);
    // --- NPC pemain Hadroh ---
    const FB = H, BB = H + RISER;
    const cfgs = [
      {role:'tam',       lx:-6.4, lz:0.6,  base:FB, rotY:0.32,  outfit:0xf1f5f9, hat:'peci_hitam', age:'remaja', pants:0x1f2937, par:0},
      {role:'darbuka',   lx:-3.6, lz:0.6,  base:FB, rotY:0.2,   outfit:0x0f766e, hat:'peci_putih', age:'muda',   pants:0xf1f5f9, par:0},
      {role:'darbuka',   lx:3.6,  lz:0.6,  base:FB, rotY:-0.2,  outfit:0x0f766e, hat:'peci_putih', age:'muda',   pants:0xf1f5f9, par:1},
      {role:'tam',       lx:6.4,  lz:0.6,  base:FB, rotY:-0.32, outfit:0xf1f5f9, hat:'peci_hitam', age:'dewasa', pants:0x1f2937, par:1},
      {role:'bass',      lx:-5.0, lz:-3.5, base:BB, rotY:0.15,  outfit:0x1e3a8a, hat:'sorban',     age:'dewasa', pants:0xf1f5f9, par:0},
      {role:'tambourine',lx:0,    lz:-3.5, base:BB, rotY:0,     outfit:0xb45309, hat:'peci_hitam', age:'remaja', pants:0x1f2937, par:0},
      {role:'bass',      lx:5.0,  lz:-3.5, base:BB, rotY:-0.15, outfit:0x1e3a8a, hat:'sorban',     age:'tua',    pants:0xf1f5f9, par:1}
    ];
    cfgs.forEach((c, i) => {
      const ch = this.createCharacter({gender:'male', outfit:c.outfit, hat:c.hat, acc:'none', age:c.age});
      this._hdLegs(ch, c.pants);
      ch.position.set(X(c.lx), c.base - 0.68, Z(c.lz)); ch.rotation.y = c.rotY;
      ch.userData.arms = true;
      scene.add(ch);
      // bangku
      this.dCyl(X(c.lx), c.base + 0.3, Z(c.lz) + 0.05, 0.42, 0.42, 0.6, 0x263244, 16);
      this.dCyl(X(c.lx), c.base + 0.63, Z(c.lz) + 0.05, 0.44, 0.44, 0.07, 0xb45309, 16);
      let inst = null;
      if (c.role === 'darbuka') { inst = this._hdDarbuka(); inst.position.set(0, 1.64, 0.62); inst.rotation.z = -0.9; }
      else if (c.role === 'tam') { inst = this._hdFrameDrum(0.44, 0.1, 0x7c3f12, true, true); inst.position.set(0.05, 1.98, 0.82); }
      else if (c.role === 'bass') {
        inst = this._hdFrameDrum(0.68, 0.2, 0x4a2c14, false, true); inst.position.set(0, 1.62, 0.92);
        [-1, 1].forEach(sd => { const b = new THREE.Mesh(this._hdG('hd_bblk', () => new THREE.BoxGeometry(0.14, 0.3, 0.5)), this._getMat(0x3b2412)); b.position.set(sd * 0.36, 0.83, 0.92); ch.add(b); });
      } else { inst = this._hdFrameDrum(0.27, 0.07, 0x8b5a2b, true, false); inst.rotation.y = Math.PI / 2; }
      ch.add(inst);
      this.state.collidables.push({position:{x:X(c.lx), z:Z(c.lz) + 0.4}, w:c.role === 'bass' ? 1.2 : 1.0, d:c.role === 'bass' ? 1.6 : 1.1});
      hd.npcs.push({ch, inst, role:c.role, par:c.par, y0:ch.position.y, ph:i * 1.7, sL:0, sR:0, rL:0.3, rR:0.3, k:0,
        band:c.role === 'bass' ? 'low' : (c.role === 'darbuka' ? 'mid' : (c.role === 'tam' ? 'low' : 'mid'))});
    });
    // --- plaza & dekor depan ---
    this.dBox(cx, 0.03, Z(D / 2 + 7.5), W + 6, 0.06, 13, 0x2a3345);
    for (let i = -6; i <= 6; i++) this.dBox(cx + i * 2.2, 0.065, Z(D / 2 + 7.5), 0.05, 0.01, 13, 0x3b475e);
    [-1, 1].forEach(sd => {
      [10, 18].forEach(dz => {
        const lx = cx + sd * (W / 2 + 1.6), lz = cz + dz;
        this.dCyl(lx, 2.2, lz, 0.07, 0.1, 4.4, 0x37474f, 8);
        this.dBox(lx, 4.45, lz, 0.7, 0.14, 0.4, 0x263238);
        this.dGlow(lx, 4.36, lz, 0.55, 0.05, 0.28, 0xfff3b0);
      });
      this.dBush(cx + sd * 5.2, Z(D / 2 + 2.2), 1);
      this.dBush(cx + sd * 10, Z(D / 2 + 3.5), 1.1);
    });
    // --- partikel nada musik ---
    const mkNote = ch => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64;
      const x = cv.getContext('2d'); x.font = 'bold 52px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 8; x.fillText(ch, 32, 34);
      return new THREE.CanvasTexture(cv);
    };
    const nt = [mkNote('♪'), mkNote('♫')];
    for (let i = 0; i < 10; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:nt[i % 2], transparent:true, depthWrite:false, opacity:0}));
      sp.scale.set(0.9, 0.9, 0.9); sp.visible = false; scene.add(sp);
      hd.notes.push({sp, life:i / 10, x:(Math.random() - 0.5) * 16, z:(Math.random() - 0.5) * 6, sp_:0.12 + Math.random() * 0.1});
    }
    // --- mic pemain ---
    const mic = new THREE.Group();
    const hnd = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.26, 10), this._getMat(0x1f2937)); hnd.position.y = 0.1; mic.add(hnd);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshPhongMaterial({color:0x9aa4b2, shininess:80})); ball.position.y = 0.26; mic.add(ball);
    const mband = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.01, 6, 14), this._getMat(0xe8b923)); mband.rotation.x = Math.PI / 2; mband.position.y = 0.22; mic.add(mband);
    mic.rotation.z = 0.6; hd.mic = mic;
    // --- UI, jaringan, audio ---
    this._hdBuildUI();
    this._hdDrawLED(0);
    window.addEventListener('pointerdown', () => { const h = this._hd; if (h && h.on && h.el && h.el.paused) { const p = h.el.play(); if (p && p.catch) p.catch(() => {}); } }, true);
    // analisis audio di latar belakang (agar gerakan NPC pas dengan ketukan)
    setTimeout(() => { this._hdSounds.forEach(sn => { const el = document.getElementById(sn.el); if (el) this._hdAnalyze(el); }); }, 2500);
  },
  /* ----- analisis audio: cari ketukan (bass/mid/high) dari file mp3 ----- */
  _hdAnalyze(el) {
    if (el._hdAna) return el._hdAna;
    el._hdAna = (async () => {
      try {
        const buf = await (await fetch(el.currentSrc || el.src)).arrayBuffer();
        const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        const ctx = new AC(1, 44100, 44100);
        const ab = await new Promise((res, rej) => { const p = ctx.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); });
        const sr = ab.sampleRate, ch0 = ab.getChannelData(0), ch1 = ab.numberOfChannels > 1 ? ab.getChannelData(1) : null;
        const hopN = 1024, hop = hopN / sr, n = Math.floor(ab.length / hopN);
        const a1 = 1 - Math.exp(-6.283 * 200 / sr), a2 = 1 - Math.exp(-6.283 * 2500 / sr);
        let l1 = 0, l2 = 0;
        const env = {low:new Float32Array(n), mid:new Float32Array(n), high:new Float32Array(n)};
        for (let f = 0; f < n; f++) {
          let sl = 0, sm = 0, sh = 0;
          for (let i = f * hopN, e = i + hopN; i < e; i++) {
            const x = ch1 ? (ch0[i] + ch1[i]) * 0.5 : ch0[i];
            l1 += a1 * (x - l1); l2 += a2 * (x - l2);
            const lo = l1, mi = l2 - l1, hi = x - l2;
            sl += lo * lo; sm += mi * mi; sh += hi * hi;
          }
          env.low[f] = Math.sqrt(sl / hopN); env.mid[f] = Math.sqrt(sm / hopN); env.high[f] = Math.sqrt(sh / hopN);
        }
        const hits = {low:[], mid:[], high:[]}, gap = {low:0.2, mid:0.13, high:0.09};
        ['low', 'mid', 'high'].forEach(b => {
          const e = env[b], sorted = Array.from(e).sort((x, y) => x - y);
          const norm = sorted[Math.floor(sorted.length * 0.95)] || 1;
          for (let i = 0; i < n; i++) e[i] = Math.min(1, e[i] / norm);
          let last = -1;
          for (let i = 3; i < n; i++) {
            let avg = 0; const m = Math.min(i, 12);
            for (let k = 1; k <= m; k++) avg += e[i - k];
            avg /= m;
            if (e[i] > avg * 1.4 + 0.06 && e[i] > e[i - 1]) { const tt = i * hop; if (tt - last >= gap[b]) { hits[b].push(tt); last = tt; } }
          }
        });
        return {env, hits, hop};
      } catch (err) { console.warn('hadroh analisis gagal, pakai ritme cadangan', err); return null; }
    })();
    el._hdAna.then(a => { if (this._hd && this._hd.el === el) this._hd.analysis = a; });
    return el._hdAna;
  },
  _hdLower(arr, t) { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] <= t) lo = m + 1; else hi = m; } return lo; },
  /* ----- audio: putar / hentikan ----- */
  _hdPlay(soundId, startAtMs) {
    const hd = this._hd;
    const snd = this._hdSounds.find(x => x.id === soundId); if (!snd) return;
    const el = document.getElementById(snd.el); if (!el) return;
    if (hd.el && hd.el !== el) { try { hd.el.pause(); } catch (_) {} }
    hd.el = el; hd.on = true; hd.sound = soundId; hd.startAt = startAtMs; hd.lastT = undefined; hd.analysis = null;
    el.loop = true;
    const seek = () => {
      const dur = el.duration;
      if (dur && isFinite(dur)) { const pos = Math.max(0, (Date.now() + hd.off - startAtMs) / 1000); try { el.currentTime = pos % dur; } catch (_) {} }
    };
    if (el.readyState >= 1) seek(); else el.addEventListener('loadedmetadata', seek, {once:true});
    this._hdVol(true);
    const p = el.play(); if (p && p.catch) p.catch(() => {});
    this._hdAnalyze(el).then(a => { if (hd.el === el) hd.analysis = a; });
  },
  _hdStopAudio() {
    const hd = this._hd;
    if (hd.el) { try { hd.el.pause(); } catch (_) {} }
    hd.on = false; hd.sound = 0; hd.vocal = ''; hd.by = ''; hd.lastT = undefined;
  },
  _hdVol(force) {
    const hd = this._hd, p = this.state.playerObj; if (!hd.el || !p) return;
    const d = Math.hypot(p.position.x - hd.cx, p.position.z - hd.cz);
    // terdengar SEMUA pemain: minimal 42%, makin dekat makin keras
    const v = d < 14 ? 1 : 0.42 + 0.58 * Math.max(0, 1 - (d - 14) / 70);
    try { hd.el.volume = Math.max(0, Math.min(1, v)); } catch (_) {}
  },
  /* ----- kendali (lokal + sinkron online) ----- */
  _hdSet(on, soundId) {
    const hd = this._hd, s = this.state, me = s.anonymousUserId || '';
    const now = Date.now() + (hd.off || 0);
    const data = on
      ? {on:true, sound:soundId, startAt:now, vocal:s.nickname || 'Pemain', by:me, ts:now, hb:now}
      : {on:false, sound:0, startAt:0, vocal:'', by:me, ts:now, hb:now};
    this._hdApply(data, true);
    if (hd._netRef) {
      try {
        if (on) { hd._netRef.onDisconnect().remove(); hd._netRef.set(data).catch(() => {}); }
        else { hd._netRef.remove().catch(() => {}); }
      } catch (_) {}
    }
    clearInterval(hd._hbTimer); hd._hbTimer = 0;
    if (on) hd._hbTimer = setInterval(() => {
      try {
        if (!hd.on || hd.by !== me) { clearInterval(hd._hbTimer); hd._hbTimer = 0; return; }
        if (hd._netRef) hd._netRef.update({hb: Date.now() + (hd.off || 0)}).catch(() => {});
      } catch (_) {}
    }, 8000);
    return data;
  },
  _hdApply(v, mine) {
    const hd = this._hd, s = this.state;
    if (v && v.on) {
      if (!mine) { const last = v.hb || v.ts || 0; if ((Date.now() + (hd.off || 0)) - last > 30000) v = null; }  // data basah/usang = abaikan
      if (v) hd._lastHbLocal = Date.now();
    }
    if (!v || !v.on) {
      const was = hd.on;
      this._hdStopAudio();
      if (was && !mine) this.showToast('⏹ Hadroh dimatikan');
    } else {
      const changed = !hd.on || hd.sound !== v.sound || Math.abs(hd.startAt - v.startAt) > 800;
      hd.vocal = v.vocal || ''; hd.by = v.by || '';
      if (changed) {
        this._hdPlay(v.sound, v.startAt);
        if (!mine) { const sn = this._hdSounds.find(x => x.id === v.sound); this.showToast('🎶 ' + (hd.vocal || 'Seseorang') + ' memutar Hadroh — ' + (sn ? sn.name : '')); }
      }
    }
    this._hdRefreshUI();
    this._hdDrawLED(hd.t);
  },
  _hdNetTick() {
    const s = this.state, hd = this._hd;
    if (hd.on && hd.by && hd.by !== (s.anonymousUserId || '') && hd._lastHbLocal && Date.now() - hd._lastHbLocal > 32000) { this._hdStopAudio(); this._hdRefreshUI(); }
    const code = (typeof mabarDB !== 'undefined' && mabarDB && s.mabarActive && s.currentRoomCode) ? s.currentRoomCode : null;
    if (code === hd._netCode) return;
    this._hdNetStop();
    if (!code) return;
    hd._netCode = code;
    try {
      mabarDB.ref('.info/serverTimeOffset').on('value', snap => { hd.off = snap.val() || 0; });
      hd._netRef = mabarDB.ref('rooms/' + code + '/hadroh');
      hd._cb = hd._netRef.on('value', snap => { this._hdApply(snap.val(), false); });
    } catch (e) { console.warn('hadroh net', e); }
  },
  _hdNetStop() {
    const hd = this._hd;
    if (hd._netRef) { try { hd._netRef.off('value', hd._cb); } catch (_) {} }
    const had = !!hd._netCode;
    hd._netRef = null; hd._netCode = null; hd._cb = null;
    if (had && hd.on) { this._hdStopAudio(); this._hdRefreshUI(); }
  },
  /* ----- UI ----- */
  _hdBuildUI() {
    if (document.getElementById('hdPanel')) return;
    const css = document.createElement('style');
    css.textContent = `
#hdPanel { position:fixed; right:96px; bottom:22px; z-index:17; display:none; flex-direction:column; align-items:flex-end; gap:8px; pointer-events:none; }
#hdPanel.show { display:flex; }
#hdStatus { pointer-events:none; padding:7px 14px; border-radius:20px; font-size:12px; font-weight:800; color:#ecfeff; background:linear-gradient(135deg,rgba(15,23,42,.92),rgba(11,59,74,.92)); border:1.5px solid #fbbf24; box-shadow:0 4px 18px rgba(34,211,238,.35); backdrop-filter:blur(6px); max-width:70vw; text-align:right; }
#hdCfg { pointer-events:auto; touch-action:manipulation; cursor:pointer; padding:11px 16px; border-radius:16px; border:1.5px solid rgba(255,255,255,.4); color:#fff; font-size:12px; font-weight:900; letter-spacing:.5px; background:linear-gradient(135deg,#0f766e,#0891b2); box-shadow:0 4px 0 rgba(0,40,50,.7), 0 8px 16px rgba(0,0,0,.35); }
#hdCfg:active { transform:translateY(3px); box-shadow:0 1px 0 rgba(0,40,50,.7); }
#hdMenu { position:fixed; inset:0; z-index:161; display:none; align-items:center; justify-content:center; background:rgba(2,6,23,.62); backdrop-filter:blur(3px); }
#hdMenu.show { display:flex; }
#hdMenu .hdBox { width:min(350px,92vw); padding:20px 16px 16px; border-radius:22px; background:linear-gradient(160deg,#0b3b4a,#0f172a 70%); border:2px solid #fbbf24; box-shadow:0 0 40px rgba(34,211,238,.35), 0 14px 44px rgba(0,0,0,.65); display:flex; flex-direction:column; gap:10px; }
#hdMenu .hdTitle { color:#fde68a; font-weight:900; font-size:18px; text-align:center; letter-spacing:.6px; text-shadow:0 0 12px rgba(251,191,36,.6); }
#hdMenu .hdSub { color:#cffafe; font-size:12px; text-align:center; line-height:1.45; }
#hdMenu .hdNow { text-align:center; font-size:12px; font-weight:800; padding:7px 10px; border-radius:12px; background:rgba(255,255,255,.07); color:#a7f3d0; border:1px solid rgba(255,255,255,.14); }
#hdMenu .hdLabel { color:#67e8f9; font-size:11px; font-weight:900; letter-spacing:1.2px; margin-top:2px; }
#hdMenu .hdOpt { padding:13px 12px; border-radius:14px; border:1.5px solid rgba(255,255,255,.35); background:linear-gradient(135deg,#0f766e,#0891b2); color:#fff; font-size:14px; font-weight:800; cursor:pointer; text-align:left; touch-action:manipulation; }
#hdMenu .hdOpt.on { background:linear-gradient(135deg,#f59e0b,#fde047); color:#3b2400; border-color:#fff; }
#hdMenu .hdOpt.soon { opacity:.45; cursor:default; background:rgba(255,255,255,.08); }
#hdMenu .hdOpt:active:not(.soon) { transform:scale(.97); }
#hdMenu .hdOff { padding:12px; border-radius:14px; border:1.5px solid #fca5a5; background:linear-gradient(135deg,#b91c1c,#ef4444); color:#fff; font-size:14px; font-weight:900; cursor:pointer; touch-action:manipulation; }
#hdMenu .hdOff:active { transform:scale(.97); }
#hdMenu .hdClose { padding:10px; border-radius:12px; border:1px solid rgba(255,255,255,.3); background:rgba(255,255,255,.08); color:#cbd5e1; font-weight:700; cursor:pointer; }
@media (max-width:600px) { #hdPanel { right:86px; } }`;
    document.head.appendChild(css);
    const p = document.createElement('div'); p.id = 'hdPanel';
    p.innerHTML = '<div id="hdStatus">🎤 Kamu VOKAL</div><button id="hdCfg">⚙️ SETTINGS HADROH</button>';
    document.body.appendChild(p);
    const m = document.createElement('div'); m.id = 'hdMenu';
    m.innerHTML = '<div class="hdBox"><div class="hdTitle">🎤 PANGGUNG HADROH</div>' +
      '<div class="hdSub">Kamu jadi <b>VOKAL</b> di panggung ini.<br>Sound yang dipilih terdengar oleh <b>semua pemain</b> (Mabar &amp; Server Public).</div>' +
      '<div class="hdNow" id="hdNow"></div><div class="hdLabel">⚙️ SETTINGS — PILIH SOUND</div><div id="hdList" style="display:flex;flex-direction:column;gap:8px"></div>' +
      '<button class="hdOff" id="hdOff">⏹ MATIKAN</button><button class="hdClose" id="hdClose">Tutup</button></div>';
    document.body.appendChild(m);
    const stop = e => { e.stopPropagation(); };
    m.addEventListener('pointerdown', stop); m.addEventListener('touchstart', stop, {passive:true});
    document.getElementById('hdClose').addEventListener('click', e => { stop(e); this._hdCloseMenu(); });
    document.getElementById('hdOff').addEventListener('click', e => {
      stop(e); this._hdSet(false, 0); this.showToast('⏹ Hadroh dimatikan untuk semua pemain'); this._hdCloseMenu();
    });
    const cfg = document.getElementById('hdCfg');
    cfg.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this._hdOpenMenu(); });
    this._hdRefreshUI();
  },
  _hdOpenMenu() { this._hdRefreshUI(); const m = document.getElementById('hdMenu'); if (m) m.classList.add('show'); },
  _hdCloseMenu() { const m = document.getElementById('hdMenu'); if (m) m.classList.remove('show'); },
  _hdRefreshUI() {
    const hd = this._hd; if (!hd) return;
    const list = document.getElementById('hdList'); if (!list) return;
    list.innerHTML = '';
    this._hdSounds.forEach(sn => {
      const b = document.createElement('button'); b.className = 'hdOpt' + (hd.on && hd.sound === sn.id ? ' on' : '');
      b.textContent = (hd.on && hd.sound === sn.id ? '🔊 ' : '🎵 ') + sn.name + (hd.on && hd.sound === sn.id ? ' (sedang diputar)' : '');
      b.addEventListener('click', e => {
        e.stopPropagation();
        this._hdSet(true, sn.id);
        this.showToast('🎤 Kamu VOKAL — ' + sn.name + ' diputar untuk semua pemain');
        this._hdCloseMenu();
      });
      list.appendChild(b);
    });
    const soon = document.createElement('button'); soon.className = 'hdOpt soon'; soon.disabled = true; soon.textContent = '🔒 Sound 2 — segera hadir'; list.appendChild(soon);
    const sn = this._hdSounds.find(x => x.id === hd.sound);
    const txt = hd.on ? ('🎶 ' + (sn ? sn.name : 'Sound') + ' • Vokal: ' + (hd.vocal || '-')) : '🔇 Musik Hadroh sedang MATI';
    const now = document.getElementById('hdNow'); if (now) now.textContent = txt;
    const st = document.getElementById('hdStatus'); if (st) st.textContent = '🎤 Kamu VOKAL' + (hd.on ? ' • ' + txt.replace('🎶 ', '♪ ') : ' • musik mati');
  },
  /* ----- layar LED ----- */
  _hdDrawLED(t, lvl) {
    const hd = this._hd; if (!hd || !hd.led) return;
    const c = hd.led.c, W = 1024, Hh = 384, on = hd.on;
    lvl = lvl || {low:0.2, mid:0.2, high:0.2};
    const hue = on ? (t * 40) % 360 : 195;
    const g = c.createLinearGradient(0, 0, W, Hh);
    g.addColorStop(0, 'hsl(' + hue + ',70%,11%)'); g.addColorStop(1, 'hsl(' + ((hue + 70) % 360) + ',75%,' + (on ? 20 : 10) + '%)');
    c.fillStyle = g; c.fillRect(0, 0, W, Hh);
    c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 2;
    for (let x = -60; x < W + 60; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, Hh); c.stroke(); c.beginPath(); c.moveTo(x + 40, 0); c.lineTo(x, Hh); c.stroke(); }
    const nB = 48, bw = W / nB;
    for (let i = 0; i < nB; i++) {
      const lw = Math.max(0, 1 - i / 18), hw = Math.max(0, (i - 28) / 20), mw = Math.max(0, 1 - Math.abs(i - 22) / 14);
      let a = on ? (lvl.low * lw + lvl.mid * mw + lvl.high * hw) * 0.9 + 0.12 + 0.1 * Math.sin(t * 7 + i * 0.7) : 0.06 + 0.02 * Math.sin(t * 1.5 + i * 0.4);
      a = Math.max(0.04, Math.min(1, a));
      const h = a * Hh * 0.55;
      c.fillStyle = 'hsl(' + ((i * 6 + hue) % 360) + ',90%,60%)'; c.fillRect(i * bw + 3, Hh - h, bw - 6, h);
      c.fillStyle = 'hsla(' + ((i * 6 + hue) % 360) + ',90%,60%,.18)'; c.fillRect(i * bw + 3, 0, bw - 6, h * 0.35);
    }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = '#22d3ee'; c.shadowBlur = 26; c.fillStyle = '#fffbeb'; c.font = 'bold 84px Arial';
    c.fillText('PANGGUNG HADROH', W / 2, 92);
    c.shadowColor = '#fbbf24'; c.shadowBlur = 14; c.fillStyle = '#fde68a'; c.font = 'bold 40px Arial';
    c.fillText('حضرة', W / 2, 168);
    c.shadowBlur = 10; c.shadowColor = '#000'; c.font = 'bold 36px Arial'; c.fillStyle = '#fff';
    const sn = this._hdSounds.find(x => x.id === hd.sound);
    if (on) { c.fillText('🎤 VOKAL: ' + (hd.vocal || '-'), W / 2, 236); c.fillStyle = '#a7f3d0'; c.font = 'bold 28px Arial'; c.fillText('♪ ' + (sn ? sn.name : '') + ' ♪', W / 2, 282); }
    else { c.fillStyle = '#bae6fd'; c.font = 'bold 30px Arial'; c.fillText('Naik ke panggung • Pilih Sound • Jadi Vokal', W / 2, 250); }
    c.shadowBlur = 0;
    hd.led.tex.needsUpdate = true;
  },
  /* ----- ketukan untuk animasi ----- */
  _hdEvents(dt) {
    const hd = this._hd, ev = {low:0, mid:0, high:0}, lvl = {low:0.15, mid:0.15, high:0.15};
    if (!hd.on || !hd.el) return {ev, lvl};
    const el = hd.el, A = hd.analysis;
    if (A) {
      if (el.paused) return {ev, lvl};
      const t = el.currentTime;
      const reset = hd.lastT === undefined || t < hd.lastT - 0.25 || t - hd.lastT > 1;
      ['low', 'mid', 'high'].forEach(b => {
        const arr = A.hits[b];
        if (reset) { hd.ptr[b] = this._hdLower(arr, t); return; }
        let i = hd.ptr[b];
        while (i < arr.length && arr[i] <= t) { if (arr[i] > t - 0.2) ev[b]++; i++; }
        hd.ptr[b] = i;
      });
      hd.lastT = t;
      const k = Math.min(A.env.low.length - 1, Math.max(0, Math.floor(t / A.hop)));
      lvl.low = A.env.low[k]; lvl.mid = A.env.mid[k]; lvl.high = A.env.high[k];
    } else {
      // cadangan: ritme tetap 120 BPM
      hd.fbT += dt;
      [['low', 0.5], ['mid', 0.25], ['high', 0.125]].forEach(([b, p]) => { while (hd.fbT - hd.fbN[b] * p >= p) { hd.fbN[b]++; ev[b]++; } });
      lvl.low = 0.5 + 0.5 * Math.sin(hd.fbT * 12.57); lvl.mid = 0.5 + 0.5 * Math.sin(hd.fbT * 25.1); lvl.high = 0.6;
    }
    return {ev, lvl};
  },
  _hdAnimNPC(n, dt, t, ev, lvl) {
    const hd = this._hd, on = hd.on, ch = n.ch;
    n.sL = Math.max(0, n.sL - dt * 7); n.sR = Math.max(0, n.sR - dt * 7);
    if (on) {
      const cnt = ev[n.band];
      for (let i = 0; i < cnt; i++) {
        n.k++;
        if (n.role === 'darbuka') { if (((n.k + n.par) & 1) === 0) n.sR = 1; else n.sL = 1; }
        else if (n.role === 'tam') { if (((n.k + n.par) & 1) === 0) n.sR = 1; }
        else if (n.role === 'bass') { n.sR = 1; if ((n.k & 3) === 0) n.sL = 0.7; }
        else { n.sR = 1; }
      }
      if (n.role === 'darbuka' && ev.high > 0 && lvl.high > 0.55) { if (n.k & 1) n.sL = Math.max(n.sL, 0.8); else n.sR = Math.max(n.sR, 0.8); n.k++; }
    }
    const k = Math.min(1, dt * 30);
    n.rL += ((0.5 * (1 - n.sL)) - n.rL) * k; n.rR += ((0.5 * (1 - n.sR)) - n.rR) * k;
    const rL = n.rL, rR = n.rR, TL = {x:0, y:0, z:0}, TR = {x:0, y:0, z:0};
    const idle = on ? 1 : 0.25;
    if (n.role === 'darbuka') {
      const H = {x:0.33, y:1.90, z:0.62}, nx = 0.78, ny = 0.62, tx = -0.62, ty = 0.78;
      TR.x = H.x - tx * 0.10 + nx * (0.05 + 0.22 * rR); TR.y = H.y - ty * 0.10 + ny * (0.05 + 0.22 * rR); TR.z = H.z;
      TL.x = H.x + tx * 0.13 + nx * (0.05 + 0.22 * rL); TL.y = H.y + ty * 0.13 + ny * (0.05 + 0.22 * rL); TL.z = H.z;
      const sc = 1 + 0.03 * Math.max(n.sL, n.sR); n.inst.scale.set(sc, sc, sc);
    } else if (n.role === 'tam') {
      TL.x = -0.30; TL.y = 1.90 + 0.03 * rL; TL.z = 0.66;
      TR.x = 0.14; TR.y = 1.98 + 0.10 * rR; TR.z = 0.74 - 0.30 * rR;
      const sc = 1 + 0.04 * n.sR; n.inst.scale.set(sc, sc, sc);
    } else if (n.role === 'bass') {
      TR.x = 0.18 + 0.05 * rR; TR.y = 1.78 + 0.18 * rR; TR.z = 0.78 - 0.36 * rR;
      TL.x = -0.45; TL.y = 1.95 - 0.04 * n.sL; TL.z = 0.72;
      const sc = 1 + 0.035 * n.sR; n.inst.scale.set(sc, sc, sc);
    } else {
      TL.x = -0.10; TL.y = 1.95; TL.z = 0.58;
      const f = Math.min(1, rR * 2);
      const shake = on ? Math.sin(t * 30) * 0.035 * (0.3 + lvl.high) : 0;
      TR.x = -0.06 + (0.38 + 0.06) * f; TR.y = 1.95 + 0.25 * f + shake; TR.z = 0.6 - 0.05 * f;
      n.inst.position.set(TR.x, TR.y + 0.05, TR.z + 0.12); n.inst.rotation.z = shake * 8;
    }
    this._hdArm(ch, -1, TL); this._hdArm(ch, 1, TR);
    // goyang badan
    ch.rotation.z = Math.sin(t * 3.1 + n.ph) * 0.02 * (on ? 1 : 0.3);
    ch.position.y = n.y0 + (on ? 0.035 * Math.max(n.sL, n.sR) : 0.01 * Math.sin(t * 1.5 + n.ph) * idle);
  },
  updateHadroh(dt) {
    const s = this.state, hd = this._hd;
    if (!hd || !s.playerObj) return;
    const p = s.playerObj;
    this._hdNetTick();
    hd.t += dt;
    const t = hd.t;
    const dx = p.position.x - hd.cx, dz = p.position.z - hd.cz;
    const dist = Math.hypot(dx, dz);
    // zona panggung
    const inZone = Math.abs(dx) < hd.W / 2 - 0.3 && dz > -hd.D / 2 + 0.3 && dz < hd.D / 2 + 1.0;
    if (inZone !== hd.zone) {
      hd.zone = inZone;
      const pn = document.getElementById('hdPanel'); if (pn) pn.classList.toggle('show', inZone);
      if (inZone) { this.showToast('🎤 Panggung Hadroh! Kamu jadi VOKAL — pilih sound'); this._hdRefreshUI(); this._hdOpenMenu(); }
      else {
        this._hdCloseMenu();
        const u = p.userData;
        if (hd.micOn) { p.remove(hd.mic); hd.micOn = false; if (u.armR) { u.armR.scale.y = 1; u.armR.rotation.set(0, 0, 0); } }
        if (u.mouthOpen) { u.mouthOpen[0].visible = u.mouthOpen[1].visible = false; } if (u.mouth) u.mouth.visible = true;
      }
    }
    // volume (semua pemain dengar, makin dekat makin keras)
    hd.volT -= dt; if (hd.volT <= 0) { hd.volT = 0.25; this._hdVol(); }
    const near = dist < 120;
    const {ev, lvl} = (hd.on ? this._hdEvents(dt) : {ev:{low:0, mid:0, high:0}, lvl:{low:0.15, mid:0.15, high:0.15}});
    if (near) {
      hd.npcs.forEach(n => this._hdAnimNPC(n, dt, t, ev, lvl));
      // lampu sorot
      hd.beams.forEach(b => {
        b.piv.rotation.x = b.dir * (0.55 + (hd.on ? 0.3 : 0.08) * Math.sin(t * (hd.on ? 1.7 : 0.4) + b.ph));
        b.piv.rotation.z = (hd.on ? 0.5 : 0.1) * Math.sin(t * (hd.on ? 1.3 : 0.3) + b.ph * 1.1);
        b.mat.color.setHSL(hd.on ? ((t * 0.12 + b.ph * 0.1) % 1) : 0.52, 0.9, 0.55);
        b.mat.opacity = hd.on ? 0.10 + 0.10 * lvl.low : 0.035;
      });
      hd.leds.forEach((m, i) => m.color.setHSL(hd.on ? ((t * 0.2 + i * 0.12) % 1) : 0.52, 1, hd.on ? 0.55 : 0.4 + 0.1 * Math.sin(t * 2)));
      if (hd.ring) { hd.ring.material.color.setHSL(hd.on ? ((t * 0.3) % 1) : 0.52, 1, 0.55); const sc = 1 + 0.08 * Math.sin(t * 4) + (hd.on ? 0.1 * lvl.low : 0); hd.ring.scale.set(sc, sc, sc); }
      // nada musik
      hd.notes.forEach(nn => {
        if (!hd.on) { nn.sp.visible = false; return; }
        nn.life += dt * nn.sp_; if (nn.life > 1) { nn.life = 0; nn.x = (Math.random() - 0.5) * 16; nn.z = (Math.random() - 0.5) * 6; }
        nn.sp.visible = true;
        nn.sp.position.set(hd.cx + nn.x + Math.sin(t * 2 + nn.x) * 0.5, 2 + nn.life * 7, hd.cz + nn.z);
        nn.sp.material.opacity = Math.sin(nn.life * Math.PI) * 0.9;
        nn.sp.material.color.setHSL((nn.x * 0.05 + t * 0.1) % 1, 0.9, 0.7);
      });
      // layar LED
      hd.ledT -= dt;
      if (hd.ledT <= 0) { hd.ledT = hd.on ? 0.06 : 0.25; this._hdDrawLED(t, lvl); }
    }
    // pemain di panggung = VOKAL (pegang mic, mulut bergerak)
    if (hd.zone) {
      const u = p.userData;
      if (!hd.micOn) { hd.mic.position.set(0.1, 2.46, 0.4); p.add(hd.mic); hd.micOn = true; }
      this._hdArm(p, 1, {x:0.09, y:2.47, z:0.40});
      if (!u.mouthOpen && u.faceGroup) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({color:0x7a1022}));
        m.scale.set(0.06, 0.05, 0.02); m.position.set(0, -0.085, 0.05);
        const tg = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), new THREE.MeshBasicMaterial({color:0xff7b93}));
        tg.scale.set(0.035, 0.022, 0.01); tg.position.set(0, -0.1, 0.057);
        m.visible = tg.visible = false; u.faceGroup.add(m); u.faceGroup.add(tg); u.mouthOpen = [m, tg];
      }
      if (u.mouthOpen) {
        const open = hd.on && (Math.sin(t * 9.5) + 0.35 * Math.sin(t * 5.3)) > -0.15 && lvl.mid > 0.08;
        u.mouthOpen[0].visible = u.mouthOpen[1].visible = open;
        if (open) u.mouthOpen[0].scale.y = 0.03 + 0.04 * Math.abs(Math.sin(t * 13));
        if (u.mouth) u.mouth.visible = !open;
      }
    }
  },
  buildCanteen() {
    const cx=62, cz=2;
    const OR = 0xff8f00, DARK = 0x263238;
    // lantai keramik
    this.dBox(cx, 0.05, cz, 11.4, 0.1, 9.4, 0xe8dec8);
    this.dBox(cx, 0.108, cz, 10.8, 0.012, 8.8, 0xf4ecd8);
    [-3.6,0,3.6].forEach(x => this.dBox(cx+x, 0.116, cz, 0.05, 0.01, 8.8, 0xd9cdb0));
    // atap modern berlapis + lampu LED tepi
    this.addBox(cx, 3.2, cz, 11.4, 0.3, 9.4, 0x37474f);
    this.dBox(cx, 3.42, cz, 10.2, 0.14, 8.2, DARK);
    this.dGlow(cx, 3.3, cz+4.72, 11.4, 0.1, 0.05, OR);
    this.dGlow(cx, 3.3, cz-4.72, 11.4, 0.1, 0.05, OR);
    // tirai kanopi belang di depan
    for (let i=0;i<10;i++) {
      this.dBox(cx-5.1+i*1.133, 3.3, cz+4.78, 1.13, 0.28, 0.06, i%2 ? 0xffffff : OR);
    }
    // tiang depan baja + tiang belakang (tabrakan seperti semula)
    [-5.1, 5.1].forEach(x => {
      this.dCyl(cx+x, 1.6, cz+4.5, 0.11, 0.13, 3.2, 0x90a4ae, 10);
      this.state.collidables.push({position:{x:cx+x,z:cz+4.5}, w:0.35, d:0.35});
    });
    this.addWall(cx-4.5, 1.5, cz-3.5, 0.3, 3, 0.3, 0x8b5a2b);
    this.addWall(cx+4.5, 1.5, cz-3.5, 0.3, 3, 0.3, 0x8b5a2b);
    // dinding belakang: panel kayu lamel + neon
    this.dBox(cx, 1.7, cz-4.3, 10.6, 3.4, 0.2, 0x8d6e4a);
    for (let i=0;i<13;i++) this.dBox(cx-5.1+i*0.85, 1.7, cz-4.15, 0.12, 3.3, 0.08, 0x5d4037);
    this.state.collidables.push({position:{x:cx,z:cz-4.3}, w:5.4, d:0.35});
    this.dSign(cx-0.4, 2.55, cz-4.06, 5.0, 1.05, [{t:'🍽️ KANTIN SEKOLAH', size:52, glow:'#ffb74d'}, {t:'Halal • Sehat • Murah', size:24, color:'#ffe0b2'}], {bg:['#e65100','#bf360c'], border:'#ffcc80'});
    this.dSign(cx+3.6, 1.7, cz-4.06, 2.3, 1.5, [{t:'MENU', size:34, color:'#ffcc80'}, {t:'Nasi • Mie', size:24}, {t:'Roti • Jus', size:24}, {t:'Es Teh', size:24}], {bg:['#263238','#1b262c'], border:'#ffb74d'});
    // meja kasir/etalase (posisi sama dengan counter lama)
    this.addBox(cx-3, 0.55, cz+3.5, 4, 1.1, 1, 0x37474f);
    this.dBox(cx-3, 1.15, cz+3.5, 4.3, 0.1, 1.3, 0xfafafa);
    this.dGlow(cx-3, 1.62, cz+3.5, 3.4, 0.8, 0.7, 0xcffafe, 0.35);
    this.dBox(cx-3, 2.06, cz+3.5, 3.6, 0.06, 0.9, DARK);
    this.dGlow(cx-3, 2.0, cz+3.5, 3.0, 0.04, 0.5, 0xfff3b0);
    const food = [0xff7043,0xffca28,0x8d6e63,0xef5350,0x9ccc65,0xffa726];
    food.forEach((c,i) => this.dBox(cx-4.4+i*0.56, 1.3, cz+3.5, 0.4, 0.2, 0.4, c));
    // kulkas minuman
    this.dBox(cx+2.8, 0.95, cz+3.7, 1.3, 1.9, 0.9, 0xeceff1);
    this.dGlow(cx+2.8, 1.0, cz+3.24, 1.0, 1.5, 0.03, 0x80deea, 0.6);
    [0xef5350,0x42a5f5,0x66bb6a,0xffca28].forEach((c,i) => this.dBox(cx+2.45+i*0.23, 1.2, cz+3.22, 0.14, 0.4, 0.04, c));
    this.dGlow(cx+2.8, 1.95, cz+3.7, 1.3, 0.06, 0.9, OR);
    // meja bulat dengan kaki + bangku
    for (let i=0;i<3;i++) {
      const tx = cx-3+i*3;
      this.addBox(tx, 0.7, cz-1, 1.5, 0.1, 1.5, i%2 ? 0xffffff : 0xe0c9a6);
      this.dCyl(tx, 0.35, cz-1, 0.08, 0.08, 0.65, 0x546e7a, 8);
      this.dCyl(tx, 0.03, cz-1, 0.45, 0.45, 0.05, 0x546e7a, 14);
      this.dCyl(tx, 0.4, cz-2.2, 0.3, 0.3, 0.09, OR, 14);
      this.dCyl(tx, 0.2, cz-2.2, 0.05, 0.05, 0.4, 0x546e7a, 6);
      this.state.chairs.push({x:tx, z:cz-2.2, rotY:0, label:'Kursi kantin'});
      // lampu gantung di atas meja
      this.dCyl(tx, 3.04, cz-1, 0.45, 0.45, 0.08, 0xffe0b2, 16, true);
    }
    // untaian lampu hias di tepi depan
    for (let i=0;i<11;i++) this.dSph(cx-5+i*1.0, 3.04 + ((i%2)*0.02), cz+4.55, 0.07, i%3===0 ? 0xffee58 : (i%3===1 ? 0xff8a65 : 0xfff3b0), true);
    // tanaman sudut
    this.dBush(cx-5.3, cz+5.3, 1);
    this.dBush(cx+5.3, cz+5.3, 1);
    this.addInteriorLight(cx, 3, cz, 1.0, 0xffdd99);
    this.buildKoperasi();
  },
  buildKoperasi() {
    const kx = 74.6, kz = 2;           // di sebelah timur kantin
    const BLUE = 0x1565c0, NAVY = 0x0d47a1, YEL = 0xffc107, CREAM = 0xfff8e1;
    // lantai
    this.dBox(kx, 0.05, kz, 8.6, 0.1, 6.6, 0xeceff1);
    this.dBox(kx, 0.108, kz, 8.0, 0.012, 6.0, 0xf8fafc);
    // dinding (tabrakan)
    this.addWall(kx, 1.9, kz-3, 8, 3.8, 0.3, CREAM);
    this.addWall(kx-4, 1.9, kz, 0.3, 3.8, 6, CREAM);
    this.addWall(kx+4, 1.9, kz, 0.3, 3.8, 6, CREAM);
    // dinding depan dengan pintu terbuka 2.4m
    const gapW = 2.4, segW = (8-gapW)/2;
    [-1,1].forEach(sd => {
      const sx = kx + sd*(gapW/2+segW/2);
      this.addWall(sx, 0.5, kz+3, segW, 1.0, 0.3, BLUE);
      this.dWindowZ(sx, 2.2, kz+3.15, segW-0.7, 1.7, 0xbfefff, NAVY);
    });
    this.dBox(kx, 3.3, kz+3, 8.2, 0.8, 0.34, BLUE);
    this.dBox(kx-gapW/2-0.08, 1.7, kz+3.12, 0.16, 3.4, 0.16, NAVY);
    this.dBox(kx+gapW/2+0.08, 1.7, kz+3.12, 0.16, 3.4, 0.16, NAVY);
    this.dSign(kx, 3.3, kz+3.19, 6.6, 0.64, [{t:'KOPERASI SEKOLAH', size:42, glow:'#ffe082', color:'#fff8e1'}], {bg:['#1565c0','#0d47a1'], border:'#ffc107'});
    // atap datar + kanopi + LED
    this.dBox(kx, 3.95, kz, 8.8, 0.3, 6.8, 0x37474f);
    this.dBox(kx, 4.2, kz, 7.6, 0.2, 5.6, YEL);
    this.dBox(kx, 3.7, kz+4.0, 8.8, 0.2, 1.4, NAVY);
    this.dGlow(kx, 3.58, kz+4.68, 8.8, 0.05, 0.05, 0xfff3b0);
    this.dGlow(kx, 3.62, kz+3.4, 8.8, 0.04, 0.04, YEL);
    // papan atas atap
    this.dBox(kx, 5.05, kz+2.6, 5.4, 1.2, 0.2, NAVY);
    this.dSign(kx, 5.05, kz+2.72, 5.0, 1.0, [{t:'🏪 KOPERASI', size:60, glow:'#ffe082'}, {t:'Buku • ATK • Seragam • Snack', size:22, color:'#ffe082'}], {bg:['#1565c0','#0d47a1'], border:'#ffc107'});
    // rak belakang
    [-2.6, 0, 2.6].forEach((dx, si) => {
      this.dBox(kx+dx, 1.2, kz-2.6, 2.2, 2.4, 0.5, 0x546e7a);
      [0.5, 1.2, 1.9].forEach((y, ri) => {
        this.dBox(kx+dx, y, kz-2.6, 2.1, 0.05, 0.54, 0xcfd8dc);
        const cols = [[0xef5350,0xffca28,0x42a5f5],[0x66bb6a,0xab47bc,0xff7043],[0x26c6da,0xffee58,0xec407a]][(si+ri)%3];
        cols.forEach((c,ci) => this.dBox(kx+dx-0.65+ci*0.65, y+0.18, kz-2.62, 0.5, 0.28, 0.32, c));
      });
    });
    // rak buku/seragam di sisi kanan
    this.dBox(kx+3.6, 1.0, kz-0.2, 0.5, 2.0, 3.0, 0x607d8b);
    [0.5,1.1,1.7].forEach((y,i) => this.dBox(kx+3.38, y, kz-0.2, 0.06, 0.4, 2.7, [0x1e88e5,0xfdd835,0x43a047][i]));
    // meja kasir L
    this.addBox(kx+1.2, 0.55, kz+0.6, 3.4, 1.1, 0.9, 0x1565c0);
    this.dBox(kx+1.2, 1.15, kz+0.6, 3.7, 0.1, 1.2, 0xffffff);
    this.dBox(kx+2.4, 1.4, kz+0.5, 0.5, 0.3, 0.4, 0x263238);
    this.dGlow(kx+2.4, 1.45, kz+0.7, 0.4, 0.2, 0.02, 0x80deea);
    this.dBox(kx+0.2, 1.3, kz+0.6, 0.7, 0.3, 0.5, 0xffd54f);
    [0xef5350,0x42a5f5,0x66bb6a].forEach((c,i) => this.dBox(kx+0.9+i*0.5, 1.28, kz+0.9, 0.35, 0.22, 0.25, c));
    this.state.collidables.push({position:{x:kx+1.2,z:kz+0.6}, w:1.9, d:0.7});
    // papan info dinding
    this.dSign(kx-3.8, 2.6, kz+0.2, 3.2, 1.2, [{t:'JAM BUKA', size:34, color:'#ffe082'}, {t:'07.00 – 15.00', size:34}], {bg:['#0d47a1','#082e6f'], border:'#ffc107', rotY: Math.PI/2});
    // lampu panel + lampu interior
    [-2, 0, 2].forEach(x => [-1, 1].forEach(z => this.dGlow(kx+x*1.3, 3.78, kz+z*1.3, 1.6, 0.05, 0.5, 0xfffbe6)));
    this.addInteriorLight(kx, 3, kz, 1.0, 0xfff2cc);
    // tanaman depan
    this.dBush(kx-4.6, kz+3.6, 1);
    this.dBush(kx+4.6, kz+3.6, 1);
  },
  /* ===================================================================
     TANAH & SUASANA KAMPUNG  +  MUSHOLA TAHFIZ  +  BEDUG
     =================================================================== */
  _mkRng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  buildGround() {
    const s = this.state, scene = s.scene, rnd = this._mkRng(20260);
    let maxA = 1;
    try { maxA = Math.min(4, s.renderer.capabilities.getMaxAnisotropy()); } catch (_) {}
    /* --- tekstur rumput (ulang mulus) --- */
    const T = 512, cv = document.createElement('canvas');
    cv.width = cv.height = T;
    const c = cv.getContext('2d');
    c.fillStyle = '#6aa83f'; c.fillRect(0, 0, T, T);
    const offs = (v, m) => v < m ? [0, T] : (v > T - m ? [-T, 0] : [0]);
    const pal = ['#7cbc4c', '#5e9c38', '#86c656', '#69a73f', '#75b448', '#8fcf5f', '#548f33'];
    for (let i = 0; i < 700; i++) {
      const x = rnd() * T, y = rnd() * T, r = 8 + rnd() * 30, ry = r * (0.6 + rnd() * 0.5), rot = rnd() * 3;
      c.globalAlpha = 0.16 + rnd() * 0.2; c.fillStyle = pal[(rnd() * pal.length) | 0];
      offs(x, r).forEach(dx => offs(y, r).forEach(dy => { c.beginPath(); c.ellipse(x + dx, y + dy, r, ry, rot, 0, Math.PI * 2); c.fill(); }));
    }
    c.lineWidth = 1.2;
    for (let i = 0; i < 6500; i++) {
      const x = rnd() * T, y = rnd() * T, l = 3 + rnd() * 6, a = -1.57 + (rnd() - 0.5) * 1.1, q = rnd();
      c.globalAlpha = 0.35 + rnd() * 0.3; c.strokeStyle = q < 0.45 ? '#4a8a2c' : (q < 0.75 ? '#9ad468' : '#3f7d27');
      offs(x, 10).forEach(dx => offs(y, 10).forEach(dy => { c.beginPath(); c.moveTo(x + dx, y + dy); c.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); c.stroke(); }));
    }
    for (let i = 0; i < 90; i++) {
      const x = rnd() * T, y = rnd() * T, q = rnd();
      c.globalAlpha = 0.95; c.fillStyle = q < 0.4 ? '#ffffff' : (q < 0.7 ? '#ffe45c' : '#ff9ec4');
      c.beginPath(); c.arc(x, y, 1.1 + rnd() * 0.9, 0, 7); c.fill();
    }
    for (let i = 0; i < 160; i++) {
      c.globalAlpha = 0.25; c.fillStyle = '#7a5a36';
      c.fillRect(rnd() * T, rnd() * T, 1.5, 1.5);
    }
    c.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(30, 30); tex.anisotropy = maxA;
    const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshLambertMaterial({ map: tex }));
    g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);

    /* --- bercak besar: rumput kering / gelap / tanah (variasi skala luas) --- */
    const M = 1024, mc = document.createElement('canvas');
    mc.width = mc.height = M;
    const m2 = mc.getContext('2d');
    const blob = (x, y, r, rgb, a) => {
      const gr = m2.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      m2.fillStyle = gr; m2.beginPath(); m2.arc(x, y, r, 0, 7); m2.fill();
    };
    for (let i = 0; i < 70; i++) blob(rnd() * M, rnd() * M, 40 + rnd() * 110, '150,135,62', 0.28 + rnd() * 0.2);
    for (let i = 0; i < 60; i++) blob(rnd() * M, rnd() * M, 40 + rnd() * 100, '30,100,40', 0.26 + rnd() * 0.2);
    for (let i = 0; i < 40; i++) blob(rnd() * M, rnd() * M, 30 + rnd() * 80, '170,225,100', 0.18);
    for (let i = 0; i < 26; i++) blob(rnd() * M, rnd() * M, 22 + rnd() * 48, '128,92,56', 0.32 + rnd() * 0.25);
    const mt = new THREE.CanvasTexture(mc);
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshLambertMaterial({ map: mt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    patch.rotation.x = -Math.PI / 2; patch.position.y = 0.01; patch.receiveShadow = true; scene.add(patch);

    /* --- tekstur tanah jalan --- */
    const W = 256, H = 128, dc = document.createElement('canvas');
    dc.width = W; dc.height = H;
    const d = dc.getContext('2d');
    d.fillStyle = '#a67c4e'; d.fillRect(0, 0, W, H);
    const dpal = ['#8f6a40', '#b88c5a', '#7d5a36', '#c19a66', '#9b7447'];
    for (let i = 0; i < 260; i++) {
      const x = rnd() * W, y = rnd() * H, r = 3 + rnd() * 12;
      d.globalAlpha = 0.25 + rnd() * 0.25; d.fillStyle = dpal[(rnd() * dpal.length) | 0];
      [0, W, -W].forEach(dx => { d.beginPath(); d.ellipse(x + dx, y, r, r * 0.6, rnd() * 3, 0, 7); d.fill(); });
    }
    d.globalAlpha = 0.28; d.fillStyle = '#5d4128';
    d.fillRect(0, H * 0.3, W, 5); d.fillRect(0, H * 0.66, W, 5);
    for (let i = 0; i < 200; i++) {
      const x = rnd() * W, y = 8 + rnd() * (H - 16), r = 0.8 + rnd() * 1.8;
      d.globalAlpha = 0.7; d.fillStyle = rnd() < 0.5 ? '#d8c3a0' : '#6e5334';
      d.beginPath(); d.arc(x, y, r, 0, 7); d.fill();
    }
    for (let i = 0; i < 60; i++) {
      const x = rnd() * W, y = rnd() < 0.5 ? rnd() * 18 : H - rnd() * 18;
      d.globalAlpha = 0.8; d.strokeStyle = '#5a9a35'; d.lineWidth = 1.3;
      d.beginPath(); d.moveTo(x, y); d.lineTo(x + (rnd() - 0.5) * 3, y - 5 * (y < H / 2 ? -1 : 1)); d.stroke();
    }
    d.globalAlpha = 1;
    d.globalCompositeOperation = 'destination-in';
    const eg = d.createLinearGradient(0, 0, 0, H);
    eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(0.2, 'rgba(0,0,0,1)'); eg.addColorStop(0.8, 'rgba(0,0,0,1)'); eg.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = eg; d.fillRect(0, 0, W, H);
    this._dirtTex = new THREE.CanvasTexture(dc);
    this._dirtTex.wrapS = THREE.RepeatWrapping; this._dirtTex.anisotropy = maxA;

    /* --- jalan tanah kampung + jalan setapak --- */
    this._dirtStrip(5, 14, 160, 6.5, true);       // jalan kampung depan sekolah (jalur bus)
    this._dirtStrip(0, 6, 24, 5.5, false);        // gerbang -> halaman
    this._dirtStrip(48, 4.5, 19, 2.4, false);     // kelas mabar -> jalan
    this._dirtStrip(58.5, -5.5, 21, 2.4, true);   // kelas mabar -> mushola
    this._dirtStrip(69, 2.5, 23, 2.4, false);     // jalan -> gerbang mushola (antara kantin & koperasi)
  },
  _dirtStrip(x, z, len, wid, horizontal) {
    const tex = this._dirtTex.clone();
    tex.needsUpdate = true; tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(len / 6, 1);
    const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, wid), mat);
    m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2;
    if (!horizontal) m.rotation.y = Math.PI / 2;
    m.position.set(x, 0.02, z); m.receiveShadow = true;
    this.state.scene.add(m);
    return m;
  },
  _hip(x, y, z, hx, hz, h, color, topScale) {
    const k = topScale === undefined ? 0 : topScale;
    const geo = this._cgeo('hip_' + k + '_' + h, () => { const g = new THREE.CylinderGeometry(Math.SQRT2 * k, Math.SQRT2, h, 4, 1); g.rotateY(Math.PI / 4); return g; });
    const m = new THREE.Mesh(geo, this._getMat(color));
    m.scale.set(hx, 1, hz); m.position.set(x, y + h / 2, z); m.castShadow = true;
    this.state.scene.add(m);
    return m;
  },
  _winZ(x, y, z, w, h, dir, frame, glass) {
    const F = frame === undefined ? 0x0b6b50 : frame;
    this.dBox(x, y, z - dir * 0.04, w + 0.3, h + 0.3, 0.12, F);
    this.dGlow(x, y, z + dir * 0.03, w, h, 0.05, glass || 0x9fe8ff, 0.85);
    this.dBox(x, y, z + dir * 0.06, 0.07, h, 0.04, F);
    this.dBox(x, y, z + dir * 0.06, w, 0.07, 0.04, F);
    this.dBox(x, y - h / 2 - 0.2, z + dir * 0.1, w + 0.5, 0.09, 0.32, 0xeceff1);
  },
  _winX(x, y, z, w, h, dir, frame, glass) {
    const F = frame === undefined ? 0x0b6b50 : frame;
    this.dBox(x - dir * 0.04, y, z, 0.12, h + 0.3, w + 0.3, F);
    this.dGlow(x + dir * 0.03, y, z, 0.05, h, w, glass || 0x9fe8ff, 0.85);
    this.dBox(x + dir * 0.06, y, z, 0.04, h, 0.07, F);
    this.dBox(x + dir * 0.06, y, z, 0.04, 0.07, w, F);
    this.dBox(x + dir * 0.1, y - h / 2 - 0.2, z, 0.32, 0.09, w + 0.5, 0xeceff1);
  },
  _leaf(x, y, z, a, droop, len, wid, color) {
    const m = new THREE.Mesh(this._getBoxGeo(wid, 0.05, len), this._getMat(color));
    m.rotation.order = 'YXZ'; m.rotation.y = a; m.rotation.x = droop;
    m.position.set(x + Math.sin(a) * Math.cos(droop) * len / 2, y - Math.sin(droop) * len / 2, z + Math.cos(a) * Math.cos(droop) * len / 2);
    m.castShadow = true; this.state.scene.add(m);
    return m;
  },
  _palm(x, z, h) {
    const r = this._vr || (this._vr = this._mkRng(777));
    const lean = (r() - 0.5) * 0.4, segs = 6, sh = h / segs;
    for (let i = 0; i < segs; i++) {
      const rad = 0.3 - i * 0.025;
      this.dCyl(x + lean * (i + 0.5) * sh * 0.5, (i + 0.5) * sh, z, rad - 0.02, rad + 0.02, sh + 0.02, i % 2 ? 0x8b6b4a : 0x7a5a3c, 8, false, 0, -lean * 0.5);
    }
    const tx = x + lean * h * 0.5, ty = h;
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9 + r() * 0.4;
      this._leaf(tx, ty, z, a, 0.25 + r() * 0.85, 3.4 + r() * 0.8, 0.75, i % 2 ? 0x2f8f3a : 0x3aa346);
    }
    [0, 1, 2].forEach(i => this.dSph(tx + Math.sin(i * 2.1) * 0.25, ty - 0.3, z + Math.cos(i * 2.1) * 0.25, 0.2, i === 1 ? 0x6b8e23 : 0x7a5a2b));
    this.state.collidables.push({ position: { x: x, z: z }, w: 0.45, d: 0.45 });
  },
  _banana(x, z) {
    const r = this._vr || (this._vr = this._mkRng(777));
    this.dCyl(x, 1.2, z, 0.2, 0.26, 2.4, 0x9ccc65, 8);
    for (let i = 0; i < 6; i++) this._leaf(x, 2.4, z, i * 1.05 + r() * 0.4, 0.45 + r() * 0.6, 2.5 + r() * 0.5, 0.95, i % 2 ? 0x4caf50 : 0x66bb6a);
    [0, 1, 2].forEach(i => this.dBox(x + 0.28, 2.15 - i * 0.14, z + 0.1, 0.35, 0.1, 0.2, 0xcddc39));
    this.state.collidables.push({ position: { x: x, z: z }, w: 0.4, d: 0.4 });
  },
  _bamboo(x, z) {
    const r = this._vr || (this._vr = this._mkRng(777));
    for (let i = 0; i < 9; i++) {
      const px = x + (r() - 0.5) * 2.4, pz = z + (r() - 0.5) * 2.4, h = 6.5 + r() * 4, lean = (r() - 0.5) * 0.18;
      this.dCyl(px, h / 2, pz, 0.07, 0.09, h, i % 2 ? 0x8bc34a : 0x7cb342, 6, false, 0, lean);
      this.dSph(px + lean * -h / 2, h - 0.3, pz, 0.9, 0x558b2f, false, 1.1, 0.45, 1.1);
    }
    this.state.collidables.push({ position: { x: x, z: z }, w: 1.0, d: 1.0 });
  },
  _tree(x, z, sc) {
    this.dCyl(x, 1.5 * sc, z, 0.28 * sc, 0.4 * sc, 3 * sc, 0x6d4c2a, 8);
    this.dSph(x, 4.1 * sc, z, 1.9 * sc, 0x2e7d32, false, 1.15, 0.9, 1.15);
    this.dSph(x + 1.0 * sc, 3.6 * sc, z + 0.6 * sc, 1.3 * sc, 0x388e3c);
    this.dSph(x - 1.0 * sc, 3.7 * sc, z - 0.5 * sc, 1.4 * sc, 0x43a047);
    this.state.collidables.push({ position: { x: x, z: z }, w: 0.5, d: 0.5 });
  },
  _flowers(cx, cz, n, rad) {
    const r = this._vr || (this._vr = this._mkRng(777));
    const cols = [0xff5c8a, 0xffe14d, 0xffffff, 0xff9f43, 0xb388ff];
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * rad, px = cx + Math.cos(a) * d, pz = cz + Math.sin(a) * d;
      this.dSph(px, 0.12, pz, 0.14, 0x3a8f3a, false, 1, 0.7, 1);
      this.dSph(px, 0.3, pz, 0.1, cols[(r() * cols.length) | 0]);
    }
  },
  _paddy(x, z, w, d, mode) {
    const r = this._vr || (this._vr = this._mkRng(777));
    const B = 0x8a6a45;
    this.dBox(x, 0.12, z - d / 2, w + 0.8, 0.24, 0.8, B);
    this.dBox(x, 0.12, z + d / 2, w + 0.8, 0.24, 0.8, B);
    this.dBox(x - w / 2, 0.12, z, 0.8, 0.24, d, B);
    this.dBox(x + w / 2, 0.12, z, 0.8, 0.24, d, B);
    if (mode === 'water') {
      this.dGlow(x, 0.15, z, w - 0.4, 0.02, d - 0.4, 0x86b9a4, 0.85);
      for (let px = -w / 2 + 1; px < w / 2 - 0.6; px += 1.3)
        for (let pz = -d / 2 + 1; pz < d / 2 - 0.6; pz += 1.3)
          this.dBox(x + px, 0.3, z + pz, 0.1, 0.3, 0.1, 0x7ac05a);
    } else {
      this.dBox(x, 0.12, z, w - 0.4, 0.05, d - 0.4, 0x4a3a28);
      const cols = mode === 'gold' ? [0xd7b844, 0xc9a33a, 0xe0c25a] : [0x7fbf3f, 0x6cae35, 0x8fcf4a];
      const hh = mode === 'gold' ? 0.85 : 0.6;
      for (let pz = -d / 2 + 0.7; pz < d / 2 - 0.4; pz += 0.8)
        for (let px = -w / 2 + 0.9; px < w / 2 - 0.5; px += 1.6) {
          const h = hh * (0.8 + r() * 0.4);
          this.dBox(x + px, h / 2 + 0.12, z + pz, 1.5, h, 0.4, cols[(r() * cols.length) | 0]);
        }
    }
  },
  _scarecrow(x, z) {
    this.dCyl(x, 1.1, z, 0.05, 0.06, 2.2, 0x6d4c2a, 6);
    this.dBox(x, 1.7, z, 1.8, 0.09, 0.09, 0x6d4c2a);
    this.dBox(x, 1.45, z, 0.75, 0.85, 0.28, 0xc0392b);
    this.dBox(x - 0.95, 1.6, z, 0.4, 0.06, 0.2, 0xc0392b);
    this.dBox(x + 0.95, 1.6, z, 0.4, 0.06, 0.2, 0xc0392b);
    this.dSph(x, 2.12, z, 0.22, 0xe0b878);
    this._hip(x, 2.25, z, 0.5, 0.5, 0.35, 0xc9a33a, 0.12);
    this.dCyl(x, 2.27, z, 0.55, 0.55, 0.04, 0xc9a33a, 12);
  },
  _hay(x, z) {
    this.dCyl(x, 0.8, z, 1.05, 1.15, 1.6, 0xd8b455, 12);
    this.dCyl(x, 1.9, z, 0.05, 1.05, 0.9, 0xc9a23f, 12);
  },
  _saung(x, z) {
    /* GUBUK KAYU: panggung kayu + dinding log + atap pelana tinggi */
    const s = this.state;
    const LOG = 0x8a5a2e, LOG2 = 0x74481f, DARK = 0x4a2d14, PLANK = 0xb98a55, ROOF = 0x5b3a1e, ROOF2 = 0x6e4726, STRAW = 0xc7a85a;
    const logX = (px, py, pz, len, c) => this.dCyl(px, py, pz, 0.17, 0.17, len, c, 8, false, 0, Math.PI / 2);
    const logZ = (px, py, pz, len, c) => this.dCyl(px, py, pz, 0.17, 0.17, len, c, 8, false, Math.PI / 2, 0);
    /* tiang panggung & tiang utama (tinggi) */
    [[-2.05, -1.8], [2.05, -1.8], [-2.05, 1.8], [2.05, 1.8]].forEach(([dx, dz]) => this.dCyl(x + dx, 2.25, z + dz, 0.15, 0.18, 4.5, DARK, 8));
    [[-0.0, -1.8], [0, 1.8]].forEach(([dx, dz]) => this.dCyl(x + dx, 0.55, z + dz, 0.11, 0.13, 1.1, DARK, 8));
    this.dBox(x, 0.8, z - 1.8, 4.5, 0.12, 0.14, DARK);
    this.dBox(x, 0.8, z + 1.8, 4.5, 0.12, 0.14, DARK);
    /* lantai panggung (permukaan 1.22 — dipakai duduk/tiduran) */
    this.dBox(x, 1.15, z, 4.3, 0.14, 3.7, PLANK);
    for (let i = -4; i <= 4; i++) this.dBox(x + i * 0.48, 1.235, z, 0.04, 0.02, 3.7, 0x8d6e43);
    /* dinding log: belakang & kiri penuh */
    for (let i = 0; i < 7; i++) {
      const y = 1.5 + i * 0.34, c = i % 2 ? LOG : LOG2;
      logX(x, y, z - 1.8, 4.5, c);
      logZ(x - 2.05, y, z, 3.9, c);
    }
    /* depan: dinding log kiri & kanan pintu */
    for (let i = 0; i < 7; i++) {
      const y = 1.5 + i * 0.34, c = i % 2 ? LOG : LOG2;
      logX(x - 1.18, y, z + 1.8, 1.75, c);
      logX(x + 1.5, y, z + 1.8, 1.2, c);
    }
    /* kusen pintu + daun pintu terbuka */
    this.dBox(x - 0.3, 2.55, z + 1.8, 0.16, 2.3, 0.2, DARK);
    this.dBox(x + 0.9, 2.55, z + 1.8, 0.16, 2.3, 0.2, DARK);
    this.dBox(x + 0.3, 3.72, z + 1.8, 1.4, 0.2, 0.22, DARK);
    this.dBox(x + 1.08, 2.45, z + 2.27, 1.0, 2.1, 0.07, 0x6b4423, 0, -1.2);
    /* sisi timur terbuka: pagar log rendah (celah untuk tangga) */
    logZ(x + 2.05, 1.62, z - 0.9, 1.9, LOG); logZ(x + 2.05, 2.0, z - 0.9, 1.9, LOG2);
    /* jendela di dinding belakang */
    this.dBox(x + 0.9, 2.65, z - 1.64, 0.9, 0.8, 0.05, 0x263238);
    this.dGlow(x + 0.9, 2.65, z - 1.62, 0.7, 0.6, 0.02, 0xffd98a, 0.75);
    /* balok pengikat atas */
    this.dBox(x, 4.4, z - 1.8, 4.6, 0.16, 0.16, DARK);
    this.dBox(x, 4.4, z + 1.8, 4.6, 0.16, 0.16, DARK);
    this.dBox(x - 2.05, 4.4, z, 0.16, 0.16, 3.9, DARK);
    this.dBox(x + 2.05, 4.4, z, 0.16, 0.16, 3.9, DARK);
    /* ujung pelana (papan vertikal) */
    for (let i = 0; i < 6; i++) {
      const w = 4.2 * (1 - i / 6.2), y = 4.55 + i * 0.36;
      this.dBox(x - 2.15, y, z, 0.1, 0.34, w, i % 2 ? ROOF2 : ROOF);
      this.dBox(x + 2.15, y, z, 0.1, 0.34, w, i % 2 ? ROOF2 : ROOF);
    }
    /* atap pelana tinggi */
    const th = 0.74, L = 3.6;
    [-1, 1].forEach(sd => {
      this.dBox(x, 5.32, z + sd * 1.2, 5.6, 0.14, L, ROOF, sd * th);
      for (let j = 0; j < 7; j++) {
        const along = (j + 0.5) / 7 * L - L / 2;   // + = ke arah bubungan
        const yy = 5.32 + Math.sin(th) * along + 0.09 * Math.cos(th);
        const zz = z + sd * 1.2 - sd * Math.cos(th) * along + sd * 0.09 * Math.sin(th);
        this.dBox(x, yy, zz, 5.7, 0.05, 0.12, j % 2 ? STRAW : ROOF2, sd * th);
      }
    });
    logX(x, 6.55, z, 5.9, DARK);
    this.dSph(x - 2.95, 6.2, z, 0.12, 0xd4af37);
    this.dSph(x + 2.95, 6.2, z, 0.12, 0xd4af37);
    /* tangga kayu di sisi timur */
    [-0.2, 0.2].forEach(dz => this.dBox(x + 2.45, 0.6, z + 1.0 + dz, 0.07, 1.4, 0.07, DARK));
    for (let i = 0; i < 4; i++) this.dBox(x + 2.45, 0.3 + i * 0.28, z + 1.0, 0.5, 0.05, 0.06, DARK);
    /* isi gubuk: gentong, peti kayu, lampu gantung */
    this.dCyl(x - 1.1, 1.4, z - 0.5, 0.2, 0.2, 0.4, 0xb4532a, 10);
    this.dBox(x + 0.8, 1.35, z + 0.3, 0.8, 0.28, 0.6, 0x8d6e43);
    this.dCyl(x, 4.0, z, 0.01, 0.01, 0.8, 0x37474f, 4);
    this.dSph(x, 3.55, z, 0.17, 0xffe0a0, true);
    /* batang kayu bakar di samping */
    for (let i = 0; i < 3; i++) this.dCyl(x - 2.7, 0.18 + (i > 1 ? 0.28 : 0), z + 1.4 - (i % 2) * 0.35, 0.13, 0.13, 1.2, LOG2, 8, false, Math.PI / 2, 0);
    s.collidables.push({ position: { x: x, z: z }, w: 2.3, d: 2.0 });
  },
  _pond(x, z) {
    const r = this._vr || (this._vr = this._mkRng(777));
    const w = this.dCyl(x, 0.05, z, 5.5, 5.5, 0.08, 0x4e9fbf, 24, true);
    w.scale.z = 0.65;
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * 6.283;
      this.dSph(x + Math.cos(a) * 5.7, 0.2, z + Math.sin(a) * 5.7 * 0.65, 0.3 + r() * 0.2, i % 2 ? 0x8d8d86 : 0x9e9e96, false, 1, 0.7, 1);
    }
    for (let i = 0; i < 12; i++) {
      const a = r() * 6.28, dd = Math.sqrt(r()) * 4;
      const px = x + Math.cos(a) * dd, pz = z + Math.sin(a) * dd * 0.6;
      this.dCyl(px, 0.1, pz, 0.38, 0.38, 0.03, 0x3e9b4f, 10);
      if (i % 3 === 0) this.dSph(px, 0.22, pz, 0.13, 0xf48fb1);
    }
    this.state.collidables.push({ position: { x: x, z: z }, w: 4.8, d: 3.0 });
  },
  _chicken(x, z, col, big) {
    const g = new THREE.Group(), k = big ? 1.25 : 1;
    const mk = (geo, c, px, py, pz) => { const m = new THREE.Mesh(geo, this._getMat(c)); m.position.set(px, py, pz); g.add(m); return m; };
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.27 * k, 10, 8), this._getMat(col));
    body.scale.set(0.85, 0.8, 1.15); body.position.y = 0.38 * k; g.add(body);
    mk(new THREE.SphereGeometry(0.12 * k, 8, 6), col, 0, 0.66 * k, 0.26 * k);
    mk(this._getBoxGeo(0.04, 0.05, 0.1), 0xff9800, 0, 0.64 * k, 0.4 * k);
    mk(this._getBoxGeo(0.04, 0.09, 0.12), 0xe53935, 0, 0.78 * k, 0.26 * k);
    const tail = mk(this._getBoxGeo(0.06, 0.28 * k, 0.2), big ? 0x2e7d32 : col, 0, 0.5 * k, -0.3 * k);
    tail.rotation.x = -0.5;
    [-1, 1].forEach(sd => mk(this._getBoxGeo(0.03, 0.2 * k, 0.03), 0xffb300, sd * 0.07, 0.1 * k, 0.02));
    g.position.set(x, 0, z);
    this.state.scene.add(g);
    return { g: g, body: body, tx: x, tz: z, t: Math.random() * 3, mode: 'peck', speed: 0.6 + Math.random() * 0.5 };
  },
  buildVillage() {
    const s = this.state;
    const r = this._vr || (this._vr = this._mkRng(777));
    /* pohon kelapa & pisang & bambu di tepi halaman */
    [14, 24, 34, 44, 54, 64, 74, 84].forEach((x, i) => this._palm(x, 21.5 + (i % 2) * 1.5, 7.5 + (i % 3) * 0.8));
    [-14, -24].forEach((x, i) => this._palm(x, 21.5, 7.8 + i * 0.7));
    [[30, -30], [34, -31.5], [38, -29.5], [80.8, -14], [81.4, -20], [55, -27], [58.5, -31], [80, -31], [82.5, -34]].forEach(([x, z]) => this._banana(x, z));
    this._bamboo(84.5, -27); this._bamboo(53.5, -33); this._bamboo(-8, 44);
    this._tree(83.5, -6, 1.1); this._tree(36, 40, 1.2); this._tree(84.5, 22, 1.0); this._tree(20, -34, 1.1);
    this._palm(81.5, -9, 8.4); this._palm(80.6, -27, 7.6);
    /* bunga-bunga tepi jalan */
    for (let x = -60; x <= 80; x += 7.3) { if (Math.abs(x) < 4) continue; this._flowers(x + r() * 2, 10.2, 5, 1.1); }
    [[69, -7], [56, -4], [48, -3], [16, 6], [-16, 6]].forEach(([x, z]) => this._flowers(x, z, 6, 1.2));
    /* batu-batu */
    for (let i = 0; i < 22; i++) {
      const x = -50 + r() * 140, z = 19.5 + r() * 6;
      this.dSph(x, 0.15, z, 0.25 + r() * 0.3, r() < 0.5 ? 0x8d8d86 : 0x9e9e96, false, 1.2, 0.6, 1);
    }
    /* sawah di sebelah timur */
    this.dGlow(88.8, 0.07, -10, 1.6, 0.04, 76, 0x6bb7d6, 0.85);   // parit irigasi
    this.dBox(87.7, 0.12, -10, 0.25, 0.24, 76, 0x8a6a45);
    this.dBox(89.9, 0.12, -10, 0.25, 0.24, 76, 0x8a6a45);
    this.dBox(88.8, 0.22, 14, 3.4, 0.14, 7, 0x8d6e4a);            // jembatan kayu di atas parit
    const modes = ['water', 'rice', 'gold', 'rice', 'water', 'gold', 'rice', 'water', 'rice', 'gold', 'rice', 'water', 'gold', 'rice', 'rice'];
    let mi = 0;
    [102, 118, 134].forEach(px => [-38, -24, -10, 4, 18].forEach(pz => {
      let m = modes[mi++ % modes.length];
      if ((px === 118 && pz === -24) || (px === 102 && pz === 4)) m = 'rice';
      this._paddy(px, pz, 13, 11, m);
    }));
    this._scarecrow(118, -24); this._scarecrow(102, 4);
    this._bilalProps(118, -10);
    this._saung(97, 33); this._angkot(97, 39); this._hay(90, 38); this._hay(91.5, 40.5); this._hay(104, 38);
    this._pond(58, 45);
    /* ayam kampung */
    s._chickens = [];
    const cc = [0xf5f5f0, 0xb5651d, 0x4a3b32, 0xe8d8b0, 0xf5f5f0, 0xb5651d];
    cc.forEach((col, i) => s._chickens.push(this._chicken(24 + r() * 28, 21 + r() * 7, col, i === 1)));
  },
  _bilalWeatherTalk() {
    const w = this.state.weather;
    if (w === 'hujan') return `Alhamdulillah, hujan turun! Air hujan itu rahmat, sawah jadi subur. Hati-hati licin di pematang ya, Nak.`;
    if (w === 'mendung') return `Langit mendung, sepertinya sebentar lagi hujan. Bagus untuk menanam bibit padi, Nak.`;
    return `Cuaca cerah, pas untuk merawat padi dan menjemur gabah. Alhamdulillah.`;
  },
  bilalHelp(npc) {
    const s = this.state, now = Date.now();
    this.closeDialog();
    if (s._bilalCd && now < s._bilalCd) {
      const sec = Math.ceil((s._bilalCd - now) / 1000);
      this.showInfoDialog(npc, `Terima kasih, Nak! Istirahat dulu ya. Boleh bantu lagi ${sec} detik lagi, Insya Allah.`);
      return;
    }
    s._bilalCd = now + 60000;
    s.money += 5000; s.progress.sosial = (s.progress.sosial || 0) + 1;
    this.updateHUD(); this.saveLocal();
    this.showInfoDialog(npc, `Jazakallahu khairan! Bibit padi sudah tertanam. Ini upah dari Bapak: Rp5.000. Rezeki yang halal itu berkah.`);
    this.showToast('🌾 +Rp5.000 membantu Pak Jalil menanam padi');
  },
  _updateBilal(dt) {
    const s = this.state;
    if (!s.npcs || !s.npcs.length) return;
    if (!s._bilal) {
      s._bilal = s.npcs.find(n => n.role === 'petani') || null;
      if (!s._bilal) return;
      s._bilal.obj.rotation.order = 'YXZ';
      s._bilalT = Math.random() * 3; s._bilalBend = 0;
    }
    const n = s._bilal, o = n.obj, u = o.userData;
    s._bilalT += dt;
    const talking = s.dialogActive && s.currentDialogNPC === n;
    const want = (!talking && (s._bilalT % 7) < 4.5) ? 1 : 0;      // 4,5 dtk menanam, 2,5 dtk berdiri
    s._bilalBend += (want - s._bilalBend) * Math.min(1, dt * 3);
    const b = s._bilalBend;
    o.rotation.x = 0.42 * b;
    const sw = Math.sin(s._bilalT * 5) * 0.22 * b;
    if (u.armL) u.armL.rotation.x = -1.15 * b + sw;
    if (u.armR) u.armR.rotation.x = -1.15 * b - sw;
    if (u.body) u.body.position.y = 1.85 + Math.sin(s._bilalT * 1.8) * 0.012;
    if (o.children[0]) o.children[0].visible = b < 0.1;          // bayangan blob ikut miring -> sembunyikan saat membungkuk
  },
  _bilalProps(x, z) {
    // alat & perlengkapan Bilal di sawah
    this.dCyl(x + 2.3, 1.05, z + 1.3, 0.04, 0.045, 1.8, 0x6d4c2a, 6, false, 0, 0.18);          // gagang cangkul
    this.dBox(x + 2.5, 0.2, z + 1.3, 0.3, 0.05, 0.24, 0x8a8f98, 0, 0, 0.18);                   // mata cangkul (menancap di lumpur)
    this.dCyl(x - 2.1, 0.33, z + 0.9, 0.3, 0.24, 0.55, 0x8d6e43, 12);                         // ember kayu
    this.dCyl(x - 2.1, 0.6, z + 0.9, 0.27, 0.27, 0.02, 0x86b9a4, 12, true);                    // air di ember
    [[1.0, -1.5], [1.55, -1.05], [-0.9, -1.7]].forEach(([dx, dz]) => {                         // ikat bibit padi
      this.dBox(x + dx, 0.34, z + dz, 0.36, 0.26, 0.36, 0x7ac05a);
      this.dBox(x + dx, 0.32, z + dz, 0.38, 0.04, 0.38, 0xc9a23f);
    });
    // papan nama di pematang (menghadap barat)
    [-1.5, 1.5].forEach(dz => this.dCyl(x - 8, 1.0, z + dz, 0.06, 0.07, 2.0, 0x6d4c2a, 6));
    this.dSign(x - 8, 1.9, z, 3.2, 0.78, [{t: 'SAWAH PAK JALIL', size: 40, glow: '#ffe082'}, {t: 'Padi Hijau • Panen Berkah', size: 20, color: '#ffe082'}], {bg: ['#6d4c2a', '#4a2c14'], border: '#d4af37', rotY: -Math.PI / 2});
  },
  buildMushola() {
    const s = this.state;
    const WHITE = 0xfcfbf6, GREEN = 0x0b6b50, GOLD = 0xd4af37, TEAK = 0x6b4423, DTEAK = 0x4a2c14, TILE = 0xb4532a;
    const bx = 68.2, bz = -19.8, bw = 13, bd = 9, H1 = 3.8;
    const fz = bz + bd / 2, bkz = bz - bd / 2;                 // muka depan -15.3 , belakang -24.3
    const FX0 = 58.8, FX1 = 77.6, FZ0 = -26, FZ1 = -8.5, GX = 69, GW = 3.2;
    const push = (x, z, w, d) => s.collidables.push({ position: { x: x, z: z }, w: w, d: d });

    /* ---------- halaman & lantai ---------- */
    this.dBox(bx, 0.04, -11.5, 14, 0.07, 6.2, 0xdcd8cb);
    for (let i = -6; i <= 6; i++) this.dBox(bx + i * 1.0, 0.085, -11.5, 0.03, 0.01, 6.2, 0xc4bfae);
    this.dBox(GX, 0.045, -8.2, GW + 0.4, 0.08, 1.2, 0xcfc9b5);
    this.dBox(bx, 0.07, -14.2, bw + 1, 0.14, 2.5, 0xe9e4d3);
    this.dBox(bx, 0.06, bz, bw, 0.12, bd, 0xeae4d2);
    this.dBox(bx, 0.07, -12.7, 6, 0.08, 0.6, 0xcfc8b2);

    /* ---------- dinding lantai 1 (tabrakan) ---------- */
    this.addWall(bx, H1 / 2, bkz, bw, H1, 0.5, WHITE);
    this.addWall(bx - bw / 2, H1 / 2, bz, 0.5, H1, bd, WHITE);
    this.addWall(bx + bw / 2, H1 / 2, bz, 0.5, H1, bd, WHITE);
    const dw = 4.2, fw = (bw - dw) / 2;
    this.addWall(bx - dw / 2 - fw / 2, H1 / 2, fz, fw, H1, 0.5, WHITE);
    this.addWall(bx + dw / 2 + fw / 2, H1 / 2, fz, fw, H1, 0.5, WHITE);
    this.dBox(bx, 3.45, fz, dw, 0.7, 0.5, WHITE);
    [-1, 1].forEach(sd => this.dBox(bx + sd * (dw / 2), 1.9, fz + 0.05, 0.28, 3.8, 0.62, GREEN));
    this.dSign(bx, 3.45, fz + 0.27, 3.9, 0.62, [{ t: 'MUSHOLA AL-IKHLAS', size: 34, glow: '#ffe082' }, { t: 'Tahfiz • Hafalan • Istirahat', size: 20, color: '#ffe082' }], { bg: ['#0b6b50', '#064e3b'], border: '#d4af37' });
    [-1, 1].forEach(sd => {
      this._winZ(bx + sd * 4.35, 2.0, fz + 0.25, 2.4, 1.8, 1);
      this._winZ(bx + sd * 4.35, 2.0, fz - 0.25, 2.4, 1.8, -1);
      this.dSph(bx + sd * 2.7, 2.9, fz + 0.5, 0.17, 0xfff2b0, true);
    });
    [-2.9, 0, 2.9].forEach(dz => {
      this._winX(bx - bw / 2 - 0.25, 1.95, bz + dz, 1.3, 1.7, -1);
      this._winX(bx + bw / 2 + 0.25, 1.95, bz + dz, 1.3, 1.7, 1);
      this._winX(bx - bw / 2 + 0.25, 1.95, bz + dz, 1.3, 1.7, 1);
      this._winX(bx + bw / 2 - 0.25, 1.95, bz + dz, 1.3, 1.7, -1);
    });
    [-3.6, 3.6].forEach(dx => {
      this._winZ(bx + dx, 2.0, bkz - 0.25, 1.4, 1.7, -1);
      this._winZ(bx + dx, 2.0, bkz + 0.25, 1.4, 1.7, 1);
    });

    /* ---------- lantai 2 (dek + dinding + balkon) ---------- */
    this.dBox(bx, 3.95, -18.75, bw + 0.8, 0.32, 11.9, 0xe9efe6);
    this.dBox(bx, 3.95, -12.8, bw + 0.84, 0.34, 0.1, GREEN);
    const y2 = 5.7, H2 = 3.2;
    this.dBox(bx, y2, bkz, bw, H2, 0.5, WHITE);
    this.dBox(bx - bw / 2, y2, bz, 0.5, H2, bd, WHITE);
    this.dBox(bx + bw / 2, y2, bz, 0.5, H2, bd, WHITE);
    const dw2 = 3.2, fw2 = (bw - dw2) / 2;
    this.dBox(bx - dw2 / 2 - fw2 / 2, y2, fz, fw2, H2, 0.5, WHITE);
    this.dBox(bx + dw2 / 2 + fw2 / 2, y2, fz, fw2, H2, 0.5, WHITE);
    this.dBox(bx, 7.1, fz, dw2, 0.4, 0.5, WHITE);
    this.dBox(bx - 0.8, 5.5, fz + 0.02, 1.5, 2.8, 0.14, TEAK);
    this.dBox(bx + 0.8, 5.5, fz + 0.02, 1.5, 2.8, 0.14, TEAK);
    this.dGlow(bx - 0.8, 6.05, fz + 0.1, 1.1, 1.2, 0.03, 0xbfefff, 0.8);
    this.dGlow(bx + 0.8, 6.05, fz + 0.1, 1.1, 1.2, 0.03, 0xbfefff, 0.8);
    [-1, 1].forEach(sd => {
      this._winZ(bx + sd * 4.1, 5.8, fz + 0.25, 3.0, 1.9, 1);
      this._winZ(bx + sd * 4.1, 5.8, fz - 0.25, 3.0, 1.9, -1);
    });
    [-3.6, 0, 3.6].forEach(dx => this._winZ(bx + dx, 5.8, bkz - 0.25, 1.8, 1.9, -1));
    [-2.9, 0, 2.9].forEach(dz => {
      this._winX(bx - bw / 2 - 0.25, 5.8, bz + dz, 1.5, 1.9, -1);
      this._winX(bx + bw / 2 + 0.25, 5.8, bz + dz, 1.5, 1.9, 1);
    });
    [[-1, fz], [1, fz], [-1, bkz], [1, bkz]].forEach(([sd, zz]) => this.dBox(bx + sd * bw / 2, 3.75, zz, 0.7, 7.5, 0.7, GREEN));
    this.dBox(bx, 4.15, bz, bw - 0.6, 0.04, bd - 0.6, 0xc9a37a);            // lantai kayu lantai 2
    this.dBox(bx, 4.2, bz, bw - 3, 0.02, bd - 2.4, 0x1f8a63);
    this.addInteriorLight(bx, 6.1, bz, 0.9, 0xffe2a8);
    /* balkon lantai 2 */
    for (let i = 0; i <= 24; i++) this.dCyl(bx - 6.6 + i * 0.55, 4.55, -12.85, 0.045, 0.045, 0.9, WHITE, 6);
    this.dBox(bx, 5.02, -12.85, 13.4, 0.1, 0.12, WHITE);
    this.dBox(bx, 4.2, -12.85, 13.4, 0.08, 0.1, WHITE);
    [-1, 1].forEach(sd => {
      for (let i = 0; i < 5; i++) this.dCyl(bx + sd * 6.6, 4.55, -15.2 + i * 0.58, 0.045, 0.045, 0.9, WHITE, 6);
      this.dBox(bx + sd * 6.6, 5.02, -14.05, 0.12, 0.1, 2.5, WHITE);
    });
    [-6.35, -3.2, 3.2, 6.35].forEach(dx => {
      this.dCyl(bx + dx, 1.9, -13.1, 0.27, 0.3, 3.8, WHITE, 14);
      this.dBox(bx + dx, 0.15, -13.1, 0.8, 0.3, 0.8, 0xd8d0b8);
      this.dBox(bx + dx, 3.7, -13.1, 0.7, 0.2, 0.7, GOLD);
      this.dCyl(bx + dx, 5.75, -12.9, 0.17, 0.19, 3.3, WHITE, 12);
      push(bx + dx, -13.1, 0.55, 0.55);
    });

    /* ---------- atap bertingkat (tumpang) ---------- */
    this.dBox(bx, 7.5, -18.5, bw + 1.8, 0.3, 12.6, WHITE);
    this.dBox(bx, 7.38, -18.5, bw + 1.9, 0.1, 12.7, GOLD);
    this._hip(bx, 7.65, -18.5, 7.6, 6.7, 2.4, TILE, 0.45);
    this.dBox(bx, 10.65, -18.5, 6.0, 1.2, 5.4, WHITE);
    [-1, 1].forEach(sd => {
      this._winZ(bx + sd * 1.5, 10.65, -18.5 + 2.7 + 0.02, 1.2, 0.8, 1);
      this._winZ(bx + sd * 1.5, 10.65, -18.5 - 2.7 - 0.02, 1.2, 0.8, -1);
      this._winX(bx + sd * 3.02, 10.65, -18.5, 1.6, 0.8, sd);
    });
    this._hip(bx, 11.25, -18.5, 3.5, 3.2, 2.6, TILE, 0.08);
    this.dCyl(bx, 14.2, -18.5, 0.05, 0.13, 1.6, GOLD, 8);
    this.dSph(bx, 14.9, -18.5, 0.2, GOLD);
    const cres = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.075, 8, 22, Math.PI * 1.7), this._getMat(GOLD));
    cres.position.set(bx, 15.5, -18.5); cres.rotation.z = 2.04; s.scene.add(cres);

    /* ---------- interior lantai 1: karpet shaf putra / putri ---------- */
    const side = (sd, carpet, edge, mats, label, sub) => {
      const cx = bx + sd * 3.15;
      this.dBox(cx, 0.125, bz, 5.5, 0.03, 7.4, carpet);
      this.dBox(cx, 0.14, bz, 5.2, 0.015, 7.1, edge);
      this.dBox(cx, 0.15, bz, 5.0, 0.015, 6.9, carpet);
      let k = 0;
      [-21.6, -20.2, -18.8].forEach(zz => [1.3, 2.55, 3.8, 5.05].forEach(off => {
        this.dBox(bx + sd * off + (sd < 0 ? 0 : 0), 0.17, zz, 0.75, 0.02, 1.2, mats[k++ % mats.length]);
        this.dBox(bx + sd * off, 0.185, zz - 0.25, 0.5, 0.01, 0.3, 0xffffff);
      }));
      this.dSign(bx + sd * 3.8, 3.15, bkz + 0.28, 3.2, 0.5, [{ t: label, size: 30, glow: '#ffe082' }], { bg: sub, border: '#d4af37' });
      /* tempat istirahat */
      const bedX = bx + sd * 5.3, bedZ = -22.6;
      this.dBox(bedX, 0.3, bedZ, 1.1, 0.3, 2.1, 0x6b4423);
      this.dBox(bedX, 0.5, bedZ, 1.0, 0.16, 2.0, 0xf3ead6);
      this.dBox(bedX, 0.64, bedZ - 0.75, 0.8, 0.14, 0.4, 0xffffff);
      this.dBox(bedX, 0.62, bedZ + 0.35, 0.96, 0.1, 1.15, sd < 0 ? 0x2e7d6b : 0xc2185b);
      s.beds.push({ x: bedX, z: bedZ, rotY: 0, label: 'Istirahat di Mushola (' + (sd < 0 ? 'Putra' : 'Putri') + ')' });
      /* halaqah tahfiz */
      const hx = bx + sd * 3.4, hz = -16.8;
      this.dBox(hx, 0.4, hz, 0.95, 0.07, 0.65, TEAK);
      [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].forEach(([a, b]) => this.dBox(hx + a, 0.2, hz + b, 0.06, 0.35, 0.06, DTEAK));
      this.dBox(hx, 0.46, hz, 0.34, 0.06, 0.24, 0x0b6b50);
      this.dBox(hx, 0.5, hz, 0.28, 0.02, 0.18, 0xfff6d6);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566 + 0.3;
        this.dCyl(hx + Math.cos(a) * 1.15, 0.2, hz + Math.sin(a) * 1.0, 0.32, 0.32, 0.14, [0xe0b13a, 0x2e7d6b, 0xc2185b, 0x5c6bc0, 0xef6c00][i], 12);
      }
    };
    side(-1, 0x14684b, 0x1f8a63, [0xf3e9c6, 0xe2c46b, 0xcfe7d6], 'SHAF PUTRA', ['#0b6b50', '#064e3b']);
    side(1, 0x7b2d4e, 0xa03d68, [0xf8dce6, 0xf3e9c6, 0xe6c3d2], 'SHAF PUTRI', ['#9d174d', '#831843']);
    /* sekat (hijab) putra-putri */
    this.dBox(bx, 1.0, -19.6, 0.12, 2.0, 5.0, TEAK);
    for (let i = 0; i < 9; i++) this.dBox(bx, 1.2, -22.0 + i * 0.6, 0.14, 1.2, 0.05, DTEAK);
    this.dBox(bx, 2.03, -19.6, 0.2, 0.1, 5.1, GOLD);
    push(bx, -19.6, 0.4, 2.8);
    /* mihrab + mimbar */
    this.dBox(bx, 1.9, bkz + 0.27, 2.8, 3.5, 0.1, GOLD);
    this.dBox(bx, 1.85, bkz + 0.33, 2.3, 3.1, 0.08, GREEN);
    this.dBox(bx, 3.35, bkz + 0.38, 1.6, 0.35, 0.06, GOLD);
    this.dSign(bx, 2.6, bkz + 0.4, 1.7, 0.7, [{ t: 'الله', size: 90, color: '#ffe9a8', glow: '#ffd700' }], { bg: ['#064e3b', '#0b6b50'], border: '#d4af37', round: 14 });
    this.dSign(bx - 2.1, 2.5, bkz + 0.28, 1.3, 0.6, [{ t: 'محمد', size: 80, color: '#ffe9a8' }], { bg: ['#064e3b', '#0b6b50'], border: '#d4af37', round: 14 });
    this.dSign(bx + 2.1 + 0.9, 2.5, bkz + 0.28, 1.3, 0.6, [{ t: 'اقرأ', size: 80, color: '#ffe9a8' }], { bg: ['#064e3b', '#0b6b50'], border: '#d4af37', round: 14 });
    this.dBox(bx + 2.8 + 0.1, 0.3, -23.0, 1.0, 0.6, 1.1, TEAK);
    this.dBox(bx + 2.8 + 0.1, 0.55, -23.65, 1.0, 1.1, 0.6, TEAK);
    this.dBox(bx + 2.9, 1.5, -23.95, 1.2, 2.2, 0.12, DTEAK);
    this.dBox(bx + 2.9, 2.65, -23.95, 1.3, 0.12, 0.16, GOLD);
    push(bx + 2.9, -23.3, 0.85, 1.0);
    /* rak mushaf / kitab tahfiz */
    [[bx - 3.9, 2.0], [bx + 4.5, 1.6]].forEach(([rx, rw]) => {
      this.dBox(rx, 1.1, bkz + 0.55, rw, 2.2, 0.5, TEAK);
      [0.5, 1.1, 1.7].forEach((yy, ri) => {
        this.dBox(rx, yy, bkz + 0.55, rw - 0.1, 0.05, 0.52, 0xc9a37a);
        for (let k = 0; k < Math.floor(rw / 0.32); k++) this.dBox(rx - rw / 2 + 0.28 + k * 0.3, yy + 0.2, bkz + 0.56, 0.22, 0.32, 0.3, [0x0b6b50, 0xd4af37, 0x1e88e5, 0xb71c1c, 0x6a1b9a][(k + ri) % 5]);
      });
      push(rx, bkz + 0.6, rw / 2 + 0.3, 0.55);
    });
    /* tangga ke lantai 2 */
    for (let i = 0; i < 9; i++) {
      const h = (i + 1) * 0.42;
      this.dBox(bx + 5.65, h / 2 + 0.1, -16.1 - 0.4 * i, 1.1, h, 0.4, 0x8b5a2b);
    }
    this.dBox(bx + 5.65, 1.8, -19.9, 1.1, 3.6, 0.1, 0xc9a37a);
    push(bx + 5.65, -17.8, 0.85, 2.1);
    /* kaligrafi & lampu gantung */
    this.dSign(bx - bw / 2 + 0.28, 2.6, bz + 1.2, 2.2, 0.9, [{ t: 'بسم الله الرحمن الرحيم', size: 38, color: '#ffe9a8' }], { bg: ['#064e3b', '#0b6b50'], border: '#d4af37', rotY: Math.PI / 2 });
    this.dSign(bx + bw / 2 - 0.28, 2.6, bz + 1.2, 2.2, 0.9, [{ t: 'ربنا آتنا في الدنيا حسنة', size: 36, color: '#ffe9a8' }], { bg: ['#064e3b', '#0b6b50'], border: '#d4af37', rotY: -Math.PI / 2 });
    [[-3.2, -2.3], [3.2, -2.3], [-3.2, 2.3], [3.2, 2.3]].forEach(([dx, dz]) => {
      this.dCyl(bx + dx, 3.55, bz + dz, 0.02, 0.02, 0.5, 0x37474f, 4);
      this.dSph(bx + dx, 3.2, bz + dz, 0.26, 0xfff3b0, true);
      this.dCyl(bx + dx, 3.42, bz + dz, 0.08, 0.3, 0.22, GOLD, 10);
    });
    this.addInteriorLight(bx - 3.2, 3.0, bz, 1.0, 0xffe6b0);
    this.addInteriorLight(bx + 3.2, 3.0, bz, 1.0, 0xffe6b0);
    /* rak sandal di teras */
    this.dBox(bx - 4.8, 0.3, -14.6, 1.8, 0.5, 0.5, 0x8b5a2b);
    this.dBox(bx - 4.8, 0.3, -14.34, 1.7, 0.03, 0.02, 0x4a2c14);
    for (let i = 0; i < 4; i++) this.dBox(bx - 5.4 + i * 0.4, 0.58, -14.6, 0.22, 0.05, 0.12, [0x1565c0, 0xef6c00, 0x2e7d32, 0x6a1b9a][i]);
    push(bx - 4.8, -14.6, 1.2, 0.5);
    /* kran wudhu kecil di samping teras */
    this.dBox(bx + 8.3, 0.35, -14.0, 0.5, 0.7, 3.0, 0xcfd8dc);
    for (let i = 0; i < 4; i++) { this.dCyl(bx + 8.0, 0.8, -15.1 + i * 0.75, 0.04, 0.04, 0.16, 0x90a4ae, 6); this.dBox(bx + 8.3, 0.74, -15.1 + i * 0.75, 0.55, 0.04, 0.45, 0x78909c); }
    push(bx + 8.3, -14.0, 0.6, 1.8);

    /* ---------- PAGAR PUTIH ---------- */
    const fenceRun = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(2, Math.round(len / 0.42));
      const horiz = Math.abs(z2 - z1) < 0.01, dx = (x2 - x1) / n, dz = (z2 - z1) / n;
      for (let i = 0; i <= n; i++) {
        const px = x1 + dx * i, pz = z1 + dz * i, big = i % 7 === 0;
        if (big) { this.dBox(px, 0.85, pz, 0.2, 1.7, 0.2, WHITE); this.dBox(px, 1.78, pz, 0.28, 0.1, 0.28, GOLD); this.dSph(px, 1.95, pz, 0.1, GOLD); }
        else { this.dBox(px, 0.62, pz, 0.07, 1.24, 0.07, WHITE); this.dBox(px, 1.28, pz, 0.09, 0.09, 0.09, WHITE, Math.PI / 4, 0, Math.PI / 4); }
      }
      if (horiz) { this.dBox((x1 + x2) / 2, 0.35, z1, len, 0.09, 0.09, WHITE); this.dBox((x1 + x2) / 2, 1.0, z1, len, 0.09, 0.09, WHITE); this.addCollisionRun(x1, z1, x2, z2); }
      else { this.dBox(x1, 0.35, (z1 + z2) / 2, 0.09, 0.09, len, WHITE); this.dBox(x1, 1.0, (z1 + z2) / 2, 0.09, 0.09, len, WHITE); this.addCollisionRun(x1, z1, x2, z2); }
    };
    fenceRun(FX0, FZ1, GX - GW / 2, FZ1);
    fenceRun(GX + GW / 2, FZ1, FX1, FZ1);
    fenceRun(FX0, FZ0, FX1, FZ0);
    fenceRun(FX0, FZ0, FX0, FZ1);
    fenceRun(FX1, FZ0, FX1, FZ1);
    /* gerbang */
    [-1, 1].forEach(sd => {
      const px = GX + sd * (GW / 2 + 0.2);
      this.dBox(px, 1.9, FZ1, 0.5, 3.8, 0.5, WHITE);
      this.dBox(px, 3.85, FZ1, 0.66, 0.14, 0.66, GOLD);
      this.dBox(px, 0.15, FZ1, 0.7, 0.3, 0.7, 0xe4e0d2);
      this.dSph(px, 4.15, FZ1, 0.22, 0xfff2b0, true);
      this.dBox(px - sd * (GW / 2 - 0.1), 0.85, FZ1 - 0.75, 0.06, 1.5, 1.5, WHITE);
      push(px, FZ1, 0.5, 0.5);
    });
    this.dBox(GX, 3.4, FZ1, GW + 0.9, 0.18, 0.2, WHITE);
    this.dBox(GX, 3.55, FZ1, GW + 0.9, 0.08, 0.24, GOLD);
    this.dSign(GX, 2.98, FZ1, 3.0, 0.62, [{ t: 'MUSHOLA AL-IKHLAS', size: 38, glow: '#ffe082' }], { bg: ['#0b6b50', '#064e3b'], border: '#d4af37' });
    /* lampu taman + semak + pohon di halaman */
    [[63, -9.7], [75, -9.7], [62.6, -21], [74, -23.5]].forEach(([x, z]) => {
      this.dCyl(x, 1.3, z, 0.06, 0.08, 2.6, 0x37474f, 8);
      this.dSph(x, 2.7, z, 0.22, 0xfff2b0, true);
    });
    [[59.8, -9.5], [76.6, -9.5], [60.0, -17], [60, -23.5], [77, -17], [77, -23.5]].forEach(([x, z]) => this.dBush(x, z, 1));
    this._tree(60.2, -24.4, 0.9); this._tree(76.4, -24.6, 0.9);
    this._flowers(GX - 3.2, -9.3, 5, 0.9); this._flowers(GX + 3.2, -9.3, 5, 0.9);

    this._buildBedug(63.6, -11.4);
  },
  addCollisionRun(x1, z1, x2, z2) {
    const horiz = Math.abs(z2 - z1) < 0.01;
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (horiz) this.state.collidables.push({ position: { x: (x1 + x2) / 2, z: z1 }, w: len / 2 + 0.1, d: 0.25 });
    else this.state.collidables.push({ position: { x: x1, z: (z1 + z2) / 2 }, w: 0.25, d: len / 2 + 0.1 });
  },
  _buildBedug(px, pz) {
    const s = this.state, WOOD = 0xa97c50, POST = 0x6b4423, TILE = 0xb4532a, GOLD = 0xd4af37;
    /* pendopo kecil */
    this.dBox(px, 0.09, pz, 4.6, 0.18, 3.8, WOOD);
    for (let i = -4; i <= 4; i++) this.dBox(px + i * 0.5, 0.19, pz, 0.04, 0.02, 3.8, 0x8d6a42);
    [[-2.1, -1.7], [2.1, -1.7], [-2.1, 1.7], [2.1, 1.7]].forEach(([dx, dz]) => {
      this.dCyl(px + dx, 1.7, pz + dz, 0.12, 0.14, 3.3, POST, 8);
      this.dBox(px + dx, 0.2, pz + dz, 0.4, 0.2, 0.4, 0x4a2c14);
      s.collidables.push({ position: { x: px + dx, z: pz + dz }, w: 0.3, d: 0.3 });
    });
    this.dBox(px, 3.3, pz - 1.7, 4.5, 0.2, 0.2, POST);
    this.dBox(px, 3.3, pz + 1.7, 4.5, 0.2, 0.2, POST);
    this.dBox(px - 2.1, 3.3, pz, 0.2, 0.2, 3.4, POST);
    this.dBox(px + 2.1, 3.3, pz, 0.2, 0.2, 3.4, POST);
    this._hip(px, 3.4, pz, 3.2, 2.8, 1.5, TILE, 0.12);
    this.dBox(px, 3.4, pz, 5.8, 0.12, 5.2, 0x8a3f1f);
    this.dSph(px, 5.0, pz, 0.16, GOLD);
    this.dSign(px, 2.8, pz + 1.78, 2.6, 0.55, [{ t: '🥁 BEDUG MUSHOLA', size: 36, glow: '#ffe082' }], { bg: ['#6b4423', '#4a2c14'], border: '#d4af37' });
    this.dSign(px, 2.8, pz - 1.78, 2.6, 0.55, [{ t: '🥁 BEDUG MUSHOLA', size: 36, glow: '#ffe082' }], { bg: ['#6b4423', '#4a2c14'], border: '#d4af37' });
    /* dudukan bedug */
    [-0.62, 0.62].forEach(dx => this.dBox(px + dx, 0.42, pz, 0.34, 0.5, 1.1, 0x4e2c14));
    this.dBox(px, 0.22, pz, 1.9, 0.08, 1.5, 0x4e2c14);
    s.collidables.push({ position: { x: px, z: pz }, w: 1.35, d: 1.05 });
    /* tiang pemukul */
    this.dBox(px, 0.9, pz - 1.55, 0.2, 1.4, 0.2, 0x4a2c14);
    /* badan bedug (grup, supaya bisa beranimasi & tidak digabung) */
    const drum = new THREE.Group();
    drum.position.set(px, 1.32, pz);
    const mkCyl = (rt, rb, h, c, x, basic) => {
      const geo = this._cgeo('bdg_' + rt + '_' + rb + '_' + h, () => { const g = new THREE.CylinderGeometry(rt, rb, h, 20); g.rotateZ(Math.PI / 2); return g; });
      const m = new THREE.Mesh(geo, basic ? this._getBasic(c) : this._getMat(c));
      m.position.x = x; m.castShadow = true; drum.add(m); return m;
    };
    mkCyl(0.8, 0.8, 1.2, 0x6d3f1f, 0);
    mkCyl(0.74, 0.8, 0.5, 0x7b4a26, -0.85);
    mkCyl(0.8, 0.74, 0.5, 0x7b4a26, 0.85);
    [-0.45, 0.45].forEach(x => mkCyl(0.82, 0.82, 0.1, 0xb71c1c, x));
    [-0.62, 0.62].forEach(x => mkCyl(0.81, 0.81, 0.05, GOLD, x));
    [-1.12, 1.12].forEach(x => { mkCyl(0.74, 0.74, 0.07, 0xe6d3a3, x); mkCyl(0.2, 0.2, 0.09, 0xcdb88a, x * 1.003); });
    [-1.09, 1.09].forEach(x => {
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * 6.283, m = new THREE.Mesh(this._cgeo('bdg_tack', () => new THREE.SphereGeometry(0.045, 6, 5)), this._getMat(GOLD));
        m.position.set(x, Math.cos(a) * 0.72, Math.sin(a) * 0.72); drum.add(m);
      }
    });
    s.scene.add(drum);
    /* pemukul */
    const beater = new THREE.Group();
    beater.position.set(px, 1.65, pz - 1.55);
    const stick = new THREE.Mesh(this._getBoxGeo(0.08, 0.08, 1.6), this._getMat(0x8b5a2b));
    stick.position.z = 0.8; beater.add(stick);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), this._getMat(0xb71c1c));
    head.position.z = 1.58; beater.add(head);
    beater.rotation.x = -1.0;
    s.scene.add(beater);
    s.bedugs = s.bedugs || [];
    s.bedugs.push({ x: px, z: pz, drum: drum, beater: beater, hitT: -1 });
  },
  buildToilets() {
    const tx1=-20, tz=20;
    this.addBox(tx1, 2, tz, 4, 4, 4, 0xd8d8d8);
    this.state.collidables.push({position:{x:tx1,z:tz}, w:2.2, d:2.2});
  },
  buildGarden() {
    [[-15,15],[-15,5],[-20,20],[-30,-15]].forEach(([x,z])=>{
      this.addBox(x, 2, z, 0.4, 4, 0.4, 0x5c3a1e);
      const l = new THREE.Mesh(new THREE.SphereGeometry(1.8,6,4), this._getMat(0x2e7d32));
      l.position.set(x, 4.5, z);
      this.state.scene.add(l);
      this.state.collidables.push({position:{x,z}, w:0.4, d:0.4});
    });
  },
  buildWoodHouses() {
    this.buildWoodHouse(-48, 30, 1);
    this.buildWoodHouse(-40, -2, 2);
    this.buildWoodHouse(-70, 30, 3);
    this.buildWoodHouse(-62, -2, 4);
  },
  buildWoodHouse(cx, cz, houseId) {
    const s = this.state;
    const bw = 16, bd = 16, bh = 5;
    const girls = houseId >= 3;
    const CREAM = girls ? 0xf9e9ec : 0xf1e6cc, TEAK = 0x6b4423, DTEAK = 0x4a2c14, TILE = 0xb4532a, TILE2 = 0x9a4524, GOLD = 0xd4af37, GREEN = girls ? 0xbe185d : 0x0f766e;
    const SIGN_BG = girls ? ['#9d174d','#831843'] : ['#0f766e','#064e3b'];
    // lantai papan jati
    this.addBox(cx, 0.05, cz, bw, 0.1, bd, 0xc9a272);
    for (let i = 0; i < 8; i++) this.dBox(cx - 7 + i * 2, 0.108, cz, 0.05, 0.01, bd - 0.4, 0xa9814f);
    // dinding krem (tabrakan sama seperti semula)
    this.addWall(cx - bw/2, bh/2, cz, 0.6, bh, bd, CREAM);
    this.addWall(cx, bh/2, cz - bd/2, bw, bh, 0.6, CREAM);
    const doorW = 3.0;
    const fw = (bw - doorW) / 2;
    this.addWall(cx - doorW/2 - fw/2, bh/2, cz + bd/2, fw, bh, 0.6, CREAM);
    this.addWall(cx + doorW/2 + fw/2, bh/2, cz + bd/2, fw, bh, 0.6, CREAM);
    this.addWall(cx + bw/2, bh/2, cz, 0.6, bh, bd, CREAM);
    // atap limasan bertingkat + lentera cahaya (clerestory) + mahkota
    const roof = new THREE.Mesh(new THREE.ConeGeometry(13.2, 2.8, 4), this._getMat(TILE));
    roof.position.set(cx, bh + 1.4, cz); roof.rotation.y = Math.PI/4; roof.castShadow = true;
    s.scene.add(roof);
    this.dBox(cx, 7.5, cz, 5.6, 1.6, 5.6, CREAM);
    [-1, 1].forEach(sd => {
      [-1, 1].forEach(o => {
        this.dGlow(cx + o*1.3, 7.62, cz + sd*2.83, 0.9, 0.75, 0.05, 0xffe9a8);
        this.dGlow(cx + sd*2.83, 7.62, cz + o*1.3, 0.05, 0.75, 0.9, 0xffe9a8);
      });
    });
    this.dBox(cx, 8.35, cz, 5.9, 0.16, 5.9, DTEAK);
    const roof2 = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.4, 4), this._getMat(TILE2));
    roof2.position.set(cx, 9.5, cz); roof2.rotation.y = Math.PI/4; roof2.castShadow = true;
    s.scene.add(roof2);
    this.dCyl(cx, 11.15, cz, 0.05, 0.08, 1.0, GOLD, 8);
    this.dSph(cx, 11.75, cz, 0.2, GOLD);
    const cres = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.065, 6, 16, Math.PI*1.7), this._getMat(GOLD));
    cres.position.set(cx, 12.35, cz); cres.rotation.z = Math.PI*0.65;
    s.scene.add(cres);
    // balok tepi atap
    [[0, 9.2, bw+2.8, 0.3], [0, -9.2, bw+2.8, 0.3]].forEach(([dx, dz, w, d]) => this.dBox(cx + dx, 5.06, cz + dz, w, 0.22, d, DTEAK));
    [[9.2, 0], [-9.2, 0]].forEach(([dx]) => this.dBox(cx + dx, 5.06, cz, 0.3, 0.22, bd+2.8, DTEAK));
    // plafon kayu + balok ekspos
    this.dBox(cx, 5.03, cz, 15.4, 0.1, 15.4, 0xcfae7c);
    [-4.5, 0, 4.5].forEach(o => {
      this.dBox(cx, 4.9, cz + o, 15.4, 0.22, 0.32, DTEAK);
      this.dBox(cx + o, 4.9, cz, 0.32, 0.22, 15.4, DTEAK);
    });
    [-3, 3].forEach(o => this.dGlow(cx + o, 4.96, cz, 1.8, 0.05, 0.6, 0xfff1c9));
    // tiang sudut + papan jati bawah + balok atas (eksterior)
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a, b]) => this.dBox(cx + a*8.15, 2.5, cz + b*8.15, 0.55, 5, 0.55, TEAK));
    const fz = cz + bd/2 + 0.32, bz = cz - bd/2 - 0.32;
    [-1, 1].forEach(sd => this.dBox(cx + sd*(doorW/2 + fw/2), 0.7, fz, fw, 1.4, 0.07, TEAK));
    this.dBox(cx, 0.7, bz, bw, 1.4, 0.07, TEAK);
    this.dBox(cx - bw/2 - 0.32, 0.7, cz, 0.07, 1.4, bd, TEAK);
    this.dBox(cx + bw/2 + 0.32, 0.7, cz, 0.07, 1.4, bd, TEAK);
    this.dBox(cx, 4.72, fz, bw, 0.5, 0.09, TEAK);
    this.dBox(cx, 4.72, bz, bw, 0.5, 0.09, TEAK);
    this.dBox(cx - bw/2 - 0.32, 4.72, cz, 0.09, 0.5, bd, TEAK);
    this.dBox(cx + bw/2 + 0.32, 4.72, cz, 0.09, 0.5, bd, TEAK);
    // jendela krepyak di depan + samping
    [-1, 1].forEach(sd => {
      const wx = cx + sd*(doorW/2 + fw/2);
      this.dWindowZ(wx, 2.8, cz + bd/2 + 0.3, 2.6, 1.9, 0xffe9a8, DTEAK);
      [-1, 1].forEach(o => this.dBox(wx + o*1.75, 2.8, cz + bd/2 + 0.42, 0.55, 2.0, 0.06, TEAK));
      [-3.5, 3.5].forEach(zz => {
        const sx = cx + sd*(bw/2 + 0.33);
        this.dBox(sx, 2.8, cz + zz, 0.08, 2.2, 2.9, DTEAK);
        this.dGlow(sx + sd*0.05, 2.8, cz + zz, 0.05, 1.9, 2.6, 0xffe9a8, 0.9);
        this.dBox(sx + sd*0.07, 2.8, cz + zz, 0.04, 1.9, 0.07, DTEAK);
        this.dBox(sx + sd*0.07, 2.8, cz + zz, 0.04, 0.07, 2.6, DTEAK);
      });
    });
    // kusen + papan kaligrafi di atas pintu
    this.dBox(cx, 4.5, cz + bd/2, doorW, 1.0, 0.6, CREAM);
    this.dBox(cx - doorW/2 - 0.1, 2.05, cz + bd/2 + 0.3, 0.2, 4.1, 0.2, TEAK);
    this.dBox(cx + doorW/2 + 0.1, 2.05, cz + bd/2 + 0.3, 0.2, 4.1, 0.2, TEAK);
    this.dBox(cx, 4.05, cz + bd/2 + 0.3, doorW + 0.4, 0.2, 0.2, TEAK);
    this.dSign(cx, 4.55, cz + bd/2 + 0.34, 2.9, 0.62, [{t:'بسم الله الرحمن الرحيم', size:34, color:'#fde68a', font:'Georgia, serif'}], {bg:SIGN_BG, border:'#d4af37'});
    // teras (serambi) pondok: tiang, kanopi, beduk, rak sandal, kendi
    const pz = cz + bd/2 + 2.1;
    this.dBox(cx, 0.1, pz, 15.2, 0.2, 3.9, 0xd8c9a8);
    this.dBox(cx, 4.35, pz + 0.1, 15.4, 0.22, 3.9, DTEAK);
    this.dBox(cx, 4.55, pz + 0.1, 15.8, 0.14, 4.2, TILE);
    this.dGlow(cx, 4.2, pz + 2.05, 15.4, 0.05, 0.05, 0xffe9a8);
    [-6.7, -3.3, 3.3, 6.7].forEach(px => {
      this.dCyl(px + cx, 2.15, pz + 1.7, 0.2, 0.22, 4.2, CREAM, 12);
      this.dCyl(px + cx, 0.3, pz + 1.7, 0.32, 0.32, 0.4, TEAK, 12);
      this.dCyl(px + cx, 4.1, pz + 1.7, 0.3, 0.3, 0.24, TEAK, 12);
      s.collidables.push({position:{x:cx + px, z:pz + 1.7}, w:0.45, d:0.45});
    });
    [-4.8, 4.8].forEach(lx => {
      this.dCyl(cx + lx, 3.95, pz + 0.6, 0.01, 0.01, 0.5, 0x37474f, 4);
      this.dSph(cx + lx, 3.65, pz + 0.6, 0.22, 0xffd666, true, 1, 1.25, 1);
      this.dCyl(cx + lx, 3.9, pz + 0.6, 0.1, 0.16, 0.1, GOLD, 8);
    });
    // beduk
    this.dBox(cx + 5.2, 0.35, pz + 0.2, 1.1, 0.5, 0.3, DTEAK);
    this.dBox(cx + 5.2, 0.35, pz - 0.35, 1.1, 0.5, 0.3, DTEAK);
    this.dCyl(cx + 5.2, 1.0, pz - 0.08, 0.5, 0.5, 1.3, 0x7b4a22, 16, false, 0, Math.PI/2);
    [-0.66, 0.66].forEach(o => this.dCyl(cx + 5.2 + o, 1.0, pz - 0.08, 0.46, 0.46, 0.05, 0xe8d3a8, 16, false, 0, Math.PI/2));
    [-0.3, 0.3].forEach(o => this.dCyl(cx + 5.2 + o, 1.0, pz - 0.08, 0.51, 0.51, 0.07, GOLD, 16, false, 0, Math.PI/2));
    s.collidables.push({position:{x:cx + 5.2, z:pz - 0.1}, w:0.8, d:0.6});
    // rak sandal
    this.dBox(cx - 5.4, 0.35, pz + 0.3, 2.4, 0.7, 0.7, TEAK);
    this.dBox(cx - 5.4, 0.36, pz + 0.3, 2.3, 0.04, 0.72, DTEAK);
    [0x1e88e5, 0xe53935, 0x43a047, 0xfdd835, 0x8e24aa, 0xfb8c00].forEach((c, i) => this.dBox(cx - 6.3 + i*0.36, 0.76, pz + 0.3, 0.28, 0.06, 0.5, c));
    s.collidables.push({position:{x:cx - 5.4, z:pz + 0.3}, w:1.3, d:0.5});
    // kendi/gentong air wudu
    this.dSph(cx - 3.2, 0.5, pz - 0.4, 0.5, 0xb5651d, false, 1, 1.05, 1);
    this.dCyl(cx - 3.2, 1.05, pz - 0.4, 0.28, 0.4, 0.16, 0x9a4f14, 12);
    s.collidables.push({position:{x:cx - 3.2, z:pz - 0.4}, w:0.55, d:0.55});
    // jalan setapak + tanaman
    this.dBox(cx, 0.04, pz + 4.6, 3.2, 0.08, 5.0, 0xd6cdb4);
    this.dBush(cx - 7.2, pz + 2.6, 1);
    this.dBush(cx + 7.2, pz + 2.6, 1);
    // pintu
    const pivot = new THREE.Group();
    pivot.position.set(cx - doorW/2, 0, cz + bd/2);
    const dr = new THREE.Mesh(this._getBoxGeo(doorW, 4, 0.15), new THREE.MeshLambertMaterial({color:0x4a2c14}));
    dr.position.set(doorW/2, 2, 0);
    pivot.add(dr);
    const panel = new THREE.Mesh(this._getBoxGeo(doorW - 0.6, 3.3, 0.04), this._getMat(0x6b4423));
    panel.position.set(doorW/2, 2, 0.09);
    pivot.add(panel);
    this.dDoorHandle(pivot, doorW);
    pivot.userData = {open:false, doorW, wallX:cx, wallZ:cz + bd/2, dir:1};
    s.scene.add(pivot);
    s.doors.push(pivot);
    s.collidables.push({position:{x:cx, z:cz + bd/2}, w:doorW/2 + 0.3, d:0.4, isDoor:true, doorRef:pivot});
    // lampu lantai (tetap)
    const lampPositions = [[cx - 5, 1.5, cz - 5], [cx + 5, 1.5, cz - 5], [cx - 5, 1.5, cz + 5], [cx + 5, 1.5, cz + 5]];
    lampPositions.forEach(([lx, ly, lz]) => {
      this.addBox(lx, 0.3, lz, 0.15, 0.6, 0.15, 0x5c3a1e);
      this.addBox(lx, 0.7, lz, 0.4, 0.2, 0.4, 0xd4af37);
      const light = new THREE.PointLight(0xffcc66, 1.2, 10, 1.5);
      light.position.set(lx, 1.0, lz);
      light.visible = true;
      s.scene.add(light);
      s.interiorLights.push({light, alwaysOn:true});
    });
    // interior: wainscot jati + garis emas + kaligrafi
    this.dBox(cx - 7.66, 0.9, cz, 0.05, 1.8, 15.4, TEAK);
    this.dBox(cx + 7.66, 0.9, cz, 0.05, 1.8, 15.4, TEAK);
    this.dBox(cx, 0.9, cz - 7.66, 15.4, 1.8, 0.05, TEAK);
    this.dGlow(cx - 7.64, 1.84, cz, 0.04, 0.05, 15.4, GOLD);
    this.dGlow(cx + 7.64, 1.84, cz, 0.04, 0.05, 15.4, GOLD);
    this.dGlow(cx, 1.84, cz - 7.64, 15.4, 0.05, 0.04, GOLD);
    this.dSign(cx, 3.5, cz - 7.62, 5.2, 1.3, [{t:'طلب العلم فريضة', size:62, color:'#fde68a', font:'Georgia, serif'}, {t:'Menuntut ilmu itu wajib', size:24, color:'#a7f3d0'}], {bg:SIGN_BG, border:'#d4af37'});
    this.dSign(cx - 4.2, 3.2, cz - 7.62, 1.6, 0.9, [{t:'الله', size:80, color:'#fde68a', font:'Georgia, serif'}], {bg:['#064e3b','#022c22'], border:'#d4af37'});
    this.dSign(cx + 4.2, 3.2, cz - 7.62, 1.6, 0.9, [{t:'محمد', size:76, color:'#fde68a', font:'Georgia, serif'}], {bg:['#064e3b','#022c22'], border:'#d4af37'});
    // lemari buku (posisi & tabrakan tetap)
    this.addBox(cx - 6, 2.5, cz - 6, 1.5, 5, 1.2, TEAK);
    this.addBox(cx - 6, 5.05, cz - 6, 1.6, 0.15, 1.3, DTEAK);
    const bookColors = [0xc94a2e, 0x1e5a99, 0x1e8449, 0xffd700, 0x6b3a9e, 0xff8fb1, 0x2a8cd6];
    for (let i = 0; i < 5; i++) {
      const bc = bookColors[i % bookColors.length];
      this.addBox(cx - 6.5 + i * 0.28, 2.5 + Math.random() * 0.5, cz - 5.4, 0.2, 1.2, 0.15, bc);
    }
    s.collidables.push({position:{x:cx - 6, z:cz - 6}, w:0.8, d:0.7});
    this.addBox(cx + 6, 2.5, cz - 6, 1.5, 5, 1.2, TEAK);
    for (let i = 0; i < 5; i++) {
      const bc = bookColors[i % bookColors.length];
      this.addBox(cx + 5.5 + i * 0.28, 2.5 + Math.random() * 0.5, cz - 5.4, 0.2, 1.2, 0.15, bc);
    }
    s.collidables.push({position:{x:cx + 6, z:cz - 6}, w:0.8, d:0.7});
    // kasur santri (posisi & label tetap)
    const bedPositions = [[cx - 3, cz - 3], [cx + 3, cz - 3], [cx - 3, cz + 2], [cx + 3, cz + 2], [cx, cz - 0.5]];
    bedPositions.forEach(([bx, bz], idx) => {
      this.addBox(bx, 0.3, bz, 4, 0.4, 4, 0x7a4a24);
      this.dBox(bx, 0.6, bz, 3.7, 0.2, 3.7, 0xf7f1e3);
      this.addBox(bx, 0.65, bz - 1.4, 1.2, 0.25, 0.6, 0xffffff);
      this.addBox(bx, 0.65, bz + 0.5, 3.8, 0.15, 2.8, GREEN);
      this.dBox(bx, 0.735, bz - 0.9, 3.8, 0.02, 0.12, GOLD);
      s.beds.push({x:bx, z:bz, rotY:0, label:'Kasur ' + (idx+1)});
    });
    // meja belajar + mushaf
    this.addBox(cx, 1, cz + 5, 3, 0.15, 2, TEAK);
    this.addBox(cx, 0.5, cz + 5, 0.5, 1, 0.5, DTEAK);
    [[-0.8, 0x0f766e], [0, 0x1e5a99], [0.8, 0x8b1d2c]].forEach(([o, c]) => this.dBox(cx + o, 1.16, cz + 5, 0.5, 0.12, 0.7, c));
    s.collidables.push({position:{x:cx, z:cz + 5}, w:1.5, d:1});
    // papan nama
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 128;
    const c2 = cv.getContext('2d');
    const gr = c2.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, SIGN_BG[0]); gr.addColorStop(1, SIGN_BG[1]);
    c2.fillStyle = gr; c2.fillRect(0, 0, 512, 128);
    c2.strokeStyle = '#d4af37'; c2.lineWidth = 6; c2.strokeRect(3, 3, 506, 122);
    c2.fillStyle = '#fde68a'; c2.textAlign = 'center';
    c2.shadowColor = '#f59e0b'; c2.shadowBlur = 12;
    c2.font = 'bold 42px Arial'; c2.fillText(['', '🏠 RUMAH KITA', '🏠 RUMAH 2', '🏠 RUMAH PUTRI 1', '🏠 RUMAH PUTRI 2'][houseId] || '🏠 RUMAH', 256, 56);
    c2.shadowBlur = 0; c2.fillStyle = '#a7f3d0'; c2.font = 'bold 28px Arial'; c2.fillText(girls ? 'ASRAMA PUTRI (KOBONG)' : 'ASRAMA (KOBONG)', 256, 104);
    const tex = new THREE.CanvasTexture(cv);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:tex, transparent:true, depthTest:false}));
    sp.scale.set(5.2, 1.3, 1);
    sp.position.set(cx, 13.8, cz + bd/2 + 0.5);
    s.scene.add(sp);
  },

  /* ===== TIANG BENDERA MERAH PUTIH (di belakang Kelas 2) ===== */
  buildFlagpole() {
    const s = this.state;
    const x = 0, z = -24;
    this.dBox(x, 0.04, z, 8, 0.08, 7, 0xd9d4c4);
    this.dCyl(x, 0.26, z, 1.6, 1.8, 0.36, 0xe0e0e0, 24);
    this.dCyl(x, 0.55, z, 1.0, 1.2, 0.22, 0xf5f5f5, 24);
    this.dCyl(x, 8.25, z, 0.07, 0.12, 15.4, 0xeceff1, 12);
    this.dSph(x, 16.1, z, 0.28, 0xd4af37);
    this.dCyl(x, 15.6, z, 0.14, 0.14, 0.1, 0xd4af37, 10);
    this.dBox(x, 0.6, z + 2.0, 2.6, 0.8, 0.12, 0x37474f);
    this.dSign(x, 0.62, z + 2.07, 2.4, 0.66, [{t:'MERAH PUTIH', size:44, color:'#ffffff'}], {bg:['#b91c1c','#7f1d1d'], border:'#ffffff'});
    [-3.2, 3.2].forEach(dx => this.dBush(x + dx, z + 1.2, 1));
    s.collidables.push({position:{x, z}, w:0.9, d:0.9});
    // bendera: setengah merah + setengah putih, melambai
    const W = 4.5, H = 1.5;
    const grp = new THREE.Group();
    grp.position.set(x + 0.1, 14.1, z);
    const mk = (color, y) => {
      const geo = new THREE.PlaneGeometry(W, H, 20, 4);
      geo.translate(W/2, 0, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({color, side:THREE.DoubleSide}));
      m.position.y = y;
      geo.userData = {base: Float32Array.from(geo.attributes.position.array)};
      grp.add(m);
      return m;
    };
    const red = mk(0xe8112d, H/2);
    const white = mk(0xffffff, -H/2);
    s.scene.add(grp);
    this._flag = {meshes:[red, white], t:0, acc:0, W};
    this._flagWave(0.1);
    this.buildVolleyCourt();
    try { this.buildHadrohStage(); } catch (e) { console.warn('hadroh build', e); }
  },
  _flagWave(dt) {
    const f = this._flag;
    if (!f) return;
    f.t += dt; f.acc += dt;
    if (f.acc < 0.033) return;
    f.acc = 0;
    f.meshes.forEach(m => {
      const geo = m.geometry, pos = geo.attributes.position, base = geo.userData.base;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i*3], by = base[i*3+1];
        const u = bx / f.W;
        pos.setZ(i, Math.sin(bx*1.5 - f.t*4) * 0.3 * u);
        pos.setY(i, by - Math.sin(bx*1.5 - f.t*4) * 0.04 * u);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    });
  },

  createPlayer() {
    const s = this.state;
    const p = this.createCharacter({
      gender: s.gender, ...this._outfitToOpts(this._safeOutfit(s.outfit)), hat: s.hat, age:s.age||'remaja', acc: s.acc
    });
    p.position.set(0,0,12);
    p.rotation.y = Math.PI;
    s.scene.add(p);
    s.playerObj = p;
    s.player = {obj:p};
  },
  _outfitAllowed(o) {
    const s = this.state;
    if (o === 'seragam_coklat') return !!s.isAdmin;
    if (o === 'seragam_guru') return !!(s.isAdmin || s.vipTeacher);
    return true;
  },
  _safeOutfit(o) {
    if (!this._outfitAllowed(o)) { this.state.outfit = 'seragam'; return 'seragam'; }
    return o;
  },
  outfitColor(name) {
    const m = {
      'seragam':0xffffff,'koko':0xfafafa,'koko_hitam':0x1a1a1a,'baju_hitam':0x111111,
      'seragam_olahraga':0x1e5a99,'jubah_putih':0xffffff,'jubah_hijau':0x1e8449,
      'jubah_biru':0x1e5a99,'jubah_kuning':0xffd700,'jubah_hitam':0x222222,
      'jubah_merah':0xc94a2e,'jubah_ungu':0x6b3a9e,'jubah_pink':0xff8fb1,
      'seragam_coklat':0x7b4a2a,'seragam_guru':0x1a2f5a,
      'kaos_hitam':0x151515,'kaos_putih':0xf8f8f8,'kaos_biru':0x1f6fd1,'kaos_hijau':0x1e9e55
    };
    return m[name] || 0xffffff;
  },
  _SARUNG_COLS: {sarung_hijau:0x1e8449, sarung_biru:0x1e5a99, sarung_hitam:0x222222, sarung_putih:0xffffff, sarung_coklat:0x8b5a2b, sarung_kuning:0xffd700},
  /* kombinasi pria: 'combo:<hex baju>:<hex sarung>' — warna bebas untuk keduanya */
  _parseCombo(str) {
    const m = /^combo:([0-9a-f]{6}):([0-9a-f]{6})$/i.exec(String(str || ''));
    return m ? {top: m[1].toLowerCase(), sarung: m[2].toLowerCase()} : null;
  },
  _hex6(n) { return ('000000' + ((n >>> 0) & 0xffffff).toString(16)).slice(-6); },
  _outfitToOpts(str) {
    str = String(str || 'seragam');
    const cb = this._parseCombo(str);
    if (cb) { const t = parseInt(cb.top, 16); return {outfit: t, isSarung: true, topColor: t, sarungColor: parseInt(cb.sarung, 16)}; }
    if (str.startsWith('kaos_')) return {outfit: this.outfitColor(str), isSarung: false, kaos: true};
    if (str.startsWith('sarung_')) return {outfit: this.outfitColor(str), isSarung: true, sarungColor: this._SARUNG_COLS[str] || 0x1e8449};
    return {outfit: this.outfitColor(str), isSarung: false};
  },
  setCombo(kind, hex, previewOnly) {
    const s = this.state;
    if (s.gender === 'female') return;
    hex = String(hex || '').replace('#', '').toLowerCase();
    if (!/^[0-9a-f]{6}$/.test(hex)) return;
    let cur = this._parseCombo(s.outfit), top, sar;
    if (cur) { top = cur.top; sar = cur.sarung; }
    else {
      const base = this._outfitToOpts(s.outfit);
      top = base.isSarung ? 'ffffff' : this._hex6(base.outfit);
      sar = base.isSarung ? this._hex6(base.sarungColor) : (s.comboSarung || '1e8449');
    }
    if (kind === 'top') top = hex; else sar = hex;
    s.comboTop = top; s.comboSarung = sar;
    s.outfit = 'combo:' + top + ':' + sar;
    if (previewOnly) {
      if (!this._cmbRaf) this._cmbRaf = requestAnimationFrame(() => { this._cmbRaf = 0; this.updatePreview(); });
    } else {
      this.updatePreview();
      this.renderOutfitItems();
      this.state._outfitItemsRendered = true;
    }
  },
  createNPCs() {
    const s = this.state;
    const npcs = [
      {name:'Ustaz Ahmad', role:'guru_quran', x:-10.66, z:-18, gender:'male', hat:'peci_putih', outfit:'koko', rotY:0},
      {name:'Ustazah Fatimah', role:'guru_quran', x:0, z:-18, gender:'female', hat:'kerudung_hijau', outfit:'jubah_hijau', rotY:0},
      {name:'Pak Regi', role:'guru_hafalan', x:10.66, z:-18, gender:'male', hat:'peci_hitam', outfit:'koko', rotY:0},
      {name:'Ustadz Yusuf', role:'imam', x:25, z:-14.5, gender:'male', hat:'sorban', outfit:'combo:ffffff:ffffff', age:'dewasa', rotY:Math.PI},
      {name:'Bilal', role:'pengaji', x:21, z:-8, gender:'male', hat:'peci_putih', outfit:'koko', rotY:Math.PI},
      {name:'Bu Aisyah', role:'wali_kelas', x:-25, z:-9, gender:'female', hat:'kerudung_biru', outfit:'jubah_biru', rotY:0},
      {name:'Pak Sendy Maulana', role:'kepala', x:71.2, z:-39.9, gender:'male', hat:'peci_hitam', outfit:'seragam_coklat', age:'tua_putih', rotY:0},
      {name:'Pak Rahmat', role:'kantin', x:62, z:2, gender:'male', hat:'peci_hitam', outfit:'jubah_hijau', rotY:Math.PI},
      {name:'Bu Salma', role:'perpustakaan', x:-25, z:-22, gender:'female', hat:'kerudung_ungu', outfit:'jubah_biru', rotY:0},
      {name:'Bu Nurul', role:'wali_kelas', kelas:4, x:-10.66, y:5.6, z:-17.0, gender:'female', hat:'kerudung_hijau', outfit:'jubah_hijau', rotY:0},
      {name:'Pak Hendra', role:'wali_kelas', kelas:5, x:0, y:5.6, z:-17.0, gender:'male', hat:'peci_hitam', outfit:'koko', rotY:0},
      {name:'Ustazah Aminah', role:'guru_quran', kelas:6, x:10.66, y:5.6, z:-17.0, gender:'female', hat:'kerudung_ungu', outfit:'jubah_biru', rotY:0},
      {name:'Hasan', role:'murid', x:-11, z:-14.5, gender:'male', hat:'peci_hitam', outfit:'seragam', rotY:Math.PI},
      {name:'Husna', role:'murid', x:-1, z:-14.5, gender:'female', hat:'kerudung_biru', outfit:'seragam', rotY:Math.PI},
      {name:'Rizki', role:'murid', x:-5, z:14, gender:'male', hat:'peci_hitam', outfit:'seragam_olahraga', rotY:Math.PI*0.5},
      /* petani di sawah (timur): baju coklat tanah + sarung biru, bercaping */
      {name:'Pak Jalil', role:'petani', x:118, z:-10, gender:'male', hat:'caping', outfit:'combo:9a6a3a:1e5a99', age:'dewasa', rotY:Math.PI*0.75}
    ];
    npcs.forEach(n => {
      const npc = this.createCharacter(Object.assign({
        gender:n.gender, hat:n.hat, age:n.age||'remaja',
        acc:n.role==='murid'?'tas':'none'
      }, this._outfitToOpts(n.outfit)));
      npc.position.set(n.x, n.y || 0, n.z);
      npc.rotation.y = n.rotY;
      s.scene.add(npc);
      s.npcs.push({...n, obj:npc});
    });
  },

  setupControls() {
    const s = this.state;
    window.addEventListener('keydown', e => {
      s.keys[e.key.toLowerCase()] = true;
      if (e.key === 'Shift') this.setRunSound(true);
      if (e.key === 'Escape') this.togglePause();
      if (e.key.toLowerCase() === 'e') this.tryInteract();
      if (e.key.toLowerCase() === 'f') this.toggleNearDoor();
      if (e.key.toLowerCase() === 'l') this.toggleFlashlight();
      if (e.key.toLowerCase() === 'm') this.openMabar();
      if (e.key.toLowerCase() === 'n') this.toggleNotifPanel();
      if (e.key === 'Enter' && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) this.toggleGlobalChat(true);
    });
    window.addEventListener('keyup', e => {
      s.keys[e.key.toLowerCase()] = false;
      if (e.key === 'Shift') this.setRunSound(false);
    });
    window.addEventListener('blur', () => { this.state.running = false; this.setRunSound(false); });

    let md = false, lx=0, ly=0;
    const canvas = document.getElementById('gameCanvas');
    canvas.addEventListener('pointerdown', e => {
      if (e.pointerType==='mouse' && e.button===0) { md=true; lx=e.clientX; ly=e.clientY; }
    });
    canvas.addEventListener('pointermove', e => {
      if (md) { this.rotateCamera(e.clientX-lx, e.clientY-ly); lx=e.clientX; ly=e.clientY; }
    });
    canvas.addEventListener('pointerup', () => md = false);
    canvas.addEventListener('wheel', e => { e.preventDefault(); this.zoomBy(e.deltaY * 0.01); }, {passive:false});
    { const ca0 = document.getElementById('camArea'); if (ca0) ca0.addEventListener('wheel', e => { e.preventDefault(); this.zoomBy(e.deltaY * 0.01); }, {passive:false}); }

    const joy = document.getElementById('joystick');
    const stick = document.getElementById('stick');
    let jid = null;
    const upd = (t) => {
      const r = joy.getBoundingClientRect();
      const dx = (t.clientX-(r.left+r.width/2))/(r.width/2);
      const dy = (t.clientY-(r.top+r.height/2))/(r.height/2);
      const m = Math.hypot(dx,dy);
      const nx = m>1?dx/m:dx, ny = m>1?dy/m:dy;
      stick.style.transform = `translate(${nx*40}px, ${ny*40}px)`;
      s.joystick.x = nx; s.joystick.y = ny;
    };
    joy.addEventListener('touchstart', e => { e.preventDefault(); const t=e.changedTouches[0]; jid=t.identifier; upd(t); }, {passive:false});
    joy.addEventListener('touchmove', e => { e.preventDefault(); if (jid===null) return; for (let i=0;i<e.changedTouches.length;i++) if (e.changedTouches[i].identifier===jid) upd(e.changedTouches[i]); }, {passive:false});
    const end = () => { stick.style.transform=''; s.joystick.x=0; s.joystick.y=0; jid=null; };
    joy.addEventListener('touchend', end, {passive:false});
    joy.addEventListener('touchcancel', end, {passive:false});

    const ca = document.getElementById('camArea');
    let cid = null, clx=0, cly=0;
    ca.addEventListener('touchstart', e => { const t=e.changedTouches[0]; cid=t.identifier; clx=t.clientX; cly=t.clientY; }, {passive:true});
    ca.addEventListener('touchmove', e => {
      for (let i=0;i<e.changedTouches.length;i++) {
        const t = e.changedTouches[i];
        if (t.identifier===cid) { this.rotateCamera(t.clientX-clx, t.clientY-cly); clx=t.clientX; cly=t.clientY; }
      }
    }, {passive:true});
    ca.addEventListener('touchend', () => cid = null, {passive:true});
    let pinchD = 0;
    const pdist = e => Math.hypot(e.targetTouches[0].clientX - e.targetTouches[1].clientX, e.targetTouches[0].clientY - e.targetTouches[1].clientY);
    ca.addEventListener('touchstart', e => { if (e.targetTouches.length === 2) pinchD = pdist(e); }, {passive:true});
    ca.addEventListener('touchmove', e => { if (e.targetTouches.length === 2 && pinchD) { const d = pdist(e); this.zoomBy((pinchD - d) * 0.03); pinchD = d; } }, {passive:true});
    ca.addEventListener('touchend', e => { if (e.targetTouches.length < 2) pinchD = 0; }, {passive:true});

    const br = document.getElementById('btnRun');
    const beginRun = e => {
      if (e.cancelable) e.preventDefault();
      s.running = true;
      this.setRunSound(true);
      try { if (br.setPointerCapture && e.pointerId !== undefined) br.setPointerCapture(e.pointerId); } catch (_) {}
    };
    const endRun = e => {
      if (e && e.cancelable) e.preventDefault();
      s.running = false;
      this.setRunSound(false);
    };
    br.addEventListener('pointerdown', beginRun, {passive:false});
    br.addEventListener('pointerup', endRun, {passive:false});
    br.addEventListener('pointercancel', endRun, {passive:false});
    br.addEventListener('lostpointercapture', endRun);
    br.addEventListener('contextmenu', e => e.preventDefault());

    const bi = document.getElementById('btnInteract');
    let lastInteract = 0;
    const fireInteract = e => {
      if (e && e.cancelable) e.preventDefault();
      const now = performance.now();
      if (now - lastInteract < 300) return;
      lastInteract = now;
      this.tryInteract();
    };
    bi.addEventListener('pointerdown', fireInteract, {passive:false});
    bi.addEventListener('click', fireInteract);
    // pemanasan audio dialog pada sentuhan pertama agar dialog pertama tidak tersendat
    const warmAudio = () => {
      document.removeEventListener('pointerdown', warmAudio, true);
      const v = document.getElementById('dialogVoiceAudio');
      if (!v) return;
      try {
        v.muted = true;
        const pr = v.play();
        const done = () => { try { v.pause(); v.currentTime = 0; } catch (_) {} v.muted = false; };
        if (pr && pr.then) pr.then(done).catch(() => { v.muted = false; }); else done();
      } catch (_) { v.muted = false; }
    };
    document.addEventListener('pointerdown', warmAudio, true);
    document.getElementById('btnFlashlight').addEventListener('click', () => this.toggleFlashlight());
    window.addEventListener('resize', () => this.onResize());
  },

  setZoom(d) {
    const s = this.state;
    s.camDist = Math.max(2.5, Math.min(20, d));
    const sl = document.getElementById('camZoom'); if (sl) sl.value = s.camDist;
    const zv = document.getElementById('zoomVal'); if (zv) zv.textContent = s.camDist.toFixed(1);
    if (this.saveLocal) this.saveLocal();
  },
  zoomBy(dl) { this.setZoom((this.state.camDist || 7) + dl); },
  rotateCamera(dx, dy) {
    this.state.camYaw -= dx*0.003*this.state.camSens;
    this.state.camPitch += dy*0.003*this.state.camSens;
    this.state.camPitch = Math.max(-1.2, Math.min(1.2, this.state.camPitch));
  },
  onResize() {
    const s = this.state;
    if (!s.camera) return;
    s.camera.aspect = innerWidth/innerHeight;
    s.camera.updateProjectionMatrix();
    s.renderer.setSize(innerWidth, innerHeight);
  },

  animate() {
    if (!this.state.renderer) return;
    requestAnimationFrame(() => this.animate());
    const s = this.state;
    const dt = Math.min(s.clock.getDelta(), 0.05);
    if (s.paused || s.sleeping || s.bookOpen) {
      this._wxPauseAudio();
      if (s.playerObj) s.renderer.render(s.scene, s.camera);
      return;
    }
    if (document.hidden) return;
    this.updateGameTime(dt);
    this.updateClouds(dt);
    this._updateWeather(dt);
    this._updateBilal(dt);
    this.updateGlobalChat(dt);
    if (!s.introActive) {
      this.updatePlayer(dt);
      this.updateFlashlight();
      this.updateCamera(dt);
      this._updateSunShadow();
    }
    s._detectAcc = (s._detectAcc || 0) + dt;
    if (s._detectAcc > 0.1) {
      s._detectAcc = 0;
      this.detectInteraction();
    }
    this._updateRemotePlayers(dt);
    this.updateDoorAnimations();
    this.updateVolley(dt);
    try { this.updateHadroh(dt); } catch (e) { if (!this._hdErr) { this._hdErr = 1; console.warn('hadroh', e); } }
    this._emoteTick(dt);
    this._updateLightPool(dt);
    this.updateChatBubbles();
    if (s.previewActive) this.renderPreview();
    if (s.playerObj) s.renderer.render(s.scene, s.camera);
  },

  /* tinggi permukaan jalan di (x,z): tanah / tangga / lantai 2. Ambil permukaan tertinggi yang masih terjangkau (maks naik 0.75) */
  _floorYAt(x, z, curY) {
    const fl = this.state.floors; let best = 0;
    if (!fl) return best;
    for (let i = 0; i < fl.length; i++) {
      const f = fl[i];
      if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue;
      let y = f.y;
      if (f.ramp) { const r = f.ramp; const t = Math.max(0, Math.min(1, (r.za - z) / (r.za - r.zb))); y = Math.min(r.y1, r.y0 + (r.y1 - r.y0) * t); }
      if (y <= curY + 0.75 && y > best) best = y;
    }
    return best;
  },
  _floorStep(p, dt) {
    const fl = this.state.floors;
    if (!fl || !fl.length) return;
    const target = this._floorYAt(p.position.x, p.position.z, p.position.y);
    const diff = target - p.position.y;
    if (Math.abs(diff) < 0.01) p.position.y = target;
    else p.position.y += diff * Math.min(1, dt * 16);
  },
  checkCollision(nx, nz, radius, py) {
    const s = this.state;
    const r = radius || 0.4;
    const up = (py || 0) > 2.7;
    for (const c of s.collidables) {
      if (c.lv === 'u') { if (!up) continue; } else if (c.lv !== 'a') { if (up) continue; }
      if (c.isDoor && c.doorRef && c.doorRef.userData.open) continue;
      const cx = c.position.x, cz = c.position.z;
      const w = c.w || 0.5, d = c.d || 0.5;
      const closestX = Math.max(cx-w, Math.min(nx, cx+w));
      const closestZ = Math.max(cz-d, Math.min(nz, cz+d));
      const dx = nx - closestX, dz = nz - closestZ;
      if (dx*dx + dz*dz < r*r) return true;
    }
    return false;
  },

  setRunSound(shouldPlay) {
    const audio = document.getElementById('runSoundAudio');
    if (!audio) return;
    if (shouldPlay) {
      if (!audio.paused) return;
      try {
        audio.loop = true;
        const promise = audio.play();
        if (promise && promise.catch) promise.catch(() => {});
      } catch (_) {}
    } else {
      audio.pause();
      try { audio.currentTime = 0; } catch (_) {}
    }
  },

  updatePlayer(dt) {
    const s = this.state;
    if (!s.playerObj || s.sitting || s.introActive) return;
    const p = s.playerObj;
    if (!p.userData._em) this._floorStep(p, dt);
    let ix = 0, iz = 0;
    if (s.keys['w'] || s.keys['arrowup']) iz -= 1;
    if (s.keys['s'] || s.keys['arrowdown']) iz += 1;
    if (s.keys['a'] || s.keys['arrowleft']) ix -= 1;
    if (s.keys['d'] || s.keys['arrowright']) ix += 1;
    if (Math.abs(s.joystick.x) > 0.15 || Math.abs(s.joystick.y) > 0.15) { ix += s.joystick.x; iz += s.joystick.y; }
    const m = Math.hypot(ix, iz);
    if (m < 0.1) {
      if (p.userData.legL) {
        const dk = Math.exp(-dt * 9.75);
        p.userData.legL.rotation.x *= dk;
        p.userData.legR.rotation.x *= dk;
        p.userData.armL.rotation.x *= dk;
        p.userData.armR.rotation.x *= dk;
      }
      return;
    }
    if (p.userData._em) this._emoteEnd(p);
    ix /= m; iz /= m;
    const c = Math.cos(s.camYaw), sn = Math.sin(s.camYaw);
    const dx = ix*c + iz*sn;
    const dz = -ix*sn + iz*c;
    p.rotation.y = Math.atan2(dx, dz);
    const sp = (s.running ? 6.5 : 3.2) * dt;
    const nx = p.position.x + dx*sp;
    const nz = p.position.z + dz*sp;
    if (!this.checkCollision(nx, p.position.z, 0.4, p.position.y)) p.position.x = nx;
    if (!this.checkCollision(p.position.x, nz, 0.4, p.position.y)) p.position.z = nz;
    s.walkPhase = (s.walkPhase || 0) + (s.running ? 21 : 13.2) * dt;
    this.animateWalk(p, s.walkPhase, s.running);
  },

  _updateSunShadow() {
    const s = this.state;
    if (!s.sun || !s._sunOff) return;
    this._gfxTick();
    const Q = (s._gfxCfg && s._gfxCfg.shadowQ) || {low:512, med:1024, high:2048}[s.quality] || 1024;
    if (s._shQ !== Q) {
      s._shQ = Q;
      s.sun.shadow.mapSize.set(Q, Q);
      if (s.sun.shadow.map) { s.sun.shadow.map.dispose(); s.sun.shadow.map = null; }
    }
    const pp = s.playerObj ? s.playerObj.position : {x:0, z:0};
    const tx = Math.round(pp.x / 2) * 2, tz = Math.round(pp.z / 2) * 2;
    s.sun.target.position.set(tx, 0, tz);
    s.sun.target.updateMatrixWorld();
    s.sun.position.set(tx + s._sunOff.x, s._sunOff.y, tz + s._sunOff.z);
  },
  updateCamera(dt) {
    const s = this.state;
    if (!s.playerObj) return;
    const p = s.playerObj.position;
    const isF = s.camMode === 'first';
    const ch = this._chEl || (this._chEl = document.getElementById('crosshair'));
    if (ch) {
      const on = isF && !s.dialogActive && !s.introActive && !s.sleeping && !s.paused;
      if (on !== this._chOn) { this._chOn = on; ch.classList.toggle('show', on); }
      const hot = on && !!(s.nearNPC || s.nearPlayer || s.nearBed);
      if (hot !== this._chHot) { this._chHot = hot; ch.classList.toggle('hot', hot); }
    }
    const pud = s.playerObj.userData;
    if (pud.faceGroup) pud.faceGroup.visible = true;
    // kamera pertama: sembunyikan seluruh bagian kepala (rambut, kerudung, topi, telinga, leher) agar pandangan bersih
    if (pud.headParts && pud._fpHide !== isF) {
      pud.headParts.forEach(m => { m.visible = true; });
      pud._fpHide = isF;
      if (pud.faceGroup) pud.faceGroup.visible = true;
    }
    const wantFov = isF ? 78 : 65;
    if (Math.abs(s.camera.fov - wantFov) > 0.05) { s.camera.fov += (wantFov - s.camera.fov) * 0.25; s.camera.updateProjectionMatrix(); }
    if (isF) {
      const fx = -Math.sin(s.camYaw), fz = -Math.cos(s.camYaw);
      const eye = p.y + 2.66;
      const lx = p.x + fx*Math.cos(s.camPitch)*5;
      const ly = eye - Math.sin(s.camPitch)*5;
      const lz = p.z + fz*Math.cos(s.camPitch)*5;
      s.camera.position.set(p.x + fx*0.47, eye, p.z + fz*0.47);
      s.camera.lookAt(lx, ly, lz);
    } else {
      const d = s.camMode==='observer'?(s.camDist+2.5):s.camDist;
      const pt = s.camMode==='observer'?0.6:s.camPitch;
      const ox = Math.sin(s.camYaw)*Math.cos(pt)*d;
      const oz = Math.cos(s.camYaw)*Math.cos(pt)*d;
      const oy = Math.sin(pt)*d;
      const target = this._camT || (this._camT = new THREE.Vector3());
      const desired = this._camD || (this._camD = new THREE.Vector3());
      target.set(p.x, p.y+2.2, p.z);
      desired.set(p.x+ox, p.y+2.4+oy, p.z+oz);
      // Tanah adalah bidang kokoh pada y=0. Jaga kamera third-person agar tidak
      // pernah turun menembus permukaan tanah, termasuk saat pitch diarahkan ke bawah.
      const groundClearance = 0.75 + (p.y > 2 ? p.y : 0);
      if (desired.y < groundClearance) {
        const dy = desired.y - target.y;
        const t = Math.abs(dy) > 0.0001 ? (groundClearance - target.y) / dy : 0;
        if (t >= 0 && t <= 1) {
          desired.x = target.x + (desired.x-target.x)*t;
          desired.z = target.z + (desired.z-target.z)*t;
        }
        desired.y = groundClearance;
      }
      s.camera.position.lerp(desired, 1 - Math.exp(-dt * 15));
      // Lerping juga dibatasi agar posisi sebelumnya tidak tertinggal di bawah tanah.
      if (s.camera.position.y < groundClearance) s.camera.position.y = groundClearance;
      s.camera.lookAt(target);
    }
  },

  detectInteraction() {
    const s = this.state;
    if (s.introActive || !s.playerObj || s.dialogActive) return;
    const p = s.playerObj.position;
    let nearMabarPlayer = null, mbd = 3.5;
    Object.entries(s.mabarPlayers).forEach(([pid, mp]) => {
      const d = Math.hypot(p.x - mp.obj.position.x, p.z - mp.obj.position.z);
      if (d < mbd) { mbd = d; nearMabarPlayer = {pid, name: mp.nickname, obj: mp.obj, isHost: mp._isHost}; }
    });
    s.nearPlayer = nearMabarPlayer;
    let nn = null, md = 3.5;
    s.npcs.forEach(n => {
      const d = Math.hypot(p.x-n.obj.position.x, p.z-n.obj.position.z) + (Math.abs(p.y-n.obj.position.y) > 3 ? 99 : 0);
      if (d < md) { md = d; nn = n; }
    });
    s.nearNPC = nn;
    let nearDoor = null, dd = 2.5;
    s.doors.forEach(dr => {
      const d = Math.hypot(p.x-dr.position.x, p.z-dr.position.z) + (Math.abs(p.y-dr.position.y) > 3 ? 99 : 0);
      if (d < dd) { dd = d; nearDoor = dr; }
    });
    s.nearDoor = nearDoor;
    let nearBed = null, bdd = 2.5;
    s.beds.forEach(bd => {
      const d = Math.hypot(p.x-bd.x, p.z-bd.z);
      if (d < bdd) { bdd = d; nearBed = bd; }
    });
    s.nearBed = nearBed;

    const btnDoor = document.getElementById('btnDoor');
    if (btnDoor) {
      if (nearDoor) btnDoor.classList.add('visible');
      else btnDoor.classList.remove('visible');
    }

    const prompt = document.getElementById('interactPrompt');
    if (nearMabarPlayer) {
      prompt.style.display = 'block';
      prompt.textContent = (nearMabarPlayer.isHost ? '👑 ' : '') + nearMabarPlayer.name;
    } else if (nn) {
      prompt.style.display = 'block';
      prompt.textContent = `💬 ${nn.name}`;
    } else if (nearBed) {
      prompt.style.display = 'block';
      prompt.textContent = `🛏️ ${nearBed.label}`;
    } else {
      prompt.style.display = 'none';
    }
  },

  updateDoorAnimations() {
    const s = this.state;
    s.doors.forEach(dr => {
      const target = dr.userData.open ? -Math.PI/2 : 0;
      dr.rotation.y += (target - dr.rotation.y) * 0.15;
    });
  },

  playDoorAudio() {
    const audio = document.getElementById('doorSoundAudio');
    if (!audio) return;
    try {
      audio.pause();
      audio.currentTime = 0;
      const p = audio.play();
      if (p && p.catch) p.catch(() => {});
    } catch (_) {}
  },

  toggleNearDoor() {
    const s = this.state;
    if (s.nearDoor) {
      s.nearDoor.userData.open = !s.nearDoor.userData.open;
      this.playDoorAudio();
      this.showToast(s.nearDoor.userData.open ? '🚪 Pintu terbuka' : '🚪 Pintu tertutup');
    } else {
      const p = s.playerObj.position;
      let nd = null, dd = 3.5;
      s.doors.forEach(dr => {
        const d = Math.hypot(p.x-dr.position.x, p.z-dr.position.z) + (Math.abs(p.y-dr.position.y) > 3 ? 99 : 0);
        if (d < dd) { dd = d; nd = dr; }
      });
      if (nd) {
        nd.userData.open = !nd.userData.open;
        this.playDoorAudio();
        this.showToast(nd.userData.open ? '🚪 Pintu terbuka' : '🚪 Pintu tertutup');
      } else this.showToast('❌ Tidak ada pintu dekat');
    }
  },

  tryInteract() {
    if (this.state.dialogActive || this.state.introActive || this.state.currentActivity) return;
    if (this.state.nearBed) { this.openSleep(); return; }
    if (this.state.nearPlayer) {
      this.openPlayerDialog(this.state.nearPlayer.pid, this.state.nearPlayer.name);
      return;
    }
    if (this.state.nearNPC) this.openDialog(this.state.nearNPC);
  },


  /* ===== PERFORMA: gabung mesh statis + kolam lampu tetap (anti-lag) ===== */
  _mergeStatic() {
    const s = this.state, scene = s.scene;
    if (!scene || s._merged) return;
    s._merged = true;
    const skip = new Set([s.moon, s.stars, s.playerObj]);
    const buckets = new Map(), list = [];
    scene.children.slice().forEach(o => {
      if (!o.isMesh || skip.has(o) || (o.userData && o.userData.noMerge)) return;
      const g = o.geometry, m = o.material;
      if (!g || !m || Array.isArray(m) || m.transparent || m.map || m.isShaderMaterial || !g.index) return;
      if (!/^(Box|Cylinder|Sphere|Cone|Torus)Geometry$/.test(g.type)) return;
      o.updateMatrix();
      const key = m.uuid + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + Math.floor(o.position.x / 40) + '_' + Math.floor(o.position.z / 40);
      let bk = buckets.get(key);
      if (!bk) { bk = {m, cast:o.castShadow, recv:o.receiveShadow, items:[]}; buckets.set(key, bk); }
      bk.items.push(o); list.push(o);
    });
    const nm = new THREE.Matrix3(), v = new THREE.Vector3();
    buckets.forEach(bk => {
      let nv = 0, ni = 0;
      bk.items.forEach(o => { nv += o.geometry.attributes.position.count; ni += o.geometry.index.count; });
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint32Array(ni);
      let vo = 0, io = 0;
      bk.items.forEach(o => {
        const g = o.geometry, pa = g.attributes.position, na = g.attributes.normal, ix = g.index, M = o.matrix;
        nm.getNormalMatrix(M);
        const flip = M.determinant() < 0;
        for (let i = 0; i < pa.count; i++) {
          v.fromBufferAttribute(pa, i).applyMatrix4(M);
          pos[(vo + i) * 3] = v.x; pos[(vo + i) * 3 + 1] = v.y; pos[(vo + i) * 3 + 2] = v.z;
          v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize();
          nor[(vo + i) * 3] = v.x; nor[(vo + i) * 3 + 1] = v.y; nor[(vo + i) * 3 + 2] = v.z;
        }
        for (let i = 0; i < ix.count; i += 3) {
          const a = ix.getX(i) + vo, b = ix.getX(i + 1) + vo, c = ix.getX(i + 2) + vo;
          idx[io++] = a; idx[io++] = flip ? c : b; idx[io++] = flip ? b : c;
        }
        vo += pa.count;
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geo.setIndex(new THREE.BufferAttribute(idx, 1));
      geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, bk.m);
      mesh.castShadow = bk.cast; mesh.receiveShadow = bk.recv;
      mesh.matrixAutoUpdate = false; mesh.userData.merged = true;
      scene.add(mesh);
    });
    list.forEach(o => scene.remove(o));
  },
  _setupLightPool() {
    const s = this.state;
    if (s._lightPool) return;
    const src = (s.interiorLights || []).filter(l => l.light);
    src.forEach(l => {
      l.pos = l.light.position.clone(); l.col = l.light.color.getHex();
      l.int = l.light.intensity || 1.2; l.dist = l.light.distance || 14;
      l.light.visible = false; if (l.light.parent) l.light.parent.remove(l.light);
    });
    s._lightSrc = src;
    s._lightPool = [0, 1, 2, 3].map(() => {
      const pl = new THREE.PointLight(0xffddaa, 0, 14, 1.5);
      s.scene.add(pl); return pl;
    });
    s._lightAcc = 1;
  },
  _updateLightPool(dt) {
    const s = this.state;
    if (!s._lightPool || !s.playerObj) return;
    s._lightAcc = (s._lightAcc || 0) + dt;
    if (s._lightAcc < 0.3) return;
    s._lightAcc = 0;
    const night = !!s._isNight, p = s.playerObj.position;
    const cand = [];
    s._lightSrc.forEach(l => {
      if (!l.alwaysOn && !night) return;
      const d = Math.hypot(l.pos.x - p.x, l.pos.z - p.z);
      if (d < 32) cand.push({l, d});
    });
    cand.sort((a, b) => a.d - b.d);
    s._lightPool.forEach((pl, i) => {
      const c = cand[i];
      if (c) { pl.position.copy(c.l.pos); pl.color.setHex(c.l.col); pl.intensity = c.l.alwaysOn ? 1.2 : Math.max(1.0, c.l.int); pl.distance = Math.max(c.l.dist, 12); }
      else pl.intensity = 0;
    });
  },

  /* ===== EMOTE (lingkaran 6 aksi) ===== */
  EMOTES: {
    wave:  {dur:2.8, emoji:'👋', label:'Lambai'},
    face:  {dur:2.6, emoji:'😌', label:'Usap Muka'},
    head:  {dur:2.8, emoji:'🤔', label:'Usap Kepala'},
    sit:   {dur:3.6, emoji:'🧘', label:'Duduk'},
    laugh: {dur:3.2, emoji:'😂', label:'Tertawa'},
    clap:  {dur:3.0, emoji:'👏', label:'Tepuk'},
    sit2:  {dur:1e9, emoji:'🪑', label:'Duduk 2', persist:true, noBubble:true},
    lie:   {dur:1e9, emoji:'😴', label:'Tiduran', persist:true},
    chair: {dur:1e9, emoji:'🪑', label:'Kursi', persist:true, noBubble:true, hidden:true}
  },
  _emoteBuildUI() {
    if (document.getElementById('emoteBtn')) return;
    const css = document.createElement('style');
    css.textContent = `
#emoteBtn { position:fixed; left:24px; bottom:166px; width:56px; height:56px; border-radius:50%; z-index:16; display:flex; align-items:center; justify-content:center; font-size:26px; cursor:pointer; touch-action:manipulation; color:#fff; border:2px solid #fde68a; background:radial-gradient(circle at 30% 25%,#fbbf24,#d97706); box-shadow:0 4px 0 rgba(90,50,0,.7),0 8px 16px rgba(0,0,0,.4); }
#emoteBtn:active { transform:translateY(3px); box-shadow:0 1px 0 rgba(90,50,0,.7); }
#emoteWheel { position:fixed; inset:0; z-index:150; display:none; align-items:center; justify-content:center; background:rgba(0,0,0,.35); touch-action:manipulation; }
#emoteWheel.show { display:flex; }
#emoteRing { position:relative; width:340px; height:340px; border-radius:50%; background:radial-gradient(circle,rgba(15,23,42,.92) 0,rgba(15,23,42,.8) 60%,rgba(15,118,110,.55) 100%); border:3px solid rgba(253,230,138,.8); box-shadow:0 0 40px rgba(0,0,0,.6); }
.emoItem { position:absolute; width:76px; height:76px; margin:-38px 0 0 -38px; border-radius:50%; border:2px solid rgba(255,255,255,.5); background:linear-gradient(135deg,#0ea5e9,#1d4ed8); color:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; font-size:30px; line-height:1; cursor:pointer; touch-action:manipulation; box-shadow:0 4px 10px rgba(0,0,0,.45); }
.emoItem span { font-size:9px; font-weight:800; margin-top:3px; letter-spacing:.3px; }
.emoItem:active { transform:scale(.92); background:linear-gradient(135deg,#fbbf24,#f59e0b); }
#emoClose { position:absolute; left:50%; top:50%; width:58px; height:58px; margin:-29px 0 0 -29px; border-radius:50%; border:2px solid rgba(255,255,255,.5); background:rgba(220,38,38,.85); color:#fff; font-size:22px; cursor:pointer; }
@media (max-height:420px) { #emoteBtn { bottom:150px; } #emoteRing { transform:scale(.8); } }`;
    document.head.appendChild(css);
    const btn = document.createElement('div');
    btn.id = 'emoteBtn'; btn.textContent = '😀'; btn.title = 'Emote (G)';
    document.body.appendChild(btn);
    const wheel = document.createElement('div');
    wheel.id = 'emoteWheel';
    wheel.innerHTML = '<div id="emoteRing"></div>';
    document.body.appendChild(wheel);
    const ring = wheel.firstChild;
    const _ek = Object.keys(this.EMOTES).filter(k => !this.EMOTES[k].hidden);
    _ek.forEach((k, i) => {
      const a = (-90 + i * (360 / _ek.length)) * Math.PI / 180, R = 120;
      const it = document.createElement('div');
      it.className = 'emoItem';
      it.style.left = (170 + Math.cos(a) * R) + 'px';
      it.style.top = (170 + Math.sin(a) * R) + 'px';
      it.innerHTML = this.EMOTES[k].emoji + '<span>' + this.EMOTES[k].label + '</span>';
      it.addEventListener('click', e => { e.stopPropagation(); this.toggleEmoteWheel(false); this.playEmote(k); });
      ring.appendChild(it);
    });
    const close = document.createElement('button');
    close.id = 'emoClose'; close.textContent = '✕';
    close.addEventListener('click', e => { e.stopPropagation(); this.toggleEmoteWheel(false); });
    ring.appendChild(close);
    wheel.addEventListener('click', e => { if (e.target === wheel) this.toggleEmoteWheel(false); });
    btn.addEventListener('click', () => this.toggleEmoteWheel());
    window.addEventListener('keydown', e => {
      if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return;
      if (e.key.toLowerCase() === 'g') this.toggleEmoteWheel();
    });
  },
  toggleEmoteWheel(force) {
    const w = document.getElementById('emoteWheel'); if (!w) return;
    const on = force === undefined ? !w.classList.contains('show') : force;
    if (on && (this.state.introActive || this.state.dialogActive)) return;
    w.classList.toggle('show', on);
  },
  playEmote(kind) {
    const s = this.state, p = s.playerObj;
    if (!p || !this.EMOTES[kind] || s.introActive || s.dialogActive) return;
    if (s.sitting) { this.showToast('🚶 Berdiri dulu untuk emote'); return; }
    if (this._emotePersistGate && this._emotePersistGate(p, kind)) return;
    this._emoteStart(p, kind);
    try {
      if (s.mabarActive && s.currentRoomCode && typeof mabarDB !== 'undefined' && mabarDB && s.anonymousUserId) {
        mabarDB.ref('rooms/' + s.currentRoomCode + '/players/' + s.anonymousUserId).update({emote:{k:kind, ts:Date.now()}}).catch(() => {});
      }
    } catch (_) {}
  },
  _emoteBubble(emoji, ch) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    x.font = '84px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",Arial';
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(emoji, 64, 70);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c), transparent:true, depthTest:false}));
    sp.scale.set(0.85, 0.85, 1); sp.position.set(0.7, 3.25, 0);
    ch.add(sp); return sp;
  },
  _emoteStart(ch, kind) {
    const u = ch.userData;
    if (u._em) this._emoteEnd(ch);
    u._fy = ch.position.y;
    u._em = {k:kind, t:0, dur:this.EMOTES[kind].dur, bub:this.EMOTES[kind].noBubble ? null : this._emoteBubble(this.EMOTES[kind].emoji, ch), clap:-1};
    if (kind === 'laugh' && !u.mouthOpen && u.faceGroup) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({color:0x7a1022}));
      m.scale.set(0.06, 0.05, 0.02); m.position.set(0, -0.085, 0.05);
      const tg = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), new THREE.MeshBasicMaterial({color:0xff7b93}));
      tg.scale.set(0.035, 0.022, 0.01); tg.position.set(0, -0.1, 0.057);
      m.visible = tg.visible = false;
      u.faceGroup.add(m); u.faceGroup.add(tg); u.mouthOpen = [m, tg];
    }
  },
  _emoteEnd(ch) {
    const u = ch.userData, em = u._em; if (!em) return;
    if (em.bub) { ch.remove(em.bub); if (em.bub.material.map) em.bub.material.map.dispose(); em.bub.material.dispose(); }
    [u.armL, u.armR].forEach(a => { if (a) { a.rotation.set(0, 0, 0); a.scale.y = 1; } });
    [u.legL, u.legR].forEach(l => { if (l) { l.rotation.x = 0; l.rotation.z = 0; } });
    ch.rotation.z = 0;
    if (em.k === 'sit' || em.k === 'laugh' || em.k === 'sit2' || em.k === 'lie' || em.k === 'chair') ch.position.y = u._fy || 0;
    if (em.k === 'lie') ch.rotation.x = 0;
    u._baseY = 0;
    if (u.mouthOpen) u.mouthOpen.forEach(m => m.visible = false);
    if (u.mouth) u.mouth.visible = true;
    u._em = null;
  },
  _emoteTick(dt) {
    const s = this.state;
    const run = ch => {
      const u = ch && ch.userData, em = u && u._em; if (!em) return;
      em.t += dt;
      const t = em.t;
      if (t >= em.dur) { this._emoteEnd(ch); return; }
      const e = Math.max(0, Math.min(1, Math.min(t / 0.4, (em.dur - t) / 0.4)));
      const env = e * e * (3 - 2 * e);
      const L = u.armL, R = u.armR;
      if (em.bub) em.bub.position.y = 3.25 + Math.sin(t * 4) * 0.05;
      switch (em.k) {
        case 'wave':
          if (R) { R.rotation.z = env * (2.35 + 0.35 * Math.sin(t * 11)); R.rotation.x = -env * 0.25; }
          if (L) L.rotation.x = 0;
          break;
        case 'face':
          if (R) { R.scale.y = 1 - env * 0.45; R.rotation.x = -env * (2.2 + 0.22 * Math.sin(t * 9)); R.rotation.z = -env * 0.5; }
          break;
        case 'head':
          if (R) { R.scale.y = 1; R.rotation.x = -env * (3.0 + 0.2 * Math.sin(t * 10)); R.rotation.z = -env * 0.45; }
          ch.rotation.z = env * 0.04 * Math.sin(t * 3);
          break;
        case 'sit': {
          const k = env;
          if (u.legL) u.legL.rotation.x = -1.5 * k;
          if (u.legR) u.legR.rotation.x = -1.5 * k;
          if (L) L.rotation.x = -0.5 * k;
          if (R) R.rotation.x = -0.5 * k;
          ch.position.y = (u._fy || 0) - 1.15 * k;
          break;
        }
        case 'laugh': {
          const open = env > 0.25;
          if (u.mouthOpen) { u.mouthOpen[0].visible = u.mouthOpen[1].visible = open; u.mouthOpen[0].scale.y = 0.035 + 0.04 * Math.abs(Math.sin(t * 14)); }
          if (u.mouth) u.mouth.visible = !open;
          [[L, 1], [R, -1]].forEach(([a, sg]) => { if (a) { a.scale.y = 1 - env * 0.25; a.rotation.x = -env * 1.1; a.rotation.z = sg * env * 0.5; } });
          ch.position.y = (u._fy || 0) + env * 0.06 * Math.abs(Math.sin(t * 16));
          ch.rotation.z = env * 0.05 * Math.sin(t * 12);
          break;
        }
        case 'clap': {
          const ph = t * 14, open = 0.2 + 0.32 * (0.5 + 0.5 * Math.sin(ph));
          if (L) { L.scale.y = 1 - env * 0.2; L.rotation.x = -env * 1.3; L.rotation.z = env * open; }
          if (R) { R.scale.y = 1 - env * 0.2; R.rotation.x = -env * 1.3; R.rotation.z = -env * open; }
          const c = Math.floor((ph + Math.PI / 2) / (Math.PI * 2));
          if (c !== em.clap) { em.clap = c; if (ch === s.playerObj) this._vbBeep(1300, 0.025); }
          break;
        }
        case 'sit2': {
          const k = env, b0 = u._baseY || 0;
          [u.legL, u.legR].forEach((l, i) => { if (l) { l.rotation.x = -1.45 * k; l.rotation.z = (i ? 1 : -1) * 0.3 * k; } });
          if (L) L.rotation.x = -0.45 * k; if (R) R.rotation.x = -0.45 * k;
          ch.position.y = b0 - 1.15 * k;
          break;
        }
        case 'chair': {
          const k = env, b0 = u._baseY || 0;
          [u.legL, u.legR].forEach(l => { if (l) l.rotation.x = -1.5 * k; });
          if (L) L.rotation.x = -0.8 * k; if (R) R.rotation.x = -0.8 * k;
          ch.position.y = b0 - 0.85 * k;
          break;
        }
        case 'lie': {
          const k = env, b0 = u._baseY || 0;
          ch.rotation.x = -Math.PI / 2 * k;
          ch.position.y = b0 + 0.22 * k + 0.01 * Math.sin(t * 2) * k;
          if (L) { L.rotation.x = -0.35 * k; L.rotation.z = -0.12 * k; }
          if (R) { R.rotation.x = -0.35 * k; R.rotation.z = 0.12 * k; }
          break;
        }
      }
    };
    run(s.playerObj);
    Object.values(s.mabarPlayers || {}).forEach(mp => run(mp.obj));
  },

  toggleSit() {
    this.state.sitting = !this.state.sitting;
    if (this.state.sitting) this.animateSit(this.state.playerObj);
    this.showToast(this.state.sitting ? '🪑 Duduk' : '🚶 Berdiri');
  },

  _outfitSig() { const s = this.state; return [s.gender, s.age, s.hat, s.outfit, s.acc].join('|'); },
  _itemsSig() { const s = this.state; return [this._outfitSig(), s.comboTop, s.comboSarung, s.isAdmin ? 1 : 0, s.vipTeacher ? 1 : 0, s.isVip ? 1 : 0].join('|'); },
  openOutfit() {
    /* instan: panel langsung tampil; daftar item & preview 3D hanya dibuat ulang bila pilihan berubah */
    const s = this.state;
    const modal = document.getElementById('outfitModal');
    if (!modal) return;
    modal.classList.add('active');
    if (s._itemsSig !== this._itemsSig()) this.renderOutfitItems();
    if (!s.previewRenderer) this.initOutfitPreview();
    else { s.previewActive = true; if (s._chibiSig !== this._outfitSig()) this.updatePreviewChibi(); }
  },
  initOutfitPreview() {
    const s = this.state;
    const c = document.getElementById('outfitPreviewCanvas');
    if (!c) return;
    s.previewRenderer = new THREE.WebGLRenderer({canvas:c, antialias:false, alpha:true});
    s.previewRenderer.setSize(200,280,false);
    s.previewRenderer.setPixelRatio(1);
    s.previewScene = new THREE.Scene();
    s.previewCamera = new THREE.PerspectiveCamera(35, 200/280, 0.1, 50);
    s.previewCamera.position.set(0,2.2,6);
    s.previewCamera.lookAt(0,1.9,0);
    s.previewScene.add(new THREE.HemisphereLight(0xffffff, 0x444455, 0.9));
    const dl = new THREE.DirectionalLight(0xffffff, 0.9);
    dl.position.set(2,5,3);
    s.previewScene.add(dl);
    this.updatePreviewChibi();
    s.previewActive = true;
  },
  updatePreviewChibi() {
    const s = this.state;
    if (s.previewChibi) s.previewScene.remove(s.previewChibi);
    s.previewChibi = this.createCharacter({
      gender:s.gender, ...this._outfitToOpts(this._safeOutfit(s.outfit)), hat:s.hat, age:s.age||'remaja', acc:s.acc
    });
    s.previewScene.add(s.previewChibi);
    s._chibiSig = this._outfitSig();
  },
  renderPreview() {
    const s = this.state;
    if (!s.previewRenderer || !s.previewChibi) return;
    s.previewChibi.rotation.y += 0.02;
    s.previewRenderer.render(s.previewScene, s.previewCamera);
  },
  updatePreview() { this.updatePreviewChibi(); },
  renderOutfitItems() {
    const s = this.state;
    const c = document.getElementById('outfitItemsList');
    const hexCss = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0');
    const pretty = (x) => String(x).replace(/_/g, ' ');
    const hatColors = {kerudung:0xe8a0b8,kerudung_biru:0x7ec8e3,kerudung_hijau:0x7ed3a0,kerudung_kuning:0xf5e58a,kerudung_ungu:0xc48ad6,kerudung_putih:0xf5f5f5,kerudung_hitam:0x2a2a2a,kerudung_merah:0xe05252,kerudung_cream:0xf5e0c8,peci_hitam:0x111111,peci_putih:0xffffff,peci_goni:0x8b7355,sorban:0xffffff};
    const sarungCols = {sarung_hijau:0x1e8449, sarung_biru:0x1e5a99, sarung_hitam:0x222222, sarung_putih:0xffffff, sarung_coklat:0x8b5a2b, sarung_kuning:0xffd700};
    const sw = (col) => col === null ? '<span class="oi-sw none">∅</span>' : `<span class="oi-sw" style="--sw:${hexCss(col)}"></span>`;
    const cat = (ic, title, body, two) => `<div class="outfitCategory"><div class="cat-title"><span class="ct-ic">${ic}</span>${title}</div><div class="of-grid${two===true?' two':(two?' '+two:'')}">${body}</div></div>`;
    let h = '';
    let b = '';
    ['male','female'].forEach(g => {
      b += `<div class="outfitItem gen${s.gender===g?' sel':''}" onclick="Game.setOutfit('gender','${g}')"><span class="gi">${g==='male'?'👨':'👩'}</span>${g==='male'?'Laki-laki':'Perempuan'}</div>`;
    });
    h += cat('👤', 'Jenis Kelamin', b, true);
    {
      const male = s.gender !== 'female';
      const ages = male
        ? [['remaja','🧒','Remaja','13–18 • Default'],['muda','🧑','Dewasa Muda','19–24'],['dewasa','👨','Dewasa','25–32 • Kumis tipis'],['tua','🧔','Usia Tua','33–40 • Jenggot hitam'],['tua_putih','👴','Usia Tua','33–40 • Jenggot putih']]
        : [['remaja','👧','Remaja','13–18 • Default'],['muda','👩','Dewasa Muda','19–24'],['dewasa','👩‍🦱','Dewasa','25–32'],['tua','👵','Usia Tua','33–40 • Wajah tua']];
      let ab = '';
      ages.forEach(([k, em, nm, rg]) => {
        ab += `<div class="outfitItem age${(s.age||'remaja')===k?' sel':''}" onclick="Game.setOutfit('age','${k}')"><span class="gi">${em}</span><span class="at"><b>${nm}</b><small>${rg}</small></span></div>`;
      });
      h += cat('🎂', 'Pilih Usia Karakter', ab, 'wide');
    }
    b = '';
    const hs = s.gender === 'female'
      ? ['kerudung','kerudung_biru','kerudung_hijau','kerudung_kuning','kerudung_ungu','kerudung_putih','kerudung_hitam','kerudung_merah','kerudung_cream','none']
      : ['peci_hitam','peci_putih','peci_goni','sorban','none'];
    hs.forEach(x => {
      b += `<div class="outfitItem${s.hat===x?' sel':''}" onclick="Game.setOutfit('hat','${x}')">${sw(hatColors[x] === undefined ? null : hatColors[x])}<span>${pretty(x)}</span></div>`;
    });
    h += cat('🧕', s.gender === 'female' ? 'Kerudung' : 'Peci & Penutup Kepala', b);
    const gm = s.gender === 'female' ? 'Gamis' : 'Jubah';
    const mkOut = (list, labels) => { let o = ''; list.forEach(k => { o += `<div class="outfitItem${s.outfit===k?' sel':''}" onclick="Game.setOutfit('outfit','${k}')">${sw(this.outfitColor(k))}<span>${labels[k]||pretty(k)}</span></div>`; }); return o; };
    h += cat('👕', 'Kaos Oblong', mkOut(['kaos_hitam','kaos_putih','kaos_biru','kaos_hijau'], {kaos_hitam:'Kaos Hitam', kaos_putih:'Kaos Putih', kaos_biru:'Kaos Biru', kaos_hijau:'Kaos Hijau'}));
    const outfitList = ['seragam','koko','baju_hitam','seragam_olahraga','jubah_putih','jubah_hijau','jubah_biru','jubah_kuning','jubah_hitam','jubah_merah','jubah_ungu'];
    if (this._outfitAllowed('seragam_guru')) outfitList.push('seragam_guru');
    if (this._outfitAllowed('seragam_coklat')) outfitList.push('seragam_coklat');
    const outLabels = {seragam:'Seragam Sekolah', koko:'Baju Koko', baju_hitam:'Koko Hitam', seragam_olahraga:'Seragam Olahraga', jubah_putih:gm+' Putih', jubah_hijau:gm+' Hijau', jubah_biru:gm+' Biru', jubah_kuning:gm+' Kuning', jubah_hitam:gm+' Hitam', jubah_merah:gm+' Merah', jubah_ungu:gm+' Ungu', seragam_coklat:'Seragam Kepsek', seragam_guru:'Pakaian Guru'};
    h += cat('🕌', 'Busana Muslim', mkOut(outfitList, outLabels));
    b = '';
    ['sarung_hijau','sarung_biru','sarung_hitam','sarung_putih','sarung_coklat','sarung_kuning'].forEach(o => {
      b += `<div class="outfitItem${s.outfit===o?' sel':''}" onclick="Game.setOutfit('outfit','${o}')">${sw(sarungCols[o])}<span>${pretty(o)}</span></div>`;
    });
    h += cat('🧣', 'Sarung', b);
    if (s.gender !== 'female') {
      const curCb = this._parseCombo(s.outfit);
      const PAL = [['Putih','ffffff'],['Krem','f3e5c3'],['Kuning','ffd700'],['Oranye','f08a24'],['Merah','d64545'],['Marun','8b1e3f'],['Pink','ff8fb1'],['Ungu','6b3a9e'],['Biru Tua','1e3a8a'],['Biru','1e5a99'],['Biru Muda','7ec8e3'],['Tosca','1aa6a6'],['Hijau','1e8449'],['Hijau Muda','7ed3a0'],['Coklat','8b5a2b'],['Abu-abu','8a8f98'],['Hitam','1a1a1a']];
      const mk = (kind, curHex) => {
        let o = '';
        PAL.forEach(([nm, hx]) => {
          o += `<div class="outfitItem${curHex === hx ? ' sel' : ''}" onclick="Game.setCombo('${kind}','${hx}')">${sw(parseInt(hx, 16))}<span>${nm}</span></div>`;
        });
        const val = curHex || (kind === 'top' ? (s.comboTop || 'ffffff') : (s.comboSarung || '1e8449'));
        o += `<label class="outfitItem cmbpick"><span class="oi-sw" style="--sw:#${val}"></span><span>🎨 Warna bebas</span><input type="color" value="#${val}" oninput="Game.setCombo('${kind}',this.value,true)" onchange="Game.setCombo('${kind}',this.value)"></label>`;
        return o;
      };
      h += `<div class="cmb-note">👔 Khusus pria: padukan <b>baju warna apa saja</b> dengan <b>sarung warna apa saja</b>. Pilih satu warna di tiap bagian, atau pakai "Warna bebas".</div>`;
      h += cat('👔', 'Pria — Warna Baju (dipadukan sarung)', mk('top', curCb && curCb.top), 'cmb');
      h += cat('🧣', 'Pria — Warna Sarung (dipadukan baju)', mk('sarung', curCb && curCb.sarung), 'cmb');
    }
    c.innerHTML = h;
    s._itemsSig = this._itemsSig();
  },
  setOutfit(t, v) {
    const s = this.state;
    if (t === 'gender') {
      s.gender = v;
      if (v === 'male' && s.hat.startsWith('kerudung')) s.hat = 'peci_hitam';
      if (v === 'female' && !s.hat.startsWith('kerudung')) s.hat = 'kerudung';
      if (v === 'female' && s.age === 'tua_putih') s.age = 'tua';
      if (v === 'female' && this._parseCombo(s.outfit)) s.outfit = 'seragam';
    }
    else if (t === 'hat') s.hat = v;
    else if (t === 'outfit') {
      if (!this._outfitAllowed(v)) { this.showToast('🔒 Pakaian ini khusus Developer/Admin'); return; }
      s.outfit = v;
    }
    else if (t === 'age') s.age = (v === 'tua_putih' && s.gender === 'female') ? 'tua' : v;
    this.updatePreview();
    this.renderOutfitItems();
    this.state._outfitItemsRendered = true;
  },
  saveOutfit() {
    try { this.applyAppearance(); } catch (e) { console.warn('applyAppearance', e); }
    this.saveLocal();
    try { if (this._flushSave) this._flushSave(true); } catch (e) {}
    try { if (this._pushLook) this._pushLook(); } catch (e) {}
    this.showToast('✅ Pakaian diterapkan!');
    this.closeOutfit();
  },
  closeOutfit() {
    this.state.previewActive = false;
    document.getElementById('outfitModal').classList.remove('active');
  },
  applyAppearance() {
    const s = this.state;
    const o = s.playerObj;
    if (!o || !s.scene) return;
    const pos = o.position.clone();
    const rot = o.rotation.clone();
    s.scene.remove(o);
    const np = this.createCharacter({
      gender:s.gender, ...this._outfitToOpts(this._safeOutfit(s.outfit)), hat:s.hat, age:s.age||'remaja', acc:s.acc
    });
    np.position.copy(pos);
    np.rotation.copy(rot);
    s.scene.add(np);
    s.playerObj = np;
    s.player.obj = np;
  },

  openProfile() {
    const s = this.state;
    this._pfPhoto = s.photo || '';
    this._pfJob = (this._pfJob || 0) + 1;
    document.getElementById('profileNick').value = s.nickname;
    document.getElementById('pfKelas').textContent = 'Kelas ' + s.kelas;
    const gc = document.getElementById('genderChips');
    gc.innerHTML = '';
    ['male','female'].forEach(g => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'chip' + (s.gender===g?' sel':'');
      c.textContent = g === 'male' ? 'Laki-laki' : 'Perempuan';
      c.onclick = () => { s.gender = g; gc.querySelectorAll('.chip').forEach(x => x.classList.toggle('sel', x === c)); };
      gc.appendChild(c);
    });
    this._renderPfPreview();
    document.getElementById('profileModal').classList.add('active');
  },
  _setPhoto(el, src, name) {
    if (!el) return;
    const img = el.querySelector('img'), ini = el.querySelector('span');
    const ok = typeof src === 'string' && src.startsWith('data:image/');
    if (ok && img.getAttribute('src') !== src) img.src = src;
    if (!ok) img.removeAttribute('src');
    img.hidden = !ok; ini.hidden = ok;
    ini.textContent = (Array.from(String(name || 'M').trim())[0] || 'M').toUpperCase();
  },
  _renderPfPreview() {
    const name = document.getElementById('profileNick').value.trim() || 'Murid';
    document.getElementById('pfName').textContent = name;
    this._setPhoto(document.getElementById('pfPreview'), this._pfPhoto, name);
    document.getElementById('pfRemove').hidden = !this._pfPhoto;
  },
  pickPhoto(input) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { this.showToast('❌ Pilih file gambar (JPG atau PNG)'); return; }
    if (file.size > 10 * 1024 * 1024) { this.showToast('❌ Ukuran foto maksimal 10 MB'); return; }
    const job = this._pfJob = (this._pfJob || 0) + 1;
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      if (job !== this._pfJob) return;
      // potong tengah menjadi kotak lalu kecilkan agar ringan disimpan
      const side = Math.min(img.width, img.height), c = document.createElement('canvas');
      c.width = c.height = 256;
      const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
      x.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
      this._pfPhoto = c.toDataURL('image/jpeg', 0.85);
      this._renderPfPreview();
    };
    img.onerror = () => { URL.revokeObjectURL(url); this.showToast('❌ Foto tidak bisa dibaca. Coba JPG atau PNG.'); };
    img.src = url;
  },
  removePhoto() { this._pfJob++; this._pfPhoto = ''; this._renderPfPreview(); },
  saveProfile() {
    const s = this.state;
    s.nickname = document.getElementById('profileNick').value.trim() || 'Murid';
    s.photo = this._pfPhoto || '';
    this.updateHUD();
    if (firebaseMabarReady && s.accountId) {
      mabarDB.ref('accounts/'+s.accountId).update({ nickname: s.nickname }).catch(()=>{});
    }
    this.closeProfile();
    this.showToast('✅ Profil disimpan');
    this.saveLocal();
  },
  closeProfile() { this._pfJob = (this._pfJob || 0) + 1; document.getElementById('profileModal').classList.remove('active'); },

  openTasks() {
    const s = this.state;
    const list = document.getElementById('tasksList');
    let h = this._questHTML() + '<h3 style="color:#7cf0b0;margin-bottom:10px">📋 Daftar Misi:</h3>';
    [
      {n:'📖 Membaca Al-Qur\'an', id:'tilawah'},
      {n:'✍️ Menulis Ilmu Islam', id:'menulis'},
      {n:'🎙️ Setoran Hafalan', id:'hafalan'},
      {n:'🕌 Salat Berjamaah', id:'sholat'},
      {n:'📝 Ikut Kuis', id:'kuis'}
    ].forEach(t => {
      h += `<div class="taskItem${s.tasks[t.id]?' done':''}"><div class="tname">${t.n}</div><div class="tstat">${s.tasks[t.id]?'✅ Selesai':'⏳ Belum'}</div></div>`;
    });
    const extraMissions = [
      {id:'extra_salam',n:'🤝 Menyapa 3 warga sekolah',reward:200},
      {id:'extra_kebersihan',n:'🧹 Menjaga kebersihan lingkungan',reward:200},
      {id:'extra_perpustakaan',n:'📚 Mengunjungi perpustakaan',reward:250},
      {id:'extra_tolong',n:'💚 Membantu teman yang membutuhkan',reward:250},
      {id:'extra_adab',n:'🌟 Mempraktikkan adab yang baik',reward:200},
      {id:'extra_kantin',n:'🥗 Mengunjungi kantin sekolah',reward:150},
      {id:'extra_lapangan',n:'⚽ Beraktivitas di lapangan',reward:150},
      {id:'extra_belajar',n:'📝 Mengulang pelajaran sekolah',reward:250},
      {id:'extra_masjid',n:'🕌 Mengunjungi masjid sekolah',reward:200},
      {id:'extra_persahabatan',n:'👥 Menjalin pertemanan dengan pemain lain',reward:300}
    ];
    h += '<h3 style="color:#7cf0b0;margin:14px 0 10px">✨ 10 MISI TAMBAHAN:</h3>';
    extraMissions.forEach(t => {
      const done=!!s.tasks[t.id];
      h += `<div class="taskItem${done?' done':''}"><div class="tname">${t.n}<div style="font-size:10px;color:#fbbf24">Hadiah: Rp${t.reward.toLocaleString('id-ID')}</div></div><div class="tstat">${done?'✅ Selesai':`<button class="mbtn gold" style="padding:6px 9px;font-size:10px" onclick="Game.completeExtraMission('${t.id}',${t.reward})">SELESAIKAN</button>`}</div></div>`;
    });
    h += '<h3 style="color:#7cf0b0;margin:14px 0 10px">📊 Progres:</h3>';
    h += `<div class="taskItem"><div class="tname">📖 Tilawah: ${s.progress.tilawah}</div></div>`;
    h += `<div class="taskItem"><div class="tname">🎙️ Hafalan: ${s.progress.hafalan}</div></div>`;
    h += `<div class="taskItem"><div class="tname">✍️ Menulis: ${s.progress.menulis}</div></div>`;
    h += `<div class="taskItem"><div class="tname">🕌 Disiplin: ${s.progress.disiplin}</div></div>`;
    h += `<div class="taskItem"><div class="tname">📝 Kuis: ${s.progress.kuis||0}</div></div>`;
    h += `<div class="taskItem"><div class="tname">💰 Uang: Rp${s.money.toLocaleString('id-ID')}</div></div>`;
    list.innerHTML = h;
    document.getElementById('tasksModal').classList.add('active');
  },
  _daftarQuest() {
    const s = this.state, p = s.progress;
    const mapel = ['ips','ipa','matematika','pai'].filter(k => s.tasks['q_kuis_' + k]).length;
    return [
      { n:'🌱 1. Adab Murid Baru', r:3000,  t:[['Tilawah',p.tilawah,3],['Menulis',p.menulis,3]] },
      { n:'⏰ 2. Penjaga Waktu',   r:5000,  t:[['Salat berjamaah',p.disiplin,3],['Setoran hafalan',p.hafalan,3]] },
      { n:'🧠 3. Cendekia 4 Mapel', r:10000, t:[['Kuis nilai 80%+ (IPS, IPA, MTK, PAI)',mapel,4]] },
      { n:'🏆 4. Teladan Sekolah', r:20000, t:[['Tilawah',p.tilawah,10],['Hafalan',p.hafalan,7],['Salat',p.disiplin,7]] }
    ];
  },
  _questHTML() {
    const s = this.state; let buka = true;
    let h = '<h3 style="color:#ffd700;margin-bottom:10px">⚔️ Ujian Murid Baru</h3>';
    this._daftarQuest().forEach((q, i) => {
      const klaim = !!s.tasks['q_klaim_' + i], siap = q.t.every(x => (x[1] || 0) >= x[2]);
      const isi = q.t.map(x => x[0] + ' ' + Math.min(x[1] || 0, x[2]) + '/' + x[2]).join('<br>');
      const aksi = klaim ? '✅ Selesai' : !buka ? '🔒 Terkunci' : siap ? '<button class="mbtn" onclick="Game.klaimQuest(' + i + ')">Ambil hadiah</button>' : '⏳ Berjalan';
      h += '<div class="taskItem' + (klaim ? ' done' : '') + '"><div class="tname">' + q.n + '<div style="font-size:11px">' + (buka ? isi : 'Selesaikan quest sebelumnya') + '</div><div style="font-size:10px;color:#fbbf24">Hadiah: Rp' + q.r.toLocaleString('id-ID') + '</div></div><div class="tstat">' + aksi + '</div></div>';
      buka = buka && klaim;
    });
    return h;
  },
  klaimQuest(i) {
    const s = this.state, q = this._daftarQuest()[i];
    if (!q || s.tasks['q_klaim_' + i] || (i > 0 && !s.tasks['q_klaim_' + (i - 1)]) || !q.t.every(x => (x[1] || 0) >= x[2])) return;
    s.tasks['q_klaim_' + i] = true; s.money += q.r;
    this.updateHUD(); this.saveLocal(); this.openTasks();
    this.showToast('🏅 Quest selesai! +Rp' + q.r.toLocaleString('id-ID'));
  },
  completeExtraMission(id,reward) {
    const s=this.state;
    if(!id || s.tasks[id]) { this.showToast('Misi ini sudah diselesaikan.'); return; }
    s.tasks[id]=true;
    const amount=Math.max(0,Math.floor(Number(reward)||0));
    s.money=(Number(s.money)||0)+amount;
    this.updateHUD(); this.saveLocal(); this.openTasks();
    this.showToast('✅ Misi selesai! Hadiah Rp'+amount.toLocaleString('id-ID')+' diterima.');
  },
  closeTasks() { document.getElementById('tasksModal').classList.remove('active'); },

  openSettings() {
    document.getElementById('camMode').value = this.state.camMode;
    document.getElementById('camSens').value = this.state.camSens;
    { const cz = document.getElementById('camZoom'); if (cz) cz.value = this.state.camDist || 7; const zv = document.getElementById('zoomVal'); if (zv) zv.textContent = (this.state.camDist || 7).toFixed(1); }
    document.getElementById('timeCycleSel').value = this.state.timeCycle || 'realtime';
    { const ws = document.getElementById('weatherSel'); if (ws) ws.value = this.state.weather || 'cerah'; }
    document.getElementById('ownNameTagSel').value = this.state.showOwnNameTag === false ? 'hide' : 'show';
    this._gfxBindUI();
    document.getElementById('settingsModal').classList.add('active');
    document.getElementById('camSens').oninput = e => {
      this.state.camSens = parseFloat(e.target.value);
      document.getElementById('sensVal').textContent = this.state.camSens.toFixed(1);
    };
  },
  saveSettings() {
    const s = this.state;
    s.camMode = document.getElementById('camMode').value;
    s.camSens = parseFloat(document.getElementById('camSens').value);
    s.quality = document.getElementById('qualitySel').value;
    s.timeCycle = document.getElementById('timeCycleSel').value;
    s.showOwnNameTag = document.getElementById('ownNameTagSel').value !== 'hide';
    let wxMsg = '';
    { const ws = document.getElementById('weatherSel'); if (ws) { const nw = ws.value; if (nw !== s.weather) { this.setWeather(nw); wxMsg = ' • Cuaca: ' + ({hujan:'🌧️ Hujan', cerah:'☀️ Cerah', mendung:'☁️ Mendung'}[nw] || nw); } } }
    this.updateHUD();
    this.closeSettings();
    this.showToast('⚙️ Tersimpan' + wxMsg);
    this.saveLocal();
  },
  closeSettings() { document.getElementById('settingsModal').classList.remove('active'); },
  /* ===== PILIHAN GRAFIK GAME: default / realistic / anime / slow ===== */
  _GFX: {
    default:   {label:'🎮 Grafik Default',   shadow:true,  soft:false, shadowQ:0,    tone:false, exp:1,    sunMul:1,    hemiMul:1,    fogMul:1,    far:500, css:'',                                          vignette:0,    toon:false, outline:false},
    realistic: {label:'📷 Grafik Realistic', shadow:true,  soft:true,  shadowQ:2048, tone:true,  exp:0.95, sunMul:1.2,  hemiMul:0.8,  fogMul:1.25, far:500, css:'contrast(1.07) saturate(1.1)',               vignette:0.38, toon:false, outline:false},
    anime:     {label:'🌸 Grafik Anime 3D',  shadow:true,  soft:false, shadowQ:1024, tone:false, exp:1,    sunMul:0.9,  hemiMul:1.25, fogMul:1.1,  far:500, css:'saturate(1.35) contrast(1.05) brightness(1.04)', vignette:0, toon:true,  outline:true},
    slow:      {label:'🐢 Grafik Slow',      shadow:false, soft:false, shadowQ:0,    tone:false, exp:1,    sunMul:1,    hemiMul:1.1,  fogMul:0.55, far:300, css:'',                                          vignette:0,    toon:false, outline:false}
  },
  _installToonHook() {
    if (this._toonHooked) return;
    this._toonHooked = true;
    const G = this, P = THREE.Material.prototype;
    P.onBeforeCompile = function (shader) {
      if (!G._gfxToon || !(this.isMeshLambertMaterial || this.isMeshPhongMaterial)) return;
      const tgt = 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );';
      if (shader.fragmentShader.indexOf(tgt) < 0) return;
      shader.fragmentShader = shader.fragmentShader.replace(tgt,
        'vec3 tnLit = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;\n' +
        'float tnA = max(dot(diffuseColor.rgb, vec3(0.299,0.587,0.114)), 0.003);\n' +
        'float tnK = dot(tnLit, vec3(0.299,0.587,0.114)) / tnA;\n' +
        'float tnQ = max(floor(tnK * 2.2 + 0.5) / 2.2, 0.45);\n' +
        'tnQ = mix(tnK, tnQ, 0.8);\n' +
        'outgoingLight += tnLit * (tnQ / max(tnK, 0.001) - 1.0);\n' + tgt);
    };
    P.customProgramCacheKey = function () {
      return (G._gfxToon && (this.isMeshLambertMaterial || this.isMeshPhongMaterial)) ? 'toonA' : '';
    };
  },
  _gfxVignette(v) {
    let el = document.getElementById('gfxVignette');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gfxVignette';
      el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:3;display:none;';
      document.body.appendChild(el);
    }
    if (v > 0) {
      el.style.background = 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,' + v + ') 100%)';
      el.style.display = 'block';
    } else el.style.display = 'none';
  },
  _gfxOutlineTargets() {
    const s = this.state, out = [];
    if (s.playerObj) out.push(s.playerObj);
    (s.npcs || []).forEach(n => { if (n && n.obj) out.push(n.obj); });
    const mp = s.mabarPlayers || {};
    Object.keys(mp).forEach(k => { if (mp[k] && mp[k].obj) out.push(mp[k].obj); });
    return out;
  },
  _gfxOutlineApply(on) {
    if (!this._outlineMat) this._outlineMat = new THREE.MeshBasicMaterial({color:0x1a1030, side:THREE.BackSide});
    const mat = this._outlineMat, th = 0.028;
    this._gfxOutlineTargets().forEach(root => {
      const meshes = [];
      root.traverse(o => { if (o.isMesh && !o.userData.isOutline) meshes.push(o); });
      meshes.forEach(m => {
        const ex = m.userData._ol;
        if (!on) { if (ex) { m.remove(ex); m.userData._ol = null; } return; }
        if (ex) { if (ex.material !== mat) ex.material = mat; return; }
        if (m.isSkinnedMesh || !m.geometry || m.userData.noOutline || (m.material && m.material.transparent)) return;
        const g = m.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        const bb = g.boundingBox; if (!bb) return;
        const size = new THREE.Vector3(), c = new THREE.Vector3();
        bb.getSize(size); bb.getCenter(c);
        const k = (sz, ms) => Math.min(1.7, 1 + 2 * th / Math.max(sz * Math.abs(ms || 1), 0.05));
        const sc = new THREE.Vector3(k(size.x, m.scale.x), k(size.y, m.scale.y), k(size.z, m.scale.z));
        const ol = new THREE.Mesh(g, mat);
        ol.scale.copy(sc);
        ol.position.set(c.x * (1 - sc.x), c.y * (1 - sc.y), c.z * (1 - sc.z));
        ol.castShadow = false; ol.receiveShadow = false;
        ol.userData.isOutline = true;
        m.add(ol); m.userData._ol = ol;
      });
    });
  },
  _gfxTick() {
    const s = this.state;
    if (!s._gfxCfg || !s._gfxCfg.outline) return;
    const now = performance.now();
    if (now - (s._gfxTickT || 0) < 1500) return;
    s._gfxTickT = now;
    try { this._gfxOutlineApply(true); } catch (e) {}
  },
  _gfxBindUI() {
    const grid = document.getElementById('gfxGrid');
    if (!grid) return;
    const cur = this.state.gfx || 'default';
    grid.querySelectorAll('.gfx-opt').forEach(b => {
      b.classList.toggle('sel', b.dataset.gfx === cur);
      b.onclick = () => this.applyGraphics(b.dataset.gfx);
    });
  },
  applyGraphics(mode, silent) {
    const s = this.state;
    if (!this._GFX[mode]) mode = 'default';
    const cfg = this._GFX[mode];
    s.gfx = mode; s._gfxCfg = cfg;
    this._gfxToon = !!cfg.toon;
    this._installToonHook();
    const r = s.renderer;
    if (r) {
      const dpr = window.devicePixelRatio || 1;
      let pr = Math.min(dpr, 1.0);
      if (mode === 'realistic') pr = Math.min(Math.max(dpr, 1.25), 1.6);
      else if (mode === 'anime') pr = Math.min(Math.max(dpr, 1), 1.25);
      else if (mode === 'slow') pr = 0.6;
      r.setPixelRatio(pr);
      r.setSize(innerWidth, innerHeight);
      r.shadowMap.enabled = !!cfg.shadow;
      r.shadowMap.type = cfg.soft ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
      r.toneMapping = cfg.tone ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
      r.toneMappingExposure = cfg.exp;
      if (r.domElement) r.domElement.style.filter = cfg.css || '';
    }
    if (s.sun) { s.sun.castShadow = !!cfg.shadow; s._shQ = null; }
    if (s.camera) { s.camera.far = cfg.far; s.camera.updateProjectionMatrix(); }
    this._gfxVignette(cfg.vignette);
    if (s.scene) {
      s.scene.traverse(o => {
        const m = o.material; if (!m) return;
        (Array.isArray(m) ? m : [m]).forEach(x => { x.needsUpdate = true; });
      });
    }
    try { this._gfxOutlineApply(!!cfg.outline); } catch (e) {}
    if (s._base && s.sun && s.hemi) this._applyWeatherLook();
    this._gfxBindUI();
    if (!silent) { this.showToast(cfg.label + ' aktif'); this.saveLocal(); }
  },

  resetSave() {
    if (!confirm('Hapus semua progres?')) return;
    localStorage.removeItem('sekolah_muslim_save');
    location.reload();
  },

  showHowTo() {
    alert(`CARA BERMAIN:
• WASD gerak, SHIFT lari, Mouse kamera
• E = Interaksi NPC, Player, Kasur (tidur)
• F = Buka/Tutup pintu
• L = Senter, M = Mabar, N = Notifikasi
• 📖 Tombol BUKU — baca buku Al Hijratul Ilmi
• 📚 Klik "Kelas X" di HUD untuk pilih kelas 1-12
• 📝 KUIS: Interaksi guru → "Minta Kuis"
• 🛏️ Tidur: Dekati kasur di rumah kayu → INTERAKSI
• 🏠 Rumah kayu: di kiri gerbang + samping kiri
• 🍽️ Kantin: di kanan depan Kelas Mabar
• 🎮 MABAR: Host buat room, pemain masuk pakai kode
• 👥 ADD FRIEND: Klik tombol 👥 di player lain di room
• 📨 UNDANG TEMAN: Tombol "UNDANG TEMAN" di room
• 💬 CHAT: Tombol 💬 pojok kanan bawah di menu utama
• 🆔 ID AKUN: 6 digit di pojok kiri atas menu
• 🎤 Mic ON untuk voice chat dengan teman
• 🕌 Jadwal Sholat: tombol kiri (📅) + ADZAN subtitle
• 🏪 Jualan: buat produk, player lain bisa beli
• 🕌 Mushola Tahfiz: di sebelah Kelas Mabar & belakang Koperasi (kasur istirahat putra/putri)
• 🌾 Pak Jalil: petani di sawah sebelah timur (dekat parit irigasi) → ajak bicara / bantu menanam padi\n• 🌦️ Cuaca: ⚙️ Pengaturan → Cuaca (Hujan / Cerah / Mendung)\n• 👔 Pria: 👕 Ganti Pakaian → padukan baju & sarung warna bebas\n• 🚲 Sepeda: 3 sepeda (Kampung, Modern, Ontel) di luar dekat gerbang sekolah (lampu LED otomatis) → dekati, tombol NAIK/TURUN (atau V). Kiri/Kanan di kiri layar, MAJU/GAS/MUNDUR di kanan (PC: WASD, Shift = gas)
• 🔍 Kamera Zoom: ⚙️ Pengaturan → Kamera, scroll mouse, atau cubit 2 jari\n• 🙈 Tombol SEMBUNYI di pojok kanan atas = sembunyikan semua menu kecuali MABAR (layar jadi bersih)\n• 🏫 Kelas 4-5-6 ada di lantai 2: naik tangga di sisi kiri gedung (sisi Kelas 1) langsung ke teras luar\n• 🥁 Bedug: dekati pendopo bedug di halaman mushola → tombol PUKUL BEDUG / tekan B`);
  },

  showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => t.style.display = 'none', 2800);
  },
  updateHUD() {
    const s = this.state;
    const ownTag = document.getElementById('hudNick');
    if (ownTag) { ownTag.textContent = '👤 ' + s.nickname; ownTag.style.display = s.showOwnNameTag === false ? 'none' : ''; }
    this._setPhoto(document.getElementById('hudPhoto'), s.photo, s.nickname);
    const hk = document.getElementById('hudKelas'); if (hk) hk.textContent = '📚 Kelas ' + s.kelas + ' ▾';
    document.getElementById('hudMoney').textContent = '💰 Rp' + s.money.toLocaleString('id-ID');
    const adminBtn = document.getElementById('adminHudBtn');
    if (adminBtn) adminBtn.classList.toggle('visible', !!(s.isAdmin && s.publicServerMode && s.mabarActive));
  },
  togglePause() {
    const s = this.state;
    s.paused = !s.paused;
    if (s.paused) {
      this.showToast(s.publicServerMode ? '⏸️ Dijeda — avatar server dibersihkan' : '⏸️ Dijeda');
      if (s.publicServerMode && s.currentRoomCode && mabarDB) {
        mabarDB.ref('rooms/'+s.currentRoomCode+'/players/'+s.anonymousUserId).remove().catch(()=>{});
      }
    } else {
      this.showToast('▶️ Dilanjutkan');
      if (s.publicServerMode && s.currentRoomCode && s.playerObj && mabarDB) {
        const p=s.playerObj.position;
        mabarDB.ref('rooms/'+s.currentRoomCode+'/players/'+s.anonymousUserId).set({
          nickname:s.nickname||'Player',joinedAt:Date.now(),lastActive:Date.now(),accountId:s.accountId||null,userId:s.userId||null,email:s.userEmail||null,gender:s.gender,outfit:s.outfit,hat:s.hat,age:s.age||'remaja',
          jualan:s.jualanItems||[],position:{x:p.x,z:p.z},rotation:s.playerObj.rotation.y,role:s.isAdmin?'admin':(s.vipTeacher?'teacher':(s.isVip?'vip':'public-player')),isAdmin:!!s.isAdmin,isVip:!!s.isVip,isTeacher:!!s.vipTeacher
        }).catch(()=>{});
        mabarDB.ref('rooms/'+s.currentRoomCode+'/players/'+s.anonymousUserId).onDisconnect().remove().catch(()=>{});
      }
    }
  },

  saveLocal() {
    if (this._saveTimer) clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => {
      const s = this.state;
      try {
        localStorage.setItem('sekolah_muslim_save', JSON.stringify({
          nickname:s.nickname, gender:s.gender, outfit:s.outfit, hat:s.hat, age:s.age||'remaja', acc:s.acc,
          money:s.money, kelas:s.kelas, tasks:s.tasks, progress:s.progress,
          camMode:s.camMode, camSens:s.camSens, camDist:s.camDist, gfx:s.gfx || 'default', timeCycle:s.timeCycle, weather:s.weather || 'cerah', showOwnNameTag:s.showOwnNameTag !== false,
          jualanItems:s.jualanItems
        }));
      } catch(e) {}
    }, 500);
  },
  loadLocal() {
    try {
      const d = localStorage.getItem('sekolah_muslim_save');
      if (!d) return;
      const data = JSON.parse(d);
      Object.assign(this.state, {
        nickname:data.nickname||'Murid', photo:data.photo||'', gender:data.gender||'male',
        outfit:data.outfit||'seragam', hat:data.hat||'peci_hitam', age:data.age||'remaja', acc:data.acc||'tas',
        money:data.money||50000, kelas:data.kelas||1,
        tasks:data.tasks||{},
        progress:data.progress||{tilawah:0,hafalan:0,menulis:0,disiplin:0,sosial:0,makan:0,kuis:0},
        camMode:data.camMode||'third', camSens:data.camSens||1.0, camDist:Math.max(2.5, Math.min(20, data.camDist||7)),
        timeCycle:data.timeCycle||'realtime', weather:(['cerah','mendung','hujan'].indexOf(data.weather) >= 0 ? data.weather : 'cerah'), showOwnNameTag:data.showOwnNameTag !== false,
        jualanItems:data.jualanItems||[],
        gfx:(['default','realistic','anime','slow'].indexOf(data.gfx) >= 0 ? data.gfx : 'default')
      });
    } catch(e) {}
  }
};

window.Game = Game;

window.addEventListener('load', () => { Game.init(); });
window.addEventListener('beforeunload', () => {
  if (Game.state.started) Game.saveLocal();
  if (Game.state.currentRoomCode && mabarDB) {
    mabarDB.ref('rooms/' + Game.state.currentRoomCode + '/players/' + Game.state.anonymousUserId).remove().catch(()=>{});
    mabarDB.ref('rooms/' + Game.state.currentRoomCode + '/voice/' + Game.state.anonymousUserId).remove().catch(()=>{});
  }
});

window.addEventListener('pagehide', () => {
  try {
    const s = Game.state;
    if (s.currentRoomCode && mabarDB && s.anonymousUserId) {
      mabarDB.ref('rooms/' + s.currentRoomCode + '/players/' + s.anonymousUserId).remove().catch(()=>{});
      mabarDB.ref('rooms/' + s.currentRoomCode + '/voice/' + s.anonymousUserId).remove().catch(()=>{});
    }
  } catch (_) {}
});
