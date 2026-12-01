const express = require('express');
const fs = require('node:fs/promises');
const path = require('node:path');
const {randomUUID} = require('node:crypto');
const {validate,runScenario}=require('./helpers/scenario');
const {prepareLogin,validAuthUrl}=require('./helpers/auth-session');
const {pickElement}=require('./helpers/element-picker');
const {validateElements}=require('./helpers/element-library');
const {createAIProvider}=require('./helpers/ai-provider');
const {generateScenario}=require('./helpers/ai-scenario');
const {transfer}=require('./helpers/json-transfer');
const {inspectScenario}=require('./helpers/scenario-validation');
const {createOBSService}=require('./helpers/obs-service');
const app = express();
const root = __dirname;
const data = process.env.VIDEO_PROJECTS_DIR || path.join(root,'projects');
const ai=createAIProvider(process.env.VIDEO_AI_SETTINGS_FILE||path.join(root,'local-settings','ai.json'));
const obs=createOBSService(process.env.VIDEO_OBS_SETTINGS_FILE||path.join(root,'local-settings','obs.json'));
app.use(express.json({limit:'256kb'}));
app.use('/vendor/vue',express.static(path.join(root,'node_modules/vue/dist')));
app.use('/vendor/bootstrap',express.static(path.join(root,'node_modules/bootstrap/dist')));
app.use(express.static(path.join(root,'public')));
const validId = id => /^[0-9a-f-]{36}$/.test(id);
const file = id => path.join(data,id+'.json');
app.get('/api/projects',async(req,res)=>{
  await fs.mkdir(data,{recursive:true});
  const names = await fs.readdir(data);
  const projects = await Promise.all(names.filter(n=>n.endsWith('.json')&&validId(n.slice(0,-5))).map(async n=>JSON.parse(await fs.readFile(path.join(data,n),'utf8'))));
  res.json(projects.sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)));
});
app.use('/api',(req,res,next)=>{
  if(req.method!=='GET' && (!/^application\/json(?:;|$)/i.test(req.get('content-type')||'') || (req.get('origin') && req.get('origin')!=='http://'+req.get('host')))) return res.status(403).json({error:'Invalid request'});
  next();
});
app.get('/api/ai/settings',async(req,res)=>{res.set('Cache-Control','no-store').json(await ai.get());});
app.put('/api/ai/settings',async(req,res)=>{try{res.json(await ai.save(req.body||{}));}catch{res.status(400).json({error:'Invalid settings or unable to save locally'});}});
app.post('/api/ai/test',async(req,res)=>{try{res.json(await ai.test(req.body||{}));}catch(e){res.status(400).json({error:e.message});}});
app.post('/api/ai/generate',async(req,res)=>{
  try{
    const {url,elements,instruction}=req.body||{};
    res.json(await generateScenario(ai,{url,elements},instruction));
  }catch(e){res.status(400).json({error:e.message});}
});
app.post('/api/transfer', (req,res)=>{
  try{const {kind,direction,payload,url}=req.body||{};res.json(transfer(kind,direction,payload,url));}
  catch(e){res.status(400).json({error:e.message});}
});
app.post('/api/validate',async(req,res)=>{
  try{res.json(await inspectScenario(req.body));}catch(e){res.status(400).json({error:e.message});}
});
app.get('/api/obs/settings',async(req,res)=>{res.set('Cache-Control','no-store').json(await obs.get());});
app.put('/api/obs/settings',async(req,res)=>{try{res.json(await obs.save(req.body||{}));}catch{res.status(400).json({error:'Invalid OBS settings or unable to save locally'});}});
app.post('/api/obs/test',async(req,res)=>{try{res.json(await obs.test(req.body||{}));}catch(e){res.status(400).json({error:e.message});}});
async function save(req,res){
  const {name,url,description='',steps=[],authMode='none',navigationMode='direct',elements=[]}=req.body||{};
  if(!['none','manual'].includes(authMode)||(authMode==='manual'&&!validAuthUrl(url)))return res.status(400).json({error:'Invalid authentication settings'});
  if(typeof name!=='string'||!name.trim()||name.length>150||typeof url!=='string'||typeof description!=='string'||!Array.isArray(steps)) return res.status(400).json({error:'Invalid project'});
  try {if(!['http:','https:','file:'].includes(new URL(url).protocol)) throw Error();} catch {return res.status(400).json({error:'URL ไม่ถูกต้อง'});}
  try{validate({url,steps,navigationMode,elements});}catch(e){return res.status(400).json({error:e.message});}
  const id=req.params.id||randomUUID();
  if(!validId(id)) return res.sendStatus(400);
  await fs.mkdir(data,{recursive:true});
  let previous;
  if(req.params.id){try{previous=JSON.parse(await fs.readFile(file(id),'utf8'));}catch(e){if(e.code==='ENOENT')return res.sendStatus(404);throw e;}}
  const now=new Date().toISOString();
  const project={id,name:name.trim(),url,description,steps,authMode,navigationMode,elements,createdAt:previous?.createdAt||now,updatedAt:now};
  const tmp=file(id)+'.'+randomUUID()+'.tmp';
  await fs.writeFile(tmp,JSON.stringify(project,null,2));
  await fs.rename(tmp,file(id));
  res.status(previous?200:201).json(project);
}
app.post('/api/projects',save);
app.put('/api/projects/:id',save);
app.put('/api/projects/:id/elements',async(req,res)=>{
  const id=req.params.id;
  if(!validId(id))return res.sendStatus(400);
  const {elements,url}=req.body||{};
  try{validateElements(elements);}catch(e){return res.status(400).json({error:e.message});}
  let project;
  try{project=JSON.parse(await fs.readFile(file(id),'utf8'));}catch(e){if(e.code==='ENOENT')return res.sendStatus(404);throw e;}
  if(project.url!==url)return res.status(400).json({error:'URL เปลี่ยนแปลง กรุณาบันทึกโปรเจกต์ก่อนบันทึกคลัง'});
  project.elements=elements;project.updatedAt=new Date().toISOString();
  const tmp=file(id)+'.'+randomUUID()+'.tmp';
  try{await fs.writeFile(tmp,JSON.stringify(project,null,2));await fs.rename(tmp,file(id));}
  finally{await fs.rm(tmp,{force:true}).catch(()=>{});}
  res.json(project);
});
let run={status:'idle',step:0,error:null}, controller=null, resumePause=null;
app.get('/api/run',(req,res)=>res.json(run));
app.post('/api/picker',(req,res)=>{
  if(controller)return res.status(409).json({error:'Browser already in use'});
  const {url,requestId}=req.body||{};
  try{validate({url,steps:[]});}catch{return res.status(400).json({error:'Invalid picker URL'});}
  if(typeof requestId!=='string'||requestId.length>100)return res.sendStatus(400);
  controller=new AbortController();
  const signal=controller.signal;
  run={status:'picker-opening',requestId,step:0,error:null};
  res.status(202).json(run);
  pickElement(url,{signal,onReady:()=>{run.status='picker-ready';}})
    .then(selector=>{run.status=selector&&!signal.aborted?'picker-selected':'picker-cancelled';run.selector=signal.aborted?null:selector;})
    .catch(()=>{run.status=signal.aborted?'picker-cancelled':'failed';run.error=signal.aborted?null:'Picker could not open or complete';})
    .finally(()=>{controller=null;});
});
app.post('/api/auth/prepare',(req,res)=>{
  if(controller)return res.status(409).json({error:'Browser already in use'});
  const url=req.body?.url;
  if(!validAuthUrl(url))return res.status(400).json({error:'Login URL must be HTTP or HTTPS'});
  controller=new AbortController();
  const signal=controller.signal;
  run={status:'auth-opening',step:0,error:null};
  res.status(202).json(run);
  prepareLogin(url,{signal,onReady:()=>{run.status='auth-ready';}})
    .then(()=>{run.status='auth-closed';})
    .catch(()=>{run.status=signal.aborted?'auth-closed':'failed';run.error=signal.aborted?null:'Could not open login browser. Close other demo Chrome windows and retry.';})
    .finally(()=>{controller=null;});
});
app.post('/api/run',async(req,res)=>{
  if(controller)return res.status(409).json({error:'Demo already running'});
  const id=req.body?.id;
  if(typeof id!=='string'||!validId(id))return res.sendStatus(400);
  let project;
  try{project=JSON.parse(await fs.readFile(file(id),'utf8'));validate(project);}catch(e){return res.status(400).json({error:e.message});}
  if(controller)return res.status(409).json({error:'Demo already running'});
  controller=new AbortController();
  const signal=controller.signal;
  const record=req.body?.record===true;
  run={status:'running',step:0,total:project.steps.length,error:null,recording:record?'preparing':null};
  res.status(202).json(run);
  let recording;
  async function finishRecording(){
    if(!recording)return;
    try{
      const output=await recording.stop();
      if(output)run.outputPath=output;
      if(run.recording==='recording')run.recording='saved';
    }catch(e){run.recording='error';run.recordingError=e.message;throw e;}
    finally{await recording.close();recording=null;}
  }
  (async()=>{
    if(record){recording=await obs.openRecording();run.scene=recording.scene;}
    if(signal.aborted)throw Error('Stopped');
    return runScenario(project,{signal,keepOpen:true,
      beforeNavigate:record?async page=>{
        await page.bringToFront();
        if(signal.aborted)throw Error('Stopped');
        await recording.start();run.recording='recording';
        await page.waitForTimeout(recording.leadInMs);
      }:undefined,
      afterSteps:record?async page=>{await page.waitForTimeout(recording.tailMs);await finishRecording();}:undefined,
      onCleanup:record?finishRecording:undefined,
      onPause:()=>new Promise(resolve=>{
    const finish=()=>{signal.removeEventListener('abort',finish);resumePause=null;resolve();};
    resumePause=finish;run.status='paused';signal.addEventListener('abort',finish,{once:true});if(signal.aborted)finish();
  }),onStep:step=>{if(step==='finished')run.status='finished';else run.step=step;}});
  })()
    .then(()=>{run.status=signal.aborted?'stopped':'completed';})
    .catch(e=>{run.status=signal.aborted?'stopped':'failed';run.error=signal.aborted?null:String(e.message).replace(/\x1b\[[0-9;]*m/g,'').slice(0,500);if(record&&run.recording==='preparing'){run.recording=signal.aborted?'cancelled':'error';run.recordingError=signal.aborted?null:e.message;}})
    .finally(async()=>{try{await finishRecording();}catch{}finally{controller=null;}});
});
app.post('/api/run/stop',(req,res)=>{controller?.abort();res.json({ok:true});});
app.post('/api/run/resume',(req,res)=>{
  if(run.status!=='paused'||!resumePause||controller?.signal.aborted)return res.status(409).json({error:'Demo is not paused'});
  run.status='running';resumePause();res.json(run);
});
app.delete('/api/projects/:id',async(req,res)=>{
  if(!validId(req.params.id))return res.sendStatus(400);
  try{await fs.unlink(file(req.params.id));res.json({ok:true});}catch(e){if(e.code==='ENOENT')return res.sendStatus(404);throw e;}
});
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({error:'ไม่สามารถดำเนินการได้'});});
if(require.main===module)app.listen(3210,'127.0.0.1',()=>console.log('Video Automation Studio: http://127.0.0.1:3210'));
module.exports=app;
