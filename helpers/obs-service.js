const fs=require('node:fs/promises');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const {default:OBSWebSocket}=require('obs-websocket-js');
const defaults={port:4455,password:'',leadInMs:1000,tailMs:2000};
function bounded(p,ms=8000){
  let timer;
  return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('OBS request timed out')),ms);})]).finally(()=>clearTimeout(timer));
}
function createOBSService(file,{makeClient=()=>new OBSWebSocket()}={}){
  async function load(){try{return {...defaults,...JSON.parse(await fs.readFile(file,'utf8'))};}catch(e){if(e.code==='ENOENT')return {...defaults};throw e;}}
  async function resolve(input={}){
    const s=await load();
    for(const k of ['port','leadInMs','tailMs'])if(Object.hasOwn(input,k))s[k]=input[k];
    if(input.clearPassword===true)s.password='';
    else if(typeof input.password==='string'&&input.password.length)s.password=input.password;
    if(!Number.isInteger(s.port)||s.port<1||s.port>65535||typeof s.password!=='string'||s.password.length>1024||!Number.isInteger(s.leadInMs)||s.leadInMs<0||s.leadInMs>10000||!Number.isInteger(s.tailMs)||s.tailMs<0||s.tailMs>30000)throw Error('Invalid OBS settings');
    return s;
  }
  const safe=s=>({port:s.port,leadInMs:s.leadInMs,tailMs:s.tailMs,hasPassword:!!s.password,host:'127.0.0.1'});
  async function save(input){
    const s=await resolve(input);
    await fs.mkdir(path.dirname(file),{recursive:true});
    const tmp=file+'.'+randomUUID()+'.tmp';
    try{await fs.writeFile(tmp,JSON.stringify(s,null,2),{mode:0o600,flag:'wx'});await fs.rename(tmp,file);}
    finally{await fs.rm(tmp,{force:true}).catch(()=>{});}
    return safe(s);
  }
  async function connect(s){
    const client=makeClient();
    // Event emitter error handling, including dropped connections.
    client.on?.('ConnectionError',()=>{});
    try{await bounded(client.connect('ws://127.0.0.1:'+s.port,s.password||undefined,{rpcVersion:1}));return client;}
    catch{await bounded(client.disconnect(),2000).catch(()=>{});throw Error('เชื่อมต่อ OBS ไม่สำเร็จ ตรวจสอบว่าเปิด OBS, WebSocket Server, Port และ Password ถูกต้อง');}
  }
  const call=(client,request)=>bounded(client.call(request));
  async function test(input){
    const client=await connect(await resolve(input));
    try{
      const version=await call(client,'GetVersion');
      const state=await call(client,'GetRecordStatus');
      const scene=await call(client,'GetCurrentProgramScene');
      return {ok:true,version:version.obsVersion,webSocketVersion:version.obsWebSocketVersion,recording:state.outputActive,scene:scene.currentProgramSceneName};
    }finally{await bounded(client.disconnect(),2000).catch(()=>{});}
  }
  async function openRecording(){
    const s=await resolve(),client=await connect(s);
    let owned=false,closed=false;
    async function close(){if(!closed){closed=true;await bounded(client.disconnect(),2000).catch(()=>{});}}
    try{
      if((await call(client,'GetRecordStatus')).outputActive)throw Error('OBS กำลังบันทึกอยู่แล้ว กรุณาหยุดการบันทึกเดิมก่อน');
      const scene=await call(client,'GetCurrentProgramScene');
      return {
        leadInMs:s.leadInMs,tailMs:s.tailMs,scene:scene.currentProgramSceneName,
        async start(){
          if((await call(client,'GetRecordStatus')).outputActive)throw Error('OBS กำลังบันทึกอยู่แล้ว');
          try{await call(client,'StartRecord');owned=true;}
          catch{throw Error('OBS ไม่ยืนยันการเริ่มบันทึก กรุณาตรวจสอบสถานะ OBS ด้วยตนเอง');}
        },
        async stop(){
          if(!owned)return null;
          try{const r=await call(client,'StopRecord');owned=false;return r.outputPath||null;}
          catch{throw Error('OBS ไม่ยืนยันการหยุดบันทึก กรุณาตรวจสอบและหยุดใน OBS ด้วยตนเอง');}
        },
        close
      };
    }catch(e){await close();throw e;}
  }
  return {get:async()=>safe(await load()),save,test,openRecording};
}
module.exports={createOBSService};
