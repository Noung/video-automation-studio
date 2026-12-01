const {createDemo}=require('./demo-helper');
const {launchDemoBrowser}=require('./demo-browser');
const {manualNavigate}=require('./manual-navigation');
const {validateElements,validFallbacks,resolveLocator}=require('./element-library');
const {validDemoFile,uploadDemoFile}=require('./demo-upload');
const actions=['navigate','click','type','scroll','select','press','wait','manualPause','waitUrl','waitElement','uploadFile'];
const targetActions=['click','type','scroll','select','waitElement','uploadFile'];
function validUrl(value){try{return ['http:','https:','file:'].includes(new URL(value).protocol);}catch{return false;}}
function validate(project){
  validateElements(project.elements??[]);
  if(!['direct','manual'].includes(project.navigationMode??'direct'))throw Error('Invalid navigation mode');
  if(!validUrl(project.url)||!Array.isArray(project.steps)||project.steps.length>200)throw Error('Invalid scenario');
  for(const [i,s] of project.steps.entries()){
    const fail=()=>{throw Error('Invalid step '+(i+1));};
    if(!s||!actions.includes(s.action))fail();
    if(s.fallbacks!==undefined&&!validFallbacks(s.fallbacks))fail();
    if(targetActions.includes(s.action)&&(typeof s.selector!=='string'||!s.selector.trim()||s.selector.length>2000))fail();
    if(s.action==='uploadFile'&&!validDemoFile(s.value))fail();
    if(['type','select','press','navigate'].includes(s.action)&&(typeof s.value!=='string'||s.value.length>10000))fail();
    if(s.action==='navigate'&&!validUrl(s.value))fail();
    if(s.action==='press'&&!/^(Enter|Tab|Escape|Backspace|Delete|Arrow(Up|Down|Left|Right)|Home|End|Space)$/.test(s.value))fail();
    if(s.action==='wait'&&(!Number.isInteger(s.ms)||s.ms<0||s.ms>60000))fail();
    if(['waitUrl','waitElement'].includes(s.action)&&(!Number.isInteger(s.ms)||s.ms<100||s.ms>300000))fail();
    if(s.action==='waitUrl'&&!validUrl(s.value))fail();
  }
}
async function runScenario(project,{headless=false,onStep=()=>{},onPause=async()=>{throw Error('Manual pause requires a controller');},signal,keepOpen=false,beforeNavigate,afterSteps,onCleanup}={}){
  validate(project);
  const browser=await launchDemoBrowser({headless,viewport:headless?{width:1280,height:720}:null,blankStart:project.navigationMode==='manual'||!!beforeNavigate});
  let closing;
  const close=()=>closing||(closing=browser.close());
  const abort=()=>{close().catch(()=>{});};
  signal?.addEventListener('abort',abort,{once:true});
  try{
    if(signal?.aborted)throw Error('Stopped');
    const page=(project.navigationMode==='manual'||beforeNavigate?browser.context.pages().find(p=>p.url()==='about:blank'):browser.context.pages()[0])||await browser.context.newPage();
    if(project.navigationMode==='manual'){
      await page.goto('about:blank');
      await page.bringToFront();
      for(const other of browser.context.pages())if(other!==page)await other.close();
    }
    page.setDefaultTimeout(10000);page.setDefaultNavigationTimeout(30000);
    let demo;
    if(project.navigationMode!=='manual')demo=await createDemo(page,headless?{typingDelay:1,moveDuration:32}:{});
    const navigate=async url=>{await page.goto(url,{waitUntil:'domcontentloaded'});await demo.preparePage({waitMs:headless?10:2000});};
    if(beforeNavigate)await beforeNavigate(page);
    if(signal?.aborted)throw Error('Stopped');
    if(project.navigationMode==='manual'){
      if(headless)throw Error('Manual navigation requires visible Chrome');
      await manualNavigate(page,project.url,{signal});
      demo=await createDemo(page);
      await demo.preparePage();
    }else await navigate(project.url);
    for(const [i,s] of project.steps.entries()){
      if(signal?.aborted)throw Error('Stopped');
      onStep(i+1);
      const locator=targetActions.includes(s.action)?await resolveLocator(page,s.selector,s.fallbacks??[],s.action==='waitElement'?s.ms:10000):null;
      switch(s.action){
        case 'navigate':await navigate(s.value);break;
        case 'click':await demo.click(locator);break;
        case 'uploadFile':await uploadDemoFile({page,demo,locator,projectUrl:project.url,value:s.value,signal});break;
        case 'type':await demo.type(locator,s.value);break;
        case 'scroll':await demo.scrollTo(locator);break;
        case 'select':await demo.scrollTo(locator);await locator.selectOption({label:s.value});break;
        case 'press':await page.keyboard.press(s.value);break;
        case 'wait':await demo.pause(s.ms);break;
        case 'waitUrl':await page.waitForURL(u=>u.href===new URL(s.value).href,{timeout:s.ms,waitUntil:'domcontentloaded'});break;
        case 'waitElement':await locator.waitFor({state:'visible',timeout:s.ms});break;
        case 'manualPause':await onPause();if(signal?.aborted)throw Error('Stopped');break;
      }
    }
    if(afterSteps&&!signal?.aborted)await afterSteps(page);
    if(keepOpen&&!signal?.aborted){onStep('finished');await new Promise(resolve=>{browser.context.once('close',resolve);signal?.addEventListener('abort',resolve,{once:true});});}
    return true;
  }finally{signal?.removeEventListener('abort',abort);try{await onCleanup?.();}finally{await close();}}
}
module.exports={validate,runScenario};
