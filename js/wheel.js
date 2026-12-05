(() => {
  const initialMembers = [
    "Zeynep ÖZTÜRK",
    "Melis Nur BAYRAK",
    "Elif Şule ALEMDAR",
    "Esranur OK",
    "Yunus Emre DEMİRKOL",
    "Mustafa Efe ŞEN",
    "Yunus SATİLMİŞ",
    "Ömer Faruk ELDEMİR",
    "Nazlı SEZER",
    "Ecrin AYDOĞAN",
    "Betül Erva ÇETİN"
  ];
  const colors = ["#ff3b30","#ff9500","#ffd60a","#34c759","#00c7be","#32ade6","#0a84ff","#5856d6","#af52de","#ff2d78","#ff375f"];
  const $ = (id) => document.getElementById(id);
  const wheel = $("wheel");
  const slices = $("wheel-slices");
  const button = $("spin-button");
  const list = $("member-list");
  const modal = $("winner-modal");
  const nameOutput = $("winner-name");
  const count = $("member-count");
  const historySection = $("history-section");
  const historyList = $("history-list");
  const hint = $("spin-hint");
  let members = [...initialMembers];
  let history = [];
  let spinning = false;
  let currentWinner = null;
  let rotation = 0;

  const polar = (cx, cy, radius, angle) => {
    const rad = angle * Math.PI / 180;
    return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
  };
  function drawWheel() {
    slices.replaceChildren();
    const n = members.length;
    if (!n) {
      const empty = document.createElementNS("http://www.w3.org/2000/svg", "text");
      empty.setAttribute("x","300"); empty.setAttribute("y","310"); empty.setAttribute("text-anchor","middle");
      empty.setAttribute("font-size","24"); empty.setAttribute("font-weight","700"); empty.textContent="Liste boş";
      slices.append(empty); return;
    }
    const step = 360 / n;
    members.forEach((member, i) => {
      const start = -90 + i * step;
      const end = start + step;
      const a = polar(300,300,286,start);
      const b = polar(300,300,286,end);
      const path = document.createElementNS("http://www.w3.org/2000/svg","path");
      path.setAttribute("d",`M 300 300 L ${a[0]} ${a[1]} A 286 286 0 0 1 ${b[0]} ${b[1]} Z`);
      path.setAttribute("fill",colors[i % colors.length]);
      path.setAttribute("stroke","#fff"); path.setAttribute("stroke-width","3");
      slices.append(path);
      const mid = start + step / 2;
      const label = document.createElementNS("http://www.w3.org/2000/svg","text");
      label.setAttribute("class","wheel-label");
      label.setAttribute("text-anchor","middle");
      label.setAttribute("dominant-baseline","middle");
      label.setAttribute("transform",`rotate(${mid} 300 300)`);
      label.setAttribute("x","300"); label.setAttribute("y",String(n > 9 ? 125 : 132));
      const wheelNames = ["Zeynep","Melis","Elif","Esranur","Yunus E.","Mustafa","Yunus S.","Ömer","Nazlı","Ecrin","Betül"];
      label.textContent = wheelNames[initialMembers.indexOf(member)] || member.split(" ")[0];
      slices.append(label);
    });
    count.textContent = `${n} kişi`;
    renderList();
  }
  function renderList() {
    list.replaceChildren();
    members.forEach((member,i) => {
      const li=document.createElement("li");
      const number=document.createElement("span"); number.className="member-number"; number.textContent=String(i+1).padStart(2,"0");
      const text=document.createElement("span"); text.textContent=member;
      li.append(number,text); list.append(li);
    });
    button.disabled = spinning || members.length < 2;
    if (members.length < 2) hint.textContent = members.length ? "Çarkı çevirmek için en az 2 kişi gerekli." : "Liste boş. Sıfırla butonuyla geri yükleyebilirsin.";
  }
  function addHistory(name) {
    history.unshift(name);
    historySection.hidden=false;
    historyList.replaceChildren();
    history.slice(0,8).forEach(item=>{const li=document.createElement("li");li.textContent=item;historyList.append(li);});
  }
  function spin() {
    if (spinning || members.length < 2) return;
    spinning=true; button.disabled=true; hint.textContent="Çark dönüyor…";
    const selectedIndex=Math.floor(Math.random()*members.length);
    currentWinner=members[selectedIndex];
    const step=360/members.length;
    const center=-90+(selectedIndex+.5)*step;
    // Seçilen dilimin merkezi dönüş sonunda sabit okun (12 yönü) altına gelir.
    const target=(((-90-center)%360)+360)%360;
    const current=((rotation%360)+360)%360;
    const delta=((target-current)+360)%360;
    rotation += 360*7+delta;
    wheel.style.transform=`rotate(${rotation}deg)`;
    $("wheel").parentElement.classList.add("spinning");
    window.setTimeout(()=>{
      spinning=false; button.disabled=false; $("wheel").parentElement.classList.remove("spinning");
      nameOutput.textContent=currentWinner;
      modal.hidden=false;
      hint.textContent="Sonuç belli oldu!";
      addHistory(currentWinner);
      $("close-modal").focus();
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
    members=members.filter(name=>name!==currentWinner);
    drawWheel(); closeModal();
    hint.textContent=`${currentWinner} listeden çıkarıldı.`;
    currentWinner=null;
  });
  $("reset-button").addEventListener("click",()=>{
    if(spinning)return;
    members=[...initialMembers]; rotation=0; wheel.style.transition="none";wheel.style.transform="rotate(0deg)";
    requestAnimationFrame(()=>{wheel.style.transition="";});
    drawWheel();hint.textContent="11/B listesi yeniden hazır!";
  });
  $("clear-history").addEventListener("click",()=>{history=[];historySection.hidden=true;historyList.replaceChildren();});
  drawWheel();
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
      try {
        const registration = await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
        await registration.update();
      } catch (error) {
        console.warn("Service worker güncellenemedi:", error);
      }
    });
  }
})();