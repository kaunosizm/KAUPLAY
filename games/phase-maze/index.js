export function start(mount,onStatus){
 const N=11;let map=[],pos={x:0,y:0},moves=0,phase=0,done=false,startedAt=0;
 mount.innerHTML=\`<div class="arcade-game maze-game"><div class="arcade-hud"><span>HAMLE <b id="pm-moves">000</b></span><span>GERÇEKLİK <b id="pm-phase">A / IŞIK</b></span><span>SÜRE <b id="pm-time">00:00</b></span></div><div class="maze-board" id="pm-board"></div><div class="arcade-controls maze-controls"><button data-dir="0,-1">↑</button><div><button data-dir="-1,0">←</button><button data-dir="0,1">↓</button><button data-dir="1,0">→</button></div></div><button class="arcade-main-btn" id="pm-new">YENİ BOYUT OLUŞTUR</button><p class="arcade-help">Mor duvarlar Işık boyutunda, turuncular Gölge boyutunda katıdır. SPACE ile boyut değiştir.</p><button class="small-btn" id="pm-phase-btn">◈ BOYUTU DEĞİŞTİR · SPACE</button></div>\`;
 const board=mount.querySelector('#pm-board'),movesEl=mount.querySelector('#pm-moves'),phaseEl=mount.querySelector('#pm-phase'),timeEl=mount.querySelector('#pm-time');let clock=0;
 function generate(){map=Array.from({length:N},()=>Array.from({length:N},()=>Math.random()<.24?1:Math.random()<.24?2:0));map[0][0]=map[10][10]=0;
  // Reserve a guaranteed winding route; all other cells form the maze.
  let x=0,y=0;while(x<10||y<10){if((Math.random()<.55&&x<10)||y===10)x++;else y++;map[y][x]=0}
  // Ensure start and exit have breathing room.
  [[0,1],[1,0],[9,10],[10,9]].forEach(([a,b])=>map[b][a]=0);
  pos={x:0,y:0};moves=0;phase=0;done=false;startedAt=performance.now();movesEl.textContent='000';timeEl.textContent='00:00';render();onStatus('Boyut kapısı açıldı · Çıkışı bul!')}
 function render(){board.innerHTML=map.map((row,y)=>row.map((v,x)=>\`<span class="maze-cell \${v===1?'wall-a':v===2?'wall-b':''} \${x===pos.x&&y===pos.y?'player':''} \${x===10&&y===10?'exit':''}">\${x===pos.x&&y===pos.y?'◆':x===10&&y===10?'✦':''}</span>\`).join('')).join('');movesEl.textContent=String(moves).padStart(3,'0');phaseEl.textContent=phase?'B / GÖLGE':'A / IŞIK';board.dataset.phase=phase?'b':'a'}
 function move(dx,dy){if(done)return;const x=pos.x+dx,y=pos.y+dy;if(x<0||x>=N||y<0||y>=N)return;const v=map[y][x];if((v===1&&phase===0)||(v===2&&phase===1))return;pos={x,y};moves++;render();if(x===10&&y===10){done=true;const sec=Math.floor((performance.now()-startedAt)/1000);onStatus('Boyutlar dengelendi · '+moves+' hamle · '+sec+' saniye!')}}
 function toggle(){if(done)return;phase=1-phase;render();onStatus(phase?'Gölge boyutu etkin':'Işık boyutu etkin')}
 function key(e){const k={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]}[e.key];if(k){e.preventDefault();move(...k)}if(e.code==='Space'){e.preventDefault();toggle()}}
 const ticker=setInterval(()=>{if(!done&&startedAt){const s=Math.floor((performance.now()-startedAt)/1000);timeEl.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}},500);
 mount.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>move(...b.dataset.dir.split(',').map(Number))));const phaseBtn=mount.querySelector('#pm-phase-btn'),newBtn=mount.querySelector('#pm-new');phaseBtn.addEventListener('click',toggle);newBtn.addEventListener('click',generate);window.addEventListener('keydown',key);generate();
 return()=>{clearInterval(ticker);window.removeEventListener('keydown',key)};
}