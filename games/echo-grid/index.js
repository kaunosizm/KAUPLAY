export function start(mount,onStatus){
 let sequence=[],input=[],level=0,locked=true,timer=[],active=-1;
 mount.innerHTML=`<div class="arcade-game echo-game"><div class="arcade-hud"><span>SEVİYE <b id="eg-level">0</b></span><span>EN UZUN SERİ <b id="eg-best">0</b></span></div><p class="echo-instruction">Işıkların sırasını izle, aynı sırayla dokun.</p><div class="echo-board">${Array.from({length:9},(_,i)=>`<button class="echo-cell" data-cell="${i}" aria-label="Hücre ${i+1}"></button>`).join('')}</div><button class="arcade-main-btn" id="eg-start">OYUNA BAŞLA</button><p class="arcade-help">Her seviyede diziye bir ışık daha eklenir.</p></div>`;
 const cells=[...mount.querySelectorAll('.echo-cell')],levelEl=mount.querySelector('#eg-level'),bestEl=mount.querySelector('#eg-best'),btn=mount.querySelector('#eg-start');let best=0;
 function flash(i){cells[i].classList.add('lit');timer.push(setTimeout(()=>cells[i].classList.remove('lit'),330))}
 function show(){locked=true;input=[];onStatus('Sırayı dikkatle izle...');let n=0;const interval=setInterval(()=>{if(n>=sequence.length){clearInterval(interval);locked=false;onStatus('Şimdi senin sıran!');return}flash(sequence[n++])},560);timer.push(interval)}
 function next(){sequence.push(Math.floor(Math.random()*9));level=sequence.length;levelEl.textContent=level;show()}
 function fail(){locked=true;best=Math.max(best,level-1);bestEl.textContent=best;onStatus('Seri tamamlandı · Seviye '+level);btn.hidden=false;btn.textContent='YENİDEN DENE'}
 function press(i){if(locked||sequence.length===0)return;flash(i);if(i!==sequence[input.length]){fail();return}input.push(i);if(input.length===sequence.length){locked=true;onStatus('Doğru! Yeni seviye hazırlanıyor...');timer.push(setTimeout(next,650))}}
 function begin(){timer.forEach(clearTimeout);timer=[];sequence=[];level=0;btn.hidden=true;next()}
 cells.forEach(c=>c.addEventListener('click',()=>press(Number(c.dataset.cell))));btn.addEventListener('click',begin);
 return()=>{timer.forEach(clearTimeout);cells.forEach(c=>c.replaceWith(c.cloneNode(true)));btn.removeEventListener('click',begin)};
}