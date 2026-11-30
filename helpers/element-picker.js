const {launchDemoBrowser}=require('./demo-browser');
// Runs inside the page. No input values or page text are collected.
function installPicker(){
  if(window!==window.top||window.__studioPickerInstalled)return;
  if(!document.documentElement){document.addEventListener('DOMContentLoaded',installPicker,{once:true});return;}
  window.__studioPickerInstalled=true;
  const esc=CSS.escape;
  const unique=s=>{try{return document.querySelectorAll(s).length===1;}catch{return false;}};
  function selector(el){
    const tag=el.localName;
    if(el.id&&!/\d{4,}|^[a-f0-9-]{20,}$|^:.*:$|^_r_.*_$|^(radix|react-aria|headlessui|mui)[-_:]/i.test(el.id)){
      const s='#'+esc(el.id);if(unique(s))return s;
    }
    for(const attr of ['data-testid','data-test','data-qa','name','aria-label','placeholder','title','role','contenteditable']){
      const v=el.getAttribute(attr);
      if(v&&v.length<120){const s=tag+'['+attr+'='+esc(v)+']';if(unique(s))return s;}
    }
    const parts=[];
    for(let node=el;node&&node.nodeType===1;node=node.parentElement){
      const parent=node.parentElement;
      const siblings=parent?Array.from(parent.children).filter(n=>n.localName===node.localName):[];
      parts.unshift(node.localName+(siblings.length>1?':nth-of-type('+(siblings.indexOf(node)+1)+')':''));
      const s=parts.join(' > ');if(unique(s))return s;
    }
    return null;
  }
  const overlay=document.createElement('div');
  overlay.style.cssText='position:fixed;pointer-events:none;z-index:2147483647;border:2px solid #2563eb;background:#2563eb18;display:none;box-sizing:border-box';
  const badge=document.createElement('button');
  badge.id='studio-picker-toggle';
  badge.type='button';
  badge.textContent='Picker Mode | Switch to Navigation';
  badge.style.cssText='all:initial;position:fixed;top:8px;right:8px;z-index:2147483647;background:#173b70;color:white;padding:10px 14px;border-radius:6px;font:14px sans-serif;pointer-events:auto;cursor:pointer;border:1px solid white;box-shadow:0 2px 8px #0005';
  document.documentElement.append(overlay,badge);
  const target=e=>e.target instanceof Element?e.target.closest('button,a,input,textarea,select,[role=button],[contenteditable=true]')||e.target:null;
  let picked=false,active=true;
  const isControl=e=>e.composedPath().includes(badge);
  function toggle(){
    if(picked)return;
    active=!active;overlay.style.display='none';
    badge.textContent=active?'Picker Mode | Switch to Navigation':'Navigation Mode | Switch to Picker';
    badge.style.background=active?'#173b70':'#166534';
  }
  window.addEventListener('pointermove',e=>{
    if(isControl(e)){overlay.style.display='none';return;}
    const el=target(e);if(!el||picked||!active)return;
    const r=el.getBoundingClientRect();
    Object.assign(overlay.style,{display:'block',left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'});
  },true);
  function block(e){e.preventDefault();e.stopImmediatePropagation();}
  for(const name of ['pointerup','mousedown','mouseup','click','dblclick','contextmenu'])window.addEventListener(name,e=>{
    if(isControl(e)){block(e);if(name==='click')toggle();return;}
    if(active)block(e);
  },true);
  window.addEventListener('pointerdown',e=>{
    if(isControl(e)){block(e);return;}
    if(!active)return;
    block(e);if(picked)return;
    const el=target(e);
    if(!el||el.getRootNode()!==document)return;
    const s=selector(el);
    if(!s||!unique(s))return;
    picked=true;badge.textContent='Element selected';
    window.__studioPick(s).catch(()=>{});
  },true);
  window.addEventListener('keydown',e=>{
    if(e.altKey&&e.code==='KeyP'){block(e);if(!e.repeat)toggle();}
    else if(e.key==='Escape'&&active){block(e);window.__studioPick(null);}
  },true);
}
async function pickElement(url,{signal,onReady=()=>{},headless=false,launch=launchDemoBrowser}={}){
  const browser=await launch({headless,viewport:headless?{width:1280,height:720}:null});
  let closing;
  const close=()=>closing||(closing=browser.close());
  const abort=()=>close().catch(()=>{});
  let resolvePick;
  const result=new Promise(resolve=>{resolvePick=resolve;});
  browser.context.once('close',()=>resolvePick(null));
  signal?.addEventListener('abort',abort,{once:true});
  try{
    if(signal?.aborted)return null;
    const page=browser.context.pages()[0]||await browser.context.newPage();
    await page.exposeBinding('__studioPick',async({frame},s)=>{
      if(frame!==page.mainFrame())return;
      if(s===null){resolvePick(null);return;}
      if(typeof s==='string'&&s.length<=2000&&await frame.evaluate(s=>{try{return document.querySelectorAll(s).length===1;}catch{return false;}},s))resolvePick(s);
    });
    await page.addInitScript(installPicker);
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
    await page.evaluate(installPicker);
    onReady(page);
    return await result;
  }finally{signal?.removeEventListener('abort',abort);await close();}
}
module.exports={pickElement,installPicker};
