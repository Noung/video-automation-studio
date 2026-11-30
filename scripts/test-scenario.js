const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {validate,runScenario}=require('../helpers/scenario');
async function main(){
  const url=pathToFileURL(path.join(__dirname,'../fixtures/demo-form.html')).href;
  const steps=[{action:'type',selector:'#name',value:'ทดสอบ'},{action:'type',selector:'#subject',value:'ระบบ'},{action:'type',selector:'#detail',value:'ทดสอบภาษาไทย'},{action:'click',selector:'button'},{action:'scroll',selector:'#result'},{action:'wait',ms:10}];
  assert.throws(()=>validate({url,steps:[{action:'wait',ms:-1}]}));
  const progress=[];
  assert.equal(await runScenario({url,steps},{headless:true,onStep:i=>progress.push(i)}),true);
  assert.deepEqual(progress,[1,2,3,4,5,6]);
  console.log('PASS: scenario validation, Thai typing, click, result scroll and wait');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
