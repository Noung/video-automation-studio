const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs/promises');
const os=require('node:os');
const {validate,runScenario}=require('../helpers/scenario');
const {transfer}=require('../helpers/json-transfer');

async function testUpload(){
  const root=path.join(__dirname,'../projects/demo-assets');
  await fs.mkdir(root,{recursive:true});
  const assets=await fs.mkdtemp(path.join(root,'test-upload-'));
  const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'studio-upload-'));
  try{
    const fixture=path.join(tmp,'upload.html');
    await fs.writeFile(fixture,`<button onclick="document.querySelector('input').click()">Upload</button>
      <input type="file" hidden onchange="document.querySelector('output').textContent=this.files[0].name">
      <output></output>`);
    const url=pathToFileURL(fixture).href;
    await fs.writeFile(path.join(assets,'demo.txt'),'demo');
    const step={action:'uploadFile',selector:'button',value:path.basename(assets)+'/demo.txt'};
    assert.throws(()=>validate({url,steps:[{...step,value:'../outside.txt'}]}));
    assert.throws(()=>validate({url,steps:[{...step,value:'C:/outside.txt'}]}));
    const data=transfer('scenario','export',{steps:[step]},url);
    assert.deepEqual(transfer('scenario','import',data,url).steps,[step]);
    await runScenario({url,steps:[step]},{headless:true,afterSteps:async page=>{
      assert.equal(await page.locator('output').innerText(),'demo.txt');
    }});
  }finally{
    await fs.rm(tmp,{recursive:true,force:true});
    await fs.rm(assets,{recursive:true,force:true});
  }
}
async function main(){
  const url=pathToFileURL(path.join(__dirname,'../fixtures/demo-form.html')).href;
  const steps=[{action:'waitUrl',value:url,ms:1000},{action:'manualPause'},{action:'type',selector:'#name',value:'ทดสอบ'},{action:'type',selector:'#subject',value:'ระบบ'},{action:'type',selector:'#detail',value:'ทดสอบภาษาไทย'},{action:'click',selector:'button'},{action:'waitElement',selector:'#result',ms:1000},{action:'scroll',selector:'#result'},{action:'wait',ms:10}];
  assert.throws(()=>validate({url,steps:[{action:'wait',ms:-1}]}));
  assert.throws(()=>validate({url,steps:[],navigationMode:'unknown'}));
  steps[2].fallbacks=['#name'];
  steps[2].selector='#missing-dynamic-id';
  validate({url,steps:[],navigationMode:'manual'});
  const progress=[];
  let paused=0;
  assert.equal(await runScenario({url,steps},{headless:true,onStep:i=>progress.push(i),onPause:async()=>{paused++;}}),true);
  assert.deepEqual(progress,[1,2,3,4,5,6,7,8,9]);assert.equal(paused,1);
  await testUpload();
  console.log('PASS: scenario validation, Thai typing, click, result scroll and wait');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
