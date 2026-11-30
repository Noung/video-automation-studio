const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {validate,runScenario}=require('../helpers/scenario');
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
  console.log('PASS: scenario validation, Thai typing, click, result scroll and wait');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
