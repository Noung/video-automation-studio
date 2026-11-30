const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {createAIProvider}=require('../helpers/ai-provider');
async function main(){
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'studio-ai-'));
  try{
    let calls=0;
    const ai=createAIProvider(path.join(dir,'ai.json'),{request:async(url,opts)=>{
      calls++;
      assert.equal(url,'https://ai.psu.blue/v1/chat/completions');
      assert.equal(opts.headers.Authorization,'Bearer mock-key');
      assert.equal(opts.redirect,'error');
      assert.equal(JSON.parse(opts.body).model,'PSU-LLM/psu-gemma');
      assert.equal(JSON.parse(opts.body).stream,false);
      assert.equal(opts.headers.Accept,'application/json');
      return new Response(JSON.stringify({choices:[{message:{content:'OK'}}]}));
    }});
    assert.equal((await ai.get()).model,'PSU-LLM/psu-gemma');
    await assert.rejects(ai.test({}),/API Key/);
    const saved=await ai.save({apiKey:'mock-key'});
    assert.equal(saved.hasKey,true);assert.equal(saved.apiKey,undefined);
    assert.equal((await ai.get()).apiKey,undefined);
    assert.equal((await ai.test({})).ok,true);
    await assert.rejects(ai.test({baseURL:'https://other.example/v1'}),/API Key/);
    await assert.rejects(ai.save({baseURL:'http://example.com'}),/HTTPS/);
    await assert.rejects(ai.save({timeout:0}),/Invalid/);
    await ai.save({model:'PSU-LLM/psu-gemma',apiKey:''});
    assert.equal((await ai.test({})).ok,true);
    assert.equal(calls,2);
    await ai.save({clearKey:true});assert.equal((await ai.get()).hasKey,false);
    console.log('PASS: defaults, masked API responses, mock completion, validation, key retention and clearing, endpoint change protection');
  }finally{await fs.rm(dir,{recursive:true,force:true});}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
