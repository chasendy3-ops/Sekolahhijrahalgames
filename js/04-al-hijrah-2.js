
/* =====================================================================
   PATCH 2 — Al-Fatihah (audio+subtitle) • Bangunan tidak bisa ditembus
   ===================================================================== */
(function(){
  const G = (typeof Game !== 'undefined') ? Game : window.Game; if (!G) return;
  const S = () => G.state;

  /* ---------- 1. AL-FATIHAH: ayat 1–7 + subtitle Arab • Latin • Arti ---------- */
  /* [mulai(dtk), selesai(dtk), Arab, Latin, Arti, no.ayat] — waktu mengikuti audio (fatihahAudio.currentTime) */
  const FAT = [
    [0.00, 0.70, 'سُورَةُ ٱلْفَاتِحَةِ', 'Sūratul Fātiḥah', 'Pembukaan • 7 ayat • Irama Hijaz', 0],
    [0.70, 7.35, 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'Bismillāhir raḥmānir raḥīm', 'Dengan menyebut nama Allah Yang Maha Pengasih, Maha Penyayang.', 1],
    [7.35, 13.65, 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ', 'Al-ḥamdu lillāhi rabbil-ʿālamīn', 'Segala puji bagi Allah, Tuhan seluruh alam.', 2],
    [13.65, 18.65, 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'Ar-raḥmānir-raḥīm', 'Yang Maha Pengasih, Maha Penyayang.', 3],
    [18.65, 25.0, 'مَٰلِكِ يَوْمِ ٱلدِّينِ', 'Māliki yawmid-dīn', 'Pemilik hari pembalasan.', 4],
    [25.0, 31.65, 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', 'Iyyāka naʿbudu wa iyyāka nastaʿīn', 'Hanya kepada Engkaulah kami menyembah dan hanya kepada Engkaulah kami mohon pertolongan.', 5],
    [31.65, 37.25, 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', 'Ihdinaṣ-ṣirāṭal-mustaqīm', 'Tunjukilah kami jalan yang lurus,', 6],
    [37.25, 42.0, 'صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ', 'Ṣirāṭal-lażīna anʿamta ʿalaihim', '(yaitu) jalan orang-orang yang telah Engkau beri nikmat kepadanya;', 7],
    [42.0, 53.2, 'غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ', 'Gairil-magḍūbi ʿalaihim wa laḍ-ḍāllīn', 'bukan (jalan) mereka yang dimurkai, dan bukan (pula jalan) mereka yang sesat.', 7]
  ];
  const css = document.createElement('style');
  css.textContent = '#adzanBox{position:relative}#fatihahStop{display:none;position:absolute;top:6px;right:8px;pointer-events:auto;cursor:pointer;touch-action:manipulation;border:1.5px solid rgba(255,255,255,.5);background:rgba(185,28,28,.9);color:#fff;font-weight:900;font-size:12px;border-radius:12px;padding:5px 10px}#adzanOverlay.fatihah #fatihahStop{display:block}#adzanOverlay.fatihah #adzanBox{border-color:#34d399;box-shadow:0 0 28px rgba(52,211,153,.4)}#adzanOverlay.fatihah #adzanTitle{color:#6ee7b7}#adzanOverlay.fatihah #adzanTrans{font-size:15px;color:#fde68a}';
  document.head.appendChild(css);
  const box = document.getElementById('adzanBox');
  if (box && !document.getElementById('fatihahStop')) {
    const b = document.createElement('button'); b.id = 'fatihahStop'; b.textContent = '✕ Tutup';
    const stop = e => { e.stopPropagation(); e.preventDefault(); G.stopFatihah(); };
    b.addEventListener('click', stop); b.addEventListener('touchstart', stop, {passive: false});
    box.appendChild(b);
  }
  let F = null;
  G.stopFatihah = function(){
    const s = this.state; if (!F) return;
    const f = F; F = null; s.fatihahActive = false;
    cancelAnimationFrame(f.raf); f.timers.forEach(clearTimeout);
    try { f.au.pause(); f.au.removeEventListener('ended', f.end); } catch (_) {}
    const o = document.getElementById('adzanOverlay'); if (o) o.classList.remove('active', 'fatihah');
  };
  G.playFatihah = function(){
    const s = this.state;
    if (s.fatihahActive) { this.stopFatihah(); return; }
    if (s.adzanActive) { this.showToast('🕌 Adzan sedang berlangsung'); return; }
    const au = document.getElementById('fatihahAudio'); if (!au) { this.showToast('Audio Al-Fatihah tidak ditemukan'); return; }
    try { this.closeSholat(); } catch (_) {}
    const o = document.getElementById('adzanOverlay'), t = document.getElementById('adzanTitle'),
          ar = document.getElementById('adzanArab'), st = document.getElementById('adzanSubtitle'), tr = document.getElementById('adzanTrans');
    ar.textContent = st.textContent = tr.textContent = '';
    t.textContent = '📖 SURAT AL-FATIHAH';
    o.classList.add('active', 'fatihah'); s.fatihahActive = true;
    const fx = (el, v) => { el.textContent = v; el.classList.remove('fx'); void el.offsetWidth; el.classList.add('fx'); };
    const f = F = {au, raf: 0, timers: [], mode: 'lead', t0: 0, shown: -2};
    f.end = () => G.stopFatihah();
    au.addEventListener('ended', f.end);
    const loop = () => {
      if (F !== f) return;
      const time = f.mode === 'audio' ? au.currentTime : (f.mode === 'timer' ? (performance.now() - f.t0) / 1000 : -1);
      let idx = -1;
      for (let i = 0; i < FAT.length; i++) if (time >= FAT[i][0] && time < FAT[i][1]) { idx = i; break; }
      if (idx !== f.shown) {
        f.shown = idx; const c = FAT[idx];
        if (c) { fx(ar, c[2]); fx(st, c[3]); fx(tr, c[4]); t.textContent = c[5] ? '📖 AL-FATIHAH • AYAT ' + c[5] + ' dari 7' : '📖 SURAT AL-FATIHAH'; }
      }
      const total = (isFinite(au.duration) && au.duration > 0) ? au.duration : 53;
      if (time >= total - 0.05) { G.stopFatihah(); return; }
      f.raf = requestAnimationFrame(loop);
    };
    try { au.currentTime = 0; } catch (_) {}
    au.volume = 1;
    au.addEventListener('playing', function onP(){ au.removeEventListener('playing', onP); if (F === f) f.mode = 'audio'; });
    let p; try { p = au.play(); } catch (e) { p = null; }
    if (p && p.catch) p.catch(() => { if (F === f) { f.mode = 'timer'; f.t0 = performance.now(); } });
    f.timers.push(setTimeout(() => { if (F === f && f.mode === 'lead') { f.mode = 'timer'; f.t0 = performance.now(); } }, 2500));
    f.raf = requestAnimationFrame(loop);
  };
  const oAdzan = G.playAdzan;
  if (oAdzan) G.playAdzan = function(){ if (this.state.fatihahActive) this.stopFatihah(); return oAdzan.apply(this, arguments); };

  /* ---------- 2. SEMUA BANGUNAN TIDAK BISA DITEMBUS ---------- */
  function autoCollide(){
    const s = S(), sc = s.scene, cols = s.collidables;
    const doors = cols.filter(c => c.isDoor);
    const inRect = (c, x, z, mg) => Math.abs(x - c.position.x) <= (c.w || .5) + mg && Math.abs(z - c.position.z) <= (c.d || .5) + mg;
    const covered = (x, z) => { for (let i = 0; i < cols.length; i++) { const c = cols[i]; if (!c.isDoor && inRect(c, x, z, 0.06)) return true; } return false; };
    const clear = [[-2.4, 2.4, -9, 24]];            // jalur spawn & gerbang
    let added = 0;
    const kids = sc.children.slice();
    kids.forEach(m => {
      if (!m.isMesh || !m.visible) return;
      const g = m.geometry; if (!g || g.type !== 'BoxGeometry' || !g.parameters) return;
      const mat = m.material; if (mat && !Array.isArray(mat) && mat.transparent && mat.opacity < 0.6) return;
      if (Math.abs(m.rotation.x) > 0.05 || Math.abs(m.rotation.z) > 0.05) return;
      let w = g.parameters.width * Math.abs(m.scale.x), h = g.parameters.height * Math.abs(m.scale.y), d = g.parameters.depth * Math.abs(m.scale.z);
      const ry = ((m.rotation.y % Math.PI) + Math.PI) % Math.PI;
      if (Math.abs(ry - Math.PI / 2) < 0.05) { const q = w; w = d; d = q; } else if (ry > 0.05 && Math.abs(ry - Math.PI) > 0.05) return;
      const y = m.position.y, top = y + h / 2, bot = y - h / 2;
      if (h < 0.8 || bot > 0.35 || top < 0.95) return;
      if (Math.min(w, d) < 0.12 || Math.max(w, d) < 0.4 || w > 140 || d > 140) return;
      if (top < 1.6 && Math.min(w, d) < 0.3) return;
      const x = m.position.x, z = m.position.z, hw = w / 2, hd = d / 2;
      if (clear.some(r => x + hw > r[0] && x - hw < r[1] && z + hd > r[2] && z - hd < r[3])) return;
      if (doors.some(c => Math.abs(x - c.position.x) < hw + (c.w || .5) + 0.6 && Math.abs(z - c.position.z) < hd + (c.d || .5) + 0.6)) return;
      const long = Math.max(w, d), n = Math.max(2, Math.ceil(long / 0.9) + 1); let cv = 0;
      for (let i = 0; i < n; i++) {
        const k = (i / (n - 1) - 0.5) * (long - 0.2);
        if (covered(w >= d ? x + k : x, w >= d ? z : z + k)) cv++;
      }
      if (cv / n >= 0.35) return;
      cols.push({position: {x, z}, w: hw, d: hd, _auto: true}); added++;
    });
    console.info('[AlHijrah] collider otomatis ditambahkan:', added);
  }
  const oIW = G.initWorld;
  G.initWorld = function(){
    const r = oIW.apply(this, arguments);
    try { autoCollide(); } catch (e) { console.warn('autoCollide', e); }
    return r;
  };
  /* cegah "tembus tembok" saat lag: batasi langkah per frame */
  const oUP = G.updatePlayer;
  if (oUP) G.updatePlayer = function(dt){ return oUP.call(this, Math.min(dt, 0.035)); };
})();

