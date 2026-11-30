const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {pickElement}=require('../helpers/element-picker');
async function main(){
  const url=pathToFileURL(path.join(__dirname,'../fixtures/demo-form.html')).href;
  const controller=new AbortController();
  let task;
  const timeout=setTimeout(()=>controller.abort(),20000);
  try{
    const result=await pickElement(url,{headless:true,signal:controller.signal,onReady:page=>{
      task=(async()=>{
        const toggle=page.locator('#studio-picker-toggle');
        await toggle.click();
        assert.match(await toggle.textContent(),/^Navigation Mode/);
        await page.locator('#name').fill('navigation mode');
        assert.equal(await page.locator('#name').inputValue(),'navigation mode');
        await toggle.click();
        assert.match(await toggle.textContent(),/^Picker Mode/);
        await page.locator('#name').click();
      })();
      task.catch(error=>{console.error(error);controller.abort();});
    }});
    assert.equal(result,'#name');
    console.log('PASS: real browser picker returns unique CSS selector');
  }finally{clearTimeout(timeout);}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
