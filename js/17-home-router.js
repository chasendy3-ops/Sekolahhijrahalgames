
(function(){const a=new URLSearchParams(location.search).get('act');if(!a)return;
const map={login:()=>Game.openAuth('login'),register:()=>Game.openAuth('register'),nickname:()=>Game.editNickname(),public:()=>Game.joinPublicServer(),howto:()=>Game.showHowTo(),admin:()=>Game.openAdminLogin(),vip:()=>Game.openVipLogin()};
let n=0;const t=setInterval(()=>{n++;const m=document.getElementById('startMenu');
 if(window.Game&&Game.openAuth&&m&&getComputedStyle(m).display!=='none'&&n>8){clearInterval(t);history.replaceState(null,'',location.pathname);try{map[a]&&map[a]()}catch(e){console.warn(e)}}
 if(n>120)clearInterval(t);},250);})();
