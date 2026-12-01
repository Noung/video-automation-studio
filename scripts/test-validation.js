const assert=require('node:assert/strict');
const {inspectScenario}=require('../helpers/scenario-validation');
async function main(){
  const p={name:'ทดสอบ',url:'https://example.invalid',steps:[{action:'click',selector:'#button'},{action:'wait',ms:2000},{action:'manualPause'},{action:'waitElement',selector:'#result',ms:1000}]};
  const r=await inspectScenario(p);
  assert.equal(r.ok,true);
  assert.equal(r.estimate.baseMs,6850);
  assert.equal(r.estimate.conditionalWaitMs,1000);
  assert.equal(r.estimate.manualPauses,1);
  const bad=await inspectScenario({...p,steps:[{action:'click',selector:'#['},{action:'wait',ms:-1},{action:'click',selector:'#\\:r17\\:'}]});
  assert.equal(bad.ok,false);
  assert.ok(bad.issues.some(i=>i.level==='error'&&i.scope==='ขั้นตอน 1'));
  assert.ok(bad.issues.some(i=>i.level==='error'&&i.scope==='ขั้นตอน 2'));
  assert.ok(bad.issues.some(i=>i.level==='warning'&&i.message.includes('Dynamic ID')));
  console.log('PASS: offline CSS syntax, per-step validation, dynamic ID warning, duration and manual pause estimate');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
