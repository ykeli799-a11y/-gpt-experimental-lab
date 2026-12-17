"use strict";
const sheet=document.getElementById("sheet");
const preview=document.getElementById("preview");
const sheetCtx=sheet.getContext("2d");
const previewCtx=preview.getContext("2d");
const controls=document.getElementById("controls");
const statusText=document.getElementById("status");
const exportButton=document.getElementById("export");
const randomButton=document.getElementById("randomize");
let manifest=null;
const selected=new Map();
const imageCache=new Map();
let frame=0;
let lastFrameTime=0;

async function getImage(item){
  if(!imageCache.has(item.src)){
    imageCache.set(item.src,new Promise((resolve,reject)=>{
      const img=new Image();
      img.crossOrigin="anonymous";
      img.onload=()=>resolve(img);
      img.onerror=()=>reject(new Error("素材讀取失敗："+item.label));
      img.src=item.src;
    }));
  }
  return imageCache.get(item.src);
}
function drawPreview(){
  if(!manifest)return;
  const fw=manifest.canvas.frameWidth,fh=manifest.canvas.frameHeight;
  previewCtx.clearRect(0,0,fw,fh);
  previewCtx.drawImage(sheet,frame*fw,manifest.canvas.previewDirectionRow*fh,fw,fh,0,0,fw,fh);
}
async function drawCharacter(){
  if(!manifest)return;
  sheetCtx.clearRect(0,0,sheet.width,sheet.height);
  const chosen=manifest.layers.filter(item=>selected.get(item.category)===item.id).sort((a,b)=>a.order-b.order);
  try{
    for(const item of chosen){
      const img=await getImage(item);
      sheetCtx.drawImage(img,0,0,manifest.canvas.width,manifest.canvas.height);
    }
    exportButton.disabled=chosen.length===0;
    statusText.textContent="已組合 "+chosen.length+" 個圖層；素材來源為 LPC 上游。";
    drawPreview();
  }catch(error){statusText.textContent=error.message;exportButton.disabled=true;}
}
function renderControls(){
  controls.replaceChildren();
  const groups=new Map();
  for(const item of manifest.layers){
    if(!groups.has(item.category))groups.set(item.category,[]);
    groups.get(item.category).push(item);
  }
  for(const [category,items] of groups){
    const group=document.createElement("section");group.className="group";
    const title=document.createElement("h3");title.textContent=category;group.append(title);
    const select=document.createElement("select");
    for(const item of items){
      const option=document.createElement("option");option.value=item.id;option.textContent=item.label;select.append(option);
    }
    select.value=selected.get(category)||items[0].id;
    select.addEventListener("change",async()=>{selected.set(category,select.value);await drawCharacter();});
    group.append(select);
    controls.append(group);
  }
}
async function init(){
  try{
    const response=await fetch("assets.json");
    if(!response.ok)throw new Error("無法讀取素材清單");
    manifest=await response.json();
    sheet.width=manifest.canvas.width;sheet.height=manifest.canvas.height;
    preview.width=manifest.canvas.frameWidth;preview.height=manifest.canvas.frameHeight;
    for(const item of manifest.layers)if(!selected.has(item.category))selected.set(item.category,item.id);
    renderControls();
    await drawCharacter();
    statusText.textContent="第一組 LPC 角色素材已載入。可切換圖層並匯出 PNG。";
  }catch(error){statusText.textContent=error.message;}
}
function animate(timestamp){
  if(timestamp-lastFrameTime>130){frame=(frame+1)%manifest.canvas.frames;lastFrameTime=timestamp;drawPreview();}
  requestAnimationFrame(animate);
}
exportButton.addEventListener("click",()=>{
  const link=document.createElement("a");link.download="lpc-character-sheet.png";link.href=sheet.toDataURL("image/png");link.click();
});
randomButton.addEventListener("click",async()=>{
  for(const [category,items] of groupItems()){
    const chosen=items[Math.floor(Math.random()*items.length)];
    selected.set(category,chosen.id);
  }
  renderControls();await drawCharacter();
});
function groupItems(){
  const groups=new Map();
  for(const item of manifest.layers){if(!groups.has(item.category))groups.set(item.category,[]);groups.get(item.category).push(item);}
  return groups;
}
init().then(()=>requestAnimationFrame(animate));
