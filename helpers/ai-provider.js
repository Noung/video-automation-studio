const fs=require('node:fs/promises');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const defaults={provider:'dotBLUE AI',baseURL:'https://ai.psu.blue/v1',model:'PSU-LLM/psu-gemma',temperature:0.1,timeout:120,apiKey:''};
function createAIProvider(file,{request=fetch}={}){
  async function load(){
    try{return {...defaults,...JSON.parse(await fs.readFile(file,'utf8'))};}
    catch(e){if(e.code==='ENOENT')return {...defaults};throw e;}
  }
  function publicSettings(s){const {apiKey,...safe}=s;return {...safe,hasKey:!!apiKey};}
  function validate(s){
    if(typeof s.provider!=='string'||!s.provider.trim()||s.provider.length>100||typeof s.model!=='string'||!s.model.trim()||s.model.length>200||typeof s.apiKey!=='string'||s.apiKey.length>4096||/[\r\n]/.test(s.apiKey))throw Error('Invalid provider settings');
    let url;try{url=new URL(s.baseURL);}catch{throw Error('Invalid API Base URL');}
    if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw Error('API Base URL must use HTTPS without credentials, query or fragment');
    if(typeof s.temperature!=='number'||!Number.isFinite(s.temperature)||s.temperature<0||s.temperature>2||!Number.isInteger(s.timeout)||s.timeout<5||s.timeout>300)throw Error('Invalid temperature or timeout');
    s.baseURL=url.href.replace(/\/+$/,'');
    return s;
  }
  async function resolve(input={}){
    const old=await load();
    const s={...old};
    for(const k of ['provider','baseURL','model','temperature','timeout'])if(Object.hasOwn(input,k))s[k]=input[k];
    if(input.clearKey===true)s.apiKey='';
    else if(typeof input.apiKey==='string'&&input.apiKey.trim())s.apiKey=input.apiKey.trim();
    // Never silently forward an existing key to a different endpoint.
    else if(typeof s.baseURL!=='string'||s.baseURL.replace(/\/+$/,'')!==old.baseURL.replace(/\/+$/,''))s.apiKey='';
    return validate(s);
  }
  async function save(input){
    const s=await resolve(input);
    await fs.mkdir(path.dirname(file),{recursive:true});
    const tmp=file+'.'+randomUUID()+'.tmp';
    try{await fs.writeFile(tmp,JSON.stringify(s,null,2),{mode:0o600,flag:'wx'});await fs.rename(tmp,file);}
    finally{await fs.rm(tmp,{force:true}).catch(()=>{});}
    return publicSettings(s);
  }
  async function test(input){
    const s=await resolve(input);
    const start=Date.now();
    await complete(s,[{role:'user',content:'Reply with OK only.'}],32);
    return {ok:true,model:s.model,elapsedMs:Date.now()-start};
  }
  async function complete(s,messages,maxTokens){
    if(!s.apiKey)throw Error('API Key is required');
    let r;
    try{r=await request(s.baseURL+'/chat/completions',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+s.apiKey,'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({model:s.model,temperature:s.temperature,stream:false,max_tokens:maxTokens,messages}),signal:AbortSignal.timeout(s.timeout*1000)});}
    catch{throw Error('Connection failed or timed out. Check API URL and network.');}
    if(!r.ok)throw Error('API returned HTTP '+r.status);
    let body;try{body=await r.json();}catch{throw Error('Invalid API response: expected JSON, received '+(r.headers.get('content-type')||'unknown content type'));}
    if(typeof body?.choices?.[0]?.message?.content!=='string'||!body.choices[0].message.content.trim())throw Error('API returned no text completion');
    return body.choices[0].message.content;
  }
  return {get:async()=>publicSettings(await load()),save,test,complete:async(messages,maxTokens=2048)=>complete(await resolve(),messages,maxTokens)};
}
module.exports={createAIProvider};
