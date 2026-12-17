"use strict";
const sheet=document.getElementById("sheet"),preview=document.getElementById("preview");
const sheetCtx=sheet.getContext("2d"),previewCtx=preview.getContext("2d");
const controls=document.getElementById("controls"),statusText=document.getElementById("status");
const exportButton=document.getElementById("export"),randomButton=document.getElementById("randomize");
const animationSelect=document.getElementById("animation");
let manifest=null,animationName="spellcast",cyclePosition=0,lastFrameTime=0,drawing=false,drawVersion=0,skinTone="light";
const selected=new Map(),imageCache=new Map();
function genderNow(){
 const body=manifest.layers.find(x=>x.category==="body"&&x.id===selected.get("body"));
 return body?.gender||"male";
}
function availableItems(category){
 const gender=genderNow();
 return manifest.layers.filter(x=>x.category===category&&(category==="body"||!x.gender||x.gender===gender));
}
function normalizeSelections(){
 const categories=[...new Set(manifest.layers.map(x=>x.category))];
 for(const category of categories){
  const items=availableItems(category);
  if(items.length&&!items.some(x=>x.id===selected.get(category)))selected.set(category,items[0].id);
 }
}
const bodyPalettes={
 light:["#271920","#99423c","#cc8665","#E4A47C","#F9D5BA","#FAECE7"],
 amber:["#281716","#9E3E37","#D28144","#EA9F54","#FDD082","#FBE7A4"],
 olive:["#271920","#442725","#7F4C31","#AE6B3F","#D38B59","#E4A47C"],
 taupe:["#271920","#503734","#785946","#936849","#BA8454","#C7935F"],
 bronze:["#1A1213","#442725","#644133","#7F4C31","#AE6B3F","#D38B59"],
 brown:["#120E10","#412B29","#5F4539","#76513A","#9C663E","#B8773F"],
 black:["#000000","#1A1213","#2E1F1C","#442725","#603429","#7F4C31"],
 blue:["#16171B","#46425D","#586B90","#748DA4","#A9C9CA","#C8E8E8"],
 lavender:["#16171B","#393B44","#787C8F","#A0A5BC","#C9D0EE","#FBECE6"]
};
const skinSource=["#271920","#99423c","#cc8665","#E4A47C","#F9D5BA","#FAECE7"];
function hexRgb(hex){return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];}
function recolorBody(img){
 if(skinTone==="light")return img;
 const canvas=document.createElement("canvas");canvas.width=img.width;canvas.height=img.height;
 const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0);
 const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),data=pixels.data;
 const from=skinSource.map(hexRgb),to=bodyPalettes[skinTone].map(hexRgb);
 for(let i=0;i<data.length;i+=4){
  if(data[i+3]===0)continue;
  for(let c=0;c<from.length;c++){
   if(Math.abs(data[i]-from[c][0])<=1&&Math.abs(data[i+1]-from[c][1])<=1&&Math.abs(data[i+2]-from[c][2])<=1){
    data[i]=to[c][0];data[i+1]=to[c][1];data[i+2]=to[c][2];break;
   }
  }
 }
 ctx.putImageData(pixels,0,0);return canvas;
}
function sourceFor(item,name){
 if(!(item.animations||[]).includes(name))return null;
 return item.src.includes("/spellcast/")?item.src.replace("/spellcast/","/"+name+"/"):item.src.replace("/spellcast.png","/"+name+".png");
}
async function getImage(src,label){
 if(!imageCache.has(src))imageCache.set(src,new Promise((resolve,reject)=>{
  const img=new Image();img.crossOrigin="anonymous";
  img.onload=()=>resolve(img);img.onerror=()=>{imageCache.delete(src);reject(new Error("素材讀取失敗："+label));};img.src=src;
 }));
 return imageCache.get(src);
}
function currentFrame(){const c=manifest.animations[animationName].cycle;return c[cyclePosition%c.length];}
function drawPreview(){
 if(!manifest)return;const fw=manifest.canvas.frameWidth,fh=manifest.canvas.frameHeight;
 previewCtx.clearRect(0,0,fw,fh);previewCtx.imageSmoothingEnabled=false;
 previewCtx.drawImage(sheet,currentFrame()*fw,manifest.canvas.previewDirectionRow*fh,fw,fh,0,0,fw,fh);
}
async function drawCharacter(){
 if(!manifest)return;const version=++drawVersion;drawing=true;exportButton.disabled=true;
 const cfg=manifest.animations[animationName],gender=genderNow();
 const chosen=manifest.layers.filter(x=>selected.get(x.category)===x.id&&(!x.gender||x.gender===gender)&&sourceFor(x,animationName)).sort((a,b)=>a.order-b.order);
 try{
  const loaded=[];
  for(const item of chosen){let img=await getImage(sourceFor(item,animationName),item.label+"（"+cfg.label+"）");if(item.category==="body"||item.category==="head")img=recolorBody(img);loaded.push({item,img});}
  if(version!==drawVersion)return;
  sheet.width=cfg.width;sheet.height=manifest.canvas.height;sheetCtx.clearRect(0,0,sheet.width,sheet.height);
  for(const x of loaded)sheetCtx.drawImage(x.img,0,0);
  exportButton.disabled=loaded.length===0;
  const skipped=manifest.layers.filter(x=>selected.get(x.category)===x.id&&(!x.gender||x.gender===gender)&&!sourceFor(x,animationName)).length;
  statusText.textContent="已載入 "+loaded.length+" 個圖層｜"+(gender==="female"?"女性":"男性")+"｜"+cfg.label+"動畫"+(skipped?"（略過 "+skipped+" 個不支援此動畫的圖層）":"");
  cyclePosition=0;drawPreview();
 }catch(e){statusText.textContent=e.message+"。請確認網路連線或上游素材路徑。";exportButton.disabled=true;}
 finally{if(version===drawVersion)drawing=false;}
}
function renderControls(){
 controls.replaceChildren();const categories=[...new Set(manifest.layers.map(x=>x.category))];
 for(const category of categories){
  const items=availableItems(category);if(!items.length)continue;
  const group=document.createElement("section");group.className="group";
  const title=document.createElement("h3");title.textContent=({body:"角色性別",head:"頭部",legs:"褲子",shoes:"鞋子",clothes:"服裝",hair:"髮型",weapon_back:"背後武器",weapon_front:"前方武器"}[category]||category);group.append(title);
  const select=document.createElement("select");select.setAttribute("aria-label",title.textContent);
  for(const x of items){const o=document.createElement("option");o.value=x.id;o.textContent=x.label;select.append(o);}
  select.value=selected.get(category)||items[0].id;
  select.addEventListener("change",async()=>{
   selected.set(category,select.value);
   if(category==="body")normalizeSelections();
   renderControls();await drawCharacter();
  });
  group.append(select);controls.append(group);
 }
}
async function init(){
 try{
  const r=await fetch("assets.json");if(!r.ok)throw new Error("無法讀取素材清單（HTTP "+r.status+"）");
  manifest=await r.json();if(!manifest.canvas||!Array.isArray(manifest.layers)||!manifest.animations)throw new Error("素材清單格式不完整");
  sheet.width=manifest.animations.spellcast.width;sheet.height=manifest.canvas.height;
  preview.width=manifest.canvas.frameWidth;preview.height=manifest.canvas.frameHeight;
  for(const category of [...new Set(manifest.layers.map(x=>x.category))]){
   const items=manifest.layers.filter(x=>x.category===category);
   selected.set(category,items[0].id);
  }
  normalizeSelections();renderControls();document.getElementById("skin-tone").addEventListener("change",async e=>{skinTone=e.target.value;await drawCharacter();});animationSelect.replaceChildren();
  for(const [key,cfg] of Object.entries(manifest.animations)){const o=document.createElement("option");o.value=key;o.textContent=cfg.label;animationSelect.append(o);}
  animationSelect.addEventListener("change",async()=>{animationName=animationSelect.value;cyclePosition=0;await drawCharacter();});
  await drawCharacter();
 }catch(e){manifest=null;statusText.textContent="初始化失敗："+e.message;exportButton.disabled=true;randomButton.disabled=true;animationSelect.disabled=true;}
}
function animate(t){
 if(manifest&&!drawing){const c=manifest.animations[animationName];if(t-lastFrameTime>c.speed){cyclePosition=(cyclePosition+1)%c.cycle.length;lastFrameTime=t;drawPreview();}}
 requestAnimationFrame(animate);
}
exportButton.addEventListener("click",()=>{
 try{const a=document.createElement("a");a.download="lpc-character-"+genderNow()+"-"+animationName+".png";a.href=sheet.toDataURL("image/png");a.click();statusText.textContent="PNG 已產生，請查看瀏覽器下載項目。";}
 catch(e){statusText.textContent="匯出失敗：Canvas 可能受到跨來源圖片限制。"+e.message;}
});
function applyPreset(ids){
 if(!manifest)return;
 for(const id of ids){
  const item=manifest.layers.find(x=>x.id===id);
  if(item)selected.set(item.category,item.id);
 }
 renderControls();drawCharacter();
}
document.getElementById("preset-male").addEventListener("click",()=>applyPreset(["body_male","head_human_male","pants_orange","shoes_revised","armor_leather"]));
document.getElementById("preset-female").addEventListener("click",()=>applyPreset(["body_female","head_female","pants_thin","shoes_thin","armor_leather_female"]));
randomButton.addEventListener("click",async()=>{
 if(!manifest)return;
 const female=Math.random()<0.5;
 const preset=female?["body_female","head_female","pants_thin","shoes_thin"]:["body_male","head_human_male","pants_orange","shoes_revised"];
 applyPreset(preset);
 const hair=manifest.layers.filter(x=>x.category==="hair");
 if(hair.length)selected.set("hair",hair[Math.floor(Math.random()*hair.length)].id);
 const clothes=manifest.layers.filter(x=>x.category==="clothes"&&(female?x.id.endsWith("_female"):!x.id.endsWith("_female")&&x.id!=="cloak_black"));
 if(clothes.length)selected.set("clothes",clothes[Math.floor(Math.random()*clothes.length)].id);
 renderControls();await drawCharacter();
});
init().then(()=>requestAnimationFrame(animate));
