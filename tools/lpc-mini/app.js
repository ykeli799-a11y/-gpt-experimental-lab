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
let drawing=false;

async function getImage(item){
  if(!imageCache.has(item.src)){
    imageCache.set(item.src,new Promise((resolve,reject)=>{
      const img=new Image();
      img.crossOrigin="anonymous";
      img.onload=()=>resolve(img);
      img.onerror=()=>reject(new Error("素材讀取失敗："+item.label+"。請確認網路連線或上游圖片是否可讀取。"));
      img.src=item.src;
    }));
  }
  return imageCache.get(item.src);
}
function drawPreview(){
  if(!manifest)return;
  const fw=manifest.canvas.frameWidth,fh=manifest.canvas.frameHeight;
  previewCtx.clearRect(0,0,fw,fh);
  previewCtx.imageSmoothingEnabled=false;
  previewCtx.drawImage(sheet,frame*fw,manifest.canvas.previewDirectionRow*fh,fw,fh,0,0,fw,fh);
}
async function drawCharacter(){
  if(!manifest||drawing)return;
  drawing=true;
  exportButton.disabled=true;
  const chosen=manifest.layers.filter(item=>selected.get(item.category)===item.id).sort((a,b)=>a.order-b.order);
  try{
    const loaded=[];
    for(const item of chosen)loaded.push({item,img:await getImage(item)});
    sheetCtx.clearRect(0,0,sheet.width,sheet.height);
    for(const entry of loaded)sheetCtx.drawImage(entry.img,0,0,manifest.canvas.width,manifest.canvas.height);
    exportButton.disabled=loaded.length===0;
    statusText.textContent="已載入並組合 "+loaded.length+" 個圖層。";
    drawPreview();
  }catch(error){
    statusText.textContent=error.message;
    exportButton.disabled=true;
  }finally{drawing=false;}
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
    select.setAttribute("aria-label",category);
    for(const item of items){
      const option=document.createElement("option");option.value=item.id;option.textContent=item.label;select.append(option);
    }
    select.value=selected.get(category)||items[0].id;
    select.addEventListener("change",async()=>{selected.set(category,select.value);await drawCharacter();});
    group.append(select);controls.append(group);
  }
}
async function init(){
  try{
    const response=await fetch("assets.json");
    if(!response.ok)throw new Error("無法讀取素材清單（HTTP "+response.status+"）");
    manifest=await response.json();
    if(!manifest.canvas||!Array.isArray(manifest.layers)||manifest.layers.length===0)throw new Error("素材清單格式不完整。");
    sheet.width=manifest.canvas.width;sheet.height=manifest.canvas.height;
    preview.width=manifest.canvas.frameWidth;preview.height=manifest.canvas.frameHeight;
    for(const item of manifest.layers)if(!selected.has(item.category))selected.set(item.category,item.id);
    renderControls();
    await drawCharacter();
  }catch(error){
    manifest=null;
    statusText.textContent="初始化失敗："+error.message;
    exportButton.disabled=true;randomButton.disabled=true;
  }
}
function animate(timestamp){
  if(manifest&&timestamp-lastFrameTime>130){
    frame=(frame+1)%manifest.canvas.frames;
    lastFrameTime=timestamp;
    drawPreview();
  }
  requestAnimationFrame(animate);
}
exportButton.addEventListener("click",()=>{
  try{
    const link=document.createElement("a");
    link.download="lpc-character-sheet.png";
    link.href=sheet.toDataURL("image/png");
    link.click();
    statusText.textContent="PNG 已產生，請查看瀏覽器下載項目。";
  }catch(error){
    statusText.textContent="匯出失敗：瀏覽器可能因跨來源圖片安全限制封鎖 Canvas。"+error.message;
  }
});
randomButton.addEventListener("click",async()=>{
  if(!manifest)return;
  for(const [category,items] of groupItems()){
    const chosen=items[Math.floor(Math.random()*items.length)];
    selected.set(category,chosen.id);
  }
  renderControls();await drawCharacter();
});
function groupItems(){
  const groups=new Map();
  for(const item of manifest.layers){
    if(!groups.has(item.category))groups.set(item.category,[]);
    groups.get(item.category).push(item);
  }
  return groups;
}
init().then(()=>requestAnimationFrame(animate));
