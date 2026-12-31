
(function(){
  var j = document.getElementById('joystick'); if (!j) return;
  [['u','▲'],['d','▼'],['l','◀'],['r','▶']].forEach(function(a){ var e = document.createElement('span'); e.className = 'jy-a ' + a[0]; e.textContent = a[1]; j.insertBefore(e, j.firstChild); });
  var on = function(){ j.classList.add('on'); }, off = function(){ j.classList.remove('on'); };
  j.addEventListener('touchstart', on, {passive:true}); j.addEventListener('touchend', off, {passive:true}); j.addEventListener('touchcancel', off, {passive:true});
})();
