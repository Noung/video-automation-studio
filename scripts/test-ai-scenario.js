const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const {prepare,parsePlan,generateScenario}=require('../helpers/ai-scenario');
const project={url:'https://example.com',elements:[
  {id:randomUUID(),name:'ช่องข้อความ',selector:'#private-input',fallbacks:['textarea'],type:'Input',module:'Chat',description:'ช่องพิมพ์คำถาม',actions:['type']},
  {id:randomUUID(),name:'ส่งข้อความ',selector:'#private-send',fallbacks:[],type:'Button',module:'Chat',description:'กดส่งคำถาม',actions:['click']}
]};
const plan={steps:[{action:'type',elementId:'E1',value:'AI คืออะไร'},{action:'wait',ms:2000},{action:'click',elementId:'E2'}],missing:[]};
async function main(){
  const messages=prepare(project,'พิมพ์ AI คืออะไร รอ 2 วินาที แล้วกดส่ง');
  assert.ok(!JSON.stringify(messages).includes('#private-input'));
  assert.ok(!JSON.stringify(messages).includes('#private-send'));
  const result=await generateScenario({complete:async()=>JSON.stringify(plan)},project,'ทดสอบ');
  assert.equal(result.steps[0].selector,'#private-input');
  assert.deepEqual(result.steps[0].fallbacks,['textarea']);
  assert.equal(result.steps[0].value,'AI คืออะไร');
  assert.equal(result.steps[1].ms,2000);
  assert.equal(result.steps[2].selector,'#private-send');
  assert.deepEqual(parsePlan(JSON.stringify({steps:[],missing:['ไม่มีปุ่มสร้างแชท']}),project).steps,[]);
  for(const step of [{action:'click',elementId:'E9'},{action:'click',elementId:'E1'},{action:'click',elementId:'E2',selector:'#fake'},{action:'wait',ms:-1},{action:'navigate',value:'file:///private'}]){
    assert.throws(()=>parsePlan(JSON.stringify({steps:[step],missing:[]}),project));
  }
  assert.throws(()=>parsePlan('not json',project));
  const clickOnly={...project,elements:[{...project.elements[0],actions:['click']},project.elements[1]]};
  assert.throws(()=>parsePlan(JSON.stringify(plan),clickOnly),/ช่องข้อความ.*ไม่รองรับ Action type/);
  console.log('PASS: AI plan validation, Thai text, trusted element mapping, fallback selectors, missing targets and invalid plans');
  if(process.argv.includes('--real')){
    const ai=require('../helpers/ai-provider').createAIProvider('local-settings/ai.json');
    const real=await generateScenario(ai,project,'พิมพ์ข้อความว่า "AI คืออะไร" ในช่องข้อความ รอ 2 วินาที แล้วกดส่งข้อความ');
    assert.deepEqual(real.steps.map(s=>s.action),['type','wait','click']);
    assert.equal(real.steps[0].value,'AI คืออะไร');assert.equal(real.steps[1].ms,2000);
    console.log('PASS: real configured AI provider generated exact three-step Thai scenario from synthetic catalog');
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
