
/* ===== Pemanasan menu Pakaian: siapkan preview 3D + daftar item saat game sudah jalan (agar tombol Pakaian instan) ===== */
(function(){
  let tries = 0;
  const t = setInterval(function(){
    const G = window.Game, s = G && G.state;
    if (++tries > 600) return clearInterval(t);
    if (!s || !s.started || !s.playerObj) return;
    clearInterval(t);
    const warm = function(){
      try {
        if (!s.previewRenderer && document.getElementById('outfitPreviewCanvas')) { G.initOutfitPreview(); s.previewActive = false; }
        if (s._itemsSig !== G._itemsSig()) G.renderOutfitItems();
      } catch (e) { console.warn('warm outfit', e); }
    };
    if (window.requestIdleCallback) requestIdleCallback(warm, {timeout: 4000}); else setTimeout(warm, 1500);
  }, 500);
})();
