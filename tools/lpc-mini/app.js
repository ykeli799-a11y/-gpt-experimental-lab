"use strict";
const canvas=document.getElementById("preview");
const ctx=canvas.getContext("2d");
const categorySelect=document.getElementById("category");
const layerList=document.getElementById("layers");
const statusText=document.getElementById("status");
const exportButton=document.getElementById("export");
let manifest=null;
const selected=new Map();
const imageCache=new Map();

async function loadManifest(){
  try{
    const response=await fetch("assets.json");
    if(!response.ok) throw new Error("無法讀取 assets.json");
    manifest=await response.json();
    canvas.width=manifest.canvas.width;
    canvas.height=manifest.canvas.height;
    const categories=[...new Set(manifest.layers.map(item=>item.category))];
    for(const category of categories){
      const option=document.createElement("option");
      option.value=category;option.textContent=category;
      categorySelect.append(option);
    }
    renderControls();
    await drawCharacter();
    statusText.textContent=manifest.layers.length
      ? "素材清單已載入。選擇圖層即可組合角色。"
      : "生成器核心已建立；目前素材清單為空，下一步挑選少量相容 LPC PNG 圖層。";
  }catch(error){statusText.textContent=error.message;}
}
function renderControls(){
  layerList.replaceChildren();
  const category=categorySelect.value;
  const groups=new Map();
  for(const item of manifest.layers){
    if(category!=="all"&&item.category!==category) continue;
    if(!groups.has(item.category)) groups.set(item.category,[]);
    groups.get(item.category).push(item);
  }
  for(const [name,items] of groups){
    const heading=document.createElement("h3");heading.textContent=name;heading.style.fontSize="1rem";layerList.append(heading);
    for(const item of items){
      const row=document.createElement("div");row.className="layer";
      const label=document.createElement("label");
      const radio=document.createElement("input");radio.type="radio";radio.name="layer-"+name;radio.value=item.id;radio.checked=selected.get(name)===item.id;radio.style.width="auto";radio.style.marginRight="8px";
      radio.addEventListener("change",async()=>{selected.set(name,item.id);await drawCharacter();renderControls();});
      label.append(radio,document.createTextNode(item.label));
      const note=document.createElement("small");note.textContent=[item.author,item.license].filter(Boolean).join(" · ");
      row.append(label,note);layerList.append(row);
    }
  }
  if(!manifest.layers.length){const p=document.createElement("p");p.className="muted";p.textContent="尚未加入素材。";layerList.append(p);}
}
async function getImage(item){
  if(!imageCache.has(item.src)){
    imageCache.set(item.src,new Promise((resolve,reject)=>{
      const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error("圖片載入失敗："+item.src));img.src=item.src;
    }));
  }
  return imageCache.get(item.src);
}
async function drawCharacter(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const chosen=manifest.layers.filter(item=>selected.get(item.category)===item.id).sort((a,b)=>a.order-b.order);
  try{
    for(const item of chosen){const img=await getImage(item);ctx.drawImage(img,0,0,canvas.width,canvas.height);}
    exportButton.disabled=chosen.length===0;
    statusText.textContent=chosen.length+" 個圖層已組合";
  }catch(error){statusText.textContent=error.message;}
}
categorySelect.addEventListener("change",renderControls);
exportButton.addEventListener("click",()=>{
  const link=document.createElement("a");link.download="lpc-character.png";link.href=canvas.toDataURL("image/png");link.click();
});
loadManifest();
