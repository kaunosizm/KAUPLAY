const read=(key,fallback=[])=>{try{return JSON.parse(localStorage.getItem('kauplay_'+key))??fallback}catch{return fallback}};
const write=(key,value)=>localStorage.setItem('kauplay_'+key,JSON.stringify(value));
export const getFavorites=()=>read('favorites');
export const toggleFavorite=id=>{const list=getFavorites();const next=list.includes(id)?list.filter(x=>x!==id):[...list,id];write('favorites',next);return next};
export const isFavorite=id=>getFavorites().includes(id);
export const getRecent=()=>read('recent');
export const addRecent=id=>write('recent',[id,...getRecent().filter(x=>x!==id)].slice(0,12));