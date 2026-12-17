"use strict";
const sheet=document.getElementById("sheet");
const preview=document.getElementById("preview");
const sheetCtx=sheet.getContext("2d");
const previewCtx=preview.getContext("2d");
const controls=document.getElementById("controls");
const statusText=document.getElementById("status");
const exportButton=document.getElementById("export");
const randomButton=document.getElementById("randomize");
const animationSelect=document.getElementById("animation");
let manifest=null;
const selected=new Map();
const imageCache=new Map();
let frame=0,lastFrameTime=0,drawing=false,renderAgain=false;

function sourceForAnimation(item,animation){
  if(item.animationSources&&item.animationSources[animation])return item.animationSources[animation];
  if(item.sourcePath&&item.sourcePath.includes("/spellcast/")){
    const path=item.sourcePath.replace("/spellcast/","/"+animation+"/");
    return item.src.replace(item.sourcePath,path);
  }
  if(item.sourcePath&&item.sourcePath.endsWith("/spellcast.png")){
    const path=item.sourcePath.replace(/spellcast\.png$/,animation+".png");
    return item.src.replace(item.sourcePath,path);
  }
  return item.src;
}
async function getImage(url){
  if(!imageCache.has(url)){
    imageCache.set(url,new Promise((resolve,reject)=>{
      const img=new Image();img.crossOrigin="anonymous";
      img.onload=()=>resolve(img);
      img.onerror=()=>reject(new Error("素材讀取失敗："+url.split("/").slice(-4).join("/")));
      img.src=url;
    }));
  }
  return imageCache.get(url);
}
function drawPreview(){
  if(!manifest)return;
  const fw=manifest.canvas.frameWidth,fh=manifest.canvas.frameHeight;
  previewCtx.clearRect(0,0,fw,fh);previewCtx.imageSmoothingEnabled=false;
  previewCtx.drawImage(sheet,frame*fw,manifest.canvas.previewDirectionRow*fh,fw,fh,0,0,fw,fh);
}
async function drawCharacter(){
  if(!manifest)return;
  if(drawing){renderAgain=true;return;}
  drawing=true;renderAgain=false;exportButton.disabled=true;
  const chosen=manifest.layers.filter(item=>selected.get(item.category)===item.id).sort((a,b)=>a.order-b.order);
  const animation=animationSelect.value;
  try{
    const loaded=[];
    for(const item of chosen){
      let url=sourceForAnimation(item,animation);
      try{loaded.push({item,img:await getImage(url)});}
      catch(error){
        if(animation!=="spellcast"&&item.sourcePath){
          const fallback=sourceForAnimation(item,"spellcast");
          loaded.push({item,img:await getImage(fallback)});
        }else throw error;
      }
    }
    sheetCtx.clearRect(0,0,sheet.width,sheet.height);
    for(const entry of loaded)sheetCtx.drawImage(entry.img,0,0,manifest.canvas.width,manifest.canvas.height);
    exportButton.disabled=loaded.length===0;
    statusText.textContent="已組合 "+loaded.length+" 個圖層｜動作："+animation+"｜預覽自動播放";
    drawPreview();
  }catch(error){statusText.textContent=error.message;exportButton.disabled=true;}
  finally{drawing=false;if(renderAgain){renderAgain=false;void drawCharacter();}}
}
function renderControls(){
  controls.replaceChildren();
  const groups=new Map();
  for(const item of manifest.layers){if(!groups.has(item.category))groups.set(item.category,[]);groups.get(item.category).push(item);}
  for(const [category,items] of groups){
    const group=document.createElement("section");group.className="group";
    const title=document.createElement("h3");title.textContent=category;group.append(title);
    const select=document.createElement("select");select.setAttribute("aria-label",category);
    for(const item of items){const option=document.createElement("option");option.value=item.id;option.textContent=item.label;select.append(option);}
    select.value=selected.get(category)||items[0].id;
    select.addEventListener("change",async()=>{selected.set(category,select.value);await drawCharacter();});
    group.append(select);controls.append(group);
  }
}
function groupItems(){
  const groups=new Map();
  for(const item of manifest.layers){if(!groups.has(item.category))groups.set(item.category,[]);groups.get(item.category).push(item);}
  return groups;
}
async function init(){
  try{
    const response=await fetch("assets.json");if(!response.ok)throw new Error("無法讀取素材清單（HTTP "+response.status+"）");
    manifest=await response.json();
    if(!manifest.canvas||!Array.isArray(manifest.layers)||manifest.layers.length===0)throw new Error("素材清單格式不完整。");
    sheet.width=manifest.canvas.width;sheet.height=manifest.canvas.height;
    preview.width=manifest.canvas.frameWidth;preview.height=manifest.canvas.frameHeight;
    for(const item of manifest.layers)if(!selected.has(item.category))selected.set(item.category,item.id);
    animationSelect.replaceChildren();
    for(const animation of manifest.animations||["spellcast"]){const option=document.createElement("option");option.value=animation;option.textContent=animation;animationSelect.append(option);}
    animationSelect.value=manifest.defaultAnimation||"spellcast";
    animationSelect.addEventListener("change",drawCharacter);
    renderControls();await drawCharacter();
  }catch(error){manifest=null;statusText.textContent="初始化失敗："+error.message;exportButton.disabled=true;randomButton.disabled=true;}
}
function animate(timestamp){
  if(manifest&&timestamp-lastFrameTime>130){frame=(frame+1)%manifest.canvas.frames;lastFrameTime=timestamp;drawPreview();}
  requestAnimationFrame(animate);
}
exportButton.addEventListener("click",()=>{
  try{const link=document.createElement("a");link.download="lpc-character-"+animationSelect.value+".png";link.href=sheet.toDataURL("image/png");link.click();}
  catch(error){statusText.textContent="匯出失敗：瀏覽器可能封鎖跨來源圖片。"+error.message;}
});
randomButton.addEventListener("click",async()=>{
  if(!manifest)return;
  for(const [category,items] of groupItems())selected.set(category,items[Math.floor(Math.random()*items.length)].id);
  renderControls();await drawCharacter();
});
init().then(()=>requestAnimationFrame(animate));
