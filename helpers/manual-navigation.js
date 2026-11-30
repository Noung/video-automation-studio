const {spawn}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
function findAutoHotkey(){
  const candidates=[process.env.AUTOHOTKEY_EXE,...[process.env.ProgramFiles,process.env.LOCALAPPDATA&&path.join(process.env.LOCALAPPDATA,'Programs')].filter(Boolean).map(p=>path.join(p,'AutoHotkey','v2','AutoHotkey64.exe'))];
  return candidates.find(p=>p&&fs.existsSync(p));
}
async function manualNavigate(page,url,{signal}={}){
  const exe=findAutoHotkey();
  if(!exe)throw Error('AutoHotkey v2 not found. Install it or set AUTOHOTKEY_EXE.');
  if(signal?.aborted)throw Error('Stopped');
  const parsed=new URL(url);
  if(parsed.username||parsed.password)throw Error('Credentials in URL are not supported');
  const title='VideoStudio-'+randomUUID();
  await page.goto('about:blank');
  await page.evaluate(title=>{document.title=title;},title);
  await page.bringToFront();
  const navigation=page.waitForURL(u=>u.href!=='about:blank',{timeout:60000,waitUntil:'domcontentloaded'});
  navigation.catch(()=>{});
  await new Promise((resolve,reject)=>{
    if(signal?.aborted)return reject(Error('Stopped'));
    const child=spawn(exe,[path.join(__dirname,'../scripts/manual-navigation.ahk'),title,parsed.href],{windowsHide:true,stdio:'ignore'});
    const abort=()=>child.kill();
    const timer=setTimeout(abort,45000);
    signal?.addEventListener('abort',abort,{once:true});
    const cleanup=()=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);};
    child.once('error',e=>{cleanup();reject(e);});
    child.once('exit',code=>{cleanup();if(code===0&&!signal?.aborted)resolve();else reject(Error('Manual navigation stopped or Chrome lost focus (code '+code+')'));});
  });
  await navigation;
}
module.exports={findAutoHotkey,manualNavigate};
