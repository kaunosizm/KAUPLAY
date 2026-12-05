let cleanupCurrent=null;
export async function launchGame(game,mount,onStatus){
 if(cleanupCurrent){cleanupCurrent();cleanupCurrent=null}
 mount.innerHTML='';
 if(game.comingSoon){mount.innerHTML='<div class="coming"><div style="font-size:54px">🛠️</div><h3>Bu oyun hazırlanıyor</h3><p>Çok yakında KAUPLAY\'da!</p></div>';onStatus('Yakında');return}
 const mod=await import(game.module);
 cleanupCurrent=mod.start(mount,onStatus);
}
export function stopGame(){if(cleanupCurrent){cleanupCurrent();cleanupCurrent=null}}
