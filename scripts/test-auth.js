const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {prepareLogin,validAuthUrl}=require('../helpers/auth-session');
async function main(){
  assert.equal(validAuthUrl('https://ai.psu.blue/'),true);
  assert.equal(validAuthUrl('file:///test'),false);
  const context=new EventEmitter();
  let visited,closes=0,ready=false;
  context.pages=()=>[{goto:async url=>{visited=url;}}];
  const controller=new AbortController();
  const launch=async()=>({context,close:async()=>{closes++;context.emit('close');}});
  await prepareLogin('https://example.com',{launch,signal:controller.signal,onReady:()=>{ready=true;controller.abort();}});
  assert.equal(visited,'https://example.com');
  assert.equal(ready,true);assert.equal(closes,1);
  await assert.rejects(prepareLogin('javascript:alert(1)',{launch}));
  console.log('PASS: login lifecycle, manual readiness, cancellation and URL validation (mock browser)');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
