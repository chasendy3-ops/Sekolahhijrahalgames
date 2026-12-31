
(function(){
const dok=document.createElement('div');dok.id='dok';document.body.appendChild(dok);
/* urutan dari bawah ke atas; tambahkan id tombol konteks baru ke daftar ini */
['ng','naik','pcBtn'].forEach(id=>{const b=document.getElementById(id);if(b)dok.appendChild(b);});
})();
