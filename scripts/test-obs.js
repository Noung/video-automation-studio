const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {createOBSService}=require('../helpers/obs-service');
async function main(){
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'studio-obs-'));
  let active=false,starts=0,stops=0,disconnects=0,failStop=false;
  try{
    const obs=createOBSService(path.join(dir,'obs.json'),{makeClient:()=>({
      async connect(url,password){assert.equal(url,'ws://127.0.0.1:4455');assert.equal(password,'mock-password');},
      async disconnect(){disconnects++;},
      async call(method){
        if(method==='GetVersion')return {obsVersion:'33.0.3',obsWebSocketVersion:'5.x'};
        if(method==='GetCurrentProgramScene')return {currentProgramSceneName:'Demo'};
        if(method==='GetRecordStatus')return {outputActive:active};
        if(method==='StartRecord'){assert.equal(active,false);active=true;starts++;return {};}
        if(method==='StopRecord'){if(failStop)throw Error('mock failure');assert.equal(active,true);active=false;stops++;return {outputPath:'C:/Recordings/demo.mkv'};}
        throw Error('Unexpected request');
      }
    })});
    assert.equal((await obs.get()).port,4455);
    assert.equal((await obs.save({password:'mock-password'})).password,undefined);
    assert.equal((await obs.get()).hasPassword,true);
    assert.equal((await obs.test({})).scene,'Demo');
    assert.equal(starts,0);
    active=true;await assert.rejects(obs.openRecording(),/บันทึกอยู่แล้ว/);assert.equal(stops,0);
    active=false;
    const rec=await obs.openRecording();await rec.start();
    assert.equal(active,true);assert.equal(await rec.stop(),'C:/Recordings/demo.mkv');assert.equal(await rec.stop(),null);
    await rec.close();
    const second=await obs.openRecording();await second.start();failStop=true;
    await assert.rejects(second.stop(),/ไม่ยืนยันการหยุด/);await second.close();
    assert.equal(starts,2);assert.equal(stops,1);assert.equal(disconnects,4);
    await assert.rejects(obs.save({port:0}),/Invalid/);
    console.log('PASS: OBS settings, masked password, read-only test, existing recording protection, start/stop, output path and failure handling');
  }finally{await fs.rm(dir,{recursive:true,force:true});}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
