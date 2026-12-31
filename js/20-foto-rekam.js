
(() => {
  const $ = id => document.getElementById(id);
  const bar = $('shotBar'), view = $('shotView'), media = $('shotMedia'), rec = $('shotRec');
  let file = null, url = '', recorder = null, timer = 0;
  const toast = m => window.Game.showToast(m);
  const gameCanvas = () => { const s = window.Game.state; return s.started && s.renderer && s.playerObj ? s.renderer.domElement : null; };
  const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

  const btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'shotBtn'; btn.className = 'iconbtn'; btn.textContent = '📸 SCREENSHOT';
  btn.onclick = () => { bar.hidden = !bar.hidden && !recorder; };
  document.querySelector('.topbtns').appendChild(btn);

  function show(blob, name) {
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    file = new File([blob], name, {type: blob.type});
    const video = blob.type.startsWith('video');
    const el = document.createElement(video ? 'video' : 'img');
    el.src = url;
    if (video) { el.controls = true; el.playsInline = true; } else el.alt = 'Hasil screenshot';
    media.replaceChildren(el);
    $('shotDown').href = url; $('shotDown').download = name;
    $('shotShare').hidden = !(navigator.canShare && navigator.canShare({files:[file]}));
    view.hidden = false;
  }
  $('shotPhoto').onclick = () => {
    const c = gameCanvas();
    if (!c) { toast('❌ Masuk ke dalam game dulu'); return; }
    const s = window.Game.state;
    s.renderer.render(s.scene, s.camera);   // gambar ulang tepat sebelum ditangkap
    c.toBlob(b => b ? show(b, 'al-hijrah-' + stamp() + '.png') : toast('❌ Gagal mengambil foto'), 'image/png');
  };
  function stop() { if (recorder && recorder.state !== 'inactive') recorder.stop(); }
  function start() {
    const c = gameCanvas();
    if (!c) { toast('❌ Masuk ke dalam game dulu'); return; }
    if (!window.MediaRecorder || !c.captureStream) { toast('❌ Browser ini belum mendukung rekam video'); return; }
    let stream;
    try {
      stream = c.captureStream(30);
      const type = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
      const r = new MediaRecorder(stream, type ? {mimeType:type, videoBitsPerSecond:5000000} : undefined);
      const parts = [];
      r.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      r.onstop = () => {
        clearInterval(timer); stream.getTracks().forEach(t => t.stop()); recorder = null;
        rec.classList.remove('rec'); rec.textContent = '⏺ Rekam';
        const mime = (r.mimeType || type || 'video/webm').split(';')[0];
        if (parts.length) show(new Blob(parts, {type:mime}), 'al-hijrah-' + stamp() + (mime.includes('mp4') ? '.mp4' : '.webm'));
        else toast('❌ Video kosong, coba rekam lagi');
      };
      r.start(1000);
      recorder = r;
    } catch (e) {
      if (stream) stream.getTracks().forEach(t => t.stop());
      toast('❌ Rekaman tidak bisa dimulai'); return;
    }
    const t0 = Date.now();
    const tick = () => {
      const n = Math.floor((Date.now() - t0) / 1000);
      rec.textContent = '⏹ Stop ' + Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
      if (n >= 180) stop();   // batas 3 menit agar memori HP aman
    };
    rec.classList.add('rec'); tick(); timer = setInterval(tick, 500);
  }
  rec.onclick = () => recorder ? stop() : start();
  $('shotClose').onclick = () => { stop(); bar.hidden = true; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  $('shotShare').onclick = () => navigator.share({files:[file]}).catch(e => { if (e.name !== 'AbortError') toast('❌ Gagal membagikan. Pakai tombol Download.'); });
  $('shotDone').onclick = () => { view.hidden = true; media.replaceChildren(); };
})();
