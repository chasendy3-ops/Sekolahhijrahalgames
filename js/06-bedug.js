
(function(){
  const btn = document.getElementById('bedugBtn');
  let ac = null, combo = 0, comboT = 0, lastHit = 0;

  function sound(vol){
    try{
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = ac || new AC(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime, v = vol == null ? 1 : vol, out = ac.createGain();
      out.gain.value = 0.9 * v; out.connect(ac.destination);
      const tone = (type, f0, f1, dur, g0) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
        g.gain.setValueAtTime(g0, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
      };
      tone('sine', 118, 52, 1.7, 0.95);
      tone('sine', 190, 96, 0.9, 0.45);
      tone('triangle', 260, 120, 0.35, 0.22);
      const len = Math.floor(ac.sampleRate * 0.14), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const n = ac.createBufferSource(), f = ac.createBiquadFilter(), ng = ac.createGain();
      n.buffer = buf; f.type = 'lowpass'; f.frequency.value = 520; ng.gain.value = 0.7;
      n.connect(f); f.connect(ng); ng.connect(out); n.start(t);
    }catch(_){}
  }

  function hit(b, vol){
    b.hitT = performance.now();
    sound(vol);
  }

  Game.hitBedug = function(){
    const s = this.state; if (!s || !s.bedugs || !s.bedugs.length) return;
    const now = performance.now();
    if (now - lastHit < 380) return;
    lastHit = now;
    const near = this.nearBedug();
    if (!near) return;
    hit(near, 1);
    combo = (now - comboT < 4500) ? combo + 1 : 1; comboT = now;
    if (combo === 1) this.showToast('🥁 Dug...!');
    else if (combo === 2) this.showToast('🥁 Dug... dug...!');
    else if (combo >= 3) {
      this.showToast('🥁 DUG! DUG! DUG! Bedug menggema — saatnya bangun & bersiap sholat 🕌');
      if (s.sleeping && this.wakeUp) this.wakeUp();
      combo = 0;
    }
  };
  Game.nearBedug = function(){
    const s = this.state; if (!s || !s.bedugs || !s.playerObj) return null;
    const p = s.playerObj.position; let best = null, bd = 4.4;
    s.bedugs.forEach(b => { const d = Math.hypot(p.x - b.x, p.z - b.z); if (d < bd) { bd = d; best = b; } });
    return best;
  };
  /* bedug otomatis sebelum adzan (3x) */
  Game.bedugSequence = function(n, quiet){
    const s = this.state; if (!s || !s.bedugs || !s.bedugs.length) return;
    const b = s.bedugs[0];
    for (let i = 0; i < n; i++) setTimeout(() => hit(b, quiet ? 0.55 : 1), i * 900);
  };
  const origAdzan = Game.playAdzan;
  if (origAdzan) Game.playAdzan = function(name, type){
    if (!this.state.adzanActive) this.bedugSequence(3, true);
    return origAdzan.apply(this, arguments);
  };
  const origInteract = Game.tryInteract;
  Game.tryInteract = function(){
    const s = this.state;
    if (!s.dialogActive && !s.introActive && !s.currentActivity && !s.nearBed && !s.nearPlayer && !s.nearNPC && this.nearBedug()) { this.hitBedug(); return; }
    return origInteract.apply(this, arguments);
  };

  btn.addEventListener('click', () => Game.hitBedug());
  btn.addEventListener('touchstart', e => { e.preventDefault(); Game.hitBedug(); }, {passive:false});
  document.addEventListener('keydown', e => {
    const tg = e.target && e.target.tagName;
    if (tg === 'INPUT' || tg === 'TEXTAREA') return;
    if (e.key && e.key.toLowerCase() === 'b') Game.hitBedug();
  });

  /* animasi bedug + tombol + ayam */
  let last = performance.now(), acc = 0;
  function loop(now){
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const s = Game.state; if (!s || !s.scene) return;
    if (s.bedugs) s.bedugs.forEach(b => {
      let rx = -1.0, sc = 1;
      if (b.hitT > 0) {
        const t = (now - b.hitT) / 1000;
        if (t < 0.09) rx = -1.0 + (0.7 * t / 0.09);
        else if (t < 0.5) { rx = -0.3 - 0.7 * ((t - 0.09) / 0.41); }
        else b.hitT = -1;
        if (t < 0.3) sc = 1 + 0.045 * Math.exp(-t * 14) * Math.cos(t * 55);
      }
      b.beater.rotation.x = rx;
      b.drum.scale.set(1, sc, sc);
    });
    acc += dt;
    if (acc > 0.15) {
      acc = 0;
      const show = !!(s.started && !s.paused && !s.sleeping && !s.dialogActive && !s.introActive && s.playerObj && Game.nearBedug());
      btn.classList.toggle('show', show);
    }
    if (s._chickens && !s.paused) s._chickens.forEach(c => {
      c.t -= dt;
      const p = c.g.position;
      if (c.mode === 'walk') {
        const dx = c.tx - p.x, dz = c.tz - p.z, d = Math.hypot(dx, dz);
        if (d < 0.15) { c.mode = 'peck'; c.t = 1.5 + Math.random() * 3; }
        else { p.x += dx / d * c.speed * dt; p.z += dz / d * c.speed * dt; c.g.rotation.y = Math.atan2(dx, dz); c.body.position.y = 0.38 + Math.abs(Math.sin(now / 90)) * 0.03; }
      } else {
        c.g.children[1].position.y = 0.66 + (Math.sin(now / 110 + c.speed * 9) > 0.4 ? -0.18 : 0);
        c.g.children[1].position.z = 0.26 + (Math.sin(now / 110 + c.speed * 9) > 0.4 ? 0.12 : 0);
        if (c.t <= 0) { c.mode = 'walk'; c.tx = 20 + Math.random() * 36; c.tz = 20.5 + Math.random() * 8; c.g.children[1].position.set(0, 0.66, 0.26); }
      }
    });
  }
  requestAnimationFrame(loop);
})();
