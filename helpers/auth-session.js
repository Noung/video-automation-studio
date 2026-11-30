const {launchDemoBrowser}=require('./demo-browser');
function validAuthUrl(url){try{return ['https:','http:'].includes(new URL(url).protocol);}catch{return false;}}
async function prepareLogin(url,{signal,onReady=()=>{},launch=launchDemoBrowser}={}){
  if(!validAuthUrl(url))throw Error('Login URL must be HTTP or HTTPS');
  const browser=await launch();
  let closing;
  const close=()=>closing||(closing=browser.close());
  const abort=()=>{close().catch(()=>{});};
  let closed=false;
  const done=new Promise(resolve=>browser.context.once('close',()=>{closed=true;resolve();}));
  signal?.addEventListener('abort',abort,{once:true});
  try{
    if(signal?.aborted)return;
    const page=browser.context.pages()[0]||await browser.context.newPage();
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
    if(!closed&&!signal?.aborted){onReady();await done;}
  }finally{signal?.removeEventListener('abort',abort);await close();}
}
module.exports={prepareLogin,validAuthUrl};
