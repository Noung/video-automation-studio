const {chromium}=require('playwright');
const {validate}=require('./scenario');
const {validateElements}=require('./element-library');
const {validAuthUrl}=require('./auth-session');
const {findAutoHotkey}=require('./manual-navigation');
const {resolveDemoFile}=require('./demo-upload');
const targets=['click','type','scroll','select','waitElement','uploadFile'];
const dynamic=s=>/#(?:\\:|:|_r_|radix[-_:]|react-aria[-_:]|headlessui[-_:]|mui[-_:])|#[-\w]*\d{4,}/i.test(s);
async function inspectScenario(p){
  const issues=[],rows=[];
  const add=(level,scope,message)=>issues.push({level,scope,message});
  if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Invalid project');
  try{
    validate({...p,elements:[],steps:[]});
    if(typeof p.name!=='string'||!p.name.trim()||p.name.length>150)throw Error('กรุณาระบุชื่อโปรเจกต์');
    if(!['none','manual'].includes(p.authMode??'none')||(p.authMode==='manual'&&!validAuthUrl(p.url)))throw Error('Authentication settings ไม่ถูกต้อง');
    if(p.navigationMode==='manual'&&!findAutoHotkey())throw Error('ไม่พบ AutoHotkey v2');
    rows.push({scope:'Project',status:'pass'});
  }catch(e){add('error','Project',e.message);rows.push({scope:'Project',status:'error'});}
  let library=[];
  try{validateElements(p.elements??[]);library=p.elements??[];}catch(e){add('error','Element Library',e.message);}
  if(p.authMode==='manual')add('warning','Project','ต้องตรวจสอบ Login Session / MFA ด้วยตนเอง');
  const steps=Array.isArray(p.steps)?p.steps:[];
  if(!Array.isArray(p.steps)||steps.length>200)add('error','Scenario','ต้องมี steps array ไม่เกิน 200 ขั้นตอน');
  else if(!steps.length)add('warning','Scenario','ยังไม่มีขั้นตอนสาธิต');
  let duration=2000,conditional=0,manual=0;
  if(p.navigationMode==='manual')duration+=4100+120*String(p.url||'').length;
  const checks=[];
  for(const [i,s] of steps.slice(0,200).entries()){
    const scope='ขั้นตอน '+(i+1);
    try{validate({url:'https://example.invalid',steps:[s]});}
    catch{add('error',scope,'Action หรือพารามิเตอร์ไม่ถูกต้อง');continue;}
    if(targets.includes(s.action)){
      checks.push({scope,selectors:[s.selector,...(s.fallbacks||[])]});
      const matches=library.filter(e=>e.selector===s.selector);
      if(matches.length&&!matches.some(e=>e.actions.includes(s.action)))add('warning',scope,'Action ไม่ตรงกับ Supported Actions ในคลัง');
      if(!matches.length)add('warning',scope,'Selector ไม่ได้อ้างอิงองค์ประกอบในคลัง (ใช้ได้หากตรวจสอบแล้ว)');
    }
    if(s.action==='click')duration+=2850;
    if(s.action==='uploadFile'){
      duration+=2850;
      try{await resolveDemoFile(s.value);}
      catch{add('error',scope,'ไม่พบไฟล์แนบหรือไฟล์อยู่นอก projects/demo-assets');}
    }
    if(s.action==='type')duration+=2850+120*[...new Intl.Segmenter('th',{granularity:'grapheme'}).segment(s.value)].length;
    if(['scroll','select'].includes(s.action))duration+=800;
    if(s.action==='navigate')duration+=2000;
    if(s.action==='wait')duration+=s.ms;
    if(['waitUrl','waitElement'].includes(s.action))conditional+=s.ms;
    if(s.action==='manualPause')manual++;
  }
  for(const [i,e] of library.entries())checks.push({scope:'คลัง: '+e.name,selectors:[e.selector,...(e.fallbacks||[])]});
  if(checks.length){
    let browser;
    try{
      browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
      const page=await browser.newPage();
      const selectors=[...new Set(checks.flatMap(c=>c.selectors))];
      const valid=await page.evaluate(values=>values.map(s=>{try{document.querySelector(s);return true;}catch{return false;}}),selectors);
      const map=new Map(selectors.map((s,i)=>[s,valid[i]]));
      for(const c of checks){
        for(const [i,s] of c.selectors.entries()){
          const label=i?'Fallback '+i:'Selector หลัก';
          if(!map.get(s))add('error',c.scope,label+' ไม่ใช่ CSS Selector ที่ถูกต้อง');
          else if(dynamic(s))add('warning',c.scope,label+' มีลักษณะ Dynamic ID');
        }
      }
    }catch{add('error','Selector Check','ไม่สามารถเปิด Chrome เพื่อตรวจสอบไวยากรณ์ CSS');}
    finally{await browser?.close();}
  }
  for(let i=0;i<Math.min(steps.length,200);i++){
    const scope='ขั้นตอน '+(i+1),found=issues.filter(x=>x.scope===scope);
    rows.push({scope,status:found.some(x=>x.level==='error')?'error':found.length?'warning':'pass'});
  }
  return {ok:!issues.some(x=>x.level==='error'),issues,rows,estimate:{baseMs:duration,conditionalWaitMs:conditional,manualPauses:manual},counts:{pass:rows.filter(x=>x.status==='pass').length,warning:issues.filter(x=>x.level==='warning').length,error:issues.filter(x=>x.level==='error').length}};
}
module.exports={inspectScenario};
