
/* ===== MODUL: tombol Sembunyikan/Tampilkan menu + kontrol Kamera Zoom ===== */
(function(){
  const btn = document.getElementById('menuToggleBtn');
  let hidden = false;
  try { hidden = localStorage.getItem('sm_menus_hidden') === '1'; } catch (_) {}
  function apply(){
    document.body.classList.toggle('menus-hidden', hidden);
    if (btn) {
      btn.innerHTML = (hidden ? '👁️' : '🙈') + '<span>' + (hidden ? 'TAMPIL' : 'SEMBUNYI') + '</span>';
      btn.title = hidden ? 'Tampilkan Menu' : 'Sembunyikan Menu';
    }
    try { localStorage.setItem('sm_menus_hidden', hidden ? '1' : '0'); } catch (_) {}
  }
  if (btn) btn.addEventListener('click', function(e){ e.stopPropagation(); hidden = !hidden; apply(); });
  apply();

  const sl = document.getElementById('camZoom');
  if (sl) sl.addEventListener('input', function(e){ Game.setZoom(parseFloat(e.target.value)); });
  const zi = document.getElementById('zoomInBtn'), zo = document.getElementById('zoomOutBtn');
  if (zo) zo.addEventListener('click', function(){ Game.zoomBy(1); });    // ➖ = menjauh
  if (zi) zi.addEventListener('click', function(){ Game.zoomBy(-1); }); // ➕ = mendekat
  document.addEventListener('keydown', function(e){
    const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
    if (e.key === '+' || e.key === '=') Game.zoomBy(-1);
    else if (e.key === '-' || e.key === '_') Game.zoomBy(1);
  });
})();
