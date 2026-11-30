const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
async function main(){
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'studio-test-'));
  process.env.VIDEO_PROJECTS_DIR=dir;
  const server=require('../server').listen(0,'127.0.0.1');
  try{
    await new Promise(resolve=>server.once('listening',resolve));
    const base='http://127.0.0.1:'+server.address().port;
    const req=(p,method='GET',body)=>fetch(base+p,{method,headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
    assert.equal((await req('/')).status,200);
    assert.equal((await req('/vendor/vue/vue.global.prod.js')).status,200);
    assert.equal((await req('/vendor/bootstrap/css/bootstrap.min.css')).status,200);
    const draft={name:'ทดสอบ',url:'https://example.com',steps:[]};
    const created=await req('/api/projects','POST',draft);assert.equal(created.status,201);
    const p=await created.json();
    assert.equal((await req('/api/projects/'+p.id,'PUT',{...draft,name:'แก้ไข'})).status,200);
    assert.equal((await (await req('/api/projects')).json())[0].name,'แก้ไข');
    assert.equal((await req('/api/projects','POST',{...draft,url:'javascript:alert(1)'})).status,400);
    assert.equal((await req('/api/projects/'+p.id,'DELETE')).status,200);
    assert.deepEqual(await (await req('/api/projects')).json(),[]);
    console.log('PASS: studio assets, create, update, list, validation, delete');
  }finally{await new Promise(resolve=>server.close(resolve));await fs.rm(dir,{recursive:true,force:true});}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
