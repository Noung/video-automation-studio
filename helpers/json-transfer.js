const {validate}=require('./scenario');
const {validAuthUrl}=require('./auth-session');
const format='video-automation-studio';
const targetActions=['click','type','scroll','select','waitElement','uploadFile'];
function cleanStep(s){
  if(!s||typeof s!=='object'||Array.isArray(s))throw Error('Invalid step');
  const out={action:s.action};
  if(targetActions.includes(s.action)){
    out.selector=s.selector;
    if(s.fallbacks!==undefined)out.fallbacks=s.fallbacks;
    if(typeof s.elementName==='string')out.elementName=s.elementName.slice(0,150);
  }
  if(['type','select','press','navigate','waitUrl','uploadFile'].includes(s.action))out.value=s.value;
  if(['wait','waitUrl','waitElement'].includes(s.action))out.ms=s.ms;
  return out;
}
function cleanSteps(steps){
  if(!Array.isArray(steps))throw Error('Scenario must contain a steps array');
  return steps.map(cleanStep);
}
function cleanProject(p){
  if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Invalid project');
  const {name,url,description='',authMode='none',navigationMode='direct',elements=[]}=p;
  if(typeof name!=='string'||!name.trim()||name.length>150||typeof url!=='string'||typeof description!=='string'||description.length>20000||!['none','manual'].includes(authMode)||(authMode==='manual'&&!validAuthUrl(url)))throw Error('Invalid project settings');
  const steps=cleanSteps(p.steps);
  validate({url,steps,elements,navigationMode});
  return {name:name.trim(),url,description,authMode,navigationMode,steps,elements:elements.map(e=>({id:e.id,name:e.name,type:e.type,module:e.module,description:e.description,selector:e.selector,fallbacks:e.fallbacks??[],actions:e.actions}))};
}
function transfer(kind,direction,payload,url){
  if(!['project','scenario'].includes(kind)||!['import','export'].includes(direction))throw Error('Invalid transfer operation');
  let content=payload;
  if(direction==='import'&&payload?.format!==undefined){
    if(payload.format!==format||payload.version!==1||payload.kind!==kind)throw Error('Unsupported JSON format, version or file type');
    content=payload.data;
  }
  let data;
  if(kind==='project')data=cleanProject(content);
  else{
    const steps=cleanSteps(Array.isArray(content)?content:content?.steps);
    validate({url,steps});
    data={steps};
  }
  return direction==='export'?{format,version:1,kind,data}:data;
}
module.exports={transfer};
