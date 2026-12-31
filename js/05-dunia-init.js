
(function(){
  const old = Game.initWorld;
  Game.initWorld = function(){
    const r = old.apply(this, arguments);
    try { Game._mergeStatic(); } catch (e) { console.warn('merge', e); }
    try { Game._setupLightPool(); } catch (e) { console.warn('lights', e); }
    try { Game._emoteBuildUI(); } catch (e) { console.warn('emote', e); }
    return r;
  };
})();
