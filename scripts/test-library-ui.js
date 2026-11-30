const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {chromium}=require('playwright');
async function main(){
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'studio-library-ui-'));
  process.env.VIDEO_PROJECTS_DIR=dir;
  const server=require('../server').listen(0,'127.0.0.1');
  let browser;
  try{
    await new Promise(resolve=>server.once('listening',resolve));
    const base='http://127.0.0.1:'+server.address().port;
    const r=await fetch(base+'/api/projects',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Library UI Test',url:'https://example.com',steps:[{action:'click',selector:'#example'}]})});
    assert.equal(r.status,201);
    browser=await chromium.launch({channel:'chrome',headless:true});
    const page=await browser.newPage();
    await page.goto(base);
    await page.getByRole('button',{name:/Library UI Test/}).click();
    await page.getByRole('button',{name:'+ เก็บในคลัง',exact:true}).click();
    await page.getByText('Element Library (1)',{exact:true}).waitFor();
    await page.getByRole('button',{name:'บันทึกคลัง (1 รายการ)',exact:true}).click();
    await page.getByText('บันทึกคลังสำเร็จ (1 รายการ)',{exact:true}).first().waitFor();
    await page.reload();
    await page.getByRole('button',{name:/Library UI Test/}).click();
    await page.getByText('Element Library (1)',{exact:true}).waitFor();
    await page.getByRole('button',{name:'เปิดคลัง',exact:true}).click();
    assert.equal(await page.locator('[id^=element-] input').first().inputValue(),'องค์ประกอบขั้นตอน 1 — คลิก');
    console.log('PASS: add from step, visible library, save library, reload and persisted element');
  }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));await fs.rm(dir,{recursive:true,force:true});}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
