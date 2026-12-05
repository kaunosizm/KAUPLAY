export function start(mount,onStatus){
 let score=0,round=0,target=0,angle=0,active=false,raf=0,last=0,direction=1;
 mount.innerHTML=`<div class="arcade-game tide-game"><div class="arcade-hud"><span>İSABET <b id="tt-score">0</b></span><span>TUR <b id="tt-round">1/10</b></span></div><div class="tide-stage"><div class="tide-ring"><div class="tide-target"></div><div class="tide-needle" id="tt-needle"></div><div class="tide-center">≈</div></div></div><button class="arcade-main-btn" id="tt-hit">DURDUR / VUR</button><p class="arcade-help">İbre hedef alanından geçerken dokun. Her turda hız artar.</p></div>`;
 const needle=mount.querySelector('#tt-needle'),scoreEl=mount.querySelector('#tt-score'),roundEl=mount.querySelector('#tt-round'),hit=mount.querySelector('#tt-hit');let best=0;
 function setup(){target=Math.random()*280+35;angle=0;direction=1;roundEl.textContent=(round+1)+'/10'}
 function frame(t){if(!active)return;let dt=Math.min(32,t-last||16);last=t;angle=(angle+direction*dt*(.07+round*.009))%360;needle.style.transform='rotate('+angle+'deg)';raf=requestAnimationFrame(frame)}
 function strike(){if(!active){active=true;round=0;score=0;scoreEl.textContent=0;setup();last=0;onStatus('Hedefe denk getir!');raf=requestAnimationFrame(frame);return}let diff=Math.abs(((angle-target+540)%360)-180),quality=Math.max(0,Math.round(100-diff*1.6));score+=quality;scoreEl.textContent=score;round++;if(round>=10){active=false;cancelAnimationFrame(raf);onStatus('Tur bitti · '+score+'/1000 puan');hit.textContent='TEKRAR OYNA';return}setup();onStatus(quality>85?'Mükemmel zamanlama!':quality>55?'İyi vuruş!':'Biraz daha hassas ol!')}
 hit.addEventListener('click',strike);
 const observer=()=>{const ring=mount.querySelector('.tide-ring');ring.style.setProperty('--target-angle',target+'deg')};const original=setup;setup=function(){original();observer()};
 return()=>{active=false;cancelAnimationFrame(raf);hit.removeEventListener('click',strike)};
}