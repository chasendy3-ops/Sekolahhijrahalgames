
(() => {
  const $ = id => document.getElementById(id);
  const page = $('profilePage'), canvas = $('ppCanvas'), menu = $('mainBtns');
  let renderer, scene, camera, chibi, raf = 0, decor, stars, orbit, theme = 'malam';
  let yaw = 0, dragX = null, act = '', actAt = 0, arm = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const THEMES = {
    malam:{base:0x1d6b5a, trim:0xffd36b, wall:0x35508f, dome:0xffc247, spark:0xfff1b0},
    pagi:{base:0x8a6a45, trim:0xffe08a, wall:0xfff4de, dome:0x1f9d8a, spark:0xffffff},
    neon:{base:0x180a2e, trim:0x3dfbd0, wall:0x2a1060, dome:0xff3fb4, spark:0x3dfbd0}
  };
  try { const t = localStorage.getItem('sm_pp_theme'); if (THEMES[t]) theme = t; } catch (_) {}
  function mesh(geo, color, x, y, z, glow, parent) {
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({color, emissive:glow ? color : 0, emissiveIntensity:0.6}));
    m.position.set(x, y, z); (parent || decor).add(m); return m;
  }
  const cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n || 24);
  const dome = r => new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  // diorama 3D: panggung, masjid, menara, lentera, bintang
  function build() {
    if (decor) { scene.remove(decor); decor.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
    const c = THEMES[theme];
    decor = new THREE.Group(); scene.add(decor);
    mesh(cyl(1.5, 1.7, 0.35, 8), c.base, 0, -0.18, 0);
    mesh(cyl(1.9, 2.1, 0.25, 8), c.base, 0, -0.48, 0);
    mesh(new THREE.TorusGeometry(1.52, 0.05, 8, 8), c.trim, 0, 0, 0, true).rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(4.2, 2, 1), c.wall, 0, 0.4, -6);
    mesh(dome(1.3), c.dome, 0, 1.4, -6);
    mesh(new THREE.ConeGeometry(0.12, 0.8, 8), c.trim, 0, 3, -6, true);
    [-2.6, 2.6].forEach(x => {
      mesh(cyl(0.28, 0.34, 4.6, 10), c.wall, x, 1.7, -6);
      mesh(dome(0.42), c.dome, x, 4, -6);
      mesh(new THREE.BoxGeometry(0.5, 0.8, 0.2), c.trim, x * 0.45, 0.2, -5.45, true);
    });
    orbit = new THREE.Group(); decor.add(orbit);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, g = new THREE.Group();
      g.position.set(Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9); orbit.add(g);
      mesh(new THREE.OctahedronGeometry(0.2), c.trim, 0, 0, 0, true, g).scale.y = 1.4;
      mesh(cyl(0.05, 0.15, 0.12, 8), c.dome, 0, 0.33, 0, false, g);
    }
    const pts = [];
    for (let i = 0; i < 140; i++) pts.push((Math.random() - 0.5) * 14, Math.random() * 8, -7 + Math.random() * 8);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    stars = new THREE.Points(geo, new THREE.PointsMaterial({color:c.spark, size:0.07}));
    decor.add(stars);
  }
  function setTheme(t) {
    theme = t; page.dataset.theme = t;
    page.querySelectorAll('[data-theme]').forEach(b => { if (b !== page) b.setAttribute('aria-pressed', b.dataset.theme === t); });
    try { localStorage.setItem('sm_pp_theme', t); } catch (_) {}
    if (scene) build();
  }
  function stats(s) {
    const pr = s.progress || {}, n = k => Number(pr[k]) || 0;
    const keys = [['tilawah','Tilawah','📖'],['hafalan','Hafalan','🧠'],['menulis','Menulis','✍️'],['disiplin','Disiplin','⏰'],['sosial','Sosial','🤝'],['kuis','Kuis','🏆']];
    const total = keys.reduce((a, k) => a + n(k[0]), 0);
    $('ppLevel').textContent = 'Level ' + (1 + Math.floor(total / 10));
    $('ppXp').style.width = (total % 10) * 10 + '%';
    $('ppNext').textContent = Math.ceil(10 - total % 10) + ' poin lagi untuk naik level';
    $('ppStats').innerHTML = [['Kelas', s.kelas || 1], ['Uang', 'Rp' + (Number(s.money) || 0).toLocaleString('id-ID')]]
      .concat(keys.map(k => [k[1], n(k[0])])).map(x => '<div>' + x[0] + '<b></b></div>').join('');
    [s.kelas || 1, Number(s.money || 0).toLocaleString('id-ID'), ...keys.map(k => n(k[0]))].forEach((v, i) => { $('ppStats').children[i].querySelector('b').textContent = v; });
    $('ppStats').children[1].firstChild.textContent = 'Uang (Rp)';
    $('ppBadges').innerHTML = keys.map(k => '<div class="' + (n(k[0]) > 0 ? '' : 'lock') + '" title="' + (n(k[0]) > 0 ? 'Sudah diraih' : 'Kumpulkan poin ' + k[1]) + '"><span>' + k[2] + '</span>' + k[1] + '</div>').join('');
  }
  function draw(t) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w && h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const tan = Math.tan(camera.fov * Math.PI / 360);
      const d = Math.max(3.4 / tan, 2.1 / (tan * camera.aspect));
      camera.position.set(0, 2.8, d); camera.lookAt(0, 1.4, 0);
      camera.updateProjectionMatrix();
      const k = (performance.now() - actAt) / 1500, on = act && k < 1;
      chibi.rotation.y = yaw + (calm ? 0 : Math.sin(t * 0.0008) * 0.2) + (on && act === 'spin' ? k * Math.PI * 2 : 0);
      chibi.position.y = on && act === 'jump' ? Math.abs(Math.sin(k * Math.PI * 2)) * 0.8 : 0;
      const right = chibi.userData.armR;
      if (right) right.rotation.x = on && act === 'salam' ? -2.6 + Math.sin(k * Math.PI * 8) * 0.25 : arm;
      if (!calm) {
        orbit.rotation.y = t * 0.0004;
        orbit.children.forEach((g, i) => { g.position.y = 2 + Math.sin(t * 0.002 + i * 1.7) * 0.5; });
        stars.position.y = Math.sin(t * 0.0005) * 0.25;
      } else orbit.position.y = 2;
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(draw);
  }
  function character() {
    const G = window.Game, s = G.state;
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x444455, 0.9));
      const light = new THREE.DirectionalLight(0xffffff, 0.9);
      light.position.set(2, 5, 3); scene.add(light);
      build();
    }
    if (chibi) scene.remove(chibi);
    chibi = G.createCharacter({gender:s.gender, ...G._outfitToOpts(G._safeOutfit(s.outfit)), hat:s.hat, age:s.age || 'remaja', acc:s.acc});
    arm = chibi.userData.armR ? chibi.userData.armR.rotation.x : 0;
    act = ''; yaw = 0;
    scene.add(chibi);
  }
  function open() {
    const G = window.Game, s = G.state;
    $('ppName').textContent = s.nickname || 'Murid';
    $('ppId').textContent = s.accountId || G.generateAccountId();
    G._setPhoto($('ppPhoto'), s.photo, s.nickname);
    stats(s);
    setTheme(theme);
    page.hidden = false;
    cancelAnimationFrame(raf);
    try { character(); raf = requestAnimationFrame(draw); }
    catch (e) { console.warn('karakter profil', e); G.showToast('❌ Karakter belum bisa ditampilkan. Muat ulang halaman.'); }
  }
  page.querySelector('.pp-back').onclick = () => { page.hidden = true; cancelAnimationFrame(raf); };
  $('ppActs').onclick = e => { const b = e.target.closest('[data-act]'); if (b) { act = b.dataset.act; actAt = performance.now(); } };
  $('ppThemes').onclick = e => { const b = e.target.closest('[data-theme]'); if (b) setTheme(b.dataset.theme); };
  canvas.onpointerdown = e => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => { if (dragX !== null) { yaw += (e.clientX - dragX) * 0.012; dragX = e.clientX; } };
  canvas.onpointerup = canvas.onpointercancel = () => { dragX = null; };
  page.dataset.theme = theme;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'sbtn pp-menu'; btn.textContent = '👤 PROFIL'; btn.onclick = open;
  // menu utama ditulis ulang setelah login, jadi tombol dipasang kembali
  const attach = () => { if (!menu.contains(btn)) menu.appendChild(btn); };
  attach();
  new MutationObserver(attach).observe(menu, {childList:true});
})();
