
/* =====================================================================
   PATCH AL HIJRAH — Kampung • Panggung Hadroh • Audio Mic+Musik • Kaos
   (dipasang tepat sebelum _mergeStatic agar objek statis ikut digabung)
   ===================================================================== */
(function(){
  const G = (typeof Game !== 'undefined') ? Game : window.Game; if (!G) return;
  const rnd = (function(seed){ return function(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; })(20261204);
  const S = () => G.state;
  const bx = (w, h, d) => G._getBoxGeo(w, h, d);
  const cy = (rt, rb, h, seg) => G._cgeo('hj_' + rt + '_' + rb + '_' + h + '_' + (seg || 10), () => new THREE.CylinderGeometry(rt, rb, h, seg || 10));
  function mk(parent, geo, color, x, y, z, rx, ry, rz){
    const m = new THREE.Mesh(geo, G._getMat(color));
    m.position.set(x, y, z); if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
    m.castShadow = true; parent.add(m); return m;
  }
  function col(x, z, w, d){ S().collidables.push({position: {x, z}, w, d}); }
  function crescent(x, y, z, sc, color){
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.36 * sc, 0.07 * sc, 6, 16, Math.PI * 1.7), G._getMat(color || 0xd4af37));
    m.position.set(x, y, z); m.rotation.z = Math.PI * 0.15; m.castShadow = true; S().scene.add(m); return m;
  }
  const anim = {swings: [], seesaws: [], merry: [], goats: [], flags: []};
  const GOLD = 0xd4af37, TEAL = 0x0f766e, CREAM = 0xf5ecd0, WOOD = 0x8b5a2b, BAMBOO = 0xc9a64a, STRAW = 0xd0a94a;

  /* ---------- tekstur ---------- */
  function canvasTex(w, h, draw, rx, ry){
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rx) t.repeat.set(rx, ry || 1);
    try { t.anisotropy = 4; } catch (_) {}
    return t;
  }
  function decal(w, d, x, z, tex, y, rot){
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5}));
    m.rotation.x = -Math.PI / 2; if (rot) m.rotation.z = rot; m.position.set(x, y || 0.04, z); m.receiveShadow = true; m.userData.noMerge = true;
    S().scene.add(m); return m;
  }

  /* ---------- tanah, jalan, paving ---------- */
  function buildTerrain(){
    // 1) hamparan rumput bunga + rumput tinggi (dekorasi tanah luas)
    const meadow = canvasTex(1024, 1024, (c, W, H) => {
      const wrap = (x, y, r, fn) => [0, W, -W].forEach(dx => [0, H, -H].forEach(dy => { if (x + dx > -r && x + dx < W + r && y + dy > -r && y + dy < H + r) fn(x + dx, y + dy); }));
      for (let i = 0; i < 90; i++) { const x = rnd() * W, y = rnd() * H, r = 30 + rnd() * 70; wrap(x, y, r, (X, Y) => { const g = c.createRadialGradient(X, Y, 0, X, Y, r); const k = rnd(); const rgb = k < .4 ? '255,214,120' : (k < .7 ? '60,140,50' : '150,205,90'); g.addColorStop(0, 'rgba(' + rgb + ',.22)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); }); }
      c.lineWidth = 1.4;
      for (let i = 0; i < 2600; i++) { const x = rnd() * W, y = rnd() * H, l = 5 + rnd() * 9, a = -1.57 + (rnd() - .5) * 1.2; c.strokeStyle = rnd() < .5 ? 'rgba(46,110,36,.7)' : 'rgba(168,222,104,.65)'; wrap(x, y, 12, (X, Y) => { c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); c.stroke(); }); }
      const fl = ['#ffffff', '#ffe45c', '#ff9ec4', '#c9a4ff', '#ff8a5c'];
      for (let i = 0; i < 320; i++) { const x = rnd() * W, y = rnd() * H, k = fl[(rnd() * fl.length) | 0]; wrap(x, y, 6, (X, Y) => { c.fillStyle = k; c.beginPath(); c.arc(X, Y, 1.8 + rnd() * 1.4, 0, 7); c.fill(); c.fillStyle = '#f6c200'; c.beginPath(); c.arc(X, Y, .8, 0, 7); c.fill(); }); }
    }, 13, 13);
    const mm = decal(300, 300, 0, 0, meadow, 0.016); mm.material.polygonOffsetFactor = -1.2;

    // 2) (aspal & trotoar dihapus: jalan kampung kembali berupa tanah)

    // 3) paving halaman: gerbang → halaman sekolah (pola bata hijau-krem)
    const paving = canvasTex(256, 256, (c, W, H) => {
      c.fillStyle = '#d8c7a2'; c.fillRect(0, 0, W, H);
      for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) {
        const off = (r % 2) * 16, k = (r + q) % 7; c.fillStyle = k === 0 ? '#2f8f6a' : (k === 3 ? '#c99a54' : (rnd() < .5 ? '#cdb78b' : '#e3d3ae'));
        c.fillRect(q * 32 + off - 32 + 1, r * 32 + 1, 30, 30);
      }
      c.strokeStyle = 'rgba(80,60,30,.35)'; c.lineWidth = 2;
      for (let r = 0; r <= 8; r++) { c.beginPath(); c.moveTo(0, r * 32); c.lineTo(W, r * 32); c.stroke(); }
    }, 1, 4.6);
    /* jalan keramik + list biru dihapus */

    // 4) jalan setapak baru menuju taman bermain & saung
    G._dirtStrip(3, 31, 26, 2.6, false);        // gerbang → taman bermain
    G._dirtStrip(-24, 47, 46, 2.4, true);       // lorong selatan barat
    G._dirtStrip(27, 47, 48, 2.4, true);        // lorong selatan timur
    G._dirtStrip(32, 51, 8, 2.2, false);        // ke saung timur
    G._dirtStrip(89.75, 14, 7.5, 2.4, true);     // jalan kampung -> jembatan parit
    G._dirtStrip(92.5, 34, 34, 2.4, false);      // jembatan -> gubuk -> taman bermain
    for (let i = 0; i < 7; i++) G.dBox(-33 + i * 1.5, 0.07, 49.6 + Math.sin(i) * .3, 0.7, 0.07, 0.55, 0xbdb6a3, 0, rnd() * 3);
  }

  /* ---------- gapura, lampu, umbul-umbul ---------- */
  function gapura(x){
    const z0 = 14;
    [-1, 1].forEach(sd => {
      const z = z0 + sd * 5.2;
      G.dBox(x, 0.35, z, 1.9, 0.7, 1.9, 0xe9e1c8); G.dBox(x, 3.2, z, 1.3, 5.4, 1.3, 0xfaf6e8);
      G.dBox(x, 2.0, z, 1.42, 0.5, 1.42, TEAL); G.dBox(x, 4.4, z, 1.42, 0.35, 1.42, GOLD);
      G.dBox(x, 6.1, z, 1.6, 0.35, 1.6, GOLD); G.dSph(x, 6.8, z, 0.62, TEAL, false, 1, 1.15, 1);
      G.dCyl(x, 7.7, z, 0.04, 0.07, 0.8, GOLD, 8); col(x, z, 1.1, 1.1);
    });
    G.dBox(x, 6.6, z0, 1.3, 1.1, 12.6, 0xfaf6e8); G.dBox(x, 7.3, z0, 1.5, 0.28, 12.9, GOLD); G.dBox(x, 6.0, z0, 1.5, 0.22, 12.7, TEAL);
    G.dSign(x, 6.6, z0, 9.6, 1.5, [{t: 'SELAMAT DATANG', size: 46, glow: '#fde68a', color: '#fffbeb'}, {t: 'KAMPUNG AL HIJRAH', size: 40, color: '#fcd34d'}], {bg: ['#0f766e', '#064e3b'], border: '#d4af37', rotY: Math.PI / 2});
    G.dSph(x, 8.0, z0, 0.9, TEAL, false, 1, 0.9, 1); crescent(x, 9.2, z0, 1.2, GOLD);
  }
  function streetLamp(x, z){
    G.dCyl(x, 2.2, z, 0.07, 0.11, 4.4, 0x14532d, 8); G.dBox(x, 0.1, z, 0.5, 0.2, 0.5, 0x0b3b2b);
    G.dBox(x, 4.45, z, 0.78, 0.12, 0.78, GOLD); G.dGlow(x, 4.25, z, 0.5, 0.42, 0.5, 0xffd58a);
    G.dBox(x, 4.0, z, 0.58, 0.08, 0.58, GOLD); _hipTop(x, 4.5, z);
  }
  function _hipTop(x, y, z){ G._hip(x, y, z, 0.5, 0.5, 0.45, TEAL, 0.05); G.dSph(x, y + 0.5, z, 0.07, GOLD); }
  function bunting(x1, x2, z, y){
    const cols = [0x0f766e, 0xfafafa, 0xd4af37, 0xc0392b, 0x1e5a99]; const n = Math.round(Math.abs(x2 - x1) / 0.9); const dx = (x2 - x1) / n;
    for (let i = 0; i <= n; i++) {
      const t = i / n, sag = Math.sin(t * Math.PI) * 0.55;
      G.dBox(x1 + dx * i, y - sag, z, 0.14, 0.14, 0.14, 0x5a4630);
      G.dBox(x1 + dx * i, y - sag - 0.3, z, 0.3, 0.3, 0.02, cols[i % cols.length], 0, 0, Math.PI / 4);
    }
  }
  function buildRoadside(){
    gapura(-72); gapura(78);
    const xs = []; for (let x = -64; x <= 74; x += 14) if (Math.abs(x) > 17) xs.push(x);
    xs.forEach(x => streetLamp(x, 19.7));
    for (let i = 0; i < xs.length - 1; i++) if (xs[i + 1] - xs[i] === 14) bunting(xs[i], xs[i + 1], 19.7, 4.0);
    // pagar tanaman bunga di sepanjang tepi jalan selatan
    for (let x = -66; x <= 76; x += 9.5) if (Math.abs(x) > 14) G._flowers(x + 4, 18.9, 5, 0.9);
  }

  /* ---------- taman bermain: ayunan, perosotan, jungkat-jungkit, komidi putar ---------- */
  function swingSet(x, z, n){
    const g = new THREE.Group(); g.position.set(x, 0, z); S().scene.add(g);
    const W = 2.6 + n * 1.1;
    [-1, 1].forEach(sd => [-1, 1].forEach(fz => mk(g, cy(0.07, 0.07, 3.5, 8), 0xc0392b, sd * W / 2, 1.6, fz * 0.45, -fz * 0.26, 0, 0)));
    mk(g, cy(0.08, 0.08, W + 0.4, 8), 0xc0392b, 0, 3.2, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < n; i++) {
      const px = (i - (n - 1) / 2) * 1.2, piv = new THREE.Group(); piv.position.set(px, 3.15, 0); g.add(piv);
      [-0.28, 0.28].forEach(o => mk(piv, cy(0.012, 0.012, 2.3, 4), 0x444444, o, -1.15, 0));
      mk(piv, bx(0.7, 0.07, 0.3), i % 2 ? GOLD : 0x0f766e, 0, -2.3, 0);
      anim.swings.push({piv, ph: i * 1.7 + x, amp: 0.45 + (i % 2) * 0.1});
    }
    col(x, z, W / 2 + 0.3, 1.1);
  }
  function slide(x, z){
    G.dBox(x, 1.9, z - 1.2, 1.5, 0.12, 1.5, 0x8b5a2b);
    [[-.65, -1.85], [.65, -1.85], [-.65, -.55], [.65, -.55]].forEach(([a, b]) => G.dCyl(x + a, 0.95, z + b, 0.06, 0.06, 1.9, 0x1e5a99, 8));
    G.dBox(x, 2.45, z - 1.9, 1.5, 0.9, 0.08, 0xd4af37);
    for (let i = 0; i < 6; i++) G.dBox(x, 0.2 + i * 0.3, z - 2.15 - 0.0, 0.8, 0.06, 0.12, 0xf5ecd0);
    G.dBox(x, 1.05, z + 0.9, 0.95, 0.08, 3.35, 0xe2e8f0, 0.5);
    [-0.5, 0.5].forEach(o => G.dBox(x + o, 1.18, z + 0.9, 0.07, 0.2, 3.35, 0x0f766e, 0.5));
    G._hip(x, 2.0, z - 1.2, 1.3, 1.3, 0.9, 0xc0392b, 0.1);
    col(x, z - 0.5, 1.0, 2.2);
  }
  function seesaw(x, z){
    const piv = new THREE.Group(); piv.position.set(x, 0.62, z); S().scene.add(piv);
    mk(piv, bx(4.2, 0.12, 0.5), 0xd4af37, 0, 0.12, 0); mk(piv, bx(0.5, 0.35, 0.5), 0x0f766e, -1.7, 0.3, 0); mk(piv, bx(0.5, 0.35, 0.5), 0x0f766e, 1.7, 0.3, 0);
    mk(piv, cy(0.04, 0.04, 0.5, 6), 0x333333, -1.7, 0.55, 0.0); mk(piv, cy(0.04, 0.04, 0.5, 6), 0x333333, 1.7, 0.55, 0);
    G.dBox(x, 0.3, z, 0.25, 0.6, 1.0, 0x555555); G.dBox(x, 0.1, z, 0.9, 0.2, 1.4, 0x777777);
    anim.seesaws.push({piv, ph: x});
  }
  function merryGoRound(x, z){
    const g = new THREE.Group(); g.position.set(x, 0, z); S().scene.add(g);
    mk(g, cy(0.12, 0.2, 0.5, 8), 0x444444, 0, 0.25, 0);
    const disc = new THREE.Group(); disc.position.y = 0.55; g.add(disc);
    const cs = [0xc0392b, 0xfafafa, 0x0f766e, 0xd4af37];
    for (let i = 0; i < 4; i++) {
      const sec = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.12, 12, 1, false, i * Math.PI / 2, Math.PI / 2), G._getMat(cs[i]));
      sec.castShadow = true; disc.add(sec);
      const a = (i + .5) * Math.PI / 2; mk(disc, cy(0.035, 0.035, 0.9, 6), 0xdddddd, Math.sin(a) * 1.2, 0.5, Math.cos(a) * 1.2);
    }
    mk(disc, cy(0.05, 0.05, 1.0, 6), 0xdddddd, 0, 0.5, 0);
    anim.merry.push({disc}); col(x, z, 1.6, 1.6);
  }
  function playground(px, pz){
    G.dCyl(px, 0.04, pz, 10.5, 10.5, 0.08, 0xe6d3a1, 28);              // hamparan pasir
    G.dCyl(px, 0.02, pz, 11.2, 11.2, 0.04, 0xb08a4f, 28);
    for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; G.dBox(px + Math.cos(t) * 10.5, 0.17, pz + Math.sin(t) * 10.5, 1.65, 0.3, 0.3, a % 2 ? 0x8b5a2b : 0x6b4423, 0, -t); }
    swingSet(px - 4.5, pz - 4, 2); swingSet(px + 4.2, pz - 4.4, 3);
    slide(px - 4.6, pz + 3.2); seesaw(px + 4.4, pz + 3.4); merryGoRound(px + 0.2, pz + 3.2);
    G.dSign(px, 3.5, pz - 9.2, 6.2, 1.1, [{t: '🛝 TAMAN BERMAIN AL HIJRAH', size: 38, color: '#fffbeb', glow: '#fde68a'}], {bg: ['#0f766e', '#064e3b'], border: '#d4af37'});
    G.dCyl(px - 2.6, 1.75, pz - 9.2, 0.09, 0.09, 3.5, 0x5a3a1c, 8); G.dCyl(px + 2.6, 1.75, pz - 9.2, 0.09, 0.09, 3.5, 0x5a3a1c, 8);
    [[-8, 7.5], [8, 7.5], [-9.5, -2], [9.5, -2]].forEach(([a, b]) => { G.dBox(px + a, 0.5, pz + b, 1.7, 0.45, 0.6, 0x8b5a2b); G.dBox(px + a, 0.92, pz + b + 0.22, 1.7, 0.4, 0.1, 0x0f766e); });
    [[-9.6, 5], [9.6, 5], [0, 9.8]].forEach(([a, b]) => G._tree(px + a * 1.2, pz + b * 1.1, 1.05));
    [[-6, 9], [6, 9], [-10, 0], [10, 0]].forEach(([a, b]) => G._flowers(px + a, pz + b, 6, 1.1));
  }

  /* ---------- saung (gazebo bambu beratap rumbia) ---------- */
  function saung(x, z, big){
    const w = big ? 7.0 : 5.4, d = big ? 5.4 : 4.4, hx = w / 2, hz = d / 2;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
      G.dCyl(x + a * (hx - 0.2), 0.22, z + b * (hz - 0.2), 0.1, 0.1, 0.44, 0x6b4a2a, 8);
      G.dCyl(x + a * hx, 1.9, z + b * hz, 0.1, 0.12, 3.3, BAMBOO, 8); col(x + a * hx, z + b * hz, 0.3, 0.3);
    });
    G.dBox(x, 0.48, z, w, 0.14, d, 0xb98a55);
    for (let i = -hx + 0.5; i < hx; i += 0.7) G.dBox(x + i, 0.56, z, 0.05, 0.02, d - 0.1, 0x8f6a3a);
    G.dBox(x, 0.2, z + hz + 0.65, 1.8, 0.16, 0.6, 0x9b7a4a); G.dBox(x, 0.36, z + hz + 0.25, 1.8, 0.16, 0.5, 0xa9855a);
    [[0, -hz], [-hx, 0], [hx, 0]].forEach(([a, b]) => {
      const alongX = a === 0; G.dBox(x + a, 1.15, z + b, alongX ? w : 0.09, 0.09, alongX ? 0.09 : d, 0xb99443);
      G.dBox(x + a, 1.65, z + b, alongX ? w : 0.09, 0.09, alongX ? 0.09 : d, 0xb99443);
    });
    [-hx, hx].forEach(a => { G.dBox(x + a, 1.15, z + hz - 0.9, 0.09, 0.09, 1.7, 0xb99443); });
    G.dBox(x, 3.45, z - hz, w + 0.2, 0.14, 0.14, 0x7a5a33); G.dBox(x, 3.45, z + hz, w + 0.2, 0.14, 0.14, 0x7a5a33);
    G.dBox(x - hx, 3.45, z, 0.14, 0.14, d + 0.2, 0x7a5a33); G.dBox(x + hx, 3.45, z, 0.14, 0.14, d + 0.2, 0x7a5a33);
    G._hip(x, 3.5, z, hx + 1.0, hz + 0.9, big ? 2.3 : 1.9, STRAW, 0.08);
    G._hip(x, 3.42, z, hx + 1.12, hz + 1.02, 0.22, 0x8f6b2a, 0.99);
    G.dCyl(x, 3.5 + (big ? 2.3 : 1.9) + 0.2, z, 0.04, 0.09, 0.5, GOLD, 8); crescent(x, 3.5 + (big ? 2.3 : 1.9) + 0.75, z, 0.9, GOLD);
    G.dBox(x, 0.6, z + 0.2, w * 0.55, 0.03, d * 0.55, TEAL); G.dBox(x, 0.615, z + 0.2, w * 0.55 - 0.3, 0.02, d * 0.55 - 0.3, 0xf5ecd0);
    G.dBox(x - 0.5, 0.85, z - 0.4, 0.9, 0.5, 0.6, 0x5a3a1c); G.dBox(x - 0.5, 1.12, z - 0.4, 0.95, 0.06, 0.65, 0x7a5230);
    G.dBox(x + 0.9, 0.82, z + 0.3, 0.35, 0.18, 0.3, 0x5a3a1c);
    G.dCyl(x, 3.0, z, 0.012, 0.012, 0.9, 0x333333, 4); G.dGlow(x, 2.45, z, 0.36, 0.46, 0.36, 0xffd27a);
    G.dBox(x, 2.18, z, 0.45, 0.08, 0.45, GOLD);
    G._flowers(x - hx - 0.9, z + hz, 4, 0.8); G._flowers(x + hx + 0.9, z + hz, 4, 0.8);
  }

  /* ---------- rumah kampung, warung, kambing ---------- */
  function rumah(x, z, wall, roof, name){
    const w = 7, d = 5.6, h = 3.1;
    G.dBox(x, 0.2, z, w + 0.5, 0.4, d + 0.5, 0xcfc6b0); G.dBox(x, 0.4 + h / 2, z, w, h, d, wall);
    G.dBox(x, 0.45, z + d / 2 + 0.01, w + 0.1, 0.3, 0.1, 0x7a6a50);
    col(x, z, w / 2 + 0.4, d / 2 + 0.4);
    G._hip(x, 3.4, z, w / 2 + 1.0, d / 2 + 0.9, 2.1, roof, 0.1); G.dBox(x, 5.55, z, 2.2, 0.15, 0.3, 0x5a2a1a);
    crescent(x, 5.95, z, 0.9, GOLD);
    G.dBox(x - 1.3, 1.5, z + d / 2 + 0.06, 1.2, 2.2, 0.12, 0x4a2c14); G.dBox(x - 1.3, 1.5, z + d / 2 + 0.14, 0.16, 2.0, 0.04, GOLD);
    G.dWindowZ(x + 1.8, 2.1, z + d / 2 + 0.04, 1.5, 1.2, 0x9fe8ff, 0x0b6b50);
    G.dBox(x, 3.1, z + d / 2 + 1.0, w * 0.55, 0.12, 2.0, roof, -0.2);
    [-1, 1].forEach(sd => G.dCyl(x + sd * w * 0.25, 1.45, z + d / 2 + 1.7, 0.07, 0.07, 2.2, 0x6b4423, 8));
    G.dBox(x, 0.5, z + d / 2 + 1.3, w * 0.58, 0.14, 1.4, 0xd9cfb4);
    G.dSign(x, 2.0, z + d / 2 + 0.2, 1.4, 0.4, [{t: name, size: 34, color: '#fff'}], {bg: ['#0f766e', '#064e3b'], border: '#d4af37', round: 8}).position.y = 3.05;
    for (let i = -3; i <= 3; i++) { G.dBox(x + i * 1.1, 0.5, z + d / 2 + 3.4, 0.14, 0.9, 0.08, 0xf5ecd0); G.dBox(x + i * 1.1, 0.96, z + d / 2 + 3.4, 0.14, 0.14, 0.14, GOLD); }
    G.dBox(x, 0.7, z + d / 2 + 3.4, w, 0.08, 0.08, 0xf5ecd0);
    G._flowers(x - 2.6, z + d / 2 + 2.3, 5, 0.8); G._flowers(x + 2.6, z + d / 2 + 2.3, 5, 0.8);
    G.dCyl(x + w / 2 + 1.6, 0.4, z, 0.5, 0.6, 0.8, 0xb5651d, 10);       // gentong air
    G._palm(x - w / 2 - 2.2, z - 1, 6.5 + rnd() * 1.5);
  }
  function warung(x, z){
    G.dBox(x, 1.3, z, 6.2, 2.6, 3.6, 0xb0793f); G.dBox(x, 1.3, z + 1.82, 5.4, 1.9, 0.1, 0x3b2412);
    G.dBox(x, 1.15, z + 2.2, 5.6, 0.12, 0.9, 0x6b4423); G.dBox(x, 0.6, z + 2.2, 5.4, 1.2, 0.7, 0x8b5a2b);
    G.dBox(x, 3.0, z + 0.9, 7.2, 0.18, 5.4, 0xc9c3b4, -0.25);
    for (let i = 0; i < 9; i++) G.dBox(x - 3.2 + i * 0.8, 2.72, z + 2.3, 0.78, 0.04, 2.2, i % 2 ? 0xfafafa : 0xc0392b, -0.25);
    G.dSign(x, 3.75, z + 0.35, 4.6, 0.9, [{t: '🍜 WARUNG BU HAJAH', size: 40, color: '#fffbeb'}], {bg: ['#b45309', '#7c2d12'], border: '#fcd34d'});
    [[-2, 2.2], [0, 2.2], [2, 2.2]].forEach(([a, b], i) => { G.dBox(x + a, 1.38, z + b, 0.7, 0.28, 0.5, [0xe0a82e, 0xc0392b, 0x2e9e57][i]); });
    G.dCyl(x + 3.8, 0.5, z + 2.8, 0.12, 0.12, 1.0, 0x6b4423, 8); G.dBox(x + 3.8, 1.1, z + 2.8, 0.8, 0.1, 0.8, 0x8b5a2b);
    G.dBox(x - 4.0, 0.4, z + 3.0, 1.5, 0.8, 0.5, 0x8b5a2b); col(x, z + 0.4, 3.4, 2.4);
  }
  function goat(parent, x, z, ry, color){
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    mk(g, bx(0.9, 0.48, 0.42), color, 0, 0.62, 0);
    const head = new THREE.Group(); head.position.set(0.55, 0.88, 0); g.add(head);
    mk(head, bx(0.28, 0.26, 0.24), color, 0, 0, 0); mk(head, bx(0.12, 0.1, 0.18), 0x3b2a1c, 0.17, -0.05, 0);
    mk(head, bx(0.04, 0.18, 0.04), 0x3b2a1c, -0.05, 0.2, 0.08, 0, 0, -0.4); mk(head, bx(0.04, 0.18, 0.04), 0x3b2a1c, -0.05, 0.2, -0.08, 0, 0, -0.4);
    [[-.33, -.15], [-.33, .15], [.33, -.15], [.33, .15]].forEach(([a, b]) => mk(g, bx(0.1, 0.45, 0.1), 0x3b2a1c, a, 0.22, b));
    anim.goats.push({head, ph: x * 3.1 + z}); return g;
  }
  function kandang(x, z){
    const g = new THREE.Group(); g.position.set(x, 0, z); S().scene.add(g);
    for (let i = -4; i <= 4; i++) { G.dBox(x + i * 1.0, 0.7, z - 3, 0.1, 1.4, 0.1, 0x8b5a2b); G.dBox(x + i * 1.0, 0.7, z + 3, 0.1, 1.4, 0.1, 0x8b5a2b); }
    for (let i = -3; i <= 3; i++) { G.dBox(x - 4, 0.7, z + i, 0.1, 1.4, 0.1, 0x8b5a2b); G.dBox(x + 4, 0.7, z + i, 0.1, 1.4, 0.1, 0x8b5a2b); }
    [0.5, 1.1].forEach(y => { G.dBox(x, y, z - 3, 8.2, 0.08, 0.08, 0x6b4423); G.dBox(x, y, z + 3, 8.2, 0.08, 0.08, 0x6b4423); G.dBox(x - 4, y, z, 0.08, 0.08, 6.2, 0x6b4423); G.dBox(x + 4, y, z, 0.08, 0.08, 6.2, 0x6b4423); });
    G.dBox(x - 2.4, 1.9, z - 1.8, 3.4, 0.12, 2.4, 0x7a5a33, 0.25); G._hay(x + 2.5, z - 1.8);
    goat(g, -1, 0.5, 0.6, 0xf1ece0); goat(g, 1.8, 1.2, 2.4, 0x8a6a4a); goat(g, -2.6, -1.0, 4.2, 0x3b2f27);
    col(x, z, 4.3, 3.3);
  }

  /* ---------- sebaran pohon, bunga & semak ---------- */
  const NO = [[-104, -64, -76, -36], [-38, 38, -50, 22], [36, 92, -44, 12], [-82, 92, 8, 20], [-82, -30, 20, 40], [-82, -28, -14, 10], [-36, -14, 24, 40],
              [-9, 19, 29, 56], [-38, -22, 42, 58], [20, 40, 44, 58], [48, 70, 34, 56], [-60, -44, 39, 52], [-74, -58, 50, 64], [-20, -6, 52, 67], [36, 52, 24, 38], [38, 52, 56, 70], [-62, -46, 59, 73], [92, 160, -60, 60], [8, 36, -72, -32]];
  const okSpot = (x, z) => !NO.some(r => x > r[0] && x < r[1] && z > r[2] && z < r[3]);
  function scatter(){
    let n = 0, tries = 0;
    while (n < 70 && tries++ < 600) {
      const band = rnd();
      let x, z;
      if (band < .5) { x = -88 + rnd() * 160; z = 40 + rnd() * 42; }
      else if (band < .75) { x = -100 + rnd() * 14; z = -34 + rnd() * 90; }
      else { x = -60 + rnd() * 150; z = -84 + rnd() * 28; }
      if (!okSpot(x, z)) continue;
      const k = rnd();
      if (k < .3) G._palm(x, z, 6.8 + rnd() * 2); else if (k < .55) G._tree(x, z, .95 + rnd() * .5); else if (k < .75) G._banana(x, z); else if (k < .85) G._bamboo(x, z); else G._flowers(x, z, 6, 1.4);
      n++;
    }
    let f = 0; tries = 0;
    while (f < 55 && tries++ < 500) { const x = -90 + rnd() * 170, z = 22 + rnd() * 62; if (okSpot(x, z)) { G._flowers(x, z, 5, 0.9 + rnd() * 0.5); f++; } }
    for (let i = 0; i < 26; i++) { const x = -60 + i * 5.2, z = 70 + Math.sin(i * .8) * 1.6; if (okSpot(x, z)) G.dBush(x, z, 1 + rnd() * .3); }
  }

  /* ---------- animasi ---------- */
  let tPrev = 0;
  function kTick(){
    const s = S(), p = s.playerObj; if (!p) return;
    const t = performance.now() / 1000, dt = Math.min(0.1, t - tPrev); tPrev = t;
    if (!s._kampungC) return;
    const c = s._kampungC, near = Math.hypot(p.position.x - c.x, p.position.z - c.z) < 70;
    if (!near) return;
    anim.swings.forEach(a => { a.piv.rotation.x = Math.sin(t * 1.5 + a.ph) * a.amp; });
    anim.seesaws.forEach(a => { a.piv.rotation.z = Math.sin(t * 1.1 + a.ph) * 0.2; });
    anim.merry.forEach(a => { a.disc.rotation.y += dt * 0.7; });
    anim.goats.forEach(a => { a.head.rotation.z = -0.15 + Math.sin(t * 1.2 + a.ph) * 0.35; });
  }
  const oDoor = G.updateDoorAnimations;
  G.updateDoorAnimations = function(){ const r = oDoor ? oDoor.apply(this, arguments) : undefined; try { kTick(); } catch (e) {} return r; };

  /* ---------- PANGGUNG HADROH: atap + tribun penonton ---------- */
  function upgradeHadroh(){
    const hd = G._hd; if (!hd) return;
    const cx = hd.cx, cz = hd.cz, W = hd.W, D = hd.D;
    // tiang atap
    [[-13.7, -7.5], [13.7, -7.5], [-13.7, 7.5], [13.7, 7.5], [-13.7, 0], [13.7, 0]].forEach(([a, b]) => {
      G.dCyl(cx + a, 5.6, cz + b, 0.3, 0.38, 11.2, 0x0b5d52, 12); G.dBox(cx + a, 0.25, cz + b, 1.1, 0.5, 1.1, 0xe9e1c8); G.dBox(cx + a, 10.9, cz + b, 0.9, 0.35, 0.9, GOLD); col(cx + a, cz + b, 0.55, 0.55);
    });
    // plafon + atap limasan bertingkat
    G.dBox(cx, 11.15, cz, 30.4, 0.45, 18.0, 0x0a4a40); G.dBox(cx, 10.88, cz, 29.6, 0.1, 17.2, 0x083d35);
    [-7, 0, 7].forEach(a => G.dGlow(cx + a * 1.8, 10.82, cz + 0.5, 0.5, 0.05, 13, 0xffe9a8));
    G.dBox(cx, 11.05, cz + 9.05, 30.6, 0.3, 0.3, GOLD); G.dBox(cx, 11.05, cz - 9.05, 30.6, 0.3, 0.3, GOLD); G.dBox(cx - 15.2, 11.05, cz, 0.3, 0.3, 18, GOLD); G.dBox(cx + 15.2, 11.05, cz, 0.3, 0.3, 18, GOLD);
    G._hip(cx, 11.4, cz, 16.4, 10.2, 3.0, TEAL, 0.38);
    G._hip(cx, 14.4, cz, 6.4, 4.2, 1.7, 0x0b5d52, 0.2);
    G.dBox(cx, 14.35, cz, 12.8, 0.18, 8.6, GOLD);
    G.dSph(cx, 16.3, cz, 0.55, GOLD); G.dCyl(cx, 17.0, cz, 0.04, 0.09, 1.0, GOLD, 8); crescent(cx, 17.9, cz, 1.3, GOLD);
    for (let i = -6; i <= 6; i++) G.dBox(cx + i * 2.3, 10.78, cz + 9.0, 0.5, 0.5, 0.06, i % 2 ? GOLD : 0xf5ecd0, 0, 0, Math.PI / 4);
    G.dSign(cx, 12.1, cz + 10.3, 15.5, 1.5, [{t: '🕌 PANGGUNG HADROH AL HIJRAH', size: 46, color: '#fffbeb', glow: '#fde68a'}], {bg: ['#0f766e', '#064e3b'], border: '#d4af37'});

    // tribun penonton: kursi bangku berbaris menghadap panggung
    const rows = 6, z0 = cz + D / 2 + 3.4;
    for (let r = 0; r < rows; r++) {
      const z = z0 + r * 1.65;
      [-1, 1].forEach(sd => [4.2, 7.6, 11.0].forEach(ax => {
        const x = cx + sd * ax;
        S().collidables.push({position: {x: x, z: z + 0.04}, w: 1.6, d: 0.3});
        [-0.8, 0.8].forEach(o => S().chairs.push({x: x + o, y: 0, z: z, rotY: Math.PI, label: 'Kursi Penonton'}));
        G.dBox(x, 0.52, z, 3.2, 0.11, 0.62, 0xa8743a); G.dBox(x, 0.98, z + 0.34, 3.2, 0.62, 0.09, r % 2 ? TEAL : 0x14532d);
        G.dBox(x, 1.31, z + 0.34, 3.2, 0.06, 0.12, GOLD);
        [-1.4, 1.4].forEach(lx => { G.dBox(x + lx, 0.26, z, 0.1, 0.52, 0.55, 0x5a3a1c); G.dBox(x + lx, 0.75, z + 0.34, 0.1, 1.0, 0.1, 0x5a3a1c); });
      }));
    }
    // tenda peneduh tribun (belang hijau-krem) + tiang
    const cz0 = z0 - 1.0, cz1 = z0 + (rows - 1) * 1.65 + 1.2, cd = cz1 - cz0, ccz = (cz0 + cz1) / 2;
    [-1, 1].forEach(sd => {
      const x0 = cx + sd * 2.9, x1 = cx + sd * 13.6, w = Math.abs(x1 - x0), xc = (x0 + x1) / 2;
      [x0, x1].forEach(px => [cz0, cz1].forEach(pz => { G.dCyl(px, 2.05, pz, 0.1, 0.12, 4.1, 0x5a3a1c, 8); col(px, pz, 0.3, 0.3); }));
      const n = 7; for (let i = 0; i < n; i++) G.dBox(xc - w / 2 + (i + .5) * w / n, 4.28 - 0.0, ccz, w / n, 0.1, cd + 0.8, i % 2 ? CREAM : TEAL, 0.08);
      G.dBox(xc, 4.14, cz0 - 0.2, w + 0.4, 0.12, 0.12, GOLD); G.dBox(xc, 4.14, cz1 + 0.2, w + 0.4, 0.12, 0.12, GOLD);
      for (let i = 0; i < 8; i++) G.dGlow(xc - w / 2 + 0.7 + i * (w - 1.4) / 7, 3.95, cz1 + 0.15, 0.2, 0.22, 0.2, 0xffd58a);
    });
    G.dSign(cx, 5.1, z0 - 1.7, 6.4, 0.9, [{t: '🪑 TRIBUN PENONTON', size: 38, color: '#fffbeb'}], {bg: ['#0f766e', '#064e3b'], border: '#d4af37'});
    G.dCyl(cx - 2.8, 2.5, z0 - 1.7, 0.07, 0.07, 5.0, 0x5a3a1c, 8); G.dCyl(cx + 2.8, 2.5, z0 - 1.7, 0.07, 0.07, 5.0, 0x5a3a1c, 8);
    // karpet jalan tengah + pot bunga
    G.dBox(cx, 0.075, z0 + 4.2, 3.8, 0.02, 14, 0x0f766e); G.dBox(cx, 0.09, z0 + 4.2, 3.2, 0.01, 14, 0xf5ecd0);
    [0, 1, 2, 3].forEach(i => [-1, 1].forEach(sd => { G.dCyl(cx + sd * 2.35, 0.3, z0 - 0.6 + i * 3.3, 0.24, 0.18, 0.6, 0xb5651d, 8); G.dSph(cx + sd * 2.35, 0.72, z0 - 0.6 + i * 3.3, 0.3, 0x2e9e57); }));
  }

  /* ---------- rangkai semuanya ---------- */
  const old = G.initWorld;
  G.initWorld = function(){
    const r = old.apply(this, arguments);
    const T = (n, f) => { try { f(); } catch (e) { console.warn('kampung:' + n, e); } };
    S()._kampungC = {x: 0, z: 40};
    T('terrain', buildTerrain); T('roadside', buildRoadside);
    T('playground', () => playground(97, 52));
    T('saung', () => { saung(-30, 52, true); saung(32, 54, false); saung(-52, 45.5, false); });
    T('rumah', () => { rumah(-66, 55, 0xf0e2c0, 0xb4532a, 'RUMAH PAK HAJI'); rumah(-14, 59, 0xdff0e2, 0x8a3b24, 'RUMAH BU NUR'); rumah(44, 62, 0xf7e4cf, 0x7a3b2a, 'RUMAH PAK RT'); });
    T('warung', () => warung(42, 30));
    T('kandang', () => kandang(-54, 66));
    T('scatter', scatter);
    T('hadroh', upgradeHadroh);
    return r;
  };

  /* ---------- AUDIO: mic vokal + musik hadroh terdengar bersamaan ---------- */
  const HA = {ctx: null, gain: null, hooked: new WeakSet()};
  function haCtx(){
    if (HA.ctx) return HA.ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      const c = new AC(), g = c.createGain(), comp = c.createDynamicsCompressor();
      comp.threshold.value = -10; comp.knee.value = 14; comp.ratio.value = 5; comp.attack.value = 0.005; comp.release.value = 0.2;
      g.connect(comp); comp.connect(c.destination); HA.ctx = c; HA.gain = g;
    } catch (e) {}
    return HA.ctx;
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => window.addEventListener(ev, () => { const c = haCtx(); if (c && c.state === 'suspended') c.resume().catch(() => {}); }, true));
  setInterval(() => {
    try {
      const hd = G._hd; if (!hd || !hd.on || !hd.el) return;
      const c = haCtx(); if (!c) return;
      if (c.state === 'suspended') c.resume().catch(() => {});
      if (c.state === 'running' && !HA.hooked.has(hd.el)) { const src = c.createMediaElementSource(hd.el); src.connect(HA.gain); HA.hooked.add(hd.el); }
      const L = G._lmState ? G._lmState() : null;
      const micOn = !!(L && L.on), talking = !!(L && L.speakers && Object.keys(L.speakers).length);
      if (HA.gain) HA.gain.gain.value = micOn ? 1.7 : (talking ? 1.3 : 1);
      if (hd.el.paused) { const p = hd.el.play(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) {}
  }, 600);
  const oMic = G.toggleLiveMic;
  if (oMic) G.toggleLiveMic = async function(){
    const r = await oMic.apply(this, arguments);
    [200, 900, 2200].forEach(ms => setTimeout(() => { try { const hd = G._hd; if (hd && hd.on && hd.el) { const c = haCtx(); if (c && c.state === 'suspended') c.resume().catch(() => {}); if (hd.el.paused) hd.el.play().catch(() => {}); G._hdVol && G._hdVol(true); } } catch (e) {} }, ms));
    return r;
  };
})();

