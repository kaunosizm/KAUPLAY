let cleanupCurrent=null,launchToken=0;
export async function launchGame(game,mount,onStatus){
 const token=++launchToken;
 if(cleanupCurrent){cleanupCurrent();cleanupCurrent=null}
 mount.innerHTML='';
 try{
  const mod=await import(game.module);
  if(token!==launchToken)return;
  cleanupCurrent=mod.start(mount,onStatus);
 }catch(error){
  if(token!==launchToken)return;
  mount.innerHTML='<div class="game-error"><div>⚠</div><h3>Oyun yüklenemedi</h3><p>Bu oyunu başlatırken bir sorun oluştu. Yeniden başlatmayı deneyebilirsin.</p></div>';
  onStatus('Oyun yüklenirken hata oluştu');
  console.error('KAUPLAY game load error:',error);
 }
}
export function stopGame(){launchToken++;if(cleanupCurrent){cleanupCurrent();cleanupCurrent=null}}
