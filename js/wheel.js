(() => {
  const initialMembers = [
    {name:"Zeynep ÖZTÜRK",color:"#ff3b30"},
    {name:"Melis Nur BAYRAK",color:"#ff9500"},
    {name:"Elif Şule ALEMDAR",color:"#ffd60a"},
    {name:"Esranur OK",color:"#34c759"},
    {name:"Yunus Emre DEMİRKOL",color:"#00c7be"},
    {name:"Mustafa Efe ŞEN",color:"#32ade6"},
    {name:"Yunus SATİLMİŞ",color:"#0a84ff"},
    {name:"Ömer Faruk ELDEMİR",color:"#5856d6"},
    {name:"Nazlı SEZER",color:"#af52de"},
    {name:"Ecrin AYDOĞAN",color:"#ff2d78"},
    {name:"Betül Erva ÇETİN",color:"#ff375f"}
  ];
  const $ = id => document.getElementById(id);
  const wheel = $("wheel"), slices = $("wheel-slices"), button = $("spin-button");
  const list = $("member-list"), modal = $("winner-modal"), nameOutput = $("winner-name");
  const count = $("member-count"), historySection = $("history-section"), historyList = $("history-list");
  const hint = $("spin-hint");
  const STORE_KEY = "kauplay-11b-wheel-v4";
  let members = loadMembers();
  let history = [];
  let spinning = false, currentWinner = null, rotation = 0;

  function loadMembers(){
    try{
      const saved = JSON.parse(localStorage.getItem(STORE_KEY));
      if(Array.isArray(saved) && saved.every(x=>x && typeof x.name==="string" && /^#[0-9a-f]{6}$/i.test(x.color))) return saved;
    }catch(e){}
    return initialMembers.map(x=>({...x}));
  }
  function saveMembers(){ try{localStorage.setItem(STORE_KEY,JSON.stringify(members));}catch(e){} }
  const polar=(cx,cy,r,a)=>{const rad=a*Math.PI/180;return [cx+r*Math.cos(rad),cy+r*Math.sin(rad)];};
  function shortName(full){
    const parts=full.trim().split(/\s+/);
    if(parts.length===1)return parts[0];
    if(parts[0]==="Yunus" && parts.length>1)return "Yunus "+parts[1][0]+".";
    return parts[0];
  }
  function drawWheel(){
    slices.replaceChildren();
    const n=members.length;
    if(!n){
      const empty=document.createElementNS("http://www.w3.org/2000/svg","text");
      empty.setAttribute("x","300");empty.setAttribute("y","310");empty.setAttribute("text-anchor","middle");
      empty.setAttribute("font-size","24");empty.setAttribute("font-weight","700");empty.textContent="Liste boş";
      slices.append(empty);renderList();count.textContent="0 kişi";return;
    }
    const step=360/n;
    members.forEach((member,i)=>{
      const start=-90+i*step,end=start+step,a=polar(300,300,286,start),b=polar(300,300,286,end);
      const path=document.createElementNS("http://www.w3.org/2000/svg","path");
      path.setAttribute("d",`M 300 300 L ${a[0]} ${a[1]} A 286 286 0 0 1 ${b[0]} ${b[1]} Z`);
      path.setAttribute("fill",member.color);path.setAttribute("stroke","#fff");path.setAttribute("stroke-width","3");slices.append(path);
      const mid=start+step/2,[x,y]=polar(300,300,184,mid);
      const label=document.createElementNS("http://www.w3.org/2000/svg","text");
      label.setAttribute("class","wheel-label");label.setAttribute("text-anchor","middle");
      label.setAttribute("dominant-baseline","middle");label.setAttribute("x",String(x));label.setAttribute("y",String(y));
      label.textContent=shortName(member.name);slices.append(label);
    });
    count.textContent=`${n} kişi`;renderList();
  }
  function renderList(){
    list.replaceChildren();
    members.forEach((member,i)=>{
      const li=document.createElement("li");
      const number=document.createElement("span");number.className="member-number";number.textContent=String(i+1).padStart(2,"0");
      const input=document.createElement("input");input.className="member-name-input";input.type="text";input.maxLength=32;input.value=member.name;
      input.setAttribute("aria-label",`${i+1}. isim`);
      input.addEventListener("change",()=>{
        const value=input.value.trim();
        if(!value){input.value=member.name;return;}
        if(members.some((m,j)=>j!==i&&m.name.toLocaleLowerCase("tr-TR")===value.toLocaleLowerCase("tr-TR"))){input.value=member.name;hint.textContent="Bu isim listede zaten var.";return;}
        member.name=value;saveMembers();drawWheel();hint.textContent="İsim güncellendi.";
      });
      const color=document.createElement("input");color.className="member-color";color.type="color";color.value=member.color;color.title=member.name+" dilim rengi";color.setAttribute("aria-label",member.name+" dilim rengi");
      color.addEventListener("input",()=>{member.color=color.value;saveMembers();const paths=slices.querySelectorAll("path");if(paths[i])paths[i].setAttribute("fill",member.color);});
      li.append(number,input,color);list.append(li);
    });
    button.disabled=spinning||members.length<2;
    if(members.length<2)hint.textContent=members.length?"Çarkı çevirmek için en az 2 kişi gerekli.":"Liste boş. Yeni isim ekleyebilir veya sıfırlayabilirsin.";
  }
  function addHistory(name){
    history.unshift(name);historySection.hidden=false;historyList.replaceChildren();
    history.slice(0,8).forEach(item=>{const li=document.createElement("li");li.textContent=item;historyList.append(li);});
  }
  function spin(){
    if(spinning||members.length<2)return;
    spinning=true;button.disabled=true;hint.textContent="Çark dönüyor…";
    const selectedIndex=Math.floor(Math.random()*members.length);
    currentWinner=members[selectedIndex].name;
    const step=360/members.length,center=-90+(selectedIndex+.5)*step;
    const target=(((-90-center)%360)+360)%360,current=((rotation%360)+360)%360;
    const delta=((target-current)+360)%360;
    rotation+=360*7+delta;wheel.style.transform=`rotate(${rotation}deg)`;
    wheel.parentElement.classList.add("spinning");
    window.setTimeout(()=>{
      spinning=false;button.disabled=false;wheel.parentElement.classList.remove("spinning");
      nameOutput.textContent=currentWinner;modal.hidden=false;hint.textContent="Sonuç belli oldu!";
      addHistory(currentWinner);$("close-modal").focus();
    },5500);
  }
  function closeModal(){modal.hidden=true;button.focus();}
  button.addEventListener("click",spin);
  $("close-modal").addEventListener("click",closeModal);
  $("spin-again").addEventListener("click",()=>{closeModal();spin();});
  modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)closeModal();});
  $("remove-winner").addEventListener("click",()=>{
    if(!currentWinner)return;
    members=members.filter(m=>m.name!==currentWinner);saveMembers();drawWheel();closeModal();
    hint.textContent=currentWinner+" listeden çıkarıldı.";currentWinner=null;
  });
  $("add-member-form").addEventListener("submit",e=>{
    e.preventDefault();const input=$("new-member-name"),name=input.value.trim();
    if(!name)return;
    if(members.some(m=>m.name.toLocaleLowerCase("tr-TR")===name.toLocaleLowerCase("tr-TR"))){hint.textContent="Bu isim zaten listede.";return;}
    members.push({name,color:$("new-member-color").value});saveMembers();drawWheel();input.value="";
    hint.textContent=name+" çarka eklendi.";
  });
  $("reset-button").addEventListener("click",()=>{
    if(spinning)return;
    members=initialMembers.map(x=>({...x}));saveMembers();rotation=0;
    wheel.style.transition="none";wheel.style.transform="rotate(0deg)";
    requestAnimationFrame(()=>{wheel.style.transition="";});
    drawWheel();hint.textContent="11/B listesi yeniden hazır!";
  });
  $("clear-history").addEventListener("click",()=>{history=[];historySection.hidden=true;historyList.replaceChildren();});
  drawWheel();
  if("serviceWorker" in navigator){
    window.addEventListener("load",async()=>{
      try{const registration=await navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"});await registration.update();}
      catch(error){console.warn("Service worker güncellenemedi:",error);}
    });
  }
})();